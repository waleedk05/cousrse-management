import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { createId } from "@/db/helpers/ids";
import { nowIso } from "@/db/helpers/date-time";
import {
  detectHeaders,
  findDuplicateRows,
  parseCsvRows,
  toCsv,
  validateCsvHeaders,
} from "@/db/helpers/csv";
import { ValidationError } from "@/db/helpers/errors";
import { activityLog } from "@/db/schema/activity";
import { attendance } from "@/db/schema/attendance";
import { course } from "@/db/schema/course";
import { exportHistory, importHistory } from "@/db/schema/importExport";
import { schedules } from "@/db/schema/schedule";
import { sessions } from "@/db/schema/session";
import { students } from "@/db/schema/student";
import { ReportService } from "@/db/services/report-service";

const REQUIRED_HEADERS = {
  students: ["rollNumber", "fullName"],
  attendance: ["sessionId", "studentId", "status"],
  schedule: ["date", "startTime", "endTime", "title", "type"],
  sessions: ["title", "startTime", "endTime"],
};

const CSV_TEMPLATES = {
  students: [
    "rollNumber,fullName,email,phone,parentPhone,school,className,status,notes",
    "STU-001,John Doe,john@example.com,1234567890,0987654321,City School,10,Active,Top performer",
  ].join("\n"),
  attendance: [
    "sessionId,studentId,status,remarks",
    "ses_123,stu_123,Present,On time",
  ].join("\n"),
  schedule: [
    "date,startTime,endTime,title,type,room,description,color,sortOrder",
    "2026-07-21,09:00,10:00,Intro Class,Session,Lab 1,Opening class,#0f4c81,0",
  ].join("\n"),
  sessions: [
    "title,description,instructorId,startTime,endTime,duration,status,learningObjectives,materials,notes",
    "Session 1,Introduction,,2026-07-21T09:00:00.000Z,2026-07-21T10:00:00.000Z,60,Planned,,,",
  ].join("\n"),
};

function normalizeType(type) {
  const value = String(type || "").toLowerCase();
  if (!["students", "attendance", "schedule", "sessions"].includes(value)) {
    throw new ValidationError("Unsupported import/export type");
  }
  return value;
}

function safeNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeIso(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString();
}

function duplicateKeysForType(type) {
  if (type === "students") return ["rollNumber"];
  if (type === "attendance") return ["sessionId", "studentId"];
  if (type === "schedule") return ["date", "startTime", "title"];
  return ["title", "startTime"];
}

function makeDuplicateKey(row, keys) {
  return keys.map((key) => String(row[key] || "").trim()).join("::");
}

export class ImportExportService {
  constructor(database = db, reportService = new ReportService(database)) {
    this.db = database;
    this.reportService = reportService;
  }

  getCsvTemplate(type) {
    const normalizedType = normalizeType(type);
    return {
      type: normalizedType,
      fileName: `${normalizedType}-template.csv`,
      csv: CSV_TEMPLATES[normalizedType],
    };
  }

  async getHistory(limit = 20) {
    const [imports, exports] = await Promise.all([
      this.db
        .select()
        .from(importHistory)
        .orderBy(desc(importHistory.importedAt))
        .limit(limit),
      this.db
        .select()
        .from(exportHistory)
        .orderBy(desc(exportHistory.exportedAt))
        .limit(limit),
    ]);

    return { imports, exports };
  }

  async previewCsvImport(type, csvText) {
    const normalizedType = normalizeType(type);
    const rows = parseCsvRows(csvText);
    const headers = detectHeaders(rows);
    validateCsvHeaders(headers, REQUIRED_HEADERS[normalizedType]);

    const duplicateRowsInFile = findDuplicateRows(
      rows,
      duplicateKeysForType(normalizedType),
    );
    const fileDuplicateKeys = new Set(
      duplicateRowsInFile.map((row) =>
        makeDuplicateKey(row, duplicateKeysForType(normalizedType)),
      ),
    );

    const dbDuplicateKeys = await this.getDatabaseDuplicateKeys(normalizedType, rows);

    const invalidRows = [];
    const previewRows = rows.slice(0, 15);

    for (let index = 0; index < rows.length; index += 1) {
      const row = rows[index];
      const rowValidation = this.validateRow(normalizedType, row);
      if (!rowValidation.valid) {
        invalidRows.push({ rowNumber: index + 2, reason: rowValidation.reason, row });
      }
    }

    const skippedRows = rows.filter((row) => {
      const key = makeDuplicateKey(row, duplicateKeysForType(normalizedType));
      return fileDuplicateKeys.has(key) || dbDuplicateKeys.has(key);
    }).length;

    return {
      type: normalizedType,
      totalRows: rows.length,
      previewRows,
      duplicateInFileCount: duplicateRowsInFile.length,
      duplicateInDatabaseCount: Math.max(0, dbDuplicateKeys.size),
      invalidRows,
      skippedRows,
      readyToImport: Math.max(0, rows.length - skippedRows - invalidRows.length),
    };
  }

