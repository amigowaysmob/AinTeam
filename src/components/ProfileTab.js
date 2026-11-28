import React from "react";
import { useTranslation } from "react-i18next";
import { FlatList, Image, StyleSheet, Text, View } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";

const ProfileTab = ({ profileDetails, infoData }) => {
  const { t } = useTranslation();
  const renderHeader = () => {
    return (
      <View style={styles.headerContainer}>
        <View style={styles.profileIconWrapper}>
          <Image
            source={{
              uri: profileDetails?.photo || "https://via.placeholder.com/200",
            }}
            style={styles.profileIcon}
          />
        </View>

        <View style={styles.headerContent}>
          <Text style={styles.name}>
            {profileDetails?.admin_name || profileDetails?.full_name || ""}
          </Text>

          <Text style={styles.employeeId}>
            {profileDetails?.employee_id || t("N/A")}
          </Text>

          {!!profileDetails?.designation_name && (
            <Text style={styles.designation}>
              {profileDetails.designation_name}
            </Text>
          )}
        </View>
      </View>
    );
  };

  const renderInfoRow = ({ item }) => (
    <View style={styles.infoRow}>
      <View style={styles.infoIconContainer}>
        <Ionicons name={item.icon} size={wp(5)} color={COLORS.primary} />
      </View>

      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{item.title}</Text>

        <Text style={styles.infoValue}>{item.value || t("N/A")}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.tabContent}>
      {renderHeader()}
      <View style={styles.sectionCard}>
        {/* <View style={styles.sectionHeader}>
          <Ionicons
            name="person-circle-outline"
            size={wp(5)}
            color={COLORS.primary}
          />
          <Text style={styles.sectionTitle}>{t("profile_info")}</Text>
        </View> */}
        <FlatList
          data={infoData}
          keyExtractor={(item, index) => `${item.title}-${index}`}
          renderItem={renderInfoRow}
          scrollEnabled={false}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      </View>

      {!!profileDetails?.address && (
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons
              name="location-outline"
              size={wp(5)}
              color={COLORS.primary}
            />

            <Text style={styles.sectionTitle}>{t("address")}</Text>
          </View>

          <Text style={styles.addressText}>{profileDetails.address}</Text>
        </View>
      )}
    </View>
  );
};
export default React.memo(ProfileTab);
const styles = StyleSheet.create({
  tabContent: {
    flex: 1,
  },
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: hp(2),
  },

  profileIconWrapper: {
    width: wp(18),
    height: wp(18),
    borderRadius: wp(9),
    borderWidth: 2,
    borderColor: COLORS.primary,
    padding: wp(1),
    overflow: "hidden",
    backgroundColor: "#FFF",
  },

  profileIcon: {
    width: "100%",
    height: "100%",
    borderRadius: wp(8),
  },

  headerContent: {
    flex: 1,
    marginLeft: wp(3),
  },

  name: {
    fontSize: wp(4.6),
    color: COLORS.primary,
    fontFamily: "Poppins_700Bold",
    textTransform: "capitalize",
  },

  employeeId: {
    marginTop: hp(0.5),
    fontSize: wp(3.5),
    color: "#666",
    fontFamily: "Poppins_500Medium",
  },

  designation: {
    marginTop: hp(0.5),
    fontSize: wp(3.3),
    color: "#888",
    fontFamily: "Poppins_400Regular",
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

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: hp(1),
    paddingHorizontal: wp(2),
  },
  infoIconContainer: {
    width: wp(11),
    height: wp(11),
    borderRadius: wp(5.5),
    backgroundColor: COLORS.primary + "12",
    justifyContent: "center",
    alignItems: "center",
  },

  infoContent: {
    flex: 1,
    marginLeft: wp(3),
  },

  infoLabel: {
    color: "#888",
    fontSize: wp(3),
    fontFamily: "Poppins_500Medium",
  },

  infoValue: {
    marginTop: hp(0.4),
    color: "#222",
    fontSize: wp(3.2),
    fontFamily: "Poppins_500Medium",
  },

  addressText: {
    color: "#555",
    lineHeight: hp(3),
    fontSize: wp(3.5),
    fontFamily: "Poppins_400Regular",
  },
});
