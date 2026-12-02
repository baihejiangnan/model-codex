import type { CSSProperties } from 'react';

export type VeilPreset = 'clear' | 'mist' | 'frost';

interface WinterAtmosphereProps {
  veil: VeilPreset;
}

/* Restraint: 8 subtle snow-light bokeh motes instead of busy particle noise */
const SNOW_MOTES = [
  { x: '8%', y: '18%', size: 5, dur: '10s', delay: '0s', tint: 'rgba(255,255,255,0.88)' },
  { x: '22%', y: '14%', size: 5.5, dur: '13s', delay: '-4s', tint: 'rgba(255,255,255,0.84)' },
  { x: '36%', y: '76%', size: 4, dur: '11s', delay: '-1.5s', tint: 'rgba(124,196,255,0.75)' },
  { x: '54%', y: '16%', size: 4.5, dur: '11.5s', delay: '-5s', tint: 'rgba(255,255,255,0.86)' },
  { x: '68%', y: '72%', size: 3.5, dur: '12s', delay: '-2.5s', tint: 'rgba(217,35,41,0.28)' },
  { x: '79%', y: '20%', size: 4.5, dur: '12.5s', delay: '-1.5s', tint: 'rgba(96,178,255,0.78)' },
  { x: '88%', y: '48%', size: 5.5, dur: '14s', delay: '-3.5s', tint: 'rgba(255,255,255,0.85)' },
  { x: '13%', y: '78%', size: 4, dur: '11s', delay: '-5.5s', tint: 'rgba(124,196,255,0.68)' },
];

/* Scale >= 1.12 & object-top-biased framing cleanly crops out the corner artwork stamp while preserving the sunlit cerulean/crimson atmosphere */
const VEIL_STYLES: Record<VeilPreset, { imgOpacity: string; imgFilter: string; scrim: string }> = {
  clear: {
    imgOpacity: 'opacity-85',
    imgFilter: 'blur-[1.5px] scale-[1.12]',
    scrim:
      'linear-gradient(180deg, rgba(242,248,255,0.48) 0%, rgba(246,250,255,0.38) 48%, rgba(238,245,255,0.56) 100%)',
  },
  mist: {
    imgOpacity: 'opacity-65',
    imgFilter: 'blur-[5px] scale-[1.14]',
    scrim:
      'linear-gradient(180deg, rgba(244,249,255,0.68) 0%, rgba(247,251,255,0.64) 50%, rgba(240,247,255,0.74) 100%)',
  },
  frost: {
    imgOpacity: 'opacity-30',
    imgFilter: 'blur-[14px] scale-[1.16]',
    scrim:
      'linear-gradient(180deg, rgba(247,250,255,0.90) 0%, rgba(247,250,255,0.88) 55%, rgba(243,248,255,0.93) 100%)',
  },
};

export function WinterAtmosphere({ veil }: WinterAtmosphereProps) {
  const cfg = VEIL_STYLES[veil];

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none" aria-hidden="true">
      {/* Winter anime artwork gently veiled behind porcelain mist */}
      <img
        src={`${import.meta.env.BASE_URL}winter-muse.jpg`}
        alt=""
        className={`w-full h-full object-cover object-[center_14%] transition-[opacity,filter,transform] duration-500 ease-out ${cfg.imgOpacity} ${cfg.imgFilter}`}
      />

      {/* Luminous porcelain snow-mist scrim for high-contrast figure-ground separation */}
      <div
        className="absolute inset-0 transition-[background] duration-500 ease-out"
        style={{ background: cfg.scrim }}
      />

      {/* Sunlit morning overexposure flare (top-left cerulean bloom + bottom-right camellia warmth) */}
      <div
        className="absolute -top-24 -left-24 w-[52vw] h-[52vw] max-w-[760px] max-h-[760px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(255,255,255,0.85) 0%, rgba(124,196,255,0.22) 44%, rgba(29,123,255,0) 72%)',
        }}
      />
      <div
        className="absolute -bottom-32 -right-24 w-[46vw] h-[46vw] max-w-[680px] max-h-[680px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(217,35,41,0.10) 0%, rgba(240,62,71,0.04) 45%, rgba(217,35,41,0) 74%)',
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
              boxShadow: `0 0 ${m.size * 2.2}px ${m.tint}`,
              '--mote-dur': m.dur,
              '--mote-delay': m.delay,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
