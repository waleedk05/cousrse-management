import { students } from "@/db/schema/student";
import { BaseRepository } from "@/db/repositories/base-repository";

export class StudentsRepository extends BaseRepository {
  constructor() {
    super({
      table: students,
      idPrefix: "stu",
      searchableColumns: [students.rollNumber, students.fullName, students.email],
      defaultSortColumn: students.fullName,
    });
  }
}
