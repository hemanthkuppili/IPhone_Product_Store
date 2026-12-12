export const money = (n) => '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN')

export const calcDiscountPercent = (price, originalPrice) => {
  const sell = Number(price) || 0
  const mrp = Number(originalPrice) || 0
  if (!mrp || mrp <= sell) return 0
  return Math.round(((mrp - sell) / mrp) * 100)
}

export const formatDate = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export const formatDateTime = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export const csvValue = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`

export function downloadCsv(filename, headers, rows) {
  const content = [headers, ...rows].map((row) => row.map(csvValue).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([`\uFEFF${content}`], { type: 'text/csv;charset=utf-8' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}
