const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩'

/** Map Persian and Arabic-Indic digits and separators to ASCII. */
export const toAscii = value =>
  String(value ?? '')
    .replace(/[۰-۹]/g, d => FA_DIGITS.indexOf(d))
    .replace(/[٠-٩]/g, d => AR_DIGITS.indexOf(d))
    .replace(/\u066b/g, '.')
    .replace(/\u066c/g, '')
    .replace(/[\u2212\u2013\u2014]/g, '-')
    .replace(/[\u200e\u200f\ufeff]/g, '')

/** Number() after digit normalization. Non-strings keep Number() semantics. */
export const num = value => Number(typeof value === 'string' ? toAscii(value) : value)

const clean = (value, decimal) => {
  const ascii = toAscii(value).replace(decimal ? /[^\d.]/g : /\D/g, '')
  const dot = ascii.indexOf('.')
  return dot < 0 ? ascii : `${ascii.slice(0, dot + 1)}${ascii.slice(dot + 1).replace(/\./g, '')}`
}

/** Rewrite a numeric input to ASCII digits and return that string. */
export const asciiValue = (el, decimal = true) => {
  const raw = el.value
  const caret = el.selectionStart ?? raw.length
  const next = clean(raw, decimal)
  if (next !== raw) {
    const pos = clean(raw.slice(0, caret), decimal).length
    el.value = next
    el.setSelectionRange(pos, pos)
  }
  return next
}
