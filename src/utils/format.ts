/**
 * 统一的美元单价格式化（每百万 token）。
 * - 默认模式：至少 2 位、至多 3 位小数，例如 7.5 → "7.50"、0.15 → "0.15"、0.075 → "0.075"。
 * - 紧凑模式：去掉多余尾零，适用于卡片等空间紧张处，例如 7.5 → "7.5"、15 → "15"。
 * 统一使用该函数可避免 `toFixed(0)` 把 $7.50 显示为 $8 这类精度错误。
 */
const fullFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 3,
});

const compactFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 3,
});

export function formatUsd(value: number, compact = false): string {
  return `$${(compact ? compactFormatter : fullFormatter).format(value)}`;
}

/** 输入 / 输出价格对；任一缺失时返回 fallback。 */
export function formatPricePair(
  input: number | null | undefined,
  output: number | null | undefined,
  { compact = false, separator = ' / ', fallback = '—' } = {},
): string {
  if (input == null || output == null) return fallback;
  return `${formatUsd(input, compact)}${separator}${formatUsd(output, compact)}`;
}

/**
 * 解析上下文窗口文本（如 "1M"、"1.05M"、"1M+"、"500K"、"256K"）为近似 token 数值，
 * 避免依赖 `.includes('M')` 之类的字符串脆弱匹配。
 */
export function parseContextTokens(windowText: string): number {
  const match = windowText.trim().match(/^(\d+(?:\.\d+)?)\s*([kKmM])?/);
  if (!match) return 0;
  const num = Number.parseFloat(match[1]);
  if (Number.isNaN(num)) return 0;
  const unit = match[2]?.toUpperCase();
  if (unit === 'M') return num * 1_000_000;
  if (unit === 'K') return num * 1_000;
  return num;
}
