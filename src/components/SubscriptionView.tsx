import { useMemo, useState } from 'react';
import {
  CheckCircle,
  Crown,
  Gift,
  Lightning,
  Sparkle,
  Tag,
  WarningCircle,
} from '@phosphor-icons/react';
import {
  SUBSCRIPTION_GOLDEN_COMBOS,
  SUBSCRIPTION_PLANS,
  TOP_VALUE_PICKS,
} from '../data/subscriptions';
import { ResourceHubSection } from './ResourceHubSection';
import type {
  SubscriptionBudgetBucket,
  SubscriptionPlan,
  SubscriptionTierGrade,
} from '../types/periodic';

interface SubscriptionViewProps {
  searchQuery: string;
}

type BudgetFilter = 'all' | SubscriptionBudgetBucket;
type ScenarioFilter = 'all' | 'coding' | 'daily' | 'cn-direct' | 'caution';
type SortMode = 'score' | 'price-asc' | 'leverage';

const GRADE_STYLE: Record<
  SubscriptionTierGrade,
  { label: string; bg: string; text: string; border: string }
> = {
  S: { label: 'S · 闭眼冲', bg: '#EAF4FF', text: '#1356C8', border: '#9AC4F5' },
  A: { label: 'A · 高性价比', bg: '#ECFDF5', text: '#0F766E', border: '#99F6E4' },
  B: { label: 'B · 按需选择', bg: '#FEF3C7', text: '#92400E', border: '#FCD34D' },
  C: { label: 'C · 慎入避坑', bg: '#FFF1F2', text: '#C81E24', border: '#FDA4AF' },
};

