import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Icon } from "react-native-elements";

import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";

const PunchCardView = ({
  status,
  loading,

  onPunch,
  onBreak,

  onRefresh,
  onLog,
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
     console .log("test",JSON.stringify(status,null,2))
    return () => clearInterval(timer);
  }, []);

  const handleRefresh = async () => {
    try {
      setRefreshing(true);

      await onRefresh?.();
    } finally {
      setRefreshing(false);
    }
  };

  const formatHours = (hours) => {
    if (!hours) return "0h 0m";

    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);

    return `${h}h ${m}m`;
  };

  // Live elapsed time since a break started, ticking off currentTime
  const formatElapsedMinutes = (startTime, now) => {
    if (!startTime) return "0m";

    const start = new Date(startTime);
    if (isNaN(start.getTime())) return "0m";

    const diffMs = now - start;
    if (diffMs <= 0) return "0m";

    const totalMinutes = Math.floor(diffMs / 60000);
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;

    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.date}>{currentTime.toDateString()}</Text>

            <Text style={styles.time}>
              {currentTime.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              })}
            </Text>
          </View>

          <View style={styles.headerRight}>
            <Pressable
              disabled={refreshing}
              onPress={handleRefresh}
              style={styles.refreshButton}
            >
              {refreshing ? (
                <ActivityIndicator size="small" color={COLORS.primary} />
              ) : (
                <Icon name="refresh" size={22} color={COLORS.primary} />
              )}
            </Pressable>

            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: status.is_punched_in ? "#E8F5E9" : "#FFEBEE",
                },
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: status.is_punched_in
                      ? "#43A047"
                      : "#E53935",
                  },
                ]}
              />

              <Text
                style={[
                  styles.statusText,
                  {
                    color: status.is_punched_in ? "#43A047" : "#E53935",
                  },
                ]}
              >
                {status.is_punched_in ? "Active" : "Offline"}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.infoRow}>
          <InfoItem label="Login" value={status.login_time} />

          <InfoItem label="Logout" value={status.logout_time} />

          <InfoItem
            label="Worked"
            value={formatHours(status.total_hours_worked)}
          />
        </View>

        <View style={styles.infoRow}>
          <InfoItem
            label="Break Taken"
            value={formatHours(status.total_break_hours)}
          />

          <InfoItem
            label="Shift"
            value={`${status.shift_working_hours ?? 0}h`}
          />
        </View>

        {/* Live "on break" banner */}
        {status.on_break && (
          <View style={styles.liveBreakBanner}>
            <Icon name="free-breakfast" size={16} color="#E65100" />
            <Text style={styles.liveBreakText}>
              On break • {formatElapsedMinutes(status.current_break_start, currentTime)} elapsed
            </Text>
          </View>
        )}

        {/* Daily break allowance summary */}
        <View style={styles.breakBox}>
          <View style={styles.breakHeaderRow}>
            <View style={styles.breakTitle}>
              <Icon name="free-breakfast" size={15} color={COLORS.primary} />
              <Text style={styles.label}>Break</Text>
            </View>

            {status.break_over_limit && (
              <View style={styles.overLimitBadge}>
                <Text style={styles.overLimitText}>Over limit</Text>
              </View>
            )}
          </View>

          <Text style={styles.value}>
            {status.break_minutes_used_today}/{status.daily_break_allowed_minutes} min used
            {status.break_overage_minutes > 0
              ? ` (+${status.break_overage_minutes} over)`
              : ""}
          </Text>

          <Text style={styles.breakSubValue}>
            {status.break_over_limit
              ? "Daily break limit reached"
              : `${status.break_minutes_remaining} min remaining today`}
          </Text>
        </View>

        {/* <Pressable
          disabled={loading}
          onPress={onPunch}
          style={[
            styles.punchButton,
            {
              backgroundColor: status.is_punched_in
                ? "#E53935"
                : COLORS.primary,

              opacity: loading ? 0.5 : 1,
            },
          ]}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Icon
                name={status.is_punched_in ? "logout" : "login"}
                color="#fff"
                size={20}
              />

              <Text style={styles.punchText}>
                {status.is_punched_in ? "Punch Out" : "Punch In"}
              </Text>
            </>
          )}
        </Pressable>

        <View style={styles.actionRow}>
          <ActionButton
            icon="free-breakfast"
            title={status.on_break ? "End Break" : "Start Break"}
            active={status.on_break}
            disabled={loading || !status.is_punched_in}
            onPress={onBreak}
          />
        </View> */}
        <View style={{ flexDirection: "row", gap: 10, marginTop: hp(2) }}>

          {/* Punch In */}
          <Pressable
            disabled={loading || status.is_punched_in}
            onPress={onPunch}
            style={[
              styles.punchButton,
              {
                flex: 1,
                backgroundColor: COLORS.primary,
                opacity: loading || status.is_punched_in ? 0.4 : 1,
              },
            ]}
          >
            <Icon name="login" color="#fff" size={20} />
            <Text style={styles.punchText}>Punch In</Text>
          </Pressable>

          {/* Punch Out */}
          <Pressable
            disabled={loading || !status.is_punched_in}
            onPress={onPunch}
            style={[
              styles.punchButton,
              {
                flex: 1,
                backgroundColor: "#E53935",
                opacity: loading || !status.is_punched_in ? 0.4 : 1,
              },
            ]}
          >
            <Icon name="logout" color="#fff" size={20} />
            <Text style={styles.punchText}>Punch Out</Text>
          </Pressable>

        </View>
        <View style={styles.actionRow}>

          {/* Start Break */}
          <ActionButton
            icon="free-breakfast"
            title="Start Break"
            active={false}
            disabled={loading || !status.is_punched_in || status.on_break}
            onPress={onBreak}
          />

          {/* End Break */}
          <ActionButton
            icon="stop"
            title="End Break"
            active={true}
            disabled={loading || !status.on_break}
            onPress={onBreak}
          />

        </View>

        <Pressable style={styles.logButton} onPress={onLog}>
          <Icon
            name="history"
            type="material"
            size={18}
            color={COLORS.primary}
          />

          <Text style={styles.logText}>Attendance Log</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
};

