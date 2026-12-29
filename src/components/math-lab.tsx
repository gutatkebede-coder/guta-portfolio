import React, { useMemo, useState } from 'react';
import '../styles/math-lab.css';

const format = (value: number, digits = 2) => Number(value.toFixed(digits)).toString();

type ControlProps = {
  name: string;
  value: number;
  minimum: number;
  maximum: number;
  step: number;
  onChange: (value: number) => void;
};

const RangeControl = ({ name, value, minimum, maximum, step, onChange }: ControlProps) => (
  <label className="lab-range">
    <span><strong>{name}</strong><output>{format(value, 3)}</output></span>
    <input type="range" min={minimum} max={maximum} step={step} value={value} onChange={(event) => onChange(event.currentTarget.valueAsNumber)}/>
    <span className="lab-range-bounds"><span>{minimum}</span><span>{maximum}</span></span>
  </label>
);

const FourierExperiment = () => {
  const [terms, setTerms] = useState(6);
  const [showTarget, setShowTarget] = useState(true);
  const points = useMemo(() => Array.from({ length: 481 }, (_, i) => {
    const x = -Math.PI + i * 2 * Math.PI / 480;
    let sum = 0;
    for (let k = 0; k < terms; k++) {
      const n = 2 * k + 1;
      sum += Math.sin(n * x) / n;
    }
    return [x, 4 * sum / Math.PI];
  }), [terms]);
  const squaredAmplitudeSum = Array.from({ length: terms }, (_, k) => 1 / (2 * k + 1) ** 2).reduce((a, b) => a + b, 0);
  const error = Math.sqrt(Math.max(0, 1 - 8 * squaredAmplitudeSum / Math.PI ** 2));
  const left = 54, right = 610, top = 24, bottom = 266;
  const mapX = (x: number) => left + (x + Math.PI) * (right - left) / (2 * Math.PI);
  const mapY = (y: number) => top + (1.5 - y) * (bottom - top) / 3;
  const line = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${mapX(x).toFixed(2)} ${mapY(y).toFixed(2)}`).join(' ');
  return (
    <section className="lab-experiment" id="fourier" aria-labelledby="fourier-title">
      <div className="lab-section-head">
        <span className="lab-number">01</span>
        <div><p className="eyebrow">Harmonic analysis</p><h2 id="fourier-title">A signal from sine waves.</h2><p>Explore how a simple sum of oscillations can approximate a discontinuous periodic signal.</p></div>
      </div>
      <div className="lab-experiment-layout">
        <figure className="lab-chart">
          <svg viewBox="0 0 640 300" role="img" aria-labelledby="fourier-graph-title fourier-graph-desc">
            <title id="fourier-graph-title">Fourier approximation of a square wave</title>
            <desc id="fourier-graph-desc">A periodic square wave and its approximation using {terms} odd sine harmonics.</desc>
            <defs><clipPath id="fourier-clip"><rect x={left} y={top} width={right - left} height={bottom - top}/></clipPath></defs>
            {[-Math.PI, -Math.PI / 2, 0, Math.PI / 2, Math.PI].map((x, i) => <g key={i}>
              <line x1={mapX(x)} y1={top} x2={mapX(x)} y2={bottom} className={x === 0 ? 'lab-axis' : 'lab-gridline'}/>
              <text x={mapX(x)} y={bottom + 21} textAnchor="middle" className="lab-svg-label">{['−π', '−π/2', '0', 'π/2', 'π'][i]}</text>
            </g>)}
            {[-1.5, -1, -.5, 0, .5, 1, 1.5].map((y) => <g key={y}>
              <line x1={left} y1={mapY(y)} x2={right} y2={mapY(y)} className={y === 0 ? 'lab-axis' : 'lab-gridline'}/>
              <text x={left - 12} y={mapY(y) + 4} textAnchor="end" className="lab-svg-label">{y}</text>
            </g>)}
            <g clipPath="url(#fourier-clip)">
              {showTarget && <path d={`M${left} ${mapY(-1)} H${mapX(0)} V${mapY(1)} H${right}`} className="lab-target-line"/>}
              <path d={line} className="lab-signal-line"/>
            </g>
          </svg>
          <figcaption className="lab-legend"><span><i className="lab-line-key"/> Fourier approximation</span>{showTarget && <span><i className="lab-line-key lab-line-key-target"/> Ideal square wave</span>}</figcaption>
        </figure>
        <div className="lab-controls">
          <p className="lab-control-label">Model parameters</p>
          <RangeControl name="Number of odd harmonics" value={terms} minimum={1} maximum={24} step={1} onChange={setTerms}/>
          <label className="lab-check"><input type="checkbox" checked={showTarget} onChange={(e) => setShowTarget(e.currentTarget.checked)}/> Show the ideal square wave</label>
          <p className="lab-equation">S<sub>N</sub>(x) = <span>4/π</span> ∑<sub>k=0</sub><sup>N−1</sup> sin((2k + 1)x)/(2k + 1)</p>
          <div className="lab-stats" aria-live="polite">
            <div><strong>{2 * terms - 1}</strong><span>Highest harmonic</span></div>
            <div><strong>{error.toFixed(3)}</strong><span>RMS error</span></div>
          </div>
          <button type="button" className="lab-reset" onClick={() => { setTerms(6); setShowTarget(true); }}>Reset experiment</button>
        </div>
      </div>
      <p className="lab-insight"><strong>What to notice.</strong> More harmonics reduce the overall root-mean-square error, while the small overshoot near each discontinuity persists. This is the Gibbs phenomenon: the overshoot narrows rather than disappearing in height.</p>
    </section>
  );
};

type Matrix = [number, number, number, number];
const presets: { name: string; values: Matrix }[] = [
  { name: 'Identity', values: [1, 0, 0, 1] },
  { name: 'Rotation', values: [0, -1, 1, 0] },
  { name: 'Shear', values: [1, 1.5, 0, 1] },
  { name: 'Reflection', values: [-1, 0, 0, 1] },
  { name: 'Collapse', values: [1, 1, 1, 1] },
];

const TransformationExperiment = () => {
  const [matrix, setMatrix] = useState<Matrix>([1.5, .75, .25, 1]);
  const [a, b, c, d] = matrix;
  const determinant = a * d - b * c;
  const orientation = Math.abs(determinant) < 1e-9 ? 'Collapsed to a line or point' : determinant < 0 ? 'Orientation reversed' : 'Orientation preserved';
  const mapX = (x: number) => 320 + x * 33;
  const mapY = (y: number) => 162 - y * 33;
  const corners = [[0, 0], [a, c], [a + b, c + d], [b, d]];
  const polygon = (points: number[][]) => points.map(([x, y]) => `${mapX(x)},${mapY(y)}`).join(' ');
  const update = (index: number, value: number) => setMatrix((previous) => previous.map((v, i) => i === index ? value : v) as Matrix);
  return (
    <section className="lab-experiment" id="linear" aria-labelledby="linear-title">
      <div className="lab-section-head">
        <span className="lab-number">02</span>
        <div><p className="eyebrow">Linear algebra</p><h2 id="linear-title">The geometry of a matrix.</h2><p>Adjust a two-dimensional transformation and see a unit square turn into a parallelogram.</p></div>
      </div>
      <div className="lab-experiment-layout">
        <figure className="lab-chart">
          <svg viewBox="0 0 640 324" role="img" aria-labelledby="linear-graph-title linear-graph-desc">
            <title id="linear-graph-title">Unit square and linear transformation</title>
            <desc id="linear-graph-desc">Matrix with rows {a}, {b}, and {c}, {d}; determinant {format(determinant, 4)}. {orientation}.</desc>
            <defs>
              <marker id="lab-vector-e1" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto-start-reverse"><path d="M0 0L6 3L0 6Z" className="lab-vector-fill"/></marker>
              <marker id="lab-vector-e2" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto-start-reverse"><path d="M0 0L6 3L0 6Z" className="lab-vector-alt-fill"/></marker>
            </defs>
            {Array.from({ length: 17 }, (_, i) => i - 8).map((x) => <g key={x}>
              <line x1={mapX(x)} y1={18} x2={mapX(x)} y2={306} className={x === 0 ? 'lab-axis' : 'lab-gridline'}/>
              {x !== 0 && x % 2 === 0 && <text x={mapX(x)} y={mapY(0) + 16} textAnchor="middle" className="lab-svg-label">{x}</text>}
            </g>)}
            {Array.from({ length: 9 }, (_, i) => i - 4).map((y) => <g key={y}>
              <line x1={26} y1={mapY(y)} x2={614} y2={mapY(y)} className={y === 0 ? 'lab-axis' : 'lab-gridline'}/>
              {y !== 0 && <text x={mapX(0) - 10} y={mapY(y) - 6} textAnchor="end" className="lab-svg-label">{y}</text>}
            </g>)}
            <polygon points={polygon([[0,0],[1,0],[1,1],[0,1]])} className="lab-original-shape"/>
            <polygon points={polygon(corners)} className="lab-transformed-shape"/>
            <line x1={mapX(0)} y1={mapY(0)} x2={mapX(a)} y2={mapY(c)} className="lab-vector" markerEnd="url(#lab-vector-e1)"/>
            <line x1={mapX(0)} y1={mapY(0)} x2={mapX(b)} y2={mapY(d)} className="lab-vector-alt" markerEnd="url(#lab-vector-e2)"/>
            <circle cx={mapX(a + b)} cy={mapY(c + d)} r="4" className="lab-vector-fill"/>
            <circle cx={mapX(0)} cy={mapY(0)} r="3.2" className="lab-origin"/>
          </svg>
          <figcaption className="lab-legend"><span><i className="lab-square-key lab-square-key-original"/> Original unit square</span><span><i className="lab-square-key"/> Transformed square</span></figcaption>
        </figure>
        <div className="lab-controls">
          <p className="lab-control-label">Matrix A</p>
          <div className="lab-matrix" aria-label={`Matrix with first row ${a}, ${b} and second row ${c}, ${d}`}><span>{format(a)}</span><span>{format(b)}</span><span>{format(c)}</span><span>{format(d)}</span></div>
          <div className="lab-matrix-controls">{matrix.map((value, i) => <RangeControl key={i} name={['a₁₁', 'a₁₂', 'a₂₁', 'a₂₂'][i]} value={value} minimum={-2} maximum={2} step={.25} onChange={(v) => update(i, v)}/>)}</div>
          <div className="lab-presets" aria-label="Transformation presets">{presets.map(({ name, values }) => <button className="lab-chip" type="button" key={name} onClick={() => setMatrix([...values])}>{name}</button>)}</div>
          <div className="lab-stats" aria-live="polite"><div><strong>{format(determinant, 4)}</strong><span>det(A)</span></div><div><strong>{format(Math.abs(determinant), 4)}</strong><span>Area</span></div></div>
          <p className="lab-orientation" role="status">{orientation}</p>
          <button type="button" className="lab-reset" onClick={() => setMatrix([1.5, .75, .25, 1])}>Reset experiment</button>
        </div>
      </div>
      <p className="lab-insight"><strong>What to notice.</strong> The determinant measures signed area scale: its magnitude is the new area of the unit square, and its sign describes orientation. If it is zero, the transformation is singular.</p>
    </section>
  );
};

type SamplePoint = { x: number; y: number; inside: boolean };
const generateSamples = (seed: number, count: number): SamplePoint[] => {
  let state = seed >>> 0;
  const next = () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  return Array.from({ length: count }, () => {
    const x = next(), y = next();
    return { x, y, inside: x * x + y * y <= 1 };
  });
};

const PiExperiment = () => {
  const [count, setCount] = useState(600);
  const [seed, setSeed] = useState(2027);
  const samples = useMemo(() => generateSamples(seed, 3000), [seed]);
  const points = samples.slice(0, count);
  const inside = points.filter((point) => point.inside).length;
  const estimate = 4 * inside / count;
  const l = 169, t = 22, side = 288, bottom = t + side;
  return (
    <section className="lab-experiment" id="probability" aria-labelledby="pi-title">
      <div className="lab-section-head">
        <span className="lab-number">03</span>
        <div><p className="eyebrow">Probability &amp; computation</p><h2 id="pi-title">Estimating π with chance.</h2><p>A geometric region and a reproducible random experiment yield an estimate of one of mathematics&apos; most familiar constants.</p></div>
      </div>
      <div className="lab-experiment-layout">
        <figure className="lab-chart">
          <svg viewBox="0 0 640 344" role="img" aria-labelledby="pi-graph-title pi-graph-desc">
            <title id="pi-graph-title">Monte Carlo estimate of pi</title>
            <desc id="pi-graph-desc">{inside} of {count} points lie inside the quarter circle. The resulting estimate of pi is {estimate.toFixed(5)}.</desc>
            <rect x={l} y={t} width={side} height={side} className="lab-pi-square"/>
            <path d={`M${l},${bottom} L${l + side},${bottom} A${side},${side} 0 0 0 ${l},${t} Z`} className="lab-pi-region"/>
            <path d={`M${l + side},${bottom} A${side},${side} 0 0 0 ${l},${t}`} className="lab-pi-arc"/>
            {points.map(({ x, y, inside }, i) => <circle key={i} cx={l + x * side} cy={bottom - y * side} r={count > 1800 ? 1.3 : count > 900 ? 1.6 : 2} className={inside ? 'lab-pi-inside' : 'lab-pi-outside'}/>)}
            <text x={l} y={bottom + 20} textAnchor="middle" className="lab-svg-label">0</text>
            <text x={l + side} y={bottom + 20} textAnchor="middle" className="lab-svg-label">1</text>
            <text x={l - 14} y={t + 4} textAnchor="middle" className="lab-svg-label">1</text>
            <text x={l - 14} y={bottom + 4} textAnchor="middle" className="lab-svg-label">0</text>
            <text x={l + side + 16} y={bottom + 4} className="lab-svg-label">x</text>
            <text x={l - 8} y={t - 8} className="lab-svg-label">y</text>
          </svg>
          <figcaption className="lab-legend"><span><i className="lab-dot-key"/> Inside quarter circle</span><span><i className="lab-dot-key lab-dot-key-outside"/> Outside</span></figcaption>
        </figure>
        <div className="lab-controls">
          <p className="lab-control-label">Sampling experiment</p>
          <RangeControl name="Number of points" value={count} minimum={100} maximum={3000} step={100} onChange={setCount}/>
          <p className="lab-equation">π̂ = 4 × inside / total</p>
          <div className="lab-stats" aria-live="polite"><div><strong>{inside}</strong><span>Inside region</span></div><div><strong>{estimate.toFixed(4)}</strong><span>π estimate</span></div></div>
          <p className="lab-orientation">Absolute error: {Math.abs(estimate - Math.PI).toFixed(4)} <span className="lab-seed">· Seed {seed}</span></p>
          <button type="button" className="lab-reset" onClick={() => setSeed((value) => value + 1)}>New sequence</button>
          <button type="button" className="lab-reset lab-reset-secondary" onClick={() => { setCount(600); setSeed(2027); }}>Reset experiment</button>
        </div>
      </div>
      <p className="lab-insight"><strong>What to notice.</strong> The quarter circle occupies π/4 of the unit square. As the number of independent uniform samples increases, the estimate tends toward π; individual estimates may still fluctuate. The sample sequence is deterministic for a given seed, making the experiment reproducible.</p>
    </section>
  );
};

const MathLab = () => (
  <main id="main-content" className="page math-lab">
    <header className="page-intro lab-intro">
      <p className="eyebrow">Mathematics · Interactive experiments</p>
      <h1>Mathematics Lab<span className="lab-accent">.</span></h1>
      <p className="lead">An interactive collection of small computational experiments. Change the variables, observe the geometry, and see how mathematical ideas behave in real time.</p>
      <div className="lab-intro-metrics" aria-label="Laboratory features"><span>03 interactive modules</span><span>Live numerical feedback</span><span>Reproducible experiments</span></div>
      <nav className="lab-jumps" aria-label="Jump to experiment">
        <a href="#fourier">01 <span>Fourier series</span> ↓</a>
        <a href="#linear">02 <span>Linear transformations</span> ↓</a>
        <a href="#probability">03 <span>Monte Carlo π</span> ↓</a>
      </nav>
    </header>
    <FourierExperiment/>
    <TransformationExperiment/>
    <PiExperiment/>
    <p className="lab-method-note"><strong>About this lab.</strong> These interactive demonstrations illustrate established mathematical concepts for learning and exploration. They are educational visualizations, not claims of original research results.</p>
  </main>
);

export default MathLab;
