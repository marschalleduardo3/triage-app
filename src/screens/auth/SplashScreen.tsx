import { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated, StatusBar } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { AuthStackParamList } from "../../types/navigation";

type Nav = StackNavigationProp<AuthStackParamList, "Splash">;

export default function SplashScreen() {
  const navigation = useNavigation<Nav>();
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      navigation.replace("Login");
    }, 2500);

    return () => clearTimeout(timer);
  }, [navigation, opacity, scale]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1565C0" />

      <Animated.View
        style={[styles.content, { opacity, transform: [{ scale }] }]}
      >
        <View style={styles.iconContainer}>
          <Text style={styles.iconText}>+</Text>
        </View>

        <Text style={styles.title}>TriageApp</Text>
        <Text style={styles.subtitle}>Classificação de risco assistida</Text>
      </Animated.View>

      <View style={styles.footer}>
        <Animated.View style={[styles.loader, { opacity }]} />
        <Text style={styles.footerText}>Carregando...</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1565C0",
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  iconContainer: {
    width: 90,
    height: 90,
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  iconText: {
    fontSize: 52,
    color: "#1565C0",
    fontWeight: "bold",
    lineHeight: 60,
  },
  title: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 15,
    color: "rgba(255,255,255,0.8)",
    marginTop: 8,
  },
  footer: {
    alignItems: "center",
    paddingBottom: 40,
    gap: 6,
  },
  loader: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.4)",
    borderTopColor: "#FFFFFF",
    marginBottom: 8,
  },
  footerText: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 13,
  },
  version: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 12,
    marginTop: 16,
  },
  protocol: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 11,
  },
});
