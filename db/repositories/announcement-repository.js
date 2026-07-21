import { announcements } from "@/db/schema/announcement";
import { BaseRepository } from "@/db/repositories/base-repository";

export class AnnouncementRepository extends BaseRepository {
  constructor() {
    super({
      table: announcements,
      idPrefix: "ann",
      searchableColumns: [
        announcements.title,
        announcements.content,
        announcements.priority,
      ],
      defaultSortColumn: announcements.publishedAt,
    });
  }
}
