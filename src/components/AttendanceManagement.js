import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useSelector } from "react-redux";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import { fetchData } from "./api/Api";
const AttendanceManagement = () => {
  const navigation = useNavigation();
  const [attendanceStats, setAttendanceStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const profileDetails = useSelector(
    (state) => state?.auth?.profileDetails?.data,
  );
  useEffect(() => {
    if (profileDetails?.companyId) {
      fetchAdminAttendanceStats();
    }
  }, [profileDetails]);

  const fetchAdminAttendanceStats = async () => {
    try {
      setLoading(true);
      const response = await fetchData("admin/attendance-summary", "POST", {
        companyId: profileDetails?.companyId,
        userId: profileDetails?.id || "",
      });
      if (response?.stats && response?.success) {
        setAttendanceStats(response?.stats || []);
      } else {
        setAttendanceStats([]);
      }
    } catch (error) {
      console.error("attendance API Error:", error);
    } finally {
      setLoading(false);
    }
  };
  if (!loading && attendanceStats?.length === 0) {
    return null;
  }
  const onPressCard = (item) => {
    navigation.navigate("AdminAttendanceDetails", {
      status: item.status,
      title: item.title,
    });
  };
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Attendance Dashboard</Text>
      {loading ? (
        <View style={styles.row}>
          {[1, 2, 3, 4].map((item) => (
            <SkeletonCard key={item} />
          ))}
        </View>
      ) : (
        <View style={styles.row}>
          {attendanceStats.map((item) => (
            <Pressable
              key={item.id}
              style={[
                styles.item,
                {
                  backgroundColor: item.color + "20",
                  borderColor: item.color,
                },
              ]}
              onPress={() => onPressCard(item)}
              android_ripple={{
                color: "#E5E7EB",
                borderless: true,
              }}
            >
              <View
                style={[
                  styles.iconContainer,
                  {
                    backgroundColor: item.color,
                  },
                ]}
              >
                <Icon name={item.icon} size={wp(5)} color="#FFF" />
              </View>

              <Text style={styles.value}>{item.value}</Text>

              <Text style={styles.label}>{item.title}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
};
const SkeletonCard = () => {
  const opacity = new Animated.Value(0.4);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.8,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.4,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  return (
    <Animated.View style={[styles.item, styles.skeletonItem, { opacity }]}>
      <View style={styles.skeletonCircle} />
      <View style={styles.skeletonValue} />

      <View style={styles.skeletonLabel} />
    </Animated.View>
  );
};
export default AttendanceManagement;
const styles = StyleSheet.create({
  card: {
    width: wp(94),
    alignSelf: "center",
    marginTop: hp(2),
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingVertical: hp(2),
    paddingHorizontal: wp(3),
    borderWidth: wp(0.2),
    borderColor: "#ccc",
  },

  title: {
    fontSize: wp(4.3),
    fontFamily: "Poppins_600SemiBold",
    color: "#222",
    marginBottom: hp(2),
  },

  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  item: {
    width: wp(21),
    alignItems: "center",
    paddingVertical: hp(1.2),
    marginBottom: hp(2),
    borderRadius: wp(1),
    borderWidth: wp(0.4),
  },

  iconContainer: {
    width: wp(11),
    height: wp(11),
    borderRadius: wp(5.5),
    justifyContent: "center",
    alignItems: "center",
    marginBottom: hp(0.8),
  },

  value: {
    fontSize: wp(4.8),
    fontFamily: "Poppins_700Bold",
    color: "#111827",
  },

  label: {
    fontSize: wp(2.8),
    color: "#6B7280",
    textAlign: "center",
    marginTop: 2,
  },

  // Skeleton Styles
  skeletonItem: {
    backgroundColor: "#F3F4F6",
    borderColor: "#E5E7EB",
    paddingVertical: wp(4),
  },

  skeletonCircle: {
    width: wp(14),
    height: wp(14),
    borderRadius: wp(5.5),
    backgroundColor: "#D1D5DB",
    marginBottom: hp(0.8),
  },

  skeletonValue: {
    width: wp(8),
    height: hp(2),
    borderRadius: 5,
    backgroundColor: "#D1D5DB",
    marginBottom: hp(0.7),
  },

  skeletonLabel: {
    width: wp(12),
    height: hp(1.5),
    borderRadius: 5,
    backgroundColor: "#D1D5DB",
  },
});
