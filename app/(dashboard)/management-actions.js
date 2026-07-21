"use server";

import { revalidatePath } from "next/cache";
import { CoreManagementService } from "@/db/services/core-management-service";
import { fail, ok } from "@/db/helpers/response";

const service = new CoreManagementService();

function revalidateModules() {
  revalidatePath("/students");
  revalidatePath("/attendance");
  revalidatePath("/sessions");
  revalidatePath("/schedule");
  revalidatePath("/announcements");
}

export async function createStudentAction(payload) {
  try {
    const data = await service.createStudent(payload);
    revalidateModules();
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}

export async function updateStudentAction(studentId, payload) {
  try {
    const data = await service.updateStudent(studentId, payload);
    revalidateModules();
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}

export async function deleteStudentsAction(studentIds) {
  try {
    const data = await service.deleteStudents(studentIds);
    revalidateModules();
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}

export async function createSessionAction(payload) {
  try {
    const data = await service.createSession(payload);
    revalidateModules();
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}

export async function updateSessionAction(sessionId, payload) {
  try {
    const data = await service.updateSession(sessionId, payload);
    revalidateModules();
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}

export async function deleteSessionAction(sessionId) {
  try {
    const data = await service.deleteSession(sessionId);
    revalidateModules();
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}

export async function upsertAttendanceAction(sessionId, entries) {
  try {
    const data = await service.upsertAttendanceForSession(sessionId, entries);
    revalidateModules();
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}

export async function resetAttendanceAction(sessionId) {
  try {
    const data = await service.resetAttendanceForSession(sessionId);
    revalidateModules();
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}

export async function createScheduleItemAction(payload) {
  try {
    const data = await service.createScheduleItem(payload);
    revalidateModules();
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}

export async function updateScheduleItemAction(scheduleId, payload) {
  try {
    const data = await service.updateScheduleItem(scheduleId, payload);
    revalidateModules();
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}

export async function deleteScheduleItemAction(scheduleId) {
  try {
    const data = await service.deleteScheduleItem(scheduleId);
    revalidateModules();
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}

export async function createAnnouncementAction(payload) {
  try {
    const data = await service.createAnnouncement(payload);
    revalidateModules();
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}

export async function updateAnnouncementAction(announcementId, payload) {
  try {
    const data = await service.updateAnnouncement(announcementId, payload);
    revalidateModules();
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}

export async function archiveAnnouncementAction(announcementId) {
  try {
    const data = await service.archiveAnnouncement(announcementId);
    revalidateModules();
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}

export async function deleteAnnouncementAction(announcementId) {
  try {
    const data = await service.deleteAnnouncement(announcementId);
    revalidateModules();
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}
