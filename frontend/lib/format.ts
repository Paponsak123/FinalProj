const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

// 24800 -> "24.8k", 1200000 -> "1.2m"
export function formatCompact(n: number) {
  return compact.format(n).toLowerCase();
}

// 75 -> "75", 12846 -> "12,846"
export function formatNumber(n: number) {
  return n.toLocaleString("en-US");
}
