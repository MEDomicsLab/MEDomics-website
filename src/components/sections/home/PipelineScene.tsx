'use client';
import { useEffect, useId, useRef, type ReactElement, type ReactNode } from 'react';
import { prefersReduced } from '@/lib/motion';

/*
 * A scripted lookalike of MEDomics' Learning-module canvas (a React Flow scene in the app):
 * a cursor drags seven nodes from the palette into the green Initialization and Learning boxes,
 * wires them into three pipelines that share a dataset and split but test three models
 * (logistic regression, XGBoost, random forest), presses Run, and the results panel opens on
 * pipeline 1 with a ROC curve (plus the metrics table and confusion matrix when there is room),
 * pipelines 2 and 3 folded below it. Everything is one SVG per layout, so text, nodes, links and
 * cursor share a single coordinate system and scale together. The server renders the final frame
 * (no-JS and reduced-motion visitors see the finished experiment); the client rewinds it and
 * plays the timeline each time the scene scrolls into view.
 *
 * Example numbers (illustrative, internally consistent): holdout n = 200 (80 positive),
 * TP 66 · FN 14 · FP 18 · TN 102 → accuracy .8400, recall .8250, precision .7857, F1 .8049,
 * kappa .6694, MCC .6700. ROC: binormal curve (b = 0.75) with AUC .9124, passing through the
 * operating point (FPR .15, TPR .825).
 *
 * Last, the cursor presses Generate on pipeline 1 and the notebook MEDomics writes for it opens in
 * a window of its own, over the whole module (instructions, imports, one cell per node with its
 * output), and scrolls from top to bottom. Then the scene clears and the timeline starts over.
 */

type Kind = 'dataset' | 'split' | 'model' | 'train' | 'analysis';
type Pt = [number, number];
type Rect = { x: number; y: number; w: number; h: number };

/** Palette chips, in order. */
const KINDS: Kind[] = ['dataset', 'split', 'model', 'train', 'analysis'];
const TYPE: Record<Kind, string> = { dataset: 'Dataset', split: 'Split', model: 'Model', train: 'Train model', analysis: 'Analysis' };

/** Canvas nodes, in the order they are dragged in. 2–4 are the three models (pipelines 1–3). */
type Node = { kind: Kind; id: string; field?: string };
const NODES: Node[] = [
  { kind: 'dataset', id: 'Dataset', field: 'Custom data file' },
  { kind: 'split', id: 'Split' },
  { kind: 'model', id: 'LogR', field: 'Logistic Regression' },
  { kind: 'model', id: 'XGB', field: 'XGBoost' },
  { kind: 'model', id: 'RF', field: 'Random Forest' },
  { kind: 'train', id: 'Train' },
  { kind: 'analysis', id: 'Analysis', field: 'Plot metric: auc' },
];
/** Links, in the order they are wired: pipeline 1 end to end, then the two other models. */
const EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 5],
  [5, 6],
  [1, 3],
  [3, 5],
  [1, 4],
  [4, 5],
];
/** Run order: nodes in the same column run together. */
const COL = [0, 1, 2, 2, 2, 3, 4];
const STEPS = 5;
const OTHER_RUNS = ['XGBoost', 'Random Forest'];

const ROC: Pt[] = [
  [0, 0],
  [0.001, 0.267],
  [0.003, 0.357],
  [0.006, 0.425],
  [0.01, 0.48],
  [0.015, 0.527],
  [0.02, 0.561],
  [0.03, 0.612],
  [0.04, 0.649],
  [0.05, 0.678],
  [0.065, 0.712],
  [0.08, 0.739],
  [0.1, 0.768],
  [0.125, 0.797],
  [0.15, 0.821],
  [0.175, 0.84],
  [0.2, 0.856],
  [0.25, 0.883],
  [0.3, 0.903],
  [0.35, 0.92],
  [0.4, 0.934],
  [0.5, 0.955],
  [0.6, 0.97],
  [0.7, 0.982],
  [0.8, 0.99],
  [0.9, 0.996],
  [0.95, 0.998],
  [1, 1],
];
const OPERATING: Pt = [0.15, 0.825];
const METRICS: [string, string][] = [
  ['Accuracy', '0.8400'],
  ['AUC', '0.9124'],
  ['Recall', '0.8250'],
  ['Prec.', '0.7857'],
  ['F1', '0.8049'],
  ['Kappa', '0.6694'],
  ['MCC', '0.6700'],
];

/* app palette (React Flow defaults). Neutrals are CSS variables on .ps so the dark theme can swap
   them; edge/accent stay literal because GSAP tweens between them and cannot tween var(). */
const C = {
  canvas: 'var(--ps-canvas)',
  dot: 'var(--ps-dot)',
  rail: 'var(--ps-rail)',
  line: 'var(--ps-line)',
  node: 'var(--ps-node)',
  nodeLine: 'var(--ps-node-line)',
  text: 'var(--ps-text)',
  mute: 'var(--ps-mute)',
  edge: '#b1b1b7',
  accent: '#3b82f6',
  tab: '#6366f1',
  ok: '#22c55e',
  okText: '#16a34a',
};

type Layout = {
  key: 'wide' | 'compact';
  W: number;
  H: number;
  dir: 'lr' | 'tb';
  nodeW: number;
  rail: Rect;
  chips: Rect[];
  chipLabels: boolean;
  canvas: Rect;
  /** the green guard boxes */
  zones: { label: string; r: Rect }[];
  nodes: Pt[];
  run: Pt;
  panel: Rect;
  /** results-panel action buttons: widths, height, font size, icon size */
  btn: { fin: number; gen: number; h: number; font: number; icon: number };
  full: boolean;
  cursor0: Pt;
  /** the generated notebook: a scale for its text and spacing (its window fills the stage) */
  nb: { f: number };
};

/*
 * Wide: one horizontal row (Dataset, Split, LogR, Train, Analysis share a centre line at y 193),
 * XGBoost above LogR and Random Forest below it. Analysis stands outside the boxes, at the end of the row.
 */
const WIDE: Layout = {
  key: 'wide',
  W: 928,
  H: 656,
  dir: 'lr',
  nodeW: 130,
  rail: { x: 0, y: 0, w: 128, h: 656 },
  chips: KINDS.map((_, i) => ({ x: 8, y: 40 + i * 40, w: 112, h: 30 })),
  chipLabels: true,
  canvas: { x: 128, y: 0, w: 800, h: 656 },
  zones: [
    { label: 'Initialization', r: { x: 140, y: 36, w: 304, h: 298 } },
    { label: 'Learning', r: { x: 458, y: 36, w: 304, h: 298 } },
  ],
  nodes: [
    [150, 154],
    [304, 171],
    [468, 154],
    [468, 62],
    [468, 246],
    [622, 171],
    [784, 154],
  ],
  run: [888, 4],
  panel: { x: 140, y: 346, w: 776, h: 298 },
  btn: { fin: 150, gen: 84, h: 22, font: 10, icon: 10 },
  full: true,
  cursor0: [728, 600],
  nb: { f: 1.1 },
};

