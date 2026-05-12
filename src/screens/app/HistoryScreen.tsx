import { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { AppStackParamList } from "../../types/navigation";
import { listTriagesHistory, TriageHistoryItem } from "../../database/triageRepository";

type Nav = StackNavigationProp<AppStackParamList, "History">;

const filters = ["Todos", "Vermelho", "Laranja", "Amarelo", "Verde", "Azul"];

const riskConfig = {
  Vermelho: {
    label: "EMERGÊNCIA",
    color: "#DC2626",
  },
  Laranja: {
    label: "MUITO URGENTE",
    color: "#F97316",
  },
  Amarelo: {
    label: "URGENTE",
    color: "#EAB308",
  },
  Verde: {
    label: "POUCO URGENTE",
    color: "#22C55E",
  },
  Azul: {
    label: "NÃO URGENTE",
    color: "#2563EB",
  },
  Pendente: {
    label: "PENDENTE",
    color: "#64748B",
  },
} as const;

type RiskConfigKey = keyof typeof riskConfig;

function isRiskConfigKey(value?: string | null): value is RiskConfigKey {
  return (
    value === "Vermelho" ||
    value === "Laranja" ||
    value === "Amarelo" ||
    value === "Verde" ||
    value === "Azul" ||
    value === "Pendente"
  );
}

function getRiskColor(item: TriageHistoryItem): RiskConfigKey {
  const color = item.finalColor || item.aiSuggestedColor;

  if (isRiskConfigKey(color)) {
    return color;
  }

  return "Pendente";
}

function getRiskConfig(color: RiskConfigKey) {
  return riskConfig[color] ?? riskConfig.Pendente;
}

function formatTime(createdAt?: string | null) {
  if (!createdAt) return "--:--";

  const normalized = String(createdAt).trim();

  const timePart = normalized.includes("T")
    ? normalized.split("T")[1]
    : normalized.split(" ")[1];

  if (!timePart) return "--:--";

  return timePart.slice(0, 5);
}

function formatDateGroup(createdAt?: string | null) {
  if (!createdAt) return "SEM DATA";

  const normalized = String(createdAt).trim();

  const datePart = normalized.includes("T")
    ? normalized.split("T")[0]
    : normalized.split(" ")[0];

  if (!datePart) return "SEM DATA";

  const [year, month, day] = datePart.split("-");

  if (!year || !month || !day) {
    return "SEM DATA";
  }

  return `${day}/${month}/${year}`;
}

function formatText(
  value?: string | number | null,
  fallback = "Não informado",
) {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  return String(value);
}

export default function HistoryScreen() {
  const navigation = useNavigation<Nav>();

  const [triages, setTriages] = useState<TriageHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("Todos");

  async function loadHistory() {
    try {
      setLoading(true);

      const data = await listTriagesHistory();

      setTriages(data ?? []);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Não foi possível carregar o histórico.";

      Alert.alert("Erro", message);
      setTriages([]);
    } finally {
      setLoading(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, []),
  );

  const filteredTriages = useMemo(() => {
    return triages.filter((item) => {
      const riskColor = getRiskColor(item);

      const matchesFilter =
        selectedFilter === "Todos" || riskColor === selectedFilter;

      const searchText = search.trim().toLowerCase();

      const patientName = String(item.patientName ?? "").toLowerCase();
      const chiefComplaint = String(item.chiefComplaint ?? "").toLowerCase();
      const itemId = String(item.id ?? "");

      const matchesSearch =
        !searchText ||
        patientName.includes(searchText) ||
        chiefComplaint.includes(searchText) ||
        itemId.includes(searchText);

      return matchesFilter && matchesSearch;
    });
  }, [triages, search, selectedFilter]);

  const groupedTriages = useMemo(() => {
    const groups: Record<string, TriageHistoryItem[]> = {};

    filteredTriages.forEach((item) => {
      const group = formatDateGroup(item.createdAt);

      if (!groups[group]) {
        groups[group] = [];
      }

      groups[group].push(item);
    });

    return Object.entries(groups);
  }, [filteredTriages]);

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
            <Text style={styles.title}>Histórico</Text>
            <Text style={styles.subtitle}>
              {triages.length} atendimento(s) registrados
            </Text>
          </View>
        </View>

        <TextInput
          style={styles.searchInput}
          placeholder="Buscar paciente, queixa ou código..."
          placeholderTextColor="#9CA3AF"
          value={search}
          onChangeText={setSearch}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContent}
          style={styles.filters}
        >
          {filters.map((filter) => {
            const selected = selectedFilter === filter;

            return (
              <TouchableOpacity
                key={filter}
                style={[
                  styles.filterButton,
                  selected && styles.filterButtonActive,
                ]}
                onPress={() => setSelectedFilter(filter)}
                activeOpacity={0.85}
              >
                <Text
                  style={[
                    styles.filterText,
                    selected && styles.filterTextActive,
                  ]}
                >
                  {filter}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#1565C0" />
          </View>
        ) : (
          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          >
            {filteredTriages.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyTitle}>
                  Nenhum atendimento encontrado
                </Text>
                <Text style={styles.emptyText}>
                  Faça uma nova triagem ou ajuste os filtros de busca.
                </Text>
              </View>
            ) : (
              groupedTriages.map(([date, items]) => (
                <View key={date} style={styles.group}>
                  <Text style={styles.groupTitle}>{date}</Text>

                  <View style={styles.groupCard}>
                    {items.map((item) => {
                      const riskColor = getRiskColor(item);
                      const config = getRiskConfig(riskColor);

                      return (
                        <TouchableOpacity
                          key={item.id}
                          style={styles.historyRow}
                          onPress={() =>
                            navigation.navigate("TriageDetails", {
                              triageId: item.id,
                            })
                          }
                          activeOpacity={0.86}
                        >
                          <View style={styles.rowMain}>
                            <View
                              style={[
                                styles.riskBar,
                                { backgroundColor: config.color },
                              ]}
                            />

                            <View style={styles.rowTextBox}>
                              <Text style={styles.patientName}>
                                {formatText(item.patientName)} #{item.id}
                              </Text>

                              <View style={styles.badgeRow}>
                                <View
                                  style={[
                                    styles.riskBadge,
                                    { backgroundColor: config.color },
                                  ]}
                                >
                                  <Text style={styles.riskBadgeText}>
                                    {config.label}
                                  </Text>
                                </View>

                                {item.reclassified === 1 && (
                                  <View style={styles.reclassifiedBadge}>
                                    <Text style={styles.reclassifiedBadgeText}>
                                      RECLASSIFICADO
                                    </Text>
                                  </View>
                                )}
                              </View>

                              <Text style={styles.complaint} numberOfLines={2}>
                                {formatText(item.chiefComplaint)}
                              </Text>
                            </View>
                          </View>

                          <Text style={styles.timeText}>
                            {formatTime(item.createdAt)}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        )}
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
    backgroundColor: "#F4F7FB",
    paddingHorizontal: 22,
    paddingTop: 16,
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
    fontSize: 27,
    fontWeight: "900",
    color: "#0F172A",
  },

  subtitle: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 3,
  },

  searchInput: {
    height: 54,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D8E2EF",
    paddingHorizontal: 16,
    fontSize: 15,
    color: "#0F172A",
    marginBottom: 14,
  },

  filters: {
    maxHeight: 44,
    marginBottom: 16,
  },

  filtersContent: {
    gap: 8,
    paddingRight: 22,
  },

  filterButton: {
    height: 38,
    paddingHorizontal: 15,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D8E2EF",
    justifyContent: "center",
    alignItems: "center",
  },

  filterButtonActive: {
    backgroundColor: "#1565C0",
    borderColor: "#1565C0",
  },

  filterText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#64748B",
  },

  filterTextActive: {
    color: "#FFFFFF",
  },

  loadingBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  list: {
    flex: 1,
  },

  listContent: {
    paddingBottom: 34,
  },

  group: {
    marginBottom: 20,
  },

  groupTitle: {
    fontSize: 13,
    fontWeight: "900",
    color: "#64748B",
    marginBottom: 10,
    letterSpacing: 0.4,
  },

  groupCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
  },

  historyRow: {
    minHeight: 92,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF2F7",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },

  rowMain: {
    flex: 1,
    flexDirection: "row",
  },

  riskBar: {
    width: 8,
    borderRadius: 999,
    marginRight: 12,
  },

  rowTextBox: {
    flex: 1,
  },

  patientName: {
    fontSize: 15,
    fontWeight: "900",
    color: "#0F172A",
  },

  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 7,
  },

  riskBadge: {
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },

  riskBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "900",
  },

  reclassifiedBadge: {
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
    backgroundColor: "#EAF2FF",
  },

  reclassifiedBadgeText: {
    color: "#1565C0",
    fontSize: 10,
    fontWeight: "900",
  },

  complaint: {
    fontSize: 13,
    color: "#64748B",
    lineHeight: 18,
    marginTop: 7,
  },

  timeText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#64748B",
    marginTop: 2,
  },

  emptyBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 22,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginTop: 20,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: "#0F172A",
    marginBottom: 6,
  },

  emptyText: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 19,
  },
});
