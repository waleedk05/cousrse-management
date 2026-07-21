import { and, count, desc, gte, inArray, lte } from "drizzle-orm";
import { addDays, format, startOfDay } from "date-fns";
import { db } from "@/db/client";
import { activityLog } from "@/db/schema/activity";
import { announcements } from "@/db/schema/announcement";
import { attendance } from "@/db/schema/attendance";
import { course } from "@/db/schema/course";
import { instructors } from "@/db/schema/instructor";
import { schedules } from "@/db/schema/schedule";
import { sessions } from "@/db/schema/session";
import { settings } from "@/db/schema/settings";
import { students } from "@/db/schema/student";

function toIsoDate(value) {
  return format(value, "yyyy-MM-dd");
}

function toIsoDateTime(value) {
  return value.toISOString();
}

function makeTimelineStatus(now, startTime, endTime) {
  if (now > endTime) return "completed";
  if (now >= startTime && now <= endTime) return "current";
  return "upcoming";
}

function parseMaybeDateTime(day, value) {
  if (!value) return null;
  if (value.includes("T")) {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const parsed = new Date(`${day}T${value}`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function buildAttendanceTrend(last7Days, weeklySessions, weeklyAttendance) {
  const sessionsById = new Map(weeklySessions.map((item) => [item.id, item]));
  const byDate = new Map(
    last7Days.map((day) => [
      day,
      { date: day, total: 0, present: 0, absent: 0, attendanceRate: 0 },
    ]),
  );

  weeklyAttendance.forEach((entry) => {
    const session = sessionsById.get(entry.sessionId);
    if (!session) return;

    const date = (session.startTime || "").slice(0, 10);
    if (!byDate.has(date)) return;

    const target = byDate.get(date);
    target.total += 1;
    if (entry.status === "Present") {
      target.present += 1;
    } else {
      target.absent += 1;
    }
  });

  return last7Days.map((day) => {
    const row = byDate.get(day);
    const rate = row.total > 0 ? Math.round((row.present / row.total) * 100) : 0;
    return {
      ...row,
      attendanceRate: rate,
      label: format(new Date(`${day}T00:00:00`), "EEE"),
    };
  });
}

export class DashboardService {
  async getCommandCenterData() {
    const now = new Date();
    const todayDate = toIsoDate(now);
    const todayStartIso = toIsoDateTime(startOfDay(now));
    const todayEndIso = toIsoDateTime(addDays(startOfDay(now), 1));

    const last7Days = Array.from({ length: 7 }).map((_, index) => {
      const day = addDays(startOfDay(now), index - 6);
      return toIsoDate(day);
    });
    const sevenDayStartIso = `${last7Days[0]}T00:00:00.000Z`;

    try {
      const [
        settingsRows,
        courseRows,
        studentsCountRows,
        todaysSchedules,
        todaysSessions,
        upcomingSessions,
        totalSessionsRows,
        announcementsRows,
        activityRows,
        instructorsRows,
        weeklySessions,
      ] = await Promise.all([
        db.select().from(settings).limit(1),
        db.select().from(course).limit(1),
        db.select({ value: count() }).from(students),
        db
          .select()
          .from(schedules)
          .where(and(gte(schedules.date, todayDate), lte(schedules.date, todayDate))),
        db
          .select()
          .from(sessions)
          .where(
            and(
              gte(sessions.startTime, todayStartIso),
              lte(sessions.startTime, todayEndIso),
            ),
          ),
        db
          .select()
          .from(sessions)
          .where(gte(sessions.startTime, toIsoDateTime(now)))
          .orderBy(sessions.startTime)
          .limit(5),
        db.select({ value: count() }).from(sessions),
        db
          .select()
          .from(announcements)
          .orderBy(
            desc(announcements.isPinned),
            desc(announcements.publishedAt),
            desc(announcements.createdAt),
          )
          .limit(8),
        db.select().from(activityLog).orderBy(desc(activityLog.timestamp)).limit(10),
        db.select().from(instructors),
        db
          .select()
          .from(sessions)
          .where(
            and(
              gte(sessions.startTime, sevenDayStartIso),
              lte(sessions.startTime, todayEndIso),
            ),
          ),
      ]);

      const todaySessionIds = todaysSessions.map((item) => item.id);
      const weeklySessionIds = weeklySessions.map((item) => item.id);

      const [todaysAttendance, weeklyAttendance] = await Promise.all([
        todaySessionIds.length
          ? db
              .select()
              .from(attendance)
              .where(inArray(attendance.sessionId, todaySessionIds))
          : Promise.resolve([]),
        weeklySessionIds.length
          ? db
              .select()
              .from(attendance)
              .where(inArray(attendance.sessionId, weeklySessionIds))
          : Promise.resolve([]),
      ]);

      const instructorMap = new Map(instructorsRows.map((item) => [item.id, item.name]));
      const scheduleMap = new Map(todaysSchedules.map((item) => [item.id, item]));

      const timelineItems = todaysSchedules
        .map((item) => {
          const start = parseMaybeDateTime(item.date, item.startTime);
          const end = parseMaybeDateTime(item.date, item.endTime);
          if (!start || !end) return null;

          const linkedSession = todaysSessions.find(
            (session) => session.scheduleId === item.id,
          );
          const instructorName = linkedSession?.instructorId
            ? instructorMap.get(linkedSession.instructorId)
            : null;

          return {
            id: item.id,
            title: item.title,
            type: item.type,
            startTime: start.toISOString(),
            endTime: end.toISOString(),
            room: item.room,
            instructorName: instructorName || "TBD",
            status: makeTimelineStatus(now, start, end),
          };
        })
        .filter(Boolean)
        .sort(
          (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
        );

      if (timelineItems.length > 0) {
        const finalItem = timelineItems[timelineItems.length - 1];
        timelineItems.push({
          id: "end-of-day",
          title: "End of Day",
          type: "End",
          startTime: finalItem.endTime,
          endTime: finalItem.endTime,
          room: null,
          instructorName: null,
          status: new Date(finalItem.endTime) < now ? "completed" : "upcoming",
        });
      }

      const todaysSessionsEnriched = todaysSessions
        .map((item) => {
          const linkedSchedule = item.scheduleId
            ? scheduleMap.get(item.scheduleId)
            : null;
          return {
            ...item,
            room: linkedSchedule?.room || null,
            instructorName: item.instructorId
              ? instructorMap.get(item.instructorId)
              : "TBD",
          };
        })
        .sort(
          (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
        );

      const presentToday = todaysAttendance.filter(
        (item) => item.status === "Present",
      ).length;
      const absentToday = todaysAttendance.length - presentToday;
      const attendanceRateToday =
        todaysAttendance.length > 0
          ? Math.round((presentToday / todaysAttendance.length) * 100)
          : 0;

      const weeklyTrend = buildAttendanceTrend(
        last7Days,
        weeklySessions,
        weeklyAttendance,
      );
      const weeklyAttendanceRate =
        weeklyTrend.reduce((sum, row) => sum + row.attendanceRate, 0) /
        Math.max(weeklyTrend.length, 1);

      const completedSessionMinutes = todaysSessionsEnriched
        .filter((item) => new Date(item.endTime) < now)
        .reduce((sum, item) => sum + Number(item.duration || 0), 0);

      const courseInfo = courseRows[0] || null;
      const plannedHours = Number(courseInfo?.plannedHours || 0);
      const completedHoursStored = Number(courseInfo?.completedHours || 0);
      const completedHoursDerived = Number((completedSessionMinutes / 60).toFixed(1));
      const completedHours = Math.max(completedHoursStored, completedHoursDerived);
      const remainingHours = Math.max(
        0,
        Number((plannedHours - completedHours).toFixed(1)),
      );

      const pinnedAnnouncements = announcementsRows
        .filter((item) => item.isPinned)
        .slice(0, 3);
      const recentAnnouncements = announcementsRows.slice(0, 5);

      return {
        generatedAt: now.toISOString(),
        metadata: {
          schoolName: settingsRows[0]?.schoolName || "AI Bootcamp",
          courseName:
            courseInfo?.courseName || settingsRows[0]?.courseName || "Bootcamp Program",
          timezone: settingsRows[0]?.timezone || "UTC",
          courseStatus: courseInfo?.status || "Planned",
        },
        stats: {
          totalStudents: studentsCountRows[0]?.value || 0,
          presentStudents: presentToday,
          absentStudents: absentToday,
          attendanceRateToday,
          completedHours,
          remainingHours,
          totalSessions: totalSessionsRows[0]?.value || 0,
          upcomingSessions: upcomingSessions.length,
        },
        timeline: timelineItems,
        sessions: {
          today: todaysSessionsEnriched,
          upcoming: upcomingSessions.map((item) => ({
            ...item,
            instructorName: item.instructorId
              ? instructorMap.get(item.instructorId)
              : "TBD",
            room: item.scheduleId ? scheduleMap.get(item.scheduleId)?.room || null : null,
          })),
        },
        attendance: {
          todayPresent: presentToday,
          todayAbsent: absentToday,
          todayRate: attendanceRateToday,
          weeklyRate: Math.round(weeklyAttendanceRate),
          weeklyTrend,
        },
        progress: {
          plannedHours,
          completedHours,
          remainingHours,
          sessionsCompletedToday: todaysSessionsEnriched.filter(
            (item) => new Date(item.endTime) < now,
          ).length,
          sessionsTotalToday: todaysSessionsEnriched.length,
        },
        announcements: {
          pinned: pinnedAnnouncements,
          recent: recentAnnouncements,
        },
        activity: activityRows,
      };
    } catch (error) {
      return {
        generatedAt: now.toISOString(),
        metadata: {
          schoolName: "AI Bootcamp",
          courseName: "Bootcamp Program",
          timezone: "UTC",
          courseStatus: "Planned",
        },
        stats: {
          totalStudents: 0,
          presentStudents: 0,
          absentStudents: 0,
          attendanceRateToday: 0,
          completedHours: 0,
          remainingHours: 0,
          totalSessions: 0,
          upcomingSessions: 0,
        },
        timeline: [],
        sessions: { today: [], upcoming: [] },
        attendance: {
          todayPresent: 0,
          todayAbsent: 0,
          todayRate: 0,
          weeklyRate: 0,
          weeklyTrend: [],
        },
        progress: {
          plannedHours: 0,
          completedHours: 0,
          remainingHours: 0,
          sessionsCompletedToday: 0,
          sessionsTotalToday: 0,
        },
        announcements: { pinned: [], recent: [] },
        activity: [],
        error: error?.message || "Unable to load dashboard data",
      };
    }
  }
}
