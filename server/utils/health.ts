export type HealthDbStatus = 'ok' | 'unconfigured' | 'error'

export interface HealthResponse {
  status: 'ok'
  db: HealthDbStatus
}

export async function resolveHealthStatus(options: {
  isConfigured: boolean
  ping: () => Promise<boolean>
}): Promise<HealthResponse> {
  if (!options.isConfigured) {
    return { status: 'ok', db: 'unconfigured' }
  }

  try {
    const reachable = await options.ping()
    return { status: 'ok', db: reachable ? 'ok' : 'error' }
  } catch {
    return { status: 'ok', db: 'error' }
  }
}
