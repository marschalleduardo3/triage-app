import { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useFocusEffect } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { AppStackParamList } from "../../types/navigation";
import { listShifts, Shift } from "../../database/shiftRepository";
import { useAuth } from "../../context/AuthContext";

type Nav = StackNavigationProp<AppStackParamList, "ShiftHistory">;

function formatDateTime(value: string) {
  const date = new Date(value.replace(" ", "T"));
  return date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDuration(startedAt: string, endedAt: string | null): string {
  const start = new Date(startedAt.replace(" ", "T")).getTime();
  const end = endedAt
    ? new Date(endedAt.replace(" ", "T")).getTime()
    : Date.now();

  const totalSeconds = Math.floor((end - start) / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;

  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function ShiftHistoryScreen() {
  const navigation = useNavigation<Nav>();
  const { user } = useAuth();

  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadShifts() {
    if (!user) return;
    try {
      setLoading(true);
      const data = await listShifts(user.id);
      setShifts(data);
    } catch (error) {
      console.log("Erro ao carregar plantões:", error);
    } finally {
      setLoading(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      loadShifts();
    }, []),
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
          >
            <Text style={styles.backButtonText}>‹</Text>
          </TouchableOpacity>

          <View>
            <Text style={styles.title}>Histórico de Plantões</Text>
            <Text style={styles.subtitle}>{shifts.length} registro(s)</Text>
          </View>
        </View>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#1565C0" />
          </View>
        ) : shifts.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>Nenhum plantão registrado</Text>
            <Text style={styles.emptyText}>
              Inicie um plantão pelo menu do perfil na tela inicial.
            </Text>
          </View>
        ) : (
          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          >
            {shifts.map((shift) => {
              const isActive = !shift.endedAt;

              return (
                <View
                  key={shift.id}
                  style={[styles.card, isActive && styles.cardActive]}
                >
                  <View style={styles.cardHeader}>
                    <View
                      style={[
                        styles.badge,
                        isActive ? styles.badgeActive : styles.badgeEnded,
                      ]}
                    >
                      <Text style={styles.badgeText}>
                        {isActive ? "EM ANDAMENTO" : "FINALIZADO"}
                      </Text>
                    </View>
                    <Text style={styles.cardId}>#{shift.id}</Text>
                  </View>

                  <View style={styles.cardRow}>
                    <Text style={styles.cardLabel}>INÍCIO</Text>
                    <Text style={styles.cardValue}>
                      {formatDateTime(shift.startedAt)}
                    </Text>
                  </View>

                  <View style={styles.cardRow}>
                    <Text style={styles.cardLabel}>FIM</Text>
                    <Text style={styles.cardValue}>
                      {shift.endedAt ? formatDateTime(shift.endedAt) : "—"}
                    </Text>
                  </View>

                  <View style={[styles.cardRow, styles.cardRowLast]}>
                    <Text style={styles.cardLabel}>DURAÇÃO</Text>
                    <Text style={[styles.cardValue, styles.cardDuration]}>
                      {formatDuration(shift.startedAt, shift.endedAt)}
                    </Text>
                  </View>
                </View>
              );
            })}
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F4F7FB" },
  container: { flex: 1, paddingHorizontal: 22, paddingTop: 16 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 22,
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
  title: { fontSize: 25, fontWeight: "900", color: "#0F172A" },
  subtitle: { fontSize: 14, color: "#64748B", marginTop: 3 },
  loadingBox: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 22,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginTop: 10,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: "#0F172A",
    marginBottom: 6,
  },
  emptyText: { fontSize: 13, color: "#64748B", lineHeight: 19 },
  list: { flex: 1 },
  listContent: { paddingBottom: 34, gap: 12 },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardActive: { borderColor: "#1565C0", borderWidth: 1.5 },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  badge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  badgeActive: { backgroundColor: "#DCFCE7" },
  badgeEnded: { backgroundColor: "#F1F5F9" },
  badgeText: { fontSize: 11, fontWeight: "900", color: "#0F172A" },
  cardId: { fontSize: 13, fontWeight: "700", color: "#94A3B8" },
  cardRow: {
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  cardRowLast: { paddingBottom: 0 },
  cardLabel: {
    fontSize: 11,
    fontWeight: "800",
    color: "#64748B",
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  cardValue: { fontSize: 15, fontWeight: "700", color: "#0F172A" },
  cardDuration: { color: "#1565C0", fontSize: 18, fontWeight: "900" },
});