/* Compact: one column (x 147) top to bottom, the three models side by side with LogR in the middle; Analysis below the boxes. */
const COMPACT: Layout = {
  key: 'compact',
  W: 420,
  H: 724,
  dir: 'tb',
  nodeW: 126,
  rail: { x: 0, y: 0, w: 420, h: 44 },
  chips: KINDS.map((_, i) => ({ x: 6 + i * 82, y: 8, w: 78, h: 28 })),
  chipLabels: true,
  canvas: { x: 0, y: 44, w: 420, h: 680 },
  zones: [
    { label: 'Initialization', r: { x: 141, y: 52, w: 138, h: 176 } },
    { label: 'Learning', r: { x: 6, y: 238, w: 408, h: 178 } },
  ],
  nodes: [
    [147, 74],
    [147, 174],
    [147, 262],
    [12, 262],
    [282, 262],
    [147, 362],
    [147, 436],
  ],
  run: [384, 52],
  panel: { x: 12, y: 528, w: 396, h: 184 },
  btn: { fin: 118, gen: 60, h: 18, font: 8, icon: 8 },
  full: false,
  cursor0: [320, 680],
  nb: { f: 0.95 },
};

const nodeH = (n: Node) => (n.field ? 78 : 44);
/** Centre line of a pipeline's header row in the results panel (its action buttons sit on it). */
const headCy = (l: Layout) => (l.full ? 17 : 13);
/** Pipeline 1's Generate button, in stage coordinates. */
const genAt = (l: Layout): Pt => [l.panel.x + l.panel.w - 8 - l.btn.gen / 2, l.panel.y + headCy(l)];

function handle(l: Layout, i: number, side: 'in' | 'out'): Pt {
  const [x, y] = l.nodes[i];
  const h = nodeH(NODES[i]);
  if (l.dir === 'lr') return side === 'in' ? [x, y + h / 2] : [x + l.nodeW, y + h / 2];
  return side === 'in' ? [x + l.nodeW / 2, y] : [x + l.nodeW / 2, y + h];
}

/** React Flow-style bezier between a source and a target handle. */
function edgePath(a: Pt, b: Pt, dir: 'lr' | 'tb') {
  if (dir === 'lr') {
    const off = Math.max(36, Math.abs(b[0] - a[0]) * 0.5);
    return `M${a[0]} ${a[1]} C${a[0] + off} ${a[1]} ${b[0] - off} ${b[1]} ${b[0]} ${b[1]}`;
  }
  const off = Math.max(18, Math.abs(b[1] - a[1]) * 0.5);
  return `M${a[0]} ${a[1]} C${a[0]} ${a[1] + off} ${b[0]} ${b[1] - off} ${b[0]} ${b[1]}`;
}

/* ───────── small app-like glyphs (20×20 box) ───────── */
function Glyph({ kind, x, y, s = 1 }: { kind: Kind; x: number; y: number; s?: number }) {
  const st = { fill: 'none', stroke: C.text, strokeWidth: 1.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {kind === 'dataset' && (
        <g {...st}>
          <ellipse cx={10} cy={4.5} rx={7} ry={2.6} fill={C.text} />
          <path d="M3 4.5v11c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6v-11M3 8.2c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6M3 11.9c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6" />
        </g>
      )}
      {kind === 'split' && (
        <g {...st}>
          <circle cx={10} cy={10.5} r={7.5} />
          <path d="M10 10.5V3a7.5 7.5 0 0 1 7.5 7.5Z" fill={C.text} />
        </g>
      )}
      {kind === 'model' && (
        <g {...st}>
          <path d="M3 16 9 3l8 13ZM9 3l1 13M3 16l14-6" />
        </g>
      )}
      {kind === 'train' && (
        <g {...st}>
          {[4, 10, 16].map((yy) => (
            <circle key={`a${yy}`} cx={4} cy={yy} r={1.6} fill={C.text} />
          ))}
          {[7, 13].map((yy) => (
            <circle key={`b${yy}`} cx={16} cy={yy} r={1.6} fill={C.text} />
          ))}
          <path d="M5.6 4 14.4 7M5.6 4l8.8 9M5.6 10l8.8-3M5.6 10l8.8 3M5.6 16l8.8-9M5.6 16l8.8-3" strokeWidth={0.9} />
        </g>
      )}
      {kind === 'analysis' && (
        <g {...st}>
          <path d="M3 17h14" />
          <rect x={4.5} y={10} width={3} height={7} fill={C.text} />
          <rect x={9} y={5} width={3} height={12} fill={C.text} />
          <rect x={13.5} y={8} width={3} height={9} fill={C.text} />
        </g>
      )}
    </g>
  );
}

/** One node card at the origin, with handles, a running ring and a done badge. */
function Card({ node, w, dir }: { node: Node; w: number; dir: 'lr' | 'tb' }) {
  const { kind } = node;
  const h = nodeH(node);
  const hasIn = kind !== 'dataset';
  const hasOut = kind !== 'analysis';
  const hp = (side: 'in' | 'out'): Pt => (dir === 'lr' ? [side === 'in' ? 0 : w, h / 2] : [w / 2, side === 'in' ? 0 : h]);
  return (
    <g>
      <rect x={1} y={2} width={w} height={h} rx={4} fill="#000" opacity={0.07} />
      <rect width={w} height={h} rx={4} fill={C.node} stroke={C.nodeLine} />
      <Glyph kind={kind} x={9} y={12} />
      <text x={37} y={18} fontSize={10} fill={C.mute}>
        {TYPE[kind]}
      </text>
      <text x={37} y={33} fontSize={10.5} fill={C.text}>
        ID: <tspan fontWeight={600}>{node.id}</tspan>
      </text>
      <path d={`M${w - 14} 9l6 6m0-6-6 6`} stroke={C.mute} strokeWidth={1.2} />
      {hasOut && <path d={`M${w - 13} 27v7l6-3.5Z`} fill="none" stroke={C.mute} strokeWidth={1} />}
      {node.field && (
        <g>
          <rect x={8} y={46} width={w - 16} height={24} rx={3} fill="var(--ps-surface)" stroke={C.line} />
          <text x={15} y={62} fontSize={w < 130 ? 9.5 : 10} fill={C.text}>
            {node.field}
          </text>
          {kind !== 'analysis' && <path d={`M${w - 20} 56l4 4 4-4`} fill="none" stroke={C.mute} strokeWidth={1.2} />}
        </g>
      )}
      {hasIn && <circle className="ps-hin" cx={hp('in')[0]} cy={hp('in')[1]} r={3.5} fill={C.text} />}
      {hasOut && <circle className="ps-hout" cx={hp('out')[0]} cy={hp('out')[1]} r={3.5} fill={C.text} />}
      <rect
        className="ps-ring"
        x={-3}
        y={-3}
        width={w + 6}
        height={h + 6}
        rx={6}
        fill="none"
        stroke={C.accent}
        strokeWidth={2}
        opacity={0}
      />
      <g className="ps-done" transform={`translate(${w - 2} -2)`}>
        <circle r={7} fill={C.ok} />
        <path d="M-3 0l2 2 4-4" fill="none" stroke="#fff" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  );
}

