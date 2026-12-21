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

    const scenes = {
        llms: [
            // 01.1 Understanding LLM behavior
            [
                {
                    caption: 'Balanced evidence in, a tilted verdict out: repeated runs reveal an LLM\u2019s investment bias.',
                    build(g) {
                        box(g, 24, 40, 120, 150);
                        text(g, 84, 208, '3 bullish \u00b7 3 bearish', 'rm-text rm-tiny', 'middle');
                        const rows = [];
                        for (let i = 0; i < 6; i++) {
                            const y = 58 + i * 22;
                            const row = el('g', { opacity: 0 }, g);
                            text(row, 34, y + 4, i % 2 ? '\u2212' : '+', 'rm-text');
                            ln(row, 50, y, 92 + ((i * 29) % 40), y);
                            rows.push(row);
                        }
                        const link1 = stroke(g, 'M148 115 L186 115', 'rm-dim');
                        el('circle', { cx: 215, cy: 115, r: 26, class: 'rm-line' }, g);
                        text(g, 215, 120, 'LLM', 'rm-text rm-strong', 'middle');
                        const link2 = stroke(g, 'M243 115 L286 115', 'rm-dim');
                        const pulse = dot(g, 0, 115, 3.5);
                        el('path', { d: 'M310 130 A62 62 0 0 1 434 130', class: 'rm-line' }, g);
                        for (let i = 0; i <= 6; i++) {
                            const a = Math.PI * (1 - i / 6);
                            ln(g, 372 + 62 * Math.cos(a), 130 - 62 * Math.sin(a), 372 + 54 * Math.cos(a), 130 - 54 * Math.sin(a), 'rm-dim');
                        }
                        text(g, 306, 148, 'SELL', 'rm-text rm-tiny', 'middle');
                        text(g, 438, 148, 'BUY', 'rm-text rm-tiny', 'middle');
                        const needle = ln(g, 372, 130, 372, 80, 'rm-acc rm-thick');
                        dot(g, 372, 130, 4.5, 'rm-fill-acc');
                        ln(g, 298, 262, 446, 262, 'rm-dim');
                        const heights = [6, 10, 20, 44, 62];
                        const bars = heights.map((h, i) => box(g, 302 + i * 29, 262, 24, 0, i > 2 ? 'rm-fill-acc' : 'rm-fill', 2));
                        const label = text(g, 372, 282, 'verdicts over 100 runs', 'rm-text rm-tiny', 'middle');
                        return (p) => {
                            rows.forEach((row, i) => show(row, seg(p, 0.03 + i * 0.03, 0.08 + i * 0.03)));
                            draw(link1, seg(p, 0.24, 0.3));
                            draw(link2, seg(p, 0.32, 0.38));
                            const travel = seg(p, 0.26, 0.4);
                            pulse.setAttribute('cx', lerp(148, 286, travel));
                            show(pulse, travel > 0 && travel < 1 ? 1 : 0);
                            const settle = ease(seg(p, 0.4, 0.62));
                            const angle = (36 * settle + 6 * Math.sin(p * 60) * (1 - settle) * seg(p, 0.38, 0.42)) * Math.PI / 180;
                            set(needle, { x2: 372 + 50 * Math.sin(angle), y2: 130 - 50 * Math.cos(angle) });
                            bars.forEach((bar, i) => {
                                const h = heights[i] * ease(seg(p, 0.62 + i * 0.03, 0.82 + i * 0.03));
                                set(bar, { y: 262 - h, height: h });
                            });
                            show(label, seg(p, 0.6, 0.66));
                        };
                    }
                },
                {
                    caption: 'A fluent summary can drop the caveats that mattered, and flip the decision.',
                    build(g) {
                        box(g, 24, 30, 170, 190);
                        text(g, 109, 240, 'full analysis', 'rm-text rm-tiny', 'middle');
                        const risk = [2, 5, 7];
                        const lines = [];
                        for (let i = 0; i < 9; i++) {
                            const y = 50 + i * 19;
                            lines.push({ y, isRisk: risk.includes(i), node: ln(g, 38, y, 120 + ((i * 47) % 58), y, risk.includes(i) ? 'rm-acc rm-word' : 'rm-line rm-word') });
                        }
                        const hold = text(g, 109, 266, 'decision: HOLD', 'rm-text rm-strong', 'middle');
                        const link = stroke(g, 'M202 120 L290 120', 'rm-dim');
                        const label = text(g, 246, 110, 'summarize', 'rm-text rm-tiny', 'middle');
                        text(g, 378, 62, 'LLM summary', 'rm-text rm-tiny', 'middle');
                        box(g, 300, 72, 156, 96);
                        const short = [0, 1, 2, 3].map((i) => ln(g, 314, 92 + i * 19, 400 + ((i * 31) % 40), 92 + i * 19, 'rm-line rm-word'));
                        const lost = risk.map(() => dot(g, 0, 0, 3.5, 'rm-fill-acc'));
                        const note = text(g, 378, 190, 'risk caveats dropped', 'rm-text-acc rm-tiny', 'middle');
                        const buy = text(g, 378, 266, 'decision: BUY', 'rm-text-acc rm-strong', 'middle');
                        return (p) => {
                            lines.forEach((line, i) => show(line.node, seg(p, 0.03 + i * 0.025, 0.08 + i * 0.025) * (line.isRisk ? 1 : 0.55)));
                            show(hold, seg(p, 0.3, 0.36));
                            draw(link, seg(p, 0.34, 0.42));
                            show(label, seg(p, 0.34, 0.4));
                            short.forEach((line, i) => {
                                const enter = ease(seg(p, 0.44 + i * 0.04, 0.54 + i * 0.04));
                                show(line, enter * 0.55);
                                line.setAttribute('transform', `translate(${(1 - enter) * -24} 0)`);
                            });
                            lost.forEach((node, k) => {
                                const travel = seg(p, 0.42 + k * 0.04, 0.58 + k * 0.04);
                                set(node, { cx: lerp(190, 262, travel), cy: lerp(lines[risk[k]].y, 150 + k * 22, travel) });
                                show(node, travel > 0 ? 1 - travel : 0);
                            });
                            show(note, seg(p, 0.64, 0.72));
                            show(buy, seg(p, 0.76, 0.84));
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
                    caption: 'Retrieval benchmarks check whether the evidence a model fetches is the evidence an expert would use.',
                    build(g) {
                        const query = el('g', {}, g);
                        box(query, 24, 20, 432, 34);
                        text(query, 38, 42, 'Q', 'rm-text rm-strong');
                        ln(query, 60, 37, 300, 37, 'rm-line rm-word');
                        text(g, 345, 72, 'relevance', 'rm-text rm-tiny', 'middle');
                        const scores = [0.35, 0.9, 0.2, 0.75, 0.5, 0.82];
                        const top = [1, 5, 3], gold = [1, 3, 4];
                        const rows = scores.map((score, i) => {
                            const y = 92 + i * 28;
                            const row = el('g', {}, g);
                            box(row, 24, y - 11, 250, 22, 'rm-dim', 4);
                            ln(row, 36, y, 130 + ((i * 53) % 110), y, 'rm-line rm-word');
                            ln(row, 290, y, 400, y, 'rm-dim rm-thick');
                            const hit = top.includes(i) && gold.includes(i);
                            return {
                                i, score, row,
                                fill: ln(row, 290, y, 290, y, 'rm-line rm-thick'),
                                pick: box(g, 24, y - 11, 250, 22, 'rm-line', 4),
                                mark: text(g, 424, y + 4, top.includes(i) ? (hit ? '\u2713' : '\u00d7') : '\u25cb', hit || !top.includes(i) ? 'rm-text-acc rm-strong' : 'rm-text rm-strong', 'middle')
                            };
                        });
                        const metric = text(g, 456, 284, 'Recall@3  0.00', 'rm-text-acc rm-strong', 'end');
                        text(g, 24, 284, '\u2713 expert evidence found   \u25cb missed', 'rm-text rm-tiny');
                        return (p) => {
                            show(query, seg(p, 0.02, 0.08));
                            rows.forEach((item) => {
                                show(item.row, seg(p, 0.08 + item.i * 0.02, 0.14 + item.i * 0.02));
                                item.fill.setAttribute('x2', 290 + 110 * item.score * ease(seg(p, 0.2, 0.44)));
                                show(item.pick, top.includes(item.i) ? seg(p, 0.5, 0.56) : 0);
                                const isMiss = !top.includes(item.i);
                                show(item.mark, isMiss ? (gold.includes(item.i) ? seg(p, 0.7, 0.76) : 0) : seg(p, 0.6 + top.indexOf(item.i) * 0.03, 0.64 + top.indexOf(item.i) * 0.03));
                            });
                            metric.textContent = `Recall@3  ${(0.67 * ease(seg(p, 0.72, 0.88))).toFixed(2)}`;
                            show(metric, seg(p, 0.7, 0.74));
                        };
                    }
                }
            ],
            // 01.3 LLM-based strategies and advisors
            [
                {
                    caption: 'From text to alpha: signals read from filings and analyst reports become positions.',
                    build(g) {
                        box(g, 24, 36, 140, 210);
                        text(g, 94, 266, 'filings \u00b7 reports', 'rm-text rm-tiny', 'middle');
                        const r = rng(5);
                        const picks = [];
                        for (let row = 0; row < 8; row++) {
                            let x = 36, index = 0;
                            const y = 56 + row * 25;
                            while (x < 130) {
                                const w = Math.min(16 + r() * 30, 152 - x);
                                const word = ln(g, x, y, x + w, y, 'rm-line rm-word');
                                if (row % 2 === 1 && index === 1) picks.push({ word, x: x + w / 2, y });
                                x += w + 8;
                                index++;
                            }
                        }
                        const series = walk(60, 9, 0.12);
                        const point = (i) => [196 + i * (260 / 59), 232 - series[i] * 170];
                        ln(g, 196, 244, 456, 244, 'rm-dim');
                        ln(g, 196, 44, 196, 244, 'rm-dim');
                        text(g, 456, 34, 'portfolio value', 'rm-text rm-tiny', 'end');
                        const price = stroke(g, poly(series.map((_, i) => point(i))));
                        const at = [0.14, 0.38, 0.6, 0.82];
                        const signals = picks.slice(0, 4).map((pick, i) => {
                            const target = point(Math.round(at[i] * 59));
                            return {
                                pick, target, time: 0.15 + 0.7 * at[i],
                                bead: dot(g, 0, 0, 3.5, 'rm-fill-acc'),
                                marker: el('path', { d: `M${target[0]} ${target[1] + 9} l6 11 h-12 z`, class: 'rm-fill-acc', opacity: 0 }, g)
                            };
                        });
                        return (p) => {
                            draw(price, seg(p, 0.15, 0.85));
                            signals.forEach((signal) => {
                                signal.pick.word.setAttribute('class', p > signal.time - 0.12 ? 'rm-acc rm-word' : 'rm-line rm-word');
                                const travel = ease(seg(p, signal.time - 0.1, signal.time));
                                set(signal.bead, { cx: lerp(signal.pick.x, signal.target[0], travel), cy: lerp(signal.pick.y, signal.target[1] + 14, travel) - 30 * Math.sin(Math.PI * travel) });
                                show(signal.bead, travel > 0 && travel < 1 ? 1 : 0);
                                show(signal.marker, seg(p, signal.time, signal.time + 0.02));
                            });
                        };
                    }
                },
                {
                    caption: 'An LLM as risk manager: it screens out statistically strong but meaningless market links.',
                    build(g) {
                        text(g, 24, 30, 'lead \u2192 lag', 'rm-text rm-tiny');
                        text(g, 150, 30, 'corr.', 'rm-text rm-tiny', 'middle');
                        text(g, 210, 30, 'LLM', 'rm-text rm-tiny', 'middle');
                        const pairs = [['M1', 'M4', 0.82, true], ['M2', 'M7', 0.9, false], ['M3', 'M5', 0.7, false], ['M6', 'M2', 0.76, true], ['M8', 'M1', 0.86, false]];
                        const rows = pairs.map(([a, b, corr, keep], i) => {
                            const y = 58 + i * 36;
                            const row = el('g', {}, g);
                            text(row, 24, y + 4, `${a} \u2192 ${b}`, 'rm-text');
                            ln(row, 110, y, 190, y, 'rm-dim rm-thick');
                            return {
                                i, corr, keep, row,
                                fill: ln(row, 110, y, 110, y, 'rm-line rm-thick'),
                                mark: text(g, 210, y + 5, keep ? '\u2713' : '\u00d7', keep ? 'rm-text-acc rm-strong' : 'rm-text rm-strong', 'middle')
                            };
                        });
                        ln(g, 254, 232, 456, 232, 'rm-dim');
                        ln(g, 254, 44, 254, 232, 'rm-dim');
                        text(g, 456, 34, 'strategy P&L', 'rm-text rm-tiny', 'end');
                        const raw = walk(50, 3, -0.02), kept = walk(50, 12, 0.3);
                        const all = stroke(g, poly(raw.map((v, i) => [254 + i * (190 / 49), 190 - v * 70])), 'rm-line');
                        const filtered = stroke(g, poly(kept.map((v, i) => [254 + i * (190 / 49), 220 - v * 160])), 'rm-acc rm-thick');
                        const tagAll = text(g, 264, 74, 'all pairs', 'rm-text rm-tiny');
                        const tagKept = text(g, 264, 58, 'LLM-filtered', 'rm-text-acc rm-tiny');
                        return (p) => {
                            rows.forEach((item) => {
                                const verdict = seg(p, 0.34 + item.i * 0.04, 0.38 + item.i * 0.04);
                                show(item.row, seg(p, 0.03 + item.i * 0.03, 0.09 + item.i * 0.03) * (item.keep ? 1 : 1 - 0.6 * verdict));
                                item.fill.setAttribute('x2', 110 + 80 * item.corr * ease(seg(p, 0.14, 0.3)));
                                show(item.mark, verdict);
                            });
                            draw(all, seg(p, 0.56, 0.88));
                            draw(filtered, seg(p, 0.56, 0.88));
                            show(tagAll, seg(p, 0.86, 0.92));
                            show(tagKept, seg(p, 0.86, 0.92));
                        };
                    }
                }
            ]
        ],
        decisions: [
            // 02.1 Decision-focused learning
            [
                {
                    caption: 'A smaller forecast error does not mean a better decision: the model with lower MSE picks the wrong asset.',
                    build(g) {
                        text(g, 240, 18, '\u25cb true return   \u25cf predicted', 'rm-text rm-tiny', 'middle');
                        const truth = [0.75, 0.62, 0.4, 0.25];
                        const Y = (v) => 222 - v * 170;
                        const models = [
                            { x0: 30, name: 'Model A', pred: [0.6, 0.68, 0.42, 0.24], mse: 0.007, pick: 1, good: false, start: 0.18 },
                            { x0: 262, name: 'Model B', pred: [0.95, 0.82, 0.6, 0.45], mse: 0.04, pick: 0, good: true, start: 0.32 }
                        ].map((m) => {
                            const X = (i) => m.x0 + 34 + i * 42;
                            text(g, m.x0, 44, m.name, 'rm-text rm-strong');
                            ln(g, m.x0, 226, m.x0 + 188, 226, 'rm-dim');
                            const cls = m.good ? 'rm-fill-acc' : 'rm-fill';
                            const items = truth.map((t, i) => {
                                text(g, X(i), 242, `${i + 1}`, 'rm-text rm-tiny', 'middle');
                                return {
                                    real: el('circle', { cx: X(i), cy: Y(t), r: 5.5, class: 'rm-line', opacity: 0 }, g),
                                    gap: ln(g, X(i), Y(t), X(i), Y(t), m.good ? 'rm-acc' : 'rm-line'),
                                    guess: dot(g, X(i), Y(t), 5, cls)
                                };
                            });
                            const best = text(g, X(0) - 12, Y(truth[0]) + 4, 'best', 'rm-text rm-tiny', 'end');
                            return {
                                ...m, items, best,
                                frame: box(g, X(m.pick) - 17, 52, 34, 196, m.good ? 'rm-acc rm-thick' : 'rm-line rm-thick', 6),
                                error: text(g, m.x0, 268, '', 'rm-text rm-tiny'),
                                verdict: text(g, m.x0, 286, m.good ? 'picks asset 1  \u2713 right' : 'picks asset 2  \u00d7 wrong', m.good ? 'rm-text-acc rm-tiny' : 'rm-text rm-tiny')
                            };
                        });
                        return (p) => {
                            models.forEach((m) => {
                                const drop = ease(seg(p, m.start, m.start + 0.14));
                                m.items.forEach((item, i) => {
                                    show(item.real, seg(p, 0.03 + i * 0.02, 0.09 + i * 0.02));
                                    const y = lerp(Y(truth[i]), Y(m.pred[i]), drop);
                                    item.guess.setAttribute('cy', y);
                                    item.gap.setAttribute('y2', y);
                                    show(item.guess, seg(p, m.start - 0.02, m.start));
                                });
                                show(m.best, seg(p, 0.1, 0.16));
                                m.error.textContent = `MSE ${(m.mse * ease(seg(p, 0.48, 0.6))).toFixed(3)}  (${m.good ? 'larger' : 'smaller'})`;
                                show(m.error, seg(p, 0.46, 0.5));
                                show(m.frame, seg(p, 0.64, 0.7));
                                show(m.verdict, seg(p, 0.74, 0.82));
                            });
                        };
                    }
                },
                {
                    caption: 'Only the part of a prediction error that lies along the feasible set moves the optimal portfolio.',
                    build(g) {
                        const d = [0.857, -0.514], n = [0.514, 0.857], m = [230, 135];
                        const at = (par, perp) => [m[0] + par * d[0] + perp * n[0], m[1] + par * d[1] + perp * n[1]];
                        const a = at(-150, 0), b = at(150, 0), c0 = at(0, 50);
                        const line = stroke(g, `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`);
                        text(g, 40, 242, 'feasible portfolios', 'rm-text rm-tiny');
                        const rings = el('g', { opacity: 0 }, g);
                        const outer = el('circle', { class: 'rm-dim' }, rings);
                        const inner = el('circle', { class: 'rm-dim' }, rings);
                        el('circle', { cx: c0[0], cy: c0[1], r: 4.5, class: 'rm-line' }, rings);
                        text(rings, c0[0] - 10, c0[1] + 4, 'true returns', 'rm-text rm-tiny', 'end');
                        const error = ln(rings, c0[0], c0[1], c0[0], c0[1], 'rm-line rm-thick');
                        const guess = dot(rings, 0, 0, 4.5);
                        const regret = ln(rings, m[0], m[1], m[0], m[1], 'rm-acc rm-heavy');
                        el('circle', { cx: m[0], cy: m[1], r: 4.5, class: 'rm-line' }, rings);
                        const best = dot(rings, 0, 0, 5.5);
                        const bestLabel = text(rings, 0, 0, 'chosen portfolio', 'rm-text rm-tiny', 'end');
                        const noteA = text(g, 300, 238, 'error A: same decision', 'rm-text rm-tiny');
                        const noteB = text(g, 300, 258, 'error B: regret', 'rm-text-acc rm-tiny');
                        return (p) => {
                            draw(line, seg(p, 0.02, 0.14));
                            show(rings, seg(p, 0.1, 0.2));
                            const perp = 30 * (ease(seg(p, 0.26, 0.42)) - ease(seg(p, 0.5, 0.58)));
                            const par = 80 * ease(seg(p, 0.62, 0.82));
                            const c = at(par, 50 + perp), opt = at(par, 0), radius = 50 + perp;
                            set(outer, { cx: c[0], cy: c[1], r: radius });
                            set(inner, { cx: c[0], cy: c[1], r: radius * 0.55 });
                            set(guess, { cx: c[0], cy: c[1] });
                            set(error, { x2: c[0], y2: c[1], class: par > 1 ? 'rm-acc rm-thick' : 'rm-line rm-thick' });
                            set(best, { cx: opt[0], cy: opt[1], class: par > 1 ? 'rm-fill-acc' : 'rm-fill' });
                            set(regret, { x2: opt[0], y2: opt[1] });
                            set(bestLabel, { x: opt[0] - 12, y: opt[1] - 8 });
                            show(noteA, seg(p, 0.36, 0.44) * (p > 0.6 ? 0.45 : 1));
                            show(noteB, seg(p, 0.74, 0.82));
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
                    caption: 'Multistage planning: the allocation adapts as uncertain futures unfold.',
                    build(g) {
                        const xs = [36, 136, 236, 336, 436];
                        const nodeY = (level, i) => 122 + (i - (Math.pow(2, level) - 1) / 2) * (190 / Math.pow(2, level));
                        const curveTo = (level, y, cy) => `C${xs[level] + 50} ${y} ${xs[level + 1] - 50} ${cy} ${xs[level + 1]} ${cy}`;
                        const edges = [], nodes = [];
                        for (let level = 0; level < 5; level++) {
                            text(g, xs[level], 238, level === 0 ? 'today' : `t = ${level}`, 'rm-text rm-tiny', 'middle');
                            for (let i = 0; i < Math.pow(2, level); i++) {
                                const y = nodeY(level, i);
                                if (level < 4) {
                                    for (const child of [2 * i, 2 * i + 1]) edges.push({ level, path: stroke(g, `M${xs[level]} ${y} ${curveTo(level, y, nodeY(level + 1, child))}`, 'rm-dim') });
                                }
                                nodes.push({ level, node: dot(g, xs[level], y, level === 4 ? 2.5 : 4) });
                            }
                        }
                        const route = [0, 1, 2, 5, 11];
                        let d = `M${xs[0]} ${nodeY(0, 0)}`;
                        for (let level = 0; level < 4; level++) d += ` ${curveTo(level, nodeY(level, route[level]), nodeY(level + 1, route[level + 1]))}`;
                        const best = stroke(g, d, 'rm-acc rm-thick');
                        const stops = route.map((index, level) => dot(g, xs[level], nodeY(level, index), 5.5, 'rm-fill-acc'));
                        const mix = [[0.6, 0.3, 0.1], [0.5, 0.32, 0.18], [0.42, 0.3, 0.28], [0.32, 0.36, 0.32], [0.22, 0.4, 0.38]];
                        const bars = mix.map((weights, level) => {
                            const bar = el('g', { opacity: 0 }, g);
                            let x = xs[level] - 26;
                            weights.forEach((w, k) => {
                                box(bar, x, 250, 52 * w - 1, 12, ['rm-fill-acc', 'rm-fill', 'rm-fill-alt'][k], 1);
                                x += 52 * w;
                            });
                            return bar;
                        });
                        const legend = text(g, 240, 284, 'equity \u00b7 bonds \u00b7 cash along the chosen path', 'rm-text rm-tiny', 'middle');
                        return (p) => {
                            edges.forEach((edge) => draw(edge.path, seg(p, 0.04 + edge.level * 0.1, 0.16 + edge.level * 0.1)));
                            nodes.forEach((item) => show(item.node, seg(p, 0.02 + item.level * 0.1, 0.08 + item.level * 0.1) * 0.8));
                            const run = seg(p, 0.52, 0.84);
                            draw(best, run);
                            stops.forEach((stop, level) => show(stop, run > 0 && run >= level / 4 - 0.01 ? 1 : 0));
                            bars.forEach((bar, level) => show(bar, run > 0 ? (level === 0 ? 1 : seg(run, level / 4 - 0.08, level / 4)) : 0));
                            show(legend, seg(p, 0.54, 0.6));
                        };
                    }
                },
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
                    caption: 'Learned stock representations place similar companies together, so a theme can be searched like a query.',
                    build(g) {
                        const r = rng(31);
                        const gauss = () => (r() + r() + r() - 1.5) / 1.5;
                        const centers = [[120, 100], [355, 95], [235, 195]];
                        const names = ['semiconductors', 'banks', 'energy'];
                        const stocks = [];
                        for (let i = 0; i < 36; i++) {
                            const k = i % 3;
                            stocks.push({ k, from: [40 + r() * 400, 40 + r() * 210], to: [centers[k][0] + gauss() * 85, centers[k][1] + gauss() * 58] });
                        }
                        const query = stocks[0];
                        const near = stocks.filter((s) => s.k === 0 && s !== query)
                            .sort((a, b) => Math.hypot(a.to[0] - query.to[0], a.to[1] - query.to[1]) - Math.hypot(b.to[0] - query.to[0], b.to[1] - query.to[1])).slice(0, 4);
                        const links = near.map((s) => stroke(g, `M${query.to[0]} ${query.to[1]} L${s.to[0]} ${s.to[1]}`, 'rm-acc'));
                        stocks.forEach((s) => { s.node = dot(g, 0, 0, 4); });
                        const ring = el('circle', { cx: query.to[0], cy: query.to[1], r: 10, class: 'rm-acc rm-thick' }, g);
                        const labels = names.map((name, k) => text(g, centers[k][0], centers[k][1] + 76, name, 'rm-text rm-tiny', 'middle'));
                        const tag = text(g, query.to[0], query.to[1] - 16, 'query', 'rm-text-acc rm-tiny', 'middle');
                        return (p) => {
                            const move = ease(seg(p, 0.16, 0.5));
                            stocks.forEach((s, i) => {
                                set(s.node, { cx: lerp(s.from[0], s.to[0], move), cy: lerp(s.from[1], s.to[1], move) });
                                show(s.node, seg(p, 0.02 + (i % 12) * 0.008, 0.08 + (i % 12) * 0.008) * 0.85);
                                s.node.setAttribute('class', (near.includes(s) && p > 0.78) || (s === query && p > 0.6) ? 'rm-fill-acc' : 'rm-fill');
                            });
                            labels.forEach((label, k) => show(label, seg(p, 0.5 + k * 0.03, 0.56 + k * 0.03)));
                            show(ring, seg(p, 0.6, 0.66));
                            show(tag, seg(p, 0.6, 0.66));
                            links.forEach((link, i) => draw(link, seg(p, 0.68 + i * 0.03, 0.78 + i * 0.03)));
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
                    caption: 'On graphs, confidence should match accuracy: calibration pulls overconfident predictions back to the diagonal.',
                    build(g) {
                        const spots = [[50, 92], [112, 52], [182, 82], [232, 142], [172, 192], [112, 142], [46, 182], [102, 236]];
                        const pairs = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [5, 1], [5, 6], [6, 7], [7, 4], [2, 5]];
                        const links = pairs.map(([a, b]) => stroke(g, `M${spots[a][0]} ${spots[a][1]} L${spots[b][0]} ${spots[b][1]}`, 'rm-dim'));
                        const confidence = [0.55, 0.8, 0.4, 0.7, 0.9, 0.6, 0.35, 0.75];
                        const circumference = 2 * Math.PI * 12;
                        const nodes = spots.map(([x, y]) => ({
                            core: dot(g, x, y, 6),
                            ring: el('circle', { cx: x, cy: y, r: 12, class: 'rm-acc rm-thick', transform: `rotate(-90 ${x} ${y})`, opacity: 0 }, g)
                        }));
                        box(g, 290, 60, 160, 160, 'rm-dim', 0);
                        ln(g, 290, 220, 450, 60, 'rm-dim rm-dash');
                        text(g, 370, 238, 'confidence', 'rm-text rm-tiny', 'middle');
                        text(g, 290, 52, 'accuracy', 'rm-text rm-tiny');
                        const curve = el('path', { class: 'rm-acc rm-thick' }, g);
                        const state = text(g, 370, 264, '', 'rm-text-acc rm-tiny', 'middle');
                        return (p) => {
                            links.forEach((link, i) => draw(link, seg(p, 0.08 + i * 0.02, 0.2 + i * 0.02)));
                            const settle = ease(seg(p, 0.58, 0.86));
                            nodes.forEach((node, i) => {
                                show(node.core, seg(p, 0.04 + i * 0.03, 0.1 + i * 0.03));
                                const level = lerp(0.96, confidence[i], settle);
                                node.ring.setAttribute('stroke-dasharray', `${(circumference * level).toFixed(1)} ${circumference}`);
                                show(node.ring, seg(p, 0.36, 0.42));
                            });
                            const gap = lerp(0.3, 0.02, settle);
                            const points = [];
                            for (let i = 0; i <= 20; i++) {
                                const c = i / 20;
                                points.push([290 + c * 160, 220 - (c - gap * Math.sin(Math.PI * c)) * 160]);
                            }
                            curve.setAttribute('d', poly(points));
                            show(curve, seg(p, 0.4, 0.48));
                            state.textContent = settle > 0.9 ? 'calibrated' : 'overconfident';
                            show(state, seg(p, 0.44, 0.5));
                        };
                    }
                }
            ]
        ],
        investors: [
            // 04.1 Individual investor and household analysis
            [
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
                    caption: 'Facing the same market, investors trade very differently: some chase gains, some buy dips, some stay steady.',
                    build(g) {
                        const N = 36;
                        const series = walk(N, 61, 0.02);
                        const X = (c) => 100 + c * 9.8;
                        text(g, 90, 60, 'price', 'rm-text rm-tiny', 'end');
                        const price = stroke(g, poly(series.map((v, c) => [X(c) + 4, 80 - v * 50])));
                        const r = rng(6);
                        const kinds = ['chase gains', 'buy dips', 'steady'];
                        const classes = ['rm-fill-acc', 'rm-fill-alt', 'rm-fill'];
                        const cells = [];
                        for (let row = 0; row < 6; row++) {
                            const kind = Math.floor(row / 2), y = 104 + row * 26 + kind * 6;
                            if (row % 2 === 0) text(g, 90, y + 30, kinds[kind], 'rm-text rm-tiny', 'end');
                            for (let c = 0; c < N; c++) {
                                const change = c > 1 ? series[c] - series[c - 2] : 0;
                                const active = (kind === 0 ? change > 0.07 : kind === 1 ? change < -0.07 : (c + row * 3) % 6 === 0) && r() < 0.85;
                                cells.push({ c, active, node: box(g, X(c), y, 7.5, 18, active ? classes[kind] : 'rm-fill', 1.5) });
                            }
                        }
                        const cursor = ln(g, 0, 26, 0, 272, 'rm-dim');
                        return (p) => {
                            const run = seg(p, 0.06, 0.82);
                            draw(price, run);
                            cells.forEach((cell) => show(cell.node, run * N > cell.c ? (cell.active ? 1 : 0.1) : 0));
                            cursor.setAttribute('transform', `translate(${X(run * N)} 0)`);
                            show(cursor, run > 0 && run < 1 ? 1 : 0);
                        };
                    }
                }
            ],
            // 04.2 Personalized investment decision making
            [
                {
                    caption: 'Preferences alone can wreck a portfolio, and theory alone gets ignored: personalization has to sit in between.',
                    build(g) {
                        const spec = [
                            { x: 24, title: 'preferences only', mix: [1, 0.16, 0.08, 0.04, 0.04], perf: 0.22, follow: 0.92, verdict: 'portfolio suffers', start: 0.04, best: false },
                            { x: 334, title: 'theory only', mix: [0.44, 0.4, 0.42, 0.38, 0.4], perf: 0.92, follow: 0.2, verdict: 'advice ignored', start: 0.3, best: false },
                            { x: 179, title: 'personalized', mix: [0.72, 0.46, 0.36, 0.3, 0.26], perf: 0.82, follow: 0.84, verdict: 'sound and followed', start: 0.58, best: true }
                        ];
                        const columns = spec.map((c) => {
                            const col = el('g', { opacity: 0 }, g);
                            const accent = c.best;
                            if (accent) box(col, c.x - 8, 20, 138, 262, 'rm-acc', 8);
                            text(col, c.x + 61, 42, c.title, accent ? 'rm-text-acc rm-strong' : 'rm-text rm-strong', 'middle');
                            ln(col, c.x + 8, 122, c.x + 114, 122, 'rm-dim');
                            const bars = c.mix.map((_, i) => box(col, c.x + 14 + i * 20, 122, 14, 0, i === 0 ? 'rm-fill-alt' : 'rm-fill', 2));
                            const meters = ['performance', 'investor follows'].map((label, k) => {
                                const y = 162 + k * 44;
                                text(col, c.x, y - 9, label, 'rm-text rm-tiny');
                                ln(col, c.x, y, c.x + 122, y, 'rm-dim rm-heavy');
                                const value = k ? c.follow : c.perf;
                                return { value, fill: ln(col, c.x, y, c.x, y, value < 0.4 ? 'rm-line rm-heavy' : 'rm-acc rm-heavy') };
                            });
                            const verdict = text(col, c.x + 61, 256, c.verdict, accent ? 'rm-text-acc rm-tiny' : 'rm-text rm-tiny', 'middle');
                            return { ...c, col, bars, meters, verdict };
                        });
                        return (p) => {
                            columns.forEach((c) => {
                                show(c.col, seg(p, c.start, c.start + 0.05));
                                const grow = ease(seg(p, c.start + 0.03, c.start + 0.14));
                                c.bars.forEach((bar, i) => {
                                    const h = 62 * c.mix[i] * grow;
                                    set(bar, { y: 122 - h, height: h });
                                });
                                c.meters.forEach((meter, k) => {
                                    meter.fill.setAttribute('x2', c.x + 122 * meter.value * ease(seg(p, c.start + 0.1 + k * 0.04, c.start + 0.2 + k * 0.04)));
                                });
                                show(c.verdict, seg(p, c.start + 0.2, c.start + 0.25));
                            });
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
        const list = (scenes[figure.dataset.theme] || [])[Number(figure.dataset.sub)];
        if (!list) { figure.remove(); return; }
        figure.innerHTML = `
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
            dots: [...figure.querySelectorAll('.research-motion-dot')]
        };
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
