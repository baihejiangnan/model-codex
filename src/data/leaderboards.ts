import type { ModelRankings } from '../types/periodic';

export interface AALeaderboardEntry {
  rank: number; // Deduplicated model rank (1..19) by best tier in v5.0.1 snapshot
  modelId: string;
  name: string;
  lab: string;
  tier: string;
  score: number;
  accentHex: string;
  openWeight?: boolean;
  linkedElementNumber?: number;
  note?: string;
}

export interface DesignLeaderboardEntry {
  rank: number; // Exact official rank on the respective board
  modelId?: string; // Links to our catalog if present
  name: string;
  lab: string;
  tier?: string;
  elo: number;
  accentHex: string;
  linkedElementNumber?: number;
  note?: string;
}

/**
 * Artificial Analysis Intelligence Index (v5.0.1 统一口径，2026-11-23 快照)
 * 按模型最高档位去重排行（避免同一模型的 max/xhigh/high 占多行），分数严格取自同一 v5.0.1 版本。
 * 信源：pi MCP DeepSeek Search API 交叉核对 Artificial Analysis / Village LLM Atlas / BenchLeader / Dékuple
 */
export const AA_LEADERBOARD: AALeaderboardEntry[] = [
  { rank: 1, modelId: 'claude-fb', name: 'Claude Fable 5.2', lab: 'Anthropic', tier: 'max', score: 64.6, accentHex: '#7C2D12', note: 'v5.0.2 读数 65 · 综合总榜 #1' },
  { rank: 2, modelId: 'gpt-as', name: 'GPT-6.2 Astra', lab: 'OpenAI', tier: 'max', score: 62.1, accentHex: '#115E59', note: '11/17 发布 · v5.0.2 读数 62' },
  { rank: 3, modelId: 'gemini-ne', name: 'Gemini 4 Neon', lab: 'Google', tier: 'xhigh', score: 61.4, accentHex: '#E0282E', linkedElementNumber: 10, note: 'Google #1 · v5.0.2 读数 62' },
  { rank: 4, modelId: 'gemini-c', name: 'Gemini 4 Carbon', lab: 'Google', tier: 'high', score: 60.0, accentHex: '#B45309', linkedElementNumber: 6, note: '仅 High 档即达 60.0' },
  { rank: 5, modelId: 'claude-op', name: 'Claude Opus 5.5', lab: 'Anthropic', tier: 'max', score: 59.1, accentHex: '#9A3412', note: '工程重构与视觉标杆' },
  { rank: 6, modelId: 'gpt-sl', name: 'GPT-6.2 Sol', lab: 'OpenAI', tier: 'max', score: 57.3, accentHex: '#0D9488', note: '$1/$5 极高性价比甜点' },
  { rank: 7, modelId: 'claude-sn', name: 'Claude Sonnet 5.5', lab: 'Anthropic', tier: 'max', score: 54.5, accentHex: '#C2410C', note: '$2/$10 日用主力' },
  { rank: 8, modelId: 'gemini-h', name: 'Gemini 4 Hydrogen', lab: 'Google', tier: 'xhigh', score: 53.9, accentHex: '#1D7BFF', linkedElementNumber: 1, note: 'High 档 51 · XHigh 53.9' },
  { rank: 9, modelId: 'gpt-tr', name: 'GPT-6.1 Terra', lab: 'OpenAI', tier: 'max', score: 51.3, accentHex: '#047857', note: '视觉推理 + 桌面操作' },
  { rank: 10, modelId: 'gemini-ar', name: 'Gemini 4 Argon', lab: 'Google', tier: 'high', score: 50.4, accentHex: '#2563EB', linkedElementNumber: 18, note: 'Gemini 4 首发基线' },
  { rank: 11, modelId: 'muse-wonder', name: 'Muse Wonder', lab: 'Meta', tier: 'max', score: 50.1, accentHex: '#075985', note: 'Muse Wonder Full (max)' },
  { rank: 12, modelId: 'kimi-k31', name: 'Kimi K3.1 Pro', lab: 'Moonshot AI', tier: 'max', score: 46.5, accentHex: '#0284C7', openWeight: true, note: '开放权重 #1（v5.0.2 读数 47）' },
  { rank: 13, modelId: 'qwen-max', name: 'Qwen4-Max', lab: 'Alibaba Qwen', tier: 'xhigh', score: 42.9, accentHex: '#4338CA', note: '国产闭源第一梯队' },
  { rank: 14, modelId: 'grok-47', name: 'Grok 4.7', lab: 'xAI', tier: 'xhigh', score: 35.5, accentHex: '#0F172A', note: '500K 实时推理' },
  { rank: 15, modelId: 'ds-flash', name: 'DeepSeek V4.1 Flash', lab: 'DeepSeek', tier: 'max', score: 32.6, accentHex: '#2563EB', openWeight: true, note: '1017 快照 · 闲时 $0.15/$0.60' },
  { rank: 16, modelId: 'glm-53', name: 'GLM-5.3', lab: 'Zhipu AI', tier: 'max', score: 31.7, accentHex: '#0891B2', openWeight: true, note: 'Terminal/DeepSWE 开源领先' },
  { rank: 17, modelId: 'minimax-m31f', name: 'MiniMax M3.1 Flash', lab: 'MiniMax', tier: 'v5.0.2', score: 29.0, accentHex: '#DB2777', openWeight: true, note: 'v5.0.2 读数 ≈29 · 1M 稀疏' },
  { rank: 18, modelId: 'mistral-large4', name: 'Mistral Large 4', lab: 'Mistral AI', tier: 'high', score: 26.1, accentHex: '#B45309', openWeight: true, note: '11/05 GA · 1M 开源' },
  { rank: 19, modelId: 'ds-pro', name: 'DeepSeek V4 Pro', lab: 'DeepSeek', tier: 'max', score: 23.1, accentHex: '#1E40AF', openWeight: true, note: '0813 快照 · V4.1 Pro 尚未发布' },
];

