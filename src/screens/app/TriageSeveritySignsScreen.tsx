import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { AppStackParamList } from "../../types/navigation";

type Nav = StackNavigationProp<AppStackParamList, "TriageSeveritySigns">;
type Route = RouteProp<AppStackParamList, "TriageSeveritySigns">;

type SeverityKey =
  | "severeShortnessOfBreath"
  | "chestPain"
  | "faintingOrSeizure"
  | "activeBleeding"
  | "confusionOrDrowsiness"
  | "persistentHighFever";

type SeverityState = Record<SeverityKey, boolean | null>;

const questions: {
  key: SeverityKey;
  title: string;
  description: string;
}[] = [
  {
    key: "severeShortnessOfBreath",
    title: "Falta de ar intensa",
    description: "Paciente apresenta dificuldade importante para respirar?",
  },
  {
    key: "chestPain",
    title: "Dor no peito",
    description: "Relata dor torácica, aperto ou desconforto no peito?",
  },
  {
    key: "faintingOrSeizure",
    title: "Desmaio ou convulsão",
    description: "Teve perda de consciência, desmaio ou episódio convulsivo?",
  },
  {
    key: "activeBleeding",
    title: "Sangramento ativo",
    description: "Apresenta sangramento visível ou em grande quantidade?",
  },
  {
    key: "confusionOrDrowsiness",
    title: "Confusão ou sonolência",
    description: "Está confuso, desorientado ou muito sonolento?",
  },
  {
    key: "persistentHighFever",
    title: "Febre alta persistente",
    description: "Relata febre alta que não melhora ou persiste?",
  },
];

export default function TriageSeveritySignsScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();

  const [answers, setAnswers] = useState<SeverityState>({
    severeShortnessOfBreath: null,
    chestPain: null,
    faintingOrSeizure: null,
    activeBleeding: null,
    confusionOrDrowsiness: null,
    persistentHighFever: null,
  });

  function handleSelect(key: SeverityKey, value: boolean) {
    setAnswers((prev) => ({
      ...prev,
      [key]: value,
    }));
  }

  function handleNext() {
    const hasUnanswered = Object.values(answers).some(
      (answer) => answer === null,
    );

    if (hasUnanswered) {
      Alert.alert(
        "Atenção",
        "Responda todos os sinais de gravidade antes de continuar.",
      );
      return;
    }

    navigation.navigate("TriageVitalSigns", {
      draft: {
        ...route.params.draft,
        severeShortnessOfBreath: answers.severeShortnessOfBreath ?? false,
        chestPain: answers.chestPain ?? false,
        faintingOrSeizure: answers.faintingOrSeizure ?? false,
        activeBleeding: answers.activeBleeding ?? false,
        confusionOrDrowsiness: answers.confusionOrDrowsiness ?? false,
        persistentHighFever: answers.persistentHighFever ?? false,
      },
    });
  }

  const positiveAnswers = Object.values(answers).filter(
    (answer) => answer === true,
  ).length;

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
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
          >
            <Text style={styles.backButtonText}>‹</Text>
          </TouchableOpacity>

          <View>
            <Text style={styles.title}>Nova Triagem</Text>
            <Text style={styles.subtitle}>
              Etapa 3 de 5 · Sinais de gravidade
            </Text>
          </View>
        </View>

        <View style={styles.stepper}>
          <View style={styles.stepActive} />
          <View style={styles.stepActive} />
          <View style={styles.stepActive} />
          <View style={styles.stepInactive} />
          <View style={styles.stepInactive} />
        </View>

        <View style={styles.alertBox}>
          <Text style={styles.alertTitle}>Avaliação rápida</Text>
          <Text style={styles.alertText}>
            Marque “Sim” quando o sinal estiver presente. Esses dados podem
            elevar a prioridade da classificação.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionNumber}>
              <Text style={styles.sectionNumberText}>3</Text>
            </View>
            <Text style={styles.sectionTitle}>
              Avaliação de Sinais de Gravidade
            </Text>
          </View>

          {questions.map((question) => {
            const selected = answers[question.key];

            return (
              <View key={question.key} style={styles.questionCard}>
                <View style={styles.questionTextBox}>
                  <Text style={styles.questionTitle}>{question.title}</Text>
                  <Text style={styles.questionDescription}>
                    {question.description}
                  </Text>
                </View>

                <View style={styles.optionRow}>
                  <TouchableOpacity
                    style={[
                      styles.optionButton,
                      selected === true && styles.optionButtonDanger,
                    ]}
                    onPress={() => handleSelect(question.key, true)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        selected === true && styles.optionTextActive,
                      ]}
                    >
                      Sim
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.optionButton,
                      selected === false && styles.optionButtonSafe,
                    ]}
                    onPress={() => handleSelect(question.key, false)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        selected === false && styles.optionTextActive,
                      ]}
                    >
                      Não
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>

        {positiveAnswers > 0 && (
          <View style={styles.warningBox}>
            <Text style={styles.warningTitle}>
              {positiveAnswers} sinal(is) de gravidade identificado(s)
            </Text>
            <Text style={styles.warningText}>
              A classificação final será sugerida após a coleta dos sinais
              vitais e análise da IA.
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.nextButton}
          onPress={handleNext}
          activeOpacity={0.86}
        >
          <Text style={styles.nextButtonText}>Continuar</Text>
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
  alertBox: {
    backgroundColor: "#EAF2FF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#CFE1FF",
    marginBottom: 16,
  },
  alertTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: "#0F3F7A",
    marginBottom: 4,
  },
  alertText: {
    fontSize: 13,
    color: "#315F91",
    lineHeight: 19,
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
  questionCard: {
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  questionTextBox: {
    marginBottom: 12,
  },
  questionTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: "#0F172A",
  },
  questionDescription: {
    fontSize: 13,
    color: "#64748B",
    lineHeight: 18,
    marginTop: 4,
  },
  optionRow: {
    flexDirection: "row",
    gap: 10,
  },
  optionButton: {
    flex: 1,
    height: 46,
    borderRadius: 15,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#D8E2EF",
    justifyContent: "center",
    alignItems: "center",
  },
  optionButtonDanger: {
    backgroundColor: "#DC2626",
    borderColor: "#DC2626",
  },
  optionButtonSafe: {
    backgroundColor: "#1565C0",
    borderColor: "#1565C0",
  },
  optionText: {
    fontSize: 14,
    fontWeight: "900",
    color: "#475569",
  },
  optionTextActive: {
    color: "#FFFFFF",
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
