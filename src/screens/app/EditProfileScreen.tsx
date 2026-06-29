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
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { AppStackParamList } from "../../types/navigation";
import { useAuth } from "../../context/AuthContext";
import db from "../../database/database";

type Nav = StackNavigationProp<AppStackParamList, "EditProfile">;

export default function EditProfileScreen() {
  const navigation = useNavigation<Nav>();
  const { user, signOut } = useAuth();

  const [name, setName] = useState(user?.name ?? "");
  const [coren, setCoren] = useState(user?.coren ?? "");
  const [role, setRole] = useState(user?.role ?? "Enfermeiro");
  const [loading, setLoading] = useState(false);

  const roles = ["Enfermeiro", "Enfermeiro Chefe", "Técnico de Enfermagem"];

  async function handleSave() {
    if (!name.trim()) {
      Alert.alert("Atenção", "O nome não pode estar vazio.");
      return;
    }

    if (!coren.trim()) {
      Alert.alert("Atenção", "O COREN não pode estar vazio.");
      return;
    }

    try {
      setLoading(true);

      await db.runAsync(
        `UPDATE users SET name = ?, coren = ?, role = ? WHERE id = ?`,
        [name.trim(), coren.trim(), role, user!.id],
      );

      Alert.alert(
        "Sucesso",
        "Perfil atualizado! Faça login novamente para ver as alterações.",
        [{ text: "OK", onPress: () => signOut() }],
      );
    } catch (error) {
      Alert.alert("Erro", "Não foi possível atualizar o perfil.");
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
              <Text style={styles.title}>Editar Perfil</Text>
              <Text style={styles.subtitle}>
                Atualize seus dados profissionais
              </Text>
            </View>
          </View>

          {/* Avatar */}
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {name
                  .split(" ")
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </Text>
            </View>
            <Text style={styles.avatarName}>{name || "Enfermeiro"}</Text>
            <Text style={styles.avatarRole}>{role}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>NOME COMPLETO</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Enf. Ana Silva"
              placeholderTextColor="#9CA3AF"
            />

            <Text style={styles.label}>COREN</Text>
            <TextInput
              style={styles.input}
              value={coren}
              onChangeText={setCoren}
              placeholder="COREN-SC 123456"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="characters"
            />

            <Text style={styles.label}>CARGO</Text>
            <View style={styles.rolesContainer}>
              {roles.map((r) => (
                <TouchableOpacity
                  key={r}
                  style={[
                    styles.roleButton,
                    role === r && styles.roleButtonActive,
                  ]}
                  onPress={() => setRole(r)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.roleText,
                      role === r && styles.roleTextActive,
                    ]}
                  >
                    {r}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              O e-mail não pode ser alterado pois é usado para autenticação.
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.saveButton, loading && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={loading}
            activeOpacity={0.86}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveButtonText}>Salvar alterações</Text>
            )}
          </TouchableOpacity>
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
    marginBottom: 28,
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
  avatarContainer: {
    alignItems: "center",
    marginBottom: 28,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: "#1565C0",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "900",
  },
  avatarName: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0F172A",
  },
  avatarRole: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 4,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 16,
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
  rolesContainer: {
    gap: 8,
  },
  roleButton: {
    height: 50,
    borderRadius: 16,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#D8E2EF",
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  roleButtonActive: {
    backgroundColor: "#1565C0",
    borderColor: "#1565C0",
  },
  roleText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#475569",
  },
  roleTextActive: {
    color: "#FFFFFF",
  },
  infoBox: {
    backgroundColor: "#EAF2FF",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#CFE1FF",
    marginBottom: 22,
  },
  infoText: {
    fontSize: 13,
    color: "#315F91",
    lineHeight: 19,
  },
  saveButton: {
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
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "900",
  },
});
