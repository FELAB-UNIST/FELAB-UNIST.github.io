// Motion graphics for the Research page: one card per subtheme, shown side by side
// within each research area. Each card loops through two scenes. Pure SVG (480x300),
// driven by a single requestAnimationFrame loop.
const ResearchMotion = (() => {
    const NS = 'http://www.w3.org/2000/svg';
    const DURATION = 8000;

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
    const set = (node, attrs) => { for (const key in attrs) node.setAttribute(key, attrs[key]); };
    const text = (g, x, y, str, cls = 'rm-text', anchor = 'start') => {
        const node = el('text', { x, y, class: cls, 'text-anchor': anchor }, g);
        node.textContent = str;
        return node;
    };
    const ln = (g, x1, y1, x2, y2, cls = 'rm-line') => el('line', { x1, y1, x2, y2, class: cls }, g);
    const box = (g, x, y, w, h, cls = 'rm-dim', rx = 6) => el('rect', { x, y, width: w, height: h, rx, class: cls }, g);
    const dot = (g, x, y, r, cls = 'rm-fill') => el('circle', { cx: x, cy: y, r, class: cls }, g);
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
    const cubic = (a, b, c, d, t) => {
        const u = 1 - t;
        return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]);
    };

    // An LLM node: accent box with a spark and three "thinking" dots.
    const llm = (g, cx, cy, w = 64, h = 44, label = '\u2726 LLM') => {
        box(g, cx - w / 2, cy - h / 2, w, h, 'rm-acc rm-thick', 10);
        text(g, cx, cy - 1, label, 'rm-text-acc rm-strong', 'middle');
        const dots = [-8, 0, 8].map((dx) => dot(g, cx + dx, cy + 12, 1.8, 'rm-fill-acc'));
        return { think: (p, on) => dots.forEach((d, i) => show(d, on ? 0.25 + 0.75 * Math.max(0, Math.sin(2 * Math.PI * (p * 14 - i * 0.18))) : 0.25)) };
    };
    // Text that streams out token by token, with a cursor while it is being written.
    const typed = (node, str, x) => {
        const n = Math.round(str.length * clamp(x));
        node.textContent = str.slice(0, n) + (x > 0 && x < 1 ? '\u258c' : '');
    };

    const scenes = {
        llms: [
            // 01.1 Understanding LLM behavior
            [
                {
                    caption: 'Given the same balanced evidence and the same question, different LLMs lean different ways: each model brings its own preference.',
                    build(g) {
                        box(g, 20, 34, 140, 150);
                        text(g, 32, 54, 'same prompt', 'rm-text rm-tiny').setAttribute('opacity', 0.85);
                        const r = rng(4);
                        const evidence = [0, 1, 2, 3, 4, 5].map((i) => {
                            const y = 72 + i * 15, row = el('g', { opacity: 0 }, g);
                            text(row, 32, y + 4, i % 2 ? '\u2212' : '+', i % 2 ? 'rm-text rm-strong' : 'rm-text-acc rm-strong');
                            ln(row, 48, y, 96 + r() * 50, y, 'rm-line rm-word');
                            return row;
                        });
                        const ask = text(g, 32, 174, '', 'rm-text rm-tiny rm-mono');
                        text(g, 90, 204, '3 for \u00b7 3 against', 'rm-text rm-tiny', 'middle');
                        const models = [['A', 'BBSBBBBSBB', 54], ['B', 'BSSBBSBSSB', 109], ['C', 'SSBSSSBSSB', 164]].map(([name, runs, y]) => {
                            const wire = stroke(g, `M160 109 C170 109 168 ${y} 178 ${y}`, 'rm-dim');
                            const node = llm(g, 214, y, 72, 38, `\u2726 LLM ${name}`);
                            const chips = runs.split('').map((v, i) => {
                                const chip = box(g, 262 + i * 13, y - 7, 10, 14, v === 'B' ? 'rm-fill-acc' : 'rm-fill-alt', 2);
                                chip.setAttribute('opacity', 0);
                                return chip;
                            });
                            const buys = runs.split('B').length - 1;
                            const tag = text(g, 402, y + 4, buys === 5 ? 'split 50/50' : buys > 5 ? `BUY ${buys * 10}%` : `SELL ${100 - buys * 10}%`, buys > 5 ? 'rm-text-acc rm-tiny rm-bold' : 'rm-text rm-tiny rm-bold');
                            tag.setAttribute('opacity', 0);
                            return { wire, node, chips, tag };
                        });
                        box(g, 262, 196, 10, 10, 'rm-fill-acc', 2); text(g, 277, 205, 'buy', 'rm-text rm-tiny');
                        box(g, 318, 196, 10, 10, 'rm-fill-alt', 2); text(g, 333, 205, 'sell', 'rm-text rm-tiny');
                        text(g, 388, 205, '10 runs each', 'rm-text rm-tiny').setAttribute('opacity', 0.85);
                        const note = text(g, 240, 248, 'one set of evidence   \u2192   three different leanings', 'rm-text-acc rm-strong', 'middle');
                        const note2 = text(g, 240, 272, 'the tilt comes from the model, not from the facts', 'rm-text rm-tiny', 'middle');
                        return (p) => {
                            evidence.forEach((row, i) => show(row, seg(p, 0.02 + i * 0.015, 0.06 + i * 0.015)));
                            typed(ask, 'Buy or sell?', seg(p, 0.1, 0.17));
                            models.forEach((model, m) => {
                                draw(model.wire, seg(p, 0.16, 0.22));
                                const at = seg(p, 0.22 + m * 0.03, 0.66 + m * 0.03) * 10;
                                model.node.think(p, at > 0 && at < 10);
                                model.chips.forEach((chip, i) => show(chip, i < Math.floor(at + 1e-6) ? 1 : 0));
                                show(model.tag, seg(p, 0.7 + m * 0.03, 0.74 + m * 0.03));
                            });
                            show(note, seg(p, 0.82, 0.87));
                            show(note2, seg(p, 0.88, 0.93));
                        };
                    }
                },
                {
                    caption: 'An LLM summary can get every fact right and still mislead: it lifts the numbers out of the report and leaves behind the context that gave them meaning.',
                    build(g) {
                        const facts = ['Revenue +12%', 'Margins expand', 'Record cash flow'];
                        const context = ['one-off contract', 'after asset sale', 'payments delayed'];
                        const rowY = (i) => 76 + i * 44;
                        box(g, 20, 28, 150, 180);
                        text(g, 32, 48, 'annual report', 'rm-text rm-tiny').setAttribute('opacity', 0.85);
                        facts.forEach((fact, i) => {
                            text(g, 32, rowY(i), fact, 'rm-text rm-tiny');
                            text(g, 32, rowY(i) + 16, `\u21b3 ${context[i]}`, 'rm-text-acc rm-tiny');
                        });
                        const scan = box(g, 24, 0, 142, 36, 'rm-acc', 4);
                        ln(g, 170, 118, 208, 118, 'rm-dim');
                        ln(g, 272, 118, 310, 118, 'rm-dim');
                        const model = llm(g, 240, 118);
                        box(g, 310, 28, 150, 180);
                        text(g, 322, 48, '\u2726 summary', 'rm-text-acc rm-tiny');
                        const outs = facts.map((_, i) => text(g, 322, rowY(i), '', 'rm-text rm-tiny rm-mono'));
                        const checks = facts.map((_, i) => text(g, 448, rowY(i), '\u2713', 'rm-text rm-tiny', 'end'));
                        // The context line that should sit under each fact: shown as missing.
                        const ghosts = context.map((name, i) => {
                            const node = el('g', { opacity: 0 }, g), y = rowY(i) + 16;
                            text(node, 322, y, `\u21b3 ${name}`, 'rm-text rm-tiny').setAttribute('opacity', 0.6);
                            ln(node, 320, y - 4, 322 + 7 * (name.length + 2), y - 4, 'rm-acc');
                            return node;
                        });
                        const left = el('g', { opacity: 0 }, g), right = el('g', { opacity: 0 }, g);
                        text(left, 95, 232, 'reads the report', 'rm-text rm-tiny', 'middle');
                        text(left, 95, 254, 'HOLD', 'rm-text rm-strong', 'middle');
                        text(right, 385, 232, 'reads the summary', 'rm-text rm-tiny', 'middle');
                        text(right, 385, 254, 'BUY', 'rm-text-acc rm-strong', 'middle');
                        const note = text(g, 240, 284, 'facts kept 3 of 3  \u00b7  context kept 0 of 3', 'rm-text-acc rm-tiny', 'middle');
                        return (p) => {
                            const read = seg(p, 0.06, 0.3);
                            scan.setAttribute('y', 62 + 88 * read);
                            show(scan, read > 0 && read < 1 ? 0.9 : 0);
                            model.think(p, p > 0.06 && p < 0.56);
                            outs.forEach((out, i) => typed(out, facts[i], seg(p, 0.32 + i * 0.08, 0.39 + i * 0.08)));
                            checks.forEach((check, i) => show(check, seg(p, 0.4 + i * 0.08, 0.43 + i * 0.08)));
                            ghosts.forEach((ghost, i) => show(ghost, seg(p, 0.6 + i * 0.05, 0.64 + i * 0.05)));
                            show(left, seg(p, 0.76, 0.8));
                            show(right, seg(p, 0.82, 0.86));
                            show(note, seg(p, 0.89, 0.93));
                        };
                    }
                }
            ],
            // 01.2 Evaluating LLMs
            [
                {
                    caption: 'Evaluation beyond accuracy: models that score alike on answers differ on bias, retrieval, and grounding.',
                    build(g) {
                        const cols = ['Accuracy', 'Bias', 'Retrieval', 'Agentic', 'Grounding'];
                        const r = rng(11);
                        const cells = [];
                        cols.forEach((label, c) => text(g, 149 + c * 68, 48, label, 'rm-text rm-tiny', 'middle'));
                        for (let row = 0; row < 4; row++) {
                            text(g, 108, 80 + row * 40, `Model ${'ABCD'[row]}`, 'rm-text rm-tiny', 'end');
                            for (let c = 0; c < 5; c++) {
                                const value = c === 0 ? 0.78 + r() * 0.18 : 0.1 + r() * 0.8;
                                cells.push({
                                    value, c, order: c * 4 + row,
                                    rect: box(g, 118 + c * 68, 60 + row * 40, 62, 30, 'rm-fill', 4),
                                    mark: box(g, 118 + c * 68, 60 + row * 40, 62, 30, 'rm-acc', 4)
                                });
                            }
                        }
                        const scan = box(g, 114, 54, 70, 162, 'rm-line', 6);
                        const note = text(g, 284, 250, 'similar accuracy, very different reliability', 'rm-text-acc rm-tiny', 'middle');
                        return (p) => {
                            const sweep = seg(p, 0.42, 0.7) * 5;
                            cells.forEach((cell) => {
                                const t = 0.04 + cell.order * 0.018;
                                show(cell.rect, seg(p, t, t + 0.06) * (0.1 + cell.value * 0.8));
                                show(cell.mark, cell.value < 0.4 && sweep > cell.c + 0.5 ? 1 : 0);
                            });
                            scan.setAttribute('x', 114 + Math.min(Math.floor(sweep), 4) * 68);
                            show(scan, sweep > 0 && sweep < 5 ? 0.7 : 0);
                            show(note, seg(p, 0.74, 0.82));
                        };
                    }
                },
                {
                    caption: 'An agent\u2019s work fans out: many pieces of evidence, then the reasoning and calculations built on them, then the report. Every branch is checked against the mandate, not just the final answer.',
                    build(g) {
                        box(g, 20, 14, 440, 32);
                        text(g, 32, 35, 'MANDATE', 'rm-text-acc rm-tiny rm-bold');
                        text(g, 96, 35, 'equity \u2264 60%  \u00b7  no tobacco  \u00b7  \u2264 10% per name  \u00b7  cite sources', 'rm-text rm-tiny');
                        const ys = [72, 111, 150, 189], root = [46, 130], end = [416, 130];
                        const curve = (a, b) => { const m = (a[0] + b[0]) / 2; return [a, [m, a[1]], [m, b[1]], b]; };
                        const edge = (a, b) => {
                            const pts = curve(a, b);
                            return { pts, path: stroke(g, `M${pts[0][0]} ${pts[0][1]} C${pts[1][0]} ${pts[1][1]} ${pts[2][0]} ${pts[2][1]} ${pts[3][0]} ${pts[3][1]}`, 'rm-dim'), bead: dot(g, 0, 0, 3, 'rm-fill-acc') };
                        };
                        const stage1 = ys.map((y) => edge(root, [150, y]));
                        const stage2 = [[0, 0], [1, 0], [1, 1], [3, 1], [2, 2], [3, 3], [0, 3]].map(([e, r]) => edge([150, ys[e]], [290, ys[r]]));
                        const stage3 = ys.map((y) => edge([290, y], end));
                        const node = (x, y, label, ok) => {
                            const group = el('g', { opacity: 0 }, g);
                            dot(group, x, y, 5);
                            text(group, x, y - 13, label, 'rm-text rm-tiny', 'middle');
                            const mark = text(g, x + 11, y + 4, ok ? '\u2713' : '\u00d7', ok ? 'rm-text-acc rm-tiny rm-bold' : 'rm-text rm-tiny rm-bold');
                            mark.setAttribute('opacity', 0);
                            const ring = el('circle', { cx: x, cy: y, r: 9, class: 'rm-alt rm-thick', opacity: 0 }, g);
                            return { group, mark, ring, ok };
                        };
                        const evidence = [['filing', 1], ['prices', 1], ['news', 0], ['holdings', 1]].map(([label, ok], i) => node(150, ys[i], label, ok));
                        const reasoning = [['equity share', 1], ['name weights', 1], ['tobacco screen', 0], ['citations', 1]].map(([label, ok], i) => node(290, ys[i], label, ok));
                        text(g, root[0], root[1] + 5, '\u2726', 'rm-text-acc rm-strong', 'middle');
                        const report = el('g', { opacity: 0 }, g);
                        box(report, end[0], 110, 30, 40, 'rm-line', 4);
                        [0, 1, 2, 3].forEach((i) => ln(report, end[0] + 6, 120 + i * 7, end[0] + (i === 3 ? 16 : 24), 120 + i * 7, 'rm-line'));
                        [[46, 'agent'], [150, 'find evidence'], [290, 'reason \u00b7 calculate'], [431, 'report']].forEach(([x, label]) => text(g, x, 224, label, 'rm-text rm-tiny', 'middle').setAttribute('opacity', 0.85));
                        ln(g, 20, 236, 460, 236, 'rm-dim');
                        const verdict1 = text(g, 24, 256, 'graded on the final answer only:   looks fine  \u2713', 'rm-text rm-tiny');
                        const verdict2 = text(g, 24, 278, 'graded on every branch:   6 of 8 checks  \u00b7  stale news reached the report', 'rm-text-acc rm-tiny');
                        return (p) => {
                            const run = (edges, a, b) => edges.forEach((item) => {
                                const t = seg(p, a, b);
                                draw(item.path, t);
                                const pt = cubic(...item.pts, t);
                                set(item.bead, { cx: pt[0], cy: pt[1] });
                                show(item.bead, t > 0 && t < 1 ? 1 : 0);
                            });
                            const reveal = (nodes, a) => nodes.forEach((item, i) => {
                                show(item.group, seg(p, a, a + 0.04));
                                show(item.mark, seg(p, a + 0.06 + i * 0.015, a + 0.09 + i * 0.015));
                                show(item.ring, item.ok ? 0 : seg(p, a + 0.1, a + 0.13));
                            });
                            run(stage1, 0.05, 0.19); reveal(evidence, 0.17);
                            run(stage2, 0.32, 0.46); reveal(reasoning, 0.44);
                            run(stage3, 0.6, 0.72);
                            show(report, seg(p, 0.7, 0.74));
                            show(verdict1, seg(p, 0.8, 0.84));
                            show(verdict2, seg(p, 0.87, 0.91));
                        };
                    }
                }
            ],
            // 01.3 LLM-based strategies and advisors
            [
                {
                    caption: 'From text to alpha: an LLM reads filings and analyst reports, writes out signals, and the signals become positions.',
                    build(g) {
                        box(g, 20, 36, 112, 196);
                        text(g, 76, 252, 'filings \u00b7 reports', 'rm-text rm-tiny', 'middle');
                        const r = rng(5);
                        for (let row = 0; row < 9; row++) {
                            let x = 30;
                            while (x < 108) { const w = Math.min(14 + r() * 26, 122 - x); ln(g, x, 54 + row * 21, x + w, 54 + row * 21, 'rm-line rm-word'); x += w + 7; }
                        }
                        const scan = box(g, 24, 0, 104, 16, 'rm-acc', 4);
                        ln(g, 132, 84, 162, 84, 'rm-dim');
                        const model = llm(g, 194, 84, 62, 44);
                        text(g, 150, 134, 'signals', 'rm-text rm-tiny').setAttribute('opacity', 0.85);
                        const series = walk(60, 9, 0.12);
                        const point = (i) => [266 + i * (194 / 59), 222 - series[i] * 160];
                        ln(g, 266, 232, 460, 232, 'rm-dim');
                        ln(g, 266, 44, 266, 232, 'rm-dim');
                        text(g, 460, 34, 'portfolio value', 'rm-text rm-tiny', 'end');
                        const price = stroke(g, poly(series.map((_, i) => point(i))));
                        const signals = [['Stock A  +0.8', 0.3, 1], ['Stock B  \u22120.5', 0.5, 0], ['Stock C  +0.6', 0.7, 1]].map(([label, time, long], i) => {
                            const target = point(Math.round(((time + 0.06 - 0.2) / 0.7) * 59));
                            return {
                                label, time, target, y: 154 + i * 20,
                                out: text(g, 150, 154 + i * 20, '', (long ? 'rm-text-acc' : 'rm-text') + ' rm-tiny rm-mono'),
                                bead: dot(g, 0, 0, 3.5, long ? 'rm-fill-acc' : 'rm-fill-alt'),
                                marker: el('path', { d: long ? `M${target[0]} ${target[1] + 9} l6 11 h-12 z` : `M${target[0]} ${target[1] - 9} l6 -11 h-12 z`, class: long ? 'rm-fill-acc' : 'rm-fill-alt', opacity: 0 }, g)
                            };
                        });
                        return (p) => {
                            const read = seg(p, 0.08, 0.66);
                            scan.setAttribute('y', 46 + 168 * read);
                            show(scan, read > 0 && read < 1 ? 0.9 : 0);
                            model.think(p, p > 0.08 && p < 0.72);
                            draw(price, seg(p, 0.2, 0.9));
                            signals.forEach((signal) => {
                                typed(signal.out, signal.label, seg(p, signal.time - 0.07, signal.time));
                                const travel = ease(seg(p, signal.time, signal.time + 0.06));
                                set(signal.bead, { cx: lerp(240, signal.target[0], travel), cy: lerp(signal.y - 4, signal.target[1], travel) - 16 * Math.sin(Math.PI * travel) });
                                show(signal.bead, travel > 0 && travel < 1 ? 1 : 0);
                                show(signal.marker, seg(p, signal.time + 0.06, signal.time + 0.08));
                            });
                        };
                    }
                },
                {
                    caption: 'An LLM as risk manager: it reviews each statistical link, asks whether a real mechanism stands behind it, and screens out the rest.',
                    build(g) {
                        text(g, 20, 30, 'lead \u2192 lag', 'rm-text rm-tiny');
                        text(g, 120, 30, 'corr.', 'rm-text rm-tiny', 'middle');
                        text(g, 166, 30, '\u2726 LLM review', 'rm-text-acc rm-tiny');
                        const pairs = [['M1', 'M4', 0.82, true, 'real mechanism'], ['M2', 'M7', 0.9, false, 'no mechanism'], ['M3', 'M5', 0.7, false, 'coincidence'], ['M6', 'M2', 0.76, true, 'shared driver'], ['M8', 'M1', 0.86, false, 'no mechanism']];
                        const rows = pairs.map(([a, b, corr, keep, why], i) => {
                            const y = 58 + i * 36;
                            const row = el('g', {}, g);
                            text(row, 20, y + 4, `${a} \u2192 ${b}`, 'rm-text');
                            ln(row, 92, y, 148, y, 'rm-dim rm-thick');
                            return {
                                i, corr, keep, row, y, say: `${keep ? '\u2713' : '\u00d7'} ${why}`,
                                fill: ln(row, 92, y, 92, y, 'rm-line rm-thick'),
                                reason: text(g, 166, y + 4, '', (keep ? 'rm-text-acc' : 'rm-text') + ' rm-tiny rm-mono')
                            };
                        });
                        const focus = box(g, 12, 0, 272, 28, 'rm-acc', 6);
                        ln(g, 300, 232, 460, 232, 'rm-dim');
                        ln(g, 300, 44, 300, 232, 'rm-dim');
                        text(g, 460, 34, 'strategy P&L', 'rm-text rm-tiny', 'end');
                        const raw = walk(50, 3, -0.02), kept = walk(50, 12, 0.3);
                        const all = stroke(g, poly(raw.map((v, i) => [300 + i * (156 / 49), 190 - v * 70])), 'rm-line');
                        const filtered = stroke(g, poly(kept.map((v, i) => [300 + i * (156 / 49), 220 - v * 150])), 'rm-acc rm-thick');
                        const tagKept = text(g, 308, 58, 'LLM-filtered', 'rm-text-acc rm-tiny');
                        const tagAll = text(g, 308, 74, 'all pairs', 'rm-text rm-tiny');
                        return (p) => {
                            const review = seg(p, 0.24, 0.62) * 5, current = Math.min(4, Math.floor(review));
                            focus.setAttribute('y', 44 + current * 36);
                            show(focus, review > 0 && review < 5 ? 0.9 : 0);
                            rows.forEach((item) => {
                                const verdict = clamp(review - item.i);
                                show(item.row, seg(p, 0.03 + item.i * 0.03, 0.09 + item.i * 0.03) * (item.keep ? 1 : 1 - 0.6 * seg(verdict, 0.8, 1)));
                                item.fill.setAttribute('x2', 92 + 56 * item.corr * ease(seg(p, 0.12, 0.24)));
                                typed(item.reason, item.say, seg(verdict, 0.1, 0.8));
                            });
                            draw(all, seg(p, 0.66, 0.9));
                            draw(filtered, seg(p, 0.66, 0.9));
                            show(tagAll, seg(p, 0.88, 0.93));
                            show(tagKept, seg(p, 0.88, 0.93));
                        };
                    }
                }
            ]
        ],
        decisions: [
            // 02.1 Decision-focused learning
            [
                {
                    caption: 'What matters in the end is which stock gets bought. A forecast that is closer on the numbers can still pick the wrong one.',
                    build(g) {
                        text(g, 240, 22, 'task: buy the stock that will rise more', 'rm-text rm-tiny', 'middle');
                        text(g, 240, 64, 'grey bars: what really happens  \u00b7  lines: the forecast', 'rm-text rm-tiny', 'middle').setAttribute('opacity', 0.85);
                        const truth = [8, 6], base = 206, k = 9;
                        const panels = [
                            { x0: 30, title: 'forecast A', pred: [5, 7], err: '2.0%', start: 0.16, good: false },
                            { x0: 262, title: 'forecast B', pred: [14, 11], err: '5.5%', start: 0.46, good: true }
                        ].map((panel) => {
                            text(g, panel.x0, 46, panel.title, panel.good ? 'rm-text-acc rm-strong' : 'rm-text rm-strong');
                            ln(g, panel.x0, base, panel.x0 + 188, base, 'rm-dim');
                            const pick = panel.pred[0] > panel.pred[1] ? 0 : 1;
                            const stocks = truth.map((v, i) => {
                                const x = panel.x0 + 34 + i * 84, py = base - panel.pred[i] * k;
                                const bar = box(g, x, base, 34, 0, 'rm-fill', 3);
                                bar.setAttribute('opacity', 0.28);
                                text(g, x + 17, base + 17, `Stock ${i + 1}`, 'rm-text rm-tiny', 'middle');
                                const actual = text(g, x + 17, base - 6, `+${v}%`, 'rm-text rm-tiny', 'middle');
                                const mark = el('g', { opacity: 0 }, g);
                                ln(mark, x - 4, py, x + 38, py, panel.good ? 'rm-acc rm-thick' : 'rm-line rm-thick');
                                text(mark, x + 42, py + 4, `+${panel.pred[i]}%`, panel.good ? 'rm-text-acc rm-tiny' : 'rm-text rm-tiny');
                                const frame = box(g, x - 9, base + 4, 52, 19, panel.good ? 'rm-acc rm-thick' : 'rm-line rm-thick', 5);
                                return { v, i, bar, actual, mark, frame };
                            });
                            const result = text(g, panel.x0 + 94, base + 44, panel.good ? 'buys Stock 1, earns +8%  \u2713' : 'buys Stock 2, earns +6%  \u00d7', panel.good ? 'rm-text-acc rm-tiny rm-bold' : 'rm-text rm-tiny rm-bold', 'middle');
                            const error = text(g, panel.x0 + 188, 46, `avg. error ${panel.err}`, 'rm-text rm-tiny', 'end');
                            return { ...panel, stocks, pick, result, error };
                        });
                        const note = text(g, 240, 282, 'closer numbers, wrong pick  \u00b7  rougher numbers, right pick', 'rm-text-acc rm-tiny', 'middle');
                        return (p) => {
                            const grow = ease(seg(p, 0.03, 0.13));
                            panels.forEach((panel) => {
                                panel.stocks.forEach((stock) => {
                                    set(stock.bar, { y: base - stock.v * k * grow, height: stock.v * k * grow });
                                    show(stock.actual, seg(p, 0.1, 0.14));
                                    show(stock.mark, seg(p, panel.start + stock.i * 0.05, panel.start + 0.04 + stock.i * 0.05));
                                    show(stock.frame, stock.i === panel.pick ? seg(p, panel.start + 0.14, panel.start + 0.18) : 0);
                                });
                                show(panel.result, seg(p, panel.start + 0.19, panel.start + 0.23));
                                show(panel.error, seg(p, 0.76, 0.8));
                            });
                            show(note, seg(p, 0.86, 0.9));
                        };
                    }
                },
                {
                    caption: 'Training on the decision, not the forecast: slightly worse predictions, much better portfolios.',
                    build(g) {
                        const names = ['predict', 'optimize', 'decision'];
                        names.forEach((name, i) => {
                            box(g, 30 + i * 160, 28, 100, 32, 'rm-line');
                            text(g, 80 + i * 160, 49, name, 'rm-text', 'middle');
                        });
                        ln(g, 130, 44, 190, 44, 'rm-dim');
                        ln(g, 290, 44, 350, 44, 'rm-dim');
                        const forward = [dot(g, 0, 44, 3), dot(g, 0, 44, 3)];
                        const curve = [[400, 60], [400, 112], [80, 112], [80, 60]];
                        const back = stroke(g, 'M400 60 C400 112 80 112 80 60', 'rm-acc');
                        const beads = [0, 1, 2].map(() => dot(g, 0, 0, 3.5, 'rm-fill-acc'));
                        const backLabel = text(g, 240, 118, 'learn from decision loss', 'rm-text-acc rm-tiny', 'middle');
                        ln(g, 60, 256, 220, 256, 'rm-dim');
                        ln(g, 260, 256, 420, 256, 'rm-dim');
                        text(g, 140, 276, 'prediction error', 'rm-text rm-tiny', 'middle');
                        text(g, 340, 276, 'decision regret', 'rm-text rm-tiny', 'middle');
                        const spec = [[92, 44, false, 'MSE'], [148, 60, true, 'DFL'], [292, 100, false, 'MSE'], [348, 30, true, 'DFL']];
                        const bars = spec.map(([x, h, accent, name]) => ({
                            h, rect: box(g, x, 256, 40, 0, accent ? 'rm-fill-acc' : 'rm-fill', 3),
                            tag: text(g, x + 20, 0, name, accent ? 'rm-text-acc rm-tiny' : 'rm-text rm-tiny', 'middle')
                        }));
                        return (p) => {
                            forward.forEach((node, i) => {
                                const t = (p * 5 + i * 0.5) % 1;
                                node.setAttribute('cx', i ? lerp(290, 350, t) : lerp(130, 190, t));
                            });
                            draw(back, seg(p, 0.16, 0.34));
                            show(backLabel, seg(p, 0.3, 0.38));
                            beads.forEach((bead, i) => {
                                const t = (p * 3 + i / 3) % 1;
                                const pt = cubic(...curve, t);
                                set(bead, { cx: pt[0], cy: pt[1] });
                                show(bead, p > 0.34 ? 1 : 0);
                            });
                            bars.forEach((bar, i) => {
                                const h = bar.h * ease(seg(p, 0.42 + i * 0.07, 0.6 + i * 0.07));
                                set(bar.rect, { y: 256 - h, height: h });
                                set(bar.tag, { y: 250 - h });
                                show(bar.tag, seg(p, 0.42 + i * 0.07, 0.48 + i * 0.07));
                            });
                        };
                    }
                }
            ],
            // 02.2 Portfolio optimization
            [
                {
                    caption: 'Among thousands of possible portfolios, optimization finds the best return for each unit of risk.',
                    build(g) {
                        ln(g, 60, 244, 448, 244, 'rm-dim');
                        ln(g, 60, 40, 60, 244, 'rm-dim');
                        text(g, 448, 262, 'risk', 'rm-text rm-tiny', 'end');
                        text(g, 66, 38, 'expected return', 'rm-text rm-tiny');
                        const frontier = (s) => 0.12 + 0.8 * Math.sqrt(clamp((s - 0.18) / 0.82));
                        const X = (s) => 60 + s * 380, Y = (ret) => 244 - ret * 200;
                        const r = rng(23);
                        const cloud = [];
                        for (let i = 0; i < 48; i++) {
                            const s = 0.26 + r() * 0.72;
                            cloud.push(dot(g, X(s), Y(frontier(s) * (0.3 + 0.62 * r())), 2.6));
                        }
                        const points = [];
                        for (let i = 0; i <= 40; i++) { const s = 0.18 + 0.82 * Math.pow(i / 40, 2); points.push([X(s), Y(frontier(s))]); }
                        const curve = stroke(g, poly(points));
                        const rf = 0.06;
                        let bestS = 0.3, bestRatio = 0;
                        for (let s = 0.2; s <= 1; s += 0.005) { const ratio = (frontier(s) - rf) / s; if (ratio > bestRatio) { bestRatio = ratio; bestS = s; } }
                        const capital = ln(g, 60, Y(rf), 60, Y(rf), 'rm-acc');
                        const mover = dot(g, 0, 0, 6, 'rm-fill-acc');
                        const sharpe = text(g, 448, 232, '', 'rm-text-acc rm-strong', 'end');
                        const label = text(g, 0, 0, 'max Sharpe', 'rm-text-acc rm-tiny', 'end');
                        return (p) => {
                            cloud.forEach((node, i) => show(node, seg(p, 0.03 + i * 0.005, 0.08 + i * 0.005) * 0.55));
                            draw(curve, seg(p, 0.3, 0.5));
                            const on = seg(p, 0.52, 0.56);
                            const s = lerp(0.96, bestS, ease(seg(p, 0.56, 0.8)));
                            const slope = (frontier(s) - rf) / s;
                            const reach = Math.min(1.02, (0.98 - rf) / slope);
                            set(mover, { cx: X(s), cy: Y(frontier(s)) });
                            set(capital, { x2: X(reach), y2: Y(rf + slope * reach) });
                            show(mover, on);
                            show(capital, on);
                            sharpe.textContent = `Sharpe ${(slope * 1.1).toFixed(2)}`;
                            show(sharpe, on);
                            set(label, { x: X(bestS) - 12, y: Y(frontier(bestS)) - 10 });
                            show(label, seg(p, 0.82, 0.88));
                        };
                    }
                },
                {
                    caption: 'Today\u2019s allocation looks ahead: every future scenario, and the best response to it, feeds back into the decision made now.',
                    build(g) {
                        const xs = [60, 180, 300, 420];
                        const nodeY = (level, i) => 122 + (i - (Math.pow(2, level) - 1) / 2) * (200 / Math.pow(2, level));
                        const classes = ['rm-fill-acc', 'rm-fill', 'rm-fill-alt'];
                        const stack = (parent, x, y, w, h, mix) => {
                            const group = el('g', { opacity: 0 }, parent);
                            let at = x;
                            mix.forEach((m, k) => { box(group, at, y, Math.max(w * m - 1, 0.5), h, classes[k], 1); at += w * m; });
                            return group;
                        };
                        const mixAt = (y) => { const f = clamp((y - 30) / 185), equity = lerp(0.72, 0.14, f), cash = lerp(0.06, 0.46, f); return [equity, 1 - equity - cash, cash]; };
                        const edges = [], nodes = [], plans = [];
                        for (let level = 0; level < 4; level++) {
                            text(g, xs[level], 248, level === 0 ? 'today' : `t = ${level}`, 'rm-text rm-tiny', 'middle');
                            for (let i = 0; i < Math.pow(2, level); i++) {
                                const y = nodeY(level, i);
                                if (level < 3) {
                                    for (const child of [2 * i, 2 * i + 1]) {
                                        const cy = nodeY(level + 1, child);
                                        const pts = [[xs[level], y], [xs[level] + 60, y], [xs[level + 1] - 60, cy], [xs[level + 1], cy]];
                                        edges.push({ level, pts, path: stroke(g, `M${pts[0]} C${pts[1]} ${pts[2]} ${pts[3]}`.replace(/,/g, ' '), 'rm-dim'), bead: dot(g, 0, 0, 3, 'rm-fill-acc') });
                                    }
                                }
                                nodes.push({ level, node: dot(g, xs[level], y, level === 0 ? 6 : 4) });
                                if (level > 0) plans.push({ level, group: level === 3 ? stack(g, xs[level] + 9, y - 3, 30, 6, mixAt(y)) : stack(g, xs[level] - 15, y + 9, 30, 6, mixAt(y)) });
                            }
                        }
                        const hint = text(g, 456, 18, 'best response in each scenario', 'rm-text rm-tiny', 'end');
                        box(g, 20, 140, 80, 14, 'rm-dim', 2);
                        const now = stack(g, 21, 141, 78, 12, [0.46, 0.32, 0.22]);
                        const frame = box(g, 17, 137, 86, 20, 'rm-acc rm-thick', 4);
                        const nowLabel = text(g, 20, 174, 'today\u2019s decision', 'rm-text-acc rm-tiny');
                        ['equity', 'bonds', 'cash'].forEach((name, k) => {
                            box(g, 150 + k * 70, 273, 9, 9, classes[k], 1);
                            text(g, 164 + k * 70, 282, name, 'rm-text rm-tiny');
                        });
                        return (p) => {
                            edges.forEach((edge) => {
                                draw(edge.path, seg(p, 0.04 + edge.level * 0.1, 0.16 + edge.level * 0.1));
                                const back = seg(p, 0.52 + (2 - edge.level) * 0.09, 0.64 + (2 - edge.level) * 0.09);
                                const pt = cubic(...edge.pts, 1 - ease(back));
                                set(edge.bead, { cx: pt[0], cy: pt[1] });
                                show(edge.bead, back > 0 && back < 1 ? 1 : 0);
                            });
                            nodes.forEach((item) => show(item.node, seg(p, 0.02 + item.level * 0.1, 0.08 + item.level * 0.1) * 0.85));
                            plans.forEach((plan) => show(plan.group, seg(p, 0.14 + plan.level * 0.1, 0.22 + plan.level * 0.1)));
                            show(hint, seg(p, 0.42, 0.48));
                            show(now, ease(seg(p, 0.8, 0.9)));
                            show(frame, seg(p, 0.8, 0.86));
                            show(nowLabel, seg(p, 0.8, 0.86));
                        };
                    }
                }
            ]
        ],
        assets: [
            // 03.1 Stock modeling with time series and text
            [
                {
                    caption: 'Each move in a price series is paired with the news and filings that explain it.',
                    build(g) {
                        const series = walk(60, 21, 0.03);
                        const point = (i) => [24 + i * (432 / 59), 252 - series[i] * 110];
                        const price = stroke(g, poly(series.map((_, i) => point(i))));
                        const cards = [8, 30, 51].map((index, k) => {
                            const target = point(index);
                            const x = Math.max(24, Math.min(346, target[0] - 55));
                            const card = el('g', { opacity: 0 }, g);
                            box(card, x, 26, 110, 50);
                            ln(card, x + 10, 40, x + 76, 40, k === 1 ? 'rm-line' : 'rm-acc');
                            ln(card, x + 10, 52, x + 98, 52, 'rm-line rm-word');
                            ln(card, x + 10, 64, x + 60, 64, 'rm-line rm-word');
                            ln(card, x + 55, 76, target[0], target[1] - 8, 'rm-dim rm-dash');
                            el('circle', { cx: target[0], cy: target[1], r: 6.5, class: 'rm-acc' }, card);
                            return { card, time: 0.05 + 0.7 * (index / 59) };
                        });
                        text(g, 456, 282, 'price', 'rm-text rm-tiny', 'end');
                        const cursor = ln(g, 0, 90, 0, 262, 'rm-dim');
                        return (p) => {
                            const run = seg(p, 0.05, 0.75);
                            draw(price, run);
                            cursor.setAttribute('transform', `translate(${24 + run * 432} 0)`);
                            show(cursor, run > 0 && run < 1 ? 1 : 0);
                            cards.forEach((item) => show(item.card, seg(p, item.time, item.time + 0.06)));
                        };
                    }
                },
                {
                    caption: 'Stocks whose prices move alike and whose news reads alike become neighbours in the learned representation.',
                    build(g) {
                        const r = rng(31);
                        text(g, 24, 24, 'each stock: price path + news text', 'rm-text rm-tiny');
                        const shapes = [
                            (t) => -11 * t + 2.5 * Math.sin(7 * t),
                            (t) => -6 + 5.5 * Math.sin(2 * Math.PI * 1.5 * t),
                            (t) => -12 + 10 * Math.sqrt(t) - 1.5 * Math.sin(6 * t)
                        ];
                        const strokeClass = ['rm-line', 'rm-acc', 'rm-alt'];
                        const centers = [90, 240, 390];
                        const offsets = [[-40, -30], [6, -30], [-40, 8], [6, 8], [-17, 46]];
                        const stocks = [];
                        for (let i = 0; i < 15; i++) {
                            const k = i % 3, slot = Math.floor(i / 3);
                            const node = el('g', { opacity: 0 }, g);
                            const points = [];
                            for (let j = 0; j <= 12; j++) { const t = j / 12; points.push([t * 34, shapes[k](t) + (r() - 0.5) * 2.4]); }
                            const marks = [el('path', { d: poly(points), class: 'rm-line' }, node)];
                            marks.push(ln(node, 0, 6, 12 + r() * 20, 6, 'rm-line'), ln(node, 0, 11, 8 + r() * 16, 11, 'rm-line'));
                            marks[1].setAttribute('opacity', 0.6); marks[2].setAttribute('opacity', 0.6);
                            stocks.push({ k, node, marks, from: [30 + r() * 390, 56 + r() * 180], to: [centers[k] + offsets[slot][0], 96 + offsets[slot][1]] });
                        }
                        const words = ['\u201cAI chip demand\u201d', '\u201crate cuts\u201d', '\u201coil supply\u201d'];
                        const hulls = centers.map((cx, k) => {
                            const hull = el('g', { opacity: 0 }, g);
                            box(hull, cx - 54, 44, 108, 122, 'rm-dim rm-dash', 8);
                            text(hull, cx, 186, words[k], k === 0 ? 'rm-text rm-tiny' : k === 1 ? 'rm-text-acc rm-tiny' : 'rm-text rm-tiny', 'middle');
                            return hull;
                        });
                        const notes = ['\u2713 neighbours share a price pattern', '\u2713 neighbours share what their news is about'].map((line, i) => text(g, 240, 232 + i * 22, line, 'rm-text-acc rm-tiny', 'middle'));
                        return (p) => {
                            const move = ease(seg(p, 0.3, 0.6));
                            stocks.forEach((stock, i) => {
                                show(stock.node, seg(p, 0.03 + i * 0.012, 0.09 + i * 0.012));
                                stock.node.setAttribute('transform', `translate(${lerp(stock.from[0], stock.to[0], move)} ${lerp(stock.from[1], stock.to[1], move)})`);
                                stock.marks.forEach((mark) => mark.setAttribute('class', move > 0.6 ? strokeClass[stock.k] : 'rm-line'));
                            });
                            hulls.forEach((hull, k) => show(hull, seg(p, 0.62 + k * 0.03, 0.7 + k * 0.03)));
                            notes.forEach((note, i) => show(note, seg(p, 0.76 + i * 0.07, 0.83 + i * 0.07)));
                        };
                    }
                }
            ],
            // 03.2 Time-series forecasting
            [
                {
                    caption: 'A forecast is a range, not a line, with more room where losses hurt most.',
                    build(g) {
                        const past = walk(40, 33, 0.02);
                        const pastPoint = (i) => [24 + i * (206 / 39), 205 - past[i] * 100];
                        const origin = pastPoint(39);
                        const history = stroke(g, poly(past.map((_, i) => pastPoint(i))));
                        ln(g, origin[0], 30, origin[0], 256, 'rm-dim rm-dash');
                        text(g, origin[0], 274, 'now', 'rm-text rm-tiny', 'middle');
                        text(g, 24, 274, 'history', 'rm-text rm-tiny');
                        const band = el('path', { class: 'rm-band' }, g);
                        const median = ln(g, origin[0], origin[1], 440, origin[1] - 22, 'rm-line rm-dash');
                        const future = walk(36, 14, 0);
                        const realizedPoints = future.map((v, i) => {
                            const t = i / 35, spread = Math.sqrt(t) * 46;
                            return [origin[0] + t * 210, origin[1] - 22 * t + Math.max(-spread * 0.6, Math.min(spread * 1.2, (v - future[0]) * 42 * Math.sqrt(t + 0.02)))];
                        });
                        const realized = stroke(g, poly(realizedPoints), 'rm-acc rm-thick');
                        const label = text(g, 440, origin[1] - 22 + 46 * 1.45 + 18, 'forecast interval', 'rm-text rm-tiny', 'end');
                        const tag = text(g, 440, realizedPoints[35][1] - 10, 'realized', 'rm-text-acc rm-tiny', 'end');
                        return (p) => {
                            draw(history, seg(p, 0.04, 0.36));
                            const grow = ease(seg(p, 0.4, 0.62));
                            const top = [], bottom = [];
                            for (let i = 0; i <= 20; i++) {
                                const t = (i / 20) * grow;
                                const x = origin[0] + t * 210, mid = origin[1] - 22 * t, spread = Math.sqrt(t) * 46;
                                top.push([x, mid - spread * 0.8]);
                                bottom.unshift([x, mid + spread * 1.45]);
                            }
                            band.setAttribute('d', `${poly(top.concat(bottom))} Z`);
                            show(band, grow > 0 ? 1 : 0);
                            show(median, grow);
                            show(label, seg(p, 0.55, 0.62));
                            draw(realized, seg(p, 0.66, 0.9));
                            show(tag, seg(p, 0.88, 0.94));
                        };
                    }
                },
                {
                    caption: 'When the regime shifts, intervals miss at first, then adapt to restore coverage.',
                    build(g) {
                        const r = rng(44);
                        const N = 60, shift = 32;
                        const X = (i) => 30 + i * 7;
                        const ys = [], centers = [], widths = [];
                        for (let i = 0; i < N; i++) {
                            ys.push((i < shift ? 185 : 108) + (r() - 0.5) * 22);
                            centers.push(i === 0 ? ys[0] : centers[i - 1] + 0.4 * (ys[i - 1] - centers[i - 1]));
                            widths.push(i < shift + 2 ? 17 : 17 + 44 * Math.exp(-(i - shift - 2) / 7));
                        }
                        const missed = ys.map((y, i) => Math.abs(y - centers[i]) > widths[i]);
                        ln(g, X(shift) - 3, 40, X(shift) - 3, 256, 'rm-dim rm-dash');
                        text(g, X(shift) - 3, 274, 'regime shift', 'rm-text rm-tiny', 'middle');
                        text(g, 30, 34, 'prediction interval', 'rm-text rm-tiny');
                        const band = el('path', { class: 'rm-band' }, g);
                        const line = el('path', { class: 'rm-line' }, g);
                        const flags = ys.map((y, i) => (missed[i] ? el('circle', { cx: X(i), cy: y, r: 5.5, class: 'rm-acc rm-thick', opacity: 0 }, g) : null));
                        const coverage = text(g, 452, 34, '', 'rm-text-acc rm-strong', 'end');
                        return (p) => {
                            const k = Math.max(1, Math.round(seg(p, 0.05, 0.88) * (N - 1)));
                            const top = [], bottom = [], path = [];
                            let covered = 0;
                            for (let i = 0; i <= k; i++) {
                                top.push([X(i), centers[i] - widths[i]]);
                                bottom.unshift([X(i), centers[i] + widths[i]]);
                                path.push([X(i), ys[i]]);
                                if (!missed[i]) covered++;
                            }
                            band.setAttribute('d', `${poly(top.concat(bottom))} Z`);
                            line.setAttribute('d', poly(path));
                            flags.forEach((flag, i) => flag && show(flag, i <= k ? 1 : 0));
                            coverage.textContent = `coverage ${Math.round((covered / (k + 1)) * 100)}%`;
                        };
                    }
                }
            ],
            // 03.3 Tabular and graph modeling
            [
                {
                    caption: 'Synthetic sequential tables are judged by whether they keep the timing of the real data.',
                    build(g) {
                        const r = rng(4);
                        text(g, 112, 26, 'real sequences', 'rm-text rm-tiny', 'middle');
                        text(g, 368, 26, 'synthetic', 'rm-text-acc rm-tiny', 'middle');
                        const table = (x0, accent) => [0, 1, 2, 3, 4].map((row) => {
                            const group = el('g', { opacity: 0 }, g);
                            for (let c = 0; c < 4; c++) {
                                const cell = box(group, x0 + c * 42, 36 + row * 21, 38, 17, accent && row ? 'rm-fill-acc' : 'rm-fill', 2);
                                cell.setAttribute('opacity', row === 0 ? 0.7 : 0.12 + r() * 0.4);
                            }
                            return group;
                        });
                        const real = table(30, false), synth = table(286, true);
                        const link1 = stroke(g, 'M200 86 L214 86', 'rm-dim'), link2 = stroke(g, 'M266 86 L280 86', 'rm-dim');
                        el('circle', { cx: 240, cy: 86, r: 25, class: 'rm-line' }, g);
                        text(g, 240, 90, 'model', 'rm-text rm-tiny', 'middle');
                        const bead = dot(g, 0, 86, 3, 'rm-fill-acc');
                        ln(g, 30, 262, 450, 262, 'rm-dim');
                        text(g, 30, 166, 'activity over time', 'rm-text rm-tiny');
                        const base = walk(70, 52, 0);
                        const jitter = rng(8);
                        const realLine = stroke(g, poly(base.map((v, i) => [30 + i * (420 / 69), 252 - v * 70])));
                        const synthLine = stroke(g, poly(base.map((v, i) => [30 + i * (420 / 69), 252 - v * 70 + (jitter() - 0.5) * 12])), 'rm-acc');
                        const note = text(g, 450, 282, 'temporal patterns preserved', 'rm-text-acc rm-tiny', 'end');
                        return (p) => {
                            real.forEach((group, row) => show(group, seg(p, 0.03 + row * 0.03, 0.09 + row * 0.03)));
                            draw(link1, seg(p, 0.18, 0.22));
                            draw(link2, seg(p, 0.24, 0.28));
                            const t = (p * 6) % 1;
                            bead.setAttribute('cx', lerp(200, 280, t));
                            show(bead, p > 0.2 && p < 0.6 ? 1 : 0);
                            synth.forEach((group, row) => {
                                const enter = ease(seg(p, 0.28 + row * 0.05, 0.38 + row * 0.05));
                                show(group, enter);
                                group.setAttribute('transform', `translate(${(1 - enter) * -22} 0)`);
                            });
                            draw(realLine, seg(p, 0.5, 0.72));
                            draw(synthLine, seg(p, 0.6, 0.84));
                            show(note, seg(p, 0.84, 0.9));
                        };
                    }
                },
                {
                    caption: 'On graphs, how far to trust a prediction depends on its neighbourhood: calibration has to read the neighbours\u2019 labels and features, not apply one correction to every node.',
                    build(g) {
                        const spots = [[50, 92], [112, 52], [182, 82], [232, 142], [172, 192], [112, 142], [46, 182], [102, 236]];
                        const pairs = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [5, 1], [5, 6], [6, 7], [7, 4], [2, 5]];
                        // Two classes; node 1 sits among same-label neighbours, node 4 among mixed ones.
                        const other = [3, 7];
                        const focus = [
                            { id: 1, global: 0.72, local: 0.92, tag: 'neighbours agree', tx: 132, ty: 40 },
                            { id: 4, global: 0.72, local: 0.45, tag: 'neighbours mixed', tx: 150, ty: 224 }
                        ];
                        const links = pairs.map(([a, b]) => ({
                            a, b,
                            base: stroke(g, `M${spots[a][0]} ${spots[a][1]} L${spots[b][0]} ${spots[b][1]}`, 'rm-dim'),
                            glow: ln(g, spots[a][0], spots[a][1], spots[b][0], spots[b][1], 'rm-acc')
                        }));
                        const circumference = 2 * Math.PI * 12;
                        const cores = spots.map(([x, y], i) => dot(g, x, y, 6, other.includes(i) ? 'rm-fill-alt' : 'rm-fill'));
                        focus.forEach((f) => {
                            const [x, y] = spots[f.id];
                            f.ring = el('circle', { cx: x, cy: y, r: 12, class: 'rm-acc rm-thick', transform: `rotate(-90 ${x} ${y})`, opacity: 0 }, g);
                            f.label = text(g, f.tx, f.ty, '', 'rm-text-acc rm-tiny');
                        });
                        const hint = text(g, 140, 276, 'reads neighbours\u2019 labels + features', 'rm-text rm-tiny', 'middle');
                        box(g, 290, 60, 160, 160, 'rm-dim', 0);
                        ln(g, 290, 220, 450, 60, 'rm-dim rm-dash');
                        text(g, 370, 238, 'confidence', 'rm-text rm-tiny', 'middle');
                        text(g, 290, 52, 'accuracy', 'rm-text rm-tiny');
                        const curve = el('path', { class: 'rm-acc rm-thick' }, g);
                        const state = text(g, 370, 264, '', 'rm-text-acc rm-tiny', 'middle');
                        return (p) => {
                            const one = ease(seg(p, 0.3, 0.44));     // one correction for every node
                            const look = seg(p, 0.54, 0.64);         // look at each neighbourhood
                            const local = ease(seg(p, 0.66, 0.84));  // neighbourhood-aware correction
                            links.forEach((link, i) => {
                                draw(link.base, seg(p, 0.06 + i * 0.012, 0.14 + i * 0.012));
                                const near = focus.some((f) => link.a === f.id || link.b === f.id);
                                show(link.glow, near ? look : 0);
                            });
                            cores.forEach((core, i) => show(core, seg(p, 0.03 + i * 0.02, 0.08 + i * 0.02)));
                            focus.forEach((f) => {
                                const level = lerp(lerp(0.96, f.global, one), f.local, local);
                                f.ring.setAttribute('stroke-dasharray', `${(circumference * level).toFixed(1)} ${circumference}`);
                                show(f.ring, seg(p, 0.18, 0.24));
                                f.label.textContent = local > 0.5 ? `${f.tag}: ${Math.round(level * 100)}%` : `${Math.round(level * 100)}%`;
                                show(f.label, seg(p, 0.2, 0.26));
                            });
                            show(hint, look);
                            const gap = lerp(lerp(0.3, 0.16, one), 0.02, local);
                            const points = [];
                            for (let i = 0; i <= 20; i++) {
                                const c = i / 20;
                                points.push([290 + c * 160, 220 - (c - gap * Math.sin(Math.PI * c)) * 160]);
                            }
                            curve.setAttribute('d', poly(points));
                            show(curve, seg(p, 0.2, 0.28));
                            state.textContent = local > 0.9 ? 'neighbourhood-aware: calibrated' : (one > 0.9 ? 'one correction for all: still off' : 'overconfident');
                            show(state, seg(p, 0.22, 0.3));
                        };
                    }
                }
            ]
        ],
        investors: [
            // 04.1 Individual investor and household analysis
            [
                {
                    caption: 'Household finances follow life stage and family make-up: debt peaks with children at home, assets peak before retirement.',
                    build(g) {
                        const classes = ['rm-fill', 'rm-fill-acc', 'rm-fill-alt', 'rm-fill'];
                        const person = (parent, x, y, k) => {
                            dot(parent, x, y - 15.5 * k, 3.6 * k);
                            el('path', { d: `M${x - 4 * k} ${y} v${-6 * k} a${4 * k} ${4 * k} 0 0 1 ${8 * k} 0 v${6 * k} z`, class: 'rm-fill' }, parent);
                        };
                        const stages = ['30s', '40s', '50s', 'retired'];
                        text(g, 24, 34, 'life stage', 'rm-text rm-tiny');
                        const rows = [
                            { label: 'single', y: 122, people: [[], [], [], []], bars: [[0.2, 0.3, 0.5, 0.4], [0.4, 0.25, 0.65, 0.45], [0.6, 0.15, 0.7, 0.45], [0.55, 0.05, 0.25, 0.35]] },
                            { label: 'family', y: 216, people: [[0.65], [0.65, 0.7], [0.85], []], bars: [[0.25, 0.7, 0.6, 0.65], [0.45, 0.88, 0.75, 0.92], [0.78, 0.45, 0.85, 0.8], [0.82, 0.1, 0.3, 0.45]] }
                        ];
                        const cells = [];
                        rows.forEach((row, rIndex) => {
                            text(g, 24, row.y - 14, row.label, 'rm-text rm-tiny');
                            stages.forEach((stage, c) => {
                                const x = 132 + c * 100;
                                if (!rIndex) text(g, x - 4, 34, stage, 'rm-text rm-tiny', 'middle');
                                const cell = el('g', { opacity: 0 }, g);
                                ln(cell, x - 44, row.y, x + 36, row.y, 'rm-dim');
                                if (rIndex) { person(cell, x - 38, row.y - 1, 1); person(cell, x - 28, row.y - 1, 1); row.people[c].forEach((k, n) => person(cell, x - 18 + n * 8, row.y - 1, k)); }
                                else person(cell, x - 28, row.y - 1, 1);
                                const bars = row.bars[c].map((v, b) => {
                                    const bar = box(cell, x - 2 + b * 9, row.y, 7, 0, classes[b], 1);
                                    if (b === 3) bar.setAttribute('opacity', 0.45);
                                    return { v, bar };
                                });
                                cells.push({ cell, bars, y: row.y, c });
                            });
                        });
                        ['assets', 'debt', 'income', 'spending'].forEach((name, b) => {
                            const swatch = box(g, 58 + b * 100, 262, 9, 9, classes[b], 1);
                            if (b === 3) swatch.setAttribute('opacity', 0.45);
                            text(g, 72 + b * 100, 271, name, 'rm-text rm-tiny');
                        });
                        return (p) => {
                            cells.forEach((item) => {
                                const t = 0.05 + item.c * 0.18;
                                show(item.cell, seg(p, t, t + 0.05));
                                const grow = ease(seg(p, t + 0.03, t + 0.16));
                                item.bars.forEach(({ v, bar }) => set(bar, { y: item.y - 46 * v * grow, height: 46 * v * grow }));
                            });
                        };
                    }
                },
                {
                    caption: 'Households differ in assets, debt, income, and spending; grouping similar balance sheets reveals distinct profiles.',
                    build(g) {
                        const r = rng(29);
                        const kinds = [[0.9, 0.2, 0.5, 0.4], [0.25, 0.9, 0.45, 0.55], [0.45, 0.4, 0.95, 0.9]];
                        const labels = ['asset-rich, low debt', 'debt-heavy', 'high income, high spending'];
                        const classes = ['rm-fill', 'rm-fill-acc', 'rm-fill-alt', 'rm-fill'];
                        const homes = [];
                        for (let i = 0; i < 12; i++) {
                            const k = i % 3, slot = Math.floor(i / 3);
                            const node = el('g', { opacity: 0 }, g);
                            ln(node, -3, 0, 37, 0, 'rm-dim');
                            const values = kinds[k].map((v) => clamp(v + (r() - 0.5) * 0.24));
                            const bars = values.map((v, b) => {
                                const bar = box(node, b * 9, 0, 7, 0, classes[b], 1);
                                if (b === 3) bar.setAttribute('opacity', 0.45);
                                return bar;
                            });
                            homes.push({
                                node, bars, values,
                                from: [44 + (i % 4) * 110 + (Math.floor(i / 4) % 2) * 18, 68 + Math.floor(i / 4) * 58],
                                to: [42 + k * 150 + (slot % 2) * 52, 96 + Math.floor(slot / 2) * 62]
                            });
                        }
                        const hulls = labels.map((label, k) => {
                            const hull = el('g', { opacity: 0 }, g);
                            box(hull, 30 + k * 150, 46, 120, 124, 'rm-dim rm-dash', 8);
                            text(hull, 90 + k * 150, 190, label, k === 1 ? 'rm-text-acc rm-tiny' : 'rm-text rm-tiny', 'middle');
                            return hull;
                        });
                        const legend = el('g', {}, g);
                        ['assets', 'debt', 'income', 'spending'].forEach((name, b) => {
                            const swatch = box(legend, 58 + b * 100, 262, 9, 9, classes[b], 1);
                            if (b === 3) swatch.setAttribute('opacity', 0.45);
                            text(legend, 72 + b * 100, 271, name, 'rm-text rm-tiny');
                        });
                        const count = text(g, 240, 228, '12 households, 12 different balance sheets', 'rm-text rm-tiny', 'middle');
                        return (p) => {
                            const move = ease(seg(p, 0.46, 0.76));
                            homes.forEach((home, i) => {
                                show(home.node, seg(p, 0.03 + i * 0.015, 0.08 + i * 0.015));
                                home.node.setAttribute('transform', `translate(${lerp(home.from[0], home.to[0], move)} ${lerp(home.from[1], home.to[1], move)})`);
                                const grow = ease(seg(p, 0.08 + i * 0.015, 0.26 + i * 0.015));
                                home.bars.forEach((bar, b) => {
                                    const h = 40 * home.values[b] * grow;
                                    set(bar, { y: -h, height: h });
                                });
                            });
                            show(count, seg(p, 0.3, 0.36) * (1 - seg(p, 0.44, 0.5)));
                            hulls.forEach((hull, k) => show(hull, seg(p, 0.76 + k * 0.04, 0.84 + k * 0.04)));
                        };
                    }
                },
                {
                    caption: 'There is no average individual investor: facing the same market, people differ in how often they trade, when they buy and sell, and what they hold.',
                    build(g) {
                        const market = walk(40, 21, 0.02);
                        const types = [['day trader', 14, 0.5, [0.9, 0.02, 0.08]], ['buy & hold', 1, 1, [0.7, 0.25, 0.05]], ['dip buyer', 4, 0.9, [0.6, 0.1, 0.3]], ['trend chaser', 7, 0.6, [0.95, 0, 0.05]],
                            ['dividend fan', 2, 1, [0.55, 0.4, 0.05]], ['panic seller', 5, 0.25, [0.2, 0.2, 0.6]], ['index saver', 3, 1, [0.6, 0.35, 0.05]], ['stock picker', 6, 0.6, [0.85, 0.05, 0.1]],
                            ['leveraged', 10, 0.5, [1, 0, 0]], ['cautious', 2, 0.5, [0.15, 0.55, 0.3]], ['newcomer', 3, 0.8, [0.4, 0.1, 0.5]], ['retiree', 2, 0.2, [0.25, 0.6, 0.15]]];
                        const classes = ['rm-fill-acc', 'rm-fill', 'rm-fill-alt'];
                        const r = rng(77);
                        const cells = types.map(([name, n, buyShare, mix], i) => {
                            const x0 = 22 + (i % 4) * 112, y0 = 12 + Math.floor(i / 4) * 80;
                            const cell = el('g', { opacity: 0 }, g);
                            box(cell, x0, y0, 104, 72, 'rm-dim', 6);
                            dot(cell, x0 + 13, y0 + 10, 3.2);
                            el('path', { d: `M${x0 + 9} ${y0 + 22} v-4 a4 4 0 0 1 8 0 v4 z`, class: 'rm-fill' }, cell);
                            text(cell, x0 + 24, y0 + 19, name, 'rm-text rm-tiny');
                            const pt = (j) => [x0 + 10 + j * (84 / 39), y0 + 54 - market[j] * 22];
                            const line = stroke(g, poly(market.map((_, j) => pt(j))), 'rm-dim');
                            const trades = [];
                            for (let t = 0; t < n; t++) {
                                const j = 1 + Math.floor(r() * 38), mark = dot(g, pt(j)[0], pt(j)[1], 2.3, r() < buyShare ? 'rm-fill-acc' : 'rm-fill-alt');
                                mark.setAttribute('opacity', 0);
                                trades.push({ at: j / 39, mark });
                            }
                            const hold = el('g', { opacity: 0 }, g);
                            let at = x0 + 10;
                            mix.forEach((m, c) => { if (m > 0) box(hold, at, y0 + 61, Math.max(84 * m - 1, 0.5), 5, classes[c], 1); at += 84 * m; });
                            return { cell, line, trades, hold };
                        });
                        dot(g, 118, 262, 3, 'rm-fill-acc'); text(g, 126, 266, 'buy', 'rm-text rm-tiny');
                        dot(g, 166, 262, 3, 'rm-fill-alt'); text(g, 174, 266, 'sell', 'rm-text rm-tiny');
                        classes.forEach((c, i) => box(g, 222 + i * 9, 258, 8, 8, c, 1));
                        text(g, 254, 266, 'equity \u00b7 bonds \u00b7 cash held', 'rm-text rm-tiny');
                        const note = text(g, 240, 288, 'one market, twelve very different investors', 'rm-text-acc rm-tiny', 'middle');
                        return (p) => {
                            const time = seg(p, 0.3, 0.72);
                            cells.forEach((item, i) => {
                                show(item.cell, seg(p, 0.03 + i * 0.02, 0.07 + i * 0.02));
                                draw(item.line, time);
                                item.trades.forEach((trade) => show(trade.mark, time >= trade.at && time > 0 ? 1 : 0));
                                show(item.hold, seg(p, 0.75 + i * 0.008, 0.8 + i * 0.008));
                            });
                            show(note, seg(p, 0.88, 0.92));
                        };
                    }
                }
            ],
            // 04.2 Personalized investment decision making
            [
                {
                    caption: 'Give investors only what they like and one shock sinks them; give them only theory and they never follow it. Personalization sits in between.',
                    build(g) {
                        const spec = [
                            { cx: 85, title: 'preferences only', say: 'I like tech!', chips: ['TECH', 'TECH', 'TECH', 'TECH'], path: [[0, 238], [0.2, 228], [0.4, 216], [0.58, 204], [0.68, 240], [1, 245]], verdict: 'one shock sinks it', start: 0.03, sayFirst: true },
                            { cx: 395, title: 'theory only', say: 'Not for me\u2026', chips: ['BONDS', 'GLOBAL', 'REITS', 'VALUE'], path: [[0, 238], [0.5, 222], [1, 206]], verdict: 'plan never followed', start: 0.34, ignored: true },
                            { cx: 240, title: 'personalized', say: 'I\u2019ll take it', chips: ['TECH', 'TECH', 'BONDS', 'GLOBAL'], path: [[0, 238], [0.3, 227], [0.5, 222], [0.6, 228], [0.8, 214], [1, 204]], verdict: 'liked, and diversified', start: 0.64, best: true }
                        ].map((c) => {
                            const col = el('g', { opacity: 0 }, g);
                            if (c.best) box(col, c.cx - 68, 14, 136, 272, 'rm-acc', 8);
                            text(col, c.cx, 36, c.title, c.best ? 'rm-text-acc rm-strong' : 'rm-text rm-strong', 'middle');
                            dot(col, c.cx - 52, 62, 5);
                            el('path', { d: `M${c.cx - 58} 82 v-7 a6 6 0 0 1 12 0 v7 z`, class: 'rm-fill' }, col);
                            const bubble = el('g', { opacity: 0 }, col);
                            box(bubble, c.cx - 38, 54, 96, 24, c.best ? 'rm-acc' : 'rm-line', 10);
                            text(bubble, c.cx + 10, 70, c.say, 'rm-text rm-tiny', 'middle');
                            const chips = c.chips.map((name, i) => {
                                const chip = el('g', { opacity: 0 }, col);
                                box(chip, c.cx - 45, 94 + i * 23, 90, 19, name === 'TECH' ? 'rm-alt rm-thick' : 'rm-dim', 4);
                                text(chip, c.cx, 108 + i * 23, name, 'rm-text rm-tiny', 'middle');
                                return chip;
                            });
                            const line = stroke(col, poly(c.path.map(([t, y]) => [c.cx - 55 + t * 110, y])), c.best ? 'rm-acc rm-thick' : c.ignored ? 'rm-dim rm-dash' : 'rm-line rm-thick');
                            if (c.ignored) { line.removeAttribute('stroke-dasharray'); line.removeAttribute('pathLength'); }
                            const verdict = text(col, c.cx, 270, c.verdict, c.best ? 'rm-text-acc rm-tiny' : 'rm-text rm-tiny', 'middle');
                            return { ...c, col, bubble, chips, line, verdict };
                        });
                        return (p) => {
                            spec.forEach((c) => {
                                const t = c.start;
                                show(c.col, seg(p, t, t + 0.03));
                                const sayAt = c.sayFirst ? t + 0.02 : t + 0.13;
                                const chipAt = c.sayFirst ? t + 0.07 : t + 0.02;
                                show(c.bubble, seg(p, sayAt, sayAt + 0.04));
                                const fade = c.ignored ? 1 - 0.7 * seg(p, t + 0.18, t + 0.24) : 1;
                                c.chips.forEach((chip, i) => {
                                    const enter = ease(seg(p, chipAt + i * 0.02, chipAt + 0.06 + i * 0.02));
                                    show(chip, enter * fade);
                                    chip.setAttribute('transform', `translate(0 ${(1 - enter) * -10})`);
                                });
                                const run = seg(p, t + 0.18, t + 0.28);
                                if (c.ignored) show(c.line, run * 0.8); else draw(c.line, run);
                                show(c.verdict, seg(p, t + 0.26, t + 0.3));
                            });
                        };
                    }
                },
                {
                    caption: 'Recommendations weigh what an investor likes against what their portfolio is missing.',
                    build(g) {
                        const holdings = [[128, 74], [152, 104], [118, 112]];
                        holdings.forEach(([x, y]) => ln(g, 50, 150, x, y, 'rm-dim'));
                        el('ellipse', { cx: 134, cy: 96, rx: 40, ry: 34, class: 'rm-dim rm-dash' }, g);
                        holdings.forEach(([x, y]) => dot(g, x, y, 5.5));
                        text(g, 134, 50, 'holdings: one sector', 'rm-text rm-tiny', 'middle');
                        dot(g, 50, 150, 9);
                        text(g, 50, 176, 'investor', 'rm-text rm-tiny', 'middle');
                        ln(g, 322, 24, 340, 24, 'rm-line rm-thick'); text(g, 346, 28, 'fit', 'rm-text rm-tiny');
                        ln(g, 376, 24, 394, 24, 'rm-alt rm-thick'); text(g, 400, 28, 'diversifies', 'rm-text rm-tiny');
                        const fit = [0.9, 0.85, 0.4, 0.6, 0.3, 0.7], div = [0.1, 0.15, 0.9, 0.7, 0.8, 0.5];
                        const chosen = [2, 3, 5];
                        const rows = fit.map((f, i) => {
                            const y = 52 + i * 32;
                            return {
                                i, y, picked: chosen.includes(i),
                                link: stroke(g, `M59 150 L292 ${y}`, 'rm-dim'),
                                hot: stroke(g, `M59 150 L292 ${y}`, 'rm-acc'),
                                node: dot(g, 300, y, 6),
                                fit: ln(g, 322, y - 4, 322, y - 4, 'rm-line rm-thick'),
                                div: ln(g, 322, y + 5, 322, y + 5, 'rm-alt rm-thick'),
                                tag: text(g, 456, y + 4, 'pick', 'rm-text-acc rm-tiny', 'end')
                            };
                        });
                        text(g, 30, 258, 'portfolio diversification', 'rm-text rm-tiny');
                        ln(g, 30, 274, 450, 274, 'rm-dim rm-heavy');
                        const meter = ln(g, 30, 274, 30, 274, 'rm-acc rm-heavy');
                        const percent = text(g, 450, 258, '', 'rm-text-acc rm-tiny', 'end');
                        return (p) => {
                            rows.forEach((row) => {
                                draw(row.link, seg(p, 0.1 + row.i * 0.02, 0.24 + row.i * 0.02));
                                show(row.node, seg(p, 0.06 + row.i * 0.02, 0.12 + row.i * 0.02));
                                const grow = ease(seg(p, 0.28, 0.5));
                                row.fit.setAttribute('x2', 322 + 60 * fit[row.i] * grow);
                                row.div.setAttribute('x2', 322 + 60 * div[row.i] * grow);
                                const pick = row.picked ? seg(p, 0.58 + chosen.indexOf(row.i) * 0.05, 0.66 + chosen.indexOf(row.i) * 0.05) : 0;
                                draw(row.hot, pick);
                                row.node.setAttribute('class', pick > 0.9 ? 'rm-fill-acc' : 'rm-fill');
                                show(row.tag, pick > 0.9 ? 1 : 0);
                            });
                            const level = lerp(0.28, 0.76, ease(seg(p, 0.7, 0.9))) * seg(p, 0.04, 0.12);
                            meter.setAttribute('x2', 30 + 420 * level);
                            percent.textContent = `${Math.round(level * 100)}%`;
                        };
                    }
                },
                {
                    caption: 'Different goals and preferences in, a different diversified portfolio out.',
                    build(g) {
                        const who = text(g, 30, 50, 'Investor A', 'rm-text rm-strong');
                        const sliders = ['risk tolerance', 'horizon', 'liquidity need'].map((label, i) => {
                            const y = 96 + i * 56;
                            text(g, 30, y - 13, label, 'rm-text rm-tiny');
                            ln(g, 30, y, 180, y, 'rm-dim rm-thick');
                            return { fill: ln(g, 30, y, 30, y, 'rm-line rm-thick'), knob: dot(g, 30, y, 7) };
                        });
                        const link = stroke(g, 'M190 152 L206 152', 'rm-dim'), link2 = stroke(g, 'M266 152 L282 152', 'rm-dim');
                        el('circle', { cx: 236, cy: 152, r: 30, class: 'rm-line' }, g);
                        text(g, 236, 156, 'optimize', 'rm-text rm-tiny', 'middle');
                        ln(g, 286, 238, 456, 238, 'rm-dim');
                        const names = ['Equity', 'Bonds', 'Real', 'Cash'];
                        const bars = names.map((name, i) => {
                            text(g, 309 + i * 42, 256, name, 'rm-text rm-tiny', 'middle');
                            return { rect: box(g, 294 + i * 42, 238, 30, 0, i === 0 ? 'rm-fill-acc' : 'rm-fill', 3), value: text(g, 309 + i * 42, 0, '', 'rm-text rm-tiny', 'middle') };
                        });
                        const profiles = [[0.82, 0.75, 0.2], [0.25, 0.35, 0.8]];
                        const weights = (s) => {
                            const raw = [0.15 + s[0] * 0.9, 0.9 - s[0] * 0.6, 0.1 + s[1] * 0.5, 0.05 + s[2] * 0.5];
                            const sum = raw.reduce((a, b) => a + b, 0);
                            return raw.map((v) => v / sum);
                        };
                        return (p) => {
                            const intro = ease(seg(p, 0.06, 0.3)), swap = ease(seg(p, 0.52, 0.76));
                            const state = profiles[0].map((v, i) => lerp(lerp(0.5, v, intro), profiles[1][i], swap));
                            sliders.forEach((slider, i) => {
                                const x = 30 + 150 * state[i];
                                slider.knob.setAttribute('cx', x);
                                slider.fill.setAttribute('x2', x);
                            });
                            who.textContent = swap > 0.5 ? 'Investor B' : 'Investor A';
                            draw(link, seg(p, 0.1, 0.18));
                            draw(link2, seg(p, 0.16, 0.24));
                            const grow = seg(p, 0.2, 0.34);
                            weights(state).forEach((w, i) => {
                                const h = w * 300 * grow;
                                set(bars[i].rect, { y: 238 - h, height: h });
                                set(bars[i].value, { y: 232 - h });
                                bars[i].value.textContent = `${Math.round(w * 100)}%`;
                                show(bars[i].value, grow);
                            });
                        };
                    }
                }
            ]
        ]
    };

    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let panels = [];
    let frame = null;
    let last = 0;
    let observer = null;

    const render = (panel) => {
        const p = clamp(panel.elapsed / DURATION);
        panel.update(p);
        show(panel.group, reduced ? 1 : Math.min(seg(p, 0, 0.04), 1 - seg(p, 0.96, 1)));
    };

    const setScene = (panel, index, elapsed = 0) => {
        panel.index = (index + panel.scenes.length) % panel.scenes.length;
        panel.elapsed = reduced ? DURATION * 0.93 : elapsed;
        panel.layer.innerHTML = '';
        panel.group = el('g', {}, panel.layer);
        panel.update = panel.scenes[panel.index].build(panel.group);
        panel.caption.textContent = panel.scenes[panel.index].caption;
        panel.dots.forEach((item, i) => item.setAttribute('aria-current', i === panel.index ? 'true' : 'false'));
        (panel.steps || []).forEach((item, i) => item.setAttribute('aria-current', i === panel.scenes[panel.index].sub ? 'true' : 'false'));
        render(panel);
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

    const mount = (figure, order) => {
        // data-sub="all" (home page): one card per research area that plays
        // every subtheme's scenes in turn and lists the subthemes as steps.
        const themeMode = figure.dataset.sub === 'all';
        const groups = scenes[figure.dataset.theme] || [];
        const list = themeMode
            ? groups.flatMap((group, sub) => group.map((scene) => ({ ...scene, sub })))
            : groups[Number(figure.dataset.sub)];
        if (!list || !list.length) { figure.remove(); return; }
        let subTitles = [];
        if (themeMode) { try { subTitles = JSON.parse(figure.dataset.subs || '[]'); } catch (error) { subTitles = []; } }
        figure.innerHTML = themeMode ? `
            <svg viewBox="0 0 480 300" role="img" aria-label="Animated illustration"><g class="research-motion-layer"></g></svg>
            <figcaption>
                <p class="research-motion-title"><span></span><strong></strong></p>
                <p class="research-motion-statement"></p>
                <ol class="research-motion-steps">
                    ${groups.map((_, i) => `<li><button type="button" class="research-motion-step"></button></li>`).join('')}
                </ol>
                <p class="research-motion-caption" hidden></p>
                <span class="research-motion-controls">
                    <button type="button" class="research-motion-toggle" aria-label="Pause animation">&#10074;&#10074;</button>
                </span>
            </figcaption>` : `
            <svg viewBox="0 0 480 300" role="img" aria-label="Animated illustration"><g class="research-motion-layer"></g></svg>
            <figcaption>
                <p class="research-motion-title"><span></span><strong></strong></p>
                <p class="research-motion-caption"></p>
                <span class="research-motion-controls">
                    ${list.map((_, i) => `<button type="button" class="research-motion-dot" aria-label="Show scene ${i + 1}"></button>`).join('')}
                    <button type="button" class="research-motion-toggle" aria-label="Pause animation">&#10074;&#10074;</button>
                </span>
            </figcaption>`;
        figure.querySelector('.research-motion-title span').textContent = figure.dataset.label || '';
        figure.querySelector('.research-motion-title strong').textContent = figure.dataset.title || '';
        const panel = {
            figure, scenes: list, index: 0, elapsed: 0, paused: reduced, visible: false,
            layer: figure.querySelector('.research-motion-layer'),
            caption: figure.querySelector('.research-motion-caption'),
            dots: [...figure.querySelectorAll('.research-motion-dot')],
            steps: [...figure.querySelectorAll('.research-motion-step')]
        };
        if (themeMode) {
            figure.querySelector('.research-motion-statement').textContent = figure.dataset.statement || '';
            panel.steps.forEach((step, i) => {
                step.textContent = subTitles[i] || `Topic ${i + 1}`;
                step.addEventListener('click', () => setScene(panel, list.findIndex((scene) => scene.sub === i)));
            });
        }
        const toggle = figure.querySelector('.research-motion-toggle');
        const syncToggle = () => {
            toggle.innerHTML = panel.paused ? '&#9654;' : '&#10074;&#10074;';
            toggle.setAttribute('aria-label', panel.paused ? 'Play animation' : 'Pause animation');
        };
        toggle.addEventListener('click', () => {
            panel.paused = !panel.paused;
            if (!panel.paused && panel.elapsed >= DURATION * 0.93) panel.elapsed = 0;
            syncToggle();
        });
        panel.dots.forEach((item, i) => item.addEventListener('click', () => setScene(panel, i)));
        syncToggle();
        // Neighbouring cards start out of phase so they do not all switch at once.
        setScene(panel, 0, (order % 3) * 900);
        figure._researchMotion = panel;
        panels.push(panel);
        if (observer) observer.observe(figure);
        else panel.visible = true;
    };

    // Captions differ in length from scene to scene. Reserve room for the
    // longest one so a card keeps the same height through the whole loop:
    // side-by-side cards share one height, stacked cards (phones) each keep their own.
    const fitCaptions = () => {
        const live = panels.filter((panel) => panel.figure.isConnected);
        const heights = live.map((panel) => {
            const shown = panel.caption.textContent;
            panel.caption.style.minHeight = '';
            let tallest = 0;
            panel.scenes.forEach((scene) => {
                panel.caption.textContent = scene.caption;
                tallest = Math.max(tallest, Math.ceil(panel.caption.getBoundingClientRect().height));
            });
            panel.caption.textContent = shown;
            return tallest;
        });
        const shared = window.matchMedia('(min-width: 901px)').matches ? Math.max(0, ...heights) : 0;
        live.forEach((panel, i) => { panel.caption.style.minHeight = `${shared || heights[i]}px`; });
    };
    let fitTimer = null;
    let fitBound = false;
    const scheduleFit = () => {
        clearTimeout(fitTimer);
        fitTimer = setTimeout(fitCaptions, 120);
    };
    // Refit whenever a card's width changes (window resize, rotation, layout
    // breakpoints). The fit only changes heights, so it cannot retrigger itself.
    const widths = new WeakMap();
    const sizeObserver = 'ResizeObserver' in window ? new ResizeObserver((entries) => {
        let changed = false;
        entries.forEach((entry) => {
            const width = Math.round(entry.contentRect.width);
            if (widths.get(entry.target) !== width) { widths.set(entry.target, width); changed = true; }
        });
        if (changed) scheduleFit();
    }) : null;

    return {
        // Drawing helpers shared with research-overview.js.
        kit: { el, clamp, seg, ease, lerp, show, set, text, ln, box, dot, stroke, draw, poly, walk, scenes },
        mountAll(root) {
            if (!observer && 'IntersectionObserver' in window) {
                observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
                    if (entry.target._researchMotion) entry.target._researchMotion.visible = entry.isIntersecting;
                }), { rootMargin: '80px' });
            }
            root.querySelectorAll('.research-motion').forEach(mount);
            fitCaptions();
            if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitCaptions);
            if (sizeObserver) root.querySelectorAll('.research-motion').forEach((figure) => sizeObserver.observe(figure));
            if (!fitBound) {
                fitBound = true;
                window.addEventListener('resize', scheduleFit);
            }
            if (!frame && panels.length) { last = performance.now(); frame = requestAnimationFrame(tick); }
        }
    };
})();
