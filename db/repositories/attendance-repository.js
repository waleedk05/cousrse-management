import { attendance } from "@/db/schema/attendance";
import { BaseRepository } from "@/db/repositories/base-repository";

export class AttendanceRepository extends BaseRepository {
  constructor() {
    super({
      table: attendance,
      idPrefix: "att",
      searchableColumns: [attendance.status, attendance.remarks],
      defaultSortColumn: attendance.markedAt,
    });
  }
}
