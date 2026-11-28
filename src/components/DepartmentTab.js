import React from "react";
import { useTranslation } from "react-i18next";
import { FlatList, StyleSheet, Text, View } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
const DepartmentTab = ({ departmentList = [], teamList = [] }) => {
  const { t } = useTranslation();

  const renderDepartment = ({ item }) => (
    <View style={styles.departmentCard}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Ionicons name="business" size={26} color={COLORS.primary} />
        </View>

        <View style={styles.headerText}>
          <Text style={styles.departmentName}>{item}</Text>

          <Text style={styles.departmentLabel}>{t("department")}</Text>
        </View>
      </View>
      <View style={styles.divider} />
      <View>
        <View style={styles.teamHeader}>
          <Ionicons name="people" size={18} color={COLORS.primary} />
          <Text style={styles.teamTitle}>{t("teams")}</Text>
        </View>
        {teamList.length > 0 ? (
          <View style={styles.teamWrap}>
            {teamList.map((team, index) => (
              <View key={`${team}-${index}`} style={styles.teamChip}>
                <Text style={styles.teamChipText}>{`* ${team}`}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.noTeamContainer}>
            <Ionicons name="people-outline" size={18} color="#A0A0A0" />
            <Text style={styles.noTeamText}>{t("no_team_found")}</Text>
          </View>
        )}
      </View>
    </View>
  );
  return (
    <View style={styles.container}>
      {departmentList.length > 0 ? (
        <FlatList
          data={departmentList}
          renderItem={renderDepartment}
          keyExtractor={(item, index) => `${item}-${index}`}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIcon}>
            <Ionicons name="business-outline" size={60} color="#C5C5C5" />
          </View>
          <Text style={styles.emptyTitle}>{t("no_department_found")}</Text>
          <Text style={styles.emptySubTitle}>{t("please_add_department")}</Text>
        </View>
      )}
    </View>
  );
};
export default React.memo(DepartmentTab);
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  listContainer: {
    paddingBottom: hp(2),
  },
  departmentCard: {
    backgroundColor: "#FFF",
    marginBottom: hp(2),
    borderRadius: 20,
    padding: 18,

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
    alignItems: "center",
  },
  iconContainer: {
    width: 58,
    height: 58,
    borderRadius: 29,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.primary + "18",
  },
  headerText: {
    flex: 1,
    marginLeft: 14,
  },
  departmentName: {
    fontSize: wp(4.5),
    color: "#1E293B",
    fontFamily: "Poppins_600SemiBold",
  },
  departmentLabel: {
    marginTop: 2,
    fontSize: wp(3.2),
    color: "#888",
    fontFamily: "Poppins_400Regular",
  },
  divider: {
    height: 1,
    backgroundColor: "#ECECEC",
    marginVertical: 18,
  },
  teamHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  teamTitle: {
    marginLeft: 8,
    fontSize: wp(3.7),
    color: "#222",
    fontFamily: "Poppins_600SemiBold",
  },
  teamWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  teamChip: {},
  teamChipText: {
    color: COLORS.primary,
    fontSize: wp(5.2),
    fontFamily: "Poppins_500Medium",
    textTransform: "capitalize",
  },

  noTeamContainer: {
    flexDirection: "row",
    alignItems: "center",
  },

  noTeamText: {
    marginLeft: 8,
    color: "#8F8F8F",
    fontSize: wp(3.2),
    fontFamily: "Poppins_400Regular",
  },

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },

  emptyIcon: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "#F1F3F6",
    justifyContent: "center",
    alignItems: "center",
  },

  emptyTitle: {
    marginTop: 18,
    fontSize: wp(4.4),
    color: "#444",
    fontFamily: "Poppins_600SemiBold",
  },

  emptySubTitle: {
    marginTop: 6,
    fontSize: wp(3.3),
    color: "#999",
    textAlign: "center",
    fontFamily: "Poppins_400Regular",
  },
});
