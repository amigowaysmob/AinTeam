import DateTimePicker from "@react-native-community/datetimepicker";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useCallback, useEffect, useRef, useState } from "react";
import {
    FlatList,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useSelector } from "react-redux";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import CommonHeader from "../components/CommonHeader";
import { fetchData } from "./api/Api";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "working", label: "Working" },
  { key: "break", label: "Break" },
  { key: "lunch", label: "Lunch" },
  { key: "meeting", label: "Meeting" },
  { key: "out", label: "Out" },
  { key: "late", label: "Late" },
  { key: "absent", label: "Absent" },
];

const STATUS_COLOR = {
  working: "#22C55E",
  break: "#F59E0B",
  lunch: "#F59E0B",
  meeting: "#6366F1",
  out: "#3B82F6",
  absent: "#EF4444",
  late: "#EF4444",
};

const toApiDate = (d) => {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const formatDisplayDate = (isoDate) => {
  if (!isoDate) return "Today";
  const d = new Date(isoDate);
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const AdminAttendanceDetails = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState(null); // Date object, null = today
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [counts, setCounts] = useState({});
  const [employees, setEmployees] = useState([]);
  const [responseDate, setResponseDate] = useState(null);
  const [loading, setLoading] = useState(true);

  const searchDebounce = useRef(null);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const profileDetails = useSelector(
    (state) => state?.auth?.profileDetails?.data,
  );

  useEffect(() => {
    searchDebounce.current && clearTimeout(searchDebounce.current);
    searchDebounce.current = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);
    return () => searchDebounce.current && clearTimeout(searchDebounce.current);
  }, [search]);

  const fetchEmployeeList = useCallback(async () => {
    if (!profileDetails?.companyId) return;
    try {
      setLoading(true);
      const response = await fetchData(
        "admin/attendance-employee-list",
        "POST",
        {
          companyId: profileDetails?.companyId,
          date: selectedDate ? toApiDate(selectedDate) : undefined,
          search: debouncedSearch,
          filter: activeFilter,
          page: 1,
          limit: 0,
        },
      );
      if (response?.success) {
        setCounts(response?.counts || {});
        setEmployees(response?.employees || []);
        setResponseDate(response?.date || null);
      } else {
        setCounts({});
        setEmployees([]);
      }
    } catch (error) {
      console.error("attendance employee list API Error:", error);
      setCounts({});
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  }, [profileDetails, selectedDate, debouncedSearch, activeFilter]);

  useEffect(() => {
    fetchEmployeeList();
  }, [fetchEmployeeList]);

  const onPressEmployee = (item) => {
    navigation.navigate("AdminEmployeeAttendanceDetail", {
      employee: item,
      date: responseDate,
    });
  };

  const onChangeDate = (event, picked) => {
    setShowDatePicker(Platform.OS === "ios");
    if (event?.type === "dismissed") return;
    if (picked) setSelectedDate(picked);
  };

  const clearDate = () => setSelectedDate(null);

 const renderFilterChip = ({ key, label }) => {
  const isActive = activeFilter === key;

  return (
    <Pressable
      style={[
        styles.chip,
        isActive && styles.chipActive,
      ]}
      onPress={() => setActiveFilter(key)}
    >
      <Text
        style={[
          styles.chipLabel,
          isActive && styles.chipLabelActive,
        ]}
      >
        {label}
      </Text>

      <Text
        style={[
          styles.chipCount,
          isActive && styles.chipLabelActive,
        ]}
      >
        {counts?.[key] ?? 0}
      </Text>
    </Pressable>
  );
};

  const renderEmployee = ({ item }) => {
    const statusColor = STATUS_COLOR[item.statusKey] || "#9CA3AF";
    return (
      <Pressable style={styles.card} onPress={() => onPressEmployee(item)}>
        <View style={styles.cardTop}>
          <View style={styles.avatarWrap}>
            <Text style={styles.avatarInitial}>
              {item.name?.charAt(0)?.toUpperCase() || "?"}
            </Text>
            {item.isOnline ? <View style={styles.onlineDot} /> : null}
          </View>

          <View style={styles.cardInfo}>
            <Text style={styles.empName}>{item.name}</Text>
            <Text style={styles.empId}>{item.employeeId}</Text>
          </View>

          <View style={[styles.statusPill, { backgroundColor: statusColor + "20", borderColor: statusColor }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>
              {item.statusLabel}
            </Text>
          </View>
        </View>

        <View style={styles.cardBottom}>
          <View style={styles.metaItem}>
            <Icon name="schedule" size={wp(3.6)} color="#6B7280" />
            <Text style={styles.metaText}>{item.workedLabel}</Text>
          </View>

          {item.isLate ? (
            <View style={styles.metaItem}>
              <Icon name="warning" size={wp(3.6)} color="#EF4444" />
              <Text style={[styles.metaText, { color: "#EF4444" }]}>
                Late by {item.lateByMinutes}m
              </Text>
            </View>
          ) : null}

          {item.loginTime ? (
            <View style={styles.metaItem}>
              <Icon name="login" size={wp(3.6)} color="#6B7280" />
              <Text style={styles.metaText}>{item.loginTime}</Text>
            </View>
          ) : null}
        </View>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <CommonHeader title="Attendance Details" showBackButton
        onBackPress={() => navigation.goBack()} />

      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Icon name="search" size={wp(4.5)} color="#9CA3AF" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search employee"
            placeholderTextColor="#9CA3AF"
            value={search}
            onChangeText={setSearch}
          />
          {search ? (
            <Pressable onPress={() => setSearch("")} hitSlop={8}>
              <Icon name="close" size={wp(4.5)} color="#9CA3AF" />
            </Pressable>
          ) : null}
        </View>

        <Pressable
          style={styles.dateBox}
          onPress={() => setShowDatePicker(true)}
        >
          <Icon name="event" size={wp(4.2)} color={COLORS.primary} />
          <Text style={styles.dateBoxText}>
            {formatDisplayDate(selectedDate ? toApiDate(selectedDate) : responseDate)}
          </Text>
        </Pressable>

        {selectedDate ? (
          <Pressable onPress={clearDate} hitSlop={8} style={styles.dateClear}>
            <Icon name="close" size={wp(4)} color="#9CA3AF" />
          </Pressable>
        ) : null}
      </View>

      {showDatePicker ? (
        <DateTimePicker
          value={selectedDate || new Date()}
          mode="date"
          maximumDate={new Date()}
          display={Platform.OS === "ios" ? "inline" : "default"}
          onChange={onChangeDate}
        />
      ) : null}

      <FlatList
  data={FILTERS}
  horizontal
  showsHorizontalScrollIndicator={false}
  keyExtractor={(item) => item.key}
  renderItem={({ item }) => renderFilterChip(item)}
  contentContainerStyle={styles.chipRow}
  style={styles.chipList}
  bounces={false}
  contentInset={{ left: 0, right: 0 }}
  automaticallyAdjustContentInsets={false}
/>

      <FlatList
        data={employees}
        keyExtractor={(item) => item.id}
        renderItem={renderEmployee}
        contentContainerStyle={styles.listContent}
        refreshing={loading}
        onRefresh={fetchEmployeeList}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyWrap}>
              <Text style={styles.emptyText}>No employees found</Text>
            </View>
          ) : null
        }
      />
    </View>
  );
};

export default AdminAttendanceDetails;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },

  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: wp(3),
    paddingTop: hp(1.5),
    gap: wp(2),
  },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: wp(2.5),
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: wp(3),
    height: hp(5.2),
    gap: wp(2),
  },
  searchInput: {
    flex: 1,
    fontSize: wp(3.4),
    fontFamily: "Poppins_400Regular",
    color: "#111827",
    padding: 0,
  },
  dateBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: wp(2.5),
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: wp(2.5),
    height: hp(5.2),
    gap: wp(1.5),
  },
  dateBoxText: {
    fontSize: wp(3.1),
    fontFamily: "Poppins_500Medium",
    color: "#374151",
  },
  dateClear: {
    padding: wp(1),
  },

