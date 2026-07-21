import { StudentsRepository } from "@/db/repositories/students-repository";
import { assertRequired } from "@/db/helpers/validation";

export class StudentsService {
  constructor(repository = new StudentsRepository()) {
    this.repository = repository;
  }

  findAll(params) {
    return this.repository.findAll(params);
  }

  findById(id) {
    return this.repository.findById(id);
  }

  create(payload) {
    assertRequired(payload?.rollNumber, "rollNumber");
    assertRequired(payload?.fullName, "fullName");
    return this.repository.create(payload);
  }

  update(id, payload) {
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
