interface PollOptions {
  intervalMs: number
  until: number
  isActive?(): boolean
}

export async function pollUntil<T>(
  attempt: () => Promise<T>,
  { intervalMs, until, isActive = () => true }: PollOptions,
): Promise<T | null> {
  while (isActive() && Date.now() < until) {
    const result = await Promise.race([
      attempt().then(
        (value) => ({ value }),
        () => null,
      ),
      delay(until - Date.now()).then(() => null),
    ])

    if (result) return result.value

    await delay(Math.min(intervalMs, Math.max(0, until - Date.now())))
  }

  return null
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
