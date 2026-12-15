// // import { useNavigation } from "@react-navigation/native";
// // import React, { useEffect, useRef } from "react";
// // import {
// //   Animated, Image, Pressable, StyleSheet, Text, View,
// // } from "react-native";
// // import Ionicons from "react-native-vector-icons/Ionicons";
// // import { COLORS } from "../../app/resources/colors";
// // import { wp } from "../../app/resources/dimensions";
// // export default function ChatHeader({
// //   title = "",
// //   onBackPress,
// //   showBackButton = true,
// //   rightIconName,
// //   onRightIconPress,
// // }) {
// //   const navigation = useNavigation();
// //   const backScale = useRef(new Animated.Value(1)).current;
// //   const titleAnim = useRef(new Animated.Value(0)).current;
// //   useEffect(() => {
// //     Animated.timing(titleAnim, {
// //       toValue: 1,
// //       duration: 450,
// //       useNativeDriver: true,
// //     }).start();
// //   }, []);

// //   const handleBack = () => {
// //     Animated.sequence([
// //       Animated.timing(backScale, {
// //         toValue: 0.85,
// //         duration: 100,
// //         useNativeDriver: true,
// //       }),
// //       Animated.timing(backScale, {
// //         toValue: 1,
// //         duration: 120,
// //         useNativeDriver: true,
// //       }),
// //     ]).start(() => {
// //       if (onBackPress) {
// //         onBackPress();
// //       } else {
// //       }
// //     });
// //   };
// //   const titleTranslate = titleAnim.interpolate({
// //     inputRange: [0, 1],
// //     outputRange: [20, 0],
// //   });
// //   const titleOpacity = titleAnim;
// //   return (
// //     <View style={styles.shadowWrapper}>
// //       <View style={styles.container}>
// //         {/* Back Arrow */}
// //         {
// //           showBackButton &&
// //           <Pressable onPress={handleBack} hitSlop={10}>
// //             <Animated.View
// //               style={[
// //                 styles.iconContainer,
// //                 { transform: [{ scale: backScale }] },
// //               ]}
// //             >
// //               <Image
// //                 source={require("../../assets/backIcon.png")}
// //                 style={styles.icon}
// //               />
// //             </Animated.View>
// //           </Pressable>
// //         }
// //         <Animated.View
// //           style={[
// //             styles.titleContainer,
// //             {
// //               opacity: titleOpacity,
// //               transform: [{ translateX: titleTranslate }],
// //             },
// //           ]}
// //         >
// //           <Text numberOfLines={1} style={styles.title}>
// //             {title}
// //           </Text>
// //         </Animated.View>
// //         {rightIconName && (
// //           <Pressable onPress={onRightIconPress} hitSlop={10}>
// //             <Ionicons
// //               name={rightIconName}
// //               size={wp(7)}
// //               color={COLORS.primary}
// //             />
// //           </Pressable>
// //         )}
// //       </View>
// //     </View>
// //   );
// // }
// // const styles = StyleSheet.create({
// //   shadowWrapper: { backgroundColor: "#fff", shadowColor: "#000", }, container: {
// //     flexDirection: "row",
// //     alignItems: "center",
// //     paddingHorizontal: wp(4), height: wp(15), borderBottomWidth: 1, borderColor: "#ccc",
// //   },
// //   iconContainer: {
// //     padding: wp(1),
// //     marginRight: wp(3),
// //   }, icon: { width: wp(6), height: wp(6), resizeMode: "contain", },
// //   titleContainer: {
// //     flex: 1, alignItems: "flex-start",
// //   }, title: {
// //     fontSize: wp(5.5), color: COLORS.primary, fontFamily: "Poppins_500Medium", lineHeight: wp(8), textTransform: 'capitalize'
// //   },
// // });


