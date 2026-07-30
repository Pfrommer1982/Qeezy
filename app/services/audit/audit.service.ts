export interface AuditEntry {
  event: string
  payload: Record<string, unknown>
  recordedAt: Date
}

export class AuditService {
  private readonly entries: AuditEntry[] = []

  append(event: string, payload: Record<string, unknown>): void {
    this.entries.push({
      event,
      payload,
      recordedAt: new Date(),
    })
  }

  listEntries(): AuditEntry[] {
    return [...this.entries]
  }

  clear(): void {
    this.entries.length = 0
  }
}
