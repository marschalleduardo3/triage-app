import { useCallback, useState, useEffect, useRef } from "react";
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { AppStackParamList } from "../../types/navigation";
import { useAuth } from "../../context/AuthContext";
import {
  countTriagesToday,
  countWaitingPatients,
  listWaitingPatients,
  WaitingPatientItem,
} from "../../database/triageRepository";
import {
  startShift,
  endShift,
  getActiveShift,
  Shift,
} from "../../database/shiftRepository";

type Nav = StackNavigationProp<AppStackParamList, "Home">;

function getGreeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Bom dia,";
  if (hour >= 12 && hour < 18) return "Boa tarde,";
  return "Boa noite,";
}

const riskColors = {
  Vermelho: "#DC2626",
  Laranja: "#F97316",
  Amarelo: "#EAB308",
  Verde: "#22C55E",
  Azul: "#2563EB",
  Pendente: "#64748B",
};

function getRiskColor(patient: WaitingPatientItem) {
  const color = patient.finalColor || patient.aiSuggestedColor || "Pendente";
  return riskColors[color as keyof typeof riskColors] ?? riskColors.Pendente;
}

function formatTime(createdAt: string) {
  if (!createdAt) return "--:--";
  const timePart = createdAt.split(" ")[1];
  if (!timePart) return "--:--";
  return timePart.slice(0, 5);
}

function formatPatientName(name: string) {
  const parts = name.trim().split(" ").filter(Boolean);
  if (parts.length <= 1) return name;
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}

