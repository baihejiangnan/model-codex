import { useMemo, useState } from 'react';
import {
  CheckCircle,
  Crown,
  Gift,
  Lightning,
  Sparkle,
  Tag,
  Wallet,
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
  S: { label: 'S · 闭眼冲', bg: '#EAF4FF', text: '#1D7BFF', border: '#9AC4F5' },
  A: { label: 'A · 高性价比', bg: '#ECFDF5', text: '#0F766E', border: '#99F6E4' },
  B: { label: 'B · 按需选择', bg: '#FEF3C7', text: '#B45309', border: '#FCD34D' },
  C: { label: 'C · 慎入避坑', bg: '#FFF1F2', text: '#E0282E', border: '#FDA4AF' },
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
      {/* HERO HEADER BANNER */}
      <div className="glass-stage rounded-[12px] px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-[9px] bg-gradient-to-br from-[#0D9488] to-[#1D7BFF] text-white flex items-center justify-center shadow-[0_6px_18px_rgba(13,148,136,0.28)] shrink-0">
            <Wallet size={22} weight="bold" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display text-[19px] sm:text-[21px] font-bold tracking-tight text-[#132238]">
                2026 年 12 月 AI 订阅性价比雷达
              </h2>
              <span className="font-mono-tech text-[10px] font-bold px-2 py-0.5 rounded-[4px] bg-[#ECFDF5] text-[#0F766E] border border-[#99F6E4]">
                月费 × 真实额度 × API 等值杠杆
              </span>
            </div>
            <p className="text-[12px] text-[#466080] mt-0.5">
              综合对比国内外 14 款主流订阅与按量方案的真实价目、5 小时/周限速窗口、第三方实测 API 折算价值与近期涨价避坑红线。
            </p>
            <p className="text-[10.5px] text-[#748CA8] mt-1">
              免责声明：价格、额度与实测等值由 pi MCP (DeepSeek Search API) 核验截至 2026-11 下旬，各平台随时可能调整定价或滚窗规则，仅为参考，请以官方结账页与实际使用体验为准。
            </p>
          </div>
        </div>

        <div className="hidden xl:flex items-center gap-2 font-mono-tech text-[11px] text-[#466080] shrink-0">
          <Sparkle size={14} weight="fill" className="text-[#E0282E]" />
          <span>14 套实测方案 · 含 Wokey 等值折算</span>
        </div>
      </div>

      {/* SECTION 1: TOP 3 VALUE PICKS HONOR STRIP */}
      {!query && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
          {TOP_VALUE_PICKS.map((pick, idx) => (
            <button
              key={pick.id}
              type="button"
              onClick={() => scrollToPlan(pick.planId)}
              className="group relative rounded-[12px] p-4 foil-card-shell text-left transition-all hover:-translate-y-[2px] cursor-pointer overflow-hidden"
            >
              <span
                className="absolute inset-x-0 top-0 h-[3.5px]"
                style={{ backgroundColor: pick.accentHex }}
                aria-hidden="true"
              />
              <div className="flex items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-1 font-mono-tech text-[10.5px] font-bold px-2 py-0.5 rounded-[5px] text-white"
                  style={{ backgroundColor: pick.accentHex }}
                >
                  <Crown size={11} weight="fill" />
                  TOP {idx + 1} · {pick.awardTitle}
                </span>
                <span className="font-mono-tech text-[11px] font-bold text-[#132238]">
                  {pick.awardTag}
                </span>
              </div>

              <div className="font-display text-[17px] font-bold text-[#132238] mt-2.5 group-hover:text-[#1D7BFF] transition-colors">
                {SUBSCRIPTION_PLANS.find((p) => p.id === pick.planId)?.name}
              </div>
              <div
                className="font-mono-tech text-[12px] font-bold mt-0.5"
                style={{ color: pick.accentHex }}
              >
                {pick.highlightMetric}
              </div>
              <p className="text-[12px] text-[#354E6E] mt-2 leading-relaxed">{pick.reason}</p>
            </button>
          ))}
        </div>
      )}

      {/* SECTION 2: GOLDEN BUDGET COMBOS */}
      {!query && (
        <div className="glass-stage rounded-[12px] p-3.5">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <Tag size={15} weight="bold" className="text-[#0D9488]" />
              <h3 className="font-display text-[14.5px] font-bold text-[#132238]">
                近期最省钱的 3 套「黄金实战组合」
              </h3>
            </div>
            <span className="font-mono-tech text-[10.5px] text-[#5C7696]">
              组合双池互备，破解单一平台 5 小时/周限速焦虑
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {SUBSCRIPTION_GOLDEN_COMBOS.map((combo) => (
              <div
                key={combo.id}
                className="p-3 rounded-[9px] bg-white/90 border border-white shadow-2xs flex flex-col justify-between gap-1.5"
                style={{ borderLeftWidth: '3.5px', borderLeftColor: combo.accentHex }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-[13px] font-bold text-[#132238]">
                      {combo.title}
                    </span>
                    <span
                      className="font-mono-tech text-[11px] font-bold shrink-0"
                      style={{ color: combo.accentHex }}
                    >
                      {combo.totalCost}
                    </span>
                  </div>
                  <div className="font-mono-tech text-[11px] font-semibold text-[#132238] bg-[#F2F8FF] border border-[#DCEBFC] rounded-[5px] px-2 py-1 mt-1.5">
                    {combo.stack}
                  </div>
                </div>
                <p className="text-[11.5px] text-[#466080] leading-relaxed">{combo.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 3: INTERACTIVE FILTER BAR + FULL 14-PLAN COMPARISON GRID */}
      <div className="space-y-3.5">
        <div className="glass-stage rounded-[10px] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Budget Filter */}
            <div className="inline-flex items-center gap-1 p-0.5 rounded-[6px] bg-white/85 border border-white">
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
                  className={`px-2.5 py-1 rounded-[4px] text-[11.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    budget === b.id
                      ? 'bg-[#0D9488] text-white shadow-2xs'
                      : 'text-[#466080] hover:text-[#132238] hover:bg-white'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>

            {/* Scenario Filter */}
            <div className="inline-flex items-center gap-1 p-0.5 rounded-[6px] bg-white/85 border border-white">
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
                  className={`px-2.5 py-1 rounded-[4px] text-[11.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    scenario === s.id
                      ? s.id === 'caution'
                        ? 'bg-[#E0282E] text-white'
                        : 'bg-[#1D7BFF] text-white'
                      : 'text-[#466080] hover:text-[#132238] hover:bg-white'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sort Mode */}
          <div className="inline-flex items-center gap-1 p-0.5 rounded-[6px] bg-white/85 border border-white">
            {[
              { id: 'score', label: '按性价比总分' },
              { id: 'price-asc', label: '按月费由低到高' },
              { id: 'leverage', label: '按 API 杠杆' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSortMode(s.id as SortMode)}
                className={`px-2.5 py-1 rounded-[4px] text-[11.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  sortMode === s.id
                    ? 'bg-[#132238] text-white'
                    : 'text-[#5C7696] hover:text-[#132238]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {filteredPlans.length === 0 ? (
          <div className="glass-stage rounded-[10px] py-12 text-center text-[13px] text-[#5C7696]">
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
      className={`relative rounded-[12px] p-4 specimen-crystal border transition-all flex flex-col justify-between gap-3 ${
        highlighted
          ? 'border-[#1D7BFF] ring-2 ring-[#1D7BFF]/45 shadow-[0_12px_32px_rgba(29,123,255,0.16)]'
          : 'border-white hover:border-[#BBD6F5]'
      }`}
    >
      {/* Left Spectral Accent Bar */}
      <span
        className="absolute left-0 top-3 bottom-3 w-[4px] rounded-r-full"
        style={{ backgroundColor: plan.accentHex }}
        aria-hidden="true"
      />

      {/* Top Header: Grade + Title + Price + Value Score */}
      <div className="pl-2 flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className="font-mono-tech text-[10px] font-bold px-2 py-0.5 rounded-[4px] border"
              style={{
                backgroundColor: grade.bg,
                color: grade.text,
                borderColor: grade.border,
              }}
            >
              {grade.label}
            </span>
            <span className="font-mono-tech text-[10px] px-1.5 py-0.5 rounded-[4px] bg-[#F1F6FC] text-[#466080] font-semibold">
              {plan.region === 'cn' ? '国内直连' : '海外服务'} · {plan.provider}
            </span>
            <span className="text-[10.5px] font-semibold text-[#1D7BFF]">
              {plan.verdictBadge}
            </span>
          </div>

          <h3 className="font-display text-[18px] font-bold text-[#132238] mt-1.5 leading-tight">
            {plan.name}
          </h3>

          <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
            {plan.includedModels.map((m) => (
              <span
                key={m}
                className="font-mono-tech text-[10px] font-semibold px-2 py-0.5 rounded-[4px] bg-white border border-[#DCEBFC] text-[#132238]"
              >
                {m}
              </span>
            ))}
          </div>
        </div>

        {/* Right Price & Value Score Block */}
        <div className="text-right shrink-0 flex items-start gap-3">
          <div>
            <div className="font-display text-[21px] font-bold text-[#132238] leading-none">
              {plan.priceLabel}
            </div>
            <div className="font-mono-tech text-[10.5px] text-[#5C7696] mt-1">
              {plan.region === 'global'
                ? `≈ ¥${plan.monthlyRmbApprox}/月`
                : plan.id === 'deepseek-api-v41'
                  ? '实测 ≈ ¥15–45/月'
                  : '人民币直付'}
            </div>
          </div>

          <div
            className="w-12 h-12 rounded-[10px] flex flex-col items-center justify-center border shadow-2xs shrink-0"
            style={{
              backgroundColor: grade.bg,
              borderColor: grade.border,
              color: grade.text,
            }}
          >
            <span className="font-display text-[18px] font-bold leading-none">
              {plan.valueScore}
            </span>
            <span className="font-mono-tech text-[8.5px] font-semibold mt-0.5">性价比</span>
          </div>
        </div>
      </div>

      {plan.promoNote && (
        <div className="pl-2 font-mono-tech text-[10.5px] text-[#466080]">
          优惠/口径：{plan.promoNote}
        </div>
      )}

      {/* Middle Quota & API Leverage Highlight Chamber */}
      <div className="ml-2 p-3 rounded-[9px] bg-gradient-to-br from-[#F3F8FF] via-white to-[#FFF7F8] border border-[#DCEBFC] space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#132238]">
            <Lightning size={13.5} weight="fill" className="text-[#1D7BFF] shrink-0" />
            <span>{plan.quotaHeadline}</span>
          </div>
          <span className="font-mono-tech text-[10.5px] font-bold px-2 py-0.5 rounded bg-[#EAF4FF] text-[#1D7BFF]">
            {plan.leverageLabel}
          </span>
        </div>

        <p className="text-[11.5px] text-[#354E6E] leading-relaxed">{plan.quotaDetail}</p>

        {plan.extras && (
          <div className="flex items-start gap-1.5 pt-1.5 border-t border-[#E3EEFA] text-[11px] text-[#0F766E] font-medium">
            <Gift size={13} weight="bold" className="shrink-0 mt-0.5" />
            <span>附赠权益：{plan.extras}</span>
          </div>
        )}
      </div>

      {/* Three Dimensional Micro-Bars */}
      <div className="pl-2 grid grid-cols-3 gap-3">
        {[
          { label: '额度大方度', val: plan.scores.quota, color: '#1D7BFF' },
          { label: '模型含金量', val: plan.scores.modelPower, color: '#132238' },
          { label: 'API 杠杆值', val: plan.scores.leverage, color: '#0D9488' },
        ].map((bar) => (
          <div key={bar.label} className="space-y-1">
            <div className="flex items-center justify-between text-[10.5px]">
              <span className="text-[#5C7696]">{bar.label}</span>
              <span className="font-mono-tech font-bold text-[#132238]">{bar.val}</span>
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

      {/* Bottom Pros vs Caveat Split */}
      <div className="pl-2 grid grid-cols-1 md:grid-cols-2 gap-2 pt-2 border-t border-[#E6F0FC]">
        <div className="p-2.5 rounded-[7px] bg-[#ECFDF5]/80 border border-[#CCFBF1] text-[11.5px] text-[#134E4A] leading-relaxed flex items-start gap-1.5">
          <CheckCircle size={14} weight="fill" className="text-[#0D9488] shrink-0 mt-0.5" />
          <div>
            <strong className="font-semibold">值在哪：</strong>
            {plan.pros}
          </div>
        </div>
        <div className="p-2.5 rounded-[7px] bg-[#FFF1F2]/80 border border-[#FFE4E6] text-[11.5px] text-[#881337] leading-relaxed flex items-start gap-1.5">
          <WarningCircle size={14} weight="fill" className="text-[#E0282E] shrink-0 mt-0.5" />
          <div>
            <strong className="font-semibold">避坑红线：</strong>
            {plan.caveat}
          </div>
        </div>
      </div>

      {/* Footer Tags + Snapshot Date */}
      <div className="pl-2 flex items-center justify-between gap-2 text-[10px]">
        <div className="flex items-center gap-1.5 flex-wrap">
          {plan.bestFor.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded bg-white/90 border border-[#D6E6FA] text-[#466080] font-medium"
            >
              {tag}
            </span>
          ))}
        </div>
        <span className="font-mono-tech text-[#748CA8] shrink-0">
          核验 {plan.verifiedDate}
        </span>
      </div>
    </article>
  );
}
