export const USER_ROLES = ["COACH", "STUDENT"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const ATTENDANCE_STATUSES = ["PRESENT", "ABSENT"] as const;
export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number];

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export function isUserRole(value: unknown): value is UserRole {
  return USER_ROLES.includes(String(value).toUpperCase() as UserRole);
}

export function normalizeRole(value: unknown): UserRole {
  return String(value).toUpperCase() === "COACH" ? "COACH" : "STUDENT";
}

export function roleHomePath(role: UserRole): string {
  return role === "COACH" ? "/coach/dashboard" : "/student/dashboard";
}