/** A green guard box: the canvas zone a group of nodes belongs in. */
function Zone({ label, r }: { label: string; r: Rect }) {
  return (
    <g>
      <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={8} fill={C.ok} fillOpacity={0.06} stroke={C.ok} strokeWidth={1.4} />
      <text x={r.x + 10} y={r.y + 15} fontSize={10.5} fontWeight={600} fill={C.okText}>
        {label}
      </text>
    </g>
  );
}

const rocPath = (x0: number, y0: number, s: number) =>
  ROC.map(([f, t], i) => `${i ? 'L' : 'M'}${(x0 + f * s).toFixed(1)} ${(y0 + s - t * s).toFixed(1)}`).join(' ');

/** ROC plot: axes, chance line, area, curve (drawn by the timeline), operating point. */
function RocPlot({ x, y, s, ticks }: { x: number; y: number; s: number; ticks: boolean }) {
  const line = rocPath(x, y, s);
  return (
    <g>
      <rect x={x} y={y} width={s} height={s} fill="var(--ps-surface-2)" stroke={C.line} />
      {ticks &&
        [0.25, 0.5, 0.75].map((t) => (
          <g key={t} stroke={C.line}>
            <line x1={x + t * s} y1={y} x2={x + t * s} y2={y + s} />
            <line x1={x} y1={y + s - t * s} x2={x + s} y2={y + s - t * s} />
          </g>
        ))}
      <line x1={x} y1={y + s} x2={x + s} y2={y} stroke="var(--ps-diag)" strokeDasharray="3 3" />
      <path className="ps-roc-area" d={`${line} L${x + s} ${y + s} L${x} ${y + s} Z`} fill={C.accent} opacity={0.1} />
      <path
        className="ps-roc-line"
        d={line}
        pathLength={1}
        strokeDasharray="1 1"
        fill="none"
        stroke={C.accent}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <circle
        className="ps-roc-dot"
        cx={x + OPERATING[0] * s}
        cy={y + s - OPERATING[1] * s}
        r={3.5}
        fill="var(--ps-surface)"
        stroke={C.accent}
        strokeWidth={1.6}
      />
      <g fontSize={9} fill={C.mute}>
        <text x={x} y={y + s + 12} textAnchor="middle">
          0
        </text>
        <text x={x + s} y={y + s + 12} textAnchor="middle">
          1
        </text>
        <text x={x - 5} y={y + 3} textAnchor="end">
          1
        </text>
        {ticks && (
          <text x={x + s / 2} y={y + s + 12} textAnchor="middle">
            0.5
          </text>
        )}
        {ticks && (
          <text x={x - 5} y={y + s / 2 + 3} textAnchor="end">
            0.5
          </text>
        )}
      </g>
    </g>
  );
}

