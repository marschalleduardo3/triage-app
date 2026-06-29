import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabaseSync("triage.db");

async function addColumnIfNotExists(
  table: string,
  column: string,
  definition: string,
) {
  const columns = await db.getAllAsync<{ name: string }>(
    `PRAGMA table_info(${table})`,
  );

  const exists = columns.some((item) => item.name === column);

  if (!exists) {
    await db.execAsync(
      `ALTER TABLE ${table} ADD COLUMN ${column} ${definition};`,
    );
  }
}

export async function initDatabase(): Promise<void> {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      name      TEXT    NOT NULL,
      email     TEXT    NOT NULL UNIQUE,
      coren     TEXT    NOT NULL,
      role      TEXT    NOT NULL DEFAULT 'Enfermeiro',
      password  TEXT    NOT NULL,
      avatar    TEXT,
      createdAt TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS triages (
      id                   INTEGER PRIMARY KEY AUTOINCREMENT,
      userId               INTEGER NOT NULL,
      patientName          TEXT    NOT NULL,
      patientAge           INTEGER NOT NULL,
      patientGender        TEXT    NOT NULL DEFAULT 'Não informado',
      chiefComplaint       TEXT    NOT NULL,
      painLevel            INTEGER NOT NULL,
      bloodPressure        TEXT,
      temperature          REAL,
      oxygenSaturation     INTEGER,
      heartRate            INTEGER,
      aiSuggestedColor     TEXT,
      aiConfidence         INTEGER,
      aiJustification      TEXT,
      finalColor           TEXT,
      finalJustification   TEXT,
      reclassified         INTEGER NOT NULL DEFAULT 0,
      createdAt            TEXT    NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS shifts (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  userId    INTEGER NOT NULL,
  startedAt TEXT    NOT NULL DEFAULT (datetime('now')),
  endedAt   TEXT,
  FOREIGN KEY (userId) REFERENCES users(id)
);
  `);

  await addColumnIfNotExists(
    "triages",
    "hasChronicDisease",
    "INTEGER DEFAULT 0",
  );
  await addColumnIfNotExists("triages", "chronicDiseaseDescription", "TEXT");
  await addColumnIfNotExists("triages", "continuousMedication", "TEXT");
  await addColumnIfNotExists("triages", "allergies", "TEXT");
  await addColumnIfNotExists("triages", "symptomDuration", "TEXT");
  await addColumnIfNotExists("triages", "painLocation", "TEXT");
  await addColumnIfNotExists(
    "triages",
    "severeShortnessOfBreath",
    "INTEGER DEFAULT 0",
  );
  await addColumnIfNotExists("triages", "chestPain", "INTEGER DEFAULT 0");
  await addColumnIfNotExists(
    "triages",
    "faintingOrSeizure",
    "INTEGER DEFAULT 0",
  );
  await addColumnIfNotExists("triages", "activeBleeding", "INTEGER DEFAULT 0");
  await addColumnIfNotExists(
    "triages",
    "confusionOrDrowsiness",
    "INTEGER DEFAULT 0",
  );
  await addColumnIfNotExists(
    "triages",
    "persistentHighFever",
    "INTEGER DEFAULT 0",
  );
  await addColumnIfNotExists("triages", "respiratoryRate", "INTEGER");
  await addColumnIfNotExists("triages", "aiConfidence", "INTEGER");
}

export default db;
