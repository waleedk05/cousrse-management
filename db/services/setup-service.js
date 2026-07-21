import { addDays, addMinutes, format, isAfter, parse } from "date-fns";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { createId } from "@/db/helpers/ids";
import {
  parseCsvRows,
  detectHeaders,
  validateCsvHeaders,
  findDuplicateRows,
} from "@/db/helpers/csv";
import { ValidationError } from "@/db/helpers/errors";
import { nowIso } from "@/db/helpers/date-time";
import { students } from "@/db/schema/student";
import { instructors } from "@/db/schema/instructor";
import { course } from "@/db/schema/course";
import { schedules } from "@/db/schema/schedule";
import { sessions } from "@/db/schema/session";
import { settings } from "@/db/schema/settings";
import { activityLog } from "@/db/schema/activity";

const DEFAULT_SETTINGS_ID = "app_settings";
const REQUIRED_STUDENT_HEADERS = ["rollNumber", "fullName"];

function parseDraftJson(value) {
  if (!value) return {};
  try {
    return JSON.parse(value);
  } catch {
    return {};
  }
}

function parseTimeOnDate(dateValue, timeValue) {
  return parse(`${dateValue} ${timeValue}`, "yyyy-MM-dd HH:mm", new Date());
}

function safeNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

export class SetupService {
  async getSetupState() {
    const record = await db
      .select()
      .from(settings)
      .where(eq(settings.id, DEFAULT_SETTINGS_ID))
      .limit(1);

    const current = record[0];
    if (!current) {
      return {
        isCompleted: false,
        currentStep: 1,
        draft: {},
      };
    }

    return {
      isCompleted: Boolean(current.setupCompleted),
      currentStep: current.setupCurrentStep || 1,
      draft: parseDraftJson(current.setupDraft),
      settings: current,
    };
  }

  async ensureSettingsRow() {
    const existing = await db
      .select()
      .from(settings)
      .where(eq(settings.id, DEFAULT_SETTINGS_ID))
      .limit(1);

    if (existing[0]) return existing[0];

    const inserted = await db
      .insert(settings)
      .values({
        id: DEFAULT_SETTINGS_ID,
        schoolName: "",
        schoolAddress: "",
        workingDays: JSON.stringify([]),
        setupCompleted: false,
        setupCurrentStep: 1,
        setupDraft: JSON.stringify({}),
        createdAt: nowIso(),
        updatedAt: nowIso(),
      })
      .returning();

    return inserted[0];
  }

  async saveDraft(stepNumber, payload) {
    const current = await this.ensureSettingsRow();
    const existingDraft = parseDraftJson(current.setupDraft);

    const nextDraft = {
      ...existingDraft,
      ...payload,
      _meta: {
        ...(existingDraft._meta || {}),
        updatedAt: nowIso(),
      },
    };

    await db
      .update(settings)
      .set({
        setupCurrentStep: Math.max(stepNumber, current.setupCurrentStep || 1),
        setupDraft: JSON.stringify(nextDraft),
        updatedAt: nowIso(),
      })
      .where(eq(settings.id, DEFAULT_SETTINGS_ID));

    return nextDraft;
  }

  async saveSchoolInfo(data) {
    await this.ensureSettingsRow();

    await db
      .update(settings)
      .set({
        schoolName: data.schoolName,
        schoolAddress: data.schoolAddress,
        courseName: data.courseName || null,
        logo: data.logo || null,
        updatedAt: nowIso(),
      })
      .where(eq(settings.id, DEFAULT_SETTINGS_ID));

    return this.saveDraft(2, { schoolInfo: data });
  }

  async saveCourseInfo(data) {
    const existing = await db.select().from(course).limit(1);

    if (existing[0]) {
      await db
        .update(course)
        .set({
          courseName: data.courseName,
          description: data.description || null,
          startDate: data.startDate,
          endDate: data.endDate,
          plannedHours: safeNumber(data.plannedHours, 0),
          status: "Planned",
          updatedAt: nowIso(),
        })
        .where(eq(course.id, existing[0].id));
    } else {
      await db.insert(course).values({
        id: createId("cou"),
        courseName: data.courseName,
        description: data.description || null,
        startDate: data.startDate,
        endDate: data.endDate,
        plannedHours: safeNumber(data.plannedHours, 0),
        completedHours: 0,
        status: "Planned",
        createdAt: nowIso(),
        updatedAt: nowIso(),
      });
    }

    return this.saveDraft(3, { courseInfo: data });
  }

