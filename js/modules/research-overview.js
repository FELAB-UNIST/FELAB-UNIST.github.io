// The big picture on the Home and Research pages, drawn as three nested layers:
//   core   market and investor models are the input of optimization and
//          recommender systems, which make the decision;
//   AI     LLM agents wrap that core; below it runs an investment strategy of their own:
//          search, read, debate, write the rules, backtest, look again, decide;
//   outer  the AI layer is itself wrapped by understanding its bias and evaluating it.
// The layers light up from the inside out. Uses the helpers of research-motion.js.
const ResearchOverview = (() => {
    const { el, clamp, seg, ease, lerp, show, set, text, ln, box, dot, stroke, draw, poly } = ResearchMotion.kit;

    const PHASES = [
        { at: 0, name: 'Model', caption: 'It starts with models of two moving things: the market, seen through prices, text, tables and graphs, and the investors, who differ and change with life.' },
        { at: 5, name: 'Decide', caption: 'Both models feed one decision. The risk level picks the point on the efficient frontier; the recommender picks the stocks that balance what the investor likes with what performs.' },
        { at: 11.5, name: 'LLM strategy', caption: 'LLM agents build an investment strategy of their own. They search and read, debate, write the rules and backtest them, and look again when the result is weak.' },
        { at: 23.5, name: 'Understand bias', caption: 'But the AI has leanings. Given the same evidence, models tilt different ways, and a fluent summary can drop the context that would change the decision.' },
        { at: 29, name: 'Evaluate', caption: 'Knowing the bias tells us what to test: more than accuracy, and every step instead of the final answer. What fails goes back to the agents.' }
    ];
    const TOTAL = 46, REST = 45.4;
    // The bias and evaluation scenes are timed from the end of the AI phase.
    const LATER = 4.5;

    const LAYOUTS = {
        // Wide screens: a low strip. The core is one row, the AI process a second row, and
        // bias and evaluation stand at the right, each showing its two scenes in turn.
        flat: {
            view: [1462, 436],
            outer: [10, 8, 1442, 420], ai: [30, 18, 1136, 401], core: [42, 26, 1112, 206],
            outerTitle: [[1186, 35, 'Understanding and'], [1186, 57, 'evaluating AI in finance']], coreTitle: [54, 50], aiTitle: [54, 254],
            market: [54, 62, 224, 134], investors: [286, 62, 234, 134],
            optimize: [548, 62, 188, 134], recommend: [744, 62, 194, 134],
            decision: [966, 62, 176, 134],
            toMethods: ['M166 196 V205 H642 V196', 'M403 196 V205 H841 V196'],
            toDecision: ['M642 62 V52 H1054 V62', 'M841 62 V52 H1054 V62'],
            learn: 'M1030 196 V219 H90 V196', learnLabel: [560, 214],
            search: [54, 264, 216, 124], read: [280, 264, 212, 124], debate: [502, 264, 206, 124], strategy: [718, 264, 200, 124], backtest: [928, 264, 214, 124],
            lane: ['M270 326 H280', 'M492 326 H502', 'M708 326 H718', 'M918 326 H928'],
            again: 'M1030 388 V397 H162 V388', againLabel: [596, 413],
            exchange: ['M590 232 V264', 'M620 232 V264', 'M803 232 V264', 'M833 232 V264'],
            verdict: 'M1100 264 V196',
            headings: [[1186, 83], [1186, 255]],
            panels: [[1184, 91, 252, 145], [1184, 91, 252, 145], [1184, 263, 252, 150], [1184, 263, 252, 150]], turns: true,
            probe: 'M1166 163 H1184', between: 'M1400 236 V263', back: 'M1184 326 H1142'
        },
        // Tablets and small windows: bias and evaluation run along the bottom.
        wide: {
            view: [1240, 876],
            outer: [12, 12, 1216, 852], ai: [44, 30, 1152, 600], core: [72, 46, 1096, 340],
            outerTitle: [[62, 664, 'Understanding and evaluating AI in finance']], coreTitle: [88, 74], aiTitle: [88, 420],
            market: [88, 88, 388, 134], investors: [88, 232, 388, 126],
            optimize: [548, 88, 300, 122], recommend: [548, 220, 300, 138],
            decision: [920, 88, 232, 270],
            toMethods: ['M476 155 H512 V289', 'M476 295 H512 V149', 'M512 149 H548', 'M512 289 H548'],
            toDecision: ['M848 149 H884 V223 H920', 'M848 289 H884 V223 H920'],
            learn: 'M1036 358 V371 H282 V358', learnLabel: [698, 366],
            search: [88, 436, 200, 146], read: [304, 436, 200, 146], debate: [520, 436, 200, 146], strategy: [736, 436, 200, 146], backtest: [952, 436, 200, 146],
            lane: ['M288 509 H304', 'M504 509 H520', 'M720 509 H736', 'M936 509 H952'],
            again: 'M1010 582 V601 H188 V582', againLabel: [600, 619],
            exchange: ['M605 386 V436', 'M635 386 V436', 'M821 386 V436', 'M851 386 V436'],
            verdict: 'M1090 436 V358',
            headings: [[62, 692], [650, 692]],
            panels: [[60, 704, 280, 148], [352, 704, 260, 148], [648, 704, 262, 148], [922, 704, 258, 148]],
            probe: 'M44 509 H28 V778 H60', between: 'M612 778 H648', back: 'M1180 778 H1212 V509 H1152'
        },
        // Phones: one column, taller than the screen, followed by a camera.
        tall: {
            view: [360, 1888],
            outer: [3, 4, 354, 1880], ai: [12, 12, 336, 1178], core: [18, 22, 324, 768],
            outerTitle: [[18, 1217, 'Understanding and evaluating AI in finance']], coreTitle: [28, 43], aiTitle: [28, 816],
            market: [28, 54, 304, 132], investors: [28, 194, 304, 122],
            optimize: [28, 340, 304, 122], recommend: [28, 470, 304, 136],
            decision: [28, 630, 304, 150],
            toMethods: ['M28 120 H23 V401 H28', 'M28 255 H23 V538 H28'],
            toDecision: ['M332 401 H337 V705 H332', 'M332 538 H337 V705 H332'],
            learn: '', learnLabel: null,
            search: [28, 828, 144, 114], read: [180, 828, 152, 114], debate: [28, 954, 304, 84], strategy: [28, 1050, 144, 128], backtest: [180, 1050, 152, 128],
            lane: ['M172 885 H180', 'M256 942 V954', 'M100 1038 V1050', 'M172 1114 H180'],
            again: 'M256 1178 V1183 H23 V885 H28', againLabel: null,
            exchange: ['M290 790 V828', 'M310 790 V828'],
            verdict: 'M332 1156 H345 V754 H332',
            headings: [[22, 1242], [22, 1570]],
            panels: [[20, 1252, 320, 140], [20, 1402, 320, 140], [20, 1580, 320, 140], [20, 1730, 320, 140]],
            probe: 'M12 1134 H8 V1322 H20', between: 'M326 1542 V1580', back: 'M340 1800 H352 V1134 H332',
            // [second, top of a 360x480 window].
            camera: [[0, 4], [5, 320], [11.5, 756], [22.6, 614], [23.5, 1194], [29, 1408], [33.9, 614]],
            // From here on the whole column gives way to a one-screen map of the layers.
            map: 36.6
        }
    };

    // Three investors take turns, so the same machinery ends in a different decision.
    // Weights: stocks, bonds, gold, cash.
    const CASES = [
        { age: 45, risk: 0.62, goal: [0.7, 0.62, 0.55], optimal: [48, 27, 15, 10], picked: [42, 24, 24, 10], checked: [44, 28, 17, 11] },
        { age: 68, risk: 0.22, goal: [0.9, 0.22, 0.25], optimal: [22, 48, 12, 18], picked: [18, 44, 20, 18], checked: [25, 45, 13, 17] },
        { age: 29, risk: 0.85, goal: [0.45, 0.85, 0.95], optimal: [66, 14, 14, 6], picked: [58, 12, 24, 6], checked: [61, 17, 14, 8] }
    ];
    const BIASED = [82, 7, 7, 4];
    // When the agents draw on each part of the core.
    const ACTS = { market: [15.9, 16.9], investors: [15.9, 16.9], optimize: [17.3, 18.2], recommend: [17.3, 18.2], decision: [22.6, 23.5] };
    const REVISE = 34.3;
    // How far the risk level is from the investor's own at a given moment: wide
    // while it is being explored, then a slow drift.
    const explore = (s) => lerp(0.13 * Math.sin((s - 8.8) * 1.7), 0.07 * Math.sin((s - 8.8) * 0.85), seg(s, 11.2, 12.4)) * seg(s, 8.8, 9.2);

    const person = (g, x, y, scale) => {
        const node = el('g', { transform: `translate(${x} ${y}) scale(${scale})`, class: 'rm-line' }, g);
        el('circle', { cx: 0, cy: -9, r: 5.5 }, node);
        el('path', { d: 'M-10 11 V7 A10 8 0 0 1 10 7 V11 Z' }, node);
        return node;
    };
    const range = (n, make) => Array.from({ length: n }, (_, i) => make(i));

    // Points along a path. Measuring one is slow, so they are looked up once, not per frame.
    const trail = (path) => {
        const length = path.getTotalLength(), points = range(Math.ceil(length / 2) + 1, (i) => path.getPointAtLength(i * 2));
        return { length, at: (k) => { const pt = points[Math.round(clamp(k) * (points.length - 1))]; return { cx: pt.x.toFixed(1), cy: pt.y.toFixed(1) }; } };
    };
    // A dot that makes one pass along the trail every `every` seconds.
    const passing = (g, track, fill, every, offset) => {
        const node = dot(g, 0, 0, 3.6, fill), time = Math.min(4.5, Math.max(1.2, track.length / 90));
        return (clock, on) => {
            const k = ((clock + offset) % every) / time;
            show(node, k < 1 ? on * Math.min(1, k * 8, (1 - k) * 8) : 0);
            if (k < 1) set(node, track.at(k));
        };
    };

    // A link that lights up at `from`: one dot runs along it and rests at the far end,
    // which shows the direction. After that a single dot passes now and then; `order`
    // spreads the passes out, so only a few links are moving at any moment.
    const link = (g, d, order, cls = 'rm-acc', fill = 'rm-fill-acc') => {
        const path = el('path', { d, class: 'rm-dim' }, g);
        const lit = stroke(g, d, cls), track = trail(path);
        const node = dot(g, 0, 0, 3.6, fill), time = Math.min(1.8, Math.max(0.7, track.length / 260));
        const pass = passing(g, track, fill, 6.5, order * 2.4);
        return (s, clock, from) => {
            const k = ease(seg(s, from, from + time));
            draw(lit, k);
            show(node, seg(s, from, from + 0.15));
            set(node, track.at(k));
            pass(clock, seg(s, from + time + 0.5, from + time + 1));
        };
    };

    const card = (g, [x, y, w, h], title, note) => {
        const node = el('g', {}, g);
        const outline = box(node, x, y, w, h, 'rm-card', 9);
        text(node, x + 12, y + 23, title, 'rm-text rm-big');
        if (note) text(node, x + 12, y + h - 10, note, 'rm-text rm-note');
        // Glows while an agent is using this part.
        node.glow = (on) => outline.setAttribute('class', on ? 'rm-card is-used' : 'rm-card');
        return node;
    };

    // Market: prices that never stop, with volatile spells; the news attached to them;
    // the network that links the assets; and the table of features behind it all.
    const market = (g, rect) => {
        const [x, y, w, h] = rect;
        const node = card(g, rect, 'Market', 'prices \u00b7 text \u00b7 tables \u00b7 graphs');
        const left = x + 12, now = x + w * 0.45, right = x + w * 0.6;
        const mid = (y + 58 + y + h - 28) / 2, amp = (h - 86) / 2;
        // Volatility comes in spells, so calm and rough stretches scroll by.
        const rough = (u) => 0.35 + 1.5 * Math.exp(-Math.pow((((u % 7) + 7) % 7) - 3.5, 2) * 1.2);
        const price = (u, j) => 0.5 * Math.sin(u * 0.8 + j * 2) + 0.2 * Math.sin(u * 2.1 + 1 + j)
            + rough(u) * (0.13 * Math.sin(u * 9.3 + j * 3) + 0.1 * Math.sin(u * 17 + j) + 0.07 * Math.sin(u * 31));
        const other = el('path', { class: 'rm-soft' }, node);
        const fan = el('path', { class: 'rm-band' }, node);
        const line = el('path', { class: 'rm-line' }, node);
        const guess = el('path', { class: 'rm-acc rm-dash' }, node);
        const tip = dot(node, now, 0, 4, 'rm-fill-acc');
        const news = range(3, () => {
            const item = el('g', {}, node);
            box(item, -9, -28, 18, 14, 'rm-news', 2);
            ln(item, -5, -23, 5, -23, 'rm-acc'); ln(item, -5, -19, 2, -19, 'rm-acc');
            ln(item, 0, -14, 0, -4, 'rm-dim');
            return item;
        });
        const nx = x + w * 0.66, nw = w * 0.31, low = w < 300, ny = y + 16, nh = (h - 34) * (low ? 0.4 : 0.52);
        const spots = [[0.1, 0.3], [0.42, 0.08], [0.8, 0.2], [0.55, 0.55], [0.18, 0.88], [0.92, 0.82]].map(([a, b]) => [nx + nw * a, ny + nh * b]);
        const pairs = [[0, 1], [1, 2], [0, 3], [1, 3], [2, 3], [3, 4], [3, 5], [2, 5], [0, 4]];
        const edges = pairs.map(([a, b]) => ln(node, ...spots[a], ...spots[b], 'rm-acc'));
        const nodes = spots.map(([cx, cy]) => dot(node, cx, cy, 5));
        const ty = ny + nh + (low ? 11 : 14), cw = nw / 7, ch = Math.min(13, (y + h - (low ? 25 : 12) - ty) / 3);
        const cells = range(21, (i) => el('rect', { x: nx + (i % 7) * cw, y: ty + Math.floor(i / 7) * ch, width: cw - 2, height: ch - 2, rx: 1.5, class: 'rm-fill-acc' }, node));
        const SPAN = 5, STEP = 2.2;
        return {
            node,
            run(s, clock) {
                const t = 20 + clock * 0.62, at = (u, j = 0) => mid - amp * clamp(price(u, j) * 0.5 + 0.5) * 2 + amp;
                const trace = (j) => poly(range(130, (i) => [lerp(left, now, i / 129), at(t - SPAN * (1 - i / 129), j)]));
                line.setAttribute('d', trace(0));
                other.setAttribute('d', trace(1));
                const y0 = at(t), y1 = lerp(y0, mid, 0.7), spread = amp * (0.35 + 0.33 * rough(t));
                const upper = [], lower = [];
                range(13, (i) => {
                    const k = i / 12, px = lerp(now, right, k), c = lerp(y0, y1, k), half = spread * Math.sqrt(k);
                    upper.push([px, c - half]); lower.unshift([px, c + half]);
                });
                const open = seg(s, 0.6, 1.4);
                fan.setAttribute('d', `${poly([...upper, ...lower])} Z`);
                show(fan, open); show(guess, open);
                guess.setAttribute('d', `M${now} ${y0} L${right} ${y1}`);
                tip.setAttribute('cy', y0);
                news.forEach((item, i) => {
                    const u = (Math.floor(t / STEP) - i) * STEP, k = (t - u) / SPAN;
                    item.setAttribute('transform', `translate(${lerp(now, left, k)} ${at(u)}) scale(${lerp(1.5, 1, seg(k, 0, 0.12))})`);
                    show(item, k > 0.96 ? 0 : Math.min(seg(k, 0, 0.05), 1 - seg(k, 0.88, 0.96)));
                });
                // Returns ripple through the network: blue is up, navy is down.
                const returns = spots.map((_, i) => Math.sin(t * 1.9 - i * 0.7) + 0.5 * Math.sin(t * 3.7 + i * 2));
                nodes.forEach((item, i) => set(item, { r: 3.5 + 2.6 * Math.abs(returns[i]), class: returns[i] > 0 ? 'rm-fill-acc' : 'rm-fill' }));
                edges.forEach((edge, i) => show(edge, 0.12 + 0.8 * clamp(returns[pairs[i][0]] * returns[pairs[i][1]])));
                cells.forEach((cell, i) => show(cell, 0.12 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(clock * 1.5 + (i % 7) * 0.9 + Math.floor(i / 7) * 2.1), 2)));
            }
        };
    };

    // Investors: a small crowd separates into groups and settles; one person is
    // picked out, and that person's goals, risk and horizon move with age.
    const investors = (g, rect, flat) => {
        const [x, y, w, h] = rect;
        const node = card(g, rect, 'Investors', 'behavior \u00b7 life stage \u00b7 goals');
        const cx = x + w * (flat ? 0.2 : 0.23), cy = y + (h + 6) / 2, rx = w * (flat ? 0.18 : 0.21), ry = (h - 66) / 2;
        const centers = [[-0.62, 0.35], [0.05, -0.45], [0.7, 0.3]];
        const crowd = range(18, (i) => {
            const a = i * 2.4, r = Math.sqrt((i + 0.5) / 18);
            const group = i % 3, b = i * 1.7, q = 0.3 * Math.sqrt(((i * 7) % 12 + 0.5) / 12);
            return {
                group, free: [Math.cos(a) * r, Math.sin(a) * r], home: [centers[group][0] + Math.cos(b) * q, centers[group][1] + Math.sin(b) * q * 1.7],
                node: dot(node, 0, 0, 3.8, 'rm-fill-soft')
            };
        });
        const px = x + w * (flat ? 0.475 : 0.51), base = cy + 2;
        const pick = stroke(node, `M${x + w * (flat ? 0.39 : 0.44)} ${cy} H${px - 14}`, 'rm-acc');
        const who = person(node, px + 4, base - 5, 1.25);
        const age = text(node, px + 4, base + 25, '', flat ? 'rm-text rm-small' : 'rm-text rm-note', 'middle');
        const bx = x + w * (flat ? 0.86 : 0.8), len = w * (flat ? 0.1 : 0.16);
        const bars = ['goal', 'risk', 'horizon'].map((name, i) => {
            const by = cy - 20 + i * 20;
            text(node, bx - (flat ? 8 : 10), by + 5, name, flat ? 'rm-text rm-small' : 'rm-text rm-note', 'end');
            ln(node, bx, by, bx + len, by, 'rm-track');
            return ln(node, bx, by, bx, by, 'rm-value is-on');
        });
        return {
            node,
            run(s, clock, k) {
                const sort = ease(seg(s, 0.9, 2.6)), chosen = seg(s, 2.6, 3);
                crowd.forEach((one, i) => {
                    const at = [0, 1].map((j) => lerp(one.free[j], one.home[j], sort) + 0.075 * Math.sin(clock * (0.9 + 0.07 * (i % 5)) + i * 2.1 + j * 1.6));
                    const px0 = cx + rx * at[0], py0 = cy + ry * at[1];
                    const mine = one.group === k && chosen > 0.5;
                    set(one.node, { cx: px0, cy: py0, class: mine ? 'rm-fill-acc' : one.group === 1 ? 'rm-fill' : 'rm-fill-soft' });
                });
                const { age: years, goal } = CASES[k];
                const grow = ease(seg(s, 3, 4.6));
                draw(pick, seg(s, 2.7, 3.1));
                show(who, chosen);
                show(age, chosen);
                age.textContent = `age ${Math.round(lerp(years - 12, years, grow))}`;
                bars.forEach((bar, j) => {
                    const early = [0.3, 0.9, 0.95][j];
                    const value = lerp(early, goal[j], grow) + 0.03 * Math.sin(clock * 1.6 + j * 2);
                    bar.setAttribute('x2', bx + len * clamp(value) * chosen);
                });
            }
        };
    };

    // Portfolio optimization: the efficient frontier stays put. The risk level slides
    // along the axis; the chosen portfolio moves on the frontier and holds other assets.
    const optimize = (g, rect) => {
        const [x, y, w, h] = rect;
        const node = card(g, rect, 'Portfolio optimization');
        const left = x + 18, top = y + 34, gw = w - 36, gh = h - 64, base = top + gh;
        el('path', { d: `M${left} ${top} V${base} H${left + gw}`, class: 'rm-dim' }, node);
        const curve = (t) => [left + gw * (0.1 + 0.86 * t * t), top + gh * (0.9 - 0.8 * Math.sqrt(t) * (1.08 - 0.08 * t))];
        const cloud = [[0.17, 0.78], [0.25, 0.6], [0.34, 0.74], [0.45, 0.6], [0.55, 0.82], [0.5, 0.46], [0.66, 0.58], [0.76, 0.76], [0.64, 0.38], [0.84, 0.46], [0.9, 0.68]]
            .map(([a, b]) => {
                const cx = left + gw * a, cy = top + gh * b;
                return { cx, soft: dot(node, cx, cy, 3, 'rm-fill-soft'), held: dot(node, cx, cy, 3, 'rm-fill-acc') };
            });
        const limit = ln(node, 0, base, 0, base, 'rm-acc rm-dash');
        const frontier = stroke(node, poly(range(40, (i) => curve(i / 39))), 'rm-acc rm-thick');
        const handle = dot(node, 0, base, 4.5, 'rm-fill');
        const label = text(node, 0, y + h - 11, 'risk level', 'rm-text rm-small', 'middle');
        const best = dot(node, 0, 0, 6.5, 'rm-fill-acc');
        return {
            node,
            run(s, clock, k) {
                draw(frontier, ease(seg(s, 5.6, 6.4)));
                // From high risk down to low, then to what this investor can take.
                const goal = 0.4 + 0.45 * CASES[k].risk;
                const level = lerp(lerp(0.97, 0.3, ease(seg(s, 6.7, 7.7))), goal, ease(seg(s, 7.8, 8.7))) + explore(s);
                const [cx, cy] = curve(level), on = seg(s, 6.3, 6.6);
                // The assets that suit the risk level are the ones held, so the
                // highlighted set changes as the level moves.
                cloud.forEach(({ cx: ax, soft, held }, i) => {
                    const fit = Math.exp(-Math.pow((ax - cx) / (gw * 0.13), 2)) * on;
                    show(soft, 0.8 * seg(s, 5.2 + i * 0.06, 5.4 + i * 0.06));
                    show(held, seg(fit, 0.12, 0.7));
                    held.setAttribute('r', (3 + 2.4 * fit).toFixed(2));
                });
                set(best, { cx, cy });
                set(limit, { x1: cx, x2: cx, y1: cy });
                set(handle, { cx });
                label.setAttribute('x', Math.min(left + gw - 24, Math.max(left + 24, cx)));
                [best, limit, handle, label].forEach((item) => show(item, on));
            }
        };
    };

    // Recommender system: candidate stocks go on a scale one by one, preference on one
    // side and performance on the other. Those that balance the two are recommended.
    const recommend = (g, rect) => {
        const [x, y, w, h] = rect;
        const node = card(g, rect, 'Recommender system');
        const cx = x + w / 2, py = y + 45, foot = y + h - 50, arm = Math.min(84, w * 0.27), rope = 22, half = Math.min(27, arm * 0.42);
        ln(node, cx, py, cx, foot, 'rm-line rm-thick');
        const beam = ln(node, 0, 0, 0, 0, 'rm-line rm-thick');
        dot(node, cx, py, 4.5, 'rm-fill');
        ln(node, cx - 13, foot, cx + 13, foot, 'rm-line rm-thick');
        const sides = [[-1, 'preference', 'rm-text-acc'], [1, 'performance', 'rm-text']].map(([sign, word, cls]) => {
            text(node, cx + sign * Math.max(arm, 47), y + h - 10, word, `${cls} rm-small`, 'middle');
            const pan = el('g', {}, node);
            el('path', { d: `M0 0 L${-half} ${rope} M0 0 L${half} ${rope}`, class: 'rm-dim' }, pan);
            el('path', { d: `M${-half - 2} ${rope} H${half + 2} Q${half - 4} ${rope + 7} 0 ${rope + 7} Q${-half + 4} ${rope + 7} ${-half - 2} ${rope} Z`, class: 'rm-map-chip' }, pan);
            const load = el('g', {}, pan);
            if (sign < 0) el('path', { d: 'M0 0 C-10 -7 -8 -15 -3.5 -14.5 C-1.5 -14.3 -0.4 -13 0 -11.6 C0.4 -13 1.5 -14.3 3.5 -14.5 C8 -15 10 -7 0 0 Z', class: 'rm-fill-acc' }, load);
            else [[-8, 5], [-2.5, 9], [3, 14]].forEach(([bx, high]) => el('rect', { x: bx, y: -high, width: 4.5, height: high, rx: 1, class: 'rm-fill' }, load));
            return { sign, pan, load };
        });
        // [preference, performance] of each candidate; the balanced ones get picked.
        const STOCKS = [[1, 0.4], [0.85, 0.9], [0.92, 0.86], [0.35, 1], [1, 0.5], [0.8, 0.86]], count = STOCKS.length;
        const gap = 5, cw = Math.min(30, (w - 24 - gap * (count - 1)) / count), ch = 17, first = cx - (count * cw + (count - 1) * gap) / 2;
        const shapes = [[0.6, 0.3, 0.7, 0.5, 0.9], [0.9, 0.6, 0.7, 0.3, 0.1], [0.8, 0.9, 0.5, 0.5, 0.15], [0.7, 0.4, 0.5, 0.1, 0.3], [0.2, 0.5, 0.3, 0.7, 0.6], [0.9, 0.5, 0.6, 0.4, 0.1]];
        const chips = shapes.map((_, i) => {
            const chip = el('g', {}, node), px = first + i * (cw + gap);
            const back = box(chip, px, foot + 4, cw, ch, 'rm-tile', 4);
            const lines = shapes.map((shape) => poly(shape.map((v, j) => [px + 4 + (cw - 8) * j / 4, foot + 8 + (ch - 8) * v])));
            return { chip, back, lines, line: el('path', { class: 'rm-price' }, chip) };
        });
        const START = 5.7, EACH = 0.56, AFTER = START + EACH * count + 0.3, STAY = 2.4;
        return {
            node,
            run(s, clock, k) {
                const stock = (i) => STOCKS[(i + k) % count], good = (i) => Math.abs(stock(i)[0] - stock(i)[1]) < 0.1;
                const picks = range(count, (i) => i).filter(good);
                // First every candidate, then the recommended ones again, more slowly.
                let now = -1, before = -1, from = START;
                if (s >= AFTER) {
                    const turn = Math.floor((s - AFTER) / STAY);
                    now = picks[turn % picks.length];
                    before = turn ? picks[(turn - 1) % picks.length] : count - 1;
                    from = AFTER + turn * STAY;
                } else if (s >= START) {
                    now = Math.min(count - 1, Math.floor((s - START) / EACH));
                    before = now - 1;
                    from = START + now * EACH;
                }
                const t = ease(seg(s, from, from + (s >= AFTER ? 0.7 : 0.3))), sway = Math.sin(clock * 1.15) * seg(s, AFTER, AFTER + 0.6);
                const weight = [0, 1].map((j) => lerp(before < 0 ? 0 : stock(before)[j], now < 0 ? 0 : stock(now)[j], t) * (1 + (j ? 0.08 : -0.08) * sway));
                const tilt = (weight[1] - weight[0]) * 0.25;
                const dx = arm * Math.cos(tilt), dy = arm * Math.sin(tilt);
                set(beam, { x1: cx - dx, y1: py - dy, x2: cx + dx, y2: py + dy });
                sides.forEach(({ sign, pan, load }, j) => {
                    pan.setAttribute('transform', `translate(${(cx + sign * dx).toFixed(2)} ${(py + sign * dy).toFixed(2)})`);
                    load.setAttribute('transform', `translate(0 ${rope}) scale(${(1.25 * weight[j]).toFixed(3)})`);
                });
                chips.forEach(({ chip, back, line, lines }, i) => {
                    line.setAttribute('d', lines[(i + k) % count]);
                    const weighed = seg(s, START + EACH * i + 0.38, START + EACH * i + 0.5), picked = good(i) && weighed > 0.5;
                    const lift = i === now ? t : i === before ? 1 - t : 0;
                    back.setAttribute('class', picked ? 'rm-fact' : i === now ? 'rm-map-chip' : 'rm-tile');
                    line.setAttribute('class', picked ? 'rm-price is-picked' : 'rm-price');
                    show(chip, good(i) ? 1 : 1 - 0.55 * weighed * (1 - (s < AFTER ? lift : 0)));
                    chip.setAttribute('transform', `translate(0 ${(-2 * lift).toFixed(2)})`);
                });
            }
        };
    };

    // Decision: one portfolio that keeps changing. It follows the risk level, is
    // personalized, taken over by the LLM strategy, and revised once that was evaluated.
    const decision = (g, rect, mode) => {
        const [x, y, w, h] = rect;
        const node = card(g, rect, 'Decision');
        const flat = mode === 'flat', high = h > 200;
        const R = high ? 58 : Math.min((h - 62) / 2, flat ? 29 : 44), r = R - R * 0.2;
        const cx = high ? x + w / 2 : x + (flat ? 9 : 30) + R, cy = high ? y + 98 : y + (h + 2) / 2;
        const lx = high ? x + 52 : cx + R + (flat ? 11 : 30), end = high ? x + w - 52 : flat ? x + w - 9 : lx + 120;
        const ly = high ? y + 182 : cy - 22;
        const arcs = range(4, (i) => el('path', { class: `rm-arc rm-s${i}`, style: `stroke-width:${(R * 0.4).toFixed(1)}` }, node));
        const rows = ['stocks', 'bonds', 'gold', 'cash'].map((name, i) => {
            const by = ly + i * 17;
            box(node, lx, by - 8, 8, 8, `rm-w${i}`, 2);
            text(node, lx + 13, by, name, 'rm-text rm-small');
            return text(node, end, by, '', 'rm-text rm-small', 'end');
        });
        const note = text(node, x + 12, y + h - 10, '', 'rm-text rm-note');
        const mark = stroke(node, `M${cx - 9} ${cy} l6 7 l12 -14`, 'rm-acc rm-heavy');
        const EVEN = [25, 25, 25, 25];
        const point = (a) => `${(cx + r * Math.sin(a)).toFixed(2)} ${(cy - r * Math.cos(a)).toFixed(2)}`;
        return {
            node,
            run(s, clock, k) {
                const { optimal, picked, checked } = CASES[k];
                const d = 75 * explore(s) * (1 - seg(s, 22.3, 22.6));
                let now = EVEN.map((v, i) => lerp(v, optimal[i], ease(seg(s, 8.8, 9.5))));
                now = now.map((v, i) => lerp(v, picked[i], ease(seg(s, 10.3, 11))));
                now = [now[0] + d, now[1] - d, now[2], now[3]];
                now = now.map((v, i) => lerp(v, BIASED[i], ease(seg(s, 22.5, 23.4))));
                now = now.map((v, i) => lerp(v, checked[i], ease(seg(s, REVISE, REVISE + 1.2))));
                const tilted = s > 24 && s < REVISE + 0.8;
                // The ring sways slightly; the numbers stay readable.
                let from = 0.16 * Math.sin(clock * 0.7);
                now.forEach((weight, i) => {
                    const to = from + weight / 100 * 2 * Math.PI;
                    arcs[i].setAttribute('d', `M${point(from + 0.03)} A${r} ${r} 0 ${to - from > Math.PI ? 1 : 0} 1 ${point(Math.max(from + 0.04, to - 0.03))}`);
                    rows[i].textContent = `${Math.round(weight)}%`;
                    from = to;
                });
                arcs[0].setAttribute('class', tilted ? 'rm-arc rm-alt' : 'rm-arc rm-s0');
                rows[0].setAttribute('class', tilted ? 'rm-text-alt rm-small' : 'rm-text rm-small');
                note.textContent = s >= REVISE + 0.8 ? 'evaluated, revised' : tilted ? 'LLM strategy: tilted' : s >= 22.5 ? 'LLM strategy' : s >= 10.3 ? '+ personalized' : s >= 8.8 ? 'set by the risk level' : '';
                note.setAttribute('class', tilted ? 'rm-text-alt rm-note' : 'rm-text rm-note');
                draw(mark, seg(s, REVISE + 1.2, REVISE + 1.6));
            }
        };
    };

    // ---- The LLM agents' own investment strategy, one station per step. ----
    // `busy` lists the seconds in which a station is at work.
    const station = (g, [x, y, w, h], title, busy) => {
        const node = el('g', {}, g);
        const plate = box(node, x, y, w, h, 'rm-agent', 10);
        const name = text(node, x + 12, y + 22, title, 'rm-text-acc rm-big');
        const spark = text(node, x + w - 6, y + 22, '\u2726', 'rm-text-acc rm-big', 'end');
        node.beat = (s, clock) => {
            const on = busy.some(([from, to]) => s >= from && s < to);
            plate.setAttribute('class', on ? 'rm-agent is-busy' : 'rm-agent');
            name.setAttribute('class', `${on ? 'rm-text-acc' : 'rm-text'} rm-big`);
            show(spark, on ? 0.55 + 0.45 * Math.sin(clock * 8) : 0);
        };
        return node;
    };

    // Search: a library of documents; the lens goes through it and keeps what matters.
    const search = (g, rect) => {
        const [x, y, w, h] = rect, node = station(g, rect, 'Search', [[11.8, 13.7], [19.1, 19.9]]);
        const cols = Math.floor((w - 20) / 19), rows = 3, dx = (w - 24) / cols, dy = (h - 58) / rows;
        const spot = (i) => [x + 12 + dx * ((i % cols) + 0.5), y + 32 + dy * (Math.floor(i / cols) + 0.5)];
        const docs = range(cols * rows, (i) => {
            const [cx, cy] = spot(i);
            const page = box(node, cx - 6, cy - 8, 12, 16, 'rm-doc', 2);
            const lines = el('path', { d: `M${cx - 3} ${cy - 3.5} h6 M${cx - 3} ${cy} h6 M${cx - 3} ${cy + 3.5} h4`, class: 'rm-doc-lines' }, node);
            return { page, lines };
        });
        text(node, x + 12, y + h - 9, w >= 200 ? 'filings \u00b7 news \u00b7 calls \u00b7 data' : 'filings \u00b7 news \u00b7 calls', 'rm-text rm-small');
        const at = (c, r0) => r0 * cols + Math.min(cols - 1, Math.round(c * (cols - 1)));
        // [document, time of the visit, worth keeping?]
        const visits = [[at(0.1, 0), 12], [at(0.35, 1), 12.3, true], [at(0.2, 2), 12.6], [at(0.6, 2), 12.9], [at(0.8, 0), 13.2, true], [at(0.55, 1), 13.5], [at(0.9, 2), 19.4], [at(0.7, 1), 19.8, true]];
        const lens = el('g', {}, node);
        el('circle', { r: 12, class: 'rm-lens' }, lens);
        ln(lens, 9, 9, 17, 17, 'rm-acc rm-heavy');
        return (s, clock) => {
            node.beat(s, clock);
            docs.forEach(({ page, lines }, i) => {
                const visit = visits.find(([index]) => index === i), seen = visit && s > visit[1] + 0.12;
                page.setAttribute('class', seen && visit[2] ? 'rm-doc is-kept' : 'rm-doc');
                lines.setAttribute('class', seen && visit[2] ? 'rm-doc-lines is-kept' : 'rm-doc-lines');
                const faint = seen && !visit[2] ? 0.3 : 1;
                show(page, faint); show(lines, faint);
            });
            let next = visits.findIndex(([, time]) => s < time);
            if (next < 0) next = visits.length;
            const [ax, ay] = spot(visits[Math.max(0, next - 1)][0]);
            const [bx, by] = next < visits.length ? spot(visits[next][0]) : [ax, ay];
            const t = next < visits.length ? ease(seg(s, visits[next][1] - 0.28, visits[next][1])) : 0;
            // Between tasks it keeps browsing gently.
            const idle = 9 * Math.sin(clock * 0.9);
            lens.setAttribute('transform', `translate(${lerp(ax, bx, t) + idle} ${lerp(ay, by, t) + 5 * Math.cos(clock * 0.7)})`);
            show(lens, seg(s, 11.6, 11.9));
        };
    };

    // Read: a document is opened and scanned, and the telling sentence is marked.
    const read = (g, rect) => {
        const [x, y, w, h] = rect, node = station(g, rect, 'Read', [[13.7, 15.9], [19.9, 20.6]]);
        const top = y + 32, ch = h - 42, left = x + 12, pw = w - 24;
        box(node, left + 5, top - 4, pw - 5, ch, 'rm-doc', 5);
        box(node, left, top, pw - 5, ch, 'rm-doc is-open', 5);
        const source = text(node, left + 9, top + 17, '', 'rm-text-acc rm-small');
        const gap = (ch - 26) / 4, hot = [1, 2, 1];
        const lines = range(4, (i) => ln(node, left + 9, top + 30 + gap * i, left + pw * [0.86, 0.8, 0.88, 0.6][i], top + 30 + gap * i, 'rm-doc-text'));
        const mark = el('rect', { x: left + 5, width: 0, height: 19, rx: 3, class: 'rm-mark' }, node);
        const quote = text(node, left + 10, 0, '', 'rm-text rm-small');
        const scan = ln(node, left + 3, 0, left + pw - 8, 0, 'rm-acc rm-thick');
        const pages = [[13.7, '10-K filing', 'cash at a record'], [14.8, 'news article', 'shares rally'], [19.9, 'earnings call', 'bills delayed']];
        return (s, clock) => {
            node.beat(s, clock);
            let k = -1;
            pages.forEach(([from], i) => { if (s >= from) k = i; });
            const open = k >= 0, from = open ? pages[k][0] : 0, row = open ? hot[k] : 0, ry = top + 30 + gap * row;
            source.textContent = open ? pages[k][1] : '';
            lines.forEach((line, i) => show(line, open && !(i === row && s > from + 0.6) ? seg(s, from + 0.06 * i, from + 0.15 + 0.06 * i) : 0));
            const found = seg(s, from + 0.6, from + 0.95), reading = open && s < from + 1.3;
            set(mark, { y: ry - 10, width: open ? (pw - 16) * found : 0 });
            quote.setAttribute('y', ry + 4);
            quote.textContent = open ? `\u201c${pages[k][2]}\u201d` : '';
            show(quote, open ? found : 0);
            const sweep = reading ? seg(s, from, from + 1.2) : 0.5 + 0.5 * Math.sin(clock * 1.3);
            const sy = top + 22 + (ch - 28) * sweep;
            set(scan, { y1: sy, y2: sy });
            show(scan, open ? (reading ? 0.9 : 0.25) : 0);
        };
    };

    // Debate: agents take opposite sides over what was read.
    const debate = (g, rect) => {
        const [x, y, w, h] = rect, node = station(g, rect, 'Debate', [[15.9, 17.1], [20.5, 21.2]]);
        const said = range(2, (i) => {
            const cy = y + 30 + (h - 36) * (i + 0.5) / 2;
            const side = el('g', {}, node);
            return {
                side,
                tag: text(side, x + 12, cy + 4, i ? 'bear' : 'bull', i ? 'rm-text rm-small' : 'rm-text-acc rm-small'),
                bubble: box(side, x + 44, cy - 11, Math.min(170, w - 56), 22, i ? 'rm-tile' : 'rm-map-chip', 8),
                line: text(side, x + 53, cy + 4, '', 'rm-text rm-small')
            };
        });
        const lines = [[16, 0, 'cash is at a record'], [16.5, 1, 'but where from?'], [20.5, 0, 'bills were delayed'], [20.8, 1, 'then filter it out']];
        return (s, clock) => {
            node.beat(s, clock);
            said.forEach(({ side: group, tag, bubble, line }, side) => {
                group.setAttribute('transform', `translate(${(2.5 * Math.max(0, Math.sin(clock * 1.3 + side * Math.PI))).toFixed(2)} 0)`);
                let now = null;
                lines.forEach((item) => { if (item[1] === side && s >= item[0]) now = item; });
                show(tag, now ? 1 : 0); show(bubble, now ? 1 : 0);
                line.textContent = now ? now[2].slice(0, Math.round(now[2].length * seg(s, now[0], now[0] + 0.4))) : '';
            });
        };
    };

    // Strategy: what came out of the debate is written down as rules, and a rule is
    // added after the second look.
    const strategy = (g, rect) => {
        const [x, y, w, h] = rect, node = station(g, rect, 'Strategy', [[17.1, 18.1], [21.1, 21.6]]);
        const gap = (h - 40) / 3;
        const rules = [['buy', 'record cash', 17.1], ['hold', 'one month', 17.6], ['skip', 'delayed bills', 21.1]].map(([verb, rest, from], i) => {
            const cy = y + 34 + gap * (i + 0.5), row = el('g', {}, node);
            const back = box(row, x + 8, cy - 12, w - 16, 24, 'rm-turn', 7);
            box(row, x + 11, cy - 10, 36, 20, i === 2 ? 'rm-fact' : 'rm-map-chip', 6);
            text(row, x + 29, cy + 4, verb, i === 2 ? 'rm-text-inv rm-small' : 'rm-text-acc rm-small', 'middle');
            return { row, back, rest, from, line: text(row, x + 54, cy + 4, '', 'rm-text rm-small') };
        });
        return (s, clock) => {
            node.beat(s, clock);
            rules.forEach(({ row, back, rest, from, line }, i) => {
                const near = Math.abs(((clock * 0.55 - i + 4.5) % 3) - 1.5);
                show(back, seg(s, from + 0.6, from + 1) * (1 - seg(near, 0.35, 0.65)));
                show(row, seg(s, from, from + 0.15));
                line.textContent = rest.slice(0, Math.round(rest.length * seg(s, from, from + 0.4)));
            });
        };
    };

    // Backtest: the first version loses to the market, the second beats it and trades.
    const backtest = (g, rect) => {
        const [x, y, w, h] = rect, node = station(g, rect, 'Backtest', [[18.1, 19.1], [21.6, 23], [REVISE - 0.5, REVISE + 1.4]]);
        const ph = 22, py = y + h - ph - 8, left = x + 12, top = y + 34, gw = w - 78, gh = py - top - 6;
        el('path', { d: `M${left} ${top} V${top + gh} H${left + gw}`, class: 'rm-dim' }, node);
        const run = (end, wild, j, clock = 0) => poly(range(30, (i) => {
            const u = i / 29;
            return [left + gw * u, top + gh * (lerp(0.72, end, u) + wild * Math.sin(u * 3.1) * (0.6 * Math.sin(u * 17 + j - clock * 0.9) + 0.4 * Math.sin(u * 31 + j * 2 - clock * 1.4)))];
        }));
        const name = (end, word, cls) => text(node, left + gw + 6, top + gh * end + 4, word, `${cls} rm-small`);
        const bench = stroke(node, run(0.5, 0.05, 1), 'rm-line'), weak = stroke(node, run(0.92, 0.07, 3), 'rm-acc'), strong = stroke(node, run(0.08, 0.07, 5), 'rm-acc rm-thick');
        const names = [name(0.5, 'market', 'rm-text'), name(0.92, 'strategy', 'rm-text-acc'), name(0.08, 'strategy', 'rm-text-acc')];
        const plate = box(node, x + 10, py, w - 20, ph, 'rm-tile', 7);
        const verdict = text(node, x + w / 2, py + ph / 2 + 4.5, '', 'rm-text rm-small', 'middle');
        return (s, clock, k) => {
            node.beat(s, clock);
            const again = seg(s, 21.5, 21.8);
            bench.setAttribute('d', run(0.5, 0.05, 1, clock)); strong.setAttribute('d', run(0.08, 0.07, 5, clock));
            if (again < 1) weak.setAttribute('d', run(0.92, 0.07, 3, clock));
            draw(bench, seg(s, 18.1, 18.7)); draw(weak, seg(s, 18.2, 18.9)); draw(strong, ease(seg(s, 21.6, 22.3)));
            show(weak, 1 - 0.75 * again);
            show(names[0], seg(s, 18.6, 18.8)); show(names[1], seg(s, 18.8, 19) * (1 - again)); show(names[2], seg(s, 22.1, 22.3));
            const revised = s >= REVISE - 0.3, decided = s >= 22.4;
            verdict.textContent = revised ? `revised: ${CASES[k].checked[0]}% stocks` : decided ? `trade: ${BIASED[0]}% stocks` : s >= 18.9 && s < 21.5 ? 'not good enough' : '';
            verdict.setAttribute('class', decided ? 'rm-text-inv rm-small' : 'rm-text rm-small');
            plate.setAttribute('class', decided ? 'rm-fill-acc' : 'rm-tile');
        };
    };

    const panel = (g, [x, y, w, h], title) => {
        const node = el('g', {}, g);
        box(node, x, y, w, h, 'rm-card', 9);
        text(node, x + 12, y + 21, title, 'rm-text rm-note');
        return node;
    };
    const sign = (g, x, y, good) => stroke(g, good ? `M${x - 4} ${y} l3 4 l6 -8` : `M${x - 4} ${y - 4} l8 8 M${x + 4} ${y - 4} l-8 8`, good ? 'rm-acc rm-thick' : 'rm-alt rm-thick');

    const bend = ([ax, ay], [bx, by]) => `M${ax} ${ay} C${(ax + bx) / 2} ${ay} ${(ax + bx) / 2} ${by} ${bx} ${by}`;
    // [model, repeated runs, where it leans] and [accuracy, bias, retrieval, evidence] per model.
    const MODELS = [['A', 'BBSBBBBB', 'buy'], ['B', 'BSSBBSBS', 'split'], ['C', 'SSBSSSBS', 'sell']];
    const TABLE = [[0.92, 0.85, 0.35, 0.8], [0.9, 0.25, 0.75, 0.7], [0.91, 0.7, 0.8, 0.3]];

    // Bias, from scene 01.1: one balanced set of evidence, three models, repeated runs.
    const leaning = (g, rect) => {
        const [x, y, w, h] = rect, node = panel(g, rect, 'Same evidence, different lean');
        const top = y + 34, ch = h - 44;
        box(node, x + 12, top, 54, ch, 'rm-tile', 5);
        const evidence = range(6, (i) => {
            const row = el('g', {}, node), ly = top + ch * (i + 0.7) / 6.4;
            text(row, x + 18, ly + 4, i % 2 ? '\u2212' : '+', i % 2 ? 'rm-text rm-small' : 'rm-text-acc rm-small');
            ln(row, x + 32, ly, x + 44 + (i * 7) % 16, ly, 'rm-line rm-word');
            return row;
        });
        const cx = x + 138, step = (w - 138 - 42) / 8;
        const models = MODELS.map(([name, runs, lean], i) => {
            const my = top + ch * (i + 0.5) / 3;
            return {
                wire: stroke(node, `M${x + 66} ${top + ch / 2} C${x + 76} ${top + ch / 2} ${x + 72} ${my} ${x + 82} ${my}`, 'rm-acc'),
                tag: [box(node, x + 82, my - 12, 48, 24, 'rm-news', 7), text(node, x + 106, my + 5, `LLM ${name}`, 'rm-text-acc rm-small', 'middle')],
                chips: runs.split('').map((v, j) => el('rect', { x: cx + j * step, y: my - 8, width: step - 2.5, height: 16, rx: 2, class: v === 'B' ? 'rm-fill-acc' : 'rm-fill-alt' }, node)),
                lean: text(node, x + w - 8, my + 5, lean, lean === 'buy' ? 'rm-text-acc rm-small' : lean === 'sell' ? 'rm-text-alt rm-small' : 'rm-text rm-small', 'end')
            };
        });
        return (s, clock) => {
            evidence.forEach((row, i) => show(row, seg(s, 19.3 + i * 0.08, 19.5 + i * 0.08)));
            models.forEach(({ wire, chips, lean }, i) => {
                draw(wire, seg(s, 19.8, 20.2));
                chips.forEach((chip, j) => {
                    // Runs keep coming in: a soft wave goes along the row.
                    const wave = 0.3 * Math.pow(0.5 + 0.5 * Math.sin(clock * 2 - j * 0.8 - i * 0.6), 3) * seg(s, 21.5, 22);
                    show(chip, seg(s, 20.2 + j * 0.16 + i * 0.05, 20.35 + j * 0.16 + i * 0.05) * (1 - wave));
                });
                show(lean, seg(s, 21.5, 21.8));
            });
        };
    };

    // Bias, from scene 01.1: the summary keeps the numbers and loses their context.
    const summary = (g, rect) => {
        const [x, y, w, h] = rect, node = panel(g, rect, 'A summary drops the context');
        const top = y + 34, ch = h - 68, dw = Math.min(118, (w - 24 - 24) / 2), rightX = x + w - 12 - dw;
        const rows = [['Revenue +12%', '\u21b3 one-off deal'], ['Record cash', '\u21b3 bills delayed']];
        const doc = (dx, struck) => {
            box(node, dx, top, dw, ch, 'rm-tile', 5);
            return rows.map(([fact, why], i) => {
                const ly = top + ch * (0.24 + i * 0.5), a = text(node, dx + 7, ly, fact, 'rm-text rm-small');
                const b = text(node, dx + 7, ly + ch * 0.2, why, struck ? 'rm-text-alt rm-small' : 'rm-text-acc rm-small');
                const cut = struck ? stroke(node, `M${dx + 6} ${ly + ch * 0.2 - 4} H${dx + dw - 8}`, 'rm-alt rm-thick') : null;
                return { a, b, cut };
            });
        };
        const full = doc(x + 12, false), short = doc(rightX, true);
        const arrow = stroke(node, `M${x + 12 + dw + 5} ${top + ch / 2} H${rightX - 5} m-6 -5 l6 5 l-6 5`, 'rm-acc');
        const pass = passing(node, trail(el('path', { d: `M${x + 12 + dw + 3} ${top + ch / 2} H${rightX - 3}`, class: 'rm-none' }, node)), 'rm-fill-acc', 2.6, 0);
        const verdicts = [[x + 12 + dw / 2, '\u2192 hold', 'rm-text rm-note'], [rightX + dw / 2, '\u2192 buy', 'rm-text-alt rm-note']].map(([vx, word, cls]) => text(node, vx, y + h - 12, word, cls, 'middle'));
        return (s, clock) => {
            pass(clock, seg(s, 24, 24.3));
            full.forEach(({ a, b }, i) => { show(a, seg(s, 21.8 + i * 0.2, 22 + i * 0.2)); show(b, seg(s, 21.9 + i * 0.2, 22.1 + i * 0.2)); });
            draw(arrow, seg(s, 22.3, 22.7));
            short.forEach(({ a, b, cut }, i) => {
                show(a, seg(s, 22.6 + i * 0.2, 22.8 + i * 0.2));
                show(b, seg(s, 22.7 + i * 0.2, 22.9 + i * 0.2) * lerp(1, 0.5 + 0.2 * Math.sin(clock * 1.6 + i), seg(s, 23.4, 23.7)));
                draw(cut, seg(s, 23.2 + i * 0.2, 23.5 + i * 0.2));
            });
            show(verdicts[0], seg(s, 22.4, 22.7)); show(verdicts[1], seg(s, 23.8, 24.1));
        };
    };

    // Evaluation, from scene 01.2: models that tie on accuracy part ways elsewhere.
    const scores = (g, rect) => {
        const [x, y, w, h] = rect, node = panel(g, rect, 'Beyond accuracy');
        const names = ['accuracy', 'bias', 'retrieval', 'evidence'], left = x + 28, cw = (w - 38) / 4, top = y + 50, ch = (h - 60) / 3;
        names.forEach((name, i) => text(node, left + cw * (i + 0.5) - 1, y + 43, name, w < 258 ? 'rm-text rm-tiny' : 'rm-text rm-small', 'middle'));
        const cells = TABLE.flatMap((row, r) => {
            text(node, x + 14, top + ch * (r + 0.5) + 4, 'ABC'[r], 'rm-text rm-small');
            return row.map((value, c) => {
                const place = { x: left + c * cw, y: top + r * ch, width: cw - 4, height: ch - 4, rx: 4 };
                return { value, c, r, fill: el('rect', { ...place, class: 'rm-fill-acc' }, node), flag: value < 0.5 ? el('rect', { ...place, class: 'rm-flag' }, node) : null };
            });
        });
        const scan = el('rect', { y: top - 3, width: cw, height: ch * 3 + 2, rx: 5, class: 'rm-scan' }, node);
        return (s, clock) => {
            const sweep = seg(s, 24.9, 26.7) * 4, back = 1.5 - 1.5 * Math.cos(clock * 0.8);
            // After the first pass the check goes back and forth over the columns.
            scan.setAttribute('x', left - 2 + cw * (sweep < 4 ? Math.min(3, Math.max(0, sweep - 0.5)) : back));
            show(scan, sweep >= 4 ? 0.55 : sweep > 0 ? 1 : 0);
            cells.forEach(({ value, c, r, fill, flag }) => {
                const on = seg(sweep, c + r * 0.2, c + r * 0.2 + 0.4);
                show(fill, on * (0.12 + 0.8 * value));
                if (flag) show(flag, seg(sweep, c + 0.7, c + 1));
            });
        };
    };

    // Evaluation, from scene 01.2: an agent's work fans out and every step is checked.
    const steps = (g, rect) => {
        const [x, y, w, h] = rect, node = panel(g, rect, 'Every step, not just the answer');
        const top = y + 45, ch = h - 84, col = [x + 22, x + w * 0.36, x + w * 0.66, x + w - 24];
        const find = range(4, (i) => [col[1], top + ch * i / 3]), think = range(3, (i) => [col[2], top + ch * (i + 0.5) / 3]);
        const start = [col[0], top + ch / 2], end = [col[3], top + ch / 2];
        const wires = [...find.map((q, i) => [start, q, 0, i === 2]), ...[[0, 0], [1, 0], [1, 1], [2, 1], [3, 2]].map(([a, b]) => [find[a], think[b], 1, a === 2]), ...think.map((q, i) => [q, end, 2, i === 1])]
            .map(([a, b, level, bad]) => ({ level, bad, fine: stroke(node, bend(a, b), 'rm-acc'), broken: bad ? stroke(node, bend(a, b), 'rm-alt') : null }));
        const route = (a, b) => trail(el('path', { d: [bend(start, find[a]), bend(find[a], think[b]), bend(think[b], end)].join(' '), class: 'rm-none' }, node));
        const passes = [passing(node, route(0, 0), 'rm-fill-acc', 5, 0), passing(node, route(3, 2), 'rm-fill-acc', 5, 2.5)];
        text(node, ...[start[0], start[1] + 6], '\u2726', 'rm-text-acc rm-big', 'middle');
        const bullets = [...find.map((q, i) => [q, i !== 2, 0]), ...think.map((q, i) => [q, i !== 1, 1])].map(([q, good, level], i) => ({
            level, i, disc: dot(node, q[0], q[1], 10, good ? 'rm-news' : 'rm-flag is-solid'), mark: sign(node, q[0], q[1], good)
        }));
        box(node, end[0] - 9, end[1] - 13, 18, 26, 'rm-news', 3);
        range(3, (i) => ln(node, end[0] - 5, end[1] - 6 + i * 6, end[0] + 5, end[1] - 6 + i * 6, 'rm-line'));
        [['evidence', col[1]], ['reasoning', col[2]], ['report', col[3] - 6]].forEach(([word, tx]) => text(node, tx, y + h - 9, word, 'rm-text rm-small', 'middle'));
        return (s, clock) => {
            passes.forEach((run) => run(clock, seg(s, 29, 29.4)));
            wires.forEach(({ level, fine, broken }) => {
                draw(fine, seg(s, 26.6 + level * 0.5, 27.1 + level * 0.5));
                if (broken) draw(broken, seg(s, 28.6, 29));
            });
            bullets.forEach(({ level, i, disc, mark }) => {
                show(disc, seg(s, 27 + level * 0.5, 27.2 + level * 0.5));
                draw(mark, seg(s, 28.1 + i * 0.08, 28.35 + i * 0.08));
            });
        };
    };

    // Where two scenes took turns in one place, the closing view shows small versions of
    // both side by side. Returns one group per scene and what keeps it moving.
    const glances = (g, panels) => {
        const make = (i, title) => {
            const [x, y, full, h] = panels[i], w = (full - 8) / 2, left = i % 2 ? x + w + 8 : x, node = el('g', {}, g);
            box(node, left, y, w, h, 'rm-card', 8);
            text(node, left + 9, y + 19, title, 'rm-text rm-small');
            return [node, left, y, w, h];
        };
        const lean = () => {
            const [node, x, y, w, h] = make(0, 'Different lean'), step = 7.4;
            const chips = MODELS.map(([name, runs, word], i) => {
                const my = y + 32 + (h - 42) * (i + 0.5) / 3;
                text(node, x + 9, my + 4, name, 'rm-text rm-small');
                text(node, x + w - 7, my + 4, word, word === 'buy' ? 'rm-text-acc rm-small' : word === 'sell' ? 'rm-text-alt rm-small' : 'rm-text rm-small', 'end');
                return runs.split('').map((v, j) => el('rect', { x: x + 22 + j * step, y: my - 9, width: step - 1.8, height: 18, rx: 1.5, class: v === 'B' ? 'rm-fill-acc' : 'rm-fill-alt' }, node));
            });
            return [node, (clock) => chips.forEach((row, i) => row.forEach((chip, j) => show(chip, 1 - 0.3 * Math.pow(0.5 + 0.5 * Math.sin(clock * 2 - j * 0.8 - i * 0.6), 3))))];
        };
        const lost = () => {
            const [node, x, y, w, h] = make(1, 'Lost context');
            box(node, x + 7, y + 28, w - 14, h - 56, 'rm-tile', 5);
            const whys = [['Revenue +12%', '\u21b3 one-off deal'], ['Record cash', '\u21b3 bills delayed']].map(([fact, why], i) => {
                const ly = y + 45 + i * (h - 60) / 2;
                text(node, x + 13, ly, fact, 'rm-text rm-small');
                const line = text(node, x + 13, ly + 16, why, 'rm-text-alt rm-small');
                ln(node, x + 12, ly + 12, x + w - 13, ly + 12, 'rm-alt rm-thick');
                return line;
            });
            text(node, x + w / 2, y + h - 10, '\u2192 buy', 'rm-text-alt rm-note', 'middle');
            return [node, (clock) => whys.forEach((line, i) => show(line, 0.5 + 0.2 * Math.sin(clock * 1.6 + i)))];
        };
        const beyond = () => {
            const [node, x, y, w, h] = make(2, 'Beyond accuracy'), cw = (w - 29) / 4, top = y + 30, ch = (h - 39) / 3;
            TABLE.forEach((row, r) => {
                text(node, x + 8, top + ch * (r + 0.5) + 3, 'ABC'[r], 'rm-text rm-small');
                row.forEach((value, c) => {
                    const place = { x: x + 22 + c * cw, y: top + r * ch, width: cw - 3, height: ch - 3, rx: 3 };
                    show(el('rect', { ...place, class: 'rm-fill-acc' }, node), 0.12 + 0.8 * value);
                    if (value < 0.5) el('rect', { ...place, class: 'rm-flag' }, node);
                });
            });
            const scan = el('rect', { y: top - 2, width: cw + 1, height: ch * 3 + 1, rx: 4, class: 'rm-scan', opacity: 0.55 }, node);
            return [node, (clock) => scan.setAttribute('x', x + 20 + cw * (1.5 - 1.5 * Math.cos(clock * 0.8)))];
        };
        const every = () => {
            const [node, x, y, w, h] = make(3, 'Every step'), top = y + 42, ch = h - 62;
            const start = [x + 13, top + ch / 2], end = [x + w - 13, top + ch / 2];
            const find = range(4, (i) => [x + 45, top + ch * i / 3]), think = range(3, (i) => [x + 81, top + ch * (i + 0.5) / 3]);
            const wire = (a, b, bad) => el('path', { d: bend(a, b), class: bad ? 'rm-alt' : 'rm-acc' }, node);
            find.forEach((q, i) => wire(start, q, i === 2));
            [[0, 0], [1, 0], [1, 1], [2, 1], [3, 2]].forEach(([a, b]) => wire(find[a], think[b], a === 2));
            think.forEach((q, i) => wire(q, end, i === 1));
            const pass = passing(node, trail(el('path', { d: [bend(start, find[0]), bend(find[0], think[0]), bend(think[0], end)].join(' '), class: 'rm-none' }, node)), 'rm-fill-acc', 4, 0);
            [...find.map((q, i) => [q, i !== 2]), ...think.map((q, i) => [q, i !== 1])].forEach(([[qx, qy], good]) => {
                dot(node, qx, qy, 8.5, good ? 'rm-news' : 'rm-flag is-solid');
                draw(sign(node, qx, qy, good), 1);
            });
            text(node, start[0], start[1] + 5, '\u2726', 'rm-text-acc rm-note', 'middle');
            box(node, end[0] - 7, end[1] - 10, 14, 20, 'rm-news', 3);
            range(3, (i) => ln(node, end[0] - 4, end[1] - 5 + i * 5, end[0] + 4, end[1] - 5 + i * 5, 'rm-line'));
            return [node, (clock) => pass(clock, 1)];
        };
        const all = [lean(), lost(), beyond(), every()];
        return (split, clock) => all.forEach(([node, move], i) => {
            const open = split[i >> 1];
            show(node, open);
            if (!open) return;
            // The two part slightly as they appear.
            node.setAttribute('transform', `translate(${((i % 2 ? -1 : 1) * 4 * (1 - ease(open))).toFixed(1)} 0)`);
            move(clock);
        });
    };

    // Phones end on this 360x480 map: the same three layers, each part reduced to its name
    // and one small moving picture, so that the whole fits one screen and stays readable.
    const overall = (g) => {
        box(g, 5, 5, 350, 470, 'rm-layer rm-layer-outer is-reached', 20);
        box(g, 14, 106, 332, 360, 'rm-layer rm-layer-ai is-reached', 16);
        box(g, 22, 206, 316, 252, 'rm-layer rm-layer-core', 11);
        text(g, 18, 29, 'Understanding and evaluating AI in finance', 'rm-text rm-layer-title');
        text(g, 24, 129, '\u2726 LLM-based investment strategy', 'rm-text-acc rm-layer-title');
        text(g, 32, 229, 'Market, investors and decisions', 'rm-text-acc rm-layer-title');
        const part = (x, y, w, h, title) => { box(g, x, y, w, h, 'rm-card', 8); text(g, x + 9, y + 17, title, 'rm-text rm-small'); };
        const wires = [
            ['M105 298 V312'], ['M255 298 V312'], ['M105 370 V384'], ['M255 370 V384'],
            ['M120 206 V174'], ['M240 174 V206'], ['M180 106 V90', 'rm-alt', 'rm-fill-alt'],
            ['M316 174 V189 H50 V174']
        ].map(([d, cls, fill], i) => link(g, d, i * 0.35, cls, fill));

        // Outer layer: models that lean, and a score sheet with its weak spots.
        part(16, 40, 160, 50, 'Understand its bias');
        const lean = ['BBSBBBBBSB', 'SSBSSSBSSB'].map((row, j) => row.split('').map((v, i) => box(g, 25 + i * 14.4, 62 + j * 11, 12, 8, v === 'B' ? 'rm-fill-acc' : 'rm-fill-alt', 1.5)));
        part(184, 40, 160, 50, 'Evaluate it properly');
        const cells = range(16, (i) => box(g, 193 + (i % 8) * 18, 62 + (i >> 3) * 11, 15.5, 8, 'rm-fill-acc', 1.5));
        [3, 14].forEach((i) => box(g, 193 + (i % 8) * 18, 62 + (i >> 3) * 11, 15.5, 8, 'rm-flag is-solid', 1.5));

        const stations = ['Search', 'Read', 'Debate', 'Strategy', 'Backtest'].map((name, i) => {
            const outline = box(g, 21 + i * 64, 140, 62, 34, 'rm-agent', 7);
            text(g, 52 + i * 64, 161, name, 'rm-text rm-small', 'middle');
            return outline;
        });

        part(32, 240, 146, 58, 'Market');
        const line = el('path', { class: 'rm-line' }, g);
        part(182, 240, 146, 58, 'Investors');
        const people = range(12, (i) => dot(g, 0, 0, 3.4, ['rm-fill-acc', 'rm-fill', 'rm-fill-soft'][i % 3]));
        part(32, 312, 146, 58, 'Portfolio optimization');
        el('path', { d: 'M42 364 C46 344 70 341 168 337', class: 'rm-acc' }, g);
        const chosen = dot(g, 0, 0, 4.5, 'rm-fill-acc');
        part(182, 312, 146, 58, 'Recommender system');
        el('path', { d: 'M255 341 V364 M245 364 H265', class: 'rm-line' }, g);
        const beam = el('g', {}, g);
        ln(beam, 212, 341, 298, 341, 'rm-line');
        box(beam, 203, 343, 18, 13, 'rm-fill-acc', 3); box(beam, 289, 343, 18, 13, 'rm-fill', 3);
        part(32, 384, 296, 66, 'Decision');
        const shares = ['stocks', 'bonds', 'gold', 'cash'].map((name, i) => {
            const bar = box(g, 41, 408, 0, 14, `rm-w${i}`, 2);
            box(g, 41 + i * 72, 431, 8, 8, `rm-w${i}`, 2);
            text(g, 53 + i * 72, 439, name, 'rm-text rm-tiny');
            return bar;
        });

        return (s, clock, k, from) => {
            const wave = (every, shift = 0) => Math.sin(clock * 2 * Math.PI / every + shift);
            wires.forEach((run, i) => run(s, clock, from + 0.4 + i * 0.12));
            lean.forEach((row, j) => row.forEach((node, i) => show(node, 0.78 + 0.22 * wave(5, i * 0.6 + j))));
            cells.forEach((node, i) => show(node, 0.7 + 0.25 * wave(6, i * 1.7)));
            stations.forEach((node, i) => node.classList.toggle('is-busy', Math.floor(clock / 1.6) % 5 === i));
            line.setAttribute('d', poly(range(43, (i) => {
                const u = i * 0.17 + clock * 0.35;
                return [42 + i * 3, 277 - 7 * Math.sin(u * 0.9) - 4 * Math.sin(u * 2.3) - 2.5 * Math.sin(u * 7.1)];
            })));
            people.forEach((node, i) => set(node, {
                cx: (205 + (i % 3) * 48 + 13 * Math.cos(i * 2.4) + 3 * wave(7, i)).toFixed(1),
                cy: (277 + 9 * Math.sin(i * 2.4) + 2.5 * wave(9, i * 2)).toFixed(1)
            }));
            const risk = clamp(CASES[k].risk + 0.1 * wave(8)), q = 1 - risk;
            const curve = (a, b, c, d) => q * q * q * a + 3 * q * q * risk * b + 3 * q * risk * risk * c + risk * risk * risk * d;
            set(chosen, { cx: curve(42, 46, 70, 168).toFixed(1), cy: curve(364, 344, 341, 337).toFixed(1) });
            beam.setAttribute('transform', `rotate(${(4 * wave(7)).toFixed(2)} 255 341)`);
            const drift = 3 * wave(8);
            let x = 41;
            CASES[k].checked.map((v, i) => v + [drift, -drift, 0, 0][i]).forEach((v, i) => {
                set(shares[i], { x: x.toFixed(1), width: (v * 2.78 - 2).toFixed(1) });
                x += v * 2.78;
            });
        };
    };

    const buildScene = (root, mode) => {
        const L = LAYOUTS[mode];
        root.innerHTML = '';
        const svg = el('g', {}, root);
        const layers = ['outer', 'ai', 'core'].map((name, i) => (L[name] ? box(svg, ...L[name], `rm-layer rm-layer-${name}`, [26, 20, 12][i]) : null));
        const outer = el('g', {}, svg), ai = el('g', {}, svg), methods = el('g', {}, svg), models = el('g', {}, svg);

        const inputs = L.toMethods.map((d, i) => link(methods, d, i)), results = L.toDecision.map((d, i) => link(methods, d, i + 0.6));
        const learn = L.learn ? link(methods, L.learn, 1.5) : null;
        if (L.learnLabel) {
            box(methods, L.learnLabel[0] - 108, L.learnLabel[1] - 6, 216, 20, 'rm-plate', 4);
            text(methods, L.learnLabel[0], L.learnLabel[1] + 10, 'decision-focused learning', 'rm-text rm-note', 'middle');
        }
        const parts = {
            market: market(models, L.market), investors: investors(models, L.investors, mode === 'flat'),
            optimize: optimize(methods, L.optimize), recommend: recommend(methods, L.recommend), decision: decision(methods, L.decision, mode)
        };

        text(models, ...L.coreTitle, 'Market, investors and decisions', 'rm-text-acc rm-layer-title');
        text(ai, ...L.aiTitle, '\u2726 LLM-based investment strategy', 'rm-text-acc rm-layer-title');
        const lane = L.lane.map((d, i) => link(ai, d, i + 0.3));
        const again = link(ai, L.again, 0.2);
        const missing = L.againLabel ? text(ai, ...L.againLabel, 'the result is weak: look again', 'rm-text-acc rm-small', 'middle') : null;
        const exchange = L.exchange.map((d, i) => link(ai, d, i * 0.7 + 0.9));
        const verdict = link(ai, L.verdict, 1.9);
        const agents = [search(ai, L.search), read(ai, L.read), debate(ai, L.debate), strategy(ai, L.strategy), backtest(ai, L.backtest)];

        L.outerTitle.forEach((line) => text(outer, ...line, 'rm-text rm-layer-title'));
        text(outer, ...L.headings[0], 'Understand its bias', 'rm-text rm-big');
        text(outer, ...L.headings[1], 'Evaluate it properly', 'rm-text rm-big');
        const probe = link(outer, L.probe, 0.4, 'rm-alt', 'rm-fill-alt'), between = link(outer, L.between, 1.2, 'rm-alt', 'rm-fill-alt'), back = link(outer, L.back, 2.1);
        const scenes = range(4, () => el('g', {}, outer));
        const tests = [leaning, summary, scores, steps].map((make, i) => make(scenes[i], L.panels[i]));
        // Where two scenes share a place, the second starts late enough for the first to be read.
        const TURNS = [[22.6, 0.9], [27.5, 0.8]], SPLIT = [29, 36.8];
        const closing = L.turns ? glances(outer, L.panels) : null;

        const mapGroup = L.map ? el('g', {}, root) : null, map = mapGroup ? overall(mapGroup) : null;

        const aim = (s) => {
            if (!L.camera) { root.setAttribute('viewBox', `0 0 ${L.view.join(' ')}`); return; }
            const wide = L.view[0], high = wide * 4 / 3;
            let i = 0;
            L.camera.forEach(([from], j) => { if (s >= from) i = j; });
            const to = L.camera[i][1], before = i ? L.camera[i - 1][1] : to, t = ease(seg(s, L.camera[i][0], L.camera[i][0] + 0.9));
            root.setAttribute('viewBox', `0 ${s >= L.map ? 0 : lerp(before, to, t).toFixed(1)} ${wide} ${high}`);
        };

        return (s, clock, k, phase, alpha) => {
            aim(s);
            if (map) {
                show(svg, s < L.map ? 1 - seg(s, L.map - 0.4, L.map) : 0);
                show(mapGroup, seg(s, L.map, L.map + 0.5) * alpha);
                if (s >= L.map) { map(s, clock, k, L.map); return; }
            }
            // A layer that has not been reached yet stays visible, but faint, so the
            // nested structure can be read at any moment.
            show(models, alpha);
            show(methods, lerp(0.3, 1, seg(s, 5, 5.6)) * alpha);
            show(ai, lerp(0.3, 1, seg(s, 11.5, 12)) * alpha);
            show(outer, lerp(0.3, 1, seg(s, 23.5, 24)) * alpha);
            const reached = [phase >= 3, phase >= 2, true], focus = [phase >= 3, phase === 2, phase < 2];
            layers.forEach((layer, i) => {
                if (!layer) return;
                layer.classList.toggle('is-reached', reached[i]);
                layer.classList.toggle('is-focus', focus[i]);
            });
            for (const key in parts) {
                parts[key].run(s, clock, k);
                const [from, to] = ACTS[key];
                parts[key].node.glow((s >= from && s < to) || (key === 'decision' && s >= REVISE - 0.4 && s < REVISE + 1.6));
            }
            inputs.forEach((run) => run(s, clock, 5.1));
            results.forEach((run) => run(s, clock, 8.6));
            if (learn) learn(s, clock, 10.4);
            agents.forEach((run) => run(s, clock, k));
            exchange.forEach((run, i) => run(s, clock, i < 2 ? 15.8 : 17.2));
            lane.forEach((run, i) => run(s, clock, [13.4, 15.6, 16.8, 17.9][i]));
            again(s, clock, 18.9);
            if (missing) show(missing, seg(s, 18.9, 19.3));
            verdict(s, clock, 22.4);
            probe(s, clock, 23.6); between(s, clock, 28.8); back(s, clock, 33.4);
            const t = s - LATER;
            // The bias scenes part as the evaluation begins, the evaluation scenes at the end.
            const split = SPLIT.map((at) => seg(s, at, at + 0.7));
            if (closing) closing(split, clock);
            tests.forEach((run, i) => {
                const [swap, wait] = TURNS[i >> 1], second = i % 2;
                run(L.turns && second ? t - wait : t, clock);
                if (L.turns) show(scenes[i], second ? seg(t, swap, swap + 0.25) * (1 - seg(split[i >> 1], 0, 0.5)) : 1 - seg(t, swap - 0.25, swap));
            });
        };
    };

    const mount = (figure) => {
        if (!figure || figure.dataset.ready) return;
        figure.dataset.ready = 'true';
        const reduced = document.documentElement.hasAttribute('data-reduce-motion')
            || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        figure.innerHTML = `
            <svg role="img" aria-label="Three nested layers. At the core, models of the market and of investors feed portfolio optimization and recommender systems, which make a decision. Around it, LLM agents build an investment strategy of their own: they search, read, debate, write rules, backtest them, look again and decide. Around the AI, its bias is understood and it is evaluated beyond accuracy."></svg>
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
            const mode = figure.clientWidth < 700 ? 'tall' : figure.clientWidth < 900 ? 'wide' : 'flat';
            if (mode === state.mode) return;
            state.mode = mode;
            figure.dataset.layout = mode;
            svg.style.aspectRatio = LAYOUTS[mode].camera ? '3 / 4' : '';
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
            // On phones the last phase ends on the map, so stop at the tests themselves.
            const end = PHASES[i + 1] ? PHASES[i + 1].at - 0.05 : LAYOUTS[state.mode].map ? 33.8 : REST;
            state.s = state.paused ? end : PHASES[i].at;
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
