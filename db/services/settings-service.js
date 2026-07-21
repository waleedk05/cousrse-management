import { SettingsRepository } from "@/db/repositories/settings-repository";
import { nowIso } from "@/db/helpers/date-time";
import { validateTheme, validateWorkingDays } from "@/db/helpers/validation";

const DEFAULT_SETTINGS_ID = "app_settings";
const DEFAULT_DATE_FORMAT = "yyyy-MM-dd";
const DEFAULT_PRIMARY_COLOR = "#0f4c81";
const DEFAULT_ACCENT_COLOR = "#f59e0b";
const DEFAULT_SURFACE_COLOR = "#f5f7fa";

function parseJson(value, fallback) {
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export class SettingsService {
  constructor(repository = new SettingsRepository()) {
    this.repository = repository;
  }

  async ensureSettingsRow() {
    const existing = await this.repository.findById(DEFAULT_SETTINGS_ID);
    if (existing) return existing;

    const created = await this.repository.create({
      id: DEFAULT_SETTINGS_ID,
      schoolName: "",
      schoolAddress: "",
      logo: "",
      courseName: "",
      workingDays: JSON.stringify([]),
      theme: "light",
      primaryColor: DEFAULT_PRIMARY_COLOR,
      defaultSessionLength: 60,
      defaultBreakLength: 15,
      lunchDuration: 45,
      prayerBreakLength: 20,
      timezone: "UTC",
      setupDraft: JSON.stringify({}),
      setupCompleted: false,
      setupCurrentStep: 1,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    });

    return created[0];
  }

  async getAppSettings() {
    const row = await this.ensureSettingsRow();
    const draft = parseJson(row.setupDraft, {});
    const schoolInfo = draft.schoolInfo || {};
    const system = draft.system || {};
    const appearance = draft.appearance || {};

    return {
      schoolProfile: {
        name: row.schoolName || "",
        logo: row.logo || "",
        schoolPhone: schoolInfo.schoolPhone || "",
        schoolEmail: schoolInfo.schoolEmail || "",
      },
      courseDefaults: {
        defaultSessionLength: Number(row.defaultSessionLength || 60),
        workingDays: parseJson(row.workingDays, []),
        defaultBreakLength: Number(row.defaultBreakLength || 15),
        lunchDuration: Number(row.lunchDuration || 45),
      },
      appearance: {
        theme: row.theme || "light",
        primaryColor:
          row.primaryColor || appearance.primaryColor || DEFAULT_PRIMARY_COLOR,
        accentColor: appearance.accentColor || DEFAULT_ACCENT_COLOR,
        surfaceColor: appearance.surfaceColor || DEFAULT_SURFACE_COLOR,
      },
      system: {
        timezone: row.timezone || "UTC",
        dateFormat: system.dateFormat || DEFAULT_DATE_FORMAT,
      },
      updatedAt: row.updatedAt,
    };
  }

  async saveAppSettings(payload) {
    const row = await this.ensureSettingsRow();
    const draft = parseJson(row.setupDraft, {});

    const schoolProfile = payload?.schoolProfile || {};
    const courseDefaults = payload?.courseDefaults || {};
    const system = payload?.system || {};
    const appearance = payload?.appearance || {};

    const nextDraft = {
      ...draft,
      schoolInfo: {
        ...(draft.schoolInfo || {}),
        schoolPhone: schoolProfile.schoolPhone || "",
        schoolEmail: schoolProfile.schoolEmail || "",
      },
      system: {
        ...(draft.system || {}),
        dateFormat: system.dateFormat || DEFAULT_DATE_FORMAT,
      },
      appearance: {
        ...(draft.appearance || {}),
        theme: appearance.theme || row.theme || "light",
        primaryColor:
          appearance.primaryColor || row.primaryColor || DEFAULT_PRIMARY_COLOR,
        accentColor: appearance.accentColor || DEFAULT_ACCENT_COLOR,
        surfaceColor: appearance.surfaceColor || DEFAULT_SURFACE_COLOR,
      },
      _meta: {
        ...(draft._meta || {}),
        updatedAt: nowIso(),
      },
    };

    await this.update(row.id, {
      schoolName: schoolProfile.name || "",
      logo: schoolProfile.logo || "",
      defaultSessionLength: Number(courseDefaults.defaultSessionLength || 60),
      workingDays: Array.isArray(courseDefaults.workingDays)
        ? courseDefaults.workingDays
        : [],
      defaultBreakLength: Number(courseDefaults.defaultBreakLength || 15),
      lunchDuration: Number(courseDefaults.lunchDuration || 45),
      theme: appearance.theme || row.theme || "light",
      primaryColor: appearance.primaryColor || row.primaryColor || DEFAULT_PRIMARY_COLOR,
      timezone: system.timezone || "UTC",
      setupDraft: JSON.stringify(nextDraft),
    });

    return this.getAppSettings();
  }

  findAll(params) {
    return this.repository.findAll(params);
  }

  findById(id) {
    return this.repository.findById(id);
  }

  create(payload) {
    if (payload?.theme) validateTheme(payload.theme);
    if (payload?.workingDays) validateWorkingDays(payload.workingDays);

    const normalizedPayload = {
      ...payload,
      workingDays: Array.isArray(payload?.workingDays)
        ? JSON.stringify(payload.workingDays)
        : payload?.workingDays,
    };

    return this.repository.create(normalizedPayload);
  }

  update(id, payload) {
    if (payload?.theme) validateTheme(payload.theme);
    if (payload?.workingDays) validateWorkingDays(payload.workingDays);

    const normalizedPayload = {
      ...payload,
      workingDays: Array.isArray(payload?.workingDays)
        ? JSON.stringify(payload.workingDays)
        : payload?.workingDays,
    };

    return this.repository.update(id, normalizedPayload);
  }

  delete(id) {
    return this.repository.delete(id);
  }

  search(term, params) {
    return this.repository.search(term, params);
  }

  count(filters) {
    return this.repository.count(filters);
  }

  filter(filters, params) {
    return this.repository.filter(filters, params);
  }
}
