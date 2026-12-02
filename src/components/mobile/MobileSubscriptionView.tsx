import { useMemo, useState } from 'react';
import {
  CaretDown,
  CaretUp,
  CheckCircle,
  Crown,
  Gift,
  Lightning,
  Tag,
  Wallet,
  WarningCircle,
} from '@phosphor-icons/react';
import {
  SUBSCRIPTION_GOLDEN_COMBOS,
  SUBSCRIPTION_PLANS,
  TOP_VALUE_PICKS,
} from '../../data/subscriptions';
import { ResourceHubSection } from '../ResourceHubSection';
import type {
  SubscriptionBudgetBucket,
  SubscriptionPlan,
  SubscriptionTierGrade,
} from '../../types/periodic';

interface MobileSubscriptionViewProps {
  searchQuery: string;
}

type BudgetFilter = 'all' | SubscriptionBudgetBucket;
type ScenarioFilter = 'all' | 'coding' | 'daily' | 'cn-direct' | 'caution';
type SortMode = 'score' | 'price-asc' | 'leverage';

const GRADE_STYLE: Record<
  SubscriptionTierGrade,
  { label: string; bg: string; text: string; border: string }
> = {
  S: { label: 'S 级必看', bg: '#EAF4FF', text: '#1D7BFF', border: '#9AC4F5' },
  A: { label: 'A 级真香', bg: '#ECFDF5', text: '#0F766E', border: '#99F6E4' },
  B: { label: 'B 级按需', bg: '#FEF3C7', text: '#B45309', border: '#FCD34D' },
  C: { label: 'C 级慎入', bg: '#FFF1F2', text: '#E0282E', border: '#FDA4AF' },
};

