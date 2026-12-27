export class InputError extends Error {
  constructor(message, status = 400) {
    super(message)
    this.status = status
  }
}

export function requireValue(condition, message, status) {
  if (!condition) throw new InputError(message, status)
}

export function field(value, min, max, label) {
  const text = typeof value === 'string' ? value.trim() : ''
  requireValue(text.length >= min && text.length <= max,
    `${label} باید بین ${min} و ${max} نویسه باشد.`)
  return text
}

export function mobile(value) {
  const phone = String(value).trim()
    .replace(/[۰-۹]/g, digit => '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))
    .replace(/[٠-٩]/g, digit => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit))
  requireValue(/^09\d{9}$/.test(phone), 'شماره موبایل را با ۰۹ و در ۱۱ رقم وارد کنید.')
  return phone
}
