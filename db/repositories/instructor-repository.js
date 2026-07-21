import { instructors } from "@/db/schema/instructor";
import { BaseRepository } from "@/db/repositories/base-repository";

export class InstructorRepository extends BaseRepository {
  constructor() {
    super({
      table: instructors,
      idPrefix: "ins",
      searchableColumns: [instructors.name, instructors.email, instructors.role],
      defaultSortColumn: instructors.name,
    });
  }
}
