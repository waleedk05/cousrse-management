import { settings } from "@/db/schema/settings";
import { BaseRepository } from "@/db/repositories/base-repository";

export class SettingsRepository extends BaseRepository {
  constructor() {
    super({
      table: settings,
      idPrefix: "set",
      searchableColumns: [settings.schoolName, settings.courseName, settings.theme],
      defaultSortColumn: settings.updatedAt,
    });
  }
}
