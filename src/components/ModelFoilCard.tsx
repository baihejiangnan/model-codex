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
import { formatPricePair } from '../utils/format';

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
  APEX: { label: 'SSR · 旗舰', bg: '#D92329', text: '#FFFFFF' },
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

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 220, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 220, damping: 24 });

  const rotateY = useTransform(smoothX, [0, 1], [-6, 6]);
  const rotateX = useTransform(smoothY, [0, 1], [6, -6]);
  const glareX = useTransform(smoothX, [0, 1], [15, 85]);
  const glareY = useTransform(smoothY, [0, 1], [10, 85]);

  const holoBackground = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.62) 0%, rgba(124,196,255,0.18) 32%, transparent 66%)`;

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
          if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            onSelect();
          }
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={reduceMotion ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className={`group relative h-full rounded-[14px] p-[5px] foil-card-shell transition-[box-shadow,border-color] duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D7BFF] ${
          selected ? 'ring-2 ring-[#1D7BFF] ring-offset-2 ring-offset-white/90' : ''
        }`}
      >
        {/* Inner Porcelain Frame */}
        <div
          className="relative h-full rounded-[10px] border flex flex-col overflow-hidden bg-white/85"
          style={{
            borderColor: `${data.accentHex}38`,
          }}
        >
          {/* UPPER ART CHAMBER */}
          <div
            className={`relative overflow-hidden px-3.5 pt-3 pb-3 flex flex-col justify-between ${
              featured ? 'min-h-[164px]' : 'min-h-[146px]'
            }`}
            style={{
              background: `linear-gradient(148deg, ${data.accentHex}1B 0%, rgba(255,255,255,0.92) 48%, rgba(240,247,255,0.94) 80%, rgba(255,244,245,0.78) 100%)`,
            }}
          >
            {/* Soft backlit spectral orb */}
            <div
              className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full blur-2xl opacity-32"
              style={{ backgroundColor: data.accentHex }}
              aria-hidden="true"
            />

            {/* Engraved Orbital SVG Watermark */}
            <svg
              viewBox="0 0 220 150"
              className="pointer-events-none absolute inset-0 w-full h-full opacity-50"
              aria-hidden="true"
            >
              <line x1="110" y1="0" x2="110" y2="150" stroke={data.accentHex} strokeOpacity="0.14" strokeWidth="0.7" strokeDasharray="2 3" />
              <line x1="0" y1="75" x2="220" y2="75" stroke={data.accentHex} strokeOpacity="0.14" strokeWidth="0.7" strokeDasharray="2 3" />
              {Array.from({ length: shellCount }).map((_, i) => {
                const r = 34 + i * 19;
                return (
                  <circle
                    key={i}
                    cx="110"
                    cy="76"
                    r={r}
                    fill="none"
                    stroke={data.accentHex}
                    strokeOpacity={0.26 - i * 0.05}
                    strokeWidth={i === 0 ? 1.15 : 0.8}
                  />
                );
              })}
              <circle cx="144" cy="76" r="2.6" fill={data.accentHex} />
              <circle cx="72" cy="54" r="2" fill="#D92329" fillOpacity="0.75" />
            </svg>

            {/* Ghost Symbol Watermark */}
            <span
              className="pointer-events-none font-display font-bold text-[84px] leading-none absolute -bottom-4 left-2 select-none opacity-[0.05]"
              style={{ color: data.accentHex }}
              aria-hidden="true"
            >
              {data.symbol}
            </span>

            {/* Top Seal Bar: Atomic Tag (Left) + Rarity Crest (Right) */}
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="font-mono-tech text-[11px] font-bold text-[#101E33]">
                {data.atomicTag}
              </span>
              <span
                className="font-mono-tech text-[10px] font-bold px-2 py-0.5 rounded-[4px] tracking-wide"
                style={{ backgroundColor: rarityStyle.bg, color: rarityStyle.text }}
              >
                {rarityStyle.label}
              </span>
            </div>

            {/* Centerpiece Crystal Emblem + Vertical Calligraphic Seal */}
            <div className="relative z-10 flex items-center justify-center my-auto py-1.5">
              <div
                className="relative w-16 h-16 rounded-full bg-white border-2 flex flex-col items-center justify-center group-hover:scale-105 transition-transform duration-200 ease-out"
                style={{
                  borderColor: data.accentHex,
                  boxShadow: `0 0 0 4px rgba(255,255,255,0.8), 0 8px 20px ${data.accentHex}2C`,
                }}
              >
                <span
                  className="font-display text-[28px] font-bold leading-none tracking-tight"
                  style={{ color: data.accentHex }}
                >
                  {data.symbol}
                </span>
                {(data.rankings?.aaScore ?? data.aaIndex) !== undefined && (
                  <span className="font-mono-tech text-[9.5px] font-bold text-[#3C5470] mt-0.5">
                    AA {data.rankings?.aaScore ?? data.aaIndex}
                  </span>
                )}
              </div>

              <span
                className="vertical-seal whitespace-nowrap absolute right-0 top-1/2 -translate-y-1/2 text-[10.5px] leading-none font-bold px-1.5 py-2 rounded-[4px] bg-white/90 border border-[#DCEBFC] text-[#101E33]"
                aria-hidden="true"
              >
                {sealStamp}
              </span>
            </div>

            {/* Clean Typographic Rank Line */}
            {(data.rankings?.aaRank !== undefined || data.rankings?.designRank !== undefined) && (
              <div className="relative z-10 flex items-center justify-center gap-3 pt-0.5 font-mono-tech text-[11px] font-bold">
                {data.rankings?.aaRank !== undefined && (
                  <span className="inline-flex items-center gap-1 text-[#1356C8]">
                    <Trophy size={11} weight="fill" aria-hidden="true" />
                    <span>AA #{data.rankings.aaRank}</span>
                  </span>
                )}
                {data.rankings?.designRank !== undefined && (
                  <span className="inline-flex items-center gap-1 text-[#D92329]">
                    <Palette size={11} weight="fill" aria-hidden="true" />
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

          {/* CENTER SPEC STRIP */}
          <div className="relative px-3.5 py-1.5 bg-white border-y border-[#DCEBFC] flex items-center justify-between gap-2 text-[11px] font-mono-tech text-[#3C5470]">
            <span className="font-semibold text-[#101E33]">{data.contextWindow} 上下文</span>
            <span>{data.wavelength ? `λ ${data.wavelength}` : data.releaseWindow}</span>
          </div>

          {/* LOWER FROSTED DATA PLATE */}
          <div className="flex-1 p-3.5 bg-gradient-to-b from-white to-[#F7FAFF] flex flex-col justify-between gap-3">
            <div>
              <h3 className="font-display text-[16px] font-bold text-[#101E33] leading-snug truncate">
                {data.name}
              </h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[12px] font-medium text-[#506A87] truncate">
                  {data.lab}
                </span>
                {data.openWeight && (
                  <span className="inline-flex items-center gap-0.5 text-[11px] text-[#1356C8] font-semibold">
                    <LockOpen size={11} weight="bold" aria-hidden="true" />
                    开源
                  </span>
                )}
              </div>

              <p
                className={`text-[12.5px] text-[#283F5C] mt-2 leading-relaxed ${
                  featured ? 'line-clamp-3' : 'line-clamp-2'
                }`}
              >
                {data.tagline}
              </p>
            </div>

            {/* 3 Crisp Metric Bars */}
            <div className="space-y-1.5 pt-2 border-t border-[#E6F0FC]">
              {[
                { label: '推理', val: data.metrics.intelligence, color: data.accentHex },
                { label: '速度', val: data.metrics.speed, color: '#1D7BFF' },
                { label: '性价比', val: data.metrics.value, color: '#D92329' },
              ].map((m) => (
                <div key={m.label} className="flex items-center gap-2 text-[11.5px]">
                  <span className="w-10 text-[#506A87] shrink-0">{m.label}</span>
                  <div className="flex-1 h-[4px] rounded-full bg-[#E3EEFA] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${m.val}%`, backgroundColor: m.color }}
                    />
                  </div>
                  <span className="font-mono-tech w-6 text-right font-bold text-[#101E33]">
                    {m.val}
                  </span>
                </div>
              ))}
            </div>

            {/* Card Footer: Price + Add to Compound */}
            <div className="pt-2.5 border-t border-[#E6F0FC] flex items-center justify-between gap-2">
              <div className="font-mono-tech text-[12px] font-bold text-[#101E33]">
                {formatPricePair(data.inputPricePerM, data.outputPricePerM, { compact: true, fallback: '开源自托管' })}
                <span className="text-[10.5px] font-normal text-[#506A87]"> / 1M</span>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddCompound();
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-[#132238] hover:bg-[#1D7BFF] text-white text-[11.5px] font-semibold transition-[background-color,transform] duration-150 active:translate-y-[1px] cursor-pointer"
              >
                <Plus size={11.5} weight="bold" aria-hidden="true" />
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
