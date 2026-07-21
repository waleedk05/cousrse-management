import { ScheduleRepository } from "@/db/repositories/schedule-repository";
import { validateSessionType } from "@/db/helpers/validation";

export class ScheduleService {
  constructor(repository = new ScheduleRepository()) {
    this.repository = repository;
  }

  findAll(params) {
    return this.repository.findAll(params);
  }

  findById(id) {
    return this.repository.findById(id);
  }

  create(payload) {
    validateSessionType(payload?.type || "Session");
    return this.repository.create(payload);
  }

  update(id, payload) {
    if (payload?.type) validateSessionType(payload.type);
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
