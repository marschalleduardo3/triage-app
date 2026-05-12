import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { AppStackParamList } from "../../types/navigation";
import {
  getTriageById,
  confirmTriageClassification,
} from "../../database/triageRepository";

type Nav = StackNavigationProp<AppStackParamList, "ClassificationResult">;
type Route = RouteProp<AppStackParamList, "ClassificationResult">;

type TriageResult = {
  id: number;
  patientName: string;
  patientAge: number;
  chiefComplaint: string;
  painLevel: number;
  bloodPressure: string | null;
  heartRate: number | null;
  respiratoryRate: number | null;
  temperature: number | null;
  oxygenSaturation: number | null;
  aiSuggestedColor: string | null;
  aiConfidence: number | null;
  aiJustification: string | null;
};

const riskConfig = {
  Vermelho: {
    label: "Emergência",
    time: "Atendimento imediato",
    color: "#DC2626",
  },
  Laranja: {
    label: "Muito Urgente",
    time: "Atendimento até 10 min",
    color: "#F97316",
  },
  Amarelo: {
    label: "Urgente",
    time: "Atendimento até 60 min",
    color: "#EAB308",
  },
  Verde: {
    label: "Pouco Urgente",
    time: "Atendimento até 120 min",
    color: "#22C55E",
  },
  Azul: {
    label: "Não Urgente",
    time: "Atendimento até 240 min",
    color: "#2563EB",
  },
};

