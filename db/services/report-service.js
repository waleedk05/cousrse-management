import { and, asc, desc, eq, gte, inArray, lte } from "drizzle-orm";
import { db } from "@/db/client";
import { attendance } from "@/db/schema/attendance";
import { course } from "@/db/schema/course";
import { instructors } from "@/db/schema/instructor";
import { schedules } from "@/db/schema/schedule";
import { sessions } from "@/db/schema/session";
import { students } from "@/db/schema/student";

function toDateRange(filters = {}) {
  const start = filters.startDate ? `${filters.startDate}T00:00:00.000Z` : null;
  const end = filters.endDate ? `${filters.endDate}T23:59:59.999Z` : null;
  return { start, end };
}

function normalizeFilters(filters = {}) {
  return {
    startDate: filters.startDate || "",
    endDate: filters.endDate || "",
    studentId: filters.studentId || "",
    sessionId: filters.sessionId || "",
    instructorId: filters.instructorId || "",
    status: filters.status || "all",
  };
}

function toPercent(numerator, denominator) {
  if (!denominator) return 0;
  return Math.round((numerator / denominator) * 100);
}

function toDateLabel(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "--";
  return date.toISOString().slice(0, 10);
}

function isPresentLike(status) {
  return status === "Present" || status === "Late";
}

export class ReportService {
  constructor(database = db) {
    this.db = database;
  }

  async getFilterOptions() {
    const [studentRows, sessionRows, instructorRows] = await Promise.all([
      this.db
        .select({ id: students.id, fullName: students.fullName })
        .from(students)
        .orderBy(asc(students.fullName)),
      this.db
        .select({ id: sessions.id, title: sessions.title })
        .from(sessions)
        .orderBy(desc(sessions.startTime)),
      this.db
        .select({ id: instructors.id, name: instructors.name })
        .from(instructors)
        .orderBy(asc(instructors.name)),
    ]);

    return {
      students: studentRows,
      sessions: sessionRows,
      instructors: instructorRows,
      statuses: [
        "all",
        "Present",
        "Absent",
        "Late",
        "Excused",
        "Planned",
        "Ongoing",
        "Completed",
        "Cancelled",
      ],
    };
  }

  async getAttendanceRows(filters = {}) {
    const normalized = normalizeFilters(filters);
    const { start, end } = toDateRange(normalized);
    const conditions = [];

    if (normalized.studentId)
      conditions.push(eq(attendance.studentId, normalized.studentId));
    if (normalized.sessionId)
      conditions.push(eq(attendance.sessionId, normalized.sessionId));
    if (normalized.instructorId)
      conditions.push(eq(sessions.instructorId, normalized.instructorId));
    if (normalized.status !== "all")
      conditions.push(eq(attendance.status, normalized.status));
    if (start) conditions.push(gte(sessions.startTime, start));
    if (end) conditions.push(lte(sessions.startTime, end));

    const whereClause = conditions.length ? and(...conditions) : undefined;

    const rows = await this.db
      .select({
        id: attendance.id,
        studentId: attendance.studentId,
        studentName: students.fullName,
        rollNumber: students.rollNumber,
        sessionId: attendance.sessionId,
        sessionTitle: sessions.title,
        sessionStart: sessions.startTime,
        instructorId: sessions.instructorId,
        instructorName: instructors.name,
        status: attendance.status,
        remarks: attendance.remarks,
      })
      .from(attendance)
      .leftJoin(students, eq(students.id, attendance.studentId))
      .leftJoin(sessions, eq(sessions.id, attendance.sessionId))
      .leftJoin(instructors, eq(instructors.id, sessions.instructorId))
      .where(whereClause)
      .orderBy(desc(sessions.startTime), asc(students.fullName));

    return rows;
  }

