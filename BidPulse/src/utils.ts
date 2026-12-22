export function formatPrice(amount: string | number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(Number(amount))
}

export function timeLeft(endsAt: string) {
  const ms = new Date(endsAt).getTime() - Date.now()
  if (ms <= 0) return 'Ended'
  const totalHours = Math.floor(ms / 3600000)
  const minutes = Math.floor((ms % 3600000) / 60000)
  const days = Math.floor(totalHours / 24)
  return days > 0 ? `${days}d ${totalHours % 24}h` : `${totalHours}h ${minutes}m`
}

export function imageSrc(path: string | null) {
  return path ? `/api${path}` : null
}