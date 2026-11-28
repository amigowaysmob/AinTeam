import { useNavigation, useRoute } from "@react-navigation/native";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import { fetchData } from "./api/Api";
import CommonHeader from "./CommonHeader";
import CustomSingleDatePickerModal from "./SingleDateSelect";
import TaskFilterSection from "./TaskFilterSection";
import TaskViewCard from "./TaskListCardView";
export default function TaskManagementAdmin() {
  const navigation = useNavigation();
  const profileDetails = useSelector(
    (state) => state?.auth?.profileDetails?.data,
  );
  const route = useRoute();
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(
    dayjs().format("YYYY-MM-DD"),
  );
  const TaskSkeleton = () => {
    return (
      <View style={styles.skeletonContainer}>
        {[1, 2, 3, 4].map((item) => (
          <View key={item} style={styles.skeletonCard}>
            {/* Header Row */}
            <View style={styles.skeletonHeader}>
              <View style={styles.skeletonAvatar} />

              <View style={styles.skeletonContent}>
                <View style={styles.skeletonTitle} />
                <View style={styles.skeletonSubTitle} />
              </View>
            </View>

            {/* Middle Content */}
            <View style={styles.skeletonRow}>
              <View style={styles.skeletonBox} />
              <View style={styles.skeletonBox} />
            </View>

            {/* Footer */}
            <View style={styles.skeletonFooter}>
              <View style={styles.skeletonSmallBox} />

              <View style={styles.skeletonSmallBox} />

              <View style={styles.skeletonSmallBox} />
            </View>
          </View>
        ))}
      </View>
    );
  };

  const [taskList, setTaskList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [expanded, setExpanded] = useState(null);
  const [selectedTab, setSelectedTab] = useState(
    route?.params?.status || "open",
  );
  const statusTabs = [
    {label: "Open", value: "open_tasks"},
    {label: "In Progress", value: "in_progress"},
    {label: "Moved To QC", value: "moved_to_qc"},
    {label: "Rework", value: "rework"},
    {label: "Completed", value: "completed"},
    {label: "Open Tickets", value: "open_tickets"},
  ];
  // Update tab when coming from navigation params
  useEffect(() => {
    if (route?.params?.status) {
      setSelectedTab(route.params.status);
      setPage(1);
    }
  }, [route?.params?.status]);
  useEffect(() => {
    fetchAdminTasks();
  }, [selectedTab, selectedDate, page]);
  useEffect(() => {
    console.log(route?.params, "route");
    fetchAdminTasks();
  }, [selectedTab, selectedDate, page]);

  // Search debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAdminTasks();
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchAdminTasks = async () => {
    try {
      setLoading(true);
      const response = await fetchData("employee-status-list", "POST", {
        employee_id: profileDetails?.id,
        search: search || null,
        tab: selectedTab,
        page: page,
        limit: 20,
        date: selectedDate,
      });
      // Alert.alert("", JSON.stringify(response, null, 2));
      if (response?.success) {
        setTaskList(response?.data || []);
        setTotalPages(response?.total_pages || 1);
      } else {
        setTaskList([]);
      }
    } catch (error) {
      console.log("Task API Error", error);
      setTaskList([]);
    } finally {
      setLoading(false);
    }
  };
  const onSelectTab = (tab) => {
    setSelectedTab(tab);
    setPage(1);
  };
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAdminTasks();
    setRefreshing(false);
  };

  const toggleCard = (id) => {
    setExpanded(expanded === id ? null : id);
  };

  const onDateChange = (date) => {
    const formattedDate = dayjs(date).format("YYYY-MM-DD");
    setSelectedDate(formattedDate);
    setPage(1);
    setShowDatePicker(false);
  };
  return (
    <SafeAreaView style={styles.container}>
      <CommonHeader
        title="Task List"
        showBackButton
        onBackPress={() => navigation.goBack()}
      />
      <TaskFilterSection
        statusTabs={statusTabs}
        selectedTab={selectedTab}
        onSelectTab={onSelectTab}
        search={search}
        setSearch={setSearch}
        setShowDatePicker={setShowDatePicker}
        selectedDate={selectedDate}
        dayjs={dayjs}
      />
      {loading ? (
        <TaskSkeleton />
      ) : (
        <FlatList
          data={taskList}
          keyExtractor={(item) => item._id}
          renderItem={({item}) => (
            <TaskViewCard
              item={item}
              expanded={expanded}
              toggleCard={toggleCard}
            />
          )}
          contentContainerStyle={
            taskList.length === 0 ? styles.emptyContainer : styles.listContainer
          }
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshing={refreshing}
          onRefresh={onRefresh}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No Task Found</Text>
          }
        />
      )}

      {showDatePicker && (
        <CustomSingleDatePickerModal
          disablePastDates={false}
          restrictFeatureDate={true}
          visible={showDatePicker}
          initialDate={selectedDate ? dayjs(selectedDate) : new Date()}
          onClose={() => setShowDatePicker(false)}
          onConfirm={onDateChange}
        />
      )}
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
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
  skeletonContainer: {
    padding: 15,
  },

  skeletonCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 15,
    marginBottom: 15,

    elevation: 2,

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  skeletonHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  skeletonAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#DDE5EE",
  },

  skeletonContent: {
    marginLeft: 15,
    flex: 1,
  },

  skeletonTitle: {
    height: 15,
    width: "65%",
    backgroundColor: "#DDE5EE",
    borderRadius: 8,
  },

  skeletonSubTitle: {
    height: 12,
    width: "40%",
    backgroundColor: "#DDE5EE",
    borderRadius: 8,
    marginTop: 10,
  },

  skeletonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },

  skeletonBox: {
    height: 35,
    width: "45%",
    backgroundColor: "#DDE5EE",
    borderRadius: 10,
  },

  skeletonFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },

  skeletonSmallBox: {
    height: 28,
    width: 70,
    backgroundColor: "#DDE5EE",
    borderRadius: 15,
  },

  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: "#222",
  },

  tab: {
    paddingHorizontal: 16,
    paddingVertical: wp(1.5),
    backgroundColor: "#FFFFFF",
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

  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContainer: {
    padding: 15,
    paddingBottom: 30,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    color: "#999",
    fontSize: 15,
  },
});
