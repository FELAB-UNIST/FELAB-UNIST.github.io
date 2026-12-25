// The big picture on the Research page: a map of the whole research process whose
// tiles are the lab's own animations (the scenes of research-motion.js), all live.
// A camera moves from station to station, so every scene is seen at full size.
//
//   Market ----> Decisions ----> Strategy
//      \            |               ^
//   Investors --> LLMs ------> Evaluation   (biased output is stopped here)
const ResearchOverview = (() => {
    const { el, clamp, seg, ease, lerp, show, set, text, ln, box, dot, stroke, draw, poly, walk, scenes } = ResearchMotion.kit;

    const W = 1800, H = 990, GW = 500, GH = 392, TW = 232, TH = 145, SCENE = 7.2;
    const COL = [40, 650, 1260], ROW = [76, 558];

    // Every tile names the scenes it plays: [theme, subtheme, scene].
    const GROUPS = [
        {
            id: 'market', name: 'Market', at: [0, 0], number: '03',
            caption: 'Markets speak in four kinds of data. We model prices, text, tables and the graphs that connect them.',
            tiles: [
                ['Time series', ['assets', 1, 0], ['assets', 1, 1]], ['Text', ['assets', 0, 0], ['assets', 0, 1]],
                ['Tables', ['assets', 2, 0]], ['Graphs', ['assets', 2, 1]]
            ]
        },
        {
            id: 'investors', name: 'Investors & households', at: [0, 1], number: '04',
            caption: 'There is no average investor. We model life stage, household balance sheets, trading behavior and personal goals.',
            tiles: [
                ['Life stage', ['investors', 0, 0]], ['Household profiles', ['investors', 0, 1]],
                ['Trading behavior', ['investors', 0, 2]], ['Goals and preferences', ['investors', 1, 2]]
            ]
        },
        {
            id: 'decisions', name: 'Investment decisions', at: [1, 0], number: '02',
            caption: 'Both models meet in the decision: learning that targets the decision, optimization, and recommendations for one person.',
            tiles: [
                ['Decision-focused learning', ['decisions', 0, 1], ['decisions', 0, 0]], ['Portfolio optimization', ['decisions', 1, 0]],
                ['Planning over time', ['decisions', 1, 1]], ['Personalized recommendation', ['investors', 1, 1], ['investors', 1, 0]]
            ]
        },
        {
            id: 'llms', name: 'LLMs in finance', at: [1, 1], number: '01',
            caption: 'LLMs work across every stage: they turn text into signals and review trades. They also lean, and their summaries lose context.',
            tiles: [
                ['Reads text into signals', ['llms', 2, 0]], ['Reviews the trades', ['llms', 2, 1]],
                ['But carries its own bias', ['llms', 0, 0]], ['And drops the context', ['llms', 0, 1]]
            ]
        },
        {
            id: 'evaluation', name: 'Bias check & evaluation', at: [2, 1], number: '01',
            caption: 'LLM output should not be used as it comes. It is tested for bias, retrieval and grounding, and what fails is sent back.',
            tiles: [['Beyond accuracy', ['llms', 1, 0]], ['Every step is checked', ['llms', 1, 1]]]
        },
        {
            id: 'strategy', name: 'Investment strategy', at: [2, 0], number: '',
            caption: 'The decision, the investor and the LLM signals that passed come together as one investment strategy.',
            tiles: []
        }
    ];
    const WHOLE = 'Markets and investors are modeled, decisions are built on both, LLMs work across the whole process under evaluation, and a strategy comes out.';

    const origin = (group) => [COL[group.at[0]], ROW[group.at[1]]];
    const tileAt = (group, i) => {
        const [x, y] = origin(group);
        return [x + 12 + (i % 2) * (TW + 12), y + 46 + Math.floor(i / 2) * (TH + 28)];
    };

    // A tile replays existing scenes, one after the other.
    const tile = (g, group, i) => {
        const [label, ...refs] = group.tiles[i];
        const [x, y] = tileAt(group, i);
        box(g, x, y, TW, TH, 'rm-tile', 6);
        text(g, x + TW / 2, y + TH + 18, label, 'rm-text rm-map-label', 'middle');
        const holder = el('g', { transform: `translate(${x} ${y}) scale(${TW / 480})` }, g);
        const list = refs.map(([theme, sub, index]) => scenes[theme][sub][index]);
        let index = -1, layer = null, update = null;
        const open = (next) => {
            index = next % list.length;
            holder.innerHTML = '';
            layer = el('g', {}, holder);
            update = list[index].build(layer);
        };
        const node = { t: 0, scenes: list.length };
        node.restart = () => { node.t = 0; open(0); node.render(); };
        node.still = () => { open(0); update(0.93); };
        node.step = (dt) => {
            node.t += dt;
            if (node.t >= SCENE) { node.t %= SCENE; open(index + 1); }
            node.render();
        };
        node.render = () => {
            const p = clamp(node.t / SCENE);
            update(p);
            show(layer, Math.min(seg(p, 0, 0.04), 1 - seg(p, 0.96, 1)));
        };
        open(0);
        // Neighbours start out of phase in the whole view.
        node.t = ((i * 1.9 + group.at[0] * 1.3 + group.at[1] * 0.8) % 1 + 0.2) * SCENE * 0.6;
        node.render();
        return node;
    };

    // Dots running along a link. `tone(n)` picks the class of the n-th dot.
    const stream = (g, d, tone = () => 'rm-fill-acc', cls = 'rm-map-link') => {
        const path = el('path', { d, class: cls }, g);
        const length = path.getTotalLength();
        const count = Math.max(2, Math.round(length / 60));
        const dots = Array.from({ length: count }, () => dot(g, 0, 0, 6, ''));
        return (clock) => dots.forEach((node, i) => {
            const run = clock * 75 / length + i / count;
            const at = path.getPointAtLength((run % 1) * length);
            set(node, { cx: at.x, cy: at.y, class: tone(i * 7 + Math.floor(run) * 3) });
        });
    };
    const mixed = (n) => (n % 3 === 1 ? 'rm-fill-alt' : 'rm-fill-acc');

    // The gates of the evaluation station: LLM outputs come in from the left and a
    // biased one is stopped at the test it fails, then returned.
    const gates = (g, group) => {
        const [x, y] = origin(group);
        const left = x + 18, right = x + GW - 18, lane = y + 292;
        const names = ['bias', 'retrieval', 'grounding'];
        const xs = names.map((_, i) => left + 118 + i * 122);
        ln(g, left, lane, right, lane, 'rm-map-lane');
        const posts = names.map((name, i) => {
            const post = el('rect', { x: xs[i] - 4, y: lane - 34, width: 8, height: 68, rx: 4, class: 'rm-fill' }, g);
            text(g, xs[i], lane - 44, name, 'rm-text rm-map-label', 'middle');
            return post;
        });
        text(g, left, lane + 68, 'fails: sent back', 'rm-text-alt rm-map-label');
        text(g, right, lane + 68, 'passes: used in the strategy', 'rm-text-acc rm-map-label', 'end');
        // stop: index of the gate an output fails, -1 when it passes them all.
        const outputs = [-1, 0, -1, 2, -1, 1, -1, 0].map((stop, i) => ({ stop, phase: i / 8, node: dot(g, 0, 0, 8, '') }));
        const LOOP = 9;
        return (clock) => {
            const hit = [0, 0, 0];
            outputs.forEach(({ stop, phase, node }) => {
                const t = (clock / LOOP + phase) % 1;
                const free = left + (right - left) * t;
                const wall = stop < 0 ? Infinity : xs[stop] - 14;
                const reach = stop < 0 ? 1 : (wall - left) / (right - left);
                if (free < wall) {
                    set(node, { cx: free, cy: lane, class: stop < 0 ? 'rm-fill-acc' : 'rm-fill-alt' });
                    show(node, Math.min(seg(t, 0, 0.03), 1 - seg(t, 0.97, 1)));
                    return;
                }
                // Stopped: drops below the lane and travels back.
                const back = seg(t, reach, reach + 0.24);
                hit[stop] = Math.max(hit[stop], 1 - seg(back, 0, 0.45));
                const drop = seg(back, 0, 0.35);
                set(node, { cx: lerp(wall, left + 10, ease(seg(back, 0.3, 1))), cy: lane + 40 * ease(drop), class: 'rm-fill-alt' });
                show(node, 1 - seg(back, 0.9, 1));
            });
            posts.forEach((post, i) => post.setAttribute('class', hit[i] > 0.05 ? 'rm-fill-alt' : 'rm-fill'));
        };
    };

    // The strategy: three inputs, the allocation they lead to, and the path to the goal.
    const strategy = (g, group) => {
        const [x, y] = origin(group);
        const inputs = ['optimized decision', 'investor goal', 'checked signals'].map((label, i) => {
            const cx = x + 12 + i * 160;
            const chip = box(g, cx, y + 48, 152, 34, 'rm-tile', 17);
            text(g, cx + 34, y + 70, label, 'rm-text rm-map-small');
            return { chip, tick: stroke(g, `M${cx + 13} ${y + 65} l4 5 l8 -10`, 'rm-acc rm-thick') };
        });
        const people = [{ name: 'Investor A', goal: 0.8, w: [50, 25, 15, 10] }, { name: 'Investor B', goal: 0.5, w: [20, 50, 10, 20] }];
        const who = text(g, x + 18, y + 122, '', 'rm-text rm-map-label rm-bold');
        const bars = ['Stocks', 'Bonds', 'Real assets', 'Cash'].map((name, i) => {
            const cy = y + 156 + i * 54;
            text(g, x + 18, cy, name, 'rm-text rm-map-label');
            return {
                rect: el('rect', { x: x + 18, y: cy + 8, width: 0, height: 16, rx: 3, class: 'rm-fill-acc' }, g),
                value: text(g, 0, cy + 21, '', 'rm-text rm-map-label')
            };
        });
        const px = x + 236, pw = GW - 256, top = y + 112, ph = 246;
        el('path', { d: `M${px} ${top} V${top + ph} H${px + pw}`, class: 'rm-dim' }, g);
        const n = 50;
        const plans = people.map(({ goal }, k) => {
            const noise = walk(n, k ? 9 : 21), gy = top + ph * (1 - goal);
            return {
                gy, points: noise.map((v, i) => {
                    const t = i / (n - 1);
                    return [px + 6 + (pw - 16) * t, lerp(top + ph - 14, gy, t) - (v - lerp(noise[0], noise[n - 1], t)) * ph * (k ? 0.1 : 0.24)];
                })
            };
        });
        const goalLine = ln(g, px, 0, px + pw, 0, 'rm-alt rm-dash');
        const goalText = text(g, px + 10, 0, 'goal', 'rm-text-alt rm-map-label');
        const paths = plans.map(({ points }) => stroke(g, poly(points), 'rm-acc rm-thick'));
        const head = dot(g, 0, 0, 6, 'rm-fill-acc');
        return (clock) => {
            const LOOP = 7, k = Math.floor(clock / LOOP) % 2, s = clock % LOOP;
            const fade = 1 - seg(s, LOOP - 0.35, LOOP);
            inputs.forEach(({ chip, tick }, i) => {
                const on = seg(s, 0.2 + i * 0.35, 0.5 + i * 0.35);
                draw(tick, on * (fade > 0 ? 1 : 0));
                chip.setAttribute('class', on > 0.5 ? 'rm-map-chip' : 'rm-tile');
            });
            who.textContent = people[k].name;
            bars.forEach(({ rect, value }, i) => {
                const from = people[1 - k].w[i], share = lerp(from, people[k].w[i], ease(seg(s, 1.3, 2.3)));
                rect.setAttribute('width', share * 3);
                value.setAttribute('x', x + 26 + share * 3);
                value.textContent = `${Math.round(share)}%`;
            });
            const { gy, points } = plans[k];
            set(goalLine, { y1: gy, y2: gy });
            goalText.setAttribute('y', gy - 8);
            show(goalLine, Math.min(seg(s, 1.3, 1.8), fade));
            show(goalText, Math.min(seg(s, 1.3, 1.8), fade));
            const run = seg(s, 2.3, 5.4);
            paths.forEach((path, i) => { draw(path, i === k ? run : 0); if (i === k) show(path, run > 0 ? fade : 0); });
            const [hx, hy] = points[Math.round(run * (n - 1))];
            set(head, { cx: hx, cy: hy });
            show(head, run > 0 ? fade : 0);
        };
    };

    const buildMap = (svg) => {
        svg.innerHTML = '';
        const g = el('g', {}, svg);
        const [a, b, c] = COL, [r1, r2] = ROW, mid = r1 + GH / 2, low = r2 + GH / 2;
        // The reach of the LLMs: every station except the strategy itself, which
        // can only be entered through the decision or through the evaluation.
        el('path', {
            d: `M${a - 22} 40 H${b + GW + 12} V${r2 - 34} H${c + GW + 22} V${H - 16} H${a - 22} Z`,
            class: 'rm-frame', 'stroke-linejoin': 'round'
        }, g);
        el('rect', { x: a, y: 22, width: 484, height: 36, rx: 18, class: 'rm-fill-acc' }, g);
        text(g, a + 242, 47, '\u2726 LLMs work across the whole process', 'rm-text-inv rm-map-title', 'middle');

        const verb = (x, y, label, cls = 'rm-text', anchor = 'middle') => text(g, x, y, label, `${cls} rm-map-verb`, anchor);
        const streams = [
            stream(g, `M${a + GW} ${mid - 60} H${b}`),
            stream(g, `M${a + GW} ${r2 + 70} H${a + GW + 40} V${mid + 90} H${b}`),
            stream(g, `M${a + GW} ${mid + 20} H${a + GW + 72} V${low - 20} H${b}`),
            stream(g, `M${a + GW} ${low + 70} H${b}`),
            stream(g, `M${b + GW / 2} ${r1 + GH} V${r2}`),
            stream(g, `M${b + GW} ${low + 98} H${c}`, mixed),
            stream(g, `M${c} ${low + 146} H${b + GW}`, () => 'rm-fill-alt', 'rm-map-link rm-dash'),
            stream(g, `M${c + GW / 2} ${r2} V${r1 + GH}`),
            stream(g, `M${b + GW} ${mid} H${c}`)
        ];
        verb((a + GW + b) / 2, mid - 74, 'forecasts');
        verb(a + GW + 82, r1 + GH + 50, 'news, filings', 'rm-text', 'start');
        verb(a + GW + 30, r1 + GH + 50, 'goals', 'rm-text', 'end');
        verb((a + GW + b) / 2, low + 56, 'behavior');
        verb(b + GW / 2 + 16, r1 + GH + 50, 'trades to review', 'rm-text', 'start');
        verb((b + GW + c) / 2, low + 84, 'outputs');
        verb((b + GW + c) / 2, low + 174, 'bias found', 'rm-text-alt');
        verb(c + GW / 2 + 16, r1 + GH + 50, 'only what passes', 'rm-text-acc', 'start');
        verb((b + GW + c) / 2 + 8, mid - 14, 'portfolio');

        const stations = GROUPS.map((group) => {
            const [x, y] = origin(group);
            const node = el('g', { class: 'rm-station' }, g);
            const outline = box(node, x, y, GW, GH, 'rm-panel', 12);
            const title = text(node, x + 16, y + 32, '', 'rm-text rm-map-title');
            if (group.number) el('tspan', { class: 'rm-text-acc' }, title).textContent = `${group.number}  `;
            el('tspan', {}, title).textContent = group.name;
            const tiles = group.tiles.map((_, i) => tile(node, group, i));
            const extra = group.id === 'evaluation' ? gates(node, group) : group.id === 'strategy' ? strategy(node, group) : null;
            return { group, node, outline, tiles, extra };
        });
        return { streams, stations };
    };

    // Camera stops. Wide figures show a station at a time, narrower ones a row of
    // two tiles, phones a single tile, so that scene text stays readable.
    const plan = (mode, aspect) => {
        const frame = (x, y, w, h) => {
            const width = Math.max(w, h * aspect), height = width / aspect;
            return [x + w / 2 - width / 2, y + h / 2 - height / 2, width, height];
        };
        const whole = frame(0, 0, W, H);
        const stops = [{ view: whole, dur: 5.5, group: -1, tiles: [], caption: WHOLE }];
        GROUPS.forEach((group, index) => {
            const [x, y] = origin(group);
            const add = (view, dur, tiles) => stops.push({ view, dur, tiles, group: index, caption: group.caption });
            const count = group.tiles.length;
            const all = group.tiles.map((_, i) => i);
            if (mode === 'station' || !count) add(frame(x - 12, y - 12, GW + 24, GH + 24), count ? SCENE + 1 : 8, all);
            else if (mode === 'row') {
                add(frame(x - 6, y, GW + 12, 225), SCENE + 0.9, [0, 1]);
                add(frame(x - 6, y + 212, GW + 12, 180), count > 2 ? SCENE + 0.9 : 6, count > 2 ? [2, 3] : []);
            } else {
                all.forEach((i) => { const [tx, ty] = tileAt(group, i); add(frame(tx - 6, ty - 6, TW + 12, TH + 34), 5.6, [i]); });
                if (count === 2) add(frame(x, y + 212, GW, 180), 6, []);
            }
        });
        stops.push({ view: whole, dur: 5, group: -1, tiles: [], caption: WHOLE, last: true });
        return stops;
    };

    const mount = (figure) => {
        if (!figure || figure.dataset.ready) return;
        figure.dataset.ready = 'true';
        const reduced = document.documentElement.hasAttribute('data-reduce-motion')
            || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        const chips = [{ name: 'Whole picture', group: -1 }, ...GROUPS.map((group, i) => ({ name: group.name, group: i }))];
        figure.innerHTML = `
            <svg role="img" aria-label="Map of the lab's research. Markets and investors are modeled and feed investment decisions. LLMs work across the whole process, their output is checked for bias and evaluated, and only what passes enters the investment strategy."></svg>
            <figcaption>
                <ol class="research-motion-steps">
                    ${chips.map((chip) => `<li><button type="button" class="research-motion-step">${chip.name.replace('&', '&amp;')}</button></li>`).join('')}
                </ol>
                <div class="research-overview-captions">
                    ${[WHOLE, ...GROUPS.map((group) => group.caption)].map((caption) => `<p class="research-motion-caption">${caption}</p>`).join('')}
                </div>
                <span class="research-motion-controls"><button type="button" class="research-motion-toggle"></button></span>
            </figcaption>`;
        const svg = figure.querySelector('svg');
        const steps = [...figure.querySelectorAll('.research-motion-step')];
        const captions = [...figure.querySelectorAll('.research-motion-caption')];
        const toggle = figure.querySelector('.research-motion-toggle');
        const map = buildMap(svg);
        const state = { clock: 0, stop: 0, t: 0, paused: reduced, visible: !('IntersectionObserver' in window), mode: '', from: null, view: null };
        figure._researchOverview = state;
        let stops = [], last = 0;

        const aim = () => {
            const { view } = stops[state.stop];
            const k = reduced ? 1 : ease(seg(state.t, 0, 1.1));
            state.view = view.map((v, i) => lerp(state.from[i], v, k));
            svg.setAttribute('viewBox', state.view.map((v) => v.toFixed(2)).join(' '));
        };
        const go = (index) => {
            state.from = state.view || stops[index].view;
            state.stop = index;
            state.t = 0;
            const { group, tiles } = stops[index];
            map.stations.forEach((station, i) => {
                station.node.classList.toggle('is-dimmed', group >= 0 && group !== i);
                station.outline.setAttribute('class', group === i ? 'rm-panel is-active' : 'rm-panel');
            });
            // A tile starts over when the camera arrives, so its story is seen in full.
            if (group >= 0 && !reduced) tiles.forEach((i) => map.stations[group].tiles[i].restart());
            steps.forEach((step, i) => step.setAttribute('aria-current', i === group + 1 ? 'true' : 'false'));
            captions.forEach((caption, i) => {
                caption.classList.toggle('is-shown', i === group + 1);
                caption.setAttribute('aria-hidden', i === group + 1 ? 'false' : 'true');
            });
            aim();
        };
        const advance = (dt) => {
            state.clock += dt;
            state.t += dt;
            if (state.t >= stops[state.stop].dur) go((state.stop + 1) % stops.length);
            else if (state.t < 1.3) aim();
            const { group, tiles } = stops[state.stop];
            map.streams.forEach((run) => run(state.clock));
            map.stations.forEach((station, i) => {
                // Off-camera stations rest while the camera is on another one.
                if (group >= 0 && i !== group && state.t > 1.1) return;
                station.tiles.forEach((item, k) => {
                    // Hold arriving tiles for a moment, until the camera is close.
                    if (i === group && tiles.includes(k) && state.t < 0.6) return;
                    item.step(dt);
                });
                if (station.extra) station.extra(state.clock);
            });
        };
        const fit = () => {
            const width = figure.clientWidth;
            if (!width) return;
            const mode = width < 520 ? 'tile' : width < 900 ? 'row' : 'station';
            if (mode === state.mode) return;
            const group = stops.length ? stops[state.stop].group : -1;
            state.mode = mode;
            figure.dataset.layout = mode;
            const aspect = mode === 'tile' ? 1.32 : W / H;
            svg.style.aspectRatio = String(aspect);
            stops = plan(mode, aspect);
            state.view = null;
            go(Math.max(0, stops.findIndex((stop) => stop.group === group)));
        };
        const syncToggle = () => {
            toggle.innerHTML = state.paused ? '&#9654;' : '&#10074;&#10074;';
            toggle.setAttribute('aria-label', state.paused ? 'Play animation' : 'Pause animation');
        };
        toggle.addEventListener('click', () => { state.paused = !state.paused; syncToggle(); });
        const jump = (group) => { go(stops.findIndex((stop) => stop.group === group)); if (state.paused) { state.t = 1.2; aim(); } };
        steps.forEach((step, i) => step.addEventListener('click', () => jump(i - 1)));
        map.stations.forEach((station, i) => station.node.addEventListener('click', () => jump(stops[state.stop].group === i ? -1 : i)));

        map.streams.forEach((run) => run(0));
        map.stations.forEach((station) => {
            if (station.extra) station.extra(reduced ? 6 : 0);
            if (reduced) station.tiles.forEach((item) => item.still());
        });
        syncToggle();
        fit();
        const tick = (now) => {
            if (!figure.isConnected) return;
            const dt = Math.min(now - last, 100) / 1000;
            last = now;
            if (state.visible && !state.paused && stops.length) advance(dt);
            requestAnimationFrame(tick);
        };
        state.advance = advance;
        state.go = go;
        if ('IntersectionObserver' in window) {
            new IntersectionObserver((entries) => entries.forEach((entry) => { state.visible = entry.isIntersecting; })).observe(figure);
        }
        if ('ResizeObserver' in window) new ResizeObserver(fit).observe(figure);
        else window.addEventListener('resize', fit);
        requestAnimationFrame((now) => { last = now; tick(now); });
    };

    return { mount };
})();
