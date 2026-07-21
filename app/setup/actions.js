"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { SetupService } from "@/db/services/setup-service";
import { fail, ok } from "@/db/helpers/response";

const setupService = new SetupService();

async function setSetupCookie(value) {
  const cookieStore = await cookies();
  cookieStore.set("abms_setup_complete", value, {
    path: "/",
    httpOnly: false,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
  });
}

export async function saveDraftAction(stepNumber, payload) {
  try {
    const draft = await setupService.saveDraft(stepNumber, payload);
    if (stepNumber < 10) await setSetupCookie("0");
    return ok(draft);
  } catch (error) {
    return fail(error);
  }
}

export async function saveSchoolInfoAction(payload) {
  try {
    const result = await setupService.saveSchoolInfo(payload);
    await setSetupCookie("0");
    revalidatePath("/setup");
    return ok(result);
  } catch (error) {
    return fail(error);
  }
}

export async function saveCourseInfoAction(payload) {
  try {
    const result = await setupService.saveCourseInfo(payload);
    await setSetupCookie("0");
    revalidatePath("/setup");
    return ok(result);
  } catch (error) {
    return fail(error);
  }
}

export async function saveWorkingScheduleAction(payload) {
  try {
    const result = await setupService.saveWorkingSchedule(payload);
    await setSetupCookie("0");
    revalidatePath("/setup");
    return ok(result);
  } catch (error) {
    return fail(error);
  }
}

export async function saveBreakSettingsAction(payload) {
  try {
    const result = await setupService.saveBreakSettings(payload);
    await setSetupCookie("0");
    revalidatePath("/setup");
    return ok(result);
  } catch (error) {
    return fail(error);
  }
}

export async function saveInstructorsAction(payload) {
  try {
    const result = await setupService.saveInstructors(payload);
    await setSetupCookie("0");
    revalidatePath("/setup");
    return ok(result);
  } catch (error) {
    return fail(error);
  }
}

export async function importStudentsAction(csvText) {
  try {
    const result = await setupService.importStudents(csvText);
    await setSetupCookie("0");
    revalidatePath("/setup");
    return ok(result);
  } catch (error) {
    return fail(error);
  }
}

export async function saveInitialScheduleAction(events) {
  try {
    const result = await setupService.saveInitialSchedule(events);
    await setSetupCookie("0");
    revalidatePath("/setup");
    return ok(result);
  } catch (error) {
    return fail(error);
  }
}

export async function generateWeekScheduleAction(payload) {
  try {
    const result = await setupService.generateWeekSchedule(payload);
    await setSetupCookie("0");
    revalidatePath("/setup");
    return ok(result);
  } catch (error) {
    return fail(error);
  }
}

export async function getReviewDataAction() {
  try {
    const result = await setupService.getReviewData();
    return ok(result);
  } catch (error) {
    return fail(error);
  }
}

export async function completeSetupAction() {
  try {
    const result = await setupService.completeSetup();
    await setSetupCookie("1");
    revalidatePath("/");
    revalidatePath("/dashboard");
    return ok(result);
  } catch (error) {
    return fail(error);
  }
}
