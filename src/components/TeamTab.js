import React from "react";
import { useTranslation } from "react-i18next";
import { FlatList, StyleSheet, Text, View } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";

import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";

const TeamTab = ({ teamList }) => {
  const { t } = useTranslation();

  return (
    <View style={styles.tabContent}>
      <View style={styles.sectionCard}>
        {/* <View style={styles.sectionHeader}>
          <Ionicons
            name="people-outline"
            size={wp(5)}
            color={COLORS.primary}
          />

          <Text style={styles.sectionTitle}>{t("team")}</Text>
        </View> */}

        {teamList.length > 0 ? (
          <FlatList
            data={teamList}
            scrollEnabled={false}
            keyExtractor={(item, index) => `${item}-${index}`}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            renderItem={({ item, index }) => (
              <View style={styles.teamCard}>
                <View style={styles.teamAvatar}>
                  <Text style={styles.teamAvatarText}>
                    {item?.charAt(0)?.toUpperCase()}
                  </Text>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.teamTitle}>{item}</Text>

                  <Text style={styles.teamSubtitle}>
                    {t("team_member")} {index + 1}
                  </Text>
                </View>

                <Ionicons name="chevron-forward" size={wp(5)} color="#999" />
              </View>
            )}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={wp(12)} color="#BDBDBD" />

            <Text style={styles.emptyText}>{t("no_team_found")}</Text>
          </View>
        )}
      </View>
    </View>
  );
};

export default React.memo(TeamTab);

const styles = StyleSheet.create({
  tabContent: {
    flex: 1,
  },

  sectionCard: {
    backgroundColor: "#FFF",
    borderRadius: wp(3),
    padding: wp(1),
    marginBottom: hp(2),
    borderWidth: 1,
    borderColor: "#ECECEC",
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: hp(1.5),
  },

  sectionTitle: {
    marginLeft: wp(2),
    fontSize: wp(4),
    color: "#222",
    fontFamily: "Poppins_600SemiBold",
  },

  separator: {
    height: 1,
    backgroundColor: "#F0F0F0",
  },

  teamCard: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: hp(1.4),
  },

  teamAvatar: {
    width: wp(12),
    height: wp(12),
    borderRadius: wp(6),
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: wp(3),
  },

  teamAvatarText: {
    color: "#FFF",
    fontFamily: "Poppins_700Bold",
    fontSize: wp(4),
  },

  teamTitle: {
    color: "#222",
    fontSize: wp(3.7),
    fontFamily: "Poppins_600SemiBold",
  },

  teamSubtitle: {
    marginTop: hp(0.3),
    color: "#888",
    fontSize: wp(3.1),
    fontFamily: "Poppins_400Regular",
  },

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: hp(5),
  },

  emptyText: {
    marginTop: hp(1.2),
    color: "#999",
    fontSize: wp(3.6),
    fontFamily: "Poppins_500Medium",
  },
});
