import { DatabaseError } from "@/db/helpers/errors";

export async function withTransaction(db, callback) {
  try {
    return await db.transaction(async (tx) => callback(tx));
  } catch (error) {
    throw new DatabaseError("Transaction failed", { cause: error.message });
  }
}
