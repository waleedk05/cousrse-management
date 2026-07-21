"use server";

import { revalidatePath } from "next/cache";
import { fail, ok } from "@/db/helpers/response";
import { SettingsService } from "@/db/services/settings-service";

const settingsService = new SettingsService();

export async function saveAppSettingsAction(payload) {
  try {
    const data = await settingsService.saveAppSettings(payload);
    revalidatePath("/settings");
    revalidatePath("/dashboard");
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}
