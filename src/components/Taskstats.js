// import { useNavigation } from "@react-navigation/native";
// import { useEffect, useRef, useState } from "react";
// import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
// import Icon from "react-native-vector-icons/MaterialIcons";
// import { useSelector } from "react-redux";
// import { COLORS } from "../../app/resources/colors";
// import { hp, wp } from "../../app/resources/dimensions";
// import { fetchData } from "./api/Api";

// const TaskStats = () => {
//   const navigation = useNavigation();
//   const [attendanceStats, setAttendanceStats] = useState([]);
//   const [loading, setLoading] = useState(true);

//   const profileDetails = useSelector(
//     (state) => state?.auth?.profileDetails?.data,
//   );

//   useEffect(() => {
//     if (profileDetails?.companyId) {
//       fetchAdminAttendanceStats();
//     }
//   }, [profileDetails]);

//   const fetchAdminAttendanceStats = async () => {
//     try {
//       setLoading(true);
//       const response = await fetchData("stats-overview", "POST", {
//         companyId: profileDetails?.companyId,
//         userid: profileDetails?.id,
//       });
//       if (response?.success && response?.data) {
//         const stats = response.data;
//         const statsList = [
//           {
//             id: 1,
//             title: "Completed",
//             value: stats.completed,
//             status: "completed",
//             icon: "task-alt",
//             color: COLORS?.primary,
//           },
//           {
//             id: 2,
//             title: "In Progress",
//             value: stats.in_progress,
//             status: "in_progress",
//             icon: "pending-actions",
//             color: COLORS?.primary,
//           },
//           {
//             id: 3,
//             title: "Moved To QC",
//             value: stats.moved_to_qc,
//             status: "moved_to_qc",
//             icon: "fact-check",
//             color: COLORS?.primary,
//           },
//           {
//             id: 4,
//             title: "Open Tasks",
//             value: stats.open_tasks,
//             status: "open_tasks",
//             icon: "assignment",

//             color: COLORS?.primary,
//           },
//           {
//             id: 5,
//             title: "Open Tickets",
//             value: stats.open_tickets,
//             status: "open_tickets",
//             icon: "confirmation-number",
//             color: COLORS?.primary,
//           },
//           {
//             id: 6,
//             title: "Rework",
//             value: stats.rework,
//             status: "rework",
//             icon: "replay",
//             color: COLORS?.primary,
//           },
//         ];
//         const formattedStats = statsList.filter(
//           (item) =>
//             item.value !== null &&
//             item.value !== undefined &&
//             item.value !== "",
//         );
//         setAttendanceStats(formattedStats);
//       } else {
//         setAttendanceStats([]);
//       }
//     } catch (error) {
//       console.error("stats API Error:", error);
//       setAttendanceStats([]);
//     } finally {
//       setLoading(false);
//     }
//   };
//   const onPressCard = (item) => {
//     navigation.navigate("TaskManagementAdmin", {
//       status: item.status,
//       title: item.title,
//     });
//   };

//   if (!loading && attendanceStats.length === 0) {
//     return null;
//   }
//   return (
//     <View style={styles.card}>
//       <Text style={styles.title}>Task Overview</Text>
//       {loading ? (
//         <View style={styles.row}>
//           {[1, 2, 3].map((item) => (
//             <SkeletonCard key={item} />
//           ))}
//         </View>
//       ) : (
//         <View style={styles.row}>
//           {attendanceStats.map((item, index) => {
//             const total = attendanceStats.length;
//             const remaining = total % 3;
//             const isLastRow = remaining !== 0 && index >= total - remaining;
//             const isTwoItemLastRow = isLastRow && remaining === 2;
//             const isOneItemLastRow = isLastRow && remaining === 1;
//             return (
//               <Pressable
//                 key={item.id}
//                 style={[
//                   styles.item,
//                   isTwoItemLastRow && styles.halfRowItem,
//                   isOneItemLastRow && styles.fullRowItem,
//                   {
//                     backgroundColor: item.color + "20",
//                     borderColor: item.color,
//                   },
//                 ]}
//                 onPress={() => onPressCard(item)}
//                 android_ripple={{
//                   color: "#E5E7EB",
//                   borderless: true,
//                 }}>
//                 <View
//                   style={[
//                     styles.iconContainer,
//                     {
//                       backgroundColor: item.color,
//                     },
//                   ]}>
//                   <Icon name={item.icon} size={wp(5)} color="#FFF" />
//                 </View>
//                 <Text style={styles.value}>{item.value}</Text>
//                 <Text style={styles.label}>{item.title}</Text>
//               </Pressable>
//             );
//           })}
//         </View>
//       )}
//     </View>
//   );
// };
// const SkeletonCard = () => {
//   const opacity = useRef(new Animated.Value(0.4)).current;
//   useEffect(() => {
//     Animated.loop(
//       Animated.sequence([
//         Animated.timing(opacity, {
//           toValue: 0.8,
//           duration: 700,
//           useNativeDriver: true,
//         }),
//         Animated.timing(opacity, {
//           toValue: 0.4,
//           duration: 700,
//           useNativeDriver: true,
//         }),
//       ]),
//     ).start();
//   }, []);

