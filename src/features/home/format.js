export function formatNumber(value, locale, options) {
  return new Intl.NumberFormat(locale, options).format(value)
}

export function formatDurationHours(minutes, locale) {
  return formatNumber(minutes / 60, locale, { maximumFractionDigits: 1 })
}

export function formatAmount(amount, locale) {
  return formatNumber(amount, locale, { maximumFractionDigits: 2 })
}