export function MobileSubscriptionView({ searchQuery }: MobileSubscriptionViewProps) {
  const [budget, setBudget] = useState<BudgetFilter>('all');
  const [scenario, setScenario] = useState<ScenarioFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('score');
  const [expandedId, setExpandedId] = useState<string | null>('google-ai-pro');

  const query = searchQuery.trim().toLowerCase();

  const filteredPlans = useMemo(() => {
    const list = SUBSCRIPTION_PLANS.filter((p) => {
      if (budget !== 'all' && p.budgetBucket !== budget) return false;
      if (scenario !== 'all' && !p.scenarios.includes(scenario)) return false;
      if (!query) return true;
      const hay = [
        p.name,
        p.provider,
        p.verdictBadge,
        p.priceLabel,
        p.quotaHeadline,
        p.includedModels.join(' '),
        p.bestFor.join(' '),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(query);
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'price-asc') return a.monthlyRmbApprox - b.monthlyRmbApprox;
      if (sortMode === 'leverage') return b.leverageNumeric - a.leverageNumeric;
      return b.valueScore - a.valueScore;
    });
  }, [budget, scenario, sortMode, query]);

  const jumpToPlan = (planId: string) => {
    setBudget('all');
    setScenario('all');
    setExpandedId(planId);
    window.setTimeout(() => {
      const el = document.getElementById(`m-plan-${planId}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  return (
    <section className="px-3.5 pt-3 pb-24 space-y-4">
      {/* Compact Hero Banner */}
      <div className="glass-stage rounded-[15px] p-3.5 space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-[9px] bg-gradient-to-br from-[#0D9488] to-[#1D7BFF] text-white flex items-center justify-center shrink-0 shadow-xs">
            <Wallet size={16} weight="bold" />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-[15.5px] font-bold text-[#132238] leading-tight">
              AI 订阅性价比推荐榜
            </h2>
            <div className="font-mono-tech text-[10px] text-[#0F766E] font-semibold">
              2026.12 实测 · 月费 × 真实额度 × API 杠杆
            </div>
          </div>
        </div>
        <p className="text-[11.5px] text-[#506A87] leading-snug">
          价格与实测等值核验截至 2026 年 11 月下旬，各平台定价与滚窗限额随时变动，请以官网结账页及实测为准。
        </p>
      </div>

      {/* SECTION 1: Swipeable Top 3 Picks Carousel */}
      {!query && (
        <div className="space-y-2">
          <div className="flex items-center justify-between px-0.5">
            <div className="flex items-center gap-1.5">
              <Crown size={14} weight="fill" className="text-[#D97706]" />
              <h3 className="font-display text-[14.5px] font-bold text-[#132238]">
                近期三大王牌推荐
              </h3>
            </div>
            <span className="text-[10.5px] text-[#5C7696]">横滑查看 →</span>
          </div>

          <div className="-mx-3.5 px-3.5 overflow-x-auto no-scrollbar scroll-fade-x snap-x snap-proximity flex gap-2.5 pb-1">
            {TOP_VALUE_PICKS.map((pick, idx) => {
              const plan = SUBSCRIPTION_PLANS.find((p) => p.id === pick.planId);
              return (
                <button
                  key={pick.id}
                  type="button"
                  onClick={() => jumpToPlan(pick.planId)}
                  className="snap-center shrink-0 w-[82vw] max-w-[310px] rounded-[14px] p-3.5 foil-card-shell text-left relative overflow-hidden active:scale-[0.985] transition-transform"
                >
                  <span
                    className="absolute inset-x-0 top-0 h-[3.5px]"
                    style={{ backgroundColor: pick.accentHex }}
                    aria-hidden="true"
                  />
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className="font-mono-tech text-[10px] font-bold px-2 py-0.5 rounded text-white"
                      style={{ backgroundColor: pick.accentHex }}
                    >
                      TOP {idx + 1} · {pick.awardTitle}
                    </span>
                    <span className="font-mono-tech text-[10.5px] font-bold text-[#132238]">
                      {pick.awardTag}
                    </span>
                  </div>
                  <div className="font-display text-[16px] font-bold text-[#132238] mt-2">
                    {plan?.name}
                  </div>
                  <div
                    className="font-mono-tech text-[11.5px] font-bold mt-0.5"
                    style={{ color: pick.accentHex }}
                  >
                    {pick.highlightMetric}
                  </div>
                  <p className="text-[11.5px] text-[#354E6E] mt-1.5 leading-relaxed">
                    {pick.reason}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 2: Swipeable Golden Combos Strip */}
      {!query && (
        <div className="space-y-2">
          <div className="flex items-center justify-between px-0.5">
            <div className="flex items-center gap-1.5">
              <Tag size={14} weight="bold" className="text-[#0D9488]" />
              <h3 className="font-display text-[14px] font-bold text-[#132238]">
                3 套黄金省钱组合
              </h3>
            </div>
            <span className="text-[10.5px] text-[#5C7696]">双池互备 →</span>
          </div>

          <div className="-mx-3.5 px-3.5 overflow-x-auto no-scrollbar scroll-fade-x snap-x snap-proximity flex gap-2.5 pb-1">
            {SUBSCRIPTION_GOLDEN_COMBOS.map((combo) => (
              <div
                key={combo.id}
                className="snap-start shrink-0 w-[268px] p-3 rounded-[13px] bg-white/92 border border-white shadow-[0_3px_12px_rgba(19,34,56,0.06)] space-y-1.5"
                style={{ borderLeftWidth: '3.5px', borderLeftColor: combo.accentHex }}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="font-display text-[13px] font-bold text-[#132238] truncate">
                    {combo.title}
                  </span>
                </div>
                <div
                  className="font-mono-tech text-[11px] font-bold"
                  style={{ color: combo.accentHex }}
                >
                  {combo.totalCost}
                </div>
                <div className="font-mono-tech text-[10.5px] font-semibold text-[#132238] bg-[#F2F8FF] rounded-[6px] px-2 py-1 leading-snug">
                  {combo.stack}
                </div>
                <p className="text-[11px] text-[#466080] leading-snug">{combo.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 3: Filter & Sort Panel */}
      <div className="glass-stage rounded-[14px] p-3 space-y-2.5">
        {/* Budget 4-way selector */}
        <div className="grid grid-cols-4 gap-1 p-0.5 rounded-[8px] bg-white/85 border border-white">
          {[
            { id: 'all', label: '全部' },
            { id: 'budget', label: '百元内' },
            { id: 'mainstream', label: '$20档' },
            { id: 'heavy', label: '$100+' },
          ].map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setBudget(b.id as BudgetFilter)}
              className={`py-1.5 rounded-[6px] text-[11px] font-bold transition-colors whitespace-nowrap ${
                budget === b.id ? 'bg-[#0D9488] text-white shadow-2xs' : 'text-[#466080]'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>

        {/* Scenario horizontal pills */}
        <div className="-mx-1 px-1 overflow-x-auto no-scrollbar flex items-center gap-1.5">
          {[
            { id: 'all', label: '全部场景' },
            { id: 'coding', label: '编码主力' },
            { id: 'daily', label: '全能日常' },
            { id: 'cn-direct', label: '国内直连' },
            { id: 'caution', label: '避坑预警' },
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setScenario(s.id as ScenarioFilter)}
              className={`shrink-0 px-2.5 py-1 rounded-[7px] text-[11px] font-semibold whitespace-nowrap ${
                scenario === s.id
                  ? s.id === 'caution'
                    ? 'bg-[#E0282E] text-white'
                    : 'bg-[#1D7BFF] text-white'
                  : 'bg-white/85 text-[#466080] border border-white'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Sort 3-way bar */}
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono-tech text-[10.5px] font-semibold text-[#5C7696]">
            共 {filteredPlans.length} 套方案
          </span>
          <div className="inline-flex items-center gap-0.5 p-0.5 rounded-[7px] bg-white/85 border border-white">
            {[
              { id: 'score', label: '性价比' },
              { id: 'price-asc', label: '低价' },
              { id: 'leverage', label: '杠杆' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSortMode(s.id as SortMode)}
                className={`px-2 py-0.5 rounded-[5px] text-[10.5px] font-semibold ${
                  sortMode === s.id ? 'bg-[#132238] text-white' : 'text-[#5C7696]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION 4: Dedicated Mobile Plan Cards */}
      {filteredPlans.length === 0 ? (
        <div className="glass-stage rounded-[14px] py-12 text-center text-[12.5px] text-[#5C7696]">
          没有符合条件的订阅方案，试试切换「全部」。
        </div>
      ) : (
        <div className="space-y-3">
          {filteredPlans.map((plan) => (
            <MobilePlanCard
              key={plan.id}
              plan={plan}
              expanded={expandedId === plan.id}
              onToggle={() => setExpandedId((prev) => (prev === plan.id ? null : plan.id))}
            />
          ))}
        </div>
      )}

      {/* SECTION 5: Curated Useful AI Portals (Compact Mobile Layout) */}
      <ResourceHubSection compact />
    </section>
  );
}

function MobilePlanCard({
  plan,
  expanded,
  onToggle,
}: {
  plan: SubscriptionPlan;
  expanded: boolean;
  onToggle: () => void;
}) {
  const grade = GRADE_STYLE[plan.grade];

  return (
    <article
      id={`m-plan-${plan.id}`}
      className="relative rounded-[15px] p-3.5 specimen-crystal border border-white space-y-2.5 overflow-hidden"
    >
      <span
        className="absolute left-0 top-3 bottom-3 w-[3.5px] rounded-r-full"
        style={{ backgroundColor: plan.accentHex }}
        aria-hidden="true"
      />

      {/* Row 1: Grade + Region + Score */}
      <div className="pl-1.5 flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className="font-mono-tech text-[9.5px] font-bold px-1.5 py-0.5 rounded border"
              style={{ backgroundColor: grade.bg, color: grade.text, borderColor: grade.border }}
            >
              {grade.label}
            </span>
            <span className="font-mono-tech text-[9.5px] px-1.5 py-0.5 rounded bg-[#F1F6FC] text-[#5C7696] font-semibold">
              {plan.region === 'cn' ? '国内直连' : '海外'}
            </span>
          </div>
          <h3 className="font-display text-[16px] font-bold text-[#132238] mt-1 leading-snug">
            {plan.name}
          </h3>
          <div className="text-[11px] font-semibold text-[#1D7BFF] mt-0.5">
            {plan.verdictBadge}
          </div>
        </div>

        {/* Right Price & Score */}
        <div className="text-right shrink-0">
          <div className="font-display text-[18px] font-bold text-[#132238] leading-none">
            {plan.priceLabel}
          </div>
          <div className="font-mono-tech text-[10px] text-[#5C7696] mt-0.5">
            {plan.region === 'global' ? `≈ ¥${plan.monthlyRmbApprox}/月` : plan.provider}
          </div>
          <div
            className="inline-flex items-center gap-1 mt-1 font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded border"
            style={{ backgroundColor: grade.bg, color: grade.text, borderColor: grade.border }}
          >
            性价比 {plan.valueScore}
          </div>
        </div>
      </div>

      {/* Included Models Pills */}
      <div className="pl-1.5 flex items-center gap-1 flex-wrap">
        {plan.includedModels.map((m) => (
          <span
            key={m}
            className="font-mono-tech text-[9.5px] font-semibold px-1.5 py-0.5 rounded bg-white border border-[#DCEBFC] text-[#132238]"
          >
            {m}
          </span>
        ))}
      </div>

      {/* Quota Highlight Box */}
      <div className="ml-1.5 p-2.5 rounded-[10px] bg-[#F3F8FF] border border-[#DCEBFC] space-y-1">
        <div className="flex items-start gap-1.5 text-[11.5px] font-bold text-[#132238] leading-snug">
          <Lightning size={13} weight="fill" className="text-[#1D7BFF] shrink-0 mt-0.5" />
          <span>{plan.quotaHeadline}</span>
        </div>
        <div className="font-mono-tech text-[10.5px] font-bold text-[#0F766E]">
          {plan.leverageLabel}
        </div>
        {plan.promoNote && (
          <div className="text-[10px] text-[#5C7696] leading-snug">{plan.promoNote}</div>
        )}
      </div>

      {/* Concise Pros & Caveat */}
      <div className="pl-1.5 space-y-1.5">
        <div className="p-2 rounded-[8px] bg-[#ECFDF5]/85 border border-[#CCFBF1] text-[11px] text-[#134E4A] leading-relaxed flex items-start gap-1.5">
          <CheckCircle size={13} weight="fill" className="text-[#0D9488] shrink-0 mt-0.5" />
          <span>
            <strong>值在哪：</strong>
            {plan.pros}
          </span>
        </div>
        <div className="p-2 rounded-[8px] bg-[#FFF1F2]/85 border border-[#FFE4E6] text-[11px] text-[#881337] leading-relaxed flex items-start gap-1.5">
          <WarningCircle size={13} weight="fill" className="text-[#E0282E] shrink-0 mt-0.5" />
          <span>
            <strong>避坑：</strong>
            {plan.caveat}
          </span>
        </div>
      </div>

      {/* Expandable Full Quota Details & Extras */}
      {expanded && (
        <div className="ml-1.5 p-2.5 rounded-[10px] bg-white/95 border border-[#DCEBFC] space-y-2 text-[11px] text-[#354E6E] leading-relaxed">
          <div>
            <div className="font-mono-tech text-[9.5px] font-bold text-[#5C7696] mb-0.5">
              详细额度与限速口径
            </div>
            <p>{plan.quotaDetail}</p>
          </div>
          {plan.extras && (
            <div className="flex items-start gap-1.5 pt-1.5 border-t border-[#E6F0FC] text-[#0F766E] font-medium">
              <Gift size={13} weight="bold" className="shrink-0 mt-0.5" />
              <span>附赠权益：{plan.extras}</span>
            </div>
          )}
          <div className="grid grid-cols-3 gap-2 pt-1.5 border-t border-[#E6F0FC] font-mono-tech text-[10px]">
            <div>
              额度 <strong className="text-[#1D7BFF]">{plan.scores.quota}</strong>
            </div>
            <div>
              模型 <strong className="text-[#132238]">{plan.scores.modelPower}</strong>
            </div>
            <div>
              杠杆 <strong className="text-[#0D9488]">{plan.scores.leverage}</strong>
            </div>
          </div>
        </div>
      )}

      {/* Expand Toggle Row */}
      <button
        type="button"
        onClick={onToggle}
        className="w-full pt-1.5 border-t border-[#E6F0FC] flex items-center justify-between text-[11px] font-semibold text-[#466080]"
      >
        <span>{expanded ? '收起额度细则' : '展开完整额度细则与权益'}</span>
        <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-[#748CA8]">
          <span>核验 {plan.verifiedDate}</span>
          {expanded ? <CaretUp size={12} weight="bold" /> : <CaretDown size={12} weight="bold" />}
        </span>
      </button>
    </article>
  );
}
