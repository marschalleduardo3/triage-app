import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import type { StackScreenProps } from "@react-navigation/stack";

import type { AppStackParamList } from "../../types/navigation";
import { getTriageById } from "../../database/triageRepository";

type Props = StackScreenProps<AppStackParamList, "TriageDetails">;

type RiskColor = "Vermelho" | "Laranja" | "Amarelo" | "Verde" | "Azul";

type TriageDetailsData = {
  id: number;
  userId: number;

  patientName: string;
  patientAge: number;
  patientGender: string;

  hasChronicDisease?: number | null;
  chronicDiseaseDescription?: string | null;
  continuousMedication?: string | null;
  allergies?: string | null;

  chiefComplaint: string;
  symptomDuration?: string | null;
  painLocation?: string | null;
  painLevel: number;

  severeShortnessOfBreath?: number | null;
  chestPain?: number | null;
  faintingOrSeizure?: number | null;
  activeBleeding?: number | null;
  confusionOrDrowsiness?: number | null;
  persistentHighFever?: number | null;

  bloodPressure?: string | null;
  heartRate?: number | null;
  respiratoryRate?: number | null;
  temperature?: number | null;
  oxygenSaturation?: number | null;

  aiSuggestedColor?: string | null;
  aiConfidence?: number | null;
  aiJustification?: string | null;

  finalColor?: string | null;
  finalJustification?: string | null;
  reclassified: number;

  createdAt: string;
};

const riskConfig: Record<
  RiskColor,
  {
    label: string;
    time: string;
    color: string;
    background: string;
  }
> = {
  Vermelho: {
    label: "Emergência",
    time: "Atendimento imediato",
    color: "#DC2626",
    background: "#FEF2F2",
  },
  Laranja: {
    label: "Muito Urgente",
    time: "Atendimento até 10 min",
    color: "#F97316",
    background: "#FFF7ED",
  },
  Amarelo: {
    label: "Urgente",
    time: "Atendimento até 60 min",
    color: "#EAB308",
    background: "#FEFCE8",
  },
  Verde: {
    label: "Pouco Urgente",
    time: "Atendimento até 120 min",
    color: "#16A34A",
    background: "#F0FDF4",
  },
  Azul: {
    label: "Não Urgente",
    time: "Atendimento até 240 min",
    color: "#2563EB",
    background: "#EFF6FF",
  },
};

function isRiskColor(value?: string | null): value is RiskColor {
  return (
    value === "Vermelho" ||
    value === "Laranja" ||
    value === "Amarelo" ||
    value === "Verde" ||
    value === "Azul"
  );
}

function getRiskConfig(value?: string | null) {
  if (isRiskColor(value)) {
    return riskConfig[value];
  }

  return {
    label: "Não definida",
    time: "Sem tempo definido",
    color: "#64748B",
    background: "#F1F5F9",
  };
}

function formatValue(value?: string | number | null) {
  if (value === null || value === undefined || value === "") {
    return "Não informado";
  }

  return String(value);
}

function formatYesNo(value?: number | null) {
  return value === 1 ? "Sim" : "Não";
}

