import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { normalizeRole, type AttendanceStatus, type UserRole } from "@/lib/types";

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface BatchRecord {
  id: number;
  coachId: number;
  batchName: string;
  joinCode: string;
}

export interface EnrollmentRecord {
  id: number;
  batchId: number;
  studentId: number;
}

export interface HomeworkRecord {
  id: number;
  batchId: number;
  coachId: number;
  title?: string;
  initialFen: string;
  solutionPgn: string;
  instructions?: string;
}

export interface AttendanceRecord {
  id: number;
  batchId: number;
  studentId: number;
  date: string;
  status: AttendanceStatus;
}

export interface SubmissionRecord {
  id: number;
  homeworkId: number;
  studentId: number;
  status: string;
  studentMovesPgn: string;
  createdAt: string;
}

export interface UserSettingsRecord {
  userId: number;
  boardTheme: "CLASSIC" | "TOURNAMENT";
  notifications: boolean;
}

export interface DbFile {
  users: UserRecord[];
  batches: BatchRecord[];
  enrollments: EnrollmentRecord[];
  homeworks: HomeworkRecord[];
  attendances: AttendanceRecord[];
  submissions: SubmissionRecord[];
  settings: UserSettingsRecord[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "app-db.json");

const defaultDb: DbFile = {
  users: [],
  batches: [],
  enrollments: [],
  homeworks: [],
  attendances: [],
  submissions: [],
  settings: [],
};

async function ensureDbFile() {
  await mkdir(DATA_DIR, { recursive: true });
  try {
    await readFile(DATA_FILE, "utf8");
  } catch {
    await writeFile(DATA_FILE, JSON.stringify(defaultDb, null, 2), "utf8");
  }
}

function normalizeDb(raw: unknown): DbFile {
  if (!raw || typeof raw !== "object") {
    return defaultDb;
  }

  const db = raw as Record<string, unknown>;

  return {
    users: Array.isArray(db.users)
      ? db.users.map((user) => {
          const u = user as Record<string, unknown>;
          return {
            id: Number(u.id),
            name: String(u.name ?? ""),
            email: String(u.email ?? ""),
            role: normalizeRole(u.role),
          };
        })
      : [],
    batches: Array.isArray(db.batches)
      ? db.batches.map((batch) => {
          const b = batch as Record<string, unknown>;
          return {
            id: Number(b.id),
            coachId: Number(b.coachId),
            batchName: String(b.batchName ?? ""),
            joinCode: String(b.joinCode ?? ""),
          };
        })
      : [],
    enrollments: Array.isArray(db.enrollments)
      ? db.enrollments.map((enrollment) => {
          const e = enrollment as Record<string, unknown>;
          return {
            id: Number(e.id),
            batchId: Number(e.batchId),
            studentId: Number(e.studentId),
          };
        })
      : [],
    homeworks: Array.isArray(db.homeworks)
      ? db.homeworks.map((homework) => {
          const h = homework as Record<string, unknown>;
          return {
            id: Number(h.id),
            batchId: Number(h.batchId),
            coachId: Number(h.coachId),
            title: h.title ? String(h.title) : undefined,
            initialFen: String(h.initialFen ?? ""),
            solutionPgn: String(h.solutionPgn ?? ""),
            instructions: h.instructions ? String(h.instructions) : undefined,
          };
        })
      : [],
    attendances: Array.isArray(db.attendances)
      ? db.attendances.map((attendance) => {
          const a = attendance as Record<string, unknown>;
          return {
            id: Number(a.id),
            batchId: Number(a.batchId),
            studentId: Number(a.studentId),
            date: String(a.date ?? ""),
            status: String(a.status ?? "ABSENT").toUpperCase() === "PRESENT" ? "PRESENT" : "ABSENT",
          };
        })
      : [],
    submissions: Array.isArray(db.submissions)
      ? db.submissions.map((submission) => {
          const s = submission as Record<string, unknown>;
          return {
            id: Number(s.id),
            homeworkId: Number(s.homeworkId),
            studentId: Number(s.studentId),
            status: String(s.status ?? "UNREVIEWED"),
            studentMovesPgn: String(s.studentMovesPgn ?? ""),
            createdAt: String(s.createdAt ?? new Date().toISOString()),
          };
        })
      : [],
    settings: Array.isArray(db.settings)
      ? db.settings.map((setting) => {
          const s = setting as Record<string, unknown>;
          return {
            userId: Number(s.userId),
            boardTheme: String(s.boardTheme ?? "CLASSIC").toUpperCase() === "TOURNAMENT" ? "TOURNAMENT" : "CLASSIC",
            notifications: Boolean(s.notifications ?? true),
          };
        })
      : [],
  };
}

export async function readDb(): Promise<DbFile> {
  await ensureDbFile();
  const raw = await readFile(DATA_FILE, "utf8");
  const parsed = JSON.parse(raw) as unknown;
  const normalized = normalizeDb(parsed);
  if (!(parsed as Record<string, unknown>).settings) {
    await writeDb(normalized);
  }
  return normalized;
}

export async function writeDb(db: DbFile): Promise<void> {
  await ensureDbFile();
  await writeFile(DATA_FILE, JSON.stringify(db, null, 2), "utf8");
}

export function nextId(items: Array<{ id: number }>): number {
  return items.length ? Math.max(...items.map((entry) => entry.id)) + 1 : 1;
}