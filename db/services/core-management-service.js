import { and, asc, count, desc, eq, gte, inArray, like, lte, or } from "drizzle-orm";
import {
  addDays,
  endOfMonth,
  endOfWeek,
  format,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { db } from "@/db/client";
import { createId } from "@/db/helpers/ids";
import { nowIso } from "@/db/helpers/date-time";
import { activityLog } from "@/db/schema/activity";
import { announcements } from "@/db/schema/announcement";
import { attendance } from "@/db/schema/attendance";
import { course } from "@/db/schema/course";
import { instructors } from "@/db/schema/instructor";
import { schedules } from "@/db/schema/schedule";
import { sessions } from "@/db/schema/session";
import { students } from "@/db/schema/student";

const STUDENT_SORT_MAP = {
  fullName: students.fullName,
  rollNumber: students.rollNumber,
  status: students.status,
  createdAt: students.createdAt,
};

const SESSION_SORT_MAP = {
  title: sessions.title,
  status: sessions.status,
  startTime: sessions.startTime,
  createdAt: sessions.createdAt,
};

const ANNOUNCEMENT_SORT_MAP = {
  title: announcements.title,
  priority: announcements.priority,
  createdAt: announcements.createdAt,
};

function toPagination(page = 1, pageSize = 10) {
  const safePage = Math.max(1, Number(page) || 1);
  const safePageSize = Math.min(50, Math.max(5, Number(pageSize) || 10));
  return {
    page: safePage,
    pageSize: safePageSize,
    offset: (safePage - 1) * safePageSize,
  };
}

function buildLike(value) {
  return `%${String(value || "")
    .trim()
    .replaceAll("%", "")}%`;
}

function pickSort(sortBy, sortDir, map, fallback) {
  const column = map[sortBy] || fallback;
  return String(sortDir).toLowerCase() === "asc" ? asc(column) : desc(column);
}

function clampPercent(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function sessionStatusForUi(dbValue) {
  if (dbValue === "Planned") return "Upcoming";
  if (dbValue === "Ongoing") return "Active";
  return dbValue;
}

function sessionStatusToDb(uiValue) {
  if (uiValue === "Upcoming") return "Planned";
  if (uiValue === "Active") return "Ongoing";
  return uiValue;
}

function scheduleTypeToDb(uiValue) {
  return uiValue === "Class" ? "Session" : uiValue;
}

function scheduleTypeForUi(dbValue) {
  return dbValue === "Session" ? "Class" : dbValue;
}

function announcementPriorityToDb(uiValue) {
  if (uiValue === "Normal") return "Medium";
  if (uiValue === "Important") return "High";
  if (uiValue === "Urgent") return "Critical";
  return uiValue || "Medium";
}

function announcementPriorityForUi(dbValue) {
  if (dbValue === "Medium") return "Normal";
  if (dbValue === "High") return "Important";
  if (dbValue === "Critical") return "Urgent";
  return dbValue || "Normal";
}

async function logActivity(action, entity, entityId, description) {
  await db.insert(activityLog).values({
    id: createId("act"),
    action,
    entity,
    entityId,
    description,
    timestamp: nowIso(),
    createdAt: nowIso(),
    updatedAt: nowIso(),
  });
}

export class CoreManagementService {
  async getStudentsList({
    search = "",
    status = "all",
    page = 1,
    pageSize = 10,
    sortBy = "createdAt",
    sortDir = "desc",
  } = {}) {
    const pagination = toPagination(page, pageSize);
    const conditions = [];

    if (search.trim()) {
      const likePattern = buildLike(search);
      conditions.push(
        or(
          like(students.fullName, likePattern),
          like(students.rollNumber, likePattern),
          like(students.email, likePattern),
          like(students.phone, likePattern),
        ),
      );
    }

    if (status !== "all") {
      conditions.push(eq(students.status, status));
    }

    const whereClause = conditions.length ? and(...conditions) : undefined;

    const [rows, totalRows] = await Promise.all([
      db
        .select()
        .from(students)
        .where(whereClause)
        .orderBy(pickSort(sortBy, sortDir, STUDENT_SORT_MAP, students.createdAt))
        .limit(pagination.pageSize)
        .offset(pagination.offset),
      db.select({ value: count() }).from(students).where(whereClause),
    ]);

    return {
      rows,
      pagination: {
        page: pagination.page,
        pageSize: pagination.pageSize,
        total: totalRows[0]?.value || 0,
      },
    };
  }

  async getStudentProfile(studentId) {
    const studentRows = await db
      .select()
      .from(students)
      .where(eq(students.id, studentId))
      .limit(1);
    const student = studentRows[0] || null;

    if (!student) {
      return {
        student: null,
        attendancePercentage: 0,
        attendanceHistory: [],
        sessionsAttended: 0,
      };
    }

    const historyRows = await db
      .select({
        id: attendance.id,
        status: attendance.status,
        markedAt: attendance.markedAt,
        sessionId: sessions.id,
        sessionTitle: sessions.title,
        sessionStart: sessions.startTime,
      })
      .from(attendance)
      .leftJoin(sessions, eq(sessions.id, attendance.sessionId))
      .where(eq(attendance.studentId, studentId))
      .orderBy(desc(attendance.markedAt));

    const total = historyRows.length;
    const presentLike = historyRows.filter(
      (item) => item.status === "Present" || item.status === "Late",
    ).length;

    return {
      student,
      attendancePercentage: total > 0 ? clampPercent((presentLike / total) * 100) : 0,
      attendanceHistory: historyRows,
      sessionsAttended: presentLike,
    };
  }

  async createStudent(payload) {
    const inserted = await db
      .insert(students)
      .values({
        id: createId("stu"),
        rollNumber: payload.rollNumber,
        fullName: payload.fullName,
        email: payload.email || null,
        phone: payload.phone || null,
        parentPhone: payload.parentPhone || null,
        school: payload.school || null,
        className: payload.className || null,
        status: payload.status || "Active",
        notes: payload.notes || null,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      })
      .returning();

    await logActivity(
      "Student created",
      "students",
      inserted[0].id,
      `Created ${inserted[0].fullName}`,
    );
    return inserted[0];
  }

  async updateStudent(studentId, payload) {
    const updated = await db
      .update(students)
      .set({
        rollNumber: payload.rollNumber,
        fullName: payload.fullName,
        email: payload.email || null,
        phone: payload.phone || null,
        parentPhone: payload.parentPhone || null,
        school: payload.school || null,
        className: payload.className || null,
        status: payload.status || "Active",
        notes: payload.notes || null,
        updatedAt: nowIso(),
      })
      .where(eq(students.id, studentId))
      .returning();

    if (updated[0]) {
      await logActivity(
        "Student updated",
        "students",
        studentId,
        `Updated ${updated[0].fullName}`,
      );
    }

    return updated[0] || null;
  }

  async deleteStudents(studentIds = []) {
    if (!studentIds.length) return 0;

    const deleted = await db
      .delete(students)
      .where(inArray(students.id, studentIds))
      .returning();

    await logActivity(
      "Students deleted",
      "students",
      null,
      `Deleted ${deleted.length} students`,
    );
    return deleted.length;
  }

  async getSessionsList({
    search = "",
    status = "all",
    page = 1,
    pageSize = 10,
    sortBy = "startTime",
    sortDir = "desc",
  } = {}) {
    const pagination = toPagination(page, pageSize);
    const conditions = [];

    if (search.trim()) {
      const likePattern = buildLike(search);
      conditions.push(
        or(like(sessions.title, likePattern), like(sessions.description, likePattern)),
      );
    }

    if (status !== "all") {
      conditions.push(eq(sessions.status, sessionStatusToDb(status)));
    }

    const whereClause = conditions.length ? and(...conditions) : undefined;

    const [rows, totalRows] = await Promise.all([
      db
        .select({
          id: sessions.id,
          title: sessions.title,
          description: sessions.description,
          instructorId: sessions.instructorId,
          instructorName: instructors.name,
          startTime: sessions.startTime,
          endTime: sessions.endTime,
          duration: sessions.duration,
          status: sessions.status,
          learningObjectives: sessions.learningObjectives,
          materials: sessions.materials,
          notes: sessions.notes,
          createdAt: sessions.createdAt,
        })
        .from(sessions)
        .leftJoin(instructors, eq(instructors.id, sessions.instructorId))
        .where(whereClause)
        .orderBy(pickSort(sortBy, sortDir, SESSION_SORT_MAP, sessions.startTime))
        .limit(pagination.pageSize)
        .offset(pagination.offset),
      db.select({ value: count() }).from(sessions).where(whereClause),
    ]);

    return {
      rows: rows.map((item) => ({ ...item, status: sessionStatusForUi(item.status) })),
      pagination: {
        page: pagination.page,
        pageSize: pagination.pageSize,
        total: totalRows[0]?.value || 0,
      },
    };
  }

  async createSession(payload) {
    const inserted = await db
      .insert(sessions)
      .values({
        id: createId("ses"),
        courseId: payload.courseId,
        scheduleId: payload.scheduleId || null,
        title: payload.title,
        description: payload.description || null,
        instructorId: payload.instructorId || null,
        startTime: payload.startTime,
        endTime: payload.endTime,
        duration: Number(payload.duration || 0),
        status: sessionStatusToDb(payload.status || "Upcoming"),
        learningObjectives: payload.learningObjectives || null,
        materials: payload.materials || null,
        notes: payload.notes || null,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      })
      .returning();

    await logActivity(
      "Session created",
      "sessions",
      inserted[0].id,
      `Created session ${inserted[0].title}`,
    );
    return inserted[0];
  }

  async updateSession(sessionId, payload) {
    const updated = await db
      .update(sessions)
      .set({
        title: payload.title,
        description: payload.description || null,
        instructorId: payload.instructorId || null,
        startTime: payload.startTime,
        endTime: payload.endTime,
        duration: Number(payload.duration || 0),
        status: sessionStatusToDb(payload.status || "Upcoming"),
        learningObjectives: payload.learningObjectives || null,
        materials: payload.materials || null,
        notes: payload.notes || null,
        updatedAt: nowIso(),
      })
      .where(eq(sessions.id, sessionId))
      .returning();

    if (updated[0]) {
      await logActivity(
        "Session updated",
        "sessions",
        sessionId,
        `Updated session ${updated[0].title}`,
      );
    }

    return updated[0] || null;
  }

  async deleteSession(sessionId) {
    const deleted = await db
      .delete(sessions)
      .where(eq(sessions.id, sessionId))
      .returning();

    if (deleted[0]) {
      await logActivity(
        "Session deleted",
        "sessions",
        sessionId,
        `Deleted session ${deleted[0].title}`,
      );
    }

    return deleted[0] || null;
  }

  async getSessionAttendance(sessionId) {
    const [sessionRows, studentRows, attendanceRows] = await Promise.all([
      db.select().from(sessions).where(eq(sessions.id, sessionId)).limit(1),
      db.select().from(students).orderBy(asc(students.fullName)),
      db.select().from(attendance).where(eq(attendance.sessionId, sessionId)),
    ]);

    const session = sessionRows[0] || null;
    const attendanceMap = new Map(attendanceRows.map((item) => [item.studentId, item]));

    const studentAttendance = studentRows.map((student) => {
      const mark = attendanceMap.get(student.id);
      return {
        studentId: student.id,
        fullName: student.fullName,
        rollNumber: student.rollNumber,
        status: mark?.status || "Absent",
        remarks: mark?.remarks || "",
      };
    });

    const presentLikeCount = studentAttendance.filter(
      (item) => item.status === "Present" || item.status === "Late",
    ).length;
    const total = studentAttendance.length;

    return {
      session,
      studentAttendance,
      summary: {
        total,
        present: presentLikeCount,
        absent: total - presentLikeCount,
        attendanceRate: total > 0 ? clampPercent((presentLikeCount / total) * 100) : 0,
      },
    };
  }

  async upsertAttendanceForSession(sessionId, entries = []) {
    const existing = await db
      .select()
      .from(attendance)
      .where(eq(attendance.sessionId, sessionId));
    const existingMap = new Map(existing.map((item) => [item.studentId, item]));

    for (const entry of entries) {
      const previous = existingMap.get(entry.studentId);
      if (previous) {
        await db
          .update(attendance)
          .set({
            status: entry.status,
            remarks: entry.remarks || null,
            markedAt: nowIso(),
            updatedAt: nowIso(),
          })
          .where(eq(attendance.id, previous.id));
      } else {
        await db.insert(attendance).values({
          id: createId("att"),
          studentId: entry.studentId,
          sessionId,
          status: entry.status,
          remarks: entry.remarks || null,
          markedAt: nowIso(),
          createdAt: nowIso(),
          updatedAt: nowIso(),
        });
      }
    }

    await logActivity(
      "Attendance changed",
      "attendance",
      sessionId,
      `Updated attendance for ${entries.length} students`,
    );
    return this.getSessionAttendance(sessionId);
  }

  async resetAttendanceForSession(sessionId) {
    await db.delete(attendance).where(eq(attendance.sessionId, sessionId));
    await logActivity(
      "Attendance reset",
      "attendance",
      sessionId,
      "Attendance reset for session",
    );
    return this.getSessionAttendance(sessionId);
  }

  async getScheduleItems({ view = "weekly", date = nowIso().slice(0, 10) } = {}) {
    const baseDate = parseISO(`${date}T00:00:00`);
    const safeDate = Number.isNaN(baseDate.getTime()) ? new Date() : baseDate;

    let rangeStart = startOfDay(safeDate);
    let rangeEnd = addDays(rangeStart, 1);

    if (view === "weekly") {
      rangeStart = startOfWeek(safeDate, { weekStartsOn: 1 });
      rangeEnd = addDays(endOfWeek(safeDate, { weekStartsOn: 1 }), 1);
    }

    if (view === "monthly") {
      rangeStart = startOfMonth(safeDate);
      rangeEnd = addDays(endOfMonth(safeDate), 1);
    }

    const rows = await db
      .select({
        id: schedules.id,
        courseId: schedules.courseId,
        date: schedules.date,
        startTime: schedules.startTime,
        endTime: schedules.endTime,
        title: schedules.title,
        type: schedules.type,
        room: schedules.room,
        description: schedules.description,
        color: schedules.color,
        sortOrder: schedules.sortOrder,
      })
      .from(schedules)
      .where(
        and(
          gte(schedules.date, format(rangeStart, "yyyy-MM-dd")),
          lte(schedules.date, format(addDays(rangeEnd, -1), "yyyy-MM-dd")),
        ),
      )
      .orderBy(asc(schedules.date), asc(schedules.startTime));

    return rows.map((item) => ({ ...item, type: scheduleTypeForUi(item.type) }));
  }

  async createScheduleItem(payload) {
    const inserted = await db
      .insert(schedules)
      .values({
        id: createId("sch"),
        courseId: payload.courseId,
        date: payload.date,
        startTime: payload.startTime,
        endTime: payload.endTime,
        title: payload.title,
        type: scheduleTypeToDb(payload.type),
        room: payload.room || null,
        description: payload.description || null,
        color: payload.color || "#0f4c81",
        sortOrder: Number(payload.sortOrder || 0),
        createdAt: nowIso(),
        updatedAt: nowIso(),
      })
      .returning();

    await logActivity(
      "Schedule changed",
      "schedules",
      inserted[0].id,
      `Created ${inserted[0].title}`,
    );
    return inserted[0];
  }

  async updateScheduleItem(scheduleId, payload) {
    const updated = await db
      .update(schedules)
      .set({
        date: payload.date,
        startTime: payload.startTime,
        endTime: payload.endTime,
        title: payload.title,
        type: scheduleTypeToDb(payload.type),
        room: payload.room || null,
        description: payload.description || null,
        color: payload.color || "#0f4c81",
        updatedAt: nowIso(),
      })
      .where(eq(schedules.id, scheduleId))
      .returning();

    if (updated[0]) {
      await logActivity(
        "Schedule changed",
        "schedules",
        scheduleId,
        `Updated ${updated[0].title}`,
      );
    }

    return updated[0] || null;
  }

  async deleteScheduleItem(scheduleId) {
    const deleted = await db
      .delete(schedules)
      .where(eq(schedules.id, scheduleId))
      .returning();

    if (deleted[0]) {
      await logActivity(
        "Schedule changed",
        "schedules",
        scheduleId,
        `Deleted ${deleted[0].title}`,
      );
    }

    return deleted[0] || null;
  }

  async getAnnouncementsList({
    search = "",
    priority = "all",
    page = 1,
    pageSize = 10,
    sortBy = "createdAt",
    sortDir = "desc",
  } = {}) {
    const pagination = toPagination(page, pageSize);
    const conditions = [];

    if (search.trim()) {
      const likePattern = buildLike(search);
      conditions.push(
        or(
          like(announcements.title, likePattern),
          like(announcements.content, likePattern),
        ),
      );
    }

    if (priority !== "all") {
      conditions.push(eq(announcements.priority, announcementPriorityToDb(priority)));
    }

    const whereClause = conditions.length ? and(...conditions) : undefined;

    const [rows, totalRows] = await Promise.all([
      db
        .select()
        .from(announcements)
        .where(whereClause)
        .orderBy(
          desc(announcements.isPinned),
          pickSort(sortBy, sortDir, ANNOUNCEMENT_SORT_MAP, announcements.createdAt),
        )
        .limit(pagination.pageSize)
        .offset(pagination.offset),
      db.select({ value: count() }).from(announcements).where(whereClause),
    ]);

    return {
      rows: rows.map((item) => ({
        ...item,
        priority: announcementPriorityForUi(item.priority),
      })),
      pagination: {
        page: pagination.page,
        pageSize: pagination.pageSize,
        total: totalRows[0]?.value || 0,
      },
    };
  }

  async createAnnouncement(payload) {
    const inserted = await db
      .insert(announcements)
      .values({
        id: createId("ann"),
        title: payload.title,
        content: payload.content,
        priority: announcementPriorityToDb(payload.priority),
        isPinned: Boolean(payload.isPinned),
        publishedAt: nowIso(),
        createdAt: nowIso(),
        updatedAt: nowIso(),
      })
      .returning();

    await logActivity(
      "Announcement created",
      "announcements",
      inserted[0].id,
      `Created ${inserted[0].title}`,
    );
    return inserted[0];
  }

  async updateAnnouncement(announcementId, payload) {
    const updated = await db
      .update(announcements)
      .set({
        title: payload.title,
        content: payload.content,
        priority: announcementPriorityToDb(payload.priority),
        isPinned: Boolean(payload.isPinned),
        updatedAt: nowIso(),
      })
      .where(eq(announcements.id, announcementId))
      .returning();

    if (updated[0]) {
      await logActivity(
        "Announcement updated",
        "announcements",
        announcementId,
        `Updated ${updated[0].title}`,
      );
    }

    return updated[0] || null;
  }

  async archiveAnnouncement(announcementId) {
    const updated = await db
      .update(announcements)
      .set({
        isPinned: false,
        priority: "Low",
        updatedAt: nowIso(),
      })
      .where(eq(announcements.id, announcementId))
      .returning();

    if (updated[0]) {
      await logActivity(
        "Announcement archived",
        "announcements",
        announcementId,
        `Archived ${updated[0].title}`,
      );
    }

    return updated[0] || null;
  }

  async deleteAnnouncement(announcementId) {
    const deleted = await db
      .delete(announcements)
      .where(eq(announcements.id, announcementId))
      .returning();

    if (deleted[0]) {
      await logActivity(
        "Announcement deleted",
        "announcements",
        announcementId,
        `Deleted ${deleted[0].title}`,
      );
    }

    return deleted[0] || null;
  }

  async getCourseOptions() {
    return db.select().from(instructors).orderBy(asc(instructors.name));
  }

  async getAnyCourseId() {
    const courseRows = await db.select({ id: course.id }).from(course).limit(1);
    if (courseRows[0]?.id) return courseRows[0].id;

    const sessionRows = await db
      .select({ courseId: sessions.courseId })
      .from(sessions)
      .limit(1);
    if (sessionRows[0]?.courseId) return sessionRows[0].courseId;
    return "";
  }
}
