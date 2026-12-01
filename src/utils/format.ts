export function formatPhp(amount: number): string {
  return `₱${amount.toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatShortDate(isoOrSqliteDate: string): string {
  const normalized = isoOrSqliteDate.includes('T')
    ? isoOrSqliteDate
    : isoOrSqliteDate.replace(' ', 'T') + 'Z';
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return isoOrSqliteDate;
  return date.toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function decodeDisplayText(text: string): string {
  return text.replace(/&lt;/g, '<').replace(/&gt;/g, '>');
}
