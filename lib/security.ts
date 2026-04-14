import type { UserRole } from "@/lib/types";

interface SecurityLogPayload {
  type: "ANTI_IMPERSONATION" | "FORBIDDEN";
  actorId?: number;
  actorRole?: UserRole;
  attemptedPath: string;
  destination: string;
}

export function logSecurityWarning(payload: SecurityLogPayload) {
  const timestamp = new Date().toISOString();
  console.warn(
    `[SECURITY][${timestamp}] ${payload.type} actorId=${payload.actorId ?? "unknown"} role=${payload.actorRole ?? "unknown"} attempted=${payload.attemptedPath} redirected=${payload.destination}`
  );
}