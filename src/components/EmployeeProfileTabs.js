import { useNavigation } from "@react-navigation/native";
import React, { useEffect, useRef } from "react";
import { Pressable, ScrollView, StyleSheet, Text } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";

const TAB_WIDTH = wp(28); // approximate width of each tab
const EmployeeProfileTabs = ({ tabs, selectedTab, onTabChange, employee }) => {
  const scrollRef = useRef(null);
  const navigation = useNavigation();

   const handlePress = (item, index) => {
    if (item?.label == "Payroll") {
      navigation?.navigate("PayrollEmpList", employee);
      return;
    }
    onTabChange(item.key);
    scrollRef.current?.scrollTo({
      x: Math.max(0, index * TAB_WIDTH - wp(1)),
      animated: true,
    });
  };

  useEffect(() => {
    const index = tabs.findIndex((item) => item.key === selectedTab);
    if (index !== -1) {
      scrollRef.current?.scrollTo({
        x: Math.max(0, index * TAB_WIDTH - wp(10)),
        animated: true,
      });
    }
  }, [selectedTab, tabs]);
  useEffect(() => {
    const index = tabs.findIndex((item) => item.label === selectedTab);
    if (index !== -1) {
      scrollRef.current?.scrollTo({
        x: Math.max(0, index * TAB_WIDTH - wp(10)), // adjust offset as needed
        animated: true,
      });
    }
  }, [selectedTab, tabs]);

  return (
    <ScrollView
      ref={scrollRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.tabs}
    >
            {tabs.map((item, index) => {
        const isActive = selectedTab === item.key;   // was item.label

        return (
          <Pressable
            key={item.key}
            style={[styles.tab, isActive && styles.activeTab]}
            onPress={() => handlePress(item, index)}
          >
            <Ionicons
              name={item.icon}
              size={wp(4)}
              color={isActive ? "#fff" : COLORS.primary}
              style={styles.tabIcon}
            />

            <Text style={[styles.tabText, isActive && styles.activeText]}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  tabs: {
    paddingHorizontal: wp(4),
    paddingVertical: hp(2),
  },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: wp(4),
    height: hp(4.6),
    backgroundColor: "#fff",
    borderRadius: wp(2),
    marginRight: wp(3),
    marginBottom: wp(4),
    elevation: 2,
  },
  activeTab: {
    backgroundColor: COLORS.primary,
  },
  tabIcon: {
    marginRight: wp(1.5),
  },
  tabText: {
    color: "#555",
    fontSize: wp(3.5),
    fontFamily: "Poppins_400Regular",
    lineHeight: wp(7),
  },
  activeText: {
    color: "#fff",
  },
});

export default React.memo(EmployeeProfileTabs);
