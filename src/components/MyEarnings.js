import { useNavigation } from "@react-navigation/native";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { FlatList, StyleSheet, Text, TextInput, View } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";

import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import CommonHeader from "./CommonHeader";

const earningsData = [
  {
    id: "1",
    month: "January 2025",
    salary: 25000,
    incentive: 2500,
    date: "31 Jan 2025",
    status: "Paid",
  },
  {
    id: "2",
    month: "February 2025",
    salary: 24800,
    incentive: 2200,
    date: "28 Feb 2025",
    status: "Paid",
  },
  {
    id: "3",
    month: "March 2025",
    salary: 26300,
    incentive: 3100,
    date: "31 Mar 2025",
    status: "Pending",
  },
];

const formatCurrency = (value) => `₹${value.toLocaleString("en-IN")}`;

export default function MyEarnings() {
  const navigation = useNavigation();
  const { t } = useTranslation();

  const [search, setSearch] = useState("");

  const filteredData = useMemo(() => {
    return earningsData.filter((item) =>
      `${item.month} ${item.status}`
        .toLowerCase()
        .includes(search.toLowerCase()),
    );
  }, [search]);

  const summary = useMemo(() => {
    const total = earningsData.reduce(
      (sum, item) => sum + item.salary + item.incentive,
      0,
    );

    const pending = earningsData
      .filter((item) => item.status === "Pending")
      .reduce((sum, item) => sum + item.salary + item.incentive, 0);

    const latest = earningsData[earningsData.length - 1];

    return {
      total,
      pending,
      thisMonth: latest.salary + latest.incentive,
    };
  }, []);
  const renderCard = ({ item }) => {
    const isPaid = item.status === "Paid";
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.month}>{item.month}</Text>
            <Text style={styles.date}>{item.date}</Text>
          </View>

          <View
            style={[
              styles.badge,
              {
                backgroundColor: isPaid ? "#E7F8EF" : "#FFF3E7",
              },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                {
                  color: isPaid ? "#1E9E59" : "#F39C12",
                },
              ]}
            >
              {item.status}
            </Text>
          </View>
        </View>

        <View style={styles.line} />

        <View style={styles.infoRow}>
          <View style={styles.infoBox}>
            <Ionicons name="cash-outline" size={20} color={COLORS.primary} />
            <Text style={styles.infoLabel}>Salary</Text>
            <Text style={styles.infoValue}>{formatCurrency(item.salary)}</Text>
          </View>

          <View style={styles.infoBox}>
            <Ionicons name="gift-outline" size={20} color="#FF9800" />
            <Text style={styles.infoLabel}>Incentive</Text>
            <Text style={styles.infoValue}>
              {formatCurrency(item.incentive)}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <CommonHeader
        title={t("My Earnings")}
        showBackButton
        onBackPress={() => navigation.goBack()}
      />

      <View style={styles.summaryContainer}>
        <View style={styles.totalCard}>
          <View style={{ marginRight: wp(4) }}>
            <Ionicons name="wallet" size={wp(8)} color="#FFF" />
          </View>
          <View>
            <Text style={styles.totalTitle}>Total Earnings</Text>
            <Text style={styles.totalAmount}>
              {formatCurrency(summary.total)}
            </Text>
          </View>
        </View>

        <View style={styles.smallRow}>
          <View style={styles.smallCard}>
            <Ionicons
              name="calendar-outline"
              size={24}
              color={COLORS.primary}
            />

            <Text style={styles.smallTitle}>This Month</Text>

            <Text style={styles.smallValue}>
              {formatCurrency(summary.thisMonth)}
            </Text>
          </View>

          <View style={styles.smallCard}>
            <Ionicons name="time-outline" size={24} color="#F39C12" />

            <Text style={styles.smallTitle}>Pending</Text>

            <Text style={[styles.smallValue, { color: "#F39C12" }]}>
              {formatCurrency(summary.pending)}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#888" />

        <TextInput
          placeholder="Search month..."
          placeholderTextColor="#999"
          value={search}
          onChangeText={setSearch}
          style={styles.input}
        />
      </View>

      <FlatList
        data={filteredData}
        keyExtractor={(item) => item.id}
        renderItem={renderCard}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="wallet-outline" size={70} color="#CCC" />

            <Text style={styles.emptyText}>No Earnings Found</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  summaryContainer: {
    paddingHorizontal: wp(4),
    paddingTop: hp(1),
  },

  totalCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: hp(1.5),
    alignItems: "center",
    marginBottom: hp(1),
    elevation: 3,
    flexDirection: "row",
    padding: wp(2),
  },

  totalTitle: {
    color: "#FFF",
    fontSize: wp(3),
    marginTop: wp(1),
    fontFamily: "Poppins_600SemiBold",
  },
  totalAmount: {
    color: "#FFF",
    fontSize: wp(5),
    marginTop: 3,
    fontFamily: "Poppins_600SemiBold",
  },

  smallRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  smallCard: {
    width: "48%",
    backgroundColor: "#FFF",
    borderRadius: 10,
    paddingVertical: hp(1.2),
    paddingHorizontal: wp(3),
    elevation: 2,
  },

  smallTitle: {
    fontSize: wp(3),
    color: "#777",
    marginTop: 5,
    fontFamily: "Poppins_600SemiBold",
  },

  smallValue: {
    marginTop: 2,
    fontSize: wp(4),
    fontWeight: "700",
    color: "#222",
    fontFamily: "Poppins_600SemiBold",
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    marginHorizontal: wp(4),
    marginVertical: hp(1),
    borderRadius: 10,
    paddingHorizontal: 12,
    elevation: 2,
  },

  input: {
    flex: 1,
    height: hp(5),
    marginLeft: 8,
    fontSize: wp(3.6),
    color: "#222",
    fontFamily: "Poppins_600SemiBold",
  },

  list: {
    paddingHorizontal: wp(4),
    paddingBottom: hp(3),
    flexGrow: 1,
    fontFamily: "Poppins_600SemiBold",
  },

  card: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: wp(3.5),
    marginBottom: hp(1),
    elevation: 2,
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    fontFamily: "Poppins_600SemiBold",
  },

  month: {
    fontSize: wp(3.8),
    fontWeight: "700",
    color: "#222",
  },

  date: {
    fontSize: wp(2.8),
    color: "#888",
    fontFamily: "Poppins_600SemiBold",

    marginTop: 2,
  },

  badge: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },

  badgeText: {
    fontSize: wp(2.8),
    fontWeight: "700",
    fontFamily: "Poppins_600SemiBold",
  },

  line: {
    height: 1,
    backgroundColor: "#EEE",
    marginVertical: hp(1),
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    fontFamily: "Poppins_600SemiBold",
  },
  infoBox: {
    flexDirection: "row",
    alignItems: "center",
  },
  infoLabel: {
    fontSize: wp(2.9),
    color: "#666",
    fontFamily: "Poppins_600SemiBold",
    marginLeft: wp(1),
    lineHeight: wp(6),
  },
  infoValue: {
    fontSize: wp(3.5),
    fontWeight: "700",
    color: "#222",
    fontFamily: "Poppins_600SemiBold",
    marginLeft: wp(1),
  },

  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: hp(10),
  },

  emptyText: {
    marginTop: 10,
    fontSize: wp(4),
    color: "#888",
    fontWeight: "600",
  },
});