const InfoItem = ({ label, value }) => (
  <View style={styles.infoItemBox}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>{value || "--"}</Text>
  </View>
);

const ActionButton = ({ icon, title, active, disabled, onPress }) => (
  <Pressable
    disabled={disabled}
    onPress={onPress}
    style={[
      styles.actionButton,
      disabled && styles.disabledButton,
      active && styles.activeButton,
    ]}
  >
    {active ? (
      <View
        style={{
          width: wp(3),
          height: wp(3),
          backgroundColor: "red",
          borderRadius: wp(2),
          borderColor: "#fff",
          borderWidth: wp(0.3),
        }}
      ></View>
    ) : (
      <Icon name={icon} size={16} color={active ? "#fff" : COLORS.primary} />
    )}
    <Text style={[styles.actionText, active && styles.activeText]}>
      {title}
    </Text>
  </Pressable>
);

export default PunchCardView;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: wp(2),
    paddingVertical: hp(1),
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: wp(1),
    padding: wp(4),
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  date: {
    fontSize: wp(3),
    color: "#777",
    fontWeight: "600",
  },
  time: {
    marginTop: 2,
    fontSize: wp(4.5),
    color: COLORS.primary,
    fontWeight: "700",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.7),
    borderRadius: 20,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 10,
    marginRight: 6,
  },
  statusText: {
    fontSize: wp(3),
    fontWeight: "700",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginTop: hp(1.5),
  },
  label: {
    color: "#777",
    fontSize: wp(3),
  },
  value: {
    marginTop: 2,
    color: "#222",
    fontSize: wp(3.5),
    fontWeight: "700",
  },
  breakSubValue: {
    marginTop: 2,
    color: "#777",
    fontSize: wp(2.8),
  },
  punchButton: {
    marginTop: hp(2),
    height: hp(5.5),
    borderRadius: 30,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  infoItemBox: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "#F7F9FC",
    borderRadius: wp(1),
    paddingVertical: hp(0.8),
    marginHorizontal: wp(0.8),
  },
  punchText: {
    color: "#fff",
    fontSize: wp(4),
    fontWeight: "700",
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: hp(1.5),
  },
  actionButton: {
    flex: 0,
    minWidth: wp(45),
    marginHorizontal: 3,
    paddingVertical: hp(1),
    paddingHorizontal: wp(4),
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.primary,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
  },
  disabledButton: {
    opacity: 0.35,
  },
  activeButton: {
    backgroundColor: COLORS.primary,
  },
  actionText: {
    color: COLORS.primary,
    fontSize: wp(3),
    fontWeight: "600",
  },
  activeText: {
    color: "#fff",
  },
  breakBox: {
    marginTop: hp(1.5),
    backgroundColor: "#F7F9FC",
    borderRadius: 12,
    padding: wp(3),
  },
  breakHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  liveBreakBanner: {
    marginTop: hp(1.5),
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FFF3E0",
    borderRadius: 10,
    paddingVertical: hp(0.8),
    paddingHorizontal: wp(3),
  },
  liveBreakText: {
    color: "#E65100",
    fontSize: wp(3.2),
    fontWeight: "600",
  },
  overLimitBadge: {
    backgroundColor: "#FFEBEE",
    borderRadius: 20,
    paddingHorizontal: wp(2.5),
    paddingVertical: 2,
  },
  overLimitText: {
    color: "#E53935",
    fontSize: wp(2.6),
    fontWeight: "700",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  refreshButton: {
    width: 35,
    height: 35,
    borderRadius: 20,
    backgroundColor: "#F5F7FA",
    justifyContent: "center",
    alignItems: "center",
  },
  breakTitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  logButton: {
    marginTop: hp(1.5),
    paddingVertical: hp(1.2),
    borderRadius: 12,
    backgroundColor: "#F5F7FA",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  logText: {
    marginLeft: 8,
    color: COLORS.primary,
    fontSize: wp(3.5),
    fontWeight: "600",
  },
});