//   return (
//     <Animated.View style={[styles.item, styles.skeletonItem, {opacity}]}>
//       <View style={styles.skeletonCircle} />
//       <View style={styles.skeletonValue} />
//       <View style={styles.skeletonLabel} />
//     </Animated.View>
//   );
// };
// export default TaskStats;

// const styles = StyleSheet.create({
//   card: {
//     width: wp(94),
//     alignSelf: "center",
//     marginTop: hp(0.5),
//     backgroundColor: COLORS.white,
//     borderRadius: 5,
//     paddingVertical: hp(2),
//     paddingHorizontal: wp(3),
//     borderWidth: wp(0.2),
//     borderColor: "#ccc",
//   },

//   title: {
//     fontSize: wp(4.3),
//     fontFamily: "Poppins_600SemiBold",
//     color: "#222",
//     marginBottom: hp(2),
//   },

//   row: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     justifyContent: "space-between",
//   },

//   item: {
//     width: wp(27),
//     alignItems: "center",
//     paddingVertical: hp(1.2),
//     marginBottom: hp(1.5),
//     borderRadius: wp(1.5),
//     borderWidth: wp(0.4),
//   },

//   halfRowItem: {
//     width: "48%",
//   },

//   fullRowItem: {
//     width: "100%",
//   },
//   iconContainer: {
//     width: wp(10),
//     height: wp(10),
//     borderRadius: wp(5),
//     justifyContent: "center",
//     alignItems: "center",
//     marginBottom: hp(0.8),
//   },
//   value: {
//     fontSize: wp(4.5),
//     fontFamily: "Poppins_700Bold",
//     color: "#111827",
//   },
//   label: {
//     fontSize: wp(2.7),
//     color: "#000",
//     textAlign: "center",
//     marginTop: wp(1),
//     textShadowColor: "#111",
//     textShadowOffset: wp(0.1),
//     textShadowRadius: wp(0.1),
//   },
//   skeletonItem: {
//     backgroundColor: "#F3F4F6",
//     borderColor: "#E5E7EB",
//     paddingVertical: hp(2),
//   },
//   skeletonCircle: {
//     width: wp(12),
//     height: wp(12),
//     borderRadius: wp(6),
//     backgroundColor: "#D1D5DB",
//     marginBottom: hp(0.8),
//   },

//   skeletonValue: {
//     width: wp(8),
//     height: hp(2),
//     borderRadius: 5,
//     backgroundColor: "#D1D5DB",
//     marginBottom: hp(0.7),
//   },
//   skeletonLabel: {
//     width: wp(12),
//     height: hp(1.5),
//     borderRadius: 5,
//     backgroundColor: "#D1D5DB",
//   },
// });






import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useSelector } from "react-redux";

import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import { fetchData } from "./api/Api";

