"use server";

import { revalidatePath } from "next/cache";
import { fail, ok } from "@/db/helpers/response";
import { ImportExportService } from "@/db/services/import-export-service";
import { ReportService } from "@/db/services/report-service";

const importExportService = new ImportExportService();
const reportService = new ReportService();

function revalidateReportsAndModules() {
  revalidatePath("/reports");
  revalidatePath("/students");
  revalidatePath("/attendance");
  revalidatePath("/sessions");
  revalidatePath("/schedule");
  revalidatePath("/dashboard");
}

export async function getReportsDashboardAction(filters = {}) {
  try {
    const data = await reportService.getReportDashboard(filters);
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}

export async function previewCsvImportAction(type, csvText) {
  try {
    const data = await importExportService.previewCsvImport(type, csvText);
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}

export async function importCsvAction(type, csvText) {
  try {
    const data = await importExportService.importCsv(type, csvText);
    revalidateReportsAndModules();
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}

export async function exportCsvAction(type, options = {}) {
  try {
    const data = await importExportService.exportCsv(type, options);
    revalidatePath("/reports");
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}

export async function getCsvTemplateAction(type) {
  try {
    const data = await importExportService.getCsvTemplate(type);
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}

export async function getImportExportHistoryAction(limit = 20) {
  try {
    const data = await importExportService.getHistory(limit);
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}