function formatDate(value: string) {
  const date = new Date(value.replace(" ", "T"));

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatTemperature(value?: number | null) {
  if (value === null || value === undefined) {
    return "Não informado";
  }

  return `${value} °C`;
}

function formatPercentage(value?: number | null) {
  if (value === null || value === undefined) {
    return "Não informado";
  }

  return `${value}%`;
}

type SectionProps = {
  title: string;
  children: React.ReactNode;
};

function Section({ title, children }: SectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

type InfoRowProps = {
  label: string;
  value: string | number;
};

function InfoRow({ label, value }: InfoRowProps) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

export default function TriageDetailsScreen({ navigation, route }: Props) {
  const { triageId } = route.params;

  const [triage, setTriage] = useState<TriageDetailsData | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadTriageDetails() {
    try {
      setLoading(true);

      const result = await getTriageById(triageId);

      if (!result) {
        setTriage(null);
        return;
      }

      setTriage(result as TriageDetailsData);
    } catch (error) {
      console.log("Erro ao carregar detalhes da triagem:", error);
      setTriage(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTriageDetails();
  }, [triageId]);

  const finalColor = triage?.finalColor ?? triage?.aiSuggestedColor;
  const finalConfig = getRiskConfig(finalColor);
  const aiConfig = getRiskConfig(triage?.aiSuggestedColor);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>‹</Text>
        </TouchableOpacity>

        <View style={styles.headerTextBox}>
          <Text style={styles.title}>Detalhes da Triagem</Text>
          <Text style={styles.subtitle}>Registro #{triageId}</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.card}>
          <ActivityIndicator size="large" color="#1565C0" />
          <Text style={styles.loadingText}>Carregando informações...</Text>
        </View>
      ) : !triage ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Triagem não encontrada</Text>
          <Text style={styles.cardText}>
            Não foi possível localizar esse registro no banco de dados.
          </Text>
        </View>
      ) : (
        <>
          <View
            style={[
              styles.summaryCard,
              { backgroundColor: finalConfig.background },
            ]}
          >
            <View style={styles.summaryHeader}>
              <View>
                <Text style={styles.summaryLabel}>Classificação final</Text>
                <Text
                  style={[styles.summaryColor, { color: finalConfig.color }]}
                >
                  {finalColor ?? "Não definida"}
                </Text>
                <Text style={styles.summaryTime}>{finalConfig.time}</Text>
              </View>

              <View
                style={[
                  styles.summaryBadge,
                  { backgroundColor: finalConfig.color },
                ]}
              >
                <Text style={styles.summaryBadgeText}>{finalConfig.label}</Text>
              </View>
            </View>

            {triage.reclassified === 1 && (
              <View style={styles.reclassifiedNotice}>
                <Text style={styles.reclassifiedNoticeText}>
                  Esta triagem foi reclassificada pelo enfermeiro.
                </Text>
              </View>
            )}
          </View>

          <Section title="Identificação do paciente">
            <InfoRow label="Nome completo" value={triage.patientName} />
            <InfoRow label="Idade" value={`${triage.patientAge} anos`} />
            <InfoRow
              label="Sexo/Gênero"
              value={formatValue(triage.patientGender)}
            />
            <InfoRow
              label="Possui doença crônica?"
              value={formatYesNo(triage.hasChronicDisease)}
            />
            <InfoRow
              label="Qual doença crônica?"
              value={formatValue(triage.chronicDiseaseDescription)}
            />
            <InfoRow
              label="Uso de medicação contínua"
              value={formatValue(triage.continuousMedication)}
            />
            <InfoRow label="Alergias" value={formatValue(triage.allergies)} />
          </Section>

          <Section title="Queixa principal">
            <InfoRow
              label="O que está sentindo hoje?"
              value={triage.chiefComplaint}
            />
            <InfoRow
              label="Há quanto tempo iniciou?"
              value={formatValue(triage.symptomDuration)}
            />
            <InfoRow
              label="Local da dor"
              value={formatValue(triage.painLocation)}
            />
            <InfoRow
              label="Intensidade da dor"
              value={`${triage.painLevel}/10`}
            />
          </Section>

          <Section title="Sinais de gravidade">
            <InfoRow
              label="Falta de ar intensa"
              value={formatYesNo(triage.severeShortnessOfBreath)}
            />
            <InfoRow
              label="Dor no peito"
              value={formatYesNo(triage.chestPain)}
            />
            <InfoRow
              label="Desmaio ou convulsão"
              value={formatYesNo(triage.faintingOrSeizure)}
            />
            <InfoRow
              label="Sangramento ativo"
              value={formatYesNo(triage.activeBleeding)}
            />
            <InfoRow
              label="Confusão, desorientação ou sonolência"
              value={formatYesNo(triage.confusionOrDrowsiness)}
            />
            <InfoRow
              label="Febre alta persistente"
              value={formatYesNo(triage.persistentHighFever)}
            />
          </Section>

          <Section title="Sinais vitais">
            <InfoRow
              label="Pressão arterial"
              value={formatValue(triage.bloodPressure)}
            />
            <InfoRow
              label="Frequência cardíaca"
              value={
                triage.heartRate ? `${triage.heartRate} bpm` : "Não informado"
              }
            />
            <InfoRow
              label="Frequência respiratória"
              value={
                triage.respiratoryRate
                  ? `${triage.respiratoryRate} irpm`
                  : "Não informado"
              }
            />
            <InfoRow
              label="Temperatura"
              value={formatTemperature(triage.temperature)}
            />
            <InfoRow
              label="Saturação de O₂"
              value={
                triage.oxygenSaturation
                  ? `${triage.oxygenSaturation}%`
                  : "Não informado"
              }
            />
          </Section>

          <Section title="Sugestão da IA">
            <View
              style={[
                styles.aiBox,
                {
                  borderColor: aiConfig.color,
                  backgroundColor: aiConfig.background,
                },
              ]}
            >
              <Text style={styles.aiLabel}>Classificação sugerida</Text>
              <Text style={[styles.aiColor, { color: aiConfig.color }]}>
                {triage.aiSuggestedColor ?? "Não definida"}
              </Text>
              <Text style={styles.aiMeta}>
                {aiConfig.label} · {aiConfig.time}
              </Text>
              <Text style={styles.aiConfidence}>
                Confiança: {formatPercentage(triage.aiConfidence)}
              </Text>
            </View>

            <InfoRow
              label="Justificativa da IA"
              value={formatValue(triage.aiJustification)}
            />
          </Section>

          {triage.reclassified === 1 && (
            <Section title="Reclassificação do enfermeiro">
              <View
                style={[
                  styles.aiBox,
                  {
                    borderColor: finalConfig.color,
                    backgroundColor: finalConfig.background,
                  },
                ]}
              >
                <Text style={styles.aiLabel}>Nova classificação</Text>
                <Text style={[styles.aiColor, { color: finalConfig.color }]}>
                  {triage.finalColor ?? "Não definida"}
                </Text>
                <Text style={styles.aiMeta}>
                  {finalConfig.label} · {finalConfig.time}
                </Text>
              </View>

              <InfoRow
                label="Justificativa da reclassificação"
                value={formatValue(triage.finalJustification)}
              />
            </Section>
          )}

          {triage.reclassified !== 1 && (
            <Section title="Confirmação">
              <InfoRow
                label="Status"
                value="Classificação mantida conforme sugestão da IA."
              />
            </Section>
          )}

          <Section title="Registro">
            <InfoRow label="Código da triagem" value={`#${triage.id}`} />
            <InfoRow label="Data e hora" value={formatDate(triage.createdAt)} />
          </Section>

          <View style={styles.actionBox}>
            <TouchableOpacity
              activeOpacity={0.86}
              style={styles.secondaryButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.secondaryButtonText}>
                Voltar ao Histórico
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.86}
              style={[
                styles.primaryButton,
                { backgroundColor: finalConfig.color },
              ]}
              onPress={() =>
                navigation.navigate("Reclassification", { triageId: triage.id })
              }
            >
              <Text style={styles.primaryButtonText}>
                Reclassificar esta triagem
              </Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 32,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 24,
  },

  headerTextBox: {
    flex: 1,
  },

  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
  },

  backButtonText: {
    fontSize: 32,
    lineHeight: 34,
    color: "#0F172A",
  },

  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0F172A",
  },

  subtitle: {
    marginTop: 2,
    fontSize: 13,
    color: "#64748B",
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 2,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 14,
  },

  cardText: {
    fontSize: 14,
    lineHeight: 20,
    color: "#475569",
  },

  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
  },

  summaryCard: {
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  summaryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },

  summaryLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748B",
    textTransform: "uppercase",
    marginBottom: 4,
  },

  summaryColor: {
    fontSize: 28,
    fontWeight: "800",
  },

  summaryTime: {
    marginTop: 2,
    fontSize: 14,
    fontWeight: "600",
    color: "#334155",
  },

  summaryBadge: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },

  summaryBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#FFFFFF",
    textTransform: "uppercase",
  },

  reclassifiedNotice: {
    marginTop: 14,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 12,
  },

  reclassifiedNoticeText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0F172A",
  },

  section: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 10,
    elevation: 1,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 4,
  },

  infoRow: {
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingTop: 12,
    marginTop: 12,
  },

  infoLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748B",
    textTransform: "uppercase",
    marginBottom: 4,
  },

  infoValue: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0F172A",
    lineHeight: 21,
  },

  aiBox: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    marginTop: 12,
  },

  aiLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748B",
    textTransform: "uppercase",
    marginBottom: 4,
  },

  aiColor: {
    fontSize: 24,
    fontWeight: "800",
  },

  aiMeta: {
    marginTop: 2,
    fontSize: 14,
    fontWeight: "700",
    color: "#334155",
  },

  aiConfidence: {
    marginTop: 10,
    fontSize: 13,
    fontWeight: "700",
    color: "#475569",
  },
  actionBox: {
    gap: 12,
    marginTop: 4,
    marginBottom: 12,
  },

  primaryButton: {
    height: 54,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 2,
  },

  primaryButtonText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#FFFFFF",
  },

  secondaryButton: {
    height: 54,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  secondaryButtonText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
  },
});
