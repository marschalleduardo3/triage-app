import { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, Animated, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { AppStackParamList } from "../../types/navigation";
import { analyzeTriageAndSave } from "../../services/triageAIService";

type Nav = StackNavigationProp<AppStackParamList, "LoadingAnalysis">;
type Route = RouteProp<AppStackParamList, "LoadingAnalysis">;

const steps = [
  "Validando dados de entrada",
  "Avaliando sinais vitais",
  "Correlacionando queixa principal",
  "Definindo classificação sugerida",
];

export default function LoadingAnalysisScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();

  const [currentStep, setCurrentStep] = useState(0);

  const pulseScale = useRef(new Animated.Value(1)).current;
  const pulseOpacity = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(pulseScale, {
            toValue: 1.45,
            duration: 900,
            useNativeDriver: true,
          }),
          Animated.timing(pulseScale, {
            toValue: 1,
            duration: 900,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(pulseOpacity, {
            toValue: 0.25,
            duration: 900,
            useNativeDriver: true,
          }),
          Animated.timing(pulseOpacity, {
            toValue: 0.8,
            duration: 900,
            useNativeDriver: true,
          }),
        ]),
      ]),
    );

    animation.start();

    return () => animation.stop();
  }, [pulseScale, pulseOpacity]);

  useEffect(() => {
    let isMounted = true;

    const stepTimers = steps.map((_, index) =>
      setTimeout(() => {
        if (isMounted) {
          setCurrentStep(index);
        }
      }, index * 900),
    );

    async function runAnalysis() {
      try {
        await analyzeTriageAndSave(route.params.triageId);

        if (isMounted) {
          navigation.replace("ClassificationResult", {
            triageId: route.params.triageId,
          });
        }
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Não foi possível analisar a triagem.";

        Alert.alert("Erro na análise", message);

        if (isMounted) {
          navigation.goBack();
        }
      }
    }

    runAnalysis();

    return () => {
      isMounted = false;
      stepTimers.forEach(clearTimeout);
    };
  }, [navigation, route.params.triageId]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.animationArea}>
          <Animated.View
            style={[
              styles.pulseCircle,
              {
                opacity: pulseOpacity,
                transform: [{ scale: pulseScale }],
              },
            ]}
          />

          <View style={styles.centerCircle}>
            <Text style={styles.centerText}>IA</Text>
          </View>
        </View>

        <Text style={styles.title}>Analisando dados do paciente…</Text>

        <Text style={styles.subtitle}>
          A IA está cruzando sinais vitais, queixa principal e sinais de
          gravidade para sugerir uma classificação de risco.
        </Text>

        <View style={styles.stepsCard}>
          {steps.map((step, index) => {
            const isDone = index < currentStep;
            const isActive = index === currentStep;

            return (
              <View key={step} style={styles.stepRow}>
                <View
                  style={[
                    styles.stepIndicator,
                    isDone && styles.stepDone,
                    isActive && styles.stepActive,
                  ]}
                >
                  {isDone ? (
                    <Text style={styles.stepCheck}>✓</Text>
                  ) : (
                    <View
                      style={[styles.stepDot, isActive && styles.stepDotActive]}
                    />
                  )}
                </View>

                <Text
                  style={[
                    styles.stepText,
                    isActive && styles.stepTextActive,
                    isDone && styles.stepTextDone,
                  ]}
                >
                  {step}
                </Text>
              </View>
            );
          })}
        </View>

        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerTitle}>Decisão assistida</Text>
          <Text style={styles.disclaimerText}>
            A decisão final é sempre do enfermeiro. A IA apenas sugere uma
            classificação com base nos dados informados.
          </Text>
        </View>
      </View>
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
    paddingHorizontal: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  animationArea: {
    width: 150,
    height: 150,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 34,
  },
  pulseCircle: {
    position: "absolute",
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "#BFD9FF",
  },
  centerCircle: {
    width: 94,
    height: 94,
    borderRadius: 47,
    backgroundColor: "#1565C0",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#1565C0",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 8,
  },
  centerText: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "900",
  },
  title: {
    fontSize: 24,
    fontWeight: "900",
    color: "#0F172A",
    textAlign: "center",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 21,
    marginBottom: 28,
  },
  stepsCard: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 22,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 11,
  },
  stepIndicator: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  stepActive: {
    backgroundColor: "#1565C0",
  },
  stepDone: {
    backgroundColor: "#22C55E",
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#94A3B8",
  },
  stepDotActive: {
    backgroundColor: "#FFFFFF",
  },
  stepCheck: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "900",
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: "#64748B",
    fontWeight: "700",
  },
  stepTextActive: {
    color: "#1565C0",
    fontWeight: "900",
  },
  stepTextDone: {
    color: "#0F172A",
  },
  disclaimer: {
    width: "100%",
    backgroundColor: "#EAF2FF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#CFE1FF",
  },
  disclaimerTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: "#0F3F7A",
    marginBottom: 4,
  },
  disclaimerText: {
    fontSize: 13,
    color: "#315F91",
    lineHeight: 19,
  },
});
