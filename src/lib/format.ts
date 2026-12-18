export function formatCurrency(amount: number): string {
  return `৳${amount.toLocaleString("en-US")}`;
}

export function formatDate(dateString: string): string {
  if (!dateString) return "";
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return dateString;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
