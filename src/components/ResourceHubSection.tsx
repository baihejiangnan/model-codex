import { ArrowUpRight, Compass } from '@phosphor-icons/react';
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
        compact ? 'rounded-[14px] p-3.5 space-y-3' : 'rounded-[12px] p-5 space-y-4'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2.5">
          <span
            className={`rounded-[8px] bg-[#132238] text-[#7CC4FF] flex items-center justify-center shrink-0 shadow-2xs ${
              compact ? 'w-7.5 h-7.5' : 'w-8.5 h-8.5'
            }`}
          >
            <Compass size={compact ? 16 : 18} weight="bold" aria-hidden="true" />
          </span>
          <div>
            <h3
              className={`font-display font-bold text-[#101E33] leading-tight ${
                compact ? 'text-[15px]' : 'text-[17px]'
              }`}
            >
              精选实用网站 · AI 资讯、比价与教程传送门
            </h3>
            <p className="text-[12px] text-[#506A87] mt-0.5">
              高频查资讯、比订阅价、看开卡上手教程与核验权威原榜的常用入口
            </p>
          </div>
        </div>
        {!compact && (
          <span className="text-[12px] font-medium text-[#506A87]">外链将在新标签页打开</span>
        )}
      </div>

      {/* Primary Featured 3 Sites */}
      <div className={compact ? 'space-y-2.5' : 'grid grid-cols-1 md:grid-cols-3 gap-3.5'}>
        {featured.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative block rounded-[10px] p-3.5 specimen-crystal border border-[#D4E5F9] hover:border-[#1D7BFF] transition-[transform,border-color,box-shadow] duration-150 hover:-translate-y-[1.5px] active:scale-[0.99] overflow-hidden"
          >
            <span
              className="absolute inset-x-0 top-0 h-[3px]"
              style={{ backgroundColor: item.accentHex }}
              aria-hidden="true"
            />
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-baseline gap-2 flex-wrap text-[11.5px]">
                  <span className="font-bold" style={{ color: item.accentHex }}>
                    {item.category}
                  </span>
                  <span className="font-mono-tech text-[#506A87] truncate">{item.domain}</span>
                </div>
                <div className="font-display text-[15.5px] font-bold text-[#101E33] group-hover:text-[#1D7BFF] transition-colors mt-1 leading-snug">
                  {item.name}
                </div>
              </div>
              <span className="w-7 h-7 rounded-[7px] bg-[#EEF5FD] group-hover:bg-[#132238] text-[#1356C8] group-hover:text-white flex items-center justify-center shrink-0 transition-colors duration-150">
                <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
              </span>
            </div>

            <p className="text-[12.5px] text-[#3C5470] mt-1.5 leading-relaxed">{item.description}</p>

            {item.caution && (
              <p className="text-[11.5px] text-[#506A87] mt-2 pt-2 border-t border-[#E6F0FC]">
                提示：{item.caution}
              </p>
            )}
          </a>
        ))}
      </div>

      {/* Secondary Official Benchmark & API Portals */}
      <div className={compact ? 'grid grid-cols-2 gap-2' : 'grid grid-cols-2 lg:grid-cols-4 gap-3'}>
        {references.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group p-3 rounded-[9px] bg-white/95 hover:bg-white border border-[#D4E5F9] hover:border-[#1D7BFF] shadow-2xs transition-[border-color,transform] duration-150 flex flex-col justify-between gap-1 active:scale-[0.98]"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[11px] font-bold" style={{ color: item.accentHex }}>
                {item.category}
              </span>
              <ArrowUpRight
                size={13}
                weight="bold"
                className="text-[#506A87] group-hover:text-[#1D7BFF] transition-colors shrink-0"
                aria-hidden="true"
              />
            </div>
            <div className="font-display text-[14px] font-bold text-[#101E33] group-hover:text-[#1D7BFF] transition-colors truncate mt-0.5">
              {item.name}
            </div>
            <div className="text-[11.5px] text-[#506A87] line-clamp-2 leading-snug">
              {item.subtitle}
            </div>
          </a>
        ))}
      </div>

      {/* Disclaimer */}
      <p className="text-[11.5px] text-[#506A87] leading-relaxed">
        外链免责：以上第三方站点仅供资讯、比价、入门学习与核验原榜使用，本站与上述站点无隶属关系，亦不对外部交易作担保，请理性甄别并注意账号安全。
      </p>
    </div>
  );
}