  async saveWorkingSchedule(data) {
    await this.ensureSettingsRow();

    await db
      .update(settings)
      .set({
        workingDays: JSON.stringify(data.workingDays || []),
        defaultSessionLength: safeNumber(data.defaultSessionLength, 60),
        updatedAt: nowIso(),
      })
      .where(eq(settings.id, DEFAULT_SETTINGS_ID));

    return this.saveDraft(4, { workingSchedule: data });
  }

  async saveBreakSettings(data) {
    await this.ensureSettingsRow();

    await db
      .update(settings)
      .set({
        defaultBreakLength: safeNumber(data.defaultBreakLength, 15),
        lunchDuration: safeNumber(data.lunchDuration, 45),
        prayerBreakLength: safeNumber(data.prayerBreakDuration, 20),
        updatedAt: nowIso(),
      })
      .where(eq(settings.id, DEFAULT_SETTINGS_ID));

    await this.logActivity(
      "Settings updated",
      "settings",
      DEFAULT_SETTINGS_ID,
      "Break settings configured during setup",
    );

    return this.saveDraft(5, { breakSettings: data });
  }

  async saveInstructors(entries = []) {
    await db.delete(instructors);

    if (entries.length > 0) {
      await db.insert(instructors).values(
        entries.map((entry) => ({
          id: createId("ins"),
          name: entry.name,
          email: entry.email || null,
          phone: entry.phone || null,
          role: entry.role || null,
          bio: null,
          profileImage: null,
          createdAt: nowIso(),
          updatedAt: nowIso(),
        })),
      );
    }

    return this.saveDraft(6, { instructors: entries });
  }

  async importStudents(csvText) {
    const rows = parseCsvRows(csvText);
    if (rows.length === 0) {
      throw new ValidationError("CSV file is empty");
    }

    const headers = detectHeaders(rows);
    validateCsvHeaders(headers, REQUIRED_STUDENT_HEADERS);

    const duplicateRowsInFile = findDuplicateRows(rows, ["rollNumber"]);
    const duplicateRollNumbersInFile = new Set(
      duplicateRowsInFile.map((row) => row.rollNumber),
    );

    const rollNumbers = rows.map((row) => row.rollNumber).filter(Boolean);
    const existing = rollNumbers.length
      ? await db
          .select({ rollNumber: students.rollNumber })
          .from(students)
          .where(inArray(students.rollNumber, rollNumbers))
      : [];

    const existingRollSet = new Set(existing.map((item) => item.rollNumber));

    const validRows = rows.filter(
      (row) =>
        !duplicateRollNumbersInFile.has(row.rollNumber) &&
        !existingRollSet.has(row.rollNumber),
    );

    if (validRows.length > 0) {
      await db.insert(students).values(
        validRows.map((row) => ({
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
        })),
      );
    }

    await this.logActivity(
      "Students imported",
      "students",
      null,
      `Imported ${validRows.length} students (${duplicateRowsInFile.length} duplicates in file, ${existing.length} existing duplicates)`,
    );

    const summary = {
      total: rows.length,
      successful: validRows.length,
      failed: rows.length - validRows.length,
      duplicatesInFile: duplicateRowsInFile.length,
      duplicatesInDatabase: existing.length,
      preview: rows.slice(0, 10),
    };

    await this.saveDraft(7, { studentsImport: summary });
    return summary;
  }

  async saveInitialSchedule(events = []) {
    const existingCourse = await db.select().from(course).limit(1);
    const courseId = existingCourse[0]?.id;

    if (!courseId) {
      throw new ValidationError("Course must be configured before schedule");
    }

    await db.delete(schedules).where(eq(schedules.courseId, courseId));

    if (events.length > 0) {
      await db.insert(schedules).values(
        events.map((event, index) => ({
          id: createId("sch"),
          courseId,
          date: event.date,
          startTime: event.startTime,
          endTime: event.endTime,
          title: event.title,
          type: event.type === "Class" ? "Session" : event.type,
          room: event.room || null,
          description: event.description || null,
          color: event.color || "#0f4c81",
          sortOrder: index,
          createdAt: nowIso(),
          updatedAt: nowIso(),
        })),
      );
    }

    await this.saveDraft(8, { initialSchedule: events });
    return { count: events.length };
  }

