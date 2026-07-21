import { AnnouncementRepository } from "@/db/repositories/announcement-repository";
import { validateAnnouncementPriority } from "@/db/helpers/validation";

export class AnnouncementService {
  constructor(repository = new AnnouncementRepository()) {
    this.repository = repository;
  }

  findAll(params) {
    return this.repository.findAll(params);
  }

  findById(id) {
    return this.repository.findById(id);
  }

  create(payload) {
    validateAnnouncementPriority(payload?.priority || "Medium");
    return this.repository.create(payload);
  }

  update(id, payload) {
    if (payload?.priority) validateAnnouncementPriority(payload.priority);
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