/**
 * 设计榜 1：LMArena WebDev Arena（2026-11-23 官方快照，主流覆盖最全）
 * 保留官方原始名次（#6 GPT-6 Astra 旧代、#10 GPT-6.1 Sol 等均如实标出）
 */
export const WEBDEV_LEADERBOARD: DesignLeaderboardEntry[] = [
  { rank: 1, modelId: 'claude-fb', name: 'Claude Fable 5.2', lab: 'Anthropic', tier: 'xHigh', elo: 1822, accentHex: '#7C2D12', note: '2159 票 · ±15' },
  { rank: 2, modelId: 'claude-op', name: 'Claude Opus 5.5', lab: 'Anthropic', tier: 'Max', elo: 1820, accentHex: '#9A3412', note: '5121 票 · ±11 · 仅差 2 Elo' },
  { rank: 3, modelId: 'claude-sn', name: 'Claude Sonnet 5.5', lab: 'Anthropic', tier: 'xHigh', elo: 1773, accentHex: '#C2410C', note: '6973 票 · ±9 · 性价比前端王者' },
  { rank: 4, modelId: 'gemini-c', name: 'Gemini 4 Carbon', lab: 'Google', tier: 'High', elo: 1769, accentHex: '#B45309', linkedElementNumber: 6, note: '2091 票 · ±15 · Google #1' },
  { rank: 5, modelId: 'gemini-ne', name: 'Gemini 4 Neon', lab: 'Google', tier: 'xHigh', elo: 1765, accentHex: '#E0282E', linkedElementNumber: 10, note: '2308 票 · ±14' },
  { rank: 6, name: 'GPT-6 Astra (Legacy)', lab: 'OpenAI', tier: 'Max', elo: 1764, accentHex: '#334155', note: '9541 票 · ±8（上代快照）' },
  { rank: 7, modelId: 'gpt-as', name: 'GPT-6.2 Astra', lab: 'OpenAI', tier: 'Max', elo: 1761, accentHex: '#115E59', note: '2170 票 · ±14' },
  { rank: 8, modelId: 'gpt-sl', name: 'GPT-6.2 Sol', lab: 'OpenAI', tier: 'Max', elo: 1755, accentHex: '#0D9488', note: '2336 票 · ±14' },
  { rank: 9, modelId: 'qwen-max', name: 'Qwen4-Max', lab: 'Alibaba Qwen', tier: 'xHigh', elo: 1752, accentHex: '#4338CA', note: '1794 票 · ±16 · 国产设计榜 #1' },
  { rank: 10, name: 'GPT-6.1 Sol', lab: 'OpenAI', tier: 'Max', elo: 1745, accentHex: '#475569', note: '6737 票 · ±9' },
  { rank: 14, modelId: 'gpt-tr', name: 'GPT-6.1 Terra', lab: 'OpenAI', tier: 'Max', elo: 1686, accentHex: '#047857', note: '视觉推理 + 计算机操作' },
];

/**
 * 设计榜 2：Design Arena Website（designarena.ai，2026-11-23 网页视觉重评版）
 */
