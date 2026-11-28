import React from "react";
import { useTranslation } from "react-i18next";
import { FlatList, StyleSheet, Text, View } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";

import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";

const AssetsTab = ({ assets = [] }) => {
  const { t } = useTranslation();

  return (
    <View style={styles.tabContent}>
      <View style={styles.sectionCard}>
        {/* <View style={styles.sectionHeader}>
          <Ionicons
            name="cube-outline"
            size={wp(5)}
            color={COLORS.primary}
          />
          <Text style={styles.sectionTitle}>
            {t("assets_management")}
          </Text>
        </View> */}

        {assets.length > 0 ? (
          <FlatList
            data={assets}
            scrollEnabled={false}
            keyExtractor={(item, index) => `${item.asset_id}-${index}`}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            renderItem={({ item }) => (
              <View style={styles.assetCard}>
                <View style={styles.assetIcon}>
                  <Ionicons name="cube" size={wp(5)} color={COLORS.primary} />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.assetTitle}>{item.asset_name}</Text>

                  <Text style={styles.assetSubtitle}>ID : {item.asset_id}</Text>

                  <Text style={styles.assetSubtitle}>{item.serial_no}</Text>
                </View>

                <View
                  style={[
                    styles.assetStatus,
                    {
                      backgroundColor:
                        item.status === "Assigned" ? "#DCFCE7" : "#FEE2E2",
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: item.status === "Assigned" ? "#15803D" : "#DC2626",
                      fontFamily: "Poppins_500Medium",
                    }}
                  >
                    {item.status}
                  </Text>
                </View>
              </View>
            )}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="cube-outline" size={wp(12)} color="#BDBDBD" />

            <Text style={styles.emptyText}>{t("no_assets_found")}</Text>
          </View>
        )}
      </View>
    </View>
  );
};

export default React.memo(AssetsTab);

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

  assetCard: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: hp(1.5),
  },

  assetIcon: {
    width: wp(12),
    height: wp(12),
    borderRadius: wp(6),
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.primary + "15",
    marginRight: wp(3),
  },

  assetTitle: {
    fontSize: wp(3.7),
    color: "#222",
    fontFamily: "Poppins_600SemiBold",
  },

  assetSubtitle: {
    marginTop: hp(0.3),
    fontSize: wp(3.1),
    color: "#777",
    fontFamily: "Poppins_400Regular",
  },

  assetStatus: {
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.6),
    borderRadius: wp(5),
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
