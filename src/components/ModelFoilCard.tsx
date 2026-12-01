import { useRef, type MouseEvent } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { LockOpen, Palette, Plus, Trophy } from '@phosphor-icons/react';
import type { CardRarity, ModelRankings } from '../types/periodic';

export interface FoilCardData {
  id: string;
  symbol: string;
  atomicTag: string;
  name: string;
  lab: string;
  rarity: CardRarity;
  verticalSeal: string;
  accentHex: string;
  contextWindow: string;
  releaseWindow: string;
  aaIndex?: number;
  rankings?: ModelRankings;
  wavelength?: string;
  openWeight?: boolean;
  inputPricePerM: number | null;
  outputPricePerM: number | null;
  tagline: string;
  metrics: {
    intelligence: number;
    speed: number;
    value: number;
    agentic: number;
  };
  shells?: number[];
}

interface ModelFoilCardProps {
  data: FoilCardData;
  selected?: boolean;
  featured?: boolean;
  onSelect: () => void;
  onAddCompound: () => void;
}

const RARITY_STYLES: Record<CardRarity, { label: string; bg: string; text: string }> = {
  APEX: { label: 'SSR · 旗舰', bg: '#E0282E', text: '#FFFFFF' },
  AGENT: { label: 'SR · 代理', bg: '#1D7BFF', text: '#FFFFFF' },
  PRO: { label: 'SR · 高阶', bg: '#132238', text: '#FFFFFF' },
  SPEED: { label: 'R · 极速', bg: '#0284C7', text: '#FFFFFF' },
  SPEC: { label: 'SR · 专精', bg: '#3730A3', text: '#FFFFFF' },
};

