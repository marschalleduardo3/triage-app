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
import { useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RouteProp } from "@react-navigation/native";

import { AppStackParamList } from "../../types/navigation";

type Nav = StackNavigationProp<AppStackParamList, "TriageChiefComplaint">;
type Route = RouteProp<AppStackParamList, "TriageChiefComplaint">;

export default function TriageChiefComplaintScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();

  const [chiefComplaint, setChiefComplaint] = useState("");
  const [symptomDuration, setSymptomDuration] = useState("");
  const [painLocation, setPainLocation] = useState("");
  const [painLevel, setPainLevel] = useState(0);

  function getComplaintTags() {
    return chiefComplaint
      .split(/[,. ]+/)
      .filter((word) => word.length > 4)
      .slice(0, 5);
  }

  function handleNext() {
    if (!chiefComplaint.trim()) {
      Alert.alert("Atenção", "Informe o que o paciente está sentindo hoje.");
      return;
    }

    if (!symptomDuration.trim()) {
      Alert.alert("Atenção", "Informe há quanto tempo os sintomas iniciaram.");
      return;
    }

    navigation.navigate("TriageSeveritySigns", {
      draft: {
        ...route.params.draft,
        chiefComplaint: chiefComplaint.trim(),
        symptomDuration: symptomDuration.trim(),
        painLocation: painLocation.trim(),
        painLevel,
      },
    });
  }

  const tags = getComplaintTags();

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
              <Text style={styles.subtitle}>
                Etapa 2 de 5 · Queixa principal
              </Text>
            </View>
          </View>

          <View style={styles.stepper}>
            <View style={styles.stepActive} />
            <View style={styles.stepActive} />
            <View style={styles.stepInactive} />
            <View style={styles.stepInactive} />
            <View style={styles.stepInactive} />
          </View>

          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionNumber}>
                <Text style={styles.sectionNumberText}>2</Text>
              </View>
              <Text style={styles.sectionTitle}>Queixa Principal</Text>
            </View>

            <Text style={styles.label}>O QUE ESTÁ SENTINDO HOJE?</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Dor torácica retroesternal, sudorese fria, náusea..."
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

            <Text style={styles.label}>HÁ QUANTO TEMPO INICIOU?</Text>
            <TextInput
              style={styles.input}
              placeholder="Há cerca de 40 minutos"
              placeholderTextColor="#9CA3AF"
              value={symptomDuration}
              onChangeText={setSymptomDuration}
            />

            <Text style={styles.label}>LOCAL DA DOR, SE HOUVER</Text>
            <TextInput
              style={styles.input}
              placeholder="Tórax, braço esquerdo, abdômen..."
              placeholderTextColor="#9CA3AF"
              value={painLocation}
              onChangeText={setPainLocation}
            />

            <Text style={styles.label}>
              INTENSIDADE DA DOR (EVA) {painLevel}/10
            </Text>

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

          <TouchableOpacity
            style={styles.nextButton}
            onPress={handleNext}
            activeOpacity={0.86}
          >
            <Text style={styles.nextButtonText}>Continuar</Text>
          </TouchableOpacity>

          <Text style={styles.footerText}>
            A queixa principal ajuda a IA a correlacionar sintomas com sinais de
            gravidade.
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
  textArea: {
    height: 124,
    paddingTop: 14,
    lineHeight: 21,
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
