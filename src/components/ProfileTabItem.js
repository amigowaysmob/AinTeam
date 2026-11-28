// ProfileTabItem.js
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
const ProfileTabBar = ({ tabs, selectedTab, onTabChange }) => {
  return (
    <View style={styles.tabContainer}>
      {tabs.map((tab) => {
        const active = selectedTab === tab.key;

        return (
          <TouchableOpacity
            key={tab.key}
            activeOpacity={0.85}
            onPress={() => onTabChange(tab.key)}
            style={[styles.tabButton, active && styles.activeTabButton]}
          >
            {active ? (
              <Text style={[styles.tabText, active && styles.activeTabText]}>
                {tab.title}
              </Text>
            ) : (
              <Ionicons name={tab.icon} size={wp(4.8)} color={COLORS.primary} />
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export default React.memo(ProfileTabBar);

const styles = StyleSheet.create({
  tabContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: hp(2),
    backgroundColor: "#F4F5F7",
    borderRadius: wp(3),
    padding: wp(1),
  },
  tabButton: {
    flex: 1,
    height: hp(5.3),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: wp(3),
  },
  activeTabButton: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    marginLeft: wp(1),
    color: "#666",
    fontFamily: "Poppins_500Medium",
    fontSize: wp(2.2),
    textTransform: "capitalize",
  },
  activeTabText: {
    color: "#FFFFFF",
    fontSize: wp(2.5),
    fontFamily: "Poppins_500Medium",
  },
});
