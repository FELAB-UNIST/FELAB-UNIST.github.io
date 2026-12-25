// The big picture on the Research page: one wide animation that connects the four
// research areas. Markets and investors are modeled, the models feed decisions,
// LLMs span the whole process while their bias is studied, checked and evaluated,
// and what survives becomes an investment strategy.
// Uses the drawing helpers and rm-* styles of research-motion.js.
const ResearchOverview = (() => {
    const { el, clamp, seg, ease, lerp, show, set, text, ln, box, dot, stroke, draw, poly, walk } = ResearchMotion.kit;

    // Phase boundaries in seconds.
    const PHASES = [
        { at: 0, name: 'Model', caption: 'We model both sides of the problem: markets, through time series, text, tables and graphs, and the investors and households who hold the assets.' },
        { at: 5, name: 'Decide', caption: 'The models feed the decision itself, through decision-focused learning, portfolio optimization and personalized recommendation.' },
        { at: 10.5, name: 'Evaluate', caption: 'LLMs in finance span the whole process. We study where their bias comes from, check for it, and evaluate the results with care.' },
        { at: 16, name: 'Strategy', caption: 'What holds up under that evaluation becomes an investment strategy, built for the market and for the investor.' }
    ];
    const TOTAL = 21.5;
    const HOLD = 20.6; // everything is drawn by here

    const LAYOUTS = {
        wide: {
            view: [1120, 524],
            frame: [14, 24, 836, 486],
            market: [34, 54, 340, 152], investors: [34, 220, 340, 138],
            decisions: [440, 54, 390, 304], row: 86, glyph: 1.25, labelX: 196,
            checks: [34, 384, 796, 112],
            strategy: [902, 54, 204, 442],
            links: ['M374 130 H407 V206 H440', 'M374 289 H407 V206 H440', 'M635 358 V384', 'M830 440 H902']
        },
        tall: {
            view: [360, 1012],
            frame: [6, 22, 348, 792],
            market: [16, 48, 328, 148], investors: [16, 206, 328, 138],
            decisions: [16, 370, 328, 230], row: 63, glyph: 0.95, labelX: 146,
            checks: [16, 626, 328, 176],
            strategy: [16, 846, 328, 156],
            links: ['M344 122 H349 V357 H180 V370', 'M180 344 V370', 'M180 600 V626', 'M180 802 V846']
        }
    };

    const group = (g, x, y, scale = 1) => el('g', { transform: `translate(${x} ${y}) scale(${scale})` }, g);
    const person = (g, x, y, s = 1, cls = 'rm-line') => {
        const node = group(g, x, y, s);
        el('circle', { cx: 0, cy: -9, r: 5.5, class: cls }, node);
        el('path', { d: 'M-10 11 V7 A10 8 0 0 1 10 7 V11 Z', class: cls }, node);
        return node;
    };
    const check = (g, x, y) => stroke(g, `M${x - 5} ${y} l4 4 l7 -9`, 'rm-acc rm-thick');
    const panel = (g, [x, y, w, h], number, title) => {
        const outline = box(g, x, y, w, h, 'rm-panel', 10);
        const label = text(g, x + 12, y + 22, '', 'rm-text rm-strong');
        if (number) {
            const tag = el('tspan', { class: 'rm-text-acc' }, label);
            tag.textContent = `${number}  `;
        }
        el('tspan', {}, label).textContent = title;
        return { outline, on: (active) => outline.setAttribute('class', active ? 'rm-panel is-active' : 'rm-panel') };
    };
    // A dot stream that runs along a link while it is active.
    const stream = (g, d) => {
        const path = el('path', { d, class: 'rm-dim' }, g);
        const lit = stroke(g, d, 'rm-acc');
        const dots = [0, 1, 2].map(() => dot(g, 0, 0, 3.4, 'rm-fill-acc'));
        const length = path.getTotalLength();
        return (s, from, to) => {
            draw(lit, seg(s, from, from + 0.7));
            dots.forEach((node, i) => {
                const t = (s - from) / 1.4 - i / 3;
                const on = s > from && s < to && t > 0;
                show(node, on ? 1 : 0);
                if (!on) return;
                const at = path.getPointAtLength((t % 1) * length);
                set(node, { cx: at.x, cy: at.y });
            });
        };
    };

    // ---- 03 Market: four kinds of data ----
    const market = (g, [x, y, w]) => {
        const gap = 8, tw = (w - 24 - gap * 3) / 4, th = 82;
        const tiles = ['Time series', 'Text', 'Tables', 'Graphs'].map((name, i) => {
            const tx = x + 12 + i * (tw + gap);
            box(g, tx, y + 34, tw, th, 'rm-tile', 6);
            text(g, tx + tw / 2, y + 134, name, 'rm-text rm-tiny', 'middle');
            return group(g, tx + (tw - 60) / 2, y + 40);
        });
        const series = [[3, 'rm-acc', 0.06], [11, 'rm-line', 0]].map(([seed, cls, drift]) =>
            stroke(tiles[0], poly(walk(18, seed, drift).map((v, i) => [i * 60 / 17, 60 - v * 50])), cls));
        const words = [[0, 52], [0, 38], [0, 58], [0, 46], [0, 30]].map(([, len], i) =>
            stroke(tiles[1], `M1 ${10 + i * 12.5} H${1 + len}`, i === 1 || i === 3 ? 'rm-acc rm-word' : 'rm-line rm-word'));
        const cells = [];
        for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
            cells.push(el('rect', { x: 1 + c * 20, y: 6 + r * 15, width: 18, height: 13, rx: 2, class: r === 0 ? 'rm-fill' : (r + c * 2) % 4 === 1 ? 'rm-fill-acc' : 'rm-band' }, tiles[2]));
        }
        const nodes = [[30, 34], [8, 14], [50, 10], [55, 48], [30, 62], [5, 50]];
        const edges = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [3, 4], [5, 1]].map(([a, b]) => stroke(tiles[3], `M${nodes[a]} L${nodes[b]}`, 'rm-dim'));
        const points = nodes.map(([cx, cy], i) => dot(tiles[3], cx, cy, i ? 4 : 6, i ? 'rm-fill' : 'rm-fill-acc'));
        return (s) => {
            series.forEach((line, i) => draw(line, ease(seg(s, 0.3 + i * 0.3, 1.8 + i * 0.3))));
            words.forEach((word, i) => draw(word, seg(s, 0.8 + i * 0.22, 1.1 + i * 0.22)));
            cells.forEach((cell, i) => show(cell, seg(s, 1.4 + i * 0.09, 1.6 + i * 0.09)));
            points.forEach((point, i) => show(point, seg(s, 2 + i * 0.12, 2.2 + i * 0.12)));
            edges.forEach((edge, i) => draw(edge, seg(s, 2.3 + i * 0.1, 2.6 + i * 0.1)));
        };
    };

    // ---- 04 Investors and households ----
    const investors = (g, [x, y, w]) => {
        const one = el('g', {}, g), home = el('g', {}, g);
        person(one, x + 36, y + 72, 1.35);
        text(g, x + 36, y + 116, 'Investor', 'rm-text rm-tiny', 'middle');
        const hx = x + 104, hy = y + 38;
        el('path', { d: `M${hx - 29} ${hy + 22} L${hx} ${hy} L${hx + 29} ${hy + 22} M${hx - 23} ${hy + 18} V${hy + 58} H${hx + 23} V${hy + 18}`, class: 'rm-line' }, home);
        person(home, hx - 9, hy + 44, 0.8, 'rm-acc');
        person(home, hx + 10, hy + 47, 0.6, 'rm-acc');
        text(g, hx, y + 116, 'Household', 'rm-text rm-tiny', 'middle');
        const x1 = x + 218, x2 = x + w - 16;
        const sliders = ['Risk', 'Goals', 'Horizon'].map((name, i) => {
            const sy = y + 48 + i * 29;
            text(g, x1 - 12, sy + 4, name, 'rm-text rm-tiny', 'end');
            ln(g, x1, sy, x2, sy, 'rm-dim');
            return { fill: ln(g, x1, sy, x1, sy, 'rm-acc rm-thick'), knob: dot(g, x1, sy, 5, 'rm-fill-acc') };
        });
        const target = [0.68, 0.42, 0.84];
        return (s) => {
            show(one, seg(s, 2.2, 2.7));
            show(home, seg(s, 2.6, 3.1));
            sliders.forEach((slider, i) => {
                const at = lerp(x1, x2, target[i] * ease(seg(s, 3 + i * 0.25, 4 + i * 0.25)));
                slider.fill.setAttribute('x2', at);
                slider.knob.setAttribute('cx', at);
            });
        };
    };

    // ---- 02 Decisions: three rows, each a 130x60 drawing plus a label ----
    const decisions = (g, [x, y], layout) => {
        const rows = [['Decision-focused', 'learning'], ['Portfolio', 'optimization'], ['Personalized', 'recommendation']].map((label, i) => {
            const top = y + 34 + i * layout.row;
            if (i) ln(g, x + 12, top - 1, x + layout.decisions[2] - 12, top - 1, 'rm-rule');
            const mid = top + 30 * layout.glyph + 3;
            label.forEach((part, k) => text(g, x + layout.labelX, mid - 4 + k * 17, part, 'rm-text rm-bold'));
            return group(g, x + 14, top + 3, layout.glyph);
        });
        // Prediction -> decision, with the regret sent back into the prediction.
        const a = rows[0];
        const forecast = stroke(a, poly(walk(12, 5, 0.1).map((v, i) => [2 + i * 4, 30 - v * 26])), 'rm-line');
        const forward = stroke(a, 'M54 18 H78 M73 13 L78 18 L73 23', 'rm-line');
        const bars = [0, 1, 2].map((i) => el('rect', { x: 88 + i * 14, width: 10, y: 32, height: 0, rx: 1.5, class: 'rm-fill-acc' }, a));
        const back = stroke(a, 'M106 38 V50 H26 V38 M21 43 L26 38 L31 43', 'rm-alt');
        const regret = text(a, 66, 46, 'regret', 'rm-text-alt rm-tiny', 'middle');
        // Efficient frontier with a point moving to the best trade-off.
        const b = rows[1];
        el('path', { d: 'M4 2 V54 H124', class: 'rm-dim' }, b);
        const curve = (t) => [22 + 96 * t * t, 46 - 40 * Math.sqrt(t) * (1.1 - 0.12 * t)];
        const cloud = [[48, 40], [64, 34], [80, 42], [70, 24], [94, 30], [104, 40], [56, 28], [90, 20]].map(([cx, cy]) => dot(b, cx, cy, 2.4, 'rm-fill-soft'));
        const frontier = stroke(b, poly(Array.from({ length: 30 }, (_, i) => curve(i / 29))), 'rm-acc');
        const best = dot(b, 0, 0, 5.5, 'rm-fill-alt');
        // Candidate products re-ranked for this person.
        const c = rows[2];
        const who = person(c, 14, 30, 1.1);
        const link = stroke(c, 'M32 29 H50 M45 24 L50 29 L45 34', 'rm-line');
        const cards = [[40, 0, 1], [58, 1, 2], [50, 2, 0]].map(([len, from, to]) => {
            const node = el('g', {}, c);
            box(node, 58, 0, 68, 16, 'rm-tile', 4);
            const bar = el('rect', { x: 63, y: 6, width: len - 6, height: 4, rx: 2, class: 'rm-fill-soft' }, node);
            return { node, bar, from, to };
        });
        const pick = check(c, 119, 9);
        return (s) => {
            draw(forecast, ease(seg(s, 5.9, 6.8)));
            draw(forward, seg(s, 6.7, 7));
            const learn = ease(seg(s, 8, 8.8));
            [[12, 22], [26, 10], [18, 28]].forEach(([h0, h1], i) => {
                const h = lerp(h0, h1, learn) * ease(seg(s, 6.9, 7.4));
                set(bars[i], { y: 32 - h, height: h });
            });
            draw(back, seg(s, 7.4, 8.1));
            show(regret, seg(s, 7.6, 8));
            cloud.forEach((node, i) => show(node, seg(s, 6.3 + i * 0.07, 6.5 + i * 0.07)));
            draw(frontier, ease(seg(s, 6.9, 7.9)));
            const [px, py] = curve(lerp(0.95, 0.42, ease(seg(s, 7.9, 9))));
            set(best, { cx: px, cy: py });
            show(best, seg(s, 7.8, 8));
            show(who, seg(s, 6.8, 7.1));
            draw(link, seg(s, 7.1, 7.5));
            const rank = ease(seg(s, 8.2, 9));
            cards.forEach(({ node, bar, from, to }) => {
                node.setAttribute('transform', `translate(0 ${lerp(from, to, rank) * 20})`);
                show(node, seg(s, 7.4 + from * 0.15, 7.6 + from * 0.15));
                bar.setAttribute('class', to === 0 && rank > 0.6 ? 'rm-fill-acc' : 'rm-fill-soft');
            });
            draw(pick, seg(s, 9, 9.3));
        };
    };

    // ---- 01 Bias and evaluation: three cells, each a 170x50 drawing ----
    const checks = (g, [x, y, w, h], layout, tall) => {
        const names = ['Understand bias', 'Check for bias', 'Evaluate'];
        const cells = names.map((name, i) => {
            if (tall) {
                const top = y + 8 + i * 56;
                if (i) ln(g, x + 12, top - 1, x + w - 12, top - 1, 'rm-rule');
                text(g, x + 12, top + 30, name, 'rm-text rm-bold');
                return group(g, x + 142, top + 1);
            }
            const cw = w / 3, left = x + i * cw;
            if (i) ln(g, left, y + 14, left, y + h - 14, 'rm-rule');
            text(g, left + 16, y + 24, name, 'rm-text rm-bold');
            return group(g, left + 24, y + 38, 1.28);
        });
        // Models lean away from neutral on the same evidence.
        const a = cells[0];
        ln(a, 4, 24, 166, 24, 'rm-dim');
        ln(a, 85, 14, 85, 34, 'rm-line');
        [['sell', 4, 'start'], ['neutral', 85, 'middle'], ['buy', 166, 'end']].forEach(([label, lx, anchor]) => text(a, lx, 47, label, 'rm-text rm-tiny', anchor));
        const leans = [[-46, 'rm-fill-alt'], [28, 'rm-fill-acc'], [58, 'rm-fill']].map(([shift, cls]) => ({ shift, node: dot(a, 85, 24, 6, cls) }));
        // A test window that overlaps the training data is moved past the cutoff.
        const b = cells[1];
        ln(b, 4, 34, 166, 34, 'rm-dim');
        el('rect', { x: 4, y: 29, width: 81, height: 10, rx: 2, class: 'rm-band' }, b);
        text(b, 4, 50, 'training data', 'rm-text rm-tiny');
        const cutoff = stroke(b, 'M85 6 V42', 'rm-line');
        const cutoffLabel = text(b, 89, 50, 'cutoff', 'rm-text rm-tiny');
        const probe = el('g', {}, b);
        const probeBox = box(probe, 0, 8, 52, 18, 'rm-alt', 4);
        const probeText = text(probe, 26, 21, 'test', 'rm-text-alt rm-tiny', 'middle');
        const fixed = check(b, 156, 17);
        // Scorecard.
        const c = cells[2];
        const score = ['out of sample', 'after costs', 'robustness'].map((label, i) => {
            const cy = 9 + i * 17;
            text(c, 22, cy + 4, label, 'rm-text rm-tiny');
            box(c, 4, cy - 6, 12, 12, 'rm-tile', 3);
            const track = el('rect', { x: 108, y: cy - 3, width: 58, height: 6, rx: 3, class: 'rm-band' }, c);
            return { track, tick: stroke(c, `M6 ${cy} l3 3.5 l6 -8`, 'rm-acc rm-thick'), bar: el('rect', { x: 108, y: cy - 3, width: 0, height: 6, rx: 3, class: 'rm-fill-acc' }, c), to: [44, 32, 50][i] };
        });
        return (s) => {
            leans.forEach(({ shift, node }, i) => {
                show(node, seg(s, 11, 11.3));
                node.setAttribute('cx', 85 + shift * ease(seg(s, 11.5 + i * 0.2, 12.4 + i * 0.2)));
            });
            draw(cutoff, seg(s, 12.2, 12.6));
            show(cutoffLabel, seg(s, 12.4, 12.7));
            const move = ease(seg(s, 13.4, 14.2));
            show(probe, seg(s, 12.6, 12.9));
            probe.setAttribute('transform', `translate(${lerp(26, 92, move)} 0)`);
            probeBox.setAttribute('class', move > 0.6 ? 'rm-acc' : 'rm-alt');
            probeText.setAttribute('class', `${move > 0.6 ? 'rm-text-acc' : 'rm-text-alt'} rm-tiny`);
            draw(fixed, seg(s, 14.2, 14.5));
            score.forEach(({ tick, bar, to }, i) => {
                bar.setAttribute('width', to * ease(seg(s, 14 + i * 0.4, 14.7 + i * 0.4)));
                draw(tick, seg(s, 14.7 + i * 0.4, 14.9 + i * 0.4));
            });
        };
    };

    // ---- Output: allocation plus the path toward the investor's goal ----
    const strategy = (g, [x, y, w, h], tall) => {
        const weights = [['Stocks', 45], ['Bonds', 30], ['Real assets', 15], ['Cash', 10]];
        const bw = tall ? 58 : 84, by = tall ? 48 : 58, gap = tall ? 27 : 38;
        const bars = weights.map(([name, value], i) => {
            const cy = y + by + i * gap;
            text(g, x + 12, cy + 4, name, 'rm-text rm-tiny');
            const bx = x + 84;
            return {
                value, max: tall ? 42 : 74,
                rect: el('rect', { x: bx, y: cy - 6, width: 0, height: 12, rx: 2, class: i ? 'rm-fill-acc' : 'rm-fill' }, g),
                label: text(g, bx, cy + 4, '', 'rm-text rm-tiny'), bx
            };
        });
        const px = tall ? x + 176 : x + 16, pw = tall ? w - 192 : w - 32;
        const top = tall ? y + 44 : y + 226, ph = tall ? 92 : h - 252;
        el('path', { d: `M${px} ${top} V${top + ph} H${px + pw}`, class: 'rm-dim' }, g);
        const goalY = top + 24;
        const goal = ln(g, px, goalY, px + pw, goalY, 'rm-alt rm-dash');
        const goalText = text(g, px + 6, goalY - 7, 'investor goal', 'rm-text-alt rm-tiny');
        const n = 40, wobble = walk(n, 21);
        const pts = wobble.map((v, i) => {
            const t = i / (n - 1);
            return [px + 4 + (pw - 10) * t, lerp(top + ph - 10, goalY, Math.pow(t, 1.15)) - (v - lerp(wobble[0], wobble[n - 1], t)) * ph * 0.22];
        });
        const path = stroke(g, poly(pts), 'rm-acc rm-thick');
        const head = dot(g, 0, 0, 5, 'rm-fill-acc');
        return (s) => {
            bars.forEach(({ rect, label, bx, value, max }, i) => {
                const t = ease(seg(s, 16.8 + i * 0.15, 17.6 + i * 0.15));
                const width = max * value / 45 * t;
                rect.setAttribute('width', width);
                label.setAttribute('x', bx + width + 5);
                label.textContent = `${Math.round(value * t)}%`;
                show(label, seg(t, 0, 0.2));
            });
            show(goal, seg(s, 17.6, 17.9));
            show(goalText, seg(s, 17.6, 17.9));
            const t = ease(seg(s, 17.9, 20.2));
            draw(path, t);
            const [hx, hy] = pts[Math.round(t * (n - 1))];
            set(head, { cx: hx, cy: hy });
            show(head, t > 0 && t < 1 ? 1 : t === 1 ? 1 : 0);
        };
    };

    const buildScene = (svg, mode) => {
        const layout = LAYOUTS[mode], tall = mode === 'tall';
        svg.innerHTML = '';
        svg.setAttribute('viewBox', `0 0 ${layout.view.join(' ')}`);
        const g = el('g', {}, svg);
        // LLMs in Finance encloses the whole process.
        const [fx, fy, fw, fh] = layout.frame, r = 16;
        const frame = box(g, fx, fy, fw, fh, 'rm-frame', r);
        const orbit = el('path', { d: `M${fx + r} ${fy} H${fx + fw - r} Q${fx + fw} ${fy} ${fx + fw} ${fy + r} V${fy + fh - r} Q${fx + fw} ${fy + fh} ${fx + fw - r} ${fy + fh} H${fx + r} Q${fx} ${fy + fh} ${fx} ${fy + fh - r} V${fy + r} Q${fx} ${fy} ${fx + r} ${fy}`, fill: 'none', stroke: 'none' }, g);
        const around = orbit.getTotalLength();
        const sparks = [0, 1, 2, 3].map(() => dot(g, 0, 0, 4, 'rm-fill-acc'));
        el('rect', { x: fx + 18, y: fy - 14, width: 184, height: 28, rx: 14, class: 'rm-fill-acc' }, g);
        text(g, fx + 110, fy + 5, '\u2726 01  LLMs in Finance', 'rm-text-inv rm-strong', 'middle');

        const links = layout.links.map((d) => stream(g, d));
        const panels = [
            panel(g, layout.market, '03', 'Market'),
            panel(g, layout.investors, '04', 'Investors & households'),
            panel(g, layout.decisions, '02', 'Investment decisions'),
            { outline: null, on: null },
            panel(g, layout.strategy, '', 'Investment strategy')
        ];
        const strip = box(g, ...layout.checks, 'rm-panel', 10);
        panels[3].on = (active) => strip.setAttribute('class', active ? 'rm-panel is-active' : 'rm-panel');
        const parts = [
            market(g, layout.market), investors(g, layout.investors), decisions(g, layout.decisions, layout),
            checks(g, layout.checks, layout, tall), strategy(g, layout.strategy, tall)
        ];
        return (s, clock, phase, alpha) => {
            // Rewind quietly: during the closing fade the scene keeps its end state.
            parts.forEach((part) => part(s));
            links[0](s, 4.6, 10); links[1](s, 4.6, 10);
            links[2](s, 10, 15.6); links[3](s, 15.6, HOLD);
            [[0], [0], [1], [2], [3]].forEach(([own], i) => panels[i].on(own === phase));
            frame.setAttribute('class', phase === 2 ? 'rm-frame is-active' : 'rm-frame');
            sparks.forEach((spark, i) => {
                const at = orbit.getPointAtLength(((clock / 16 + i / 4) % 1) * around);
                set(spark, { cx: at.x, cy: at.y });
            });
            show(g, alpha);
        };
    };

    const mount = (figure) => {
        if (!figure || figure.dataset.ready) return;
        figure.dataset.ready = 'true';
        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        figure.innerHTML = `
            <svg role="img" aria-label="Markets and investors are modeled, the models feed investment decisions, LLMs in finance span the whole process with bias checks and evaluation, and the result is an investment strategy."></svg>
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
        const state = { s: reduced ? HOLD : 0, clock: 0, paused: reduced, visible: !('IntersectionObserver' in window), mode: '' };
        figure._researchOverview = state;
        let update = null, shown = -1, last = 0;

        const render = () => {
            const phase = PHASES.reduce((found, item, i) => (state.s >= item.at ? i : found), 0);
            const alpha = state.paused ? 1 : Math.min(0.25 + seg(state.s, 0, 0.4), 1 - 0.75 * seg(state.s, TOTAL - 0.4, TOTAL));
            update(state.s, state.clock, phase, alpha);
            if (phase === shown) return;
            shown = phase;
            steps.forEach((step, i) => step.setAttribute('aria-current', i === phase ? 'true' : 'false'));
            captions.forEach((caption, i) => {
                caption.classList.toggle('is-shown', i === phase);
                caption.setAttribute('aria-hidden', i === phase ? 'false' : 'true');
            });
        };
        const fit = () => {
            const mode = figure.clientWidth < 820 ? 'tall' : 'wide';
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
            if (!state.paused && state.s >= HOLD) state.s = 0;
            syncToggle();
            render();
        });
        steps.forEach((step, i) => step.addEventListener('click', () => {
            // While paused, show the finished phase instead of its empty start.
            state.s = state.paused ? (PHASES[i + 1] ? PHASES[i + 1].at - 0.05 : HOLD) : PHASES[i].at;
            render();
        }));
        const tick = (now) => {
            if (!figure.isConnected) return;
            const dt = Math.min(now - last, 100) / 1000;
            last = now;
            if (state.visible && !state.paused) {
                state.clock += dt;
                state.s = (state.s + dt) % TOTAL;
                render();
            }
            requestAnimationFrame(tick);
        };
        syncToggle();
        fit();
        if ('IntersectionObserver' in window) {
            new IntersectionObserver((entries) => entries.forEach((entry) => { state.visible = entry.isIntersecting; })).observe(figure);
        }
        if ('ResizeObserver' in window) new ResizeObserver(fit).observe(figure);
        else window.addEventListener('resize', fit);
        requestAnimationFrame((now) => { last = now; tick(now); });
    };

    return { mount };
})();
