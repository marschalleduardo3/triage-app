import db from "./database";

export interface Shift {
  id: number;
  userId: number;
  startedAt: string;
  endedAt: string | null;
}

export async function startShift(userId: number): Promise<Shift> {
  const result = await db.runAsync(
    `INSERT INTO shifts (userId) VALUES (?)`,
    [userId],
  );

  const shift = await db.getFirstAsync<Shift>(
    `SELECT * FROM shifts WHERE id = ?`,
    [result.lastInsertRowId],
  );

  if (!shift) throw new Error("Erro ao iniciar plantão.");

  return shift;
}

export async function endShift(shiftId: number): Promise<void> {
  await db.runAsync(
    `UPDATE shifts SET endedAt = datetime('now') WHERE id = ?`,
    [shiftId],
  );
}

export async function getActiveShift(userId: number): Promise<Shift | null> {
  const shift = await db.getFirstAsync<Shift>(
    `SELECT * FROM shifts
     WHERE userId = ? AND endedAt IS NULL
     ORDER BY startedAt DESC
     LIMIT 1`,
    [userId],
  );

  return shift ?? null;
}

export async function listShifts(userId: number): Promise<Shift[]> {
  return db.getAllAsync<Shift>(
    `SELECT * FROM shifts
     WHERE userId = ?
     ORDER BY startedAt DESC`,
    [userId],
  );
}