import { useNavigation, useRoute } from "@react-navigation/native";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import CommonHeader from "../components/CommonHeader";
const STATUS_COLOR = {
  working: "#22C55E",
  break: "#F59E0B",
  lunch: "#F59E0B",
  meeting: "#6366F1",
  out: "#3B82F6",
  absent: "#EF4444",
  late: "#EF4444",
};

const BREAK_TYPE_ICON = {
  break: "free-breakfast",
  lunch: "restaurant",
  meeting: "groups",
};

const AdminEmployeeAttendanceDetail = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const employee = route?.params?.employee || {};
  const date = route?.params?.date;

  const statusColor = STATUS_COLOR[employee.statusKey] || "#9CA3AF";
  const percent = Math.min(Math.max(employee.workedPercent || 0, 0), 100);

  return (
    <View style={styles.container}>
      <CommonHeader title={employee.name || "Employee Details"}  showBackButton
        onBackPress={() => navigation.goBack()}/>

      <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.avatarWrap}>
          <Text style={styles.avatarInitial}>
            {employee.name?.charAt(0)?.toUpperCase() || "?"}
          </Text>
          {employee.isOnline ? <View style={styles.onlineDot} /> : null}
        </View>

        <Text style={styles.name}>{employee.name}</Text>
        <Text style={styles.empId}>{employee.employeeId}</Text>

        <View style={[styles.statusPill, { backgroundColor: statusColor + "20", borderColor: statusColor }]}>
          <Text style={[styles.statusText, { color: statusColor }]}>
            {employee.statusLabel}
          </Text>
        </View>

        {date ? <Text style={styles.dateText}>{date}</Text> : null}
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.cardTitle}>Worked Hours</Text>
          <Text style={styles.workedLabel}>{employee.workedLabel}</Text>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${percent}%`, backgroundColor: statusColor }]} />
        </View>

        <Text style={styles.progressSubtext}>
          {percent}% of {employee.shiftWorkingHours}h shift
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Timing</Text>

        <View style={styles.row}>
          <View style={styles.rowItem}>
            <Icon name="login" size={wp(4.5)} color="#6B7280" />
            <View style={styles.rowItemText}>
              <Text style={styles.rowLabel}>Login</Text>
              <Text style={styles.rowValue}>{employee.loginTime || "--"}</Text>
            </View>
          </View>

          <View style={styles.rowItem}>
            <Icon name="logout" size={wp(4.5)} color="#6B7280" />
            <View style={styles.rowItemText}>
              <Text style={styles.rowLabel}>Logout</Text>
              <Text style={styles.rowValue}>{employee.logoutTime || "--"}</Text>
            </View>
          </View>
        </View>

        {employee.isLate ? (
          <View style={styles.lateBanner}>
            <Icon name="warning" size={wp(4)} color="#EF4444" />
            <Text style={styles.lateText}>
              Late by {employee.lateByMinutes} minutes
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Break Summary</Text>

        <View style={styles.summaryGrid}>
          <View style={styles.summaryItem}>
            <Icon name={BREAK_TYPE_ICON.break} size={wp(5)} color="#F59E0B" />
            <Text style={styles.summaryValue}>{employee.breakTakenHours}h</Text>
            <Text style={styles.summaryLabel}>Break ({employee.breakTakenCount})</Text>
          </View>

          <View style={styles.summaryItem}>
            <Icon name={BREAK_TYPE_ICON.lunch} size={wp(5)} color="#F59E0B" />
            <Text style={styles.summaryValue}>{employee.lunchTakenHours}h</Text>
            <Text style={styles.summaryLabel}>Lunch ({employee.lunchTakenCount})</Text>
          </View>

          <View style={styles.summaryItem}>
            <Icon name={BREAK_TYPE_ICON.meeting} size={wp(5)} color="#6366F1" />
            <Text style={styles.summaryValue}>{employee.meetingTakenHours}h</Text>
            <Text style={styles.summaryLabel}>Meeting ({employee.meetingTakenCount})</Text>
          </View>
        </View>
      </View>

      {employee.breakBreakdown?.length > 0 ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Break Timeline</Text>

          {employee.breakBreakdown.map((b, index) => (
            <View key={index} style={styles.timelineRow}>
              <Icon
                name={BREAK_TYPE_ICON[b.type] || "schedule"}
                size={wp(4)}
                color="#6B7280"
              />
              <Text style={styles.timelineText}>
                {b.type} · {b.startTime} - {b.endTime || "ongoing"}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
      </ScrollView>
    </View>
  );
};

export default AdminEmployeeAttendanceDetail;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  content: {
    paddingHorizontal: wp(4),
    paddingVertical: hp(2.5),
  },

  header: {
    alignItems: "center",
    marginBottom: hp(2.5),
  },
  avatarWrap: {
    width: wp(18),
    height: wp(18),
    borderRadius: wp(9),
    backgroundColor: "#E0E7FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: hp(1.2),
  },
  avatarInitial: {
    fontSize: wp(7),
    fontFamily: "Poppins_600SemiBold",
    color: "#4338CA",
  },
  onlineDot: {
    position: "absolute",
    bottom: hp(0.4),
    right: wp(1),
    width: wp(4),
    height: wp(4),
    borderRadius: wp(2),
    backgroundColor: "#22C55E",
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  name: {
    fontSize: wp(5),
    fontFamily: "Poppins_600SemiBold",
    color: "#111827",
  },
  empId: {
    fontSize: wp(3.4),
    fontFamily: "Poppins_400Regular",
    color: "#6B7280",
    marginTop: 2,
  },
  statusPill: {
    marginTop: hp(1),
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.6),
    borderRadius: wp(4),
    borderWidth: 1,
  },
  statusText: {
    fontSize: wp(3.1),
    fontFamily: "Poppins_600SemiBold",
  },
  dateText: {
    marginTop: hp(0.8),
    fontSize: wp(3),
    fontFamily: "Poppins_400Regular",
    color: "#9CA3AF",
  },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: wp(4),
    marginBottom: hp(1.6),
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: wp(3.6),
    fontFamily: "Poppins_600SemiBold",
    color: "#111827",
    marginBottom: hp(1.2),
  },
  workedLabel: {
    fontSize: wp(3.4),
    fontFamily: "Poppins_500Medium",
    color: "#374151",
    marginBottom: hp(1.2),
  },

  progressTrack: {
    height: hp(1),
    borderRadius: hp(0.5),
    backgroundColor: "#F3F4F6",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: hp(0.5),
  },
  progressSubtext: {
    marginTop: hp(0.8),
    fontSize: wp(2.9),
    fontFamily: "Poppins_400Regular",
    color: "#9CA3AF",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  rowItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp(2),
    flex: 1,
  },
  rowItemText: {
    marginLeft: wp(1),
  },
  rowLabel: {
    fontSize: wp(2.9),
    fontFamily: "Poppins_400Regular",
    color: "#9CA3AF",
  },
  rowValue: {
    fontSize: wp(3.4),
    fontFamily: "Poppins_600SemiBold",
    color: "#111827",
    marginTop: 2,
  },

  lateBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp(2),
    marginTop: hp(1.5),
    backgroundColor: "#FEF2F2",
    borderRadius: 10,
    padding: wp(2.5),
  },
  lateText: {
    fontSize: wp(3.1),
    fontFamily: "Poppins_500Medium",
    color: "#EF4444",
  },

  summaryGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  summaryItem: {
    alignItems: "center",
    flex: 1,
  },
  summaryValue: {
    fontSize: wp(4),
    fontFamily: "Poppins_600SemiBold",
    color: "#111827",
    marginTop: hp(0.6),
  },
  summaryLabel: {
    fontSize: wp(2.8),
    fontFamily: "Poppins_400Regular",
    color: "#6B7280",
    marginTop: 2,
    textAlign: "center",
  },

  timelineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp(2),
    paddingVertical: hp(0.8),
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  timelineText: {
    fontSize: wp(3.1),
    fontFamily: "Poppins_400Regular",
    color: "#374151",
    textTransform: "capitalize",
  },
});