const PREFIX = 'web_scaffold:'

export function setItem<T>(key: string, value: T) {
  localStorage.setItem(PREFIX + key, JSON.stringify(value))
}

export function getItem<T>(key: string, defaultValue: T | null = null): T | null {
  const raw = localStorage.getItem(PREFIX + key)
  if (!raw) return defaultValue
  try {
    return JSON.parse(raw) as T
  } catch {
    return defaultValue
  }
}

export function removeItem(key: string) {
  localStorage.removeItem(PREFIX + key)
}