export const DESIGN_ARENA_WEBSITE: DesignLeaderboardEntry[] = [
  { rank: 1, modelId: 'muse-wonder', name: 'Muse Wonder', lab: 'Meta', tier: 'max', elo: 1367, accentHex: '#075985', note: '网页视觉重评榜 #1' },
  { rank: 2, modelId: 'gemini-ne', name: 'Gemini 4 Neon', lab: 'Google', tier: 'default', elo: 1356, accentHex: '#E0282E', linkedElementNumber: 10, note: '紧追第 1 · 视觉表现极强' },
  { rank: 3, modelId: 'claude-fb', name: 'Claude Fable 5.2', lab: 'Anthropic', tier: 'default', elo: 1352, accentHex: '#7C2D12', note: '三强仅差 15 Elo' },
  { rank: 12, modelId: 'claude-op', name: 'Claude Opus 5.5', lab: 'Anthropic', tier: 'default', elo: 1323, accentHex: '#9A3412', note: '11/17 重评快照' },
];

/**
 * 设计榜 3：Design Arena Agentic（designarena.ai，2026-11-24 交互式代理设计榜）
 */
export const DESIGN_ARENA_AGENTIC: DesignLeaderboardEntry[] = [
  { rank: 1, modelId: 'claude-op', name: 'Claude Opus 5.5', lab: 'Anthropic', tier: 'high', elo: 1454, accentHex: '#9A3412', note: '交互设计代理榜断层 #1' },
  { rank: 2, name: 'GPT-6 Astra', lab: 'OpenAI', tier: 'max', elo: 1407, accentHex: '#334155', note: '上代旗舰' },
  { rank: 3, modelId: 'gemini-ne', name: 'Gemini 4 Neon', lab: 'Google', tier: 'default', elo: 1389, accentHex: '#E0282E', linkedElementNumber: 10, note: 'Google 交互设计 #1' },
  { rank: 4, modelId: 'claude-fb', name: 'Claude Fable 5.2', lab: 'Anthropic', tier: 'default', elo: 1378, accentHex: '#7C2D12' },
  { rank: 11, modelId: 'gemini-c', name: 'Gemini 4 Carbon', lab: 'Google', tier: 'default', elo: 1318, accentHex: '#B45309', linkedElementNumber: 6 },
  { rank: 15, modelId: 'claude-sn', name: 'Claude Sonnet 5.5', lab: 'Anthropic', tier: 'default', elo: 1299, accentHex: '#C2410C' },
  { rank: 23, modelId: 'gemini-h', name: 'Gemini 4 Hydrogen', lab: 'Google', tier: 'default', elo: 1274, accentHex: '#1D7BFF', linkedElementNumber: 1 },
  { rank: 24, modelId: 'gemini-ar', name: 'Gemini 4 Argon', lab: 'Google', tier: 'default', elo: 1270, accentHex: '#2563EB', linkedElementNumber: 18 },
];

/**
 * Unified single-source-of-truth lookup for EVERY card & inspector badge.
 * Primary design rank uses LMArena WebDev Arena; models unranked in WebDev Top20
 * fall back to their verified Design Arena Website / Agentic rank (explicitly labeled!).
 */
export const RANKINGS_BY_MODEL_ID: Record<string, ModelRankings> = (() => {
  const map: Record<string, ModelRankings> = {};

  for (const row of AA_LEADERBOARD) {
    map[row.modelId] = {
      ...(map[row.modelId] ?? {}),
      aaRank: row.rank,
      aaScore: row.score,
      aaTier: row.tier,
      aaNote: row.note,
    };
  }

  for (const row of WEBDEV_LEADERBOARD) {
    if (!row.modelId) continue;
    map[row.modelId] = {
      ...(map[row.modelId] ?? {}),
      designRank: row.rank,
      designScore: row.elo,
      designBoard: 'WebDev',
      designNote: row.note,
    };
  }

  for (const row of DESIGN_ARENA_WEBSITE) {
    if (!row.modelId || map[row.modelId]?.designRank !== undefined) continue;
    map[row.modelId] = {
      ...(map[row.modelId] ?? {}),
      designRank: row.rank,
      designScore: row.elo,
      designBoard: 'DA网页',
      designNote: row.note,
    };
  }

  for (const row of DESIGN_ARENA_AGENTIC) {
    if (!row.modelId || map[row.modelId]?.designRank !== undefined) continue;
    map[row.modelId] = {
      ...(map[row.modelId] ?? {}),
      designRank: row.rank,
      designScore: row.elo,
      designBoard: 'DA代理',
      designNote: row.note,
    };
  }

  return map;
})();

export function getElementRankings(elementNumber: number): ModelRankings | undefined {
  if (elementNumber === 1) return RANKINGS_BY_MODEL_ID['gemini-h'];
  if (elementNumber === 6) return RANKINGS_BY_MODEL_ID['gemini-c'];
  if (elementNumber === 10) return RANKINGS_BY_MODEL_ID['gemini-ne'];
  if (elementNumber === 18) return RANKINGS_BY_MODEL_ID['gemini-ar'];
  return undefined;
}
