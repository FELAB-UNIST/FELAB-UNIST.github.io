// The big picture on the Home and Research pages, drawn as three nested layers:
//   core   market and investor models are the input of optimization and
//          recommender systems, which make the decision;
//   AI     agents wrap that core; below it runs their own research process: plan, search,
//          read, connect, argue, look again, decide;
//   outer  the AI layer is itself wrapped by understanding its bias and evaluating it.
// The layers light up from the inside out. Uses the helpers of research-motion.js.
const ResearchOverview = (() => {
    const { el, clamp, seg, ease, lerp, show, set, text, ln, box, dot, stroke, draw, poly } = ResearchMotion.kit;

    const PHASES = [
        { at: 0, name: 'Model', caption: 'It starts with models of two moving things: the market, seen through prices, text, tables and graphs, and the investors, who differ and change with life.' },
        { at: 5, name: 'Decide', caption: 'Both models are the input to a decision. Optimization finds the best trade-off for the investor\u2019s risk; the recommender ranks by preference and investment performance together.' },
        { at: 11.5, name: 'AI', caption: 'AI agents run a research process of their own. They plan, search and read documents, connect the evidence with the models, argue, look again when something is missing, and then decide.' },
        { at: 23.5, name: 'Understand bias', caption: 'But the AI has leanings. Given the same evidence, models tilt different ways, and a fluent summary can drop the context that would change the decision.' },
        { at: 29, name: 'Evaluate', caption: 'Knowing the bias tells us what to test: more than accuracy, and every step instead of the final answer. What fails goes back to the agents.' }
    ];
    const TOTAL = 39.5, REST = 38.5;
    // The bias and evaluation scenes are timed from the end of the AI phase.
    const LATER = 4.5;

    const LAYOUTS = {
        // Wide screens: a low strip. The core is one row, the AI process a second row, and
        // bias and evaluation stand at the right, each showing its two scenes in turn.
        flat: {
            view: [1462, 436],
            outer: [10, 8, 1442, 420], ai: [30, 40, 1136, 379], core: [42, 48, 1112, 196],
            outerTitle: [30, 30], coreTitle: [54, 72], aiTitle: [54, 265],
            market: [54, 84, 224, 124], investors: [286, 84, 234, 124],
            optimize: [548, 84, 188, 124], recommend: [744, 84, 194, 124],
            decision: [966, 84, 176, 124],
            toMethods: ['M166 208 V217 H642 V208', 'M403 208 V217 H841 V208'],
            toDecision: ['M642 84 V74 H1054 V84', 'M841 84 V74 H1054 V84'],
            learn: 'M1030 208 V231 H90 V208', learnLabel: [560, 226],
            plan: [54, 274, 160, 114], search: [224, 274, 248, 114], read: [482, 274, 232, 114], connect: [724, 274, 190, 114], argue: [924, 274, 218, 114],
            lane: ['M214 331 H224', 'M472 331 H482', 'M714 331 H724', 'M914 331 H924'],
            again: 'M1000 388 V397 H348 V388', againLabel: [674, 413],
            exchange: ['M330 244 V274', 'M360 244 V274', 'M800 274 V244', 'M830 244 V274'],
            verdict: 'M1100 274 V208',
            headings: [[1186, 58], [1186, 244]],
            panels: [[1184, 68, 252, 156], [1184, 68, 252, 156], [1184, 254, 252, 160], [1184, 254, 252, 160]], turns: true,
            probe: 'M1166 146 H1184', between: 'M1400 224 V254', back: 'M1184 331 H1142'
        },
        // Tablets and small windows: bias and evaluation run along the bottom.
        wide: {
            view: [1240, 876],
            outer: [12, 12, 1216, 852], ai: [44, 62, 1152, 600], core: [72, 78, 1096, 340],
            outerTitle: [36, 46], coreTitle: [88, 106], aiTitle: [88, 452],
            market: [88, 120, 388, 134], investors: [88, 264, 388, 126],
            optimize: [548, 120, 300, 122], recommend: [548, 252, 300, 138],
            decision: [920, 120, 232, 270],
            toMethods: ['M476 187 H512 V321', 'M476 327 H512 V181', 'M512 181 H548', 'M512 321 H548'],
            toDecision: ['M848 181 H884 V255 H920', 'M848 321 H884 V255 H920'],
            learn: 'M1036 390 V403 H282 V390', learnLabel: [698, 398],
            plan: [88, 468, 178, 146], search: [282, 468, 236, 146], read: [534, 468, 216, 146], connect: [766, 468, 176, 146], argue: [958, 468, 194, 146],
            lane: ['M266 541 H282', 'M518 541 H534', 'M750 541 H766', 'M942 541 H958'],
            again: 'M1010 614 V633 H400 V614', againLabel: [705, 651],
            exchange: ['M410 418 V468', 'M450 418 V468', 'M834 468 V418', 'M874 418 V468'],
            verdict: 'M1090 468 V390',
            headings: [[62, 692], [650, 692]],
            panels: [[60, 704, 280, 148], [352, 704, 260, 148], [648, 704, 262, 148], [922, 704, 258, 148]],
            probe: 'M44 541 H28 V778 H60', between: 'M612 778 H648', back: 'M1180 778 H1212 V541 H1152'
        },
        // Phones: one column, taller than the screen, followed by a camera.
        tall: {
            view: [360, 1888],
            outer: [3, 4, 354, 1880], ai: [12, 38, 336, 1178], core: [18, 48, 324, 768],
            outerTitle: [18, 28], coreTitle: [28, 69], aiTitle: [28, 842],
            market: [28, 80, 304, 132], investors: [28, 220, 304, 122],
            optimize: [28, 366, 304, 122], recommend: [28, 496, 304, 136],
            decision: [28, 656, 304, 150],
            toMethods: ['M28 146 H23 V427 H28', 'M28 281 H23 V564 H28'],
            toDecision: ['M332 427 H337 V731 H332', 'M332 564 H337 V731 H332'],
            learn: '', learnLabel: null,
            plan: [28, 854, 144, 114], search: [180, 854, 152, 114], read: [28, 980, 144, 116], connect: [180, 980, 152, 116], argue: [28, 1108, 304, 96],
            lane: ['M172 911 H180', 'M256 968 V974 H100 V980', 'M172 1038 H180', 'M256 1096 V1108'],
            again: 'M332 1142 H338 V911 H332', againLabel: null,
            exchange: ['M290 816 V854', 'M310 816 V854'],
            verdict: 'M332 1182 H345 V780 H332',
            headings: [[22, 1242], [22, 1570]],
            panels: [[20, 1252, 320, 140], [20, 1402, 320, 140], [20, 1580, 320, 140], [20, 1730, 320, 140]],
            probe: 'M12 1160 H8 V1322 H20', between: 'M326 1542 V1580', back: 'M340 1800 H352 V1160 H332',
            // [second, top of a 360x480 window]; null shows the whole picture.
            camera: [[0, null], [0.7, 6], [5, 346], [11.5, 782], [22.6, 640], [23.5, 1204], [29, 1408], [33.9, 640], [36.4, null]]
        }
    };

    // Three investors take turns, so the same machinery ends in a different decision.
    // Weights: stocks, bonds, real assets, cash.
    const CASES = [
        { age: 45, risk: 0.62, goal: [0.7, 0.62, 0.55], optimal: [48, 27, 15, 10], picked: [42, 24, 24, 10], checked: [44, 28, 17, 11], perform: [0.25, 0.85, 0.9, 0.5] },
        { age: 68, risk: 0.22, goal: [0.9, 0.22, 0.25], optimal: [22, 48, 12, 18], picked: [18, 44, 20, 18], checked: [25, 45, 13, 17], perform: [0.3, 0.45, 0.95, 0.4] },
        { age: 29, risk: 0.85, goal: [0.45, 0.85, 0.95], optimal: [66, 14, 14, 6], picked: [58, 12, 24, 6], checked: [61, 17, 14, 8], perform: [0.7, 0.92, 0.2, 0.6] }
    ];
    const LIKES = [0.95, 0.8, 0.55, 0.35];
    const BIASED = [82, 7, 7, 4];
    // When the agents draw on each part of the core.
    const ACTS = { market: [13.4, 14.6], investors: [13.4, 14.6], optimize: [18.2, 19.2], recommend: [18.2, 19.2], decision: [22.6, 23.5] };
    const REVISE = 34.3;

    const person = (g, x, y, scale) => {
        const node = el('g', { transform: `translate(${x} ${y}) scale(${scale})`, class: 'rm-line' }, g);
        el('circle', { cx: 0, cy: -9, r: 5.5 }, node);
        el('path', { d: 'M-10 11 V7 A10 8 0 0 1 10 7 V11 Z' }, node);
        return node;
    };
    const range = (n, make) => Array.from({ length: n }, (_, i) => make(i));

    // A link that lights up at `from` and then keeps carrying dots.
    const link = (g, d, cls = 'rm-acc', fill = 'rm-fill-acc') => {
        const path = el('path', { d, class: 'rm-dim' }, g);
        const lit = stroke(g, d, cls);
        const length = path.getTotalLength();
        // Measuring a path is slow, so its points are looked up once, not per frame.
        const track = range(Math.ceil(length / 2) + 1, (i) => path.getPointAtLength(i * 2));
        const dots = range(Math.max(1, Math.round(length / 70)), () => dot(g, 0, 0, 3.6, fill));
        return (s, clock, from) => {
            draw(lit, seg(s, from, from + 0.7));
            const on = seg(s, from + 0.5, from + 0.9);
            dots.forEach((node, i) => {
                show(node, on);
                if (!on) return;
                const at = track[Math.floor(((clock * 60 / length + i / dots.length) % 1) * (track.length - 1))];
                set(node, { cx: at.x.toFixed(1), cy: at.y.toFixed(1) });
            });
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
        const nx = x + w * 0.66, nw = w * 0.31, low = h < 126, ny = y + 16, nh = (h - 34) * (low ? 0.4 : 0.52);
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

    // Investors: a crowd that keeps trading separates into groups; one person is
    // picked out, and that person's goals, risk and horizon move with age.
    const investors = (g, rect, flat) => {
        const [x, y, w, h] = rect;
        const node = card(g, rect, 'Investors', 'behavior \u00b7 life stage \u00b7 goals');
        const cx = x + w * (flat ? 0.2 : 0.23), cy = y + (h + 6) / 2, rx = w * (flat ? 0.18 : 0.21), ry = (h - 66) / 2;
        const centers = [[-0.62, 0.35], [0.05, -0.45], [0.7, 0.3]];
        const crowd = range(36, (i) => {
            const a = i * 2.4, r = Math.sqrt((i + 0.5) / 36);
            const group = i % 3, b = i * 1.7, q = 0.3 * Math.sqrt(((i * 7) % 12 + 0.5) / 12);
            return {
                group, free: [Math.cos(a) * r, Math.sin(a) * r], home: [centers[group][0] + Math.cos(b) * q, centers[group][1] + Math.sin(b) * q * 1.7],
                ring: el('circle', { r: 7, class: 'rm-acc' }, node), node: dot(node, 0, 0, 3.4, 'rm-fill-soft')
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
                    const wob = [0.1 * Math.sin(clock * 1.7 + i * 1.3), 0.14 * Math.cos(clock * 1.4 + i * 2.1)];
                    const spin = clock * 0.35, [fx, fy] = one.free;
                    const roam = [fx * Math.cos(spin) - fy * Math.sin(spin), fx * Math.sin(spin) + fy * Math.cos(spin)];
                    const at = [0, 1].map((j) => lerp(roam[j], one.home[j], sort) + wob[j] * lerp(1.6, 0.8, sort));
                    const px0 = cx + rx * at[0], py0 = cy + ry * at[1];
                    const mine = one.group === k && chosen > 0.5;
                    set(one.node, { cx: px0, cy: py0, class: mine ? 'rm-fill-acc' : one.group === 1 ? 'rm-fill' : 'rm-fill-soft' });
                    // A trade: a ring that opens around the investor.
                    const beat = (clock * 0.5 + i * 0.37) % 2.4;
                    set(one.ring, { cx: px0, cy: py0, r: 4 + 7 * beat });
                    show(one.ring, beat < 1 ? 0.7 * (1 - beat) : 0);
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

    // Portfolio optimization: the frontier shifts with the market, and the point
    // travels along it to the risk this investor can take.
    const optimize = (g, rect) => {
        const [x, y, w, h] = rect;
        const node = card(g, rect, 'Portfolio optimization');
        const left = x + 18, top = y + 34, gw = w - 36, gh = h - 46;
        el('path', { d: `M${left} ${top} V${top + gh} H${left + gw}`, class: 'rm-dim' }, node);
        const curve = (t, clock) => [left + gw * (0.12 + 0.84 * t * t), top + gh * (0.88 - (0.76 + 0.05 * Math.sin(clock * 1.1)) * Math.sqrt(t) * (1.08 - 0.08 * t))];
        const cloud = [[0.34, 0.76], [0.45, 0.64], [0.55, 0.82], [0.5, 0.5], [0.66, 0.6], [0.76, 0.76], [0.64, 0.42], [0.84, 0.5], [0.9, 0.68]]
            .map(([a, b]) => dot(node, left + gw * a, top + gh * b, 3, 'rm-fill-soft'));
        const limit = ln(node, 0, top + 4, 0, top + gh, 'rm-dim rm-dash');
        const label = text(node, 0, top + gh - 7, w < 200 ? 'risk level' : 'investor\u2019s risk', 'rm-text rm-small');
        const frontier = stroke(node, '', 'rm-acc');
        const best = dot(node, 0, 0, 6.5, 'rm-fill-acc');
        return {
            node,
            run(s, clock, k) {
                cloud.forEach((item, i) => show(item, seg(s, 5.6 + i * 0.08, 5.8 + i * 0.08) * (0.65 + 0.35 * Math.sin(clock * 2 + i * 1.7))));
                frontier.setAttribute('d', poly(range(40, (i) => curve(i / 39, clock))));
                draw(frontier, ease(seg(s, 6, 7)));
                const goal = 0.25 + 0.6 * CASES[k].risk, settle = ease(seg(s, 7.2, 8.5));
                const [gx] = curve(goal, clock);
                set(limit, { x1: gx, x2: gx });
                const flip = gx > left + gw * 0.55;
                set(label, { x: gx + (flip ? -6 : 6), 'text-anchor': flip ? 'end' : 'start' });
                show(limit, seg(s, 6.8, 7.2)); show(label, seg(s, 6.8, 7.2));
                const [cx, cy] = curve(lerp(0.99, goal, settle), clock);
                set(best, { cx, cy });
                show(best, seg(s, 6.9, 7.1));
            }
        };
    };

    // Recommender system: first ranked by what the investor likes, then re-ranked
    // once investment performance is weighed in.
    const recommend = (g, rect) => {
        const [x, y, w, h] = rect;
        const node = card(g, rect, 'Recommender system');
        const top = y + 49, gap = (h - 57) / 4, bar = gap - 4;
        const slim = w < 200, px = x + (slim ? 12 : 50), pw = w - (slim ? 24 : 62), half = (pw - 40) / 2, x2 = px + 14 + half;
        if (!slim) person(node, x + 25, top + gap * 2, 1.1);
        text(node, px + 6, y + 42, 'preference', 'rm-text-acc rm-small');
        const second = text(node, x2, y + 42, '+ performance', 'rm-text rm-small');
        const items = LIKES.map((like, i) => {
            const item = el('g', {}, node);
            const back = box(item, px, 0, pw, bar, 'rm-tile', 4);
            const make = (bx, cls) => el('rect', { x: bx, y: bar / 2 - 3, width: 0, height: 6, rx: 3, class: cls }, item);
            return { item, back, i, like: make(px + 6, 'rm-fill-acc'), gain: make(x2, 'rm-fill'), tick: stroke(item, `M${px + pw - 17} ${bar / 2} l4 4 l7 -9`, 'rm-acc rm-thick') };
        });
        return {
            node,
            run(s, clock, k) {
                const { perform } = CASES[k];
                const order = LIKES.map((v, i) => i).sort((a, b) => LIKES[b] * perform[b] - LIKES[a] * perform[a]);
                const rank = ease(seg(s, 8, 9));
                show(second, seg(s, 7, 7.3));
                items.forEach(({ item, back, like, gain, tick, i }) => {
                    const slot = order.indexOf(i);
                    item.setAttribute('transform', `translate(0 ${top + gap * lerp(i, slot, rank)})`);
                    show(item, seg(s, 5.8 + i * 0.12, 6 + i * 0.12));
                    const sway = 0.03 * Math.sin(clock * 1.8 + i * 2);
                    like.setAttribute('width', half * clamp(LIKES[i] + sway) * ease(seg(s, 6, 6.8)));
                    gain.setAttribute('width', half * clamp(perform[i] - sway) * ease(seg(s, 7.1, 7.9)));
                    // The favourite leads until performance is taken into account.
                    const lead = rank < 0.5 ? i === 0 : slot === 0;
                    back.setAttribute('class', lead ? 'rm-map-chip' : 'rm-tile');
                    draw(tick, slot === 0 ? seg(s, 9, 9.3) : 0);
                });
            }
        };
    };

    // Decision: three routes to a portfolio. The agents' one is tilted at first and
    // is revised after its bias has been understood and evaluated.
    const decision = (g, rect, mode) => {
        const [x, y, w, h] = rect;
        const node = card(g, rect, 'Decision');
        const tall = mode === 'tall', flat = mode === 'flat';
        const cw = flat ? 36 : tall ? 42 : 48, top = y + (flat ? 31 : tall ? 12 : 38), ch = h - (flat ? 53 : tall ? 38 : 70);
        const centers = tall ? [x + 124, x + 194, x + 264] : flat ? [x + 32, x + w / 2, x + w - 32] : [x + 42, x + w / 2, x + w - 42];
        const columns = centers.map((cx, c) => {
            box(node, cx - cw / 2, top, cw, ch, 'rm-tile', 5);
            text(node, cx, top + ch + (flat ? 16 : tall ? 17 : 20), ['optimizer', 'rec sys', 'AI agents'][c], flat ? 'rm-text rm-small' : 'rm-text rm-note', 'middle');
            const parts = range(4, (i) => el('rect', { x: cx - cw / 2 + 3, width: cw - 6, height: 0, rx: 2, class: `rm-w${i}` }, node));
            return { parts, mark: stroke(node, `M${cx - 9} ${top + ch - 14} l6 7 l12 -14`, 'rm-tick') };
        });
        const fill = ({ parts }, weights, grow) => {
            let from = top + ch - 3;
            parts.forEach((part, i) => {
                const size = (ch - 6) * weights[i] / 100 * grow;
                from -= size;
                set(part, { y: from, height: Math.max(0, size - 2) });
            });
        };
        return {
            node,
            run(s, clock, k) {
                const { optimal, picked, checked } = CASES[k];
                const live = (weights, phase) => { const d = 1.6 * Math.sin(clock * 0.9 + phase); return [weights[0] + d, weights[1] - d, weights[2], weights[3]]; };
                fill(columns[0], live(optimal, 0), ease(seg(s, 9, 10)));
                fill(columns[1], live(picked, 2), ease(seg(s, 9.6, 10.6)));
                const fixed = ease(seg(s, REVISE, REVISE + 1.2));
                fill(columns[2], live(BIASED.map((v, i) => lerp(v, checked[i], fixed)), 4), ease(seg(s, 22.5, 23.4)));
                columns[2].parts[0].setAttribute('class', s > 23.9 && fixed < 0.7 ? 'rm-fill-alt' : 'rm-w0');
                draw(columns[2].mark, seg(s, REVISE + 1.2, REVISE + 1.6));
            }
        };
    };

    // ---- The agents' own research process, one station per step. ----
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

    // Plan: the agents write their own to-do list, and add to it on the way.
    const plan = (g, rect) => {
        const [x, y, w, h] = rect, node = station(g, rect, 'Plan', [[11.8, 13.2], [19.2, 19.8]]);
        const gap = (h - 34) / 4;
        const items = [['read the filings', 12, 16.4], ['check the news', 12.3, 17.8], ['test the idea', 12.6, 22.2], ['why is cash up?', 19.2, 21.6]].map(([label, from, done], i) => {
            const cy = y + 34 + gap * (i + 0.4), row = el('g', {}, node);
            box(row, x + 12, cy - 6, 12, 12, 'rm-news', 3);
            return { row, line: text(row, x + 31, cy + 4, '', i === 3 ? 'rm-text-acc rm-small' : 'rm-text rm-small'), label, from, done, tick: stroke(node, `M${x + 14} ${cy} l3 4 l7 -9`, 'rm-acc rm-thick') };
        });
        return (s, clock) => {
            node.beat(s, clock);
            items.forEach(({ row, line, label, from, done, tick }) => {
                show(row, seg(s, from, from + 0.15));
                line.textContent = label.slice(0, Math.round(label.length * seg(s, from, from + 0.6)));
                draw(tick, seg(s, done, done + 0.3));
            });
        };
    };

    // Search: a library of documents; the lens goes through it and keeps what matters.
    const search = (g, rect) => {
        const [x, y, w, h] = rect, node = station(g, rect, 'Search', [[13.2, 15.2], [19.7, 20.6]]);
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
        const visits = [[at(0.1, 0), 13.3], [at(0.35, 1), 13.6, true], [at(0.2, 2), 13.9], [at(0.6, 2), 14.2], [at(0.8, 0), 14.5, true], [at(0.55, 1), 14.9], [at(0.9, 2), 19.9], [at(0.7, 1), 20.3, true]];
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
            const idle = 3 * Math.sin(clock * 2.1);
            lens.setAttribute('transform', `translate(${lerp(ax, bx, t) + idle} ${lerp(ay, by, t) + 2 * Math.cos(clock * 1.7)})`);
            show(lens, seg(s, 12.9, 13.2));
        };
    };

    // Read: a document is opened and scanned, and the telling sentence is marked.
    const read = (g, rect) => {
        const [x, y, w, h] = rect, node = station(g, rect, 'Read', [[15.2, 18], [20.6, 21.6]]);
        const top = y + 32, ch = h - 42, left = x + 12, pw = w - 24;
        box(node, left + 5, top - 4, pw - 5, ch, 'rm-doc', 5);
        box(node, left, top, pw - 5, ch, 'rm-doc is-open', 5);
        const source = text(node, left + 9, top + 17, '', 'rm-text-acc rm-small');
        const gap = (ch - 26) / 4, hot = [1, 2, 1];
        const lines = range(4, (i) => ln(node, left + 9, top + 30 + gap * i, left + pw * [0.86, 0.8, 0.88, 0.6][i], top + 30 + gap * i, 'rm-doc-text'));
        const mark = el('rect', { x: left + 5, width: 0, height: 19, rx: 3, class: 'rm-mark' }, node);
        const quote = text(node, left + 10, 0, '', 'rm-text rm-small');
        const scan = ln(node, left + 3, 0, left + pw - 8, 0, 'rm-acc rm-thick');
        const pages = [[15.2, '10-K filing', 'cash at a record'], [16.6, 'news article', 'one-off deal'], [20.6, 'earnings call', 'bills delayed']];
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

    // Connect: what was read joins what the market and investor models say.
    const connect = (g, rect) => {
        const [x, y, w, h] = rect, node = station(g, rect, 'Connect', [[13.6, 14.8], [16.2, 18], [21.4, 22]]);
        const pw = 56, spot = ([a, b]) => [x + 12 + pw / 2 + (w - 24 - pw) * a, y + 46 + (h - 62) * b];
        const facts = [['market', [0, 0], 13.8, 1], ['investor', [1, 0], 14.1, 1], ['cash', [0, 1], 16.3], ['deal', [1, 1], 17.7], ['bills', [0.5, 0.5], 21.5]];
        const links = [[0, 1, 14.4], [0, 2, 16.6], [2, 3, 17.9], [1, 3, 18], [4, 2, 21.8], [4, 3, 21.9], [4, 0, 22]]
            .map(([a, b, time]) => ({ time, wire: stroke(node, `M${spot(facts[a][1])} L${spot(facts[b][1])}`, a === 4 ? 'rm-acc rm-thick' : 'rm-acc') }));
        const pills = facts.map(([name, place, time, model]) => {
            const [cx, cy] = spot(place), pill = el('g', {}, node);
            box(pill, cx - pw / 2, cy - 11, pw, 22, model ? 'rm-fact is-model' : 'rm-fact', 11);
            text(pill, cx, cy + 4, name, model ? 'rm-text rm-small' : 'rm-text-inv rm-small', 'middle');
            return { pill, time, cx, cy };
        });
        return (s, clock) => {
            node.beat(s, clock);
            links.forEach(({ wire, time }) => draw(wire, seg(s, time, time + 0.4)));
            pills.forEach(({ pill, time, cx, cy }) => {
                const pop = seg(s, time, time + 0.3), size = pop < 1 ? 0.6 + 0.55 * pop : lerp(1.15, 1, seg(s, time + 0.3, time + 0.5));
                pill.setAttribute('transform', `translate(${cx} ${cy}) scale(${size}) translate(${-cx} ${-cy})`);
                show(pill, pop);
            });
        };
    };

    // Argue: agents take opposite sides; a gap sends them back to search before deciding.
    const argue = (g, rect) => {
        const [x, y, w, h] = rect, node = station(g, rect, 'Argue and decide', [[18, 19.4], [21.9, 23.5], [REVISE - 0.5, REVISE + 1.4]]);
        const flat = h < 120, first = y + (flat ? 40 : 50), gap = flat ? 17 : 24;
        const said = range(2, (i) => {
            const cy = first + i * gap;
            return { tag: text(node, x + 12, cy, i ? 'bear' : 'bull', i ? 'rm-text rm-small' : 'rm-text-acc rm-small'), line: text(node, x + 44, cy, '', 'rm-text rm-small') };
        });
        const lines = [[18.1, 0, 'cash is at a record'], [18.7, 1, 'but where from?'], [21.9, 1, 'bills were delayed'], [22.3, 0, 'I still like stocks']];
        const ph = flat ? 22 : 30, py = y + h - ph - (flat ? 7 : 9);
        const plate = box(node, x + 10, py, w - 20, ph, 'rm-tile', 7);
        const verdict = text(node, x + w / 2, py + ph / 2 + 5, '', 'rm-text rm-small', 'middle');
        return (s, clock, k) => {
            node.beat(s, clock);
            said.forEach(({ tag, line }, side) => {
                let now = null;
                lines.forEach((item) => { if (item[1] === side && s >= item[0]) now = item; });
                show(tag, now ? 1 : 0);
                line.textContent = now ? now[2].slice(0, Math.round(now[2].length * seg(s, now[0], now[0] + 0.5))) : '';
            });
            const revised = s >= REVISE - 0.3, gapFound = s >= 19.2 && s < 21.7, decided = s >= 22.7;
            verdict.textContent = revised ? `revised: ${CASES[k].checked[0]}% stocks` : decided ? `decision: ${BIASED[0]}% stocks` : gapFound ? 'not enough yet' : '';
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
        const models = [['A', 'BBSBBBBB', 'buy'], ['B', 'BSSBBSBS', 'split'], ['C', 'SSBSSSBS', 'sell']].map(([name, runs, lean], i) => {
            const my = top + ch * (i + 0.5) / 3;
            return {
                wire: stroke(node, `M${x + 66} ${top + ch / 2} C${x + 76} ${top + ch / 2} ${x + 72} ${my} ${x + 82} ${my}`, 'rm-acc'),
                tag: [box(node, x + 82, my - 12, 48, 24, 'rm-news', 7), text(node, x + 106, my + 5, `LLM ${name}`, 'rm-text-acc rm-small', 'middle')],
                chips: runs.split('').map((v, j) => el('rect', { x: cx + j * step, y: my - 8, width: step - 2.5, height: 16, rx: 2, class: v === 'B' ? 'rm-fill-acc' : 'rm-fill-alt' }, node)),
                lean: text(node, x + w - 8, my + 5, lean, lean === 'buy' ? 'rm-text-acc rm-small' : lean === 'sell' ? 'rm-text-alt rm-small' : 'rm-text rm-small', 'end')
            };
        });
        return (s) => {
            evidence.forEach((row, i) => show(row, seg(s, 19.3 + i * 0.08, 19.5 + i * 0.08)));
            models.forEach(({ wire, chips, lean }, i) => {
                draw(wire, seg(s, 19.8, 20.2));
                chips.forEach((chip, j) => show(chip, seg(s, 20.2 + j * 0.16 + i * 0.05, 20.35 + j * 0.16 + i * 0.05)));
                show(lean, seg(s, 21.5, 21.8));
            });
        };
    };

    // Bias, from scene 01.1: the summary keeps the numbers and loses their context.
    const summary = (g, rect) => {
        const [x, y, w, h] = rect, node = panel(g, rect, 'A summary drops the context');
        const top = y + 34, ch = h - 68, dw = Math.min(118, (w - 24 - 34) / 2), rightX = x + w - 12 - dw;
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
        const verdicts = [[x + 12 + dw / 2, '\u2192 hold', 'rm-text rm-note'], [rightX + dw / 2, '\u2192 buy', 'rm-text-alt rm-note']].map(([vx, word, cls]) => text(node, vx, y + h - 12, word, cls, 'middle'));
        return (s) => {
            full.forEach(({ a, b }, i) => { show(a, seg(s, 21.8 + i * 0.2, 22 + i * 0.2)); show(b, seg(s, 21.9 + i * 0.2, 22.1 + i * 0.2)); });
            draw(arrow, seg(s, 22.3, 22.7));
            short.forEach(({ a, b, cut }, i) => {
                show(a, seg(s, 22.6 + i * 0.2, 22.8 + i * 0.2));
                show(b, seg(s, 22.7 + i * 0.2, 22.9 + i * 0.2) * lerp(1, 0.55, seg(s, 23.4, 23.7)));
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
        const table = [[0.92, 0.85, 0.35, 0.8], [0.9, 0.25, 0.75, 0.7], [0.91, 0.7, 0.8, 0.3]];
        const cells = table.flatMap((row, r) => {
            text(node, x + 14, top + ch * (r + 0.5) + 4, 'ABC'[r], 'rm-text rm-small');
            return row.map((value, c) => {
                const place = { x: left + c * cw, y: top + r * ch, width: cw - 4, height: ch - 4, rx: 4 };
                return { value, c, r, fill: el('rect', { ...place, class: 'rm-fill-acc' }, node), flag: value < 0.5 ? el('rect', { ...place, class: 'rm-flag' }, node) : null };
            });
        });
        const scan = el('rect', { y: top - 3, width: cw, height: ch * 3 + 2, rx: 5, class: 'rm-scan' }, node);
        return (s) => {
            const sweep = seg(s, 24.9, 26.7) * 4;
            scan.setAttribute('x', left - 2 + cw * Math.min(3, Math.max(0, sweep - 0.5)));
            show(scan, sweep > 0 && sweep < 4 ? 1 : 0);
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
        const bend = ([ax, ay], [bx, by]) => `M${ax} ${ay} C${(ax + bx) / 2} ${ay} ${(ax + bx) / 2} ${by} ${bx} ${by}`;
        const wires = [...find.map((q, i) => [start, q, 0, i === 2]), ...[[0, 0], [1, 0], [1, 1], [2, 1], [3, 2]].map(([a, b]) => [find[a], think[b], 1, a === 2]), ...think.map((q, i) => [q, end, 2, i === 1])]
            .map(([a, b, level, bad]) => ({ level, bad, fine: stroke(node, bend(a, b), 'rm-acc'), broken: bad ? stroke(node, bend(a, b), 'rm-alt') : null }));
        text(node, ...[start[0], start[1] + 6], '\u2726', 'rm-text-acc rm-big', 'middle');
        const bullets = [...find.map((q, i) => [q, i !== 2, 0]), ...think.map((q, i) => [q, i !== 1, 1])].map(([q, good, level], i) => ({
            level, i, disc: dot(node, q[0], q[1], 10, good ? 'rm-news' : 'rm-flag is-solid'), mark: sign(node, q[0], q[1], good)
        }));
        box(node, end[0] - 9, end[1] - 13, 18, 26, 'rm-news', 3);
        range(3, (i) => ln(node, end[0] - 5, end[1] - 6 + i * 6, end[0] + 5, end[1] - 6 + i * 6, 'rm-line'));
        [['evidence', col[1]], ['reasoning', col[2]], ['report', col[3] - 6]].forEach(([word, tx]) => text(node, tx, y + h - 9, word, 'rm-text rm-small', 'middle'));
        return (s) => {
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

    const buildScene = (svg, mode) => {
        const L = LAYOUTS[mode];
        svg.innerHTML = '';
        const layers = ['outer', 'ai', 'core'].map((name, i) => (L[name] ? box(svg, ...L[name], `rm-layer rm-layer-${name}`, [26, 20, 12][i]) : null));
        const outer = el('g', {}, svg), ai = el('g', {}, svg), methods = el('g', {}, svg), models = el('g', {}, svg);

        const inputs = L.toMethods.map((d) => link(methods, d)), results = L.toDecision.map((d) => link(methods, d));
        const learn = L.learn ? link(methods, L.learn) : null;
        if (L.learnLabel) {
            box(methods, L.learnLabel[0] - 108, L.learnLabel[1] - 6, 216, 20, 'rm-plate', 4);
            text(methods, L.learnLabel[0], L.learnLabel[1] + 10, 'decision-focused learning', 'rm-text rm-note', 'middle');
        }
        const parts = {
            market: market(models, L.market), investors: investors(models, L.investors, mode === 'flat'),
            optimize: optimize(methods, L.optimize), recommend: recommend(methods, L.recommend), decision: decision(methods, L.decision, mode)
        };

        text(models, ...L.coreTitle, 'Market, investors and decisions', 'rm-text-acc rm-layer-title');
        text(ai, ...L.aiTitle, '\u2726 AI: LLMs and agents', 'rm-text-acc rm-layer-title');
        const lane = L.lane.map((d) => link(ai, d));
        const again = link(ai, L.again);
        const missing = L.againLabel ? text(ai, ...L.againLabel, 'something is missing: look again', 'rm-text-acc rm-small', 'middle') : null;
        const exchange = L.exchange.map((d) => link(ai, d));
        const verdict = link(ai, L.verdict);
        const agents = [plan(ai, L.plan), search(ai, L.search), read(ai, L.read), connect(ai, L.connect), argue(ai, L.argue)];

        text(outer, ...L.outerTitle, 'Understanding and evaluating AI in finance', 'rm-text rm-layer-title');
        text(outer, ...L.headings[0], 'Understand its bias', 'rm-text rm-big');
        text(outer, ...L.headings[1], 'Evaluate it properly', 'rm-text rm-big');
        const probe = link(outer, L.probe, 'rm-alt', 'rm-fill-alt'), between = link(outer, L.between, 'rm-alt', 'rm-fill-alt'), back = link(outer, L.back);
        const scenes = range(4, () => el('g', {}, outer));
        const tests = [leaning, summary, scores, steps].map((make, i) => make(scenes[i], L.panels[i]));
        // Where two scenes share a place, the second starts late enough for the first to be read.
        const TURNS = [[22.6, 0.9], [27.5, 0.8]];

        const aim = (s) => {
            if (!L.camera) { svg.setAttribute('viewBox', `0 0 ${L.view.join(' ')}`); return; }
            const [vw, vh] = L.view, high = vw * 4 / 3, wide = vh * 0.75;
            const frame = (top) => (top === null ? [(vw - wide) / 2, 0, wide, vh] : [0, top, vw, high]);
            let i = 0;
            L.camera.forEach(([from], j) => { if (s >= from) i = j; });
            const to = frame(L.camera[i][1]), before = i ? frame(L.camera[i - 1][1]) : to, t = ease(seg(s, L.camera[i][0], L.camera[i][0] + 0.9));
            svg.setAttribute('viewBox', to.map((v, j) => lerp(before[j], v, t).toFixed(1)).join(' '));
        };

        return (s, clock, k, phase, alpha) => {
            aim(s);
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
            results.forEach((run) => run(s, clock, 8.9));
            if (learn) learn(s, clock, 10.4);
            agents.forEach((run) => run(s, clock, k));
            exchange.forEach((run, i) => run(s, clock, i < 2 ? 13.2 : 18));
            lane.forEach((run, i) => run(s, clock, [13, 15, 16, 17.8][i]));
            again(s, clock, 19.2);
            if (missing) show(missing, seg(s, 19.2, 19.6));
            verdict(s, clock, 22.4);
            probe(s, clock, 23.6); between(s, clock, 28.8); back(s, clock, 33.4);
            const t = s - LATER;
            tests.forEach((run, i) => {
                const [swap, wait] = TURNS[i >> 1], second = i % 2;
                run(L.turns && second ? t - wait : t);
                if (L.turns) show(scenes[i], second ? seg(t, swap, swap + 0.25) : 1 - seg(t, swap - 0.25, swap));
            });
        };
    };

    const mount = (figure) => {
        if (!figure || figure.dataset.ready) return;
        figure.dataset.ready = 'true';
        const reduced = document.documentElement.hasAttribute('data-reduce-motion')
            || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        figure.innerHTML = `
            <svg role="img" aria-label="Three nested layers. At the core, models of the market and of investors feed portfolio optimization and recommender systems, which make a decision. Around it, LLMs and agents run a research process of their own: they plan, search, read, connect evidence with the models, argue and decide. Around the AI, its bias is understood and it is evaluated beyond accuracy."></svg>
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
            const mode = figure.clientWidth < 600 ? 'tall' : figure.clientWidth < 900 ? 'wide' : 'flat';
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
