import { AttendanceRepository } from "@/db/repositories/attendance-repository";
import { validateAttendanceStatus } from "@/db/helpers/validation";

export class AttendanceService {
  constructor(repository = new AttendanceRepository()) {
    this.repository = repository;
  }

  findAll(params) {
    return this.repository.findAll(params);
  }

  findById(id) {
    return this.repository.findById(id);
  }

  create(payload) {
    validateAttendanceStatus(payload?.status || "Present");
    return this.repository.create(payload);
  }

  update(id, payload) {
    if (payload?.status) {
      validateAttendanceStatus(payload.status);
    }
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
