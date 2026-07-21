import { activityLog } from "@/db/schema/activity";
import { BaseRepository } from "@/db/repositories/base-repository";

export class ActivityRepository extends BaseRepository {
  constructor() {
    super({
      table: activityLog,
      idPrefix: "act",
      searchableColumns: [
        activityLog.action,
        activityLog.entity,
        activityLog.description,
      ],
      defaultSortColumn: activityLog.timestamp,
    });
  }
}
