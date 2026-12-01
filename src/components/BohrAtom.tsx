import type { CSSProperties } from 'react';

interface BohrAtomProps {
  symbol: string;
  atomicNumber: number;
  shells: number[];
  accentHex?: string;
  speedMultiplier?: number;
  size?: number;
}

export function BohrAtom({
  symbol,
  atomicNumber,
  shells,
  accentHex = '#1D7BFF',
  speedMultiplier = 1,
  size = 188,
}: BohrAtomProps) {
  const cx = 100;
  const cy = 100;
  const shellCount = Math.max(shells.length, 1);
  const minR = 26;
  const maxR = 88;
  const step = shellCount === 1 ? 0 : (maxR - minR) / (shellCount - 1);

  return (
    <div
      className="relative flex items-center justify-center select-none"
      style={{ width: size, height: size }}
      aria-label={`${symbol} 原子核外电子层排布 ${shells.join('-')}`}
    >
      <svg viewBox="0 0 200 200" className="w-full h-full overflow-visible">
        <defs>
          <radialGradient id={`bohr-halo-${atomicNumber}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={accentHex} stopOpacity="0.22" />
            <stop offset="65%" stopColor={accentHex} stopOpacity="0.05" />
            <stop offset="100%" stopColor={accentHex} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft crystalline backlit halo */}
        <circle cx={cx} cy={cy} r="94" fill={`url(#bohr-halo-${atomicNumber})`} />

        {/* Subtle winter-glass reticle crosshairs */}
        <line x1="100" y1="6" x2="100" y2="194" stroke="#BBD6F5" strokeWidth="0.75" strokeDasharray="2 3" />
        <line x1="6" y1="100" x2="194" y2="100" stroke="#BBD6F5" strokeWidth="0.75" strokeDasharray="2 3" />

        {/* Concentric electron shells */}
        {shells.map((electronCount, shellIdx) => {
          const r = shellCount === 1 ? 56 : minR + step * shellIdx;
          const isOuter = shellIdx === shellCount - 1;
          const baseDuration = (11 + shellIdx * 4.5) / Math.max(speedMultiplier, 0.3);
          const ringClass = shellIdx % 2 === 0 ? 'bohr-ring-cw' : 'bohr-ring-ccw';
          const ringStyle = {
            '--orbit-duration': `${baseDuration.toFixed(2)}s`,
          } as CSSProperties;

          return (
            <g key={shellIdx}>
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke={isOuter ? accentHex : '#94B8E0'}
                strokeOpacity={isOuter ? 0.55 : 0.6}
                strokeWidth={isOuter ? 1.4 : 0.9}
              />
              <g className={ringClass} style={ringStyle}>
                {Array.from({ length: electronCount }).map((_, eIdx) => {
                  const angle = (2 * Math.PI * eIdx) / electronCount - Math.PI / 2;
                  const ex = cx + r * Math.cos(angle);
                  const ey = cy + r * Math.sin(angle);
                  return (
                    <g key={eIdx}>
                      {isOuter && (
                        <circle cx={ex} cy={ey} r={6} fill={accentHex} fillOpacity="0.2" />
                      )}
                      <circle
                        cx={ex}
                        cy={ey}
                        r={isOuter ? 3.3 : 2.2}
                        fill={isOuter ? accentHex : '#3B7DD8'}
                        stroke="#FFFFFF"
                        strokeWidth="1"
                      />
                    </g>
                  );
                })}
              </g>
            </g>
          );
        })}

        {/* Porcelain-crystal nucleus */}
        <circle
          cx={cx}
          cy={cy}
          r={17}
          fill="#FFFFFF"
          stroke={accentHex}
          strokeWidth="2"
        />
        <text
          x={cx}
          y={cy + 1}
          textAnchor="middle"
          dominantBaseline="central"
          className="font-display font-bold"
          fontSize="11.5"
          fill="#132238"
        >
          {symbol}
        </text>
      </svg>

      <span className="font-mono-tech absolute top-1 left-1 text-[10px] font-medium text-[#1D7BFF] bg-white/85 px-1.5 py-0.5 rounded border border-white shadow-2xs">
        Z={atomicNumber}
      </span>
      <span className="font-mono-tech absolute bottom-1 right-1 text-[10px] font-medium text-[#466080] bg-white/85 px-1.5 py-0.5 rounded border border-white shadow-2xs">
        [{shells.join('·')}]
      </span>
    </div>
  );
}
