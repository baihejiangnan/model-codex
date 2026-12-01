import type { CSSProperties } from 'react';

export type VeilPreset = 'clear' | 'mist' | 'frost';

interface WinterAtmosphereProps {
  veil: VeilPreset;
}

const SNOW_MOTES = [
  { x: '7%', y: '18%', size: 5, dur: '9s', delay: '0s', tint: 'rgba(255,255,255,0.92)' },
  { x: '15%', y: '34%', size: 3.5, dur: '11s', delay: '-2s', tint: 'rgba(124,196,255,0.85)' },
  { x: '23%', y: '14%', size: 6, dur: '13s', delay: '-4s', tint: 'rgba(255,255,255,0.88)' },
  { x: '31%', y: '72%', size: 4, dur: '10s', delay: '-1s', tint: 'rgba(255,255,255,0.85)' },
  { x: '38%', y: '24%', size: 3, dur: '12s', delay: '-5s', tint: 'rgba(96,178,255,0.8)' },
  { x: '46%', y: '82%', size: 5.5, dur: '14s', delay: '-3s', tint: 'rgba(255,255,255,0.82)' },
  { x: '54%', y: '16%', size: 4.5, dur: '10.5s', delay: '-6s', tint: 'rgba(255,255,255,0.9)' },
  { x: '63%', y: '68%', size: 3.5, dur: '11.5s', delay: '-2.5s', tint: 'rgba(240,62,71,0.35)' },
  { x: '71%', y: '28%', size: 5, dur: '9.5s', delay: '-4.5s', tint: 'rgba(255,255,255,0.92)' },
  { x: '79%', y: '14%', size: 4, dur: '12.5s', delay: '-1.5s', tint: 'rgba(96,178,255,0.85)' },
  { x: '86%', y: '44%', size: 6, dur: '13.5s', delay: '-3.5s', tint: 'rgba(255,255,255,0.88)' },
  { x: '92%', y: '22%', size: 3.5, dur: '10s', delay: '-7s', tint: 'rgba(255,255,255,0.85)' },
  { x: '11%', y: '78%', size: 4.5, dur: '11s', delay: '-5.5s', tint: 'rgba(124,196,255,0.75)' },
  { x: '89%', y: '76%', size: 4, dur: '12s', delay: '-2s', tint: 'rgba(240,62,71,0.32)' },
];

const VEIL_STYLES: Record<VeilPreset, { imgOpacity: string; imgBlur: string; scrim: string }> = {
  clear: {
    imgOpacity: 'opacity-90',
    imgBlur: 'blur-[1px] scale-[1.01]',
    scrim:
      'linear-gradient(180deg, rgba(240,248,255,0.38) 0%, rgba(244,250,255,0.28) 48%, rgba(235,244,255,0.44) 100%)',
  },
  mist: {
    imgOpacity: 'opacity-85',
    imgBlur: 'blur-[2.5px] scale-[1.02]',
    scrim:
      'linear-gradient(180deg, rgba(242,249,255,0.52) 0%, rgba(245,250,255,0.44) 48%, rgba(238,246,255,0.58) 100%)',
  },
  frost: {
    imgOpacity: 'opacity-45',
    imgBlur: 'blur-[10px] scale-[1.06]',
    scrim:
      'linear-gradient(180deg, rgba(246,250,255,0.86) 0%, rgba(245,249,255,0.84) 55%, rgba(240,247,255,0.90) 100%)',
  },
};

export function WinterAtmosphere({ veil }: WinterAtmosphereProps) {
  const cfg = VEIL_STYLES[veil];

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none" aria-hidden="true">
      {/* Reference anime winter artwork gently veiled behind frosted glass */}
      <img
        src={`${import.meta.env.BASE_URL}winter-muse.jpg`}
        alt=""
        className={`w-full h-full object-cover object-[center_20%] transition-all duration-500 ${cfg.imgOpacity} ${cfg.imgBlur}`}
      />

      {/* Luminous snow-mist scrim to maintain crisp legibility */}
      <div
        className="absolute inset-0 transition-all duration-500"
        style={{ background: cfg.scrim }}
      />

      {/* Sunlit morning overexposure flare (top-left cerulean bloom + bottom-right crimson silk warmth) */}
      <div
        className="absolute -top-24 -left-24 w-[52vw] h-[52vw] max-w-[760px] max-h-[760px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(255,255,255,0.88) 0%, rgba(124,196,255,0.28) 42%, rgba(29,123,255,0) 72%)',
        }}
      />
      <div
        className="absolute -bottom-32 -right-24 w-[46vw] h-[46vw] max-w-[680px] max-h-[680px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(224,40,46,0.14) 0%, rgba(240,62,71,0.05) 45%, rgba(224,40,46,0) 74%)',
        }}
      />

      {/* Floating winter snow-light bokeh particles */}
      {SNOW_MOTES.map((m, idx) => (
        <span
          key={idx}
          className="snow-mote absolute rounded-full"
          style={
            {
              left: m.x,
              top: m.y,
              width: `${m.size}px`,
              height: `${m.size}px`,
              backgroundColor: m.tint,
              boxShadow: `0 0 ${m.size * 2.4}px ${m.tint}`,
              '--mote-dur': m.dur,
              '--mote-delay': m.delay,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
