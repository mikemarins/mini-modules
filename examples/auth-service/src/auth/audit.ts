// @req REQ-AUTH-006
export interface AuthEvent {
  at: Date;
  userId?: string;
  outcome: "success" | "failure" | "locked";
}

export interface AuditLog {
  write(event: AuthEvent): void;
}

export class MemoryAuditLog implements AuditLog {
  readonly events: AuthEvent[] = [];
  write(event: AuthEvent) {
    this.events.push(event);
  }
}
