import { useEffect, useRef } from "react";
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";

import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";

export default function TaskFilterSection({
  statusTabs,
  selectedTab,
  onSelectTab,
  search,
  setSearch,
  setShowDatePicker,
  selectedDate,
  dayjs,
}) {
  const scrollRef = useRef(null);
  const tabPositions = useRef({});

  // Focus selected tab when coming from previous screen
  useEffect(() => {
    const index = statusTabs.findIndex((item) => item.value === selectedTab);

    if (index !== -1) {
      setTimeout(() => {
        const position = tabPositions.current[index];

        if (position) {
          scrollRef.current?.scrollTo({
            x: position.x - 30,
            animated: true,
          });
        }
      }, 300);
    }
  }, [selectedTab, statusTabs]);

  const handleTabPress = (value, index) => {
    onSelectTab(value);

    setTimeout(() => {
      const position = tabPositions.current[index];

      if (position) {
        scrollRef.current?.scrollTo({
          x: position.x - 30,
          animated: true,
        });
      }
    }, 100);
  };

  return (
    <View style={styles.topSection}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabContainer}>
        {statusTabs.map((item, index) => (
          <Pressable
            key={item.value}
            onLayout={(event) => {
              tabPositions.current[index] = event.nativeEvent.layout;
            }}
            onPress={() => handleTabPress(item.value, index)}
            style={[
              styles.tab,
              selectedTab === item.value && styles.activeTab,
            ]}>
            <Text
              style={[
                styles.tabText,
                selectedTab === item.value && styles.activeTabText,
              ]}>
              {item.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.searchDateRow}>
        <View style={styles.searchBox}>
          <Icon name="search" size={22} color="#777" />

          <TextInput
            placeholder="Search task..."
            placeholderTextColor="#999"
            value={search}
            onChangeText={setSearch}
            style={styles.input}
          />

          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Icon name="close" size={22} color="#777" />
            </Pressable>
          )}
        </View>

        <Pressable
          style={styles.dateButton}
          onPress={() => setShowDatePicker(true)}>
          <Icon name="calendar-today" size={18} color={COLORS.primary} />

          <Text style={styles.dateText}>
            {dayjs(selectedDate).format("DD MMM")}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topSection: {
    backgroundColor: "#F8FAFC",
  },

  tabContainer: {
    paddingHorizontal: 15,
    paddingVertical: 8,
  },

  tab: {
    paddingHorizontal: 16,
    paddingVertical: wp(1.5),
    backgroundColor: "#fff",
    borderRadius: 25,
    marginRight: 10,
    elevation: 2,
  },

  activeTab: {
    backgroundColor: COLORS.primary,
  },

  tabText: {
    fontSize: wp(3.5),
    fontWeight: "600",
    color: "#555",
  },

  activeTabText: {
    color: "#fff",
  },

  searchDateRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: wp(2),
    marginVertical: 8,
    gap: wp(2),
  },

  searchBox: {
    width: "73%",
    height: hp(5.2),
    backgroundColor: "#fff",
    borderRadius: wp(2),
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    elevation: 3,
  },

  dateButton: {
    width: "25%",
    height: hp(5.2),
    backgroundColor: COLORS.primary + "22",
    borderRadius: wp(2),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  dateText: {
    marginLeft: 5,
    fontSize: wp(3),
    fontWeight: "600",
    color: "#333",
  },

  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: "#222",
  },
});
