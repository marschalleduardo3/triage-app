import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { AppStackParamList } from "../../types/navigation";
import {
  getTriageById,
  reclassifyTriage,
} from "../../database/triageRepository";

type Nav = StackNavigationProp<AppStackParamList, "Reclassification">;
type Route = RouteProp<AppStackParamList, "Reclassification">;

type TriageData = {
  id: number;
  patientName: string;
  patientAge: number;
  chiefComplaint: string;
  aiSuggestedColor: string | null;
  aiConfidence: number | null;
};

const riskOptions = [
  {
    color: "Vermelho",
    label: "Emergência",
    time: "Atendimento imediato",
    bg: "#DC2626",
  },
  {
    color: "Laranja",
    label: "Muito Urgente",
    time: "Atendimento até 10 min",
    bg: "#F97316",
  },
  {
    color: "Amarelo",
    label: "Urgente",
    time: "Atendimento até 60 min",
    bg: "#EAB308",
  },
  {
    color: "Verde",
    label: "Pouco Urgente",
    time: "Atendimento até 120 min",
    bg: "#22C55E",
  },
  {
    color: "Azul",
    label: "Não Urgente",
    time: "Atendimento até 240 min",
    bg: "#2563EB",
  },
];

export default function ReclassificationScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();

  const [triage, setTriage] = useState<TriageData | null>(null);
  const [selectedColor, setSelectedColor] = useState<string>("Vermelho");
  const [justification, setJustification] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadTriage() {
    try {
      const data = (await getTriageById(route.params.triageId)) as TriageData;

      setTriage(data);

      if (data.aiSuggestedColor) {
        setSelectedColor(data.aiSuggestedColor);
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Não foi possível carregar a triagem.";

      Alert.alert("Erro", message);
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!triage) return;

    if (!justification.trim()) {
      Alert.alert(
        "Atenção",
        "Informe a justificativa da reclassificação para auditoria.",
      );
      return;
    }

    try {
      setSaving(true);

      await reclassifyTriage(triage.id, selectedColor, justification);

      Alert.alert(
        "Reclassificação salva",
        "A decisão do enfermeiro foi registrada com sucesso.",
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
          : "Não foi possível salvar a reclassificação.";

      Alert.alert("Erro", message);
    } finally {
      setSaving(false);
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

  const selectedOption =
    riskOptions.find((option) => option.color === selectedColor) ??
    riskOptions[0];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
          >
            <Text style={styles.backButtonText}>‹</Text>
          </TouchableOpacity>

          <View>
            <Text style={styles.title}>Reclassificar</Text>
            <Text style={styles.subtitle}>
              Sua avaliação prevalece sobre a IA
            </Text>
          </View>
        </View>

        <View style={styles.aiBanner}>
          <Text style={styles.aiBannerLabel}>IA sugeriu</Text>
          <Text style={styles.aiBannerText}>
            {triage.aiSuggestedColor ?? "Não informado"} ·{" "}
            {triage.aiConfidence ?? 0}% confiança
          </Text>
        </View>

        <View style={styles.patientCard}>
          <Text style={styles.patientName}>{triage.patientName}</Text>
          <Text style={styles.patientDetails}>
            {triage.patientAge} anos · {triage.chiefComplaint}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Selecione a classificação</Text>

          <View style={styles.optionsList}>
            {riskOptions.map((option, index) => {
              const selected = selectedColor === option.color;

              return (
                <TouchableOpacity
                  key={option.color}
                  style={[
                    styles.riskOption,
                    selected && {
                      borderColor: option.bg,
                      backgroundColor: "#FFF",
                    },
                  ]}
                  onPress={() => setSelectedColor(option.color)}
                  activeOpacity={0.85}
                >
                  <View
                    style={[
                      styles.radioCircle,
                      selected && { borderColor: option.bg },
                    ]}
                  >
                    {selected && (
                      <View
                        style={[
                          styles.radioCircleInner,
                          { backgroundColor: option.bg },
                        ]}
                      />
                    )}
                  </View>

                  <View
                    style={[styles.riskNumber, { backgroundColor: option.bg }]}
                  >
                    <Text style={styles.riskNumberText}>{index + 1}</Text>
                  </View>

                  <View style={styles.riskInfo}>
                    <Text style={styles.riskLabel}>{option.label}</Text>
                    <Text style={styles.riskTime}>{option.time}</Text>
                  </View>

                  <Text style={[styles.riskColorText, { color: option.bg }]}>
                    {option.color}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Justificativa da reclassificação</Text>

          <TextInput
            style={styles.textArea}
            placeholder="Descreva o motivo da alteração. Ex: sinais clínicos observados, avaliação profissional, piora do quadro..."
            placeholderTextColor="#9CA3AF"
            value={justification}
            onChangeText={setJustification}
            multiline
            textAlignVertical="top"
          />

          <Text style={styles.helperText}>
            Este campo é obrigatório para rastreabilidade e auditoria.
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.saveButton,
            { backgroundColor: selectedOption.bg },
            saving && styles.saveButtonDisabled,
          ]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.86}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.saveButtonText}>
              Salvar como {selectedOption.label}
            </Text>
          )}
        </TouchableOpacity>

        <Text style={styles.footerText}>
          A classificação final registrada será a decisão do enfermeiro.
        </Text>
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
    fontSize: 26,
    fontWeight: "900",
    color: "#0F172A",
  },
  subtitle: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 3,
  },
  aiBanner: {
    backgroundColor: "#EAF2FF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#CFE1FF",
    marginBottom: 14,
  },
  aiBannerLabel: {
    fontSize: 12,
    fontWeight: "900",
    color: "#315F91",
    letterSpacing: 0.4,
    marginBottom: 4,
    textTransform: "uppercase",
  },
  aiBannerText: {
    fontSize: 17,
    fontWeight: "900",
    color: "#0F3F7A",
  },
  patientCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 16,
  },
  patientName: {
    fontSize: 17,
    fontWeight: "900",
    color: "#0F172A",
  },
  patientDetails: {
    fontSize: 13,
    color: "#64748B",
    lineHeight: 19,
    marginTop: 5,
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
    marginBottom: 14,
  },
  optionsList: {
    gap: 10,
  },
  riskOption: {
    minHeight: 72,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#CBD5E1",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  radioCircleInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  riskNumber: {
    width: 32,
    height: 32,
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  riskNumberText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "900",
  },
  riskInfo: {
    flex: 1,
  },
  riskLabel: {
    fontSize: 15,
    fontWeight: "900",
    color: "#0F172A",
  },
  riskTime: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 3,
  },
  riskColorText: {
    fontSize: 12,
    fontWeight: "900",
  },
  textArea: {
    height: 140,
    borderRadius: 16,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#D8E2EF",
    paddingHorizontal: 14,
    paddingTop: 14,
    fontSize: 15,
    color: "#0F172A",
    lineHeight: 21,
  },
  helperText: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 10,
    lineHeight: 17,
  },
  saveButton: {
    height: 58,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 6,
  },
  saveButtonDisabled: {
    opacity: 0.75,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "900",
  },
  footerText: {
    textAlign: "center",
    color: "#64748B",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 18,
  },
});
