import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import * as schema from "@/db/schema";
import { DatabaseError } from "@/db/helpers/errors";
import { dbLogger } from "@/db/helpers/logger";

const DATABASE_DIR = path.resolve(process.cwd(), "db/data");
const DATABASE_FILE = path.join(DATABASE_DIR, "abms.sqlite");
const MIGRATIONS_DIR = path.resolve(process.cwd(), "db/migrations");

let sqliteClient;
let drizzleClient;
let migrationsRan = false;

const SCHEMA_BOOTSTRAP_SQL = `
CREATE TABLE IF NOT EXISTS settings (
  id TEXT PRIMARY KEY,
  school_name TEXT,
  school_address TEXT,
  course_name TEXT,
  logo TEXT,
  working_days TEXT NOT NULL DEFAULT '[]',
  theme TEXT NOT NULL DEFAULT 'system',
  primary_color TEXT,
  default_session_length INTEGER NOT NULL DEFAULT 60,
  default_break_length INTEGER NOT NULL DEFAULT 15,
  prayer_break_length INTEGER NOT NULL DEFAULT 20,
  lunch_duration INTEGER NOT NULL DEFAULT 45,
  timezone TEXT NOT NULL DEFAULT 'UTC',
  setup_completed INTEGER NOT NULL DEFAULT 0,
  setup_completed_at TEXT,
  setup_current_step INTEGER NOT NULL DEFAULT 1,
  setup_draft TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS course (
  id TEXT PRIMARY KEY,
  course_name TEXT NOT NULL,
  description TEXT,
  start_date TEXT,
  end_date TEXT,
  planned_hours INTEGER NOT NULL DEFAULT 0,
  completed_hours INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Planned',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS students (
  id TEXT PRIMARY KEY,
  roll_number TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  parent_phone TEXT,
  school TEXT,
  class_name TEXT,
  status TEXT NOT NULL DEFAULT 'Active',
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS students_roll_number_idx ON students (roll_number);
CREATE INDEX IF NOT EXISTS students_full_name_idx ON students (full_name);

CREATE TABLE IF NOT EXISTS instructors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  role TEXT,
  bio TEXT,
  profile_image TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS schedules (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  date TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  title TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'Session',
  room TEXT,
  description TEXT,
  color TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES course(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS schedules_date_idx ON schedules (date);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  schedule_id TEXT,
  title TEXT NOT NULL,
  description TEXT,
  instructor_id TEXT,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  duration INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Planned',
  learning_objectives TEXT,
  materials TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES course(id) ON DELETE CASCADE,
  FOREIGN KEY (schedule_id) REFERENCES schedules(id) ON DELETE SET NULL,
  FOREIGN KEY (instructor_id) REFERENCES instructors(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS sessions_start_time_idx ON sessions (start_time);

CREATE TABLE IF NOT EXISTS attendance (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  session_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Present',
  remarks TEXT,
  marked_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS attendance_student_idx ON attendance (student_id);
CREATE INDEX IF NOT EXISTS attendance_session_idx ON attendance (session_id);

CREATE TABLE IF NOT EXISTS announcements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'Medium',
  is_pinned INTEGER NOT NULL DEFAULT 0,
  published_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS announcements_priority_idx ON announcements (priority);
CREATE INDEX IF NOT EXISTS announcements_pinned_idx ON announcements (is_pinned);

CREATE TABLE IF NOT EXISTS activity_log (
  id TEXT PRIMARY KEY,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id TEXT,
  description TEXT,
  timestamp TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS import_history (
  id TEXT PRIMARY KEY,
  file_name TEXT NOT NULL,
  type TEXT NOT NULL,
  total_rows INTEGER NOT NULL DEFAULT 0,
  successful_rows INTEGER NOT NULL DEFAULT 0,
  failed_rows INTEGER NOT NULL DEFAULT 0,
  imported_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS export_history (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  filters TEXT,
  exported_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`;

function ensureDatabaseFile() {
  if (!fs.existsSync(DATABASE_DIR)) {
    fs.mkdirSync(DATABASE_DIR, { recursive: true });
  }

  if (!fs.existsSync(DATABASE_FILE)) {
    fs.closeSync(fs.openSync(DATABASE_FILE, "w"));
    dbLogger.info("SQLite database file created", { file: DATABASE_FILE });
  }
}

function ensureSqliteClient() {
  if (sqliteClient) return sqliteClient;
  ensureDatabaseFile();

  sqliteClient = new Database(DATABASE_FILE, {
    fileMustExist: true,
    timeout: 5000,
  });

  sqliteClient.pragma("journal_mode = WAL");
  sqliteClient.pragma("foreign_keys = ON");
  sqliteClient.pragma("synchronous = NORMAL");

  dbLogger.info("SQLite client initialized", { file: DATABASE_FILE });
  return sqliteClient;
}

function ensureDrizzleClient() {
  if (drizzleClient) return drizzleClient;

  const sqlite = ensureSqliteClient();
  drizzleClient = drizzle(sqlite, { schema });
  dbLogger.info("Drizzle client initialized");
  return drizzleClient;
}

function bootstrapSchema() {
  const sqlite = ensureSqliteClient();
  sqlite.exec(SCHEMA_BOOTSTRAP_SQL);
  dbLogger.warn("Fallback schema bootstrap applied", { file: DATABASE_FILE });
}

export function runMigrations() {
  if (migrationsRan) return;

  try {
    const db = ensureDrizzleClient();
    migrate(db, { migrationsFolder: MIGRATIONS_DIR });
    migrationsRan = true;
    dbLogger.info("Migrations completed", { folder: MIGRATIONS_DIR });
  } catch (error) {
    dbLogger.error("Migration failed", { error: error.message });
    throw new DatabaseError("Failed to run database migrations", {
      cause: error.message,
      migrationsFolder: MIGRATIONS_DIR,
    });
  }
}

export function initializeDatabase() {
  const db = ensureDrizzleClient();

  try {
    runMigrations();
  } catch (error) {
    dbLogger.warn("Database initialized without successful migration", {
      error: error.message,
    });
    bootstrapSchema();
  }

  return db;
}

export function getSqliteClient() {
  return ensureSqliteClient();
}

export function getDatabase() {
  return initializeDatabase();
}

export const db = getDatabase();