/** "Finalize & Save Model" and "Generate", right-aligned on a pipeline's header row (centre line cy). */
function Actions({ l, cy, main = false }: { l: Layout; cy: number; main?: boolean }) {
  const b = l.btn;
  const i = b.icon;
  const st = { fill: 'none', stroke: '#fff', strokeWidth: 1, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const buttons = [
    // floppy disk
    {
      label: 'Finalize & Save Model',
      w: b.fin,
      icon: `M0 0h${i * 0.7}l${i * 0.3} ${i * 0.3}V${i}H0ZM${i * 0.2} 0v${i * 0.3}h${i * 0.45}V0M${i * 0.2} ${i}V${i * 0.6}h${i * 0.6}V${i}`,
    },
    // </>
    {
      label: 'Generate',
      w: b.gen,
      icon: `M${i * 0.3} ${i * 0.15} 0 ${i / 2}l${i * 0.3} ${i * 0.35}M${i * 0.7} ${i * 0.15} ${i} ${i / 2}l-${i * 0.3} ${i * 0.35}M${i * 0.58} ${i * 0.05} ${i * 0.42} ${i * 0.95}`,
    },
  ];
  let x = l.panel.w - 8 - b.fin - 6 - b.gen;
  return (
    <g>
      {buttons.map((btn) => {
        const at = x;
        x += btn.w + 6;
        return (
          <g key={btn.label} transform={`translate(${at} ${cy - b.h / 2})`}>
            {/* pipeline 1's Generate is pressed by the timeline */}
            <g className={main && btn.label === 'Generate' ? 'ps-gen' : undefined}>
              <rect width={btn.w} height={b.h} rx={5} fill={C.accent} />
              <text x={(btn.w - i - 6) / 2} y={b.h / 2 + b.font * 0.36} fontSize={b.font} fontWeight={700} textAnchor="middle" fill="#fff">
                {btn.label}
              </text>
              <path d={btn.icon} transform={`translate(${btn.w - i - 8} ${(b.h - i) / 2})`} {...st} />
            </g>
          </g>
        );
      })}
    </g>
  );
}

/** Pipelines 2 and 3: folded accordion rows under pipeline 1, same header style, chevron pointing right. */
function ClosedRuns({ l, y, row, size }: { l: Layout; y: number; row: number; size: number }) {
  return (
    <g>
      {OTHER_RUNS.map((model, i) => {
        const c = row / 2;
        return (
          <g key={model} transform={`translate(0 ${y + i * row})`}>
            <line x1={0} y1={0} x2={l.panel.w} y2={0} stroke={C.line} />
            <path d={`M14 ${c - 4}l4 4-4 4`} fill="none" stroke={C.text} strokeWidth={1.4} />
            <text x={28} y={c + size / 3} fontSize={size} fontWeight={700} fill={C.text}>
              Pipeline {i + 2}
              <tspan fontSize={size - 1.5} fontWeight={400} fill={C.mute}>
                {'  ·  '}
                {model}
              </tspan>
            </text>
            <Actions l={l} cy={c} />
          </g>
        );
      })}
    </g>
  );
}

function Results({ l }: { l: Layout }) {
  const p = l.panel;
  return (
    <g transform={`translate(${p.x} ${p.y})`}>
      <g className="ps-results">
        <rect x={1} y={3} width={p.w} height={p.h} rx={6} fill="#000" opacity={0.07} />
        <rect width={p.w} height={p.h} rx={6} fill="var(--ps-surface)" stroke={C.line} />
        {l.full ? (
          <g>
            {/* header: pipeline name + node tabs, as in the app's results panel */}
            <path d="M12 15l4 4 4-4" fill="none" stroke={C.text} strokeWidth={1.4} />
            <text x={28} y={22} fontSize={12} fontWeight={700} fill={C.text}>
              Pipeline 1
            </text>
            {['Dataset', 'Split', 'LogR', 'Train', 'Analysis'].map((t, i) => {
              const on = t === 'Analysis';
              return (
                <g key={t} transform={`translate(${110 + i * 70} 6)`}>
                  <rect width={66} height={22} rx={4} fill={on ? C.tab : 'var(--ps-surface)'} stroke={on ? C.tab : C.line} />
                  <text x={33} y={15} fontSize={10} textAnchor="middle" fill={on ? '#fff' : C.text}>
                    {t}
                  </text>
                </g>
              );
            })}
            <Actions l={l} cy={headCy(l)} main />
            <line x1={0} y1={34} x2={p.w} y2={34} stroke={C.line} />
            {/* ROC */}
            <text x={34} y={50} fontSize={10} fontWeight={600} fill={C.text}>
              ROC curve · holdout set
            </text>
            <RocPlot x={46} y={60} s={142} ticks />
            <text x={117} y={228} fontSize={9.5} textAnchor="middle" fill={C.mute}>
              False positive rate
            </text>
            <text transform="translate(18 131) rotate(-90)" fontSize={9.5} textAnchor="middle" fill={C.mute}>
              True positive rate
            </text>
            <g transform="translate(100 182)">
              <line x1={0} y1={-3} x2={12} y2={-3} stroke={C.accent} strokeWidth={2} />
              <text x={16} y={0} fontSize={9.5} fill={C.text}>
                LogR · AUC 0.912
              </text>
            </g>
            {/* metrics table (one row per model, as in the app) */}
            <g className="ps-metric" transform="translate(240 46)">
              <rect width={436} height={22} fill="var(--ps-surface-2)" stroke={C.line} />
              <text x={8} y={15} fontSize={9.5} fontWeight={700} fill={C.text}>
                Name
              </text>
              {METRICS.map(([k], i) => (
                <text key={k} x={150 + i * 44} y={15} fontSize={9.5} fontWeight={700} textAnchor="middle" fill={C.text}>
                  {k}
                </text>
              ))}
              <rect y={22} width={436} height={24} fill="var(--ps-surface)" stroke={C.line} />
              <text x={8} y={38} fontSize={10} fill={C.text}>
                Logistic Regression
              </text>
              {METRICS.map(([k, v], i) => (
                <text key={k} x={150 + i * 44} y={38} fontSize={10} textAnchor="middle" fill={C.text} fontWeight={k === 'AUC' ? 700 : 400}>
                  {v}
                </text>
              ))}
            </g>
            {/* confusion matrix + rates */}
            <g className="ps-metric" transform="translate(240 108)">
              <text x={0} y={0} fontSize={10} fontWeight={600} fill={C.text}>
                Confusion matrix · n = 200
              </text>
              {[
                { r: 0, c: 0, v: 102, a: 0.85 },
                { r: 0, c: 1, v: 18, a: 0.15 },
                { r: 1, c: 0, v: 14, a: 0.12 },
                { r: 1, c: 1, v: 66, a: 0.55 },
              ].map((cell) => (
                <g key={`${cell.r}${cell.c}`} transform={`translate(${62 + cell.c * 46} ${12 + cell.r * 46})`}>
                  <rect width={46} height={46} fill={C.accent} fillOpacity={cell.a} stroke="var(--ps-surface)" />
                  <text x={23} y={27} fontSize={11} textAnchor="middle" fontWeight={600} fill={cell.a > 0.5 ? '#fff' : C.text}>
                    {cell.v}
                  </text>
                </g>
              ))}
              <g fontSize={9} fill={C.mute}>
                <text x={56} y={39} textAnchor="end">
                  Actual 0
                </text>
                <text x={56} y={85} textAnchor="end">
                  Actual 1
                </text>
                <text x={85} y={116} textAnchor="middle">
                  Pred. 0
                </text>
                <text x={131} y={116} textAnchor="middle">
                  Pred. 1
                </text>
              </g>
              <g fontSize={10} fill={C.text}>
                <text x={186} y={34}>
                  Sensitivity <tspan fontWeight={700}>0.8250</tspan>
                </text>
                <text x={186} y={54}>
                  Specificity <tspan fontWeight={700}>0.8500</tspan>
                </text>
                <text x={186} y={74}>
                  Threshold optimised for F1
                </text>
                <text x={186} y={94} fill={C.mute}>
                  Model ready to finalize as .medmodel
                </text>
              </g>
            </g>
            <ClosedRuns l={l} y={238} row={30} size={12} />
          </g>
        ) : (
          <g>
            <text x={12} y={18} fontSize={11} fontWeight={700} fill={C.text}>
              Pipeline 1 · Analysis
            </text>
            <Actions l={l} cy={headCy(l)} main />
            <line x1={0} y1={26} x2={p.w} y2={26} stroke={C.line} />
            <RocPlot x={34} y={34} s={88} ticks={false} />
            <text transform="translate(18 78) rotate(-90)" fontSize={9} textAnchor="middle" fill={C.mute}>
              TPR
            </text>
            <g className="ps-metric" transform="translate(150 50)">
              <text fontSize={10} fill={C.mute}>
                ROC · Logistic Regression
              </text>
              <text y={30} fontSize={22} fontWeight={600} fill={C.text}>
                AUC 0.912
              </text>
              <text y={52} fontSize={10} fill={C.mute}>
                Holdout set · n = 200
              </text>
              <text y={68} fontSize={10} fill={C.mute}>
                Accuracy 0.840 · F1 0.805
              </text>
            </g>
            <ClosedRuns l={l} y={136} row={24} size={11} />
          </g>
        )}
      </g>
    </g>
  );
}

/* ───────── the generated notebook (Jupyter look) ───────── */

const NB_FILE = 'pipeline_1.ipynb';
const NB_IMPORTS = [
  'import json',
  'import pandas as pd',
  'from pathlib import Path',
  'from pycaret.classification import ClassificationExperiment',
];
/** One code cell per node of pipeline 1, in run order, each with its output. */
const NB_CELLS: { code: string[]; out: string }[] = [
  {
    code: ['# Dataset', "df = pd.read_csv(Path('data') / 'custom_data_file.csv')", 'exp = ClassificationExperiment()'],
    out: '1000 rows × 24 columns',
  },
  {
    code: ['# Split', "exp.setup(df, target='outcome', train_size=0.8,", '          fold=5, session_id=54288)'],
    out: 'Train: 800 rows · Holdout: 200 rows · 5 folds',
  },
  { code: ['# Model: LogR', "model = exp.create_model('lr')"], out: 'Mean of 5 folds · Accuracy 0.8312 · AUC 0.9031' },
  {
    code: ['# Train model', "model = exp.tune_model(model, optimize='AUC')"],
    out: 'Fitting 5 folds for each of 10 candidates, totalling 50 fits',
  },
  { code: ['# Analysis', "exp.plot_model(model, plot='auc')"], out: '' },
];
const NB_STEPS = [
  'Select a kernel with the MEDomics Python dependencies installed.',
  'Run the cells in order: each one is a node of the pipeline.',
  'Change a node’s settings in its cell, then run it again.',
];

/** Python tokens, coloured as in Jupyter: comments, strings, keywords, numbers. */
const TOKEN = /(#.*)|('[^']*')|\b(import|from|as|True|False|None)\b|\b(\d+(?:\.\d+)?)\b/g;
function Py({ line }: { line: string }) {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const m of line.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) parts.push(line.slice(last, at));
    const [all, comment, str, keyword] = m;
    const style = comment
      ? { fill: 'var(--ps-com)', fontStyle: 'italic' }
      : str
        ? { fill: 'var(--ps-str)' }
        : keyword
          ? { fill: 'var(--ps-kw)', fontWeight: 700 }
          : { fill: 'var(--ps-num)' };
    parts.push(
      <tspan key={at} style={style}>
        {all}
      </tspan>,
    );
    last = at + all.length;
  }
  if (last < line.length) parts.push(line.slice(last));
  return <>{parts}</>;
}

