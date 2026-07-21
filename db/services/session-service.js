import { SessionRepository } from "@/db/repositories/session-repository";
import { validateSessionStatus } from "@/db/helpers/validation";

export class SessionService {
  constructor(repository = new SessionRepository()) {
    this.repository = repository;
  }

  findAll(params) {
    return this.repository.findAll(params);
  }

  findById(id) {
    return this.repository.findById(id);
  }

  create(payload) {
    validateSessionStatus(payload?.status || "Planned");
    return this.repository.create(payload);
  }

  update(id, payload) {
    if (payload?.status) validateSessionStatus(payload.status);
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
