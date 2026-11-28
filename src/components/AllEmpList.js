import { useNavigation } from "@react-navigation/native";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useSelector } from "react-redux";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import CommonHeader from "./CommonHeader";
import { fetchData } from "./api/Api";
export default function AllEmployeeList() {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadMore, setLoadMore] = useState(false);
  const data = employees;
  useEffect(() => {
    if (profileDetails?.id) {
      fetchAllEmp(1, true);
    }
  }, [profileDetails, search]);
  const profileDetails = useSelector(
    (state) => state?.auth?.profileDetails?.data,
  );
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    console.log("Employees State:", employees);
    console.log("Employees Count:", employees.length);
  }, [employees]);
  const loadNextPage = () => {
    if (page < totalPages && !loadMore) {
      fetchAllEmp(page + 1);
    }
  };
  const onRefresh = () => {
    fetchAllEmp(1, true);
  };
  const renderFooter = () => {
    if (!loadMore) return null;

    return (
      <View
        style={{
          paddingVertical: 20,
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  };
  const fetchAllEmp = async (pageNo = 1, refresh = false) => {
    if (loading) return;
    try {
      setLoading(true);
      if (pageNo === 1) {
        setRefreshing(true);
      } else {
        setLoadMore(true);
      }
      const response = await fetchData("app-employee-list", "POST", {
        user_id: profileDetails.id,
        page: pageNo,
        limit: 20,
        search: search,
      });
      if (response?.success) {
        const list = response?.data?.employees || [];
        setEmployees((prev) =>
          refresh || pageNo === 1 ? list : [...prev, ...list],
        );
        setPage(response.data.pagination.page);
        setTotalPages(response.data.pagination.total_pages);
      }
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadMore(false);
    }
  };
  const initials = (name = "") =>
    name
      .trim()
      .split(" ")
      .filter(Boolean)
      .map((item) => item[0])
      .join("")
      .substring(0, 2)
      .toUpperCase();

  const renderItem = useCallback(
    ({ item }) => (
      <View style={styles.card}>
        <Pressable
          style={styles.row}
          onPress={() => {
            navigation.navigate("EmployeeProfile", { eId: item?.employee_id });
          }}
        >
          <View style={styles.avatar}>
            <Text style={styles.avatarTxt}>{initials(item.employee_name)}</Text>
          </View>
          <View style={styles.details}>
            <Text style={styles.name}>{item.employee_name}</Text>
            <Text style={styles.id}>{item?.employee_id}</Text>

            <View style={styles.bottom}>
              <View style={styles.chip}>
                <Text style={styles.chipTxt}>{item.department_name}</Text>
              </View>
              <View
                style={[
                  styles.status,
                  {
                    backgroundColor:
                      item.employee_status === "Active" ? "#E8F8EE" : "#FFECEC",
                  },
                ]}
              >
                <Text
                  style={{
                    color:
                      item.employee_status === "Active" ? "#149647" : "#D62828",
                    fontSize: wp(2.8),
                    fontWeight: "700",
                  }}
                >
                  {item.employee_status}
                </Text>
              </View>
            </View>
            <View style={styles.phoneRow}>
              <Ionicons name="call-outline" size={14} color="#777" />
              <Text style={styles.phone}>{item.mobile_number}</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#B0B0B0" />
        </Pressable>
        <View style={styles.buttonRow}>
          <Pressable
            style={[styles.actionButton, styles.profileButton]}
            onPress={() => {
              // console?.log(item?.employee_id, "itemitemitemitemitem");
              // navigation.navigate("EmployeeProfile", item?.employee_id);
              navigation.navigate("EmployeeProfile", {
                eId: item?.employee_id,
              });
            }}
          >
            <Ionicons
              name="person-outline"
              size={16}
              color="#FFF"
              style={{ marginRight: 5 }}
            />
            <Text style={styles.buttonText}>View Profile</Text>
          </Pressable>

          <Pressable
            style={[styles.actionButton, styles.earningButton]}
            onPress={() => navigation.navigate("MyEarnings")}
          >
            <Ionicons
              name="wallet-outline"
              size={wp(5)}
              color={COLORS?.primary}
              style={{ marginRight: 5 }}
            />
            <Text
              style={[
                styles.buttonText,
                {
                  color: COLORS?.primary,
                  textShadowRadius: wp(0.1),
                },
              ]}
            >
              View Earnings
            </Text>
          </Pressable>
        </View>
      </View>
    ),
    [navigation],
  );

  return (
    <View style={styles.container}>
      <CommonHeader
        title={t("Employee List")}
        showBackButton
        onBackPress={() => navigation.goBack()}
      />
      <View style={styles.search}>
        <Ionicons
          name="search-outline"
          size={20}
          color="#888"
          style={{ marginHorizontal: 10 }}
        />

        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search Employee..."
          placeholderTextColor="#999"
          style={styles.input}
        />
        {search !== "" && (
          <Pressable onPress={() => setSearch("")}>
            <Ionicons
              name="close"
              size={wp(6)}
              color="#000"
              style={{ marginHorizontal: wp(4) }}
            />
          </Pressable>
        )}
      </View>
      <FlatList
        ListEmptyComponent={() =>
          !loading && (
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
                paddingVertical: hp(10),
              }}
            >
              <Ionicons name="people-outline" size={70} color="#C7C7C7" />
              <Text
                style={{
                  marginTop: hp(2),
                  fontSize: wp(4.5),
                  color: "#666",
                  fontFamily: "Poppins_600SemiBold",
                }}
              >
                No Employees Found
              </Text>
            </View>
          )
        }
        data={employees}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        onEndReached={loadNextPage}
        onEndReachedThreshold={0.3}
        refreshing={refreshing}
        onRefresh={onRefresh}
        ListFooterComponent={renderFooter}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding: wp(4),
          paddingBottom: hp(4),
        }}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  search: {
    margin: wp(4),
    marginBottom: hp(0.5),
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    borderRadius: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  input: { flex: 1, height: hp(5.8), fontSize: wp(3.8), color: "#222" },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 10,
    padding: wp(3),
    marginBottom: hp(1.2),
    borderWidth: wp(0.3),
    borderColor: "#CCC",
  },
  row: { flexDirection: "row", alignItems: "center" },
  avatar: {
    width: wp(11),
    height: wp(11),
    borderRadius: wp(5.5),
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarTxt: { color: "#FFF", fontWeight: "700", fontSize: wp(3.8) },
  details: { flex: 1, marginHorizontal: 12 },
  name: { fontSize: wp(3.9), fontFamily: "Poppins_600SemiBold", color: "#222" },
  id: { fontSize: wp(3), color: "#777", marginTop: 2 },
  bottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
  },
  chip: {
    backgroundColor: "#F5E4B5",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  chipTxt: {
    fontSize: wp(2.8),
    color: "#9A6A00",
    fontFamily: "Poppins_600SemiBold",
  },
  status: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  phoneRow: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  phone: { marginLeft: 5, color: "#666", fontSize: wp(3) },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: hp(1.5),
  },
  actionButton: {
    flex: 1,
    height: hp(5),
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },
  profileButton: { backgroundColor: COLORS.primary, marginRight: wp(2) },
  earningButton: {
    backgroundColor: "#fff",
    marginLeft: wp(2),
    borderWidth: wp(0.2),
    borderColor: COLORS?.primary,
  },
  buttonText: { color: "#FFF", fontWeight: "700", fontSize: wp(3.2) },
  empty: { alignItems: "center", marginTop: hp(10) },
  emptyTxt: {
    marginTop: 12,
    fontSize: wp(4),
    color: "#999",
    fontWeight: "600",
  },
});
