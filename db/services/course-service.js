import { CourseRepository } from "@/db/repositories/course-repository";
import { validateCourseStatus } from "@/db/helpers/validation";

export class CourseService {
  constructor(repository = new CourseRepository()) {
    this.repository = repository;
  }

  findAll(params) {
    return this.repository.findAll(params);
  }

  findById(id) {
    return this.repository.findById(id);
  }

  create(payload) {
    validateCourseStatus(payload?.status || "Planned");
    return this.repository.create(payload);
  }

  update(id, payload) {
    if (payload?.status) validateCourseStatus(payload.status);
    return this.repository.update(id, payload);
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
