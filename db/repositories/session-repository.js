import { sessions } from "@/db/schema/session";
import { BaseRepository } from "@/db/repositories/base-repository";

export class SessionRepository extends BaseRepository {
  constructor() {
    super({
      table: sessions,
      idPrefix: "ses",
      searchableColumns: [sessions.title, sessions.description, sessions.status],
      defaultSortColumn: sessions.startTime,
    });
  }
}