export default function ClassificationResultScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();

  const [triage, setTriage] = useState<TriageResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);

  async function loadTriage() {
    try {
      const data = (await getTriageById(route.params.triageId)) as TriageResult;
      setTriage(data);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Não foi possível carregar o resultado.";

      Alert.alert("Erro", message);
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirm() {
    if (!triage) return;

    try {
      setConfirming(true);

      await confirmTriageClassification(triage.id);

      Alert.alert(
        "Classificação confirmada",
        "A classificação foi registrada com sucesso.",
        [
          {
            text: "OK",
            onPress: () => navigation.navigate("Home"),
          },
        ],
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Não foi possível confirmar a classificação.";

      Alert.alert("Erro", message);
    } finally {
      setConfirming(false);
    }
  }

  useEffect(() => {
    loadTriage();
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1565C0" />
      </SafeAreaView>
    );
  }

  if (!triage) {
    return null;
  }

  const colorName = triage.aiSuggestedColor ?? "Azul";
  const config =
    riskConfig[colorName as keyof typeof riskConfig] ?? riskConfig.Azul;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.navigate("Home")}
            activeOpacity={0.8}
          >
            <Text style={styles.backButtonText}>‹</Text>
          </TouchableOpacity>

          <View>
            <Text style={styles.title}>Classificação sugerida</Text>
            <Text style={styles.subtitle}>Etapa 5 de 5 · Resultado da IA</Text>
          </View>
        </View>

        <View style={styles.stepper}>
          <View style={styles.stepActive} />
          <View style={styles.stepActive} />
          <View style={styles.stepActive} />
          <View style={styles.stepActive} />
          <View style={styles.stepActive} />
        </View>

        <View style={[styles.resultCard, { backgroundColor: config.color }]}>
          <Text style={styles.aiLabel}>
            SUGESTÃO DA IA · {triage.aiConfidence ?? 0}% CONFIANÇA
          </Text>

          <Text style={styles.riskTitle}>{config.label}</Text>
          <Text style={styles.riskSubtitle}>
            {colorName} · {config.time}
          </Text>
        </View>

        <View style={styles.patientCard}>
          <View style={styles.patientInitials}>
            <Text style={styles.patientInitialsText}>
              {triage.patientName
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </Text>
          </View>

          <View style={styles.patientInfo}>
            <Text style={styles.patientName}>{triage.patientName}</Text>
            <Text style={styles.patientDetails}>
              {triage.patientAge} anos · Dor {triage.painLevel}/10
            </Text>
            <Text style={styles.patientComplaint} numberOfLines={2}>
              {triage.chiefComplaint}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Justificativa</Text>
          <Text style={styles.justification}>
            {triage.aiJustification ??
              "A IA não retornou uma justificativa para esta classificação."}
          </Text>

          <View style={styles.tagsContainer}>
            <View style={styles.tag}>
              <Text style={styles.tagText}>
                PA {triage.bloodPressure ?? "--"}
              </Text>
            </View>

            <View style={styles.tag}>
              <Text style={styles.tagText}>FC {triage.heartRate ?? "--"}</Text>
            </View>

            <View style={styles.tag}>
              <Text style={styles.tagText}>
                FR {triage.respiratoryRate ?? "--"}
              </Text>
            </View>

            <View style={styles.tag}>
              <Text style={styles.tagText}>
                SpO₂ {triage.oxygenSaturation ?? "--"}%
              </Text>
            </View>

            <View style={styles.tag}>
              <Text style={styles.tagText}>
                Temp. {triage.temperature ?? "--"}°C
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.warningBox}>
          <Text style={styles.warningTitle}>Decisão do enfermeiro</Text>
          <Text style={styles.warningText}>
            A IA apenas sugere a classificação. A decisão final deve ser
            confirmada ou reclassificada pelo profissional responsável.
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.confirmButton, { backgroundColor: config.color }]}
          onPress={handleConfirm}
          disabled={confirming}
          activeOpacity={0.86}
        >
          {confirming ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.confirmButtonText}>
              Confirmar Classificação
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.reclassifyButton}
          onPress={() =>
            navigation.navigate("Reclassification", { triageId: triage.id })
          }
          activeOpacity={0.86}
        >
          <Text style={styles.reclassifyButtonText}>Reclassificar</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F4F7FB",
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#F4F7FB",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    flex: 1,
    backgroundColor: "#F4F7FB",
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 34,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 18,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  backButtonText: {
    fontSize: 34,
    color: "#1565C0",
    lineHeight: 36,
    marginTop: -2,
  },
  title: {
    fontSize: 24,
    fontWeight: "900",
    color: "#0F172A",
  },
  subtitle: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 3,
  },
  stepper: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 20,
  },
  stepActive: {
    flex: 1,
    height: 5,
    borderRadius: 999,
    backgroundColor: "#1565C0",
  },
  resultCard: {
    borderRadius: 24,
    padding: 22,
    marginBottom: 16,
  },
  aiLabel: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.4,
    marginBottom: 12,
  },
  riskTitle: {
    color: "#FFFFFF",
    fontSize: 31,
    fontWeight: "900",
  },
  riskSubtitle: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 15,
    fontWeight: "700",
    marginTop: 6,
  },
  patientCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 16,
    flexDirection: "row",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 16,
  },
  patientInitials: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: "#EAF2FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  patientInitialsText: {
    fontSize: 15,
    fontWeight: "900",
    color: "#1565C0",
  },
  patientInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: 16,
    fontWeight: "900",
    color: "#0F172A",
  },
  patientDetails: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 3,
  },
  patientComplaint: {
    fontSize: 13,
    color: "#475569",
    marginTop: 6,
    lineHeight: 18,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0F172A",
    marginBottom: 10,
  },
  justification: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 21,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 16,
  },
  tag: {
    backgroundColor: "#EAF2FF",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  tagText: {
    color: "#1565C0",
    fontSize: 12,
    fontWeight: "800",
  },
  warningBox: {
    backgroundColor: "#FFF7ED",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#FED7AA",
    marginBottom: 18,
  },
  warningTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: "#9A3412",
    marginBottom: 4,
  },
  warningText: {
    fontSize: 13,
    color: "#9A3412",
    lineHeight: 19,
  },
  confirmButton: {
    height: 58,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 6,
    marginBottom: 12,
  },
  confirmButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "900",
  },
  reclassifyButton: {
    height: 56,
    borderRadius: 19,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D8E2EF",
  },
  reclassifyButtonText: {
    color: "#1565C0",
    fontSize: 16,
    fontWeight: "900",
  },
});
