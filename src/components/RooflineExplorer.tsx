import { useId, useState } from 'react';

type Precision = 'bf16' | 'fp8';

const HARDWARE: Record<
  Precision,
  { label: string; peakTflops: number; bandwidthTBps: number; bytesPerElem: number }
> = {
  bf16: { label: 'BF16', peakTflops: 989, bandwidthTBps: 3.35, bytesPerElem: 2 },
  fp8: { label: 'FP8', peakTflops: 1979, bandwidthTBps: 3.35, bytesPerElem: 1 },
};

const X_MIN = 1;
const X_MAX = 4096;
const Y_MIN = 1;
const Y_MAX = 4000;

const W = 560;
const H = 260;
const PAD = { top: 20, right: 24, bottom: 38, left: 52 };

function mapLog(val: number, min: number, max: number, outMin: number, outMax: number) {
  const clamped = Math.max(min, Math.min(max, val));
  const t = (Math.log10(clamped) - Math.log10(min)) / (Math.log10(max) - Math.log10(min));
  return outMin + t * (outMax - outMin);
}

export default function RooflineExplorer() {
  const [precision, setPrecision] = useState<Precision>('bf16');
  const [tokensExp, setTokensExp] = useState<number>(7); // 2^7 = 128
  const [dim, setDim] = useState<number>(4096);

  const tokensId = useId();
  const dimId = useId();

  const hw = HARDWARE[precision];
  const m = 2 ** tokensExp;
  const k = dim;
  const n = dim;

  // GEMM: [M, K] x [K, N] -> [M, N]
  const flops = 2 * m * k * n;
  const bytes = (m * k + k * n + m * n) * hw.bytesPerElem;
  const arithmeticIntensity = flops / bytes; // FLOP / Byte
  const ridgePoint = (hw.peakTflops * 1e12) / (hw.bandwidthTBps * 1e12); // FLOP / Byte
  const attainedTflops = Math.min(hw.peakTflops, arithmeticIntensity * hw.bandwidthTBps);
  const utilization = (attainedTflops / hw.peakTflops) * 100;
  const isComputeBound = arithmeticIntensity >= ridgePoint;

  const xOf = (v: number) => mapLog(v, X_MIN, X_MAX, PAD.left, W - PAD.right);
  const yOf = (v: number) => mapLog(v, Y_MIN, Y_MAX, H - PAD.bottom, PAD.top);

  const x0 = xOf(X_MIN);
  const y0 = yOf(X_MIN * hw.bandwidthTBps);
  const xRidge = xOf(ridgePoint);
  const yPeak = yOf(hw.peakTflops);
  const xEnd = xOf(X_MAX);

  const ptX = xOf(arithmeticIntensity);
  const ptY = yOf(attainedTflops);

  const xTicks = [1, 10, 100, 1000];
  const yTicks = [1, 10, 100, 1000];

  return (
    <div style={{ fontFamily: 'var(--font-sans)', color: 'var(--fg)' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          marginBottom: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          {(['bf16', 'fp8'] as const).map((p) => {
            const active = precision === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setPrecision(p)}
                style={{
                  border: `1px solid ${active ? 'var(--accent-cobalt)' : 'var(--divider)'}`,
                  background: active ? 'var(--accent-cobalt)' : 'var(--bg)',
                  color: active ? '#ffffff' : 'var(--fg-2)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  fontWeight: 500,
                  padding: '0.25rem 0.65rem',
                  borderRadius: '6px',
                  cursor: 'pointer',
                }}
              >
                {HARDWARE[p].label}
              </button>
            );
          })}
          <span style={{ fontSize: '12.5px', color: 'var(--fg-4)', marginLeft: '0.35rem' }}>
            H100 SXM ({hw.peakTflops} TFLOP/s · {hw.bandwidthTBps} TB/s)
          </span>
        </div>

        <span
          style={{
            fontSize: '12px',
            fontWeight: 500,
            padding: '0.2rem 0.6rem',
            borderRadius: '999px',
            background: isComputeBound
              ? 'color-mix(in srgb, var(--accent-emerald) 16%, transparent)'
              : 'color-mix(in srgb, var(--accent-amber) 18%, transparent)',
            color: isComputeBound ? 'var(--accent-emerald)' : 'var(--accent-amber)',
          }}
        >
          {isComputeBound ? 'Compute-bound' : 'Memory-bound'} ({utilization.toFixed(0)}% peak)
        </span>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Interactive GPU Roofline chart"
        style={{ width: '100%', height: 'auto', display: 'block' }}
      >
        {/* Grid lines */}
        {xTicks.map((t) => (
          <g key={`x-${t}`}>
            <line
              x1={xOf(t)}
              y1={PAD.top}
              x2={xOf(t)}
              y2={H - PAD.bottom}
              stroke="var(--divider)"
              strokeWidth="1"
            />
            <text
              x={xOf(t)}
              y={H - PAD.bottom + 16}
              textAnchor="middle"
              fill="var(--fg-4)"
              fontSize="11"
            >
              {t}
            </text>
          </g>
        ))}

        {yTicks.map((t) => (
          <g key={`y-${t}`}>
            <line
              x1={PAD.left}
              y1={yOf(t)}
              x2={W - PAD.right}
              y2={yOf(t)}
              stroke="var(--divider)"
              strokeWidth="1"
            />
            <text
              x={PAD.left - 8}
              y={yOf(t) + 4}
              textAnchor="end"
              fill="var(--fg-4)"
              fontSize="11"
            >
              {t}
            </text>
          </g>
        ))}

        {/* Ridge point guide */}
        <line
          x1={xRidge}
          y1={yPeak}
          x2={xRidge}
          y2={H - PAD.bottom}
          stroke="var(--fg-5)"
          strokeDasharray="4 4"
          strokeWidth="1"
        />
        <text
          x={xRidge + 6}
          y={yPeak + 14}
          fill="var(--fg-4)"
          fontSize="10.5"
        >
          ridge {ridgePoint.toFixed(0)} FLOP/B
        </text>

        {/* Roofline curve */}
        <polyline
          points={`${x0},${y0} ${xRidge},${yPeak} ${xEnd},${yPeak}`}
          fill="none"
          stroke="var(--fg-1)"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Operating point drop lines & marker */}
        <line
          x1={ptX}
          y1={ptY}
          x2={ptX}
          y2={H - PAD.bottom}
          stroke="var(--accent-cobalt)"
          strokeDasharray="2 3"
          strokeWidth="1.2"
        />
        <circle
          cx={ptX}
          cy={ptY}
          r="5.5"
          fill={isComputeBound ? 'var(--accent-emerald)' : 'var(--accent-amber)'}
          stroke="var(--bg)"
          strokeWidth="2"
        />

        {/* Axis labels */}
        <text
          x={(PAD.left + W - PAD.right) / 2}
          y={H - 4}
          textAnchor="middle"
          fill="var(--fg-3)"
          fontSize="11.5"
        >
          Arithmetic Intensity (FLOP / Byte)
        </text>
        <text
          x={14}
          y={(PAD.top + H - PAD.bottom) / 2}
          textAnchor="middle"
          fill="var(--fg-3)"
          fontSize="11.5"
          transform={`rotate(-90 14 ${(PAD.top + H - PAD.bottom) / 2})`}
        >
          Attained TFLOP/s
        </text>
      </svg>

      {/* Sliders */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '0.9rem 1.4rem',
          marginTop: '0.9rem',
          paddingTop: '0.9rem',
          borderTop: '1px solid var(--divider)',
        }}
      >
        <label htmlFor={tokensId} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '13px' }}>
          <span style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--fg-2)' }}>
            <span>Tokens / Batch (M)</span>
            <strong style={{ fontFamily: 'var(--font-mono)', fontWeight: 500 }}>{m}</strong>
          </span>
          <input
            id={tokensId}
            type="range"
            min={0}
            max={12}
            step={1}
            value={tokensExp}
            onChange={(e) => setTokensExp(Number(e.target.value))}
          />
        </label>

        <label htmlFor={dimId} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '13px' }}>
          <span style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--fg-2)' }}>
            <span>Hidden Dim (K = N)</span>
            <strong style={{ fontFamily: 'var(--font-mono)', fontWeight: 500 }}>{dim}</strong>
          </span>
          <input
            id={dimId}
            type="range"
            min={1024}
            max={8192}
            step={512}
            value={dim}
            onChange={(e) => setDim(Number(e.target.value))}
          />
        </label>
      </div>

      {/* Live readout strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: '0.6rem',
          marginTop: '0.85rem',
          fontFamily: 'var(--font-mono)',
          fontSize: '12px',
          color: 'var(--fg-3)',
        }}
      >
        <div>
          AI: <strong style={{ color: 'var(--fg)' }}>{arithmeticIntensity.toFixed(1)}</strong> FLOP/B
        </div>
        <div>
          Attained: <strong style={{ color: 'var(--fg)' }}>{attainedTflops.toFixed(0)}</strong> TFLOP/s
        </div>
        <div>
          HBM Traffic: <strong style={{ color: 'var(--fg)' }}>{(bytes / 1e6).toFixed(1)}</strong> MB
        </div>
      </div>
    </div>
  );
}
