import { course } from "@/db/schema/course";
import { BaseRepository } from "@/db/repositories/base-repository";

export class CourseRepository extends BaseRepository {
  constructor() {
    super({
      table: course,
      idPrefix: "cou",
      searchableColumns: [course.courseName, course.description, course.status],
      defaultSortColumn: course.startDate,
    });
  }
}