  async getSessionReportRows(filters = {}) {
    const normalized = normalizeFilters(filters);
    const { start, end } = toDateRange(normalized);
    const conditions = [];

    if (normalized.sessionId) conditions.push(eq(sessions.id, normalized.sessionId));
    if (normalized.instructorId)
      conditions.push(eq(sessions.instructorId, normalized.instructorId));
    if (normalized.status !== "all")
      conditions.push(eq(sessions.status, normalized.status));
    if (start) conditions.push(gte(sessions.startTime, start));
    if (end) conditions.push(lte(sessions.startTime, end));

    const whereClause = conditions.length ? and(...conditions) : undefined;

    const sessionRows = await this.db
      .select({
        id: sessions.id,
        courseId: sessions.courseId,
        scheduleId: sessions.scheduleId,
        title: sessions.title,
        description: sessions.description,
        instructorId: sessions.instructorId,
        instructorName: instructors.name,
        startTime: sessions.startTime,
        endTime: sessions.endTime,
        duration: sessions.duration,
        status: sessions.status,
      })
      .from(sessions)
      .leftJoin(instructors, eq(instructors.id, sessions.instructorId))
      .where(whereClause)
      .orderBy(desc(sessions.startTime));

    if (!sessionRows.length) return [];

    const sessionIds = sessionRows.map((item) => item.id);
    const attendanceRows = await this.db
      .select({
        sessionId: attendance.sessionId,
        studentId: attendance.studentId,
        status: attendance.status,
      })
      .from(attendance)
      .where(inArray(attendance.sessionId, sessionIds));

    const attendanceBySession = new Map();
    for (const item of attendanceRows) {
      if (!attendanceBySession.has(item.sessionId)) {
        attendanceBySession.set(item.sessionId, []);
      }
      attendanceBySession.get(item.sessionId).push(item);
    }

    return sessionRows.map((item) => {
      const marks = attendanceBySession.get(item.id) || [];
      const presentLike = marks.filter((entry) => isPresentLike(entry.status)).length;
      return {
        ...item,
        totalMarks: marks.length,
        presentMarks: presentLike,
        absentMarks: marks.length - presentLike,
        attendanceRate: toPercent(presentLike, marks.length),
      };
    });
  }

  async getStudentReportRows(filters = {}) {
    const normalized = normalizeFilters(filters);
    const studentConditions = [];

    if (normalized.studentId)
      studentConditions.push(eq(students.id, normalized.studentId));

    const studentWhereClause = studentConditions.length
      ? and(...studentConditions)
      : undefined;
    const studentRows = await this.db
      .select({
        id: students.id,
        rollNumber: students.rollNumber,
        fullName: students.fullName,
        status: students.status,
      })
      .from(students)
      .where(studentWhereClause)
      .orderBy(asc(students.fullName));

    if (!studentRows.length) return [];

    const attendanceRows = await this.getAttendanceRows(filters);
    const byStudent = new Map(studentRows.map((item) => [item.id, []]));
    for (const row of attendanceRows) {
      if (byStudent.has(row.studentId)) {
        byStudent.get(row.studentId).push(row);
      }
    }

    const ranked = studentRows
      .map((item) => {
        const marks = byStudent.get(item.id) || [];
        const presentLike = marks.filter((entry) => isPresentLike(entry.status)).length;
        return {
          ...item,
          totalAttendance: marks.length,
          presentAttendance: presentLike,
          absentAttendance: marks.length - presentLike,
          attendanceRate: toPercent(presentLike, marks.length),
        };
      })
      .sort(
        (a, b) =>
          b.attendanceRate - a.attendanceRate || a.fullName.localeCompare(b.fullName),
      );

    return ranked.map((item, index) => ({ ...item, rank: index + 1 }));
  }

  async getScheduleReportRows(filters = {}) {
    const normalized = normalizeFilters(filters);
    const sessionRows = await this.getSessionReportRows(filters);

    const scheduleIdSet = new Set(
      sessionRows.map((row) => row.scheduleId).filter(Boolean),
    );

    const scheduleConditions = [];
    if (normalized.startDate)
      scheduleConditions.push(gte(schedules.date, normalized.startDate));
    if (normalized.endDate)
      scheduleConditions.push(lte(schedules.date, normalized.endDate));

    const baseWhere = scheduleConditions.length ? and(...scheduleConditions) : undefined;

    const rows = await this.db
      .select({
        id: schedules.id,
        courseId: schedules.courseId,
        date: schedules.date,
        startTime: schedules.startTime,
        endTime: schedules.endTime,
        title: schedules.title,
        type: schedules.type,
        room: schedules.room,
        color: schedules.color,
      })
      .from(schedules)
      .where(baseWhere)
      .orderBy(desc(schedules.date), asc(schedules.startTime));

    if (normalized.sessionId || normalized.instructorId || normalized.status !== "all") {
      return rows.filter((item) => scheduleIdSet.has(item.id));
    }

    return rows;
  }

