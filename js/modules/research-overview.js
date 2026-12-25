// The big picture on the Research page, drawn as three nested layers:
//   core   market and investor models are the input of optimization and
//          recommender systems, which make the decision;
//   AI     LLMs and agents wrap that core: they feed it, use it, and also decide;
//   outer  the AI layer is itself wrapped by understanding its bias and evaluating it.
// The layers light up from the inside out. Uses the helpers of research-motion.js.
const ResearchOverview = (() => {
    const { el, clamp, seg, ease, lerp, show, set, text, ln, box, dot, stroke, draw, poly } = ResearchMotion.kit;

    const PHASES = [
        { at: 0, name: 'Model', caption: 'It starts with models of the market and of the investors who hold it.' },
        { at: 5, name: 'Decide', caption: 'Those models are the input to portfolio optimization and recommender systems, which turn them into a decision.' },
        { at: 11, name: 'AI', caption: 'LLMs and agents wrap around the whole process. They feed the models, use them as tools, and make decisions of their own.' },
        { at: 18, name: 'Bias and evaluation', caption: 'Around the AI sits the question of trust: understand how it is biased in finance, and use that to evaluate it properly.' }
    ];
    const TOTAL = 27, REST = 26;

    const LAYOUTS = {
        wide: {
            view: [1120, 704],
            outer: [12, 14, 1096, 678], ai: [46, 74, 1028, 488], core: [84, 206, 952, 340],
            outerTitle: [36, 51], aiTitle: [68, 108],
            market: [100, 222, 330, 146], investors: [100, 380, 330, 134],
            optimize: [500, 222, 270, 146], recommend: [500, 380, 270, 134],
            decision: [840, 222, 180, 292],
            toMethods: ['M430 295 H465 V447', 'M430 447 H465 V295', 'M465 295 H500', 'M465 447 H500'],
            toDecision: ['M770 295 H805 V368 H840', 'M770 447 H805 V368 H840'],
            learn: 'M930 514 V531 H265 V514', learnLabel: [598, 526],
            pills: [[265, 156, 220], [635, 156, 220], [930, 156, 180]],
            lane: 'M375 156 H525 M745 156 H840',
            exchange: ['M245 174 V222', 'M285 222 V174', 'M615 174 V222', 'M655 222 V174'],
            verdict: 'M930 174 V222',
            probe: 'M46 330 H29 V628 H60', back: 'M1060 628 H1091 V46 H930 V138',
            bias: [60, 576, 452, 104], evaluate: [560, 576, 500, 104], between: 'M512 628 H560'
        },
        tall: {
            view: [360, 912],
            outer: [4, 4, 352, 904], ai: [20, 42, 320, 652], core: [28, 78, 222, 608],
            outerTitle: [18, 29], aiTitle: [32, 66],
            market: [36, 88, 206, 106], investors: [36, 202, 206, 100],
            optimize: [36, 326, 206, 106], recommend: [36, 440, 206, 96],
            decision: [36, 560, 206, 118],
            toMethods: ['M139 302 V326'], toDecision: ['M139 536 V560'],
            learn: '', learnLabel: null,
            pills: [[295, 195, 78], [295, 431, 78], [295, 619, 78]],
            lane: 'M295 213 V413 M295 449 V601',
            exchange: ['M256 188 H242', 'M242 212 H256', 'M256 424 H242', 'M242 448 H256'],
            verdict: 'M256 619 H242',
            probe: 'M20 660 H12 V750 H16', back: 'M344 846 H349 V619 H334',
            bias: [16, 704, 328, 92], evaluate: [16, 806, 328, 92], between: 'M180 796 V806'
        }
    };

    // Three investors take turns, so the same machinery ends in a different decision.
    // Weights: stocks, bonds, real assets, cash.
    const CASES = [
        { risk: 0.62, optimal: [48, 27, 15, 10], checked: [44, 28, 17, 11], pick: 1 },
        { risk: 0.22, optimal: [22, 48, 12, 18], checked: [25, 45, 13, 17], pick: 2 },
        { risk: 0.85, optimal: [66, 14, 14, 6], checked: [61, 17, 14, 8], pick: 0 }
    ];
    const BIASED = [82, 7, 7, 4];

    const person = (g, x, y, scale) => {
        const node = el('g', { transform: `translate(${x} ${y}) scale(${scale})`, class: 'rm-line' }, g);
        el('circle', { cx: 0, cy: -9, r: 5.5 }, node);
        el('path', { d: 'M-10 11 V7 A10 8 0 0 1 10 7 V11 Z' }, node);
        return node;
    };

    // A link that lights up at `from` and then keeps carrying dots.
    const link = (g, d, cls = 'rm-acc', fill = 'rm-fill-acc') => {
        const path = el('path', { d, class: 'rm-dim' }, g);
        const lit = stroke(g, d, cls);
        const length = path.getTotalLength();
        const dots = Array.from({ length: Math.max(1, Math.round(length / 70)) }, () => dot(g, 0, 0, 3.6, fill));
        return (s, clock, from) => {
            draw(lit, seg(s, from, from + 0.7));
            dots.forEach((node, i) => {
                const at = path.getPointAtLength(((clock * 60 / length + i / dots.length) % 1) * length);
                set(node, { cx: at.x, cy: at.y });
                show(node, seg(s, from + 0.5, from + 0.9));
            });
        };
    };

    const card = (g, [x, y, w, h], title, note) => {
        const node = el('g', {}, g);
        box(node, x, y, w, h, 'rm-card', 9);
        text(node, x + 12, y + 23, title, 'rm-text rm-big');
        if (note) text(node, x + 12, y + h - 11, note, 'rm-text rm-note');
        return node;
    };

    // Market: a price that keeps moving, the news attached to it, and a forecast range.
    const market = (g, rect) => {
        const [x, y, w, h] = rect;
        const node = card(g, rect, 'Market', 'prices \u00b7 text \u00b7 tables \u00b7 graphs');
        const left = x + 12, now = x + w * 0.68, right = x + w - 12;
        // Leaves room for the title above the news cards and the note below the line.
        const mid = (y + 60 + y + h - 28) / 2, amp = (h - 98) / 2.2;
        const price = (u) => 0.55 * Math.sin(u * 0.9) + 0.3 * Math.sin(u * 2.3 + 1) + 0.16 * Math.sin(u * 5.7) + 0.08 * Math.sin(u * 13);
        const fan = el('path', { class: 'rm-band' }, node);
        const line = el('path', { class: 'rm-line' }, node);
        const guess = el('path', { class: 'rm-acc rm-dash' }, node);
        const tip = dot(node, now, 0, 4, 'rm-fill-acc');
        const news = [0, 1, 2].map(() => {
            const item = el('g', {}, node);
            box(item, -9, -30, 18, 14, 'rm-news', 2);
            ln(item, -5, -25, 5, -25, 'rm-acc'); ln(item, -5, -21, 2, -21, 'rm-acc');
            ln(item, 0, -16, 0, -5, 'rm-dim');
            return item;
        });
        const SPAN = 5.2, STEP = 2.1;
        return (s, clock) => {
            const t = clock * 0.45, at = (u) => mid - amp * price(u);
            line.setAttribute('d', poly(Array.from({ length: 90 }, (_, i) => [lerp(left, now, i / 89), at(t - SPAN * (1 - i / 89))])));
            const y0 = at(t), y1 = lerp(y0, mid, 0.7);
            const upper = [], lower = [];
            for (let i = 0; i <= 12; i++) {
                const k = i / 12, px = lerp(now, right, k), c = lerp(y0, y1, k), half = amp * 0.85 * Math.sqrt(k);
                upper.push([px, c - half]); lower.unshift([px, c + half]);
            }
            const open = seg(s, 1.2, 2.2);
            fan.setAttribute('d', `${poly([...upper, ...lower])} Z`);
            show(fan, open); show(guess, open);
            guess.setAttribute('d', `M${now} ${y0} L${right} ${y1}`);
            tip.setAttribute('cy', y0);
            news.forEach((item, i) => {
                const u = (Math.floor(t / STEP) - i) * STEP, k = (t - u) / SPAN;
                item.setAttribute('transform', `translate(${lerp(now, left, k)} ${at(u)})`);
                show(item, k > 0.96 ? 0 : Math.min(seg(k, 0, 0.05), 1 - seg(k, 0.88, 0.96)) * seg(s, 0.8, 1.4));
            });
        };
    };

    // Investors: different people, different profiles; one of them is served at a time.
    const investors = (g, rect) => {
        const [x, y, w, h] = rect;
        const node = card(g, rect, 'Investors', 'goals \u00b7 risk \u00b7 behavior');
        const cell = (w - 16) / 3, base = y + h / 2 + (h < 110 ? 1 : 6);
        const people = CASES.map((item, i) => {
            const cx = x + 8 + i * cell;
            const halo = box(node, cx + 2, base - 23, cell - 4, 42, 'rm-halo', 8);
            if (i === 1) { person(node, cx + cell * 0.2, base, 0.85); person(node, cx + cell * 0.36, base + 4, 0.6); } else person(node, cx + cell * 0.26, base, 1);
            const bars = [0, 1, 2].map((k) => {
                const by = base - 12 + k * 11;
                ln(node, cx + cell * 0.52, by, cx + cell * 0.9, by, 'rm-track');
                return ln(node, cx + cell * 0.52, by, cx + cell * 0.52, by, 'rm-value');
            });
            return { halo, bars, x0: cx + cell * 0.52, len: cell * 0.38, goal: [[0.6, 0.75, 0.4], [0.25, 0.9, 0.65], [0.95, 0.4, 0.85]][i] };
        });
        return (s, clock, k) => people.forEach(({ halo, bars, x0, len, goal }, i) => {
            show(halo, i === k ? seg(s, 3, 3.6) : 0);
            bars.forEach((bar, j) => {
                const drift = 0.05 * Math.sin(clock * 1.1 + i * 2 + j);
                bar.setAttribute('x2', x0 + len * clamp(goal[j] + drift) * ease(seg(s, 1.6 + i * 0.3, 2.6 + i * 0.3)));
                bar.setAttribute('class', i === k && s > 3.2 ? 'rm-value is-on' : 'rm-value');
            });
        });
    };

    const optimize = (g, rect) => {
        const [x, y, w, h] = rect;
        const node = card(g, rect, 'Portfolio optimization');
        const left = x + 18, top = y + 36, gw = w - 36, gh = h - 50;
        el('path', { d: `M${left} ${top} V${top + gh} H${left + gw}`, class: 'rm-dim' }, node);
        const curve = (t) => [left + gw * (0.12 + 0.84 * t * t), top + gh * (0.86 - 0.8 * Math.sqrt(t) * (1.08 - 0.08 * t))];
        const cloud = [[0.34, 0.72], [0.45, 0.6], [0.55, 0.78], [0.5, 0.45], [0.66, 0.55], [0.76, 0.72], [0.64, 0.36], [0.84, 0.45], [0.9, 0.62]]
            .map(([a, b]) => dot(node, left + gw * a, top + gh * b, 3, 'rm-fill-soft'));
        const frontier = stroke(node, poly(Array.from({ length: 40 }, (_, i) => curve(i / 39))), 'rm-acc');
        const best = dot(node, 0, 0, 6, 'rm-fill-acc');
        return (s, clock, k) => {
            cloud.forEach((item, i) => show(item, seg(s, 5.8 + i * 0.08, 6 + i * 0.08) * (0.65 + 0.35 * Math.sin(clock * 2 + i * 1.7))));
            draw(frontier, ease(seg(s, 6.2, 7.2)));
            const settle = ease(seg(s, 7.1, 8.4)), goal = 0.25 + 0.65 * CASES[k].risk;
            const [cx, cy] = curve(clamp(lerp(0.98, goal, settle) + 0.025 * Math.sin(clock * 1.6) * settle));
            set(best, { cx, cy });
            show(best, seg(s, 7, 7.2));
        };
    };

    const recommend = (g, rect) => {
        const [x, y, w, h] = rect;
        const node = card(g, rect, 'Recommender system');
        const top = y + 34, gap = (h - 42) / 3, bar = gap - 5, px = x + 66, pw = w - 80;
        const who = person(node, x + 30, top + gap * 1.45, 1.15);
        const items = [0, 1, 2].map((i) => {
            const item = el('g', {}, node);
            const back = box(item, px, 0, pw, bar, 'rm-tile', 4);
            const fit = el('rect', { x: px + 8, y: bar / 2 - 2.5, width: 0, height: 5, rx: 2.5, class: 'rm-fill-soft' }, item);
            return { item, back, fit, i };
        });
        return (s, clock, k) => {
            show(who, seg(s, 6, 6.4));
            const rank = ease(seg(s, 7.6, 8.5)), pick = CASES[k].pick;
            items.forEach(({ item, back, fit, i }) => {
                const slot = i === pick ? 0 : i < pick ? i + 1 : i;
                item.setAttribute('transform', `translate(0 ${top + gap * lerp(i, slot, rank)})`);
                show(item, seg(s, 6.2 + i * 0.15, 6.5 + i * 0.15));
                const score = (i === pick ? 0.88 : 0.3 + 0.18 * ((i + 1) % 3)) + 0.03 * Math.sin(clock * 1.8 + i * 2);
                fit.setAttribute('width', (pw - 16) * score * ease(seg(s, 6.6, 7.5)));
                const first = i === pick && rank > 0.5;
                fit.setAttribute('class', first ? 'rm-fill-acc' : 'rm-fill-soft');
                back.setAttribute('class', first ? 'rm-map-chip' : 'rm-tile');
            });
        };
    };

    // Decision: the model-based portfolio next to the one the AI makes. The AI's is
    // tilted at first and comes right once its bias is understood and evaluated.
    const decision = (g, rect, tall) => {
        const [x, y, w, h] = rect;
        const node = card(g, rect, 'Decision');
        const cw = tall ? 40 : 52, top = y + (tall ? 12 : 40), ch = h - (tall ? 38 : 74);
        const centers = tall ? [x + 116, x + 172] : [x + 50, x + w - 50];
        const columns = centers.map((cx, c) => {
            box(node, cx - cw / 2, top, cw, ch, 'rm-tile', 5);
            text(node, cx, top + ch + (tall ? 17 : 21), ['optimized', 'AI'][c], 'rm-text rm-note', 'middle');
            const parts = [0, 1, 2, 3].map((i) => el('rect', { x: cx - cw / 2 + 3, width: cw - 6, height: 0, rx: 2, class: `rm-w${i}` }, node));
            const mark = stroke(node, `M${cx - 9} ${top + ch - 14} l6 7 l12 -14`, 'rm-tick');
            return { parts, mark };
        });
        const fill = ({ parts }, weights, grow) => {
            let from = top + ch - 3;
            parts.forEach((part, i) => {
                const size = (ch - 6) * weights[i] / 100 * grow;
                from -= size;
                set(part, { y: from, height: Math.max(0, size - 2) });
            });
        };
        return (s, clock, k) => {
            const { optimal, checked } = CASES[k];
            fill(columns[0], optimal, ease(seg(s, 8.8, 9.8)));
            const fixed = ease(seg(s, 23.6, 24.8));
            fill(columns[1], BIASED.map((v, i) => lerp(v, checked[i], fixed)), ease(seg(s, 15, 16)));
            columns[1].parts[0].setAttribute('class', s > 19 && fixed < 0.7 ? 'rm-fill-alt' : 'rm-w0');
            draw(columns[1].mark, seg(s, 24.8, 25.2));
        };
    };

    // Outer layer, first half: which way does the AI lean?
    const bias = (g, rect, tall) => {
        const [x, y, w] = rect;
        text(g, x + 4, y + 20, 'Understand its bias', 'rm-text rm-big');
        const cell = w / 3;
        const gauges = ['sector', 'size', 'momentum'].map((name, i) => {
            const cx = x + cell * (i + 0.5), cy = y + (tall ? 48 : 54), half = cell * 0.38;
            ln(g, cx - half, cy, cx + half, cy, 'rm-dim');
            ln(g, cx, cy - 9, cx, cy + 9, 'rm-line');
            text(g, cx, cy + (tall ? 25 : 30), name, 'rm-text rm-note', 'middle');
            const reach = ln(g, cx, cy, cx, cy, 'rm-lean');
            return { cx, half, reach, node: dot(g, cx, cy, 7, 'rm-fill-alt'), lean: [0.78, 0.6, -0.68][i] };
        });
        return (s, clock) => gauges.forEach(({ cx, half, reach, node, lean }, i) => {
            const out = ease(seg(s, 19 + i * 0.35, 20 + i * 0.35));
            const at = cx + half * lean * out + 2.5 * Math.sin(clock * 3 + i * 2) * out;
            node.setAttribute('cx', at);
            reach.setAttribute('x2', at);
            show(node, seg(s, 18.7, 19));
            show(reach, out);
        });
    };

    // Outer layer, second half: accuracy alone looks fine, the other tests do not.
    const evaluate = (g, rect, tall) => {
        const [x, y, w] = rect;
        text(g, x + 4, y + 20, 'Evaluate it beyond accuracy', 'rm-text rm-big');
        const names = ['accuracy', 'bias', 'retrieval', 'grounding'], cell = w / names.length;
        const tests = names.map((name, i) => {
            const bx = x + 6 + i * cell, bw = cell - 18, by = y + (tall ? 42 : 48);
            el('rect', { x: bx, y: by, width: bw, height: 12, rx: 6, class: 'rm-tile' }, g);
            text(g, bx + bw / 2, by + (tall ? 31 : 36), name, 'rm-text rm-note', 'middle');
            return { bw, bar: el('rect', { x: bx, y: by, width: 0, height: 12, rx: 6, class: 'rm-fill-acc' }, g), first: [0.9, 0.3, 0.55, 0.42][i], last: [0.9, 0.84, 0.82, 0.86][i] };
        });
        return (s) => tests.forEach(({ bar, bw, first, last }, i) => {
            const up = ease(seg(s, 21 + i * 0.3, 21.8 + i * 0.3)), again = ease(seg(s, 23.6, 24.8));
            const value = lerp(first, last, again);
            bar.setAttribute('width', bw * value * up);
            bar.setAttribute('class', value < 0.7 ? 'rm-fill-alt' : 'rm-fill-acc');
        });
    };

    const buildScene = (svg, mode) => {
        const L = LAYOUTS[mode], tall = mode === 'tall';
        svg.innerHTML = '';
        svg.setAttribute('viewBox', `0 0 ${L.view.join(' ')}`);
        const layers = ['outer', 'ai', 'core'].map((name, i) => box(svg, ...L[name], `rm-layer rm-layer-${name}`, [26, 20, 12][i]));
        const outer = el('g', {}, svg), ai = el('g', {}, svg), methods = el('g', {}, svg), models = el('g', {}, svg);

        const parts = {
            market: market(models, L.market), investors: investors(models, L.investors),
            optimize: optimize(methods, L.optimize), recommend: recommend(methods, L.recommend), decision: decision(methods, L.decision, tall)
        };
        const inputs = L.toMethods.map((d) => link(methods, d)), results = L.toDecision.map((d) => link(methods, d));
        const learn = L.learn ? link(methods, L.learn, 'rm-acc') : null;
        if (L.learnLabel) {
            box(methods, L.learnLabel[0] - 102, L.learnLabel[1] - 6, 204, 20, 'rm-plate', 4);
            text(methods, L.learnLabel[0], L.learnLabel[1] + 9, 'decision-focused learning', 'rm-text rm-note', 'middle');
        }

        text(ai, ...L.aiTitle, '\u2726 AI: LLMs and agents', 'rm-text-acc rm-layer-title');
        const lane = link(ai, L.lane);
        const names = tall ? ['reads', 'uses tools', 'decides'] : ['reads and informs', 'uses them as tools', 'decides by itself'];
        const pills = L.pills.map(([cx, cy, w], i) => {
            const plate = box(ai, cx - w / 2, cy - 18, w, 36, 'rm-pill', 18);
            const label = text(ai, cx, cy + 5, names[i], 'rm-text rm-pill-text', 'middle');
            return { plate, label };
        });
        const exchange = L.exchange.map((d) => link(ai, d));
        const verdict = link(ai, L.verdict);

        text(outer, ...L.outerTitle, 'Understanding and evaluating AI in finance', 'rm-text rm-layer-title');
        const probe = link(outer, L.probe, 'rm-alt', 'rm-fill-alt'), between = link(outer, L.between, 'rm-alt', 'rm-fill-alt'), back = link(outer, L.back);
        const lean = bias(outer, L.bias, tall), tests = evaluate(outer, L.evaluate, tall);

        return (s, clock, k, phase, alpha) => {
            // A layer that has not been reached yet stays visible, but faint, so the
            // nested structure can be read at any moment.
            show(models, alpha);
            show(methods, lerp(0.3, 1, seg(s, 5, 5.6)) * alpha);
            show(ai, lerp(0.3, 1, seg(s, 11, 11.6)) * alpha);
            show(outer, lerp(0.3, 1, seg(s, 18, 18.6)) * alpha);
            const reached = [phase >= 3, phase >= 2, true], focus = [phase === 3, phase === 2, phase < 2];
            layers.forEach((layer, i) => {
                layer.classList.toggle('is-reached', reached[i]);
                layer.classList.toggle('is-focus', focus[i]);
            });
            for (const key in parts) parts[key](s, clock, k);
            inputs.forEach((run) => run(s, clock, 5.1));
            results.forEach((run) => run(s, clock, 8.3));
            if (learn) learn(s, clock, 9.8);
            [0, 1, 2].forEach((i) => pills[i].plate.setAttribute('class', s > [11.6, 13, 14.4][i] ? 'rm-pill is-on' : 'rm-pill'));
            [0, 1, 2].forEach((i) => pills[i].label.setAttribute('class', s > [11.6, 13, 14.4][i] ? 'rm-text-inv rm-pill-text' : 'rm-text rm-pill-text'));
            lane(s, clock, 12.4);
            exchange.forEach((run, i) => run(s, clock, i < 2 ? 11.8 : 13.2));
            verdict(s, clock, 14.6);
            probe(s, clock, 18.3); between(s, clock, 20.6); back(s, clock, 22.8);
            lean(s, clock); tests(s);
        };
    };

    const mount = (figure) => {
        if (!figure || figure.dataset.ready) return;
        figure.dataset.ready = 'true';
        const reduced = document.documentElement.hasAttribute('data-reduce-motion')
            || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        figure.innerHTML = `
            <svg role="img" aria-label="Three nested layers. At the core, models of the market and of investors feed portfolio optimization and recommender systems, which make a decision. Around it, LLMs and agents inform the models, use them as tools and make their own decisions. Around the AI, its bias is understood and it is evaluated beyond accuracy."></svg>
            <figcaption>
                <ol class="research-motion-steps">
                    ${PHASES.map((item, i) => `<li><button type="button" class="research-motion-step">${i + 1}. ${item.name}</button></li>`).join('')}
                </ol>
                <div class="research-overview-captions">
                    ${PHASES.map((item) => `<p class="research-motion-caption">${item.caption}</p>`).join('')}
                </div>
                <span class="research-motion-controls"><button type="button" class="research-motion-toggle"></button></span>
            </figcaption>`;
        const svg = figure.querySelector('svg');
        const steps = [...figure.querySelectorAll('.research-motion-step')];
        const captions = [...figure.querySelectorAll('.research-motion-caption')];
        const toggle = figure.querySelector('.research-motion-toggle');
        const state = { s: reduced ? REST : 0, clock: 0, round: 0, paused: reduced, visible: !('IntersectionObserver' in window), mode: '' };
        figure._researchOverview = state;
        let update = null, shown = -1, last = 0;

        const render = () => {
            const phase = PHASES.reduce((found, item, i) => (state.s >= item.at ? i : found), 0);
            const alpha = state.paused ? 1 : Math.min(0.3 + 0.7 * seg(state.s, 0, 0.5), 1 - 0.7 * seg(state.s, TOTAL - 0.5, TOTAL));
            update(state.s, state.clock, state.round % CASES.length, phase, alpha);
            if (phase === shown) return;
            shown = phase;
            steps.forEach((step, i) => step.setAttribute('aria-current', i === phase ? 'true' : 'false'));
            captions.forEach((caption, i) => {
                caption.classList.toggle('is-shown', i === phase);
                caption.setAttribute('aria-hidden', i === phase ? 'false' : 'true');
            });
        };
        const fit = () => {
            if (!figure.clientWidth) return;
            const mode = figure.clientWidth < 600 ? 'tall' : 'wide';
            if (mode === state.mode) return;
            state.mode = mode;
            figure.dataset.layout = mode;
            update = buildScene(svg, mode);
            render();
        };
        const syncToggle = () => {
            toggle.innerHTML = state.paused ? '&#9654;' : '&#10074;&#10074;';
            toggle.setAttribute('aria-label', state.paused ? 'Play animation' : 'Pause animation');
        };
        toggle.addEventListener('click', () => {
            state.paused = !state.paused;
            if (!state.paused && state.s >= REST) state.s = 0;
            syncToggle();
            render();
        });
        steps.forEach((step, i) => step.addEventListener('click', () => {
            // While paused, show the finished phase instead of its empty start.
            state.s = state.paused ? (PHASES[i + 1] ? PHASES[i + 1].at - 0.05 : REST) : PHASES[i].at;
            render();
        }));
        const tick = (now) => {
            if (!figure.isConnected) return;
            const dt = Math.min(now - last, 100) / 1000;
            last = now;
            if (state.visible && !state.paused && update) {
                state.clock += dt;
                state.s += dt;
                if (state.s >= TOTAL) { state.s -= TOTAL; state.round += 1; }
                render();
            }
            requestAnimationFrame(tick);
        };
        syncToggle();
        fit();
        state.render = render;
        if ('IntersectionObserver' in window) {
            new IntersectionObserver((entries) => entries.forEach((entry) => { state.visible = entry.isIntersecting; })).observe(figure);
        }
        if ('ResizeObserver' in window) new ResizeObserver(fit).observe(figure);
        else window.addEventListener('resize', fit);
        requestAnimationFrame((now) => { last = now; tick(now); });
    };

    return { mount };
})();
