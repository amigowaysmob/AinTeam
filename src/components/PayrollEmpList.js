import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import {
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import CommonHeader from "./CommonHeader";
const payrollData = [
  {
    id: "1",
    month: "January 2025",
    salary: "₹48,500",
    payDate: "31 Jan 2025",
    status: "Paid",
    monthValue: "2025",
  },
  {
    id: "2",
    month: "February 2025",
    salary: "₹48,500",
    payDate: "28 Feb 2025",
    status: "Paid",
    monthValue: "2025",
  },
  {
    id: "3",
    month: "March 2025",
    salary: "₹48,500",
    payDate: "31 Mar 2025",
    status: "Paid",
    monthValue: "2025",
  },
  {
    id: "4",
    month: "April 2025",
    salary: "₹48,500",
    payDate: "30 Apr 2025",
    status: "Paid",
    monthValue: "2025",
  },
  {
    id: "5",
    month: "May 2025",
    salary: "₹48,500",
    payDate: "31 May 2025",
    status: "Pending",
    monthValue: "2025",
  },
];

const PayrollList = () => {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.container}>
      <CommonHeader title="Payroll" onBackPress={() => navigation.goBack()} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {payrollData.map((item) => (
          <Pressable
            key={item.id}
            style={styles.card}
            onPress={() => navigation?.navigate("PayrollMonthLog", item)}>
            <View style={styles.topRow}>
              <View>
                <Text style={styles.month}>{item.month}</Text>
                <Text style={styles.date}>Pay Date : {item.payDate}</Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor:
                      item.status === "Paid" ? "#E8F8EE" : "#FFF3E0",
                  },
                ]}>
                <Text
                  style={[
                    styles.statusText,
                    {
                      color: item.status === "Paid" ? "#16A34A" : "#F59E0B",
                    },
                  ]}>
                  {item.status}
                </Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.bottomRow}>
              <View>
                <Text style={styles.label}>Net Salary</Text>
                <Text style={styles.amount}>{item.salary}</Text>
              </View>
              <TouchableOpacity style={styles.downloadBtn}>
                <Feather name="download" size={16} color="#fff" />
                <Text style={styles.downloadText}>Payslip</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};
export default PayrollList;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F6F9",
  },
  scrollContent: {padding: wp(4), paddingBottom: hp(4)},
  summaryCard: {
    backgroundColor: "#fff",
    borderRadius: wp(5),
    alignItems: "center",
    paddingVertical: hp(3),
    marginBottom: hp(2),
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },

  salaryIcon: {
    width: wp(18),
    height: wp(18),
    borderRadius: wp(9),
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.primary + "15",
    marginBottom: hp(1),
  },
  summaryTitle: {
    fontSize: wp(3),
    color: "#6B7280",
    fontFamily: "Poppins_500Medium",
  },
  salaryAmount: {
    marginTop: hp(0.5),
    fontSize: wp(4),
    color: COLORS.primary,
    fontFamily: "Poppins_700Bold",
  },
  summarySub: {
    marginTop: hp(0.5),
    fontSize: wp(2.1),
    color: "#9CA3AF",
    fontFamily: "Poppins_400Regular",
  },
  sectionTitle: {
    fontSize: wp(2),
    fontFamily: "Poppins_600SemiBold",
    color: "#111827",
    marginBottom: hp(1.5),
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: wp(1),
    padding: wp(3),
    marginBottom: hp(0.8),
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  month: {
    fontSize: wp(3.5),
    color: "#111827",
    fontFamily: "Poppins_600SemiBold",
  },
  date: {
    marginTop: hp(0.3),
    fontSize: wp(2.8),
    color: "#6B7280",
    fontFamily: "Poppins_400Regular",
  },
  statusBadge: {
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.6),
    borderRadius: wp(5),
  },
  statusText: {fontSize: wp(2.2), fontFamily: "Poppins_600SemiBold"},
  divider: {
    height: 1,
    backgroundColor: "#ECECEC",
    marginVertical: hp(1.5),
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontSize: wp(2.5),
    color: "#6B7280",
    fontFamily: "Poppins_400Regular",
  },
  amount: {
    marginTop: hp(0.3),
    fontSize: wp(3),
    color: COLORS.primary,
    fontFamily: "Poppins_700Bold",
  },

  downloadBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primary,
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.5),
    borderRadius: wp(1),
  },
  downloadText: {
    color: "#fff",
    marginLeft: wp(2),
    fontSize: wp(2.2),
    fontFamily: "Poppins_500Medium",
  },
});
