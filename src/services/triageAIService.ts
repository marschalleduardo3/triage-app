import Constants from "expo-constants";
import {
  getTriageById,
  updateTriageAIResult,
  AIClassificationResult,
} from "../database/triageRepository";

type TriageRow = {
  id: number;
  patientName: string;
  patientAge: number;
  chiefComplaint: string;
  symptomDuration?: string | null;
  painLocation?: string | null;
  painLevel: number;
  hasChronicDisease?: number;
  chronicDiseaseDescription?: string | null;
  continuousMedication?: string | null;
  allergies?: string | null;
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

const { GEMINI_API_KEY, GEMINI_API_URL, GEMINI_API_VERSION, GEMINI_API_MODEL } =
  (Constants.expoConfig?.extra ?? {}) as Record<string, string | undefined>;

function flag(value?: number | null): string {
  return value === 1 ? "Sim" : "Não";
}

function valueOrNA(value?: string | number | null, suffix = ""): string {
  return value != null && value !== "" ? `${value}${suffix}` : "Não informado";
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildPrompt(triage: TriageRow): string {
  return `
Você é um sistema de apoio à triagem hospitalar baseado no Protocolo de Manchester.
Sua função é analisar os dados clínicos do paciente e sugerir uma classificação de risco.

## Dados do paciente

- Nome: ${triage.patientName}
- Idade: ${triage.patientAge} anos
- Queixa principal: ${triage.chiefComplaint}
- Duração dos sintomas: ${valueOrNA(triage.symptomDuration)}
- Localização da dor: ${valueOrNA(triage.painLocation)}
- Nível de dor (0–10): ${triage.painLevel}

## Histórico clínico

- Doença crônica: ${flag(triage.hasChronicDisease)}${triage.hasChronicDisease === 1 ? ` — ${valueOrNA(triage.chronicDiseaseDescription)}` : ""}
- Medicação contínua: ${valueOrNA(triage.continuousMedication)}
- Alergias: ${valueOrNA(triage.allergies)}

## Sinais de gravidade

- Falta de ar grave: ${flag(triage.severeShortnessOfBreath)}
- Dor torácica: ${flag(triage.chestPain)}
- Desmaio ou convulsão: ${flag(triage.faintingOrSeizure)}
- Sangramento ativo: ${flag(triage.activeBleeding)}
- Confusão ou sonolência: ${flag(triage.confusionOrDrowsiness)}
- Febre alta persistente: ${flag(triage.persistentHighFever)}

## Sinais vitais

- Pressão arterial: ${valueOrNA(triage.bloodPressure)}
- Frequência cardíaca: ${valueOrNA(triage.heartRate, " bpm")}
- Frequência respiratória: ${valueOrNA(triage.respiratoryRate, " irpm")}
- Temperatura: ${valueOrNA(triage.temperature, " °C")}
- Saturação de oxigênio: ${valueOrNA(triage.oxygenSaturation, "%")}

## Tarefa

Com base nos dados acima e no Protocolo de Manchester, retorne EXCLUSIVAMENTE um JSON válido,
sem markdown, sem texto adicional, no seguinte formato:

{
  "aiSuggestedColor": "<Vermelho | Laranja | Amarelo | Verde | Azul>",
  "aiConfidence": <número inteiro de 0 a 100>,
  "aiJustification": "<justificativa clínica em português, 2 a 4 frases>",
  "finalColor": "<mesmo valor de aiSuggestedColor>"
}

Critérios do Protocolo de Manchester:
- Vermelho  → risco imediato de vida, atendimento imediato
- Laranja   → risco elevado, atendimento em até 10 minutos
- Amarelo   → urgente, atendimento em até 60 minutos
- Verde     → pouco urgente, atendimento em até 120 minutos
- Azul      → não urgente, atendimento em até 240 minutos
`.trim();
}

async function callGeminiAPI(prompt: string): Promise<AIClassificationResult> {
  console.log("[Gemini] Variáveis carregadas:", {
    GEMINI_API_KEY: GEMINI_API_KEY
      ? `${GEMINI_API_KEY.slice(0, 8)}...`
      : "❌ VAZIA",
    GEMINI_API_URL: GEMINI_API_URL ?? "❌ VAZIA",
    GEMINI_API_VERSION: GEMINI_API_VERSION ?? "❌ VAZIA",
    GEMINI_API_MODEL: GEMINI_API_MODEL ?? "❌ VAZIA",
  });

  if (
    !GEMINI_API_KEY ||
    !GEMINI_API_URL ||
    !GEMINI_API_VERSION ||
    !GEMINI_API_MODEL
  ) {
    throw new Error(
      "Configuração do Gemini incompleta. Verifique as variáveis de ambiente no .env.",
    );
  }

  const url = `${GEMINI_API_URL}/${GEMINI_API_VERSION}/models/${GEMINI_API_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

  console.log("[Gemini] URL montada:", url);

  const body = {
    contents: [
      {
        parts: [{ text: prompt }],
      },
    ],
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 2048,
      responseMimeType: "application/json",
    },
  };

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  console.log("[Gemini] Status da resposta:", response.status);

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Erro na API do Gemini (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  console.log("[Gemini] Resposta bruta:", JSON.stringify(data?.candidates?.[0]?.content?.parts?.[0]?.text));


  const rawText: string =
    data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

  if (!rawText) {
    throw new Error("A API do Gemini retornou uma resposta vazia.");
  }

  const cleanText = rawText
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
    .trim();

  let parsed: AIClassificationResult;

  try {
    parsed = JSON.parse(cleanText);
  } catch {
    throw new Error(
      `Não foi possível interpretar a resposta da IA. Conteúdo recebido: ${cleanText}`,
    );
  }

  const validColors = ["Vermelho", "Laranja", "Amarelo", "Verde", "Azul"];

  if (!validColors.includes(parsed.aiSuggestedColor)) {
    throw new Error(
      `Cor sugerida inválida recebida da IA: "${parsed.aiSuggestedColor}"`,
    );
  }

  if (typeof parsed.aiConfidence !== "number") {
    parsed.aiConfidence = 80;
  }

  if (!parsed.aiJustification) {
    parsed.aiJustification =
      "Classificação gerada pela IA sem justificativa detalhada.";
  }

  parsed.finalColor = parsed.aiSuggestedColor;

  return parsed;
}

function buildFallbackAnalysis(triage: TriageRow): AIClassificationResult {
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
    "Quadro sem sinais evidentes de gravidade imediata. Avaliação conforme fluxo assistencial. (Classificação local — sem conexão com IA)";

  if (hasCriticalSign) {
    color = "Vermelho";
    confidence = 95;
    justification =
      "Sinais de gravidade críticos identificados (alteração respiratória, neurológica, sangramento ativo ou saturação muito reduzida). Classificação Vermelha — atendimento imediato. (Classificação local — sem conexão com IA)";
  } else if (hasChestPain || heartRate >= 110 || oxygen <= 94) {
    color = "Laranja";
    confidence = 92;
    justification =
      "Dor torácica associada a taquicardia ou saturação limítrofe indica risco elevado. Classificação Laranja — atendimento em até 10 minutos. (Classificação local — sem conexão com IA)";
  } else if (pain >= 7 || temperature >= 38.5 || heartRate >= 100) {
    color = "Amarelo";
    confidence = 86;
    justification =
      "Dor intensa, febre elevada ou alteração de sinais vitais requer avaliação prioritária. Classificação Amarela. (Classificação local — sem conexão com IA)";
  } else if (pain >= 3) {
    color = "Verde";
    confidence = 82;
    justification =
      "Sintomas presentes sem sinais críticos imediatos. Classificação Verde. (Classificação local — sem conexão com IA)";
  }

  return {
    aiSuggestedColor: color,
    aiConfidence: confidence,
    aiJustification: justification,
    finalColor: color,
  };
}

export async function analyzeTriageAndSave(
  triageId: number,
): Promise<AIClassificationResult> {
  const triage = (await getTriageById(triageId)) as TriageRow;

  let analysis: AIClassificationResult;

  try {
    const prompt = buildPrompt(triage);
    analysis = await callGeminiAPI(prompt);
  } catch (error) {
    console.error("[Gemini] Erro capturado:", JSON.stringify(error));
    console.warn(
      "[TriageAI] Falha na API do Gemini. Usando classificação local como fallback.",
      error,
    );

    await delay(3000);
    analysis = buildFallbackAnalysis(triage);
  }

  await updateTriageAIResult(triageId, analysis);
  return analysis;
}