  async getCourseProgressRows(filters = {}) {
    const normalized = normalizeFilters(filters);
    const courses = await this.db.select().from(course).orderBy(desc(course.createdAt));
    if (!courses.length) return [];

    const sessionRows = await this.getSessionReportRows(filters);
    const now = new Date();

    return courses.map((item) => {
      const relevantSessions = sessionRows.filter((session) =>
        session.courseId ? session.courseId === item.id : true,
      );
      const completedSessions = relevantSessions.filter(
        (session) => new Date(session.endTime) < now || session.status === "Completed",
      ).length;
      const upcomingSessions = relevantSessions.filter(
        (session) => new Date(session.startTime) >= now && session.status !== "Cancelled",
      ).length;

      const derivedCompletedHours = Number(
        (
          relevantSessions
            .filter(
              (session) =>
                new Date(session.endTime) < now || session.status === "Completed",
            )
            .reduce((sum, session) => sum + Number(session.duration || 0), 0) / 60
        ).toFixed(1),
      );

      const completedHours = Math.max(
        Number(item.completedHours || 0),
        derivedCompletedHours,
      );
      const plannedHours = Number(item.plannedHours || 0);
      const remainingHours = Math.max(
        0,
        Number((plannedHours - completedHours).toFixed(1)),
      );

      return {
        id: item.id,
        courseName: item.courseName,
        status: item.status,
        totalHours: plannedHours,
        completedHours,
        remainingHours,
        completedSessions,
        upcomingSessions,
        progressPercentage: toPercent(completedHours, plannedHours),
      };
    });
  }

