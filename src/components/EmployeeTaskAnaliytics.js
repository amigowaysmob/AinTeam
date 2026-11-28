import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";

import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import CommonHeader from "./CommonHeader";

const dashboard = {
  performance: 94,
  completion: 87,
  productivity: "+12.6%",
};

const stats = [
  {
    title: "Completed Orders",
    value: "86",
    icon: "check-circle",
    color: "#22C55E",
  },
  {
    title: "Pending Orders",
    value: "14",
    icon: "clock",
    color: "#F59E0B",
  },
  {
    title: "Jewellery Repairs",
    value: "9",
    icon: "tool",
    color: "#3B82F6",
  },
  {
    title: "Customer Visits",
    value: "48",
    icon: "users",
    color: "#A855F7",
  },
];

const progress = [
  {
    title: "Gold Orders Delivered",
    value: 92,
    color: "#EAB308",
  },
  {
    title: "Repair Completion",
    value: 74,
    color: "#3B82F6",
  },
  {
    title: "Inventory Verification",
    value: 81,
    color: "#10B981",
  },
];

const activities = [
  "Gold necklace order delivered successfully",
  "Inventory stock verified for today's shift",
  "Customer ring repair completed",
  "Daily sales report submitted",
  "New jewellery stock received",
];

const TaskAnalytics = () => {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.container}>
      <CommonHeader
        title="Employee Analytics"
        onBackPress={() => navigation.goBack()}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        {/* Top Card */}

        <View style={styles.topCard}>
          <View>
            <Text style={styles.analyticsTitle}>Jewellery Store Dashboard</Text>

            <Text style={styles.analyticsSub}>
              Employee Performance Overview
            </Text>
          </View>

          <View style={styles.scoreCircle}>
            <Text style={styles.scoreValue}>{dashboard.performance}%</Text>

            <Text style={styles.scoreLabel}>Performance</Text>
          </View>
        </View>

        {/* Completion */}

        <View style={styles.completeCard}>
          <View>
            <Text style={styles.completeTitle}>Daily Task Completion</Text>

            <Text style={styles.completeValue}>{dashboard.completion}%</Text>
          </View>

          <MaterialCommunityIcons
            name="chart-donut"
            color={COLORS.primary}
            size={wp(16)}
          />
        </View>

        {/* Statistics */}

        <View style={styles.grid}>
          {stats.map((item) => (
            <View key={item.title} style={styles.statCard}>
              <View
                style={[
                  styles.iconContainer,
                  {
                    backgroundColor: `${item.color}20`,
                  },
                ]}>
                <Feather name={item.icon} color={item.color} size={22} />
              </View>

              <Text style={styles.statValue}>{item.value}</Text>

              <Text style={styles.statTitle}>{item.title}</Text>
            </View>
          ))}
        </View>

        {/* Progress */}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today's Progress</Text>

          {progress.map((item) => (
            <View key={item.title} style={{marginBottom: hp(2)}}>
              <View style={styles.row}>
                <Text style={styles.progressTitle}>{item.title}</Text>

                <Text style={styles.progressPercent}>{item.value}%</Text>
              </View>

              <View style={styles.progressBg}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${item.value}%`,
                      backgroundColor: item.color,
                    },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>

        {/* Productivity */}

        <View style={styles.productivity}>
          <View style={styles.row}>
            <View>
              <Text style={styles.productivityTitle}>
                Employee Productivity
              </Text>

              <Text style={styles.productivitySub}>
                Excellent Attendance & Performance
              </Text>
            </View>

            <Ionicons name="trending-up" color="#22C55E" size={34} />
          </View>

          <Text style={styles.productivityValue}>{dashboard.productivity}</Text>
        </View>

        {/* Recent Activity */}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activities</Text>

          {activities.map((item) => (
            <View key={item} style={styles.activityRow}>
              <View style={styles.dot} />

              <Text style={styles.activityText}>{item}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default TaskAnalytics;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F8FC",
  },

  content: {
    padding: wp(4),
    paddingBottom: hp(5),
  },

  topCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    padding: wp(5),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: hp(2),
  },

  analyticsTitle: {
    color: "#FFF",
    fontSize: wp(4.2),
    fontFamily: "Poppins_700Bold",
  },

  analyticsSub: {
    color: "#E8ECFF",
    marginTop: 4,
    fontSize: wp(3),
    fontFamily: "Poppins_400Regular",
  },

  scoreCircle: {
    width: wp(22),
    height: wp(22),
    borderRadius: wp(11),
    backgroundColor: "#FFFFFF20",
    justifyContent: "center",
    alignItems: "center",
  },

  scoreValue: {
    color: "#FFF",
    fontSize: wp(4.3),
    fontFamily: "Poppins_700Bold",
  },

  scoreLabel: {
    color: "#FFF",
    fontSize: wp(2.5),
    fontFamily: "Poppins_500Medium",
  },

  completeCard: {
    backgroundColor: "#FFF",
    borderRadius: 18,
    padding: wp(5),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: hp(2),
    elevation: 3,
  },

  completeTitle: {
    color: "#777",
    fontSize: wp(3),
    fontFamily: "Poppins_500Medium",
  },

  completeValue: {
    color: COLORS.primary,
    fontSize: wp(4),
    fontFamily: "Poppins_700Bold",
    marginTop: 3,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: hp(2),
  },

  statCard: {
    width: "48%",
    backgroundColor: "#FFF",
    borderRadius: 18,
    alignItems: "center",
    paddingVertical: hp(2.2),
    marginBottom: hp(1.6),
    elevation: 3,
  },

  iconContainer: {
    width: wp(14),
    height: wp(14),
    borderRadius: wp(7),
    justifyContent: "center",
    alignItems: "center",
    marginBottom: hp(1),
  },

  statValue: {
    fontSize: wp(4.2),
    color: "#111",
    fontFamily: "Poppins_700Bold",
  },

  statTitle: {
    marginTop: 2,
    textAlign: "center",
    color: "#666",
    fontSize: wp(2.8),
    fontFamily: "Poppins_500Medium",
  },

  section: {
    backgroundColor: "#FFF",
    borderRadius: 18,
    padding: wp(5),
    marginBottom: hp(2),
    elevation: 3,
  },

  sectionTitle: {
    fontSize: wp(3.6),
    fontFamily: "Poppins_700Bold",
    marginBottom: hp(2),
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  progressTitle: {
    fontSize: wp(3),
    fontFamily: "Poppins_500Medium",
  },
  progressPercent: {
    fontSize: wp(3),
    fontFamily: "Poppins_600SemiBold",
    color: "#666",
  },
  progressBg: {
    marginTop: hp(0.7),
    height: 8,
    backgroundColor: "#ECECEC",
    borderRadius: 10,
  },
  progressFill: {
    height: 8,
    borderRadius: 10,
  },
  productivity: {
    backgroundColor: "#FFF",
    borderRadius: 18,
    padding: wp(5),
    marginBottom: hp(2),
    elevation: 3,
  },
  productivityTitle: {
    fontSize: wp(3.5),
    fontFamily: "Poppins_700Bold",
  },
  productivitySub: {
    marginTop: 3,
    color: "#666",
    fontSize: wp(3),
    fontFamily: "Poppins_400Regular",
  },

  productivityValue: {
    marginTop: hp(1.5),
    color: "#22C55E",
    fontSize: wp(6),
    fontFamily: "Poppins_700Bold",
  },

  activityRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: hp(1.5),
  },

  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
    marginRight: wp(3),
  },

  activityText: {
    flex: 1,
    color: "#444",
    fontSize: wp(3),
    fontFamily: "Poppins_500Medium",
  },
});