// import { useNavigation } from "@react-navigation/native";
// import { useEffect, useRef } from "react";
// import {
//   Animated, Image, Pressable, StyleSheet, Text, View,
// } from "react-native";
// import { useSafeAreaInsets } from "react-native-safe-area-context";
// import Ionicons from "react-native-vector-icons/Ionicons";
// import { COLORS } from "../../app/resources/colors";
// import { wp } from "../../app/resources/dimensions";

// const GOLD_TITLE = "#F3D98B";
// const GOLD_PILL = "#F8D98B";

// export default function ChatHeader({
//   title = "",
//   onBackPress,
//   showBackButton = true,
//   rightIconName,
//   onRightIconPress,
//   variant = "default",          // "default" | "maroon"
//   rightButtonLabel,             // e.g. "External Chat"
//   onRightButtonPress,
//   showRightDot = false,         // red dot on the pill
// }) {
//   const navigation = useNavigation();
//   const insets = useSafeAreaInsets();
//   const backScale = useRef(new Animated.Value(1)).current;
//   const titleAnim = useRef(new Animated.Value(0)).current;
//   const isMaroon = variant === "maroon";

//   useEffect(() => {
//     Animated.timing(titleAnim, {
//       toValue: 1,
//       duration: 450,
//       useNativeDriver: true,
//     }).start();
//   }, []);

//   const handleBack = () => {
//     Animated.sequence([
//       Animated.timing(backScale, { toValue: 0.85, duration: 100, useNativeDriver: true }),
//       Animated.timing(backScale, { toValue: 1, duration: 120, useNativeDriver: true }),
//     ]).start(() => {
//       if (onBackPress) {
//         onBackPress();
//       } else {
//         if (navigation.canGoBack()) {
//           navigation.goBack();
//         } else {
//           navigation.navigate("Home");
//         }
//       }
//     });
//   };

//   const titleTranslate = titleAnim.interpolate({
//     inputRange: [0, 1],
//     outputRange: [20, 0],
//   });
//   const titleOpacity = titleAnim;

//   return (
//     <View
//       style={[
//         styles.shadowWrapper,
//         isMaroon && {
//           backgroundColor: COLORS.primary,
//           paddingTop: insets.top,
//         },
//       ]}
//     >
//       <View style={[styles.container, isMaroon && styles.containerMaroon]}>
//         {/* Back Arrow */}
//         {showBackButton && (
//           <Pressable onPress={handleBack} hitSlop={10}>
//             <Animated.View
//               style={[styles.iconContainer, { transform: [{ scale: backScale }] }]}
//             >
//               <Image
//                 source={require("../../assets/backIcon.png")}
//                 style={[styles.icon, isMaroon && { tintColor: GOLD_TITLE }]}
//               />
//             </Animated.View>
//           </Pressable>
//         )}

//         <Animated.View
//           style={[
//             styles.titleContainer,
//             { opacity: titleOpacity, transform: [{ translateX: titleTranslate }] },
//           ]}
//         >
//           <Text
//             numberOfLines={1}
//             style={[styles.title, isMaroon && { color: GOLD_TITLE }]}
//           >
//             {title}
//           </Text>
//         </Animated.View>

//         {/* External Chat pill */}
//         {rightButtonLabel ? (
//           <Pressable
//             onPress={onRightButtonPress}
//             hitSlop={8}
//             style={styles.pill}
//           >
//             <Text style={styles.pillText} numberOfLines={1}>
//               {rightButtonLabel}
//             </Text>
//             {showRightDot ? <View style={styles.redDot} /> : null}
//           </Pressable>
//         ) : null}

