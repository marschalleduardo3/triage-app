import db from "./database";

export interface CreateTriageDTO {
  userId: number;

  patientName: string;
  patientAge: number;

  hasChronicDisease?: boolean;
  chronicDiseaseDescription?: string;
  continuousMedication?: string;
  allergies?: string;

  chiefComplaint: string;
  symptomDuration?: string;
  painLocation?: string;
  painLevel: number;

  severeShortnessOfBreath?: boolean;
  chestPain?: boolean;
  faintingOrSeizure?: boolean;
  activeBleeding?: boolean;
  confusionOrDrowsiness?: boolean;
  persistentHighFever?: boolean;

  bloodPressure?: string;
  heartRate?: number | null;
  respiratoryRate?: number | null;
  temperature?: number | null;
  oxygenSaturation?: number | null;
}

function booleanToInteger(value?: boolean) {
  return value ? 1 : 0;
}

export async function createTriage(data: CreateTriageDTO): Promise<number> {
  const result = await db.runAsync(
    `
    INSERT INTO triages (
      userId,
      patientName,
      patientAge,
      patientGender,

      hasChronicDisease,
      chronicDiseaseDescription,
      continuousMedication,
      allergies,

      chiefComplaint,
      symptomDuration,
      painLocation,
      painLevel,

      severeShortnessOfBreath,
      chestPain,
      faintingOrSeizure,
      activeBleeding,
      confusionOrDrowsiness,
      persistentHighFever,

      bloodPressure,
      heartRate,
      respiratoryRate,
      temperature,
      oxygenSaturation
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      data.userId,
      data.patientName.trim(),
      data.patientAge,
      "Não informado",

      booleanToInteger(data.hasChronicDisease),
      data.chronicDiseaseDescription?.trim() || null,
      data.continuousMedication?.trim() || null,
      data.allergies?.trim() || null,

      data.chiefComplaint.trim(),
      data.symptomDuration?.trim() || null,
      data.painLocation?.trim() || null,
      data.painLevel,

      booleanToInteger(data.severeShortnessOfBreath),
      booleanToInteger(data.chestPain),
      booleanToInteger(data.faintingOrSeizure),
      booleanToInteger(data.activeBleeding),
      booleanToInteger(data.confusionOrDrowsiness),
      booleanToInteger(data.persistentHighFever),

      data.bloodPressure?.trim() || null,
      data.heartRate ?? null,
      data.respiratoryRate ?? null,
      data.temperature ?? null,
      data.oxygenSaturation ?? null,
    ],
  );

  return result.lastInsertRowId;
}

export async function getTriageById(id: number) {
  const triage = await db.getFirstAsync(
    `
    SELECT *
    FROM triages
    WHERE id = ?
    `,
    [id],
  );

  if (!triage) {
    throw new Error("Triagem não encontrada.");
  }

  return triage;
}

export async function getAllTriages() {
  const triages = await db.getAllAsync(`
    SELECT *
    FROM triages
    ORDER BY createdAt DESC
  `);

  return triages;
}

export interface AIClassificationResult {
  aiSuggestedColor: string;
  aiConfidence: number;
  aiJustification: string;
  finalColor: string;
}

export async function updateTriageAIResult(
  id: number,
  data: AIClassificationResult,
): Promise<void> {
  await db.runAsync(
    `
    UPDATE triages
    SET
      aiSuggestedColor = ?,
      aiConfidence = ?,
      aiJustification = ?,
      finalColor = ?,
      finalJustification = NULL,
      reclassified = 0
    WHERE id = ?
    `,
    [
      data.aiSuggestedColor,
      data.aiConfidence,
      data.aiJustification,
      data.finalColor,
      id,
    ],
  );
}

export async function confirmTriageClassification(id: number): Promise<void> {
  const triage = (await getTriageById(id)) as {
    aiSuggestedColor?: string | null;
  };

  if (!triage.aiSuggestedColor) {
    throw new Error("Não há classificação sugerida para confirmar.");
  }

  await db.runAsync(
    `
    UPDATE triages
    SET
      finalColor = ?,
      finalJustification = ?,
      reclassified = 0
    WHERE id = ?
    `,
    [
      triage.aiSuggestedColor,
      "Classificação sugerida pela IA confirmada pelo enfermeiro.",
      id,
    ],
  );
}

export async function reclassifyTriage(
  id: number,
  finalColor: string,
  finalJustification: string,
): Promise<void> {
  if (!finalJustification.trim()) {
    throw new Error("A justificativa da reclassificação é obrigatória.");
  }

  await db.runAsync(
    `
    UPDATE triages
    SET
      finalColor = ?,
      finalJustification = ?,
      reclassified = 1
    WHERE id = ?
    `,
    [finalColor, finalJustification.trim(), id],
  );
}

export interface TriageHistoryItem {
  id: number;
  patientName: string;
  patientAge: number;
  chiefComplaint: string;
  finalColor: string | null;
  aiSuggestedColor: string | null;
  reclassified: number;
  createdAt: string;
}

export interface WaitingPatientItem {
  id: number;
  patientName: string;
  chiefComplaint: string;
  finalColor: string | null;
  aiSuggestedColor: string | null;
  createdAt: string;
}

export async function listTriagesHistory(): Promise<TriageHistoryItem[]> {
  const triages = await db.getAllAsync<TriageHistoryItem>(
    `
    SELECT
      id,
      patientName,
      patientAge,
      chiefComplaint,
      finalColor,
      aiSuggestedColor,
      reclassified,
      createdAt
    FROM triages
    ORDER BY datetime(createdAt) DESC
    `,
  );

  return triages;
}

export interface WaitingPatientItem {
  id: number;
  patientName: string;
  chiefComplaint: string;
  finalColor: string | null;
  aiSuggestedColor: string | null;
  createdAt: string;
}

export async function listWaitingPatients(
  limit = 3,
): Promise<WaitingPatientItem[]> {
  const patients = await db.getAllAsync<WaitingPatientItem>(
    `
    SELECT
      id,
      patientName,
      chiefComplaint,
      finalColor,
      aiSuggestedColor,
      createdAt
    FROM triages
    WHERE COALESCE(finalColor, aiSuggestedColor) IS NOT NULL
    ORDER BY
      CASE COALESCE(finalColor, aiSuggestedColor)
        WHEN 'Vermelho' THEN 1
        WHEN 'Laranja' THEN 2
        WHEN 'Amarelo' THEN 3
        WHEN 'Verde' THEN 4
        WHEN 'Azul' THEN 5
        ELSE 6
      END ASC,
      datetime(createdAt) ASC
    LIMIT ?
    `,
    [limit],
  );

  return patients;
}

export async function countTriagesToday(userId: number): Promise<number> {
  const result = await db.getFirstAsync<{ total: number }>(
    `SELECT COUNT(*) as total
     FROM triages
     WHERE userId = ?
     AND date(createdAt) = date('now')`,
    [userId],
  );

  return result?.total ?? 0;
}

export async function countWaitingPatients(userId: number): Promise<number> {
  const result = await db.getFirstAsync<{ total: number }>(
    `SELECT COUNT(*) as total
     FROM triages
     WHERE userId = ?
     AND COALESCE(finalColor, aiSuggestedColor) IS NOT NULL`,
    [userId],
  );

  return result?.total ?? 0;
}
