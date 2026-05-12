import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { AppStackParamList } from "../../types/navigation";

type Nav = StackNavigationProp<AppStackParamList, "TriageIdentification">;

export default function TriageIdentificationScreen() {
  const navigation = useNavigation<Nav>();

  const [patientName, setPatientName] = useState("");
  const [patientAge, setPatientAge] = useState("");
  const [hasChronicDisease, setHasChronicDisease] = useState<boolean | null>(
    null,
  );
  const [chronicDiseaseDescription, setChronicDiseaseDescription] =
    useState("");
  const [continuousMedication, setContinuousMedication] = useState("");
  const [allergies, setAllergies] = useState("");

  function handleNext() {
    if (!patientName.trim()) {
      Alert.alert("Atenção", "Informe o nome completo do paciente.");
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

    if (hasChronicDisease === null) {
      Alert.alert("Atenção", "Informe se o paciente possui doença crônica.");
      return;
    }

    if (hasChronicDisease && !chronicDiseaseDescription.trim()) {
      Alert.alert("Atenção", "Informe qual doença crônica o paciente possui.");
      return;
    }

    navigation.navigate("TriageChiefComplaint", {
      draft: {
        patientName: patientName.trim(),
        patientAge: age,
        hasChronicDisease,
        chronicDiseaseDescription: hasChronicDisease
          ? chronicDiseaseDescription.trim()
          : "",
        continuousMedication: continuousMedication.trim(),
        allergies: allergies.trim(),
      },
    });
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
              <Text style={styles.subtitle}>Etapa 1 de 5 · Identificação</Text>
            </View>
          </View>

          <View style={styles.stepper}>
            <View style={styles.stepActive} />
            <View style={styles.stepInactive} />
            <View style={styles.stepInactive} />
            <View style={styles.stepInactive} />
            <View style={styles.stepInactive} />
          </View>

          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionNumber}>
                <Text style={styles.sectionNumberText}>1</Text>
              </View>
              <Text style={styles.sectionTitle}>Identificação do Paciente</Text>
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

            <Text style={styles.label}>POSSUI DOENÇA CRÔNICA?</Text>
            <View style={styles.optionRow}>
              <TouchableOpacity
                style={[
                  styles.optionButton,
                  hasChronicDisease === true && styles.optionButtonActive,
                ]}
                onPress={() => setHasChronicDisease(true)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.optionText,
                    hasChronicDisease === true && styles.optionTextActive,
                  ]}
                >
                  Sim
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.optionButton,
                  hasChronicDisease === false && styles.optionButtonActive,
                ]}
                onPress={() => {
                  setHasChronicDisease(false);
                  setChronicDiseaseDescription("");
                }}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.optionText,
                    hasChronicDisease === false && styles.optionTextActive,
                  ]}
                >
                  Não
                </Text>
              </TouchableOpacity>
            </View>

            {hasChronicDisease && (
              <>
                <Text style={styles.label}>QUAL?</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Hipertensão, diabetes, asma..."
                  placeholderTextColor="#9CA3AF"
                  value={chronicDiseaseDescription}
                  onChangeText={setChronicDiseaseDescription}
                />
              </>
            )}

            <Text style={styles.label}>USO DE MEDICAÇÃO CONTÍNUA</Text>
            <TextInput
              style={styles.input}
              placeholder="Losartana 50mg, Metformina..."
              placeholderTextColor="#9CA3AF"
              value={continuousMedication}
              onChangeText={setContinuousMedication}
            />

            <Text style={styles.label}>ALERGIAS</Text>
            <TextInput
              style={styles.input}
              placeholder="Dipirona, penicilina, alimentos..."
              placeholderTextColor="#9CA3AF"
              value={allergies}
              onChangeText={setAllergies}
            />
          </View>

          <TouchableOpacity
            style={styles.nextButton}
            onPress={handleNext}
            activeOpacity={0.86}
          >
            <Text style={styles.nextButtonText}>Continuar</Text>
          </TouchableOpacity>

          <Text style={styles.footerText}>
            As informações coletadas serão usadas para apoiar a classificação de
            risco.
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
  optionRow: {
    flexDirection: "row",
    gap: 10,
  },
  optionButton: {
    flex: 1,
    height: 50,
    borderRadius: 16,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#D8E2EF",
    justifyContent: "center",
    alignItems: "center",
  },
  optionButtonActive: {
    backgroundColor: "#1565C0",
    borderColor: "#1565C0",
  },
  optionText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#475569",
  },
  optionTextActive: {
    color: "#FFFFFF",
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
