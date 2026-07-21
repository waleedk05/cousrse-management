import { schedules } from "@/db/schema/schedule";
import { BaseRepository } from "@/db/repositories/base-repository";

export class ScheduleRepository extends BaseRepository {
  constructor() {
    super({
      table: schedules,
      idPrefix: "sch",
      searchableColumns: [schedules.title, schedules.type, schedules.room],
      defaultSortColumn: schedules.date,
    });
  }
}
