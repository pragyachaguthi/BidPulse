export async function api<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const { headers, ...rest } = options

  const res = await fetch(`/api${path}`, {
    credentials: 'include', // sends the login cookie
    ...rest,
    headers: { 'Content-Type': 'application/json', ...headers },
  })

  const data = res.status === 204 ? null : await res.json().catch(() => null)

  if (!res.ok) {
    const message = data?.error || data?.errors?.join?.(', ') || `Request failed (${res.status})`
    throw new Error(message)
  }

  return data as T
}