export function ModelFoilCard({
  data,
  selected = false,
  featured = false,
  onSelect,
  onAddCompound,
}: ModelFoilCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  // Smooth 3D pointer tilt outside React render loop (zero useState!)
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 220, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 220, damping: 24 });

  const rotateY = useTransform(smoothX, [0, 1], [-7, 7]);
  const rotateX = useTransform(smoothY, [0, 1], [7, -7]);
  const glareX = useTransform(smoothX, [0, 1], [15, 85]);
  const glareY = useTransform(smoothY, [0, 1], [10, 85]);

  const holoBackground = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.68) 0%, rgba(124,196,255,0.22) 32%, transparent 66%)`;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reduceMotion || !cardRef.current) return;
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover)').matches) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const rarityStyle = RARITY_STYLES[data.rarity];
  const shellCount = Math.min(data.shells?.length ?? 3, 4);
  const sealStamp = data.verticalSeal.includes('·')
    ? data.verticalSeal.split('·')[1].trim()
    : data.verticalSeal;

  return (
    <div style={{ perspective: 950 }} className="h-full">
      <motion.div
        ref={cardRef}
        role="button"
        tabIndex={0}
        onClick={onSelect}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect();
          }
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={reduceMotion ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className={`group relative h-full rounded-[14px] p-[6px] foil-card-shell transition-shadow duration-200 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D7BFF] ${
          selected ? 'ring-2 ring-[#1D7BFF] ring-offset-2 ring-offset-white/80' : ''
        }`}
      >
        {/* Inner Ornamental Filigree Frame */}
        <div
          className="relative h-full rounded-[10px] border flex flex-col overflow-hidden bg-white/70"
          style={{
            borderColor: `${data.accentHex}38`,
          }}
        >
          {/* 4 Corner Diamond Filigree Accents */}
          <span
            className="pointer-events-none absolute top-1.5 left-1.5 w-1.5 h-1.5 rotate-45 z-20"
            style={{ backgroundColor: data.accentHex }}
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute top-1.5 right-1.5 w-1.5 h-1.5 rotate-45 z-20 bg-[#E0282E]"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute bottom-1.5 left-1.5 w-1.5 h-1.5 rotate-45 z-20 bg-[#1D7BFF]/60"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute bottom-1.5 right-1.5 w-1.5 h-1.5 rotate-45 z-20"
            style={{ backgroundColor: data.accentHex }}
            aria-hidden="true"
          />

          {/* UPPER ART CHAMBER (Luminous Winter Sky + Orbital Filigree + Monogram) */}
          <div
            className={`relative overflow-hidden px-3.5 pt-3 pb-3.5 flex flex-col justify-between ${
              featured ? 'min-h-[168px]' : 'min-h-[146px]'
            }`}
            style={{
              background: `linear-gradient(148deg, ${data.accentHex}1F 0%, rgba(255,255,255,0.88) 46%, rgba(235,245,255,0.92) 78%, rgba(255,240,242,0.75) 100%)`,
            }}
          >
            {/* Subtle backlit spectral orb */}
            <div
              className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full blur-2xl opacity-40"
              style={{ backgroundColor: data.accentHex }}
              aria-hidden="true"
            />

            {/* Engraved Celestial Orbital SVG Watermark */}
            <svg
              viewBox="0 0 220 150"
              className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
              aria-hidden="true"
            >
              <line x1="110" y1="0" x2="110" y2="150" stroke={data.accentHex} strokeOpacity="0.16" strokeWidth="0.7" strokeDasharray="2 3" />
              <line x1="0" y1="75" x2="220" y2="75" stroke={data.accentHex} strokeOpacity="0.16" strokeWidth="0.7" strokeDasharray="2 3" />
              {Array.from({ length: shellCount }).map((_, i) => {
                const r = 34 + i * 19;
                return (
                  <circle
                    key={i}
                    cx="110"
                    cy="78"
                    r={r}
                    fill="none"
                    stroke={data.accentHex}
                    strokeOpacity={0.28 - i * 0.05}
                    strokeWidth={i === 0 ? 1.15 : 0.8}
                  />
                );
              })}
              {/* Decorative orbiting crystal nodes */}
              <circle cx="144" cy="78" r="2.8" fill={data.accentHex} />
              <circle cx="72" cy="54" r="2.2" fill="#E0282E" fillOpacity="0.8" />
              <circle cx="132" cy="36" r="2" fill="#1D7BFF" fillOpacity="0.75" />
            </svg>

            {/* Giant Ghost Symbol Watermark */}
            <span
              className="pointer-events-none font-display font-bold text-[88px] leading-none absolute -bottom-4 left-2 select-none opacity-[0.06]"
              style={{ color: data.accentHex }}
              aria-hidden="true"
            >
              {data.symbol}
            </span>

            {/* Top Seal Bar: Atomic Tag (Left) + Rarity Crest (Right) */}
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="font-mono-tech text-[10.5px] font-bold px-2 py-0.5 rounded-[4px] bg-white/92 border border-white text-[#132238] shadow-2xs">
                {data.atomicTag}
              </span>
              <span
                className="font-mono-tech text-[9.5px] font-bold px-2 py-0.5 rounded-[4px] tracking-wider shadow-2xs"
                style={{ backgroundColor: rarityStyle.bg, color: rarityStyle.text }}
              >
                {rarityStyle.label}
              </span>
            </div>

            {/* Centerpiece Crystal Emblem + Right-Edge Vertical Calligraphic Seal */}
            <div className="relative z-10 flex items-center justify-center my-auto py-2">
              <div
                className="relative w-16 h-16 rounded-full bg-white/95 border-2 flex flex-col items-center justify-center shadow-[0_8px_24px_rgba(19,34,56,0.12)] group-hover:scale-105 transition-transform duration-200"
                style={{
                  borderColor: data.accentHex,
                  boxShadow: `0 0 0 4px rgba(255,255,255,0.72), 0 8px 22px ${data.accentHex}33`,
                }}
              >
                <span
                  className="font-display text-[28px] font-bold leading-none tracking-tight"
                  style={{ color: data.accentHex }}
                >
                  {data.symbol}
                </span>
                {(data.rankings?.aaScore ?? data.aaIndex) !== undefined && (
                  <span className="font-mono-tech text-[8.5px] font-bold text-[#466080] mt-0.5">
                    AA {data.rankings?.aaScore ?? data.aaIndex}
                  </span>
                )}
              </div>

              {/* Single-Column Anime Art-Book Vertical Calligraphic Seal on Right Edge */}
              <span
                className="vertical-seal whitespace-nowrap absolute right-0.5 top-1/2 -translate-y-1/2 text-[9.5px] leading-none font-bold px-1.5 py-2 rounded-[4px] bg-white/84 border border-white text-[#132238] shadow-2xs"
                aria-hidden="true"
              >
                {sealStamp}
              </span>
            </div>

            {/* Dual Leaderboard Rank Medallions (AA Intelligence + Design/WebDev Arena) */}
            {(data.rankings?.aaRank !== undefined || data.rankings?.designRank !== undefined) && (
              <div className="relative z-10 flex items-center justify-center gap-1.5 pt-0.5 flex-wrap">
                {data.rankings?.aaRank !== undefined && (
                  <span
                    className={`inline-flex items-center gap-1 font-mono-tech text-[9.5px] font-bold px-1.5 py-0.5 rounded-[4px] border shadow-2xs whitespace-nowrap ${
                      data.rankings.aaRank === 1
                        ? 'bg-[#FEF3C7] text-[#B45309] border-[#F59E0B]'
                        : data.rankings.aaRank <= 3
                          ? 'bg-[#EAF4FF] text-[#1D7BFF] border-[#9AC4F5]'
                          : 'bg-white/90 text-[#132238] border-white'
                    }`}
                  >
                    <Trophy size={9.5} weight="fill" />
                    <span>AA #{data.rankings.aaRank}</span>
                  </span>
                )}
                {data.rankings?.designRank !== undefined && (
                  <span
                    className={`inline-flex items-center gap-1 font-mono-tech text-[9.5px] font-bold px-1.5 py-0.5 rounded-[4px] border shadow-2xs whitespace-nowrap ${
                      data.rankings.designRank <= 5
                        ? 'bg-[#FFF1F2] text-[#E0282E] border-[#FDA4AF]'
                        : 'bg-white/90 text-[#466080] border-white'
                    }`}
                  >
                    <Palette size={9.5} weight="fill" />
                    <span>
                      {data.rankings.designBoard === 'WebDev' ? '设计' : data.rankings.designBoard} #
                      {data.rankings.designRank}
                    </span>
                  </span>
                )}
              </div>
            )}

            {/* Diagonal Foil Sheen Sweep */}
            <div
              className="foil-sweep-bar pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/70 to-transparent opacity-0 group-hover:opacity-100"
              aria-hidden="true"
            />
          </div>

          {/* CENTER ORNAMENTAL CRYSTAL DIVIDER */}
          <div className="relative px-3 py-1 bg-white/95 border-y border-[#DCEBFC] flex items-center justify-between gap-2 text-[10px] font-mono-tech text-[#466080]">
            <span className="font-semibold text-[#132238]">{data.contextWindow} CTX</span>
            <span style={{ color: data.accentHex }} aria-hidden="true">
              ✦
            </span>
            <span>{data.wavelength ? `λ ${data.wavelength}` : data.releaseWindow}</span>
          </div>

          {/* LOWER FROSTED PEARL DATA PLATE */}
          <div className="flex-1 p-3.5 bg-gradient-to-b from-white/92 to-[#F6FAFF]/95 flex flex-col justify-between gap-2.5">
            <div>
              <div className="flex items-start justify-between gap-1.5">
                <div className="min-w-0">
                  <h3 className="font-display text-[15px] font-bold text-[#132238] leading-snug truncate">
                    {data.name}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[11px] font-medium text-[#5C7696] truncate">
                      {data.lab}
                    </span>
                    {data.openWeight && (
                      <span className="inline-flex items-center gap-0.5 font-mono-tech text-[9.5px] px-1.5 py-0 rounded bg-[#EAF4FF] text-[#1D7BFF] font-semibold">
                        <LockOpen size={9.5} weight="bold" />
                        开源
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <p className="text-[11.5px] text-[#354E6E] mt-1.5 leading-relaxed line-clamp-2">
                {data.tagline}
              </p>
            </div>

            {/* 3 Crisp Micro-Metric Bars */}
            <div className="space-y-1.5 pt-1 border-t border-[#E6F0FC]">
              {[
                { label: '推理', val: data.metrics.intelligence, color: data.accentHex },
                { label: '速度', val: data.metrics.speed, color: '#1D7BFF' },
                { label: '性价比', val: data.metrics.value, color: '#E0282E' },
              ].map((m) => (
                <div key={m.label} className="flex items-center gap-2 text-[10.5px]">
                  <span className="w-9 text-[#5C7696] shrink-0">{m.label}</span>
                  <div className="flex-1 h-[4px] rounded-full bg-[#E3EEFA] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${m.val}%`, backgroundColor: m.color }}
                    />
                  </div>
                  <span className="font-mono-tech w-6 text-right font-bold text-[#132238]">
                    {m.val}
                  </span>
                </div>
              ))}
            </div>

            {/* Card Footer: Price + Add to Compound */}
            <div className="pt-2 border-t border-[#E6F0FC] flex items-center justify-between gap-2">
              <div className="font-mono-tech text-[11px] font-bold text-[#132238]">
                {data.inputPricePerM !== null && data.outputPricePerM !== null
                  ? `$${data.inputPricePerM} / $${data.outputPricePerM}`
                  : '开源自托管'}
                <span className="text-[9.5px] font-normal text-[#5C7696]"> /M</span>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddCompound();
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[5px] bg-[#132238] hover:bg-[#1D7BFF] text-white text-[11px] font-semibold transition-colors active:translate-y-[1px] cursor-pointer"
              >
                <Plus size={11} weight="bold" />
                <span>合成</span>
              </button>
            </div>
          </div>

          {/* Pointer-Driven Iridescent Pearl Glare Overlay */}
          {!reduceMotion && (
            <motion.div
              className="pointer-events-none absolute inset-0 rounded-[10px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20"
              style={{ background: holoBackground }}
              aria-hidden="true"
            />
          )}
        </div>
      </motion.div>
    </div>
  );
}
