// Motion graphics for the Research page: one looping panel per research area,
// one scene per subtheme. Pure SVG, driven by a single requestAnimationFrame loop.
const ResearchMotion = (() => {
    const NS = 'http://www.w3.org/2000/svg';
    const DURATION = 7500;

    const el = (tag, attrs, parent) => {
        const node = document.createElementNS(NS, tag);
        for (const key in attrs) node.setAttribute(key, attrs[key]);
        if (parent) parent.appendChild(node);
        return node;
    };
    const clamp = (x) => Math.max(0, Math.min(1, x));
    const seg = (p, a, b) => clamp((p - a) / (b - a));
    const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const lerp = (a, b, t) => a + (b - a) * t;
    const show = (node, x) => node.setAttribute('opacity', clamp(x).toFixed(3));
    const text = (g, x, y, str, cls = 'rm-text', anchor = 'start') => {
        const node = el('text', { x, y, class: cls, 'text-anchor': anchor }, g);
        node.textContent = str;
        return node;
    };
    // A path that can be drawn progressively with draw(node, 0..1).
    const stroke = (g, d, cls = 'rm-line') => el('path', { d, class: cls, pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1, opacity: 0 }, g);
    const draw = (node, x) => {
        node.setAttribute('stroke-dashoffset', (1 - clamp(x)).toFixed(4));
        node.setAttribute('opacity', x > 0.001 ? 1 : 0);
    };
    const poly = (points) => points.map((pt, i) => `${i ? 'L' : 'M'}${pt[0].toFixed(1)} ${pt[1].toFixed(1)}`).join(' ');
    const rng = (seed) => () => {
        seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    // Random walk scaled into [0, 1].
    const walk = (n, seed, drift = 0) => {
        const r = rng(seed);
        const out = [0];
        for (let i = 1; i < n; i++) out.push(out[i - 1] + (r() - 0.5) + drift);
        const lo = Math.min(...out), hi = Math.max(...out);
        return out.map((v) => (v - lo) / (hi - lo || 1));
    };

    const scenes = {
        llms: [
            {
                caption: 'Given balanced evidence, an LLM\u2019s investment verdict can still lean one way.',
                build(g) {
                    el('rect', { x: 90, y: 50, width: 210, height: 210, rx: 8, class: 'rm-dim' }, g);
                    text(g, 195, 284, 'evidence: 4 bullish \u00b7 4 bearish', 'rm-text rm-small', 'middle');
                    const rows = [];
                    for (let i = 0; i < 8; i++) {
                        const y = 76 + i * 23;
                        const row = el('g', { opacity: 0 }, g);
                        text(row, 108, y + 4, i % 2 ? '\u2212' : '+', 'rm-text');
                        el('line', { x1: 126, y1: y, x2: 190 + ((i * 37) % 80), y2: y, class: 'rm-line' }, row);
                        rows.push(row);
                    }
                    const link1 = stroke(g, 'M310 155 L430 155', 'rm-dim');
                    el('circle', { cx: 480, cy: 155, r: 40, class: 'rm-line' }, g);
                    text(g, 480, 160, 'LLM', 'rm-text rm-strong', 'middle');
                    const link2 = stroke(g, 'M530 155 L640 155', 'rm-dim');
                    const dot = el('circle', { r: 4, class: 'rm-fill', opacity: 0 }, g);
                    el('path', { d: 'M675 205 A85 85 0 0 1 845 205', class: 'rm-line' }, g);
                    for (let i = 0; i <= 6; i++) {
                        const a = Math.PI * (1 - i / 6);
                        el('line', { x1: 760 + 85 * Math.cos(a), y1: 205 - 85 * Math.sin(a), x2: 760 + 75 * Math.cos(a), y2: 205 - 75 * Math.sin(a), class: 'rm-dim' }, g);
                    }
                    text(g, 668, 228, 'SELL', 'rm-text rm-small', 'middle');
                    text(g, 852, 228, 'BUY', 'rm-text rm-small', 'middle');
                    text(g, 760, 92, 'verdict', 'rm-text rm-small', 'middle');
                    const needle = el('line', { x1: 760, y1: 205, x2: 760, y2: 135, class: 'rm-acc rm-thick' }, g);
                    el('circle', { cx: 760, cy: 205, r: 5, class: 'rm-fill-acc' }, g);
                    const verdict = text(g, 760, 258, 'leans BUY', 'rm-text-acc rm-strong', 'middle');
                    return (p) => {
                        rows.forEach((row, i) => show(row, seg(p, 0.03 + i * 0.03, 0.08 + i * 0.03)));
                        draw(link1, seg(p, 0.28, 0.36));
                        draw(link2, seg(p, 0.4, 0.48));
                        const travel = seg(p, 0.3, 0.5);
                        dot.setAttribute('cx', lerp(310, 640, travel));
                        dot.setAttribute('cy', 155);
                        show(dot, travel > 0 && travel < 1 ? 1 : 0);
                        const settle = ease(seg(p, 0.5, 0.8));
                        const angle = (38 * settle + 5 * Math.sin(p * 40) * (1 - settle) * seg(p, 0.45, 0.5)) * Math.PI / 180;
                        needle.setAttribute('x2', 760 + 70 * Math.sin(angle));
                        needle.setAttribute('y2', 205 - 70 * Math.cos(angle));
                        show(verdict, seg(p, 0.78, 0.86));
                    };
                }
            },
            {
                caption: 'Evaluation beyond accuracy: benchmarks for bias, retrieval, agentic research, and grounding.',
                build(g) {
                    const cols = ['Accuracy', 'Bias', 'Retrieval', 'Agentic', 'Grounding', 'Compliance'];
                    const r = rng(11);
                    const cells = [];
                    cols.forEach((label, c) => text(g, 276 + c * 98, 56, label, 'rm-text rm-small', 'middle'));
                    for (let row = 0; row < 5; row++) {
                        text(g, 216, 92 + row * 40, `Model ${'ABCDE'[row]}`, 'rm-text rm-small', 'end');
                        for (let c = 0; c < 6; c++) {
                            const value = c === 0 ? 0.75 + r() * 0.2 : 0.12 + r() * 0.75;
                            const rect = el('rect', { x: 230 + c * 98, y: 70 + row * 40, width: 92, height: 34, rx: 4, class: 'rm-fill', opacity: 0 }, g);
                            const mark = el('rect', { x: 230 + c * 98, y: 70 + row * 40, width: 92, height: 34, rx: 4, class: 'rm-acc', opacity: 0 }, g);
                            cells.push({ rect, mark, value, order: c * 5 + row });
                        }
                    }
                    const note = text(g, 524, 296, 'high accuracy, weak elsewhere', 'rm-text-acc rm-small', 'middle');
                    return (p) => {
                        cells.forEach((cell) => {
                            const t = 0.05 + cell.order * 0.018;
                            show(cell.rect, seg(p, t, t + 0.06) * (0.1 + cell.value * 0.8));
                            show(cell.mark, cell.value < 0.38 ? seg(p, 0.68, 0.78) : 0);
                        });
                        show(note, seg(p, 0.76, 0.84));
                    };
                }
            },
            {
                caption: 'From text to alpha: signals read from disclosures and reports become positions.',
                build(g) {
                    el('rect', { x: 80, y: 46, width: 250, height: 226, rx: 8, class: 'rm-dim' }, g);
                    text(g, 205, 296, 'filings \u00b7 analyst reports', 'rm-text rm-small', 'middle');
                    const r = rng(5);
                    const picks = [];
                    for (let row = 0; row < 9; row++) {
                        let x = 98, index = 0;
                        const y = 68 + row * 23;
                        while (x < 280) {
                            const w = Math.min(22 + r() * 44, 312 - x);
                            const word = el('line', { x1: x, y1: y, x2: x + w, y2: y, class: 'rm-line rm-word' }, g);
                            if (row % 2 === 1 && index === 1) picks.push({ word, x: x + w / 2, y });
                            x += w + 9;
                            index++;
                        }
                    }
                    const series = walk(60, 9, 0.12);
                    const point = (i) => [440 + i * (440 / 59), 250 - series[i] * 170];
                    el('line', { x1: 440, y1: 262, x2: 880, y2: 262, class: 'rm-dim' }, g);
                    el('line', { x1: 440, y1: 60, x2: 440, y2: 262, class: 'rm-dim' }, g);
                    const price = stroke(g, poly(series.map((_, i) => point(i))));
                    const at = [0.14, 0.38, 0.6, 0.82];
                    const signals = picks.slice(0, 4).map((pick, i) => {
                        const target = point(Math.round(at[i] * 59));
                        return {
                            pick, target,
                            dot: el('circle', { r: 4, class: 'rm-fill-acc', opacity: 0 }, g),
                            marker: el('path', { d: `M${target[0]} ${target[1] + 10} l7 12 h-14 z`, class: 'rm-fill-acc', opacity: 0 }, g),
                            time: 0.15 + 0.7 * at[i]
                        };
                    });
                    text(g, 880, 52, 'portfolio value', 'rm-text rm-small', 'end');
                    return (p) => {
                        draw(price, seg(p, 0.15, 0.85));
                        signals.forEach((signal) => {
                            const lit = seg(p, signal.time - 0.14, signal.time - 0.1);
                            signal.pick.word.setAttribute('class', lit > 0.5 ? 'rm-acc rm-word' : 'rm-line rm-word');
                            const travel = ease(seg(p, signal.time - 0.1, signal.time));
                            signal.dot.setAttribute('cx', lerp(signal.pick.x, signal.target[0], travel));
                            signal.dot.setAttribute('cy', lerp(signal.pick.y, signal.target[1] + 16, travel) - 40 * Math.sin(Math.PI * travel));
                            show(signal.dot, travel > 0 && travel < 1 ? 1 : 0);
                            show(signal.marker, seg(p, signal.time, signal.time + 0.02));
                        });
                    };
                }
            }
        ],
        decisions: [
            {
                caption: 'Decision-focused learning: only some prediction errors change the optimal portfolio.',
                build(g) {
                    const d = [0.857, -0.514], n = [0.514, 0.857], m = [500, 140];
                    const at = (par, perp) => [m[0] + par * d[0] + perp * n[0], m[1] + par * d[1] + perp * n[1]];
                    const a = at(-210, 0), b = at(210, 0), c0 = at(0, 60);
                    const line = stroke(g, `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`);
                    text(g, a[0] - 12, a[1] - 4, 'feasible portfolios', 'rm-text rm-small', 'end');
                    const rings = el('g', { opacity: 0 }, g);
                    const outer = el('circle', { class: 'rm-dim' }, rings);
                    const inner = el('circle', { class: 'rm-dim' }, rings);
                    el('circle', { cx: c0[0], cy: c0[1], r: 5, class: 'rm-line' }, rings);
                    text(rings, c0[0] - 12, c0[1] + 5, 'true returns', 'rm-text rm-small', 'end');
                    const error = el('line', { x1: c0[0], y1: c0[1], class: 'rm-line rm-thick' }, rings);
                    const guess = el('circle', { r: 5, class: 'rm-fill' }, rings);
                    const regret = el('line', { x1: m[0], y1: m[1], class: 'rm-acc rm-heavy' }, rings);
                    el('circle', { cx: m[0], cy: m[1], r: 5, class: 'rm-line' }, rings);
                    const best = el('circle', { r: 6, class: 'rm-fill' }, rings);
                    const bestLabel = text(rings, 0, 0, 'chosen portfolio', 'rm-text rm-small', 'end');
                    const noteA = text(g, 716, 120, 'error A: same decision', 'rm-text');
                    const noteB = text(g, 716, 148, 'error B: decision shifts', 'rm-text-acc');
                    return (p) => {
                        draw(line, seg(p, 0.02, 0.14));
                        show(rings, seg(p, 0.1, 0.2));
                        const perp = 35 * (ease(seg(p, 0.26, 0.42)) - ease(seg(p, 0.5, 0.58)));
                        const par = 110 * ease(seg(p, 0.62, 0.82));
                        const c = at(par, 60 + perp), opt = at(par, 0);
                        const radius = 60 + perp;
                        outer.setAttribute('cx', c[0]); outer.setAttribute('cy', c[1]); outer.setAttribute('r', radius);
                        inner.setAttribute('cx', c[0]); inner.setAttribute('cy', c[1]); inner.setAttribute('r', radius * 0.55);
                        guess.setAttribute('cx', c[0]); guess.setAttribute('cy', c[1]);
                        error.setAttribute('x2', c[0]); error.setAttribute('y2', c[1]);
                        error.setAttribute('class', par > 1 ? 'rm-acc rm-thick' : 'rm-line rm-thick');
                        best.setAttribute('cx', opt[0]); best.setAttribute('cy', opt[1]);
                        best.setAttribute('class', par > 1 ? 'rm-fill-acc' : 'rm-fill');
                        regret.setAttribute('x2', opt[0]); regret.setAttribute('y2', opt[1]);
                        bestLabel.setAttribute('x', opt[0] - 14); bestLabel.setAttribute('y', opt[1] - 10);
                        show(noteA, seg(p, 0.36, 0.44) * (p > 0.6 ? 0.45 : 1));
                        show(noteB, seg(p, 0.74, 0.82));
                    };
                }
            },
            {
                caption: 'Portfolio optimization over many stages and uncertain futures.',
                build(g) {
                    const xs = [130, 300, 470, 640, 810];
                    const nodeY = (level, i) => 150 + (i - (Math.pow(2, level) - 1) / 2) * (230 / Math.pow(2, level)) * (level ? 1 : 0);
                    const edges = [], nodes = [];
                    for (let level = 0; level < 5; level++) {
                        text(g, xs[level], 304, level === 0 ? 'today' : `t = ${level}`, 'rm-text rm-small', 'middle');
                        for (let i = 0; i < Math.pow(2, level); i++) {
                            const y = nodeY(level, i);
                            if (level < 4) {
                                for (const child of [2 * i, 2 * i + 1]) {
                                    const cy = nodeY(level + 1, child);
                                    edges.push({ level, path: stroke(g, `M${xs[level]} ${y} C${xs[level] + 80} ${y} ${xs[level + 1] - 80} ${cy} ${xs[level + 1]} ${cy}`, 'rm-dim') });
                                }
                            }
                            nodes.push({ level, node: el('circle', { cx: xs[level], cy: y, r: level === 4 ? 3 : 4.5, class: 'rm-fill', opacity: 0 }, g) });
                        }
                    }
                    const route = [0, 1, 2, 5, 11];
                    let d = `M${xs[0]} ${nodeY(0, 0)}`;
                    for (let level = 0; level < 4; level++) {
                        const y = nodeY(level, route[level]), cy = nodeY(level + 1, route[level + 1]);
                        d += ` C${xs[level] + 80} ${y} ${xs[level + 1] - 80} ${cy} ${xs[level + 1]} ${cy}`;
                    }
                    const best = stroke(g, d, 'rm-acc rm-thick');
                    const stops = route.map((index, level) => el('circle', { cx: xs[level], cy: nodeY(level, index), r: 6, class: 'rm-fill-acc', opacity: 0 }, g));
                    const note = text(g, 850, nodeY(4, 11) + 4, 'policy', 'rm-text-acc rm-small');
                    return (p) => {
                        edges.forEach((edge) => draw(edge.path, seg(p, 0.05 + edge.level * 0.12, 0.17 + edge.level * 0.12)));
                        nodes.forEach((item) => show(item.node, seg(p, 0.03 + item.level * 0.12, 0.08 + item.level * 0.12) * 0.8));
                        const run = seg(p, 0.6, 0.85);
                        draw(best, run);
                        stops.forEach((stop, level) => show(stop, seg(run, level / 4 - 0.02, level / 4 + 0.02) || (level === 0 && run > 0 ? 1 : 0)));
                        show(note, seg(p, 0.85, 0.9));
                    };
                }
            }
        ],
        assets: [
            {
                caption: 'Stocks seen through prices and the text that explains them.',
                build(g) {
                    const series = walk(90, 21, 0.03);
                    const point = (i) => [70 + i * (820 / 89), 275 - series[i] * 120];
                    const price = stroke(g, poly(series.map((_, i) => point(i))));
                    const cards = [10, 32, 55, 78].map((index, k) => {
                        const target = point(index);
                        const x = Math.max(70, Math.min(760, target[0] - 65));
                        const card = el('g', { opacity: 0 }, g);
                        el('rect', { x, y: 34, width: 130, height: 54, rx: 6, class: 'rm-dim' }, card);
                        el('line', { x1: x + 12, y1: 50, x2: x + 92, y2: 50, class: k % 2 ? 'rm-line' : 'rm-acc' }, card);
                        el('line', { x1: x + 12, y1: 62, x2: x + 116, y2: 62, class: 'rm-line rm-word' }, card);
                        el('line', { x1: x + 12, y1: 74, x2: x + 70, y2: 74, class: 'rm-line rm-word' }, card);
                        el('line', { x1: x + 65, y1: 88, x2: target[0], y2: target[1] - 8, class: 'rm-dim rm-dash' }, card);
                        el('circle', { cx: target[0], cy: target[1], r: 7, class: 'rm-acc' }, card);
                        return { card, time: 0.05 + 0.7 * (index / 89) };
                    });
                    text(g, 890, 300, 'price', 'rm-text rm-small', 'end');
                    text(g, 70, 24, 'news \u00b7 filings \u00b7 reports', 'rm-text rm-small');
                    return (p) => {
                        draw(price, seg(p, 0.05, 0.75));
                        cards.forEach((item) => show(item.card, seg(p, item.time, item.time + 0.06)));
                    };
                }
            },
            {
                caption: 'Forecasts that carry uncertainty, with wider room for downside risk.',
                build(g) {
                    const past = walk(50, 33, 0.02);
                    const pastPoint = (i) => [70 + i * (410 / 49), 230 - past[i] * 120];
                    const origin = pastPoint(49);
                    const history = stroke(g, poly(past.map((_, i) => pastPoint(i))));
                    el('line', { x1: origin[0], y1: 40, x2: origin[0], y2: 280, class: 'rm-dim rm-dash' }, g);
                    text(g, origin[0], 300, 'now', 'rm-text rm-small', 'middle');
                    text(g, 70, 300, 'history', 'rm-text rm-small');
                    const band = el('path', { class: 'rm-band' }, g);
                    const median = stroke(g, `M${origin[0]} ${origin[1]} L890 ${origin[1] - 30}`, 'rm-line rm-dash-anim');
                    const future = walk(40, 14, 0);
                    const realizedPoints = future.map((v, i) => {
                        const t = i / 39;
                        const spread = Math.sqrt(t) * 62;
                        const deviation = Math.max(-spread * 0.6, Math.min(spread * 1.2, (v - future[0]) * 55 * Math.sqrt(t + 0.02)));
                        return [origin[0] + t * 410, origin[1] - 30 * t + deviation];
                    });
                    const realized = stroke(g, poly(realizedPoints), 'rm-acc rm-thick');
                    const label = text(g, 890, origin[1] - 30 + 62 * 1.45 + 20, 'forecast interval', 'rm-text rm-small', 'end');
                    const tag = text(g, 898, realizedPoints[39][1] + 4, 'realized', 'rm-text-acc rm-small');
                    return (p) => {
                        draw(history, seg(p, 0.04, 0.36));
                        const grow = ease(seg(p, 0.4, 0.62));
                        const top = [], bottom = [];
                        for (let i = 0; i <= 20; i++) {
                            const t = (i / 20) * grow;
                            const x = origin[0] + t * 410, mid = origin[1] - 30 * t, spread = Math.sqrt(t) * 62;
                            top.push([x, mid - spread * 0.8]);
                            bottom.unshift([x, mid + spread * 1.45]);
                        }
                        band.setAttribute('d', `${poly(top.concat(bottom))} Z`);
                        show(band, grow > 0 ? 1 : 0);
                        median.setAttribute('stroke-dasharray', '0.02 0.02');
                        median.setAttribute('stroke-dashoffset', 0);
                        show(median, grow);
                        show(label, seg(p, 0.55, 0.62));
                        draw(realized, seg(p, 0.66, 0.9));
                        show(tag, seg(p, 0.86, 0.92));
                    };
                }
            },
            {
                caption: 'Synthetic sequential tables and calibrated predictions on graphs.',
                build(g) {
                    const r = rng(4);
                    const rows = [];
                    for (let row = 0; row < 7; row++) {
                        const group = el('g', { opacity: 0 }, g);
                        for (let c = 0; c < 5; c++) {
                            el('rect', {
                                x: 130 + c * 62, y: 44 + row * 32, width: 56, height: 26, rx: 3,
                                class: row === 0 ? 'rm-fill' : row < 4 ? 'rm-fill' : 'rm-acc',
                                opacity: row === 0 ? 0.75 : row < 4 ? 0.12 + r() * 0.4 : 1
                            }, group);
                        }
                        rows.push(group);
                    }
                    text(g, 118, 126, 'real', 'rm-text rm-small', 'end');
                    const synthetic = text(g, 118, 222, 'synthetic', 'rm-text-acc rm-small', 'end');
                    const spots = [[600, 80], [690, 50], [790, 90], [860, 160], [770, 200], [680, 150], [590, 190], [660, 250], [820, 250]];
                    const pairs = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [5, 1], [5, 6], [6, 7], [7, 4], [4, 8], [3, 8], [2, 5]];
                    const links = pairs.map(([a, b]) => stroke(g, `M${spots[a][0]} ${spots[a][1]} L${spots[b][0]} ${spots[b][1]}`, 'rm-dim'));
                    const confidence = [0.55, 0.8, 0.4, 0.7, 0.9, 0.6, 0.35, 0.75, 0.5];
                    const circumference = 2 * Math.PI * 15;
                    const nodes = spots.map(([x, y]) => ({
                        dot: el('circle', { cx: x, cy: y, r: 7, class: 'rm-fill', opacity: 0 }, g),
                        ring: el('circle', { cx: x, cy: y, r: 15, class: 'rm-acc rm-thick', transform: `rotate(-90 ${x} ${y})`, opacity: 0 }, g)
                    }));
                    const note = text(g, 730, 296, 'confidence, calibrated', 'rm-text-acc rm-small', 'middle');
                    return (p) => {
                        rows.forEach((group, row) => {
                            const t = row < 4 ? 0.04 + row * 0.05 : 0.3 + (row - 4) * 0.07;
                            const enter = ease(seg(p, t, t + 0.1));
                            show(group, enter);
                            group.setAttribute('transform', `translate(${row < 4 ? 0 : (1 - enter) * -40} 0)`);
                        });
                        show(synthetic, seg(p, 0.3, 0.4));
                        links.forEach((link, i) => draw(link, seg(p, 0.1 + i * 0.025, 0.22 + i * 0.025)));
                        const settle = ease(seg(p, 0.62, 0.86));
                        nodes.forEach((node, i) => {
                            show(node.dot, seg(p, 0.08 + i * 0.03, 0.14 + i * 0.03));
                            const level = lerp(0.96, confidence[i], settle) * seg(p, 0.5, 0.6);
                            node.ring.setAttribute('stroke-dasharray', `${(circumference * level).toFixed(1)} ${circumference}`);
                            show(node.ring, seg(p, 0.5, 0.56));
                        });
                        show(note, seg(p, 0.84, 0.9));
                    };
                }
            }
        ],
        investors: [
            {
                caption: 'Households are not an average: distinct financial profiles emerge from the data.',
                build(g) {
                    const r = rng(17);
                    const centers = [[260, 120], [500, 215], [730, 110]];
                    const classes = ['rm-fill', 'rm-fill-acc', 'rm-fill-alt'];
                    const gauss = () => (r() + r() + r() - 1.5) / 1.5;
                    const dots = [];
                    for (let i = 0; i < 60; i++) {
                        const k = i % 3;
                        dots.push({
                            k,
                            from: [480 + gauss() * 150, 160 + gauss() * 75],
                            to: [centers[k][0] + gauss() * 62, centers[k][1] + gauss() * 42],
                            node: el('circle', { r: 4.5, class: 'rm-fill', opacity: 0 }, g)
                        });
                    }
                    const mean = el('g', {}, g);
                    el('path', { d: 'M470 160 h20 M480 150 v20', class: 'rm-line rm-thick' }, mean);
                    text(mean, 480, 142, 'average household', 'rm-text rm-small', 'middle');
                    const hulls = centers.map(([x, y], k) => {
                        const hull = el('g', { opacity: 0 }, g);
                        el('ellipse', { cx: x, cy: y, rx: 96, ry: 66, class: 'rm-dim rm-dash' }, hull);
                        text(hull, x, y + 86, `profile ${'ABC'[k]}`, k === 1 ? 'rm-text-acc rm-small' : 'rm-text rm-small', 'middle');
                        return hull;
                    });
                    return (p) => {
                        const split = ease(seg(p, 0.36, 0.7));
                        dots.forEach((dot, i) => {
                            show(dot.node, seg(p, 0.03 + (i % 20) * 0.01, 0.1 + (i % 20) * 0.01) * 0.9);
                            dot.node.setAttribute('cx', lerp(dot.from[0], dot.to[0], split));
                            dot.node.setAttribute('cy', lerp(dot.from[1], dot.to[1], split));
                            dot.node.setAttribute('class', split > 0.5 ? classes[dot.k] : 'rm-fill');
                        });
                        show(mean, seg(p, 0.12, 0.2) * (1 - seg(p, 0.4, 0.55)));
                        hulls.forEach((hull, k) => show(hull, seg(p, 0.7 + k * 0.04, 0.78 + k * 0.04)));
                    };
                }
            },
            {
                caption: 'Personalization: each investor\u2019s goals and preferences shape a diversified portfolio.',
                build(g) {
                    const sliders = ['risk tolerance', 'horizon', 'liquidity need'].map((label, i) => {
                        const y = 100 + i * 62;
                        text(g, 90, y - 14, label, 'rm-text rm-small');
                        el('line', { x1: 90, y1: y, x2: 330, y2: y, class: 'rm-dim rm-thick' }, g);
                        return { fill: el('line', { x1: 90, y1: y, x2: 90, y2: y, class: 'rm-line rm-thick' }, g), knob: el('circle', { cy: y, r: 8, class: 'rm-fill' }, g) };
                    });
                    const who = text(g, 90, 52, 'Investor A', 'rm-text rm-strong');
                    const link = stroke(g, 'M350 160 L430 160', 'rm-dim');
                    el('circle', { cx: 480, cy: 160, r: 44, class: 'rm-line' }, g);
                    text(g, 480, 156, 'optimize', 'rm-text rm-small', 'middle');
                    text(g, 480, 172, '& recommend', 'rm-text rm-small', 'middle');
                    const link2 = stroke(g, 'M530 160 L600 160', 'rm-dim');
                    const names = ['Equity', 'Bonds', 'Real assets', 'Cash'];
                    el('line', { x1: 620, y1: 250, x2: 890, y2: 250, class: 'rm-dim' }, g);
                    const bars = names.map((name, i) => {
                        text(g, 654 + i * 68, 270, name, 'rm-text rm-small', 'middle');
                        return el('rect', { x: 632 + i * 68, width: 44, rx: 3, class: i === 0 ? 'rm-fill-acc' : 'rm-fill' }, g);
                    });
                    const profiles = [[0.82, 0.75, 0.2], [0.25, 0.35, 0.8]];
                    const weights = (s) => {
                        const raw = [0.15 + s[0] * 0.9, 0.9 - s[0] * 0.6, 0.1 + s[1] * 0.5, 0.05 + s[2] * 0.5];
                        const sum = raw.reduce((a, b) => a + b, 0);
                        return raw.map((v) => v / sum);
                    };
                    return (p) => {
                        const intro = ease(seg(p, 0.06, 0.3));
                        const swap = ease(seg(p, 0.52, 0.76));
                        const state = profiles[0].map((v, i) => lerp(lerp(0.5, v, intro), profiles[1][i], swap));
                        sliders.forEach((slider, i) => {
                            const x = 90 + 240 * state[i];
                            slider.knob.setAttribute('cx', x);
                            slider.fill.setAttribute('x2', x);
                        });
                        who.textContent = swap > 0.5 ? 'Investor B' : 'Investor A';
                        draw(link, seg(p, 0.1, 0.2));
                        draw(link2, seg(p, 0.16, 0.26));
                        const grow = seg(p, 0.2, 0.34);
                        weights(state).forEach((w, i) => {
                            const h = w * 330 * grow;
                            bars[i].setAttribute('y', 250 - h);
                            bars[i].setAttribute('height', h);
                        });
                    };
                }
            }
        ]
    };

    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let panels = [];
    let frame = null;
    let last = 0;
    let observer = null;

    const setScene = (panel, index) => {
        panel.index = (index + panel.scenes.length) % panel.scenes.length;
        panel.elapsed = reduced ? DURATION * 0.92 : 0;
        panel.layer.innerHTML = '';
        const group = el('g', {}, panel.layer);
        panel.group = group;
        panel.update = panel.scenes[panel.index].build(group);
        panel.caption.textContent = panel.scenes[panel.index].caption;
        panel.dots.forEach((dot, i) => dot.setAttribute('aria-current', i === panel.index ? 'true' : 'false'));
        render(panel);
    };

    const render = (panel) => {
        const p = clamp(panel.elapsed / DURATION);
        panel.update(p);
        show(panel.group, Math.min(seg(p, 0, 0.04), 1 - seg(p, 0.96, 1)) || (reduced ? 1 : 0));
    };

    const tick = (now) => {
        const dt = Math.min(now - last, 100);
        last = now;
        panels = panels.filter((panel) => panel.figure.isConnected);
        if (!panels.length) { frame = null; return; }
        panels.forEach((panel) => {
            if (panel.paused || !panel.visible) return;
            panel.elapsed += dt;
            if (panel.elapsed >= DURATION) setScene(panel, panel.index + 1);
            else render(panel);
        });
        frame = requestAnimationFrame(tick);
    };

    const mount = (figure) => {
        const list = scenes[figure.dataset.theme];
        if (!list) return;
        figure.innerHTML = `
            <svg viewBox="0 0 960 320" role="img" aria-label="Animated illustration of this research area"><g class="research-motion-layer"></g></svg>
            <figcaption>
                <span class="research-motion-caption"></span>
                <span class="research-motion-controls">
                    ${list.map((_, i) => `<button type="button" class="research-motion-dot" aria-label="Show scene ${i + 1}"></button>`).join('')}
                    <button type="button" class="research-motion-toggle" aria-label="Pause animation">&#10074;&#10074;</button>
                </span>
            </figcaption>`;
        const panel = {
            figure, scenes: list, index: 0, elapsed: 0, paused: reduced, visible: false,
            layer: figure.querySelector('.research-motion-layer'),
            caption: figure.querySelector('.research-motion-caption'),
            dots: [...figure.querySelectorAll('.research-motion-dot')]
        };
        const toggle = figure.querySelector('.research-motion-toggle');
        const syncToggle = () => {
            toggle.innerHTML = panel.paused ? '&#9654;' : '&#10074;&#10074;';
            toggle.setAttribute('aria-label', panel.paused ? 'Play animation' : 'Pause animation');
        };
        toggle.addEventListener('click', () => {
            panel.paused = !panel.paused;
            if (!panel.paused && panel.elapsed >= DURATION * 0.92) panel.elapsed = 0;
            syncToggle();
        });
        panel.dots.forEach((dot, i) => dot.addEventListener('click', () => setScene(panel, i)));
        syncToggle();
        setScene(panel, 0);
        figure._researchMotion = panel;
        panels.push(panel);
        if (observer) observer.observe(figure);
        else panel.visible = true;
    };

    return {
        mountAll(root) {
            if (!observer && 'IntersectionObserver' in window) {
                observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
                    if (entry.target._researchMotion) entry.target._researchMotion.visible = entry.isIntersecting;
                }), { rootMargin: '80px' });
            }
            root.querySelectorAll('.research-motion').forEach(mount);
            if (!frame && panels.length) { last = performance.now(); frame = requestAnimationFrame(tick); }
        }
    };
})();