function formatElapsed(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  if (h > 0) {
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const { user, signOut } = useAuth();

  const [menuVisible, setMenuVisible] = useState(false);
  const [waitingPatients, setWaitingPatients] = useState<WaitingPatientItem[]>(
    [],
  );
  const [loadingWaitingPatients, setLoadingWaitingPatients] = useState(true);
  const [triagesToday, setTriagesToday] = useState(0);
  const [waitingCount, setWaitingCount] = useState(0);

  const [activeShift, setActiveShift] = useState<Shift | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "EN";

  // Calcula segundos decorridos desde o início do plantão
  function calcElapsed(startedAt: string): number {
    const start = new Date(startedAt.replace(" ", "T")).getTime();
    const now = Date.now();
    return Math.floor((now - start) / 1000);
  }

  function startTimer(shift: Shift) {
    if (timerRef.current) clearInterval(timerRef.current);

    setElapsedSeconds(calcElapsed(shift.startedAt));

    timerRef.current = setInterval(() => {
      setElapsedSeconds(calcElapsed(shift.startedAt));
    }, 1000);
  }

  function stopTimer() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setElapsedSeconds(0);
  }

  async function loadActiveShift() {
    if (!user) return;

    const shift = await getActiveShift(user.id);
    setActiveShift(shift);

    if (shift) {
      startTimer(shift);
    } else {
      stopTimer();
    }
  }

  async function handleToggleShift() {
    if (!user) return;
    setMenuVisible(false);

    if (activeShift) {
      await endShift(activeShift.id);
      setActiveShift(null);
      stopTimer();
    } else {
      const shift = await startShift(user.id);
      setActiveShift(shift);
      startTimer(shift);
    }
  }

  async function loadWaitingPatients() {
    if (!user) return;
    try {
      setLoadingWaitingPatients(true);
      const [data, today, waiting] = await Promise.all([
        listWaitingPatients(3),
        countTriagesToday(user.id),
        countWaitingPatients(user.id),
      ]);
      setWaitingPatients(data);
      setTriagesToday(today);
      setWaitingCount(waiting);
    } catch (error) {
      console.log("Erro ao carregar dados da home:", error);
    } finally {
      setLoadingWaitingPatients(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      loadWaitingPatients();
      loadActiveShift();

      return () => {
        if (timerRef.current) clearInterval(timerRef.current);
      };
    }, []),
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.userName}>{user?.name ?? "Enfermeiro"}</Text>
          </View>

          <TouchableOpacity
            style={styles.avatar}
            activeOpacity={0.8}
            onPress={() => setMenuVisible(true)}
          >
            <Text style={styles.avatarText}>{initials}</Text>
          </TouchableOpacity>

          {menuVisible && (
            <Modal
              transparent
              animationType="fade"
              onRequestClose={() => setMenuVisible(false)}
            >
              <Pressable
                style={styles.menuOverlay}
                onPress={() => setMenuVisible(false)}
              >
                <View style={styles.menuCard}>
                  <View style={styles.menuUserInfo}>
                    <Text style={styles.menuUserName}>
                      {user?.name ?? "Enfermeiro"}
                    </Text>
                    <Text style={styles.menuUserEmail}>
                      {user?.email ?? ""}
                    </Text>
                  </View>

                  <View style={styles.menuDivider} />

                  <TouchableOpacity
                    style={styles.menuItem}
                    activeOpacity={0.8}
                    onPress={handleToggleShift}
                  >
                    <Text style={styles.menuItemIcon}>
                      {activeShift ? "⏹" : "▶"}
                    </Text>
                    <View>
                      <Text style={styles.menuItemText}>
                        {activeShift
                          ? "Finalizar plantão"
                          : "Registrar plantão"}
                      </Text>
                      {activeShift && (
                        <Text style={styles.menuItemSub}>
                          Em andamento · {formatElapsed(elapsedSeconds)}
                        </Text>
                      )}
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.menuItem}
                    activeOpacity={0.8}
                    onPress={() => {
                      setMenuVisible(false);
                      navigation.navigate("EditProfile");
                    }}
                  >
                    <Text style={styles.menuItemIcon}>✎</Text>
                    <Text style={styles.menuItemText}>Editar perfil</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.menuItem, styles.menuItemDanger]}
                    activeOpacity={0.8}
                    onPress={() => {
                      setMenuVisible(false);
                      signOut();
                    }}
                  >
                    <Text style={styles.menuItemIconDanger}>⎋</Text>
                    <Text style={styles.menuItemTextDanger}>Sair</Text>
                  </TouchableOpacity>
                </View>
              </Pressable>
            </Modal>
          )}
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>TRIAGENS</Text>
            <Text style={styles.statSubLabel}>HOJE</Text>
            <Text style={styles.statValue}>{triagesToday}</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statLabel}>EM</Text>
            <Text style={styles.statSubLabel}>ESPERA</Text>
            <Text style={styles.statValue}>{waitingCount}</Text>
          </View>

          <TouchableOpacity
            style={styles.statCard}
            activeOpacity={0.8}
            onPress={() => navigation.navigate("ShiftHistory")}
          >
            <Text style={styles.statLabel}>PLANTÃO</Text>
            <Text style={styles.statSubLabel}>ATUAL</Text>
            {activeShift ? (
              <Text style={styles.statValueSmall}>
                {formatElapsed(elapsedSeconds)}
              </Text>
            ) : (
              <Text style={styles.statValueSmall}>--:--</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* resto da home igual — lista de espera e botões */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Em espera</Text>
          <TouchableOpacity activeOpacity={0.8}>
            <Text style={styles.seeAllText}>Ver todos</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.waitingList}>
          {loadingWaitingPatients ? (
            <View style={styles.waitingLoadingBox}>
              <ActivityIndicator size="small" color="#1565C0" />
              <Text style={styles.waitingLoadingText}>Carregando fila...</Text>
            </View>
          ) : waitingPatients.length === 0 ? (
            <View style={styles.emptyWaitingBox}>
              <Text style={styles.emptyWaitingTitle}>
                Nenhum paciente em espera
              </Text>
              <Text style={styles.emptyWaitingText}>
                As próximas triagens classificadas aparecerão aqui.
              </Text>
            </View>
          ) : (
            waitingPatients.map((patient) => (
              <View key={patient.id} style={styles.patientCard}>
                <View style={styles.patientLeft}>
                  <View
                    style={[
                      styles.riskIndicator,
                      { backgroundColor: getRiskColor(patient) },
                    ]}
                  />
                  <View style={styles.patientTextBox}>
                    <Text style={styles.patientName}>
                      {formatPatientName(patient.patientName)}
                    </Text>
                    <Text style={styles.patientComplaint} numberOfLines={1}>
                      {patient.chiefComplaint}
                    </Text>
                  </View>
                </View>
                <Text style={styles.patientTime}>
                  {formatTime(patient.createdAt)}
                </Text>
              </View>
            ))
          )}
        </View>

        <TouchableOpacity
          style={styles.primaryButton}
          activeOpacity={0.86}
          onPress={() => navigation.navigate("TriageIdentification")}
        >
          <View>
            <Text style={styles.primaryButtonTitle}>Iniciar Triagem</Text>
            <Text style={styles.primaryButtonSubtitle}>
              Coleta de dados + análise por IA
            </Text>
          </View>
          <Text style={styles.primaryButtonArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          activeOpacity={0.86}
          onPress={() => navigation.navigate("History")}
        >
          <View>
            <Text style={styles.secondaryButtonTitle}>
              Histórico de Atendimentos
            </Text>
            <Text style={styles.secondaryButtonSubtitle}>
              Registros dos últimos atendimentos
            </Text>
          </View>
          <Text style={styles.secondaryButtonArrow}>›</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F4F7FB" },
  container: { flex: 1, backgroundColor: "#F4F7FB" },
  content: { paddingHorizontal: 22, paddingTop: 18, paddingBottom: 34 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 26,
  },
  greeting: { fontSize: 16, color: "#64748B", marginBottom: 4 },
  userName: { fontSize: 25, fontWeight: "800", color: "#0F172A" },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#1565C0",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
  statsRow: { flexDirection: "row", gap: 10, marginBottom: 28 },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  statLabel: {
    fontSize: 11,
    fontWeight: "800",
    color: "#64748B",
    letterSpacing: 0.4,
  },
  statSubLabel: {
    fontSize: 11,
    fontWeight: "800",
    color: "#64748B",
    letterSpacing: 0.4,
    marginBottom: 8,
  },
  statValue: { fontSize: 30, fontWeight: "900", color: "#1565C0" },
  statValueSmall: {
    fontSize: 18,
    fontWeight: "900",
    color: "#1565C0",
    marginTop: 4,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: "#0F172A" },
  seeAllText: { fontSize: 14, fontWeight: "700", color: "#1565C0" },
  waitingList: { gap: 10, marginBottom: 28 },
  patientCard: {
    height: 68,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingRight: 22,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  patientLeft: { flexDirection: "row", alignItems: "center" },
  riskIndicator: { width: 10, height: 42, borderRadius: 999, marginRight: 12 },
  patientTextBox: { flex: 1 },
  patientName: { fontSize: 15, fontWeight: "800", color: "#0F172A" },
  patientComplaint: { fontSize: 13, color: "#64748B", marginTop: 3 },
  patientTime: {
    fontSize: 13,
    fontWeight: "700",
    color: "#64748B",
    marginRight: 4,
  },
  primaryButton: {
    minHeight: 82,
    borderRadius: 22,
    backgroundColor: "#1565C0",
    paddingHorizontal: 20,
    paddingVertical: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#1565C0",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.24,
    shadowRadius: 14,
    elevation: 7,
    marginBottom: 14,
  },
  primaryButtonTitle: { color: "#FFFFFF", fontSize: 18, fontWeight: "900" },
  primaryButtonSubtitle: {
    color: "rgba(255,255,255,0.78)",
    fontSize: 13,
    marginTop: 5,
  },
  primaryButtonArrow: { color: "#FFFFFF", fontSize: 38, fontWeight: "300" },
  secondaryButton: {
    minHeight: 78,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingVertical: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#DCE6F2",
  },
  secondaryButtonTitle: { color: "#0F172A", fontSize: 16, fontWeight: "900" },
  secondaryButtonSubtitle: { color: "#64748B", fontSize: 13, marginTop: 5 },
  secondaryButtonArrow: { color: "#1565C0", fontSize: 34, fontWeight: "300" },
  waitingLoadingBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  waitingLoadingText: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: "600",
    color: "#64748B",
  },
  emptyWaitingBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  emptyWaitingTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 4,
  },
  emptyWaitingText: { fontSize: 13, lineHeight: 18, color: "#64748B" },
  menuOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.25)",
    justifyContent: "flex-start",
    alignItems: "flex-end",
    paddingTop: 100,
    paddingRight: 22,
  },
  menuCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    width: 230,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
    overflow: "hidden",
  },
  menuUserInfo: { padding: 16 },
  menuUserName: { fontSize: 15, fontWeight: "900", color: "#0F172A" },
  menuUserEmail: { fontSize: 12, color: "#64748B", marginTop: 3 },
  menuDivider: { height: 1, backgroundColor: "#E2E8F0" },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
  },
  menuItemDanger: { borderTopWidth: 1, borderTopColor: "#FEE2E2" },
  menuItemIcon: { fontSize: 16, color: "#475569" },
  menuItemIconDanger: { fontSize: 16, color: "#DC2626" },
  menuItemText: { fontSize: 15, fontWeight: "700", color: "#0F172A" },
  menuItemSub: { fontSize: 12, color: "#64748B", marginTop: 2 },
  menuItemTextDanger: { fontSize: 15, fontWeight: "700", color: "#DC2626" },
});
