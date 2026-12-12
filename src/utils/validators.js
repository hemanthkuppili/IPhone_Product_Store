export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim())

export const isValidPhone = (phone) => /^[6-9]\d{9}$/.test(String(phone || '').trim())

export const isValidPin = (pin) => /^\d{6}$/.test(String(pin || '').trim())

export function getPasswordStrength(password = '') {
  const value = String(password)
  if (!value) return { score: 0, label: 'Enter password', color: '#94a3b8', checks: { length: false, upper: false, number: false, symbol: false } }

  const checks = {
    length: value.length >= 8,
    upper: /[A-Z]/.test(value) && /[a-z]/.test(value),
    number: /\d/.test(value),
    symbol: /[^A-Za-z0-9]/.test(value)
  }

  let score = 0
  if (value.length >= 6) score += 1
  if (checks.length) score += 1
  if (checks.upper) score += 1
  if (checks.number) score += 1
  if (checks.symbol) score += 1

  if (score <= 1) return { score: 1, label: 'Weak', color: '#e0474c', checks }
  if (score === 2) return { score: 2, label: 'Fair', color: '#e08b26', checks }
  if (score === 3 || score === 4) return { score: 3, label: 'Good', color: '#2f6bff', checks }
  return { score: 4, label: 'Strong', color: '#177a41', checks }
}
