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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { AppStackParamList } from "../../types/navigation";
import { createTriage } from "../../database/triageRepository";
import { useAuth } from "../../context/AuthContext";

type Nav = StackNavigationProp<AppStackParamList, "Triage">;

const genderOptions = ["Fem.", "Masc.", "Outro"];

export default function TriageScreen() {
  const navigation = useNavigation<Nav>();
  const { user } = useAuth();

  const [patientName, setPatientName] = useState("");
  const [patientAge, setPatientAge] = useState("");
  const [patientGender, setPatientGender] = useState("Masc.");
  const [chiefComplaint, setChiefComplaint] = useState("");
  const [painLevel, setPainLevel] = useState(0);

  const [bloodPressure, setBloodPressure] = useState("");
  const [temperature, setTemperature] = useState("");
  const [oxygenSaturation, setOxygenSaturation] = useState("");
  const [heartRate, setHeartRate] = useState("");

  const [loading, setLoading] = useState(false);

  function getComplaintTags() {
    return chiefComplaint
      .split(/[,. ]+/)
      .filter((word) => word.length > 4)
      .slice(0, 5);
  }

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

    if (!patientName.trim()) {
      Alert.alert("Atenção", "Informe o nome do paciente.");
      return;
    }

    if (!patientAge.trim()) {
      Alert.alert("Atenção", "Informe a idade do paciente.");
      return;
    }

    const age = Number(patientAge);

    if (Number.isNaN(age) || age <= 0) {
      Alert.alert("Atenção", "Informe uma idade válida.");
      return;
    }

    if (!chiefComplaint.trim()) {
      Alert.alert("Atenção", "Descreva a queixa principal.");
      return;
    }

    try {
      setLoading(true);

      const triageId = await createTriage({
        userId: user.id,
        patientName,
        patientAge: age,
        patientGender,
        chiefComplaint,
        painLevel,
        bloodPressure,
        temperature: parseNumber(temperature),
        oxygenSaturation: parseNumber(oxygenSaturation),
        heartRate: parseNumber(heartRate),
      });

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

  const tags = getComplaintTags();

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
            <Text style={styles.title}>Nova Triagem</Text>
            <Text style={styles.subtitle}>Etapa 1 de 3 · Coleta de dados</Text>
          </View>
        </View>

        <View style={styles.stepper}>
          <View style={styles.stepActive} />
          <View style={styles.stepInactive} />
          <View style={styles.stepInactive} />
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionNumber}>
              <Text style={styles.sectionNumberText}>1</Text>
            </View>
            <Text style={styles.sectionTitle}>Identificação</Text>
          </View>

          <Text style={styles.label}>NOME COMPLETO</Text>
          <TextInput
            style={styles.input}
            placeholder="Carlos Mendes Ribeiro"
            placeholderTextColor="#9CA3AF"
            value={patientName}
            onChangeText={setPatientName}
          />

          <Text style={styles.label}>IDADE</Text>
          <TextInput
            style={styles.input}
            placeholder="58"
            placeholderTextColor="#9CA3AF"
            value={patientAge}
            onChangeText={setPatientAge}
            keyboardType="numeric"
          />

          <Text style={styles.label}>SEXO</Text>
          <View style={styles.segmented}>
            {genderOptions.map((option) => (
              <TouchableOpacity
                key={option}
                style={[
                  styles.segmentButton,
                  patientGender === option && styles.segmentButtonActive,
                ]}
                onPress={() => setPatientGender(option)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.segmentText,
                    patientGender === option && styles.segmentTextActive,
                  ]}
                >
                  {option}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionNumber}>
              <Text style={styles.sectionNumberText}>2</Text>
            </View>
            <Text style={styles.sectionTitle}>Queixa principal</Text>
          </View>

          <Text style={styles.label}>DESCREVA OS SINTOMAS</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Dor torácica retroesternal há cerca de 40 min, com irradiação para braço esquerdo..."
            placeholderTextColor="#9CA3AF"
            value={chiefComplaint}
            onChangeText={setChiefComplaint}
            multiline
            textAlignVertical="top"
          />

          {tags.length > 0 && (
            <View style={styles.tagsContainer}>
              {tags.map((tag) => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          )}

          <Text style={styles.label}>NÍVEL DE DOR (EVA) {painLevel}/10</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.painScale}
          >
            {Array.from({ length: 11 }).map((_, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.painButton,
                  painLevel === index && styles.painButtonActive,
                ]}
                onPress={() => setPainLevel(index)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.painText,
                    painLevel === index && styles.painTextActive,
                  ]}
                >
                  {index}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.painLabels}>
            <Text style={styles.painLabel}>Sem dor</Text>
            <Text style={styles.painLabel}>Moderada</Text>
            <Text style={styles.painLabel}>Pior dor</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionNumber}>
              <Text style={styles.sectionNumberText}>3</Text>
            </View>
            <Text style={styles.sectionTitle}>Sinais vitais</Text>
          </View>

          <Text style={styles.label}>PRESSÃO ARTERIAL</Text>
          <TextInput
            style={styles.input}
            placeholder="148/96"
            placeholderTextColor="#9CA3AF"
            value={bloodPressure}
            onChangeText={setBloodPressure}
          />

          <Text style={styles.label}>TEMPERATURA °C</Text>
          <TextInput
            style={styles.input}
            placeholder="36.8"
            placeholderTextColor="#9CA3AF"
            value={temperature}
            onChangeText={setTemperature}
            keyboardType="decimal-pad"
          />

          <Text style={styles.label}>SATURAÇÃO O₂ (%)</Text>
          <TextInput
            style={styles.input}
            placeholder="94"
            placeholderTextColor="#9CA3AF"
            value={oxygenSaturation}
            onChangeText={setOxygenSaturation}
            keyboardType="numeric"
          />

          <Text style={styles.label}>FREQUÊNCIA CARDÍACA</Text>
          <TextInput
            style={styles.input}
            placeholder="112"
            placeholderTextColor="#9CA3AF"
            value={heartRate}
            onChangeText={setHeartRate}
            keyboardType="numeric"
          />
        </View>

        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
          activeOpacity={0.86}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitButtonText}>Enviar para análise</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.footerText}>
          A decisão final é sempre do enfermeiro. A IA apenas sugere uma
          classificação.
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
  section: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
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
  textArea: {
    height: 118,
    paddingTop: 14,
    lineHeight: 21,
  },
  segmented: {
    flexDirection: "row",
    backgroundColor: "#EEF4FB",
    borderRadius: 16,
    padding: 4,
  },
  segmentButton: {
    flex: 1,
    height: 44,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
  },
  segmentButtonActive: {
    backgroundColor: "#1565C0",
  },
  segmentText: {
    color: "#64748B",
    fontWeight: "800",
  },
  segmentTextActive: {
    color: "#FFFFFF",
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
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
  painScale: {
    gap: 8,
    paddingVertical: 4,
  },
  painButton: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D8E2EF",
  },
  painButtonActive: {
    backgroundColor: "#1565C0",
    borderColor: "#1565C0",
  },
  painText: {
    color: "#475569",
    fontWeight: "900",
  },
  painTextActive: {
    color: "#FFFFFF",
  },
  painLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  painLabel: {
    fontSize: 12,
    color: "#64748B",
  },
  submitButton: {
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
    marginTop: 4,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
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