chipList: {
  flexGrow: 0,
  backgroundColor: "#F9FAFB",
},

chipRow: {
  paddingLeft: wp(3),
  paddingRight: wp(3),
  paddingTop: hp(1.5),
  paddingBottom: hp(1.5),
  alignItems: "center",
},

chip: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  paddingHorizontal: wp(3),
  paddingVertical: hp(0.8),
  minHeight: hp(4),
  borderRadius: wp(5),
  backgroundColor: COLORS.white,
  borderWidth: 1,
  borderColor: "#E5E7EB",
  marginRight: wp(2),
},

chipActive: {
  backgroundColor: COLORS.primary || "#111827",
  borderColor: COLORS.primary || "#111827",
},

chipLabel: {
  fontSize: wp(3.3),
  fontFamily: "Poppins_500Medium",
  color: "#374151",
},

chipCount: {
  fontSize: wp(3.1),
  fontFamily: "Poppins_600SemiBold",
  color: "#6B7280",
  marginLeft: wp(1.5),
},
  chipLabelActive: {
    color: COLORS.white,
  },

  listContent: {
    paddingHorizontal: wp(3),
    paddingTop: hp(0.5),
    paddingBottom: hp(3),
  },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: wp(3.2),
    marginBottom: hp(1.4),
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarWrap: {
    width: wp(11),
    height: wp(11),
    borderRadius: wp(5.5),
    backgroundColor: "#E0E7FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: wp(3),
  },
  avatarInitial: {
    fontSize: wp(4.2),
    fontFamily: "Poppins_600SemiBold",
    color: "#4338CA",
  },
  onlineDot: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: wp(2.8),
    height: wp(2.8),
    borderRadius: wp(1.4),
    backgroundColor: "#22C55E",
    borderWidth: 1.5,
    borderColor: COLORS.white,
  },
  cardInfo: {
    flex: 1,
  },
  empName: {
    fontSize: wp(3.8),
    fontFamily: "Poppins_600SemiBold",
    color: "#111827",
  },
  empId: {
    fontSize: wp(3),
    fontFamily: "Poppins_400Regular",
    color: "#6B7280",
    marginTop: 2,
  },
  statusPill: {
    paddingHorizontal: wp(2.4),
    paddingVertical: hp(0.5),
    borderRadius: wp(4),
    borderWidth: 1,
  },
  statusText: {
    fontSize: wp(2.8),
    fontFamily: "Poppins_600SemiBold",
  },

  cardBottom: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: hp(1.2),
    gap: wp(4),
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp(1),
  },
  metaText: {
    fontSize: wp(3),
    fontFamily: "Poppins_400Regular",
    color: "#6B7280",
  },

  emptyWrap: {
    alignItems: "center",
    marginTop: hp(6),
  },
  emptyText: {
    fontSize: wp(3.4),
    fontFamily: "Poppins_400Regular",
    color: "#9CA3AF",
  },
});