/** The notebook's cells, laid out top to bottom at width w; returns them and their height. */
function notebookCells(w: number, f: number) {
  const pad = 18 * f;
  const gap = 10 * f;
  const out: ReactNode[] = [];
  let y = pad;
  const add = (node: ReactElement) => out.push(<g key={out.length}>{node}</g>);
  /** one line of text: its baseline sits one font size below y, and y moves down a line */
  const text = (t: ReactNode, size: number, x = pad, weight = 400, fill = C.text) => {
    add(
      <text x={x} y={y + size} fontSize={size} fontWeight={weight} fill={fill}>
        {t}
      </text>,
    );
    y += size * 1.6;
  };

  // markdown cell (selected): title, intro, instructions
  const top = y;
  const at = out.length;
  const inner = pad + 14 * f;
  y += 12 * f;
  text('MEDomics Learning Notebook', 19 * f, inner, 700);
  y += 2 * f;
  text('This notebook was generated from the selected learning pipeline.', 11 * f, inner);
  y += 4 * f;
  text('Instructions:', 11 * f, inner, 700);
  [...NB_STEPS, null].forEach((step, i) => {
    add(
      <text x={inner + 4 * f} y={y + 11 * f} fontSize={11 * f} fill={C.text}>
        {i + 1}.
      </text>,
    );
    text(
      step ?? (
        <>
          For more information, refer to the <tspan fill="var(--ps-link)">MEDomics documentation</tspan>.
        </>
      ),
      11 * f,
      inner + 20 * f,
    );
  });
  y += 8 * f;
  const icons = ['M1 3h6v6H1ZM3 1h6v6', 'M5 9V1M2 4l3-3 3 3', 'M5 1v8M2 6l3 3 3-3', 'M1 2h8M3 2V1h4v1M2 2l1 7h4l1-7'];
  out.splice(
    at,
    0,
    <g key="md">
      <rect x={pad} y={top} width={w - 2 * pad} height={y - top} fill="var(--ps-surface)" stroke={C.line} />
      <rect x={pad} y={top} width={3} height={y - top} fill={C.accent} />
      {icons.map((d, i) => (
        <path
          key={d}
          d={d}
          transform={`translate(${w - pad - (icons.length - i) * 18 * f} ${top + 8 * f}) scale(${f})`}
          fill="none"
          stroke={C.mute}
          strokeWidth={1.1}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </g>,
  );
  y += gap;

  // run metadata (dummy)
  text('Generated on 2026-08-09 16:11:49 · Outcome: outcome', 11 * f, pad + 4 * f);
  y += gap / 2;

  const code = (lines: string[]) => {
    const size = 10.5 * f;
    const lh = size * 1.55;
    const ip = 9 * f;
    const h = ip * 2 + lines.length * lh - (lh - size);
    const y0 = y;
    add(
      <g>
        <rect x={pad} y={y0} width={w - 2 * pad} height={h} fill="var(--ps-code)" stroke={C.line} />
        {lines.map((ln, i) => (
          <text
            key={i}
            x={pad + ip}
            y={y0 + ip + i * lh + size * 0.85}
            fontSize={size}
            fill={C.text}
            xmlSpace="preserve"
            style={{ fontFamily: 'var(--font-code)', whiteSpace: 'pre' }}
          >
            <Py line={ln} />
          </text>
        ))}
      </g>,
    );
    y += h + 6 * f;
  };

  code(NB_IMPORTS);
  y += gap;
  text('Generated Pipeline: Pipeline 1', 15 * f, pad, 600);
  text('Pipeline’s nodes:', 12 * f, pad, 700);
  text('Dataset → Split → LogR → Train → Analysis', 12 * f, pad, 700);
  y += gap / 2;

  NB_CELLS.forEach((cell) => {
    code(cell.code);
    if (cell.out) text(cell.out, 10.5 * f, pad + 9 * f, 400, C.mute);
    y += gap / 2;
  });

  // the Analysis cell's output: the ROC curve of pipeline 1
  const s = 96 * f;
  const x0 = pad + 34 * f;
  const y0 = y + 4 * f;
  add(
    <g>
      <rect x={x0} y={y0} width={s} height={s} fill="var(--ps-surface-2)" stroke={C.line} />
      <line x1={x0} y1={y0 + s} x2={x0 + s} y2={y0} stroke="var(--ps-diag)" strokeDasharray="3 3" />
      <path d={`${rocPath(x0, y0, s)} L${x0 + s} ${y0 + s} L${x0} ${y0 + s} Z`} fill={C.accent} opacity={0.1} />
      <path d={rocPath(x0, y0, s)} fill="none" stroke={C.accent} strokeWidth={1.8} strokeLinejoin="round" />
      <text transform={`translate(${x0 - 8 * f} ${y0 + s / 2}) rotate(-90)`} fontSize={9 * f} textAnchor="middle" fill={C.mute}>
        True positive rate
      </text>
      <text x={x0 + s / 2} y={y0 + s + 13 * f} fontSize={9 * f} textAnchor="middle" fill={C.mute}>
        False positive rate
      </text>
      <text x={x0 + s + 16 * f} y={y0 + 16 * f} fontSize={11 * f} fontWeight={600} fill={C.text}>
        ROC · Logistic Regression
      </text>
      <text x={x0 + s + 16 * f} y={y0 + 34 * f} fontSize={10.5 * f} fill={C.mute}>
        AUC = 0.912 · holdout set, n = 200
      </text>
    </g>,
  );
  y = y0 + s + 13 * f + pad;
  return { cells: out, h: y };
}

/**
 * The notebook Generate opens: a Jupyter window over the whole stage, palette included (it opens
 * outside the Learning module, not inside its canvas). Hidden in the server-rendered frame
 * (no-JS and reduced-motion visitors keep the finished experiment); the timeline shows it and
 * scrolls its body (`data-scroll` px) with the scrollbar thumb.
 */
function Notebook({ l, clip }: { l: Layout; clip: string }) {
  const { f } = l.nb;
  const win = { w: l.W, h: l.H };
  const head = 30 * f;
  const view = win.h - head;
  const { cells, h } = notebookCells(win.w, f);
  const scroll = Math.max(0, Math.ceil(h - view));
  const thumb = Math.max(24, (view * view) / h);
  return (
    <g>
      <g className="ps-nb" opacity={0} visibility="hidden">
        <rect width={win.w} height={win.h} fill="var(--ps-surface)" />
        <clipPath id={clip}>
          <rect y={head} width={win.w} height={view} />
        </clipPath>
        <g clipPath={`url(#${clip})`}>
          <g transform={`translate(0 ${head})`}>
            <g className="ps-nb-body" data-scroll={scroll}>
              {cells}
            </g>
          </g>
          {/* scrollbar */}
          <rect
            className="ps-nb-thumb"
            data-travel={view - thumb - 8}
            x={win.w - 7}
            y={head + 4}
            width={4}
            height={thumb}
            rx={2}
            fill={C.mute}
            opacity={0.45}
          />
        </g>
        {/* tab bar: the notebook's tab, the kernel on the right */}
        <rect width={win.w} height={head} fill={C.rail} />
        <line x1={0} y1={head} x2={win.w} y2={head} stroke={C.nodeLine} />
        <g transform={`translate(${10 * f} ${5 * f})`}>
          <rect width={150 * f} height={head - 5 * f + 0.5} fill="var(--ps-surface)" stroke={C.line} />
          <rect width={150 * f} height={2} fill={C.accent} />
          <rect x={9 * f} y={(head - 5 * f) / 2 - 5 * f} width={10 * f} height={10 * f} rx={2} fill="#f37726" />
          <text x={25 * f} y={(head - 5 * f) / 2 + 3.6 * f} fontSize={10.5 * f} fill={C.text}>
            {NB_FILE}
          </text>
          <path
            d={`M${136 * f} ${(head - 5 * f) / 2 - 3.5 * f}l${7 * f} ${7 * f}m0 ${-7 * f}l${-7 * f} ${7 * f}`}
            stroke={C.mute}
            strokeWidth={1.2}
          />
        </g>
        <text x={win.w - 22 * f} y={head / 2 + 3.6 * f} fontSize={10 * f} textAnchor="end" fill={C.mute}>
          Python 3 (ipykernel)
        </text>
        <circle cx={win.w - 12 * f} cy={head / 2} r={4 * f} fill="none" stroke={C.mute} strokeWidth={1.2} />
      </g>
    </g>
  );
}

function Stage({ l, uid }: { l: Layout; uid: string }) {
  const grid = `${uid}-${l.key}-grid`;
  const clip = `${uid}-${l.key}-clip`;
  return (
    <svg viewBox={`0 0 ${l.W} ${l.H}`} className={`ps-stage ps-${l.key} block h-auto w-full`} aria-hidden data-layout={l.key}>
      <defs>
        <pattern id={grid} width={16} height={16} patternUnits="userSpaceOnUse">
          <circle cx={1} cy={1} r={0.9} fill={C.dot} />
        </pattern>
        <clipPath id={clip}>
          <rect width={l.W} height={l.H} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect width={l.W} height={l.H} fill={C.canvas} />
        <rect x={l.canvas.x} y={l.canvas.y} width={l.canvas.w} height={l.canvas.h} fill={`url(#${grid})`} />
        <rect className="ps-progress" x={l.canvas.x} y={l.canvas.y} width={l.canvas.w} height={3} fill={C.accent} opacity={0} />

        {/* node palette */}
        <rect x={l.rail.x} y={l.rail.y} width={l.rail.w} height={l.rail.h} fill={C.rail} />
        <line x1={l.dir === 'lr' ? l.rail.w : 0} y1={l.dir === 'lr' ? 0 : l.rail.h} x2={l.rail.w} y2={l.rail.h} stroke={C.line} />
        {l.dir === 'lr' && (
          <text x={12} y={24} fontSize={11} fontWeight={700} fill={C.text}>
            Nodes
          </text>
        )}
        {l.chips.map((c, i) => (
          <g key={i} data-chip={i} transform={`translate(${c.x} ${c.y})`}>
            <rect width={c.w} height={c.h} rx={4} fill="var(--ps-surface)" stroke={C.line} />
            <Glyph kind={KINDS[i]} x={l.key === 'wide' ? 6 : 4} y={(c.h - 16) / 2} s={0.8} />
            {l.chipLabels && (
              <text x={l.key === 'wide' ? 26 : 22} y={c.h / 2 + 3.5} fontSize={l.key === 'wide' ? 10.5 : 9} fill={C.text}>
                {TYPE[KINDS[i]]}
              </text>
            )}
          </g>
        ))}

        {/* green guard boxes: Initialization and Learning zones */}
        {l.zones.map((z) => (
          <Zone key={z.label} {...z} />
        ))}

        {/* run button (top right of the canvas) */}
        <g className="ps-run" transform={`translate(${l.run[0]} ${l.run[1]})`}>
          <g className="ps-run-btn">
            <rect width={28} height={28} rx={6} fill={C.accent} />
            <path d="M11 8.5v11l9-5.5Z" fill="#fff" />
          </g>
        </g>

        {/* links (under the nodes) */}
        {EDGES.map(([a, b], i) => (
          <path
            key={i}
            data-edge={i}
            className="ps-edge"
            d={edgePath(handle(l, a, 'out'), handle(l, b, 'in'), l.dir)}
            fill="none"
            stroke={C.edge}
            strokeWidth={1.6}
          />
        ))}

        {/* nodes */}
        {NODES.map((n, i) => (
          <g key={n.id} transform={`translate(${l.nodes[i][0]} ${l.nodes[i][1]})`}>
            <g data-node={i} className="ps-card">
              <Card node={n} w={l.nodeW} dir={l.dir} />
            </g>
          </g>
        ))}

        <Results l={l} />
        <Notebook l={l} clip={`${uid}-${l.key}-nb`} />

        {/* cursor (hotspot at its origin) */}
        <g className="ps-cursor" opacity={0}>
          <g className="ps-cursor-art">
            <path d="M0 0v17l4.6-4.2 3.2 7 3-1.3-3.2-6.8H14Z" fill="#fff" stroke="#18181b" strokeWidth={1.2} strokeLinejoin="round" />
          </g>
          <circle className="ps-press" r={9} fill="none" stroke={C.accent} strokeWidth={1.5} opacity={0} />
        </g>
      </g>
    </svg>
  );
}

type Gsap = typeof import('gsap').gsap;

/** Build the animation for one rendered layout. Returns [reset, timeline]. */
function build(gsap: Gsap, svg: SVGSVGElement, l: Layout) {
  const q = <T extends Element>(s: string) => Array.from(svg.querySelectorAll<T>(s));
  const cards = NODES.map((_, i) => svg.querySelector<SVGGElement>(`[data-node="${i}"]`)!);
  const edges = q<SVGPathElement>('.ps-edge');
  const cursor = svg.querySelector<SVGGElement>('.ps-cursor')!;
  const art = svg.querySelector<SVGGElement>('.ps-cursor-art')!;
  const press = svg.querySelector<SVGCircleElement>('.ps-press')!;
  const runBtn = svg.querySelector<SVGGElement>('.ps-run-btn')!;
  const progress = svg.querySelector<SVGRectElement>('.ps-progress')!;
  const results = svg.querySelector<SVGGElement>('.ps-results')!;
  const rings = q<SVGRectElement>('.ps-ring');
  const dones = q<SVGGElement>('.ps-done');
  const rocLine = q<SVGPathElement>('.ps-roc-line');
  const rocArea = q<SVGPathElement>('.ps-roc-area');
  const rocDot = q<SVGCircleElement>('.ps-roc-dot');
  const metrics = q<SVGGElement>('.ps-metric');
  const finalD = edges.map((e) => e.getAttribute('d') ?? '');
  const gen = svg.querySelector<SVGGElement>('.ps-gen')!;
  const nb = svg.querySelector<SVGGElement>('.ps-nb')!;
  const nbBody = svg.querySelector<SVGGElement>('.ps-nb-body')!;
  const nbThumb = svg.querySelector<SVGRectElement>('.ps-nb-thumb')!;

  const reset = () => {
    gsap.set(cards, { autoAlpha: 0, x: 0, y: 0, scale: 1 });
    gsap.set(edges, { autoAlpha: 0, stroke: C.edge });
    edges.forEach((e, i) => {
      e.classList.remove('ps-flow');
      e.setAttribute('d', finalD[i]);
    });
    gsap.set(cursor, { x: l.cursor0[0], y: l.cursor0[1], autoAlpha: 1 });
    gsap.set(art, { scale: 1, transformOrigin: '0 0' });
    gsap.set(press, { autoAlpha: 0, scale: 0.4, transformOrigin: '50% 50%' });
    gsap.set(runBtn, { scale: 1, transformOrigin: '50% 50%' });
    gsap.set(progress, { attr: { width: 0 }, autoAlpha: 0 });
    gsap.set(results, { y: l.H - l.panel.y + 12 });
    gsap.set(rings, { autoAlpha: 0 });
    gsap.set(dones, { autoAlpha: 0, scale: 0.3, transformOrigin: '50% 50%' });
    gsap.set(rocLine, { strokeDashoffset: 1 });
    gsap.set([...rocArea, ...rocDot, ...metrics], { autoAlpha: 0 });
    gsap.set(gen, { scale: 1, transformOrigin: '50% 50%' });
    gsap.set(nb, { autoAlpha: 0, scale: 0.97, transformOrigin: '50% 50%' });
    gsap.set([nbBody, nbThumb], { y: 0 });
  };

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } });
  const move = (p: Pt, d = 0.45) => tl.to(cursor, { x: p[0], y: p[1], duration: d });
  const click = () =>
    tl
      .to(art, { scale: 0.82, duration: 0.07, ease: 'power1.out' })
      .fromTo(press, { autoAlpha: 0.9, scale: 0.4 }, { autoAlpha: 0, scale: 1.4, duration: 0.35, ease: 'power1.out' }, '<')
      .to(art, { scale: 1, duration: 0.1 }, '<0.07');

  tl.to({}, { duration: 0.3 });

  // 1. drag each node from its palette chip into its box (the model chip three times)
  NODES.forEach((n, i) => {
    const c = l.chips[KINDS.indexOf(n.kind)];
    const grab: Pt = [c.x + 20, c.y + c.h / 2];
    const [nx, ny] = l.nodes[i];
    const off: Pt = [18, 16]; // where the cursor holds the card
    move(grab, i ? 0.32 : 0.5);
    tl.to(art, { scale: 0.85, duration: 0.07 })
      .set(cards[i], { x: grab[0] - off[0] - nx, y: grab[1] - off[1] - ny, scale: 0.92, transformOrigin: `${off[0]}px ${off[1]}px` })
      .to(cards[i], { autoAlpha: 0.75, duration: 0.08 })
      .addLabel(`drop${i}`)
      .to(cursor, { x: nx + off[0], y: ny + off[1], duration: 0.42 }, `drop${i}`)
      .to(cards[i], { x: 0, y: 0, duration: 0.42 }, `drop${i}`)
      .to(cards[i], { autoAlpha: 1, scale: 1, duration: 0.14, ease: 'back.out(2)' })
      .to(art, { scale: 1, duration: 0.07 }, '<');
  });

  // 2. wire them: drag from each source handle to its target handle
  edges.forEach((e, i) => {
    const a = handle(l, EDGES[i][0], 'out');
    const b = handle(l, EDGES[i][1], 'in');
    const p = { t: 0 };
    move(a, 0.28);
    tl.to(art, { scale: 0.85, duration: 0.07 })
      .set(e, { autoAlpha: 1, stroke: C.accent, attr: { d: edgePath(a, a, l.dir) } })
      .to(p, {
        t: 1,
        duration: 0.36,
        onUpdate: () => {
          const pt: Pt = [a[0] + (b[0] - a[0]) * p.t, a[1] + (b[1] - a[1]) * p.t];
          e.setAttribute('d', edgePath(a, pt, l.dir));
          gsap.set(cursor, { x: pt[0], y: pt[1] });
        },
      })
      .set(e, { attr: { d: finalD[i] } })
      .to(e, { stroke: C.edge, duration: 0.2 })
      .to(art, { scale: 1, duration: 0.07 }, '<');
  });

  // 3. press Run
  const runFor = 0.1 + STEPS * 0.4;
  move([l.run[0] + 15, l.run[1] + 16], 0.55);
  click();
  tl.to(runBtn, { scale: 0.88, duration: 0.08 }, '<')
    .to(runBtn, { scale: 1, duration: 0.15 })
    .addLabel('run')
    .to(cursor, { x: l.cursor0[0], y: l.cursor0[1], autoAlpha: 0, duration: 0.6 }, 'run')
    .set(progress, { autoAlpha: 1 }, 'run')
    .to(progress, { attr: { width: l.canvas.w }, duration: runFor, ease: 'power1.inOut' }, 'run')
    .call(() => edges.forEach((e) => e.classList.add('ps-flow')), undefined, 'run')
    .to(edges, { stroke: C.accent, duration: 0.2 }, 'run');
  // columns run one after another (the three models together): blue ring while running, green check when done
  NODES.forEach((_, i) => {
    const at = `run+=${0.1 + COL[i] * 0.4}`;
    tl.to(rings[i], { autoAlpha: 1, duration: 0.12 }, at)
      .to(rings[i], { autoAlpha: 0, duration: 0.15 }, `${at}+=0.38`)
      .to(dones[i], { autoAlpha: 1, scale: 1, duration: 0.25, ease: 'back.out(3)' }, `${at}+=0.38`);
  });
  tl.call(() => edges.forEach((e) => e.classList.remove('ps-flow')), undefined, `run+=${runFor + 0.05}`)
    .to(edges, { stroke: C.edge, duration: 0.3 }, `run+=${runFor + 0.05}`)
    .to(progress, { autoAlpha: 0, duration: 0.25 }, `run+=${runFor + 0.05}`);

  // 4. results panel: slides up, ROC draws, numbers appear
  tl.addLabel('res', `run+=${runFor + 0.1}`)
    .to(results, { y: 0, duration: 0.6, ease: 'power3.out' }, 'res')
    .to(rocLine, { strokeDashoffset: 0, duration: 1, ease: 'power1.inOut' }, 'res+=0.45')
    .to(rocArea, { autoAlpha: 0.1, duration: 0.6 }, 'res+=0.9')
    .to(rocDot, { autoAlpha: 1, duration: 0.2 }, 'res+=1.3')
    .to(metrics, { autoAlpha: 1, duration: 0.35, stagger: 0.18, ease: 'power1.out' }, 'res+=0.7');

  // 5. Generate on pipeline 1: its notebook opens at the top and scrolls to the bottom
  tl.addLabel('gen', 'res+=1.9')
    .set(cursor, { x: l.cursor0[0], y: l.cursor0[1] }, 'gen')
    .to(cursor, { autoAlpha: 1, duration: 0.2 }, 'gen');
  move(genAt(l), 0.6);
  click();
  tl.to(gen, { scale: 0.9, duration: 0.08 }, '<')
    .to(gen, { scale: 1, duration: 0.15 })
    .to(nb, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'power2.out' }, '+=0.05')
    .to(cursor, { autoAlpha: 0, duration: 0.25 }, '<')
    .addLabel('scroll', '+=1.2')
    .to(nbBody, { y: -Number(nbBody.dataset.scroll), duration: 3.6, ease: 'power1.inOut' }, 'scroll')
    .to(nbThumb, { y: Number(nbThumb.dataset.travel), duration: 3.6, ease: 'power1.inOut' }, 'scroll');

  // 6. hold the end of the notebook, close it, clear the canvas back to the first frame; then loop
  tl.addLabel('end', '+=2.4')
    .to(nb, { autoAlpha: 0, duration: 0.4, ease: 'power1.out' }, 'end')
    .to(results, { y: l.H - l.panel.y + 12, duration: 0.5, ease: 'power2.in' }, 'end+=0.5')
    .to([...cards, ...edges], { autoAlpha: 0, duration: 0.4, ease: 'power1.in' }, 'end+=0.7')
    .to({}, { duration: 0.4 });
  tl.eventCallback('onComplete', () => {
    reset();
    tl.restart();
  });

  return { reset, tl };
}

