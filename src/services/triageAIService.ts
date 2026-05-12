import {
  getTriageById,
  updateTriageAIResult,
} from "../database/triageRepository";

type TriageRow = {
  id: number;
  patientName: string;
  patientAge: number;
  chiefComplaint: string;
  symptomDuration?: string | null;
  painLocation?: string | null;
  painLevel: number;

  severeShortnessOfBreath?: number;
  chestPain?: number;
  faintingOrSeizure?: number;
  activeBleeding?: number;
  confusionOrDrowsiness?: number;
  persistentHighFever?: number;

  bloodPressure?: string | null;
  heartRate?: number | null;
  respiratoryRate?: number | null;
  temperature?: number | null;
  oxygenSaturation?: number | null;
};

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildMockAnalysis(triage: TriageRow) {
  const complaint = String(triage.chiefComplaint ?? "").toLowerCase();

  const hasCriticalSign =
    triage.severeShortnessOfBreath === 1 ||
    triage.faintingOrSeizure === 1 ||
    triage.activeBleeding === 1 ||
    triage.confusionOrDrowsiness === 1 ||
    Number(triage.oxygenSaturation) < 90;

  const hasChestPain =
    triage.chestPain === 1 ||
    complaint.includes("dor torácica") ||
    complaint.includes("dor no peito");

  const heartRate = Number(triage.heartRate ?? 0);
  const oxygen = Number(triage.oxygenSaturation ?? 0);
  const temperature = Number(triage.temperature ?? 0);
  const pain = Number(triage.painLevel ?? 0);

  let color = "Azul";
  let confidence = 78;
  let justification =
    "Quadro sem sinais evidentes de gravidade imediata nos dados informados. Recomenda-se avaliação conforme fluxo assistencial.";

  if (hasCriticalSign) {
    color = "Vermelho";
    confidence = 95;
    justification =
      "Foram identificados sinais de gravidade importantes, como alteração respiratória, neurológica, sangramento ativo ou saturação muito reduzida. A sugestão é classificação Vermelha, com atendimento imediato.";
  } else if (hasChestPain || heartRate >= 110 || oxygen <= 94) {
    color = "Laranja";
    confidence = 92;
    justification =
      "Dor torácica associada a sinais de alerta, como taquicardia ou saturação limítrofe, sugere risco elevado. A sugestão é classificação Laranja, com atendimento em até 10 minutos.";
  } else if (pain >= 7 || temperature >= 38.5 || heartRate >= 100) {
    color = "Amarelo";
    confidence = 86;
    justification =
      "A presença de dor intensa, febre elevada ou alteração de sinais vitais indica necessidade de avaliação prioritária. A sugestão é classificação Amarela.";
  } else if (pain >= 3) {
    color = "Verde";
    confidence = 82;
    justification =
      "O paciente apresenta sintomas sem sinais críticos imediatos, mas com necessidade de avaliação clínica. A sugestão é classificação Verde.";
  }

  return {
    aiSuggestedColor: color,
    aiConfidence: confidence,
    aiJustification: justification,
    finalColor: color,
  };
}

export async function analyzeTriageAndSave(triageId: number) {
  const triage = (await getTriageById(triageId)) as TriageRow;

  // Simula o tempo de resposta da IA.
  // Depois trocamos essa parte por chamada real ao Gemini/API.
  await delay(4000);

  const analysis = buildMockAnalysis(triage);

  await updateTriageAIResult(triageId, analysis);

  return analysis;
}
