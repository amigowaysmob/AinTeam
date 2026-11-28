// import { useNavigation } from "@react-navigation/native";
// import { Pressable, StyleSheet, Text, View } from "react-native";
// import Feather from "react-native-vector-icons/Feather";
// import Ionicons from "react-native-vector-icons/Ionicons";
// import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
// import { COLORS } from "../../app/resources/colors";

// export default function QuickActions() {
//   const navigation = useNavigation();
//   const actions = [
//     {
//       title: "My Task",
//       icon: "clipboard-outline",
//       type: "ion",
//       screen: "My Task",
//     },
//     {
//       title: "Apply Leave",
//       icon: "add-circle-outline",
//       type: "ion",
//       screen: "LeaveManagement",
//     },
//     {
//       title: "Assigned Task",
//       icon: "people-outline",
//       type: "ion",
//       screen: "Assign Task",
//     },
// {
//   title: "Collection Areas",
//   icon: "map-outline",
//   type: "material",
//   screen: "CollectionAreas",
// },
//     {
//       title: "Attendance",
//       icon: "calendar-check",
//       type: "material",
//       screen: "AttendanceLog",
//     },
//     {
//   title: "payroll",
//   icon: "dollar-sign",
//   type: "feather",
//   screen: "Employeepayrollscreen",
// }
//   ];

//   const renderIcon = (item) => {
//     switch (item.type) {
//       case "ion":
//         return <Ionicons name={item.icon} size={18} color={COLORS.primary} />;

//       case "material":
//         return (
//           <MaterialCommunityIcons
//             name={item.icon}
//             size={18}
//             color={COLORS.primary}
//           />
//         );

//       case "feather":
//         return <Feather name={item.icon} size={18} color={COLORS.primary} />;

//       default:
//         return null;
//     }
//   };

//   return (
//     <View style={styles.container}>
//       {actions.map((item, index) => (
//         <Pressable
//           key={index}
//           style={styles.card}
//           onPress={() => navigation.navigate(item.screen)}>
//           <View style={styles.iconContainer}>{renderIcon(item)}</View>

//           <Text style={styles.title}>{item.title}</Text>
//         </Pressable>
//       ))}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     justifyContent: "space-between",
//     marginHorizontal: 15,
//     marginVertical: 10,
//   },

//   card: {
//     width: "29%",
//     paddingVertical: 10,
//     borderRadius: 10,
//     backgroundColor: "#fff",
//     alignItems: "center",
//     marginBottom: 8,
//     elevation: 2,
//     shadowColor: "#000",
//     shadowOpacity: 0.08,
//     shadowOffset: { width: 0, height: 1 },
//     shadowRadius: 3,
//   },

//   iconContainer: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//     backgroundColor: "#EEF4FF",
//     justifyContent: "center",
//     alignItems: "center",
//   },

//   title: {
//     marginTop: 4,
//     fontSize: 10,
//     fontWeight: "600",
//     color: "#333",
//     textAlign: "center",
//   },
// });
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";

export default function QuickActions({ items = [], onPress }) {
  return (
    <View style={styles.grid}>
      {items.map((item) => (
        <TouchableOpacity
          key={item.key}
          style={styles.card}
          activeOpacity={0.8}
          onPress={() => onPress?.(item)}
        >
          <View style={styles.ring}>
            <Ionicons name={item.icon} size={wp(5)} color={COLORS.primary} />
          </View>
          <Text style={styles.label} numberOfLines={2}>{item.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// const styles = StyleSheet.create({
//   grid: {
//     flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between",
//     paddingHorizontal: wp(4), marginTop: hp(2),
//   },
//   card: {
//     width: "31.5%", backgroundColor: COLORS.viewBackground,
//     borderRadius: wp(4), paddingVertical: hp(1), marginBottom: hp(1),
//     alignItems: "center", elevation: 2,
//     shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 2 },
//   },
//   ring: {
//     width: wp(13), height: wp(14), borderRadius: wp(7),
//     borderWidth: 2, borderColor: COLORS.accent,
//     alignItems: "center", justifyContent: "center", marginBottom: hp(1),
//   },
//   label: { color: COLORS.textPrimary, fontSize: wp(3.3), textAlign: "center", fontWeight: "500" },
// });


const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: wp(4),
    marginTop: hp(1.5),
  },

  card: {
    width: "31.5%",
    backgroundColor: COLORS.viewBackground,
    borderRadius: wp(3.5),
    paddingVertical: hp(0.7),
    marginBottom: hp(0.8),
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
  },

  ring: {
    width: wp(9),
    height: wp(9),
    borderRadius: wp(4.5),
    borderWidth: 1.5,
    borderColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: hp(0.5),
  },

  label: {
    color: COLORS.textPrimary,
    fontSize: wp(3),
    textAlign: "center",
    fontWeight: "500",
  },
});