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
  ScrollView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { AuthStackParamList } from "../../types/navigation";
import { useAuth } from "../../context/AuthContext";

type Nav = StackNavigationProp<AuthStackParamList, "Register">;

export default function RegisterScreen() {
  const navigation = useNavigation<Nav>();
  const { signUp } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [coren, setCoren] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (
      !name.trim() ||
      !email.trim() ||
      !coren.trim() ||
      !password.trim() ||
      !confirmPassword.trim()
    ) {
      Alert.alert("Atenção", "Preencha todos os campos.");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Atenção", "A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Atenção", "As senhas não conferem.");
      return;
    }

    try {
      setLoading(true);

      await signUp({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        coren: coren.trim(),
        role: "Enfermeiro",
        password,
      });

      // Não precisa navegar manualmente.
      // O AuthContext atualiza o usuário e o app entra automaticamente na Home.
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Não foi possível realizar o cadastro.";

      Alert.alert("Erro ao cadastrar", message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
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

          <View style={styles.logoBox}>
            <Text style={styles.logoText}>+</Text>
          </View>

          <Text style={styles.title}>Criar conta</Text>
          <Text style={styles.subtitle}>
            Cadastre suas credenciais profissionais para acessar o TriageApp
          </Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>NOME COMPLETO</Text>
          <TextInput
            style={styles.input}
            placeholder="Enf. Ana Silva"
            placeholderTextColor="#9CA3AF"
            value={name}
            onChangeText={setName}
          />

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

          <Text style={styles.label}>COREN</Text>
          <TextInput
            style={styles.input}
            placeholder="COREN-SP 123456"
            placeholderTextColor="#9CA3AF"
            value={coren}
            onChangeText={setCoren}
            autoCapitalize="characters"
          />

          <Text style={styles.label}>SENHA</Text>
          <TextInput
            style={styles.input}
            placeholder="Mínimo 6 caracteres"
            placeholderTextColor="#9CA3AF"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <Text style={styles.label}>CONFIRMAR SENHA</Text>
          <TextInput
            style={styles.input}
            placeholder="Repita sua senha"
            placeholderTextColor="#9CA3AF"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />

          <TouchableOpacity
            style={[styles.registerButton, loading && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.registerButtonText}>Cadastrar</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.loginLink}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
          >
            <Text style={styles.loginLinkText}>
              Já possui conta?{" "}
              <Text style={styles.loginLinkStrong}>Entrar</Text>
            </Text>
          </TouchableOpacity>

          <View style={styles.securityBox}>
            <Text style={styles.securityTitle}>Cadastro protegido</Text>
            <Text style={styles.securityText}>
              Sua senha será armazenada com criptografia local para fins de
              demonstração do TCC.
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7FB",
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    backgroundColor: "#1565C0",
    paddingTop: 58,
    paddingBottom: 34,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.16)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 22,
  },
  backButtonText: {
    fontSize: 34,
    color: "#FFFFFF",
    lineHeight: 36,
    marginTop: -2,
  },
  logoBox: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
  },
  logoText: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#1565C0",
    lineHeight: 40,
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  subtitle: {
    fontSize: 15,
    color: "rgba(255,255,255,0.82)",
    marginTop: 8,
    lineHeight: 21,
  },
  form: {
    paddingHorizontal: 24,
    paddingTop: 30,
    paddingBottom: 34,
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
  registerButton: {
    height: 56,
    borderRadius: 18,
    backgroundColor: "#1565C0",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 28,
    shadowColor: "#1565C0",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.24,
    shadowRadius: 12,
    elevation: 6,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  registerButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  loginLink: {
    alignItems: "center",
    marginTop: 22,
  },
  loginLinkText: {
    fontSize: 14,
    color: "#64748B",
  },
  loginLinkStrong: {
    color: "#1565C0",
    fontWeight: "800",
  },
  securityBox: {
    marginTop: 28,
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