  async getAttendanceAnalytics(filters = {}) {
    const attendanceRows = await this.getAttendanceRows(filters);
    const sessionRows = await this.getSessionReportRows(filters);
    const studentRows = await this.getStudentReportRows(filters);

    const presentLike = attendanceRows.filter((item) =>
      isPresentLike(item.status),
    ).length;
    const absent = attendanceRows.length - presentLike;

    const byDay = new Map();
    for (const row of attendanceRows) {
      const key = toDateLabel(row.sessionStart || "");
      if (!byDay.has(key)) {
        byDay.set(key, { date: key, total: 0, present: 0 });
      }
      const bucket = byDay.get(key);
      bucket.total += 1;
      if (isPresentLike(row.status)) bucket.present += 1;
    }

    const dailyTrend = Array.from(byDay.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((item) => ({
        date: item.date,
        attendanceRate: toPercent(item.present, item.total),
        total: item.total,
      }));

    const sessionComparison = sessionRows
      .slice()
      .sort((a, b) => b.attendanceRate - a.attendanceRate)
      .slice(0, 12)
      .map((item) => ({
        sessionId: item.id,
        title: item.title,
        attendanceRate: item.attendanceRate,
      }));

    const ranking = studentRows.slice(0, 10).map((item) => ({
      studentId: item.id,
      fullName: item.fullName,
      attendanceRate: item.attendanceRate,
      totalAttendance: item.totalAttendance,
    }));

    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const hourBuckets = ["Morning", "Afternoon", "Evening"];
    const heatmapSeed = new Map();

    for (const row of attendanceRows) {
      const date = new Date(row.sessionStart || "");
      if (Number.isNaN(date.getTime())) continue;
      const day = dayNames[date.getUTCDay()];
      const hour = date.getUTCHours();
      const slot = hour < 12 ? "Morning" : hour < 17 ? "Afternoon" : "Evening";
      const key = `${day}-${slot}`;
      if (!heatmapSeed.has(key)) {
        heatmapSeed.set(key, { total: 0, present: 0 });
      }
      const item = heatmapSeed.get(key);
      item.total += 1;
      if (isPresentLike(row.status)) item.present += 1;
    }

    const heatmap = [];
    for (const day of dayNames) {
      for (const slot of hourBuckets) {
        const key = `${day}-${slot}`;
        const value = heatmapSeed.get(key);
        heatmap.push({
          day,
          slot,
          rate: value ? toPercent(value.present, value.total) : 0,
        });
      }
    }

    return {
      overallAttendancePercentage: toPercent(presentLike, attendanceRows.length),
      presentVsAbsent: {
        present: presentLike,
        absent,
      },
      dailyTrend,
      sessionComparison,
      studentRanking: ranking,
      attendanceHeatmap: heatmap,
    };
  }

  async getCourseAnalytics(filters = {}) {
    const rows = await this.getCourseProgressRows(filters);
    if (!rows.length) {
      return {
        totalCourseHours: 0,
        completedHours: 0,
        remainingHours: 0,
        completedSessions: 0,
        upcomingSessions: 0,
        progressPercentage: 0,
      };
    }

    const totalCourseHours = rows.reduce(
      (sum, item) => sum + Number(item.totalHours || 0),
      0,
    );
    const completedHours = rows.reduce(
      (sum, item) => sum + Number(item.completedHours || 0),
      0,
    );
    const remainingHours = Math.max(
      0,
      Number((totalCourseHours - completedHours).toFixed(1)),
    );
    const completedSessions = rows.reduce(
      (sum, item) => sum + Number(item.completedSessions || 0),
      0,
    );
    const upcomingSessions = rows.reduce(
      (sum, item) => sum + Number(item.upcomingSessions || 0),
      0,
    );

    return {
      totalCourseHours,
      completedHours,
      remainingHours,
      completedSessions,
      upcomingSessions,
      progressPercentage: toPercent(completedHours, totalCourseHours),
    };
  }

  async getReportDashboard(filters = {}) {
    const normalized = normalizeFilters(filters);

    const [
      filterOptions,
      attendanceRows,
      studentRows,
      sessionRows,
      scheduleRows,
      courseRows,
      attendanceAnalytics,
      courseAnalytics,
    ] = await Promise.all([
      this.getFilterOptions(),
      this.getAttendanceRows(normalized),
      this.getStudentReportRows(normalized),
      this.getSessionReportRows(normalized),
      this.getScheduleReportRows(normalized),
      this.getCourseProgressRows(normalized),
      this.getAttendanceAnalytics(normalized),
      this.getCourseAnalytics(normalized),
    ]);

    const summary = {
      attendanceRecords: attendanceRows.length,
      studentsInScope: studentRows.length,
      sessionsInScope: sessionRows.length,
      scheduleItemsInScope: scheduleRows.length,
      overallAttendance: attendanceAnalytics.overallAttendancePercentage,
    };

    return {
      generatedAt: new Date().toISOString(),
      filters: normalized,
      filterOptions,
      summary,
      analytics: {
        attendance: attendanceAnalytics,
        course: courseAnalytics,
      },
      tables: {
        attendance: attendanceRows,
        students: studentRows,
        sessions: sessionRows,
        schedule: scheduleRows,
        courseProgress: courseRows,
      },
    };
  }

  async getRowsForExport(type, filters = {}) {
    if (type === "students") return this.getStudentReportRows(filters);
    if (type === "attendance") return this.getAttendanceRows(filters);
    if (type === "sessions") return this.getSessionReportRows(filters);
    if (type === "schedule") return this.getScheduleReportRows(filters);
    if (type === "reports") {
      const dashboard = await this.getReportDashboard(filters);
      return [
        {
          generatedAt: dashboard.generatedAt,
          attendanceRecords: dashboard.summary.attendanceRecords,
          studentsInScope: dashboard.summary.studentsInScope,
          sessionsInScope: dashboard.summary.sessionsInScope,
          scheduleItemsInScope: dashboard.summary.scheduleItemsInScope,
          overallAttendance: dashboard.summary.overallAttendance,
          progressPercentage: dashboard.analytics.course.progressPercentage,
        },
      ];
    }
    if (type === "course-progress") return this.getCourseProgressRows(filters);
    return [];
  }

  async getSystemSnapshot() {
    const [courses, sessionsCount, attendanceCount] = await Promise.all([
      this.db.select().from(course),
      this.db.select().from(sessions),
      this.db.select().from(attendance),
    ]);

    return {
      courses: courses.length,
      sessions: sessionsCount.length,
      attendance: attendanceCount.length,
    };
  }

  async buildPlaceholderReport(filters = {}) {
    return {
      generatedAt: new Date().toISOString(),
      filters,
      data: await this.getSystemSnapshot(),
    };
  }
}