  async generateWeekSchedule(input) {
    const {
      startDate,
      endDate,
      workingDays,
      dayStart,
      dayEnd,
      sessionDuration,
      breakDuration,
      lunchDuration,
      prayerBreakDuration,
    } = input;

    const courseRecord = await db.select().from(course).limit(1);
    const courseId = courseRecord[0]?.id;
    if (!courseId) {
      throw new ValidationError("Course must be configured before schedule generation");
    }

    if (!startDate || !endDate || !dayStart || !dayEnd) {
      throw new ValidationError(
        "Schedule generation requires start/end dates and day timings",
      );
    }

    const days = [];
    let cursor = new Date(startDate);
    const finalDate = new Date(endDate);

    while (!isAfter(cursor, finalDate) && days.length < 14) {
      const dayName = format(cursor, "EEEE");
      if (workingDays.includes(dayName)) {
        days.push(format(cursor, "yyyy-MM-dd"));
      }
      cursor = addDays(cursor, 1);
    }

    const generatedEvents = [];

    for (const day of days) {
      let pointer = parseTimeOnDate(day, dayStart);
      const dayFinish = parseTimeOnDate(day, dayEnd);

      let slotCounter = 0;
      while (isAfter(dayFinish, pointer) && slotCounter < 10) {
        const sessionEnd = addMinutes(pointer, safeNumber(sessionDuration, 60));
        if (isAfter(sessionEnd, dayFinish)) break;

        generatedEvents.push({
          date: day,
          startTime: format(pointer, "HH:mm"),
          endTime: format(sessionEnd, "HH:mm"),
          title: `Class Session ${slotCounter + 1}`,
          type: "Class",
          color: "#0f4c81",
        });

        pointer = sessionEnd;

        const breakMinutes =
          slotCounter === 1
            ? safeNumber(lunchDuration, 45)
            : safeNumber(breakDuration, 15);
        const breakType = slotCounter === 1 ? "Lunch" : "Break";
        const breakEnd = addMinutes(pointer, breakMinutes);

        if (isAfter(breakEnd, dayFinish)) break;

        generatedEvents.push({
          date: day,
          startTime: format(pointer, "HH:mm"),
          endTime: format(breakEnd, "HH:mm"),
          title: breakType,
          type: breakType,
          color: breakType === "Lunch" ? "#ca8a04" : "#0b7a75",
        });

        pointer = breakEnd;

        if (slotCounter === 2) {
          const prayerEnd = addMinutes(pointer, safeNumber(prayerBreakDuration, 20));
          if (!isAfter(prayerEnd, dayFinish)) {
            generatedEvents.push({
              date: day,
              startTime: format(pointer, "HH:mm"),
              endTime: format(prayerEnd, "HH:mm"),
              title: "Prayer Break",
              type: "Prayer",
              color: "#8b5cf6",
            });
            pointer = prayerEnd;
          }
        }

        slotCounter += 1;
      }
    }

    await this.saveInitialSchedule(generatedEvents);

    const insertedSchedules = await db
      .select()
      .from(schedules)
      .where(eq(schedules.courseId, courseId));

    const sessionRows = insertedSchedules
      .filter((item) => item.type === "Session")
      .map((item) => ({
        id: createId("ses"),
        courseId,
        scheduleId: item.id,
        title: item.title,
        description: item.description,
        instructorId: null,
        startTime: `${item.date}T${item.startTime}:00`,
        endTime: `${item.date}T${item.endTime}:00`,
        duration: safeNumber(sessionDuration, 60),
        status: "Planned",
        learningObjectives: null,
        materials: null,
        notes: null,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      }));

    if (sessionRows.length > 0) {
      await db
        .delete(sessions)
        .where(and(eq(sessions.courseId, courseId), eq(sessions.status, "Planned")));
      await db.insert(sessions).values(sessionRows);
    }

    await this.logActivity(
      "Schedule generated",
      "schedules",
      courseId,
      `Generated ${generatedEvents.length} events and ${sessionRows.length} sessions`,
    );

    return {
      eventsCount: generatedEvents.length,
      sessionsCount: sessionRows.length,
      events: generatedEvents,
    };
  }

  async getReviewData() {
    const setupState = await this.getSetupState();
    const [courseRows, instructorRows, studentCount, scheduleCount] = await Promise.all([
      db.select().from(course),
      db.select().from(instructors),
      db.select().from(students),
      db.select().from(schedules),
    ]);

    return {
      setup: setupState,
      course: courseRows[0] || null,
      instructors: instructorRows,
      studentsCount: studentCount.length,
      schedulesCount: scheduleCount.length,
    };
  }

  async completeSetup() {
    await this.ensureSettingsRow();

    await db
      .update(settings)
      .set({
        setupCompleted: true,
        setupCompletedAt: nowIso(),
        setupCurrentStep: 10,
        updatedAt: nowIso(),
      })
      .where(eq(settings.id, DEFAULT_SETTINGS_ID));

    await this.logActivity(
      "Setup completed",
      "settings",
      DEFAULT_SETTINGS_ID,
      "Initial onboarding wizard completed",
    );

    return { completed: true };
  }

  async logActivity(action, entity, entityId, description) {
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
}
