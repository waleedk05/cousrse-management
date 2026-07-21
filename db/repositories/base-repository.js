import { and, count, eq, like, or } from "drizzle-orm";
import { db } from "@/db/client";
import { nowIso } from "@/db/helpers/date-time";
import { createId } from "@/db/helpers/ids";
import { normalizePagination } from "@/db/helpers/pagination";
import { buildLikePattern, normalizeSearchTerm } from "@/db/helpers/search";

export class BaseRepository {
  constructor({ table, idPrefix, searchableColumns = [], defaultSortColumn = null }) {
    this.db = db;
    this.table = table;
    this.idPrefix = idPrefix;
    this.searchableColumns = searchableColumns;
    this.defaultSortColumn = defaultSortColumn;
  }

  findAll(params = {}) {
    const pagination = normalizePagination(params);
    const orderColumn = this.defaultSortColumn || this.table.createdAt;

    return this.db
      .select()
      .from(this.table)
      .orderBy(orderColumn)
      .limit(pagination.limit)
      .offset(pagination.offset);
  }

  async findById(id) {
    const records = await this.db
      .select()
      .from(this.table)
      .where(eq(this.table.id, id))
      .limit(1);

    return records[0] || null;
  }

  create(payload = {}) {
    const insertPayload = {
      ...payload,
      id: payload.id || createId(this.idPrefix),
      createdAt: payload.createdAt || nowIso(),
      updatedAt: payload.updatedAt || nowIso(),
    };

    return this.db.insert(this.table).values(insertPayload).returning();
  }

  update(id, payload = {}) {
    const updatePayload = {
      ...payload,
      updatedAt: nowIso(),
    };

    return this.db
      .update(this.table)
      .set(updatePayload)
      .where(eq(this.table.id, id))
      .returning();
  }

  delete(id) {
    return this.db.delete(this.table).where(eq(this.table.id, id)).returning();
  }

  search(term, params = {}) {
    const normalizedTerm = normalizeSearchTerm(term);
    if (!normalizedTerm || this.searchableColumns.length === 0) {
      return this.findAll(params);
    }

    const pagination = normalizePagination(params);
    const whereClause = or(
      ...this.searchableColumns.map((column) =>
        like(column, buildLikePattern(normalizedTerm)),
      ),
    );

    return this.db
      .select()
      .from(this.table)
      .where(whereClause)
      .limit(pagination.limit)
      .offset(pagination.offset);
  }

  filter(filters = {}, params = {}) {
    const pagination = normalizePagination(params);
    const conditions = Object.entries(filters)
      .filter(([, value]) => value !== undefined && value !== null && value !== "")
      .map(([key, value]) => {
        const column = this.table[key];
        return column ? eq(column, value) : null;
      })
      .filter(Boolean);

    const query = this.db
      .select()
      .from(this.table)
      .limit(pagination.limit)
      .offset(pagination.offset);

    if (conditions.length > 0) {
      return query.where(and(...conditions));
    }

    return query;
  }

  async count(filters = {}) {
    const conditions = Object.entries(filters)
      .filter(([, value]) => value !== undefined && value !== null && value !== "")
      .map(([key, value]) => {
        const column = this.table[key];
        return column ? eq(column, value) : null;
      })
      .filter(Boolean);

    const query = this.db.select({ value: count() }).from(this.table);
    const rows =
      conditions.length > 0 ? await query.where(and(...conditions)) : await query;
    return rows[0]?.value || 0;
  }
}
