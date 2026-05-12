import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { AuthStackParamList } from "../../types/navigation";
import { useAuth } from "../../context/AuthContext";

type Nav = StackNavigationProp<AuthStackParamList, "Login">;

export default function LoginScreen() {
  const navigation = useNavigation<Nav>();
  const { signIn } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [keepConnected, setKeepConnected] = useState(true);
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Atenção", "Informe o e-mail e a senha.");
      return;
    }

    try {
      setLoading(true);

      await signIn(email.trim().toLowerCase(), password);

    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Não foi possível realizar o login.";

      Alert.alert("Erro ao entrar", message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.hero}>
        <View style={styles.logoBox}>
          <Text style={styles.logoText}>+</Text>
        </View>

        <Text style={styles.appName}>TriageApp</Text>
        <Text style={styles.heroTitle}>Bem-vindo de volta</Text>
        <Text style={styles.heroSubtitle}>
          Acesse com suas credenciais COREN
        </Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>E-MAIL INSTITUCIONAL</Text>
        <TextInput
          style={styles.input}
          placeholder="enf.ana.silva@hospital.com"
          placeholderTextColor="#9CA3AF"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Text style={styles.label}>SENHA</Text>
        <TextInput
          style={styles.input}
          placeholder="••••••••"
          placeholderTextColor="#9CA3AF"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <View style={styles.optionsRow}>
          <TouchableOpacity
            style={styles.keepConnected}
            onPress={() => setKeepConnected((prev) => !prev)}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.checkbox,
                keepConnected && styles.checkboxActive,
              ]}
            >
              {keepConnected && <Text style={styles.checkText}>✓</Text>}
            </View>
            <Text style={styles.optionText}>Manter conectado</Text>
          </TouchableOpacity>

          <TouchableOpacity activeOpacity={0.8}>
            <Text style={styles.forgotText}>Esqueci minha senha</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.loginButton, loading && styles.loginButtonDisabled]}
          onPress={handleLogin}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.loginButtonText}>Entrar</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.registerButton}
          onPress={() => navigation.navigate("Register")}
          activeOpacity={0.8}
        >
          <Text style={styles.registerText}>
            Ainda não possui conta?{" "}
            <Text style={styles.registerTextStrong}>Cadastrar</Text>
          </Text>
        </TouchableOpacity>

        <View style={styles.securityBox}>
          <Text style={styles.securityTitle}>Acesso protegido</Text>
          <Text style={styles.securityText}>
            Suas credenciais COREN são criptografadas e auditadas.
          </Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7FB",
  },
  hero: {
    backgroundColor: "#1565C0",
    paddingTop: 72,
    paddingBottom: 36,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  logoBox: {
    width: 58,
    height: 58,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
  },
  logoText: {
    fontSize: 38,
    fontWeight: "bold",
    color: "#1565C0",
    lineHeight: 42,
  },
  appName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 20,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  heroSubtitle: {
    fontSize: 15,
    color: "rgba(255,255,255,0.82)",
    marginTop: 8,
  },
  form: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 34,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: "#475569",
    marginBottom: 8,
    marginTop: 14,
    letterSpacing: 0.4,
  },
  input: {
    height: 56,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D7E0EA",
    paddingHorizontal: 16,
    fontSize: 15,
    color: "#0F172A",
  },
  optionsRow: {
    marginTop: 16,
    marginBottom: 22,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  keepConnected: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: "#94A3B8",
    marginRight: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxActive: {
    backgroundColor: "#1565C0",
    borderColor: "#1565C0",
  },
  checkText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "bold",
  },
  optionText: {
    fontSize: 13,
    color: "#475569",
  },
  forgotText: {
    fontSize: 13,
    color: "#1565C0",
    fontWeight: "600",
  },
  loginButton: {
    height: 56,
    borderRadius: 18,
    backgroundColor: "#1565C0",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#1565C0",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.24,
    shadowRadius: 12,
    elevation: 6,
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  registerButton: {
    alignItems: "center",
    marginTop: 22,
  },
  registerText: {
    fontSize: 14,
    color: "#64748B",
  },
  registerTextStrong: {
    color: "#1565C0",
    fontWeight: "800",
  },
  securityBox: {
    marginTop: 34,
    backgroundColor: "#EAF2FF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#CFE1FF",
  },
  securityTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F3F7A",
    marginBottom: 4,
  },
  securityText: {
    fontSize: 13,
    color: "#315F91",
    lineHeight: 19,
  },
});