  async importCsv(type, csvText) {
    const normalizedType = normalizeType(type);
    const preview = await this.previewCsvImport(normalizedType, csvText);
    const rows = parseCsvRows(csvText);

    const keys = duplicateKeysForType(normalizedType);
    const fileDuplicateRows = findDuplicateRows(rows, keys);
    const fileDuplicateKeys = new Set(
      fileDuplicateRows.map((row) => makeDuplicateKey(row, keys)),
    );
    const dbDuplicateKeys = await this.getDatabaseDuplicateKeys(normalizedType, rows);

    const insertPayload = [];
    const failedRows = [];
    let skipped = 0;

    for (let index = 0; index < rows.length; index += 1) {
      const row = rows[index];
      const key = makeDuplicateKey(row, keys);

      if (fileDuplicateKeys.has(key) || dbDuplicateKeys.has(key)) {
        skipped += 1;
        continue;
      }

      const validation = this.validateRow(normalizedType, row);
      if (!validation.valid) {
        failedRows.push({ rowNumber: index + 2, reason: validation.reason, row });
        continue;
      }

      const normalizedRow = await this.toInsertRow(normalizedType, row);
      if (!normalizedRow) {
        failedRows.push({
          rowNumber: index + 2,
          reason: "Related record not found",
          row,
        });
        continue;
      }

      insertPayload.push(normalizedRow);
    }

    if (insertPayload.length > 0) {
      if (normalizedType === "attendance") {
        await this.bulkInsertAttendance(insertPayload);
      } else if (normalizedType === "students") {
        await this.db.insert(students).values(insertPayload);
      } else if (normalizedType === "schedule") {
        await this.db.insert(schedules).values(insertPayload);
      } else if (normalizedType === "sessions") {
        await this.db.insert(sessions).values(insertPayload);
      }
    }

    await this.db.insert(importHistory).values({
      id: createId("imp"),
      fileName: `${normalizedType}-${new Date().toISOString().slice(0, 10)}.csv`,
      type: normalizedType,
      totalRows: preview.totalRows,
      successfulRows: insertPayload.length,
      failedRows: failedRows.length,
      importedAt: nowIso(),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    });

    await this.db.insert(activityLog).values({
      id: createId("act"),
      action: "CSV import",
      entity: normalizedType,
      entityId: null,
      description: `Imported ${insertPayload.length} rows, skipped ${skipped}, failed ${failedRows.length}`,
      timestamp: nowIso(),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    });

    return {
      type: normalizedType,
      totalRows: preview.totalRows,
      imported: insertPayload.length,
      skipped,
      failed: failedRows.length,
      failedRows: failedRows.slice(0, 20),
    };
  }

  async exportCsv(type, options = {}) {
    const normalizedType = String(type || "").toLowerCase();
    const scope = options.scope || "full";
    const selectedIds = Array.isArray(options.selectedIds) ? options.selectedIds : [];

    let rows = [];

    if (normalizedType === "activity-logs") {
      rows = await this.db
        .select()
        .from(activityLog)
        .orderBy(desc(activityLog.timestamp));
    } else if (
      [
        "students",
        "attendance",
        "sessions",
        "schedule",
        "reports",
        "course-progress",
      ].includes(normalizedType)
    ) {
      const exportFilters = scope === "full" ? {} : options.filters || {};
      rows = await this.reportService.getRowsForExport(normalizedType, exportFilters);
    } else {
      throw new ValidationError("Unsupported export type");
    }

    if (scope === "selected" && selectedIds.length > 0) {
      rows = rows.filter((row) => selectedIds.includes(row.id));
    }

    const csv = toCsv(rows);
    const fileName = `${normalizedType}-${new Date().toISOString().slice(0, 10)}.csv`;

    await this.db.insert(exportHistory).values({
      id: createId("exp"),
      type: normalizedType,
      filters: JSON.stringify({ scope, filters: options.filters || {}, selectedIds }),
      exportedAt: nowIso(),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    });

    await this.db.insert(activityLog).values({
      id: createId("act"),
      action: "CSV export",
      entity: normalizedType,
      entityId: null,
      description: `Exported ${rows.length} rows (${scope})`,
      timestamp: nowIso(),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    });

    return {
      type: normalizedType,
      fileName,
      rowCount: rows.length,
      csv,
    };
  }

  validateRow(type, row) {
    if (type === "students") {
      if (!row.rollNumber || !row.fullName) {
        return { valid: false, reason: "rollNumber and fullName are required" };
      }
      return { valid: true };
    }

    if (type === "attendance") {
      if (!row.sessionId || !row.studentId || !row.status) {
        return { valid: false, reason: "sessionId, studentId and status are required" };
      }
      return { valid: true };
    }

    if (type === "schedule") {
      if (!row.date || !row.startTime || !row.endTime || !row.title) {
        return {
          valid: false,
          reason: "date, startTime, endTime and title are required",
        };
      }
      return { valid: true };
    }

    if (!row.title || !row.startTime || !row.endTime) {
      return { valid: false, reason: "title, startTime and endTime are required" };
    }

    const startIso = normalizeIso(row.startTime);
    const endIso = normalizeIso(row.endTime);
    if (!startIso || !endIso) {
      return { valid: false, reason: "Invalid startTime or endTime" };
    }

    return { valid: true };
  }