//         {/* Existing right icon (still works) */}
//         {rightIconName && (
//           <Pressable onPress={onRightIconPress} hitSlop={10}>
//             <Ionicons
//               name={rightIconName}
//               size={wp(7)}
//               color={isMaroon ? GOLD_TITLE : COLORS.primary}
//             />
//           </Pressable>
//         )}
//       </View>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   shadowWrapper: { backgroundColor: "#fff", shadowColor: "#000" },
//   container: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: wp(4),
//     height: wp(19),
//     borderBottomWidth: 1,
//     borderColor: "#ccc",
//   },
//   containerMaroon: {
//     borderBottomWidth: 0,
//   },
//   iconContainer: {
//     padding: wp(1),
//     marginRight: wp(3),
//   },
//   icon: { width: wp(6), height: wp(6), resizeMode: "contain" },
//   titleContainer: {
//     flex: 1,
//     alignItems: "flex-start",
//   },
//   title: {
//     fontSize: wp(5.5),
//     color: COLORS.primary,
//     fontFamily: "Poppins_500Medium",
//     lineHeight: wp(8),
//     textTransform: "capitalize",
//   },
//   pill: {
//     backgroundColor: GOLD_PILL,
//     borderRadius: wp(2),
//     paddingHorizontal: wp(3.5),
//     paddingVertical: wp(2),
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   pillText: {
//     color: COLORS.primary,
//     fontSize: wp(3),
//     fontFamily: "Poppins_500Medium",
//   },
//   redDot: {
//     position: "absolute",
//     top: -wp(0.5),
//     right: -wp(0.5),
//     width: wp(2.2),
//     height: wp(2.2),
//     borderRadius: wp(1.1),
//     backgroundColor: "#E53935",
//   },
// });


import { useNavigation } from "@react-navigation/native";
import React, { useEffect, useRef } from "react";
import {
  Animated, Image, Pressable, StyleSheet, Text, View,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { COLORS } from "../../app/resources/colors";
import { wp } from "../../app/resources/dimensions";
export default function ChatHeader({
  title = "",
  onBackPress,
  showBackButton = true,
  rightIconName,
  onRightIconPress,
}) {
  const navigation = useNavigation();
  const backScale = useRef(new Animated.Value(1)).current;
  const titleAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(titleAnim, {
      toValue: 1,
      duration: 450,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleBack = () => {
    Animated.sequence([
      Animated.timing(backScale, {
        toValue: 0.85,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(backScale, {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }),
    ]).start(() => {
      if (onBackPress) {
        onBackPress();
      } else {
      }
    });
  };
  const titleTranslate = titleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [20, 0],
  });
  const titleOpacity = titleAnim;
  return (
    <View style={styles.shadowWrapper}>
      <View style={styles.container}>
        {/* Back Arrow */}
        {
          showBackButton &&
          <Pressable onPress={handleBack} hitSlop={10}>
            <Animated.View
              style={[
                styles.iconContainer,
                { transform: [{ scale: backScale }] },
              ]}
            >
              <Image
                source={require("../../assets/backIcon.png")}
                style={styles.icon}
              />
            </Animated.View>
          </Pressable>
        }
        <Animated.View
          style={[
            styles.titleContainer,
            {
              opacity: titleOpacity,
              transform: [{ translateX: titleTranslate }],
            },
          ]}
        >
          <Text numberOfLines={1} style={styles.title}>
            {title}
          </Text>
        </Animated.View>
        {rightIconName && (
          <Pressable onPress={onRightIconPress} hitSlop={10}>
            <Ionicons
              name={rightIconName}
              size={wp(7)}
              color={COLORS.primary}
            />
          </Pressable>
        )}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  shadowWrapper: { backgroundColor: "#fff", shadowColor: "#000", }, container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: wp(4), height: wp(15), borderBottomWidth: 1, borderColor: "#ccc",
  },
  iconContainer: {
    padding: wp(1),
    marginRight: wp(3),
  }, icon: { width: wp(6), height: wp(6), resizeMode: "contain", },
  titleContainer: {
    flex: 1, alignItems: "flex-start",
  }, title: {
    fontSize: wp(5.5), color: COLORS.primary, fontFamily: "Poppins_500Medium", lineHeight: wp(8), textTransform: 'capitalize'
  },
});