const TaskStats = () => {
  const navigation = useNavigation();

  const [attendanceStats, setAttendanceStats] = useState([]);
  const [loading, setLoading] = useState(true);

  const profileDetails = useSelector(
    (state) => state?.auth?.profileDetails?.data
  );

  useEffect(() => {
    if (profileDetails?.companyId) {
      fetchAdminAttendanceStats();
    }
  }, [profileDetails?.companyId, profileDetails?.id]);

  // GET TASK STATISTICS
  const fetchAdminAttendanceStats = async () => {
    try {
      setLoading(true);

      const response = await fetchData("stats-overview", "POST", {
        companyId: profileDetails?.companyId,
        userid: profileDetails?.id,
      });

      console.log("TASK STATS RESPONSE:", response);

      if (response?.success && response?.data) {
        const stats = response.data;

        const statsList = [
          {
            id: 1,
            title: "Completed",
            value: stats.completed,
            status: "completed",
            icon: "task-alt",
            color: "#287C25",
            light: "#E8F4E6",
          },
          {
            id: 2,
            title: "In Progress",
            value: stats.in_progress,
            status: "in_progress",
            icon: "sync",
            color: "#D99A12",
            light: "#FFF5DC",
          },
          {
            id: 3,
            title: "Moved to QC",
            value: stats.moved_to_qc,
            status: "moved_to_qc",
            icon: "verified",
            color: "#870D18",
            light: "#F9E9EA",
          },
          {
            id: 4,
            title: "Open Tasks",
            value: stats.open_tasks,
            status: "open_tasks",
            icon: "pending-actions",
            color: "#80601D",
            light: "#F8F0DF",
          },
          {
            id: 5,
            title: "Open Tickets",
            value: stats.open_tickets,
            status: "open_tickets",
            icon: "confirmation-number",
            color: "#00545A",
            light: "#E5F2F2",
          },
          {
            id: 6,
            title: "Rework Item",
            value: stats.rework,
            status: "rework",
            icon: "priority-high",
            color: "#C51B1B",
            light: "#FCEAEA",
          },
        ];

        setAttendanceStats(statsList);
      } else {
        setAttendanceStats([]);
      }
    } catch (error) {
      console.log("TASK STATS ERROR:", error);
      setAttendanceStats([]);
    } finally {
      setLoading(false);
    }
  };

  // CARD NAVIGATION
  const onPressCard = (item) => {
    navigation.navigate("TaskManagementAdmin", {
      status: item.status,
      title: item.title,
      refreshKey: Date.now(),
      forceRefresh: true,
    });
  };

  // VIEW MY TASKS
  const onViewMyTasks = () => {
    navigation.navigate("TaskManagementAdmin", {
      taskView: "my",
      title: "My Tasks",
      refreshKey: Date.now(),
      forceRefresh: true,
    });
  };

  // ASSIGNED TASKS
  const onAssignedTasks = () => {
    navigation.navigate("TaskManagementAdmin", {
      taskView: "assigned",
      title: "Assigned Tasks",
      refreshKey: Date.now(),
      forceRefresh: true,
    });
  };

  // CREATE TASK
  const onCreateTask = () => {
    navigation.navigate("CreateTask");
  };

  if (!loading && attendanceStats.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.headingRow}>
        <Text style={styles.heading}>Task Overview</Text>
        <View style={styles.headingLine} />
      </View>

      {/* LOADING */}
      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator
            size="large"
            color={COLORS.primary}
          />
        </View>
      ) : (
        <>
          {/* STATISTICS GRID */}
          <View style={styles.grid}>
            {attendanceStats.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => onPressCard(item)}
                style={({ pressed }) => [
                  styles.statCard,
                  pressed && styles.pressedCard,
                ]}
              >
                <View style={styles.cardTop}>
                  <View
                    style={[
                      styles.dot,
                      { backgroundColor: item.color },
                    ]}
                  />

                  <Icon
                    name={item.icon}
                    size={wp(5)}
                    color={item.color}
                  />
                </View>

                <Text style={styles.statValue}>
                  {String(item.value ?? 0).padStart(2, "0")}
                </Text>

                <Text
                  style={[
                    styles.statLabel,
                    { color: item.color },
                  ]}
                  numberOfLines={1}
                >
                  {item.title}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* VIEW MY TASKS AND ASSIGNED TASKS */}
         

          {/* CREATE TASK */}
         
        </>
      )}
    </View>
  );
};

export default TaskStats;

// STYLES
const styles = StyleSheet.create({
  container: {
    width: "100%",
    paddingHorizontal: wp(4.5),
    paddingTop: hp(1),
    paddingBottom: hp(1),
    // backgroundColor: "#FAF9F6",
  },

  headingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: hp(1.8),
  },

  heading: {
    fontSize: wp(5.6),
    color: "#211D1D",
    fontFamily: "Poppins_700Bold",
  },

  headingLine: {
    flex: 1,
    height: 2,
    marginLeft: wp(3),
    backgroundColor: "#D7B75C",
    opacity: 0.65,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  statCard: {
    width: "32%",
    minHeight: hp(11.5),
    backgroundColor: "#FFFFFF",
    borderRadius: wp(4),
    paddingHorizontal: wp(3),
    paddingVertical: hp(1.2),
    marginBottom: hp(1.2),
    justifyContent: "space-between",

    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  pressedCard: {
    opacity: 0.75,
    transform: [{ scale: 0.98 }],
  },

  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  dot: {
    width: wp(2.5),
    height: wp(2.5),
    borderRadius: wp(2),
  },

  statValue: {
    fontSize: wp(6.5),
    color: "#222222",
    fontFamily: "Poppins_700Bold",
    marginTop: hp(0.4),
  },

  statLabel: {
    fontSize: wp(3.2),
    fontFamily: "Poppins_600SemiBold",
    marginTop: hp(0.1),
  },

  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: hp(1),
    marginBottom: hp(1.8),
  },

  outlineButton: {
    width: "48.5%",
    height: hp(5.2),
    borderRadius: wp(2.5),
    borderWidth: 1.3,
    borderColor: "#852F70",
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  outlineText: {
    color: "#852F70",
    fontSize: wp(3.8),
    fontFamily: "Poppins_600SemiBold",
  },

  createButton: {
    width: "100%",
    height: hp(7.5),
    borderRadius: wp(4),
    backgroundColor: "#852F70",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: wp(2),

    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  createText: {
    color: "#FFFFFF",
    fontSize: wp(4.5),
    fontFamily: "Poppins_700Bold",
  },

  loadingBox: {
    height: hp(20),
    justifyContent: "center",
    alignItems: "center",
  },
});