  async getDatabaseDuplicateKeys(type, rows) {
    const keys = duplicateKeysForType(type);
    if (!rows.length) return new Set();

    if (type === "students") {
      const rollNumbers = rows.map((row) => row.rollNumber).filter(Boolean);
      if (!rollNumbers.length) return new Set();
      const existing = await this.db
        .select({ rollNumber: students.rollNumber })
        .from(students)
        .where(inArray(students.rollNumber, rollNumbers));
      return new Set(existing.map((row) => makeDuplicateKey(row, keys)));
    }

    if (type === "attendance") {
      const sessionIds = [...new Set(rows.map((row) => row.sessionId).filter(Boolean))];
      if (!sessionIds.length) return new Set();
      const existing = await this.db
        .select({ sessionId: attendance.sessionId, studentId: attendance.studentId })
        .from(attendance)
        .where(inArray(attendance.sessionId, sessionIds));
      return new Set(existing.map((row) => makeDuplicateKey(row, keys)));
    }

    if (type === "schedule") {
      const dates = [...new Set(rows.map((row) => row.date).filter(Boolean))];
      if (!dates.length) return new Set();
      const existing = await this.db
        .select({
          date: schedules.date,
          startTime: schedules.startTime,
          title: schedules.title,
        })
        .from(schedules)
        .where(inArray(schedules.date, dates));
      return new Set(existing.map((row) => makeDuplicateKey(row, keys)));
    }

    const startTimes = rows.map((row) => normalizeIso(row.startTime)).filter(Boolean);
    if (!startTimes.length) return new Set();
    const existing = await this.db
      .select({ title: sessions.title, startTime: sessions.startTime })
      .from(sessions)
      .where(inArray(sessions.startTime, startTimes));
    return new Set(existing.map((row) => makeDuplicateKey(row, keys)));
  }

  async getCourseIdFallback() {
    const rows = await this.db
      .select({ id: course.id })
      .from(course)
      .orderBy(desc(course.createdAt))
      .limit(1);
    return rows[0]?.id || "";
  }

  async toInsertRow(type, row) {
    if (type === "students") {
      return {
        id: createId("stu"),
        rollNumber: row.rollNumber,
        fullName: row.fullName,
        email: row.email || null,
        phone: row.phone || null,
        parentPhone: row.parentPhone || null,
        school: row.school || null,
        className: row.className || null,
        status: row.status || "Active",
        notes: row.notes || null,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
    }

    if (type === "attendance") {
      const [studentRow, sessionRow] = await Promise.all([
        this.db
          .select({ id: students.id })
          .from(students)
          .where(eq(students.id, row.studentId))
          .limit(1),
        this.db
          .select({ id: sessions.id })
          .from(sessions)
          .where(eq(sessions.id, row.sessionId))
          .limit(1),
      ]);
      if (!studentRow[0] || !sessionRow[0]) return null;

      return {
        id: createId("att"),
        studentId: row.studentId,
        sessionId: row.sessionId,
        status: row.status,
        remarks: row.remarks || null,
        markedAt: nowIso(),
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
    }

    if (type === "schedule") {
      const courseId = row.courseId || (await this.getCourseIdFallback());
      if (!courseId) return null;

      return {
        id: createId("sch"),
        courseId,
        date: row.date,
        startTime: row.startTime,
        endTime: row.endTime,
        title: row.title,
        type: row.type || "Session",
        room: row.room || null,
        description: row.description || null,
        color: row.color || "#0f4c81",
        sortOrder: safeNumber(row.sortOrder, 0),
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
    }

    const courseId = row.courseId || (await this.getCourseIdFallback());
    if (!courseId) return null;

    const startIso = normalizeIso(row.startTime);
    const endIso = normalizeIso(row.endTime);
    if (!startIso || !endIso) return null;

    return {
      id: createId("ses"),
      courseId,
      scheduleId: row.scheduleId || null,
      title: row.title,
      description: row.description || null,
      instructorId: row.instructorId || null,
      startTime: startIso,
      endTime: endIso,
      duration: safeNumber(row.duration, 0),
      status: row.status || "Planned",
      learningObjectives: row.learningObjectives || null,
      materials: row.materials || null,
      notes: row.notes || null,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
  }

  async bulkInsertAttendance(entries) {
    if (!entries.length) return;

    const sessionIds = [...new Set(entries.map((item) => item.sessionId))];
    const studentIds = [...new Set(entries.map((item) => item.studentId))];

    const existing = await this.db
      .select({
        id: attendance.id,
        sessionId: attendance.sessionId,
        studentId: attendance.studentId,
      })
      .from(attendance)
      .where(
        and(
          inArray(attendance.sessionId, sessionIds),
          inArray(attendance.studentId, studentIds),
        ),
      );

    const existingMap = new Map(
      existing.map((item) => [`${item.sessionId}::${item.studentId}`, item]),
    );

    for (const entry of entries) {
      const key = `${entry.sessionId}::${entry.studentId}`;
      const already = existingMap.get(key);
      if (already) continue;
      await this.db.insert(attendance).values(entry);
    }
  }
}