export function SubscriptionView({ searchQuery }: SubscriptionViewProps) {
  const [budget, setBudget] = useState<BudgetFilter>('all');
  const [scenario, setScenario] = useState<ScenarioFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('score');
  const [focusedPlanId, setFocusedPlanId] = useState<string | null>(null);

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

  const scrollToPlan = (planId: string) => {
    setBudget('all');
    setScenario('all');
    setFocusedPlanId(planId);
    window.setTimeout(() => {
      const el = document.getElementById(`plan-card-${planId}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  return (
    <section className="w-full max-w-[1600px] mx-auto px-3 sm:px-5 pt-4 pb-24 space-y-5">
      {/* HEADER BANNER — Direct typography, clean disclaimer */}
      <div className="glass-stage rounded-[12px] px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 max-w-[78ch]">
          <h2 className="font-display text-[20px] sm:text-[22px] font-bold tracking-[-0.025em] text-[#101E33]">
            2026 年 12 月 AI 订阅性价比雷达
          </h2>
          <p className="text-[13px] text-[#3C5470] mt-1 leading-relaxed">
            综合对比国内外 14 款主流订阅与按量方案的真实价目、5 小时/周限速窗口、第三方实测 API 折算价值与近期涨价避坑红线。
          </p>
          <p className="text-[12px] text-[#506A87] mt-1">
            价格与实测等值核验截至 2026 年 11 月下旬，各平台随时可能调整定价或滚窗限额，请以官方结账页及实际使用体验为准。
          </p>
        </div>

        <div className="hidden xl:flex items-center gap-2 font-mono-tech text-[12px] font-semibold text-[#3C5470] shrink-0">
          <Sparkle size={14} weight="fill" className="text-[#D92329]" aria-hidden="true" />
          <span>14 套实测方案 · 含 API 折算杠杆</span>
        </div>
      </div>

      {/* SECTION 1: TOP 3 VALUE PICKS */}
      {!query && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {TOP_VALUE_PICKS.map((pick, idx) => (
            <button
              key={pick.id}
              type="button"
              onClick={() => scrollToPlan(pick.planId)}
              className="group relative rounded-[12px] p-4 foil-card-shell text-left transition-[transform,box-shadow,border-color] duration-150 hover:-translate-y-[2px] cursor-pointer overflow-hidden"
            >
              <span
                className="absolute inset-x-0 top-0 h-[3.5px]"
                style={{ backgroundColor: pick.accentHex }}
                aria-hidden="true"
              />
              <div className="flex items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-1 font-mono-tech text-[11.5px] font-bold"
                  style={{ color: pick.accentHex }}
                >
                  <Crown size={12.5} weight="fill" aria-hidden="true" />
                  TOP {idx + 1} · {pick.awardTitle}
                </span>
                <span className="font-mono-tech text-[12px] font-bold text-[#101E33]">
                  {pick.awardTag}
                </span>
              </div>

              <div className="font-display text-[18px] font-bold text-[#101E33] mt-2 group-hover:text-[#1D7BFF] transition-colors">
                {SUBSCRIPTION_PLANS.find((p) => p.id === pick.planId)?.name}
              </div>
              <div
                className="font-mono-tech text-[12.5px] font-semibold mt-0.5"
                style={{ color: pick.accentHex }}
              >
                {pick.highlightMetric}
              </div>
              <p className="text-[12.5px] text-[#3C5470] mt-2 leading-relaxed">{pick.reason}</p>
            </button>
          ))}
        </div>
      )}

      {/* SECTION 2: GOLDEN BUDGET COMBOS */}
      {!query && (
        <div className="glass-stage rounded-[12px] p-4 sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3.5">
            <div className="flex items-center gap-2">
              <Tag size={16} weight="bold" className="text-[#1D7BFF]" aria-hidden="true" />
              <h3 className="font-display text-[16px] font-bold text-[#101E33]">
                近期最省钱的 3 套「黄金实战组合」
              </h3>
            </div>
            <span className="text-[12px] text-[#506A87]">
              组合双池互备，破解单一平台 5 小时/周限速焦虑
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {SUBSCRIPTION_GOLDEN_COMBOS.map((combo) => (
              <div
                key={combo.id}
                className="p-3.5 rounded-[10px] bg-white/95 border border-[#D4E5F9] flex flex-col justify-between gap-2"
                style={{ borderLeftWidth: '3.5px', borderLeftColor: combo.accentHex }}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-[14.5px] font-bold text-[#101E33]">
                      {combo.title}
                    </span>
                    <span
                      className="font-mono-tech text-[12px] font-bold shrink-0"
                      style={{ color: combo.accentHex }}
                    >
                      {combo.totalCost}
                    </span>
                  </div>
                  <div className="font-mono-tech text-[12px] font-semibold text-[#101E33] pt-2 mt-2 border-t border-[#E6F0FC]">
                    {combo.stack}
                  </div>
                </div>
                <p className="text-[12.5px] text-[#3C5470] leading-relaxed">{combo.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 3: INTERACTIVE FILTER BAR + FULL 14-PLAN COMPARISON GRID */}
      <div className="space-y-4">
        <div className="glass-stage rounded-[12px] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Budget Filter */}
            <div
              className="inline-flex items-center gap-0.5 p-0.5 rounded-[7px] bg-[#EEF5FD] border border-[#D4E5F9]"
              role="group"
              aria-label="按月预算筛选"
            >
              {[
                { id: 'all', label: `全部预算 (${SUBSCRIPTION_PLANS.length})` },
                { id: 'budget', label: '百元内 (≤¥60)' },
                { id: 'mainstream', label: '主流 $20 / ¥200' },
                { id: 'heavy', label: '重度旗舰 ($100+)' },
              ].map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBudget(b.id as BudgetFilter)}
                  className={`px-2.5 py-1 rounded-[5px] text-[12px] font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                    budget === b.id
                      ? 'bg-[#132238] text-white shadow-2xs'
                      : 'text-[#3C5470] hover:text-[#101E33] hover:bg-white/80'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>

            {/* Scenario Filter */}
            <div
              className="inline-flex items-center gap-0.5 p-0.5 rounded-[7px] bg-[#EEF5FD] border border-[#D4E5F9]"
              role="group"
              aria-label="按使用场景筛选"
            >
              {[
                { id: 'all', label: '全部场景' },
                { id: 'coding', label: '编码主力' },
                { id: 'daily', label: '全能日常' },
                { id: 'cn-direct', label: '国内直连' },
                { id: 'caution', label: '涨价/避坑' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setScenario(s.id as ScenarioFilter)}
                  className={`px-2.5 py-1 rounded-[5px] text-[12px] font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                    scenario === s.id
                      ? s.id === 'caution'
                        ? 'bg-[#D92329] text-white'
                        : 'bg-[#1D7BFF] text-white'
                      : 'text-[#3C5470] hover:text-[#101E33] hover:bg-white/80'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sort Mode */}
          <div
            className="inline-flex items-center gap-0.5 p-0.5 rounded-[7px] bg-[#EEF5FD] border border-[#D4E5F9]"
            role="group"
            aria-label="订阅方案排序"
          >
            {[
              { id: 'score', label: '按性价比总分' },
              { id: 'price-asc', label: '按参考月支出' },
              { id: 'leverage', label: '按 API 杠杆' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSortMode(s.id as SortMode)}
                className={`px-2.5 py-1 rounded-[5px] text-[12px] font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  sortMode === s.id
                    ? 'bg-[#132238] text-white'
                    : 'text-[#3C5470] hover:text-[#101E33]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {filteredPlans.length === 0 ? (
          <div className="glass-stage rounded-[12px] py-12 text-center text-[13.5px] text-[#3C5470]">
            没有匹配当前筛选条件的订阅方案，试试切换「全部预算」或清空搜索词。
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {filteredPlans.map((plan) => (
              <DesktopPlanCard
                key={plan.id}
                plan={plan}
                highlighted={focusedPlanId === plan.id}
              />
            ))}
          </div>
        )}
      </div>

      {/* SECTION 4: Curated Useful AI Resource Portals */}
      <ResourceHubSection />
    </section>
  );
}

/* De-cluttered Plan Card: Uses 1px hairlines & typography hierarchy instead of nested boxed cages and chip walls */
function DesktopPlanCard({
  plan,
  highlighted,
}: {
  plan: SubscriptionPlan;
  highlighted: boolean;
}) {
  const grade = GRADE_STYLE[plan.grade];

  return (
    <article
      id={`plan-card-${plan.id}`}
      className={`relative rounded-[12px] p-5 specimen-crystal border transition-[border-color,box-shadow] duration-150 flex flex-col justify-between gap-4 ${
        highlighted
          ? 'border-[#1D7BFF] ring-2 ring-[#1D7BFF]/45 shadow-[0_12px_32px_rgba(29,123,255,0.16)]'
          : 'border-[#D4E5F9] hover:border-[#9AC4F5]'
      }`}
    >
      {/* Left Spectral Accent Bar */}
      <span
        className="absolute left-0 top-4 bottom-4 w-[4px] rounded-r-full"
        style={{ backgroundColor: plan.accentHex }}
        aria-hidden="true"
      />

      {/* Top Header: Clean Grade + Title + Price + Value Score */}
      <div className="pl-2 flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap text-[12px]">
            <span
              className="font-mono-tech text-[11px] font-bold px-2 py-0.5 rounded-[4px] border"
              style={{
                backgroundColor: grade.bg,
                color: grade.text,
                borderColor: grade.border,
              }}
            >
              {grade.label}
            </span>
            <span className="font-medium text-[#506A87]">
              {plan.region === 'cn' ? '国内直连' : '海外服务'} · {plan.provider}
            </span>
            <span className="font-semibold text-[#1356C8]">{plan.verdictBadge}</span>
          </div>

          <h3 className="font-display text-[19px] font-bold text-[#101E33] mt-2 leading-tight">
            {plan.name}
          </h3>

          {/* Clean Inline Model Roster (Replaces cluttered pill wall) */}
          <p className="font-mono-tech text-[12px] font-medium text-[#3C5470] mt-1.5 leading-snug">
            {plan.includedModels.join('  ·  ')}
          </p>
        </div>

        {/* Right Price & Value Score Block */}
        <div className="text-right shrink-0 flex items-start gap-3">
          <div>
            <div className="font-display text-[22px] font-bold text-[#101E33] leading-none">
              {plan.priceLabel}
            </div>
            <div className="font-mono-tech text-[11.5px] text-[#506A87] mt-1">
              {plan.region === 'global'
                ? `≈ ¥${plan.monthlyRmbApprox}/月`
                : plan.id === 'deepseek-api-v41'
                  ? '实测 ≈ ¥15–45/月'
                  : '人民币直付'}
            </div>
          </div>

          <div
            className="w-12 h-12 rounded-[10px] flex flex-col items-center justify-center border shrink-0"
            style={{
              backgroundColor: grade.bg,
              borderColor: grade.border,
              color: grade.text,
            }}
          >
            <span className="font-display text-[19px] font-bold leading-none">
              {plan.valueScore}
            </span>
            <span className="text-[10px] font-semibold mt-0.5">总分</span>
          </div>
        </div>
      </div>

      {/* Quota & API Leverage Section (Clean hairline + left rule instead of nested card box) */}
      <div className="ml-2 pl-3.5 py-1 border-l-2 border-[#9AC4F5] space-y-1.5">
        <div className="flex items-baseline justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#101E33]">
            <Lightning size={14} weight="fill" className="text-[#1D7BFF] shrink-0" aria-hidden="true" />
            <span>{plan.quotaHeadline}</span>
          </div>
          <span className="font-mono-tech text-[12px] font-bold text-[#1356C8]">
            {plan.leverageLabel}
          </span>
        </div>

        <p className="text-[12.5px] text-[#3C5470] leading-relaxed">{plan.quotaDetail}</p>

        {plan.promoNote && (
          <p className="font-mono-tech text-[11.5px] text-[#506A87]">优惠口径：{plan.promoNote}</p>
        )}

        {plan.extras && (
          <div className="flex items-start gap-1.5 pt-1 text-[12px] text-[#0F766E] font-medium">
            <Gift size={14} weight="bold" className="shrink-0 mt-0.5" aria-hidden="true" />
            <span>附赠权益：{plan.extras}</span>
          </div>
        )}
      </div>

      {/* Three Dimensional Micro-Bars */}
      <div className="pl-2 grid grid-cols-3 gap-4">
        {[
          { label: '额度大方度', val: plan.scores.quota, color: '#1D7BFF' },
          { label: '模型含金量', val: plan.scores.modelPower, color: '#132238' },
          { label: 'API 杠杆值', val: plan.scores.leverage, color: '#0F766E' },
        ].map((bar) => (
          <div key={bar.label} className="space-y-1">
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="text-[#506A87]">{bar.label}</span>
              <span className="font-mono-tech font-bold text-[#101E33]">{bar.val}</span>
            </div>
            <div className="h-[4px] rounded-full bg-[#E3EEFA] overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{ width: `${bar.val}%`, backgroundColor: bar.color }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Clean Pros vs Caveat Split (Hairline divider instead of heavy green/red card boxes) */}
      <div className="pl-2 grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-3 border-t border-[#E6F0FC]">
        <div className="text-[12.5px] text-[#283F5C] leading-relaxed flex items-start gap-2">
          <CheckCircle size={15} weight="fill" className="text-[#0F766E] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <strong className="font-semibold text-[#0F766E]">值在哪：</strong>
            {plan.pros}
          </div>
        </div>
        <div className="text-[12.5px] text-[#283F5C] leading-relaxed flex items-start gap-2">
          <WarningCircle size={15} weight="fill" className="text-[#D92329] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <strong className="font-semibold text-[#C81E24]">避坑红线：</strong>
            {plan.caveat}
          </div>
        </div>
      </div>

      {/* Footer Suitability Summary + Verified Date */}
      <div className="pl-2 pt-2.5 border-t border-[#E6F0FC] flex items-center justify-between gap-2 text-[11.5px] text-[#506A87]">
        <span className="truncate">适合：{plan.bestFor.join(' · ')}</span>
        <span className="font-mono-tech shrink-0">核验 {plan.verifiedDate}</span>
      </div>
    </article>
  );
}