/**
 * The final-CTA scene. Plays on a loop while it is in view (and rewinds when it leaves);
 * reduced-motion visitors keep the static final frame.
 */
export function PipelineScene({ label, className }: { label: string; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    let alive = true;
    let io: IntersectionObserver | null = null;
    let ro: ResizeObserver | null = null;
    let current: { key: string; reset: () => void; tl: gsap.core.Timeline } | null = null;

    import('gsap').then(({ gsap }) => {
      if (!alive) return;
      let inView = false;
      /** The layout shown by the container query (the other one is display:none). */
      const pick = () => {
        const svg = Array.from(el.querySelectorAll<SVGSVGElement>('.ps-stage')).find((s) => s.getBoundingClientRect().width > 0);
        const key = svg?.dataset.layout;
        if (!svg || !key || current?.key === key) return;
        current?.tl.kill();
        const { reset, tl } = build(gsap, svg, key === 'wide' ? WIDE : COMPACT);
        current = { key, reset, tl };
        reset();
        if (inView) tl.restart();
      };
      pick();
      ro = new ResizeObserver(pick);
      ro.observe(el);
      io = new IntersectionObserver(
        ([e]) => {
          if (!current) return;
          if (e.isIntersecting && !inView) {
            inView = true;
            current.reset();
            current.tl.restart();
          } else if (!e.isIntersecting && inView) {
            inView = false;
            current.tl.pause();
            current.reset();
          }
        },
        { threshold: 0.35 },
      );
      io.observe(el);
    });

    return () => {
      alive = false;
      io?.disconnect();
      ro?.disconnect();
      current?.tl.kill();
    };
  }, []);

  return (
    <div ref={root} className={`ps ${className ?? ''}`} role="img" aria-label={label}>
      <Stage l={WIDE} uid={uid} />
      <Stage l={COMPACT} uid={uid} />
    </div>
  );
}
