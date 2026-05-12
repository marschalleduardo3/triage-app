import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { AppStackParamList } from "../../types/navigation";
import { createTriage } from "../../database/triageRepository";
import { useAuth } from "../../context/AuthContext";

type Nav = StackNavigationProp<AppStackParamList, "TriageVitalSigns">;
type Route = RouteProp<AppStackParamList, "TriageVitalSigns">;

export default function TriageVitalSignsScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { user } = useAuth();

  const [bloodPressure, setBloodPressure] = useState("");
  const [heartRate, setHeartRate] = useState("");
  const [respiratoryRate, setRespiratoryRate] = useState("");
  const [temperature, setTemperature] = useState("");
  const [oxygenSaturation, setOxygenSaturation] = useState("");
  const [loading, setLoading] = useState(false);

  function parseNumber(value: string) {
    if (!value.trim()) return null;

    const normalized = value.replace(",", ".");
    const number = Number(normalized);

    return Number.isNaN(number) ? null : number;
  }

  async function handleSubmit() {
    if (!user) {
      Alert.alert("Erro", "Usuário não encontrado. Faça login novamente.");
      return;
    }

    if (!bloodPressure.trim()) {
      Alert.alert("Atenção", "Informe a pressão arterial.");
      return;
    }

    const parsedHeartRate = parseNumber(heartRate);
    const parsedRespiratoryRate = parseNumber(respiratoryRate);
    const parsedTemperature = parseNumber(temperature);
    const parsedOxygenSaturation = parseNumber(oxygenSaturation);

    if (!parsedHeartRate || parsedHeartRate <= 0) {
      Alert.alert("Atenção", "Informe uma frequência cardíaca válida.");
      return;
    }

    if (!parsedRespiratoryRate || parsedRespiratoryRate <= 0) {
      Alert.alert("Atenção", "Informe uma frequência respiratória válida.");
      return;
    }

    if (!parsedTemperature || parsedTemperature <= 0) {
      Alert.alert("Atenção", "Informe uma temperatura válida.");
      return;
    }

    if (
      !parsedOxygenSaturation ||
      parsedOxygenSaturation <= 0 ||
      parsedOxygenSaturation > 100
    ) {
      Alert.alert("Atenção", "Informe uma saturação de O₂ válida.");
      return;
    }

    try {
      setLoading(true);

      const triageId = await createTriage({
        userId: user.id,
        ...route.params.draft,
        patientName: route.params.draft.patientName ?? "",
        patientAge: route.params.draft.patientAge ?? 0,
        chiefComplaint: route.params.draft.chiefComplaint ?? "",
        painLevel: route.params.draft.painLevel ?? 0,
        bloodPressure,
        heartRate: parsedHeartRate,
        respiratoryRate: parsedRespiratoryRate,
        temperature: parsedTemperature,
        oxygenSaturation: parsedOxygenSaturation,
      });

      navigation.navigate("LoadingAnalysis", { triageId });

      navigation.navigate("LoadingAnalysis", { triageId });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Não foi possível salvar a triagem.";

      Alert.alert("Erro ao salvar", message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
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
              <Text style={styles.title}>Nova Triagem</Text>
              <Text style={styles.subtitle}>Etapa 4 de 5 · Sinais vitais</Text>
            </View>
          </View>

          <View style={styles.stepper}>
            <View style={styles.stepActive} />
            <View style={styles.stepActive} />
            <View style={styles.stepActive} />
            <View style={styles.stepActive} />
            <View style={styles.stepInactive} />
          </View>

          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionNumber}>
                <Text style={styles.sectionNumberText}>4</Text>
              </View>
              <Text style={styles.sectionTitle}>Sinais Vitais</Text>
            </View>

            <Text style={styles.label}>PRESSÃO ARTERIAL (PA)</Text>
            <TextInput
              style={styles.input}
              placeholder="148/96"
              placeholderTextColor="#9CA3AF"
              value={bloodPressure}
              onChangeText={setBloodPressure}
            />

            <Text style={styles.label}>FREQUÊNCIA CARDÍACA (FC)</Text>
            <TextInput
              style={styles.input}
              placeholder="112"
              placeholderTextColor="#9CA3AF"
              value={heartRate}
              onChangeText={setHeartRate}
              keyboardType="numeric"
            />

            <Text style={styles.label}>FREQUÊNCIA RESPIRATÓRIA (FR)</Text>
            <TextInput
              style={styles.input}
              placeholder="22"
              placeholderTextColor="#9CA3AF"
              value={respiratoryRate}
              onChangeText={setRespiratoryRate}
              keyboardType="numeric"
            />

            <Text style={styles.label}>TEMPERATURA</Text>
            <TextInput
              style={styles.input}
              placeholder="36.8"
              placeholderTextColor="#9CA3AF"
              value={temperature}
              onChangeText={setTemperature}
              keyboardType="decimal-pad"
            />

            <Text style={styles.label}>SATURAÇÃO DE O₂</Text>
            <TextInput
              style={styles.input}
              placeholder="94"
              placeholderTextColor="#9CA3AF"
              value={oxygenSaturation}
              onChangeText={setOxygenSaturation}
              keyboardType="numeric"
            />
          </View>

          <TouchableOpacity
            style={[styles.nextButton, loading && styles.nextButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.86}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.nextButtonText}>Enviar para análise</Text>
            )}
          </TouchableOpacity>

          <Text style={styles.footerText}>
            Após esta etapa, os dados serão salvos e enviados para análise da
            IA.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F4F7FB",
  },
  keyboardView: {
    flex: 1,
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
    fontSize: 25,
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
  stepInactive: {
    flex: 1,
    height: 5,
    borderRadius: 999,
    backgroundColor: "#D8E2EF",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 18,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  sectionNumber: {
    width: 28,
    height: 28,
    borderRadius: 10,
    backgroundColor: "#1565C0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  sectionNumberText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "900",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0F172A",
    flex: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: "800",
    color: "#475569",
    marginBottom: 8,
    marginTop: 12,
    letterSpacing: 0.35,
  },
  input: {
    minHeight: 54,
    borderRadius: 16,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#D8E2EF",
    paddingHorizontal: 14,
    fontSize: 15,
    color: "#0F172A",
  },
  nextButton: {
    height: 58,
    borderRadius: 19,
    backgroundColor: "#1565C0",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#1565C0",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.24,
    shadowRadius: 12,
    elevation: 6,
  },
  nextButtonDisabled: {
    opacity: 0.7,
  },
  nextButtonText: {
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
