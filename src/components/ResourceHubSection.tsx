import { ArrowUpRight, Compass, Sparkle } from '@phosphor-icons/react';
import { USEFUL_RESOURCES } from '../data/resources';

interface ResourceHubSectionProps {
  compact?: boolean;
}

export function ResourceHubSection({ compact = false }: ResourceHubSectionProps) {
  const featured = USEFUL_RESOURCES.filter((r) => r.featured);
  const references = USEFUL_RESOURCES.filter((r) => !r.featured);

  return (
    <div
      className={`glass-stage ${
        compact ? 'rounded-[15px] p-3.5 space-y-3' : 'rounded-[12px] p-4 space-y-3.5'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <span
            className={`rounded-[8px] bg-gradient-to-br from-[#1D7BFF] to-[#0D9488] text-white flex items-center justify-center shrink-0 shadow-xs ${
              compact ? 'w-7 h-7' : 'w-8 h-8'
            }`}
          >
            <Compass size={compact ? 15 : 17} weight="bold" />
          </span>
          <div>
            <h3
              className={`font-display font-bold text-[#132238] leading-tight ${
                compact ? 'text-[14.5px]' : 'text-[16px]'
              }`}
            >
              精选实用网站 · AI 资讯 / 比价 / 教程传送门
            </h3>
            <p className="text-[11px] text-[#5C7696]">
              高频查资讯、比订阅价、看开卡上手教程与核验权威原榜的常用入口
            </p>
          </div>
        </div>
        {!compact && (
          <span className="inline-flex items-center gap-1 font-mono-tech text-[10.5px] font-semibold text-[#1D7BFF]">
            <Sparkle size={12} weight="fill" className="text-[#E0282E]" />
            <span>外链新标签页安全打开</span>
          </span>
        )}
      </div>

      {/* Primary Featured 3 Sites (AIHOT, AiCheap, AI使用指南) */}
      <div className={compact ? 'space-y-2.5' : 'grid grid-cols-1 md:grid-cols-3 gap-3'}>
        {featured.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative block rounded-[11px] p-3.5 specimen-crystal border border-white hover:border-[#1D7BFF]/60 transition-all hover:-translate-y-[1.5px] active:scale-[0.99] overflow-hidden"
          >
            <span
              className="absolute inset-x-0 top-0 h-[3px]"
              style={{ backgroundColor: item.accentHex }}
              aria-hidden="true"
            />
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className="font-mono-tech text-[9.5px] font-bold px-1.5 py-0.5 rounded text-white"
                    style={{ backgroundColor: item.accentHex }}
                  >
                    {item.category}
                  </span>
                  <span className="font-mono-tech text-[10px] text-[#5C7696] truncate">
                    {item.domain}
                  </span>
                </div>
                <div className="font-display text-[15px] font-bold text-[#132238] group-hover:text-[#1D7BFF] transition-colors mt-1.5 leading-snug">
                  {item.name}
                </div>
              </div>
              <span className="w-7 h-7 rounded-[7px] bg-[#EAF4FF] group-hover:bg-[#1D7BFF] text-[#1D7BFF] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                <ArrowUpRight size={14} weight="bold" />
              </span>
            </div>

            <p className="text-[11.5px] text-[#354E6E] mt-1.5 leading-relaxed">
              {item.description}
            </p>

            {item.caution && (
              <p className="text-[10px] text-[#748CA8] mt-1.5 pt-1.5 border-t border-[#E6F0FC]">
                提示：{item.caution}
              </p>
            )}
          </a>
        ))}
      </div>

      {/* Secondary Official Benchmark & API Portals */}
      <div className={compact ? 'grid grid-cols-2 gap-2' : 'grid grid-cols-2 lg:grid-cols-4 gap-2.5'}>
        {references.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group p-2.5 rounded-[9px] bg-white/88 hover:bg-white border border-white hover:border-[#1D7BFF]/50 shadow-2xs transition-all flex flex-col justify-between gap-1 active:scale-[0.98]"
          >
            <div className="flex items-center justify-between gap-1">
              <span
                className="font-mono-tech text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#F1F6FC]"
                style={{ color: item.accentHex }}
              >
                {item.category}
              </span>
              <ArrowUpRight
                size={12}
                weight="bold"
                className="text-[#748CA8] group-hover:text-[#1D7BFF] transition-colors shrink-0"
              />
            </div>
            <div className="font-display text-[13px] font-bold text-[#132238] group-hover:text-[#1D7BFF] transition-colors truncate mt-0.5">
              {item.name}
            </div>
            <div className="text-[10.5px] text-[#5C7696] line-clamp-2 leading-snug">
              {item.subtitle}
            </div>
          </a>
        ))}
      </div>

      {/* Disclaimer */}
      <p className="text-[10px] text-[#748CA8] leading-snug">
        外链免责：以上第三方站点仅供资讯、比价、入门学习与核验原榜使用，本站与上述站点无隶属关系，亦不对外部交易作担保，请理性甄别并注意账号安全。
      </p>
    </div>
  );
}
