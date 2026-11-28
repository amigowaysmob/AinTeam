import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  Animated,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS } from "../../../app/resources/colors";
import { hp, wp } from "../../../app/resources/dimensions";
import Homescreen from "../Homescreen";
import MessageChatList from "../MessageChatList";
import MyTaskListScreen from "../MyTaskListScreen";
import ProfileScreenTabs from "../ProfilescreenTabs";

const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Home: require("../../../assets/homeTab.png"),
  "My Task": require("../../../assets/myTask.png"),
  // "Assign Task": require("../../../assets/assignTask.png"),
  "My Account": require("../../../assets/myAcc.png"),
  Chats: require("../../../assets/bxs_chat.png"),
};

function CustomTabBar({ state, navigation }) {
  const { t } = useTranslation();
const insets = useSafeAreaInsets();
  const indicatorAnim = useRef(new Animated.Value(0)).current;

  const tabCount = state.routes.length;
  const tabWidth = wp(100) / tabCount;

  // Width of indicator
  // const indicatorWidth = tabWidth * 0.55;
  const indicatorWidth = tabWidth * 0.78;

  useEffect(() => {
    Animated.spring(indicatorAnim, {
      toValue: state.index * tabWidth + (tabWidth - indicatorWidth) / 2,
      useNativeDriver: true,
      stiffness: 180,
      damping: 18,
      mass: 1,
    }).start();
  }, [state.index, tabWidth]);

  // return (
  //   <ImageBackground
  //     source={require("../../../assets/bottomTabBg.png")}
  //     resizeMode="cover"
  //     style={styles.tabBar}
  //   >
  //     {/* Indicator */}
  //     <Animated.View
  //       style={[
  //         styles.indicator,
  //         {
  //           width: indicatorWidth,
  //           transform: [
  //             {
  //               translateX: indicatorAnim,
  //             },
  //           ],
  //         },
  //       ]}
  //     />

  //     {state.routes.map((route, index) => {
  //       const isFocused = state.index === index;

  //       const onPress = () => {
  //         if (!isFocused) {
  //           navigation.navigate(route.name);
  //         }
  //       };

  //       return (
  //         <TouchableOpacity
  //           key={route.key}
  //           activeOpacity={0.8}
  //           onPress={onPress}
  //           style={styles.tabItem}
  //         >
  //           <Image
  //             source={TAB_ICONS[route.name]}
  //             resizeMode="contain"
  //             style={[
  //               styles.icon,
  //               {
  //                 tintColor: isFocused ? "#FFFFFF" : "#C5A8A8",
  //               },
  //             ]}
  //           />

  //           <Text
  //             numberOfLines={1}
  //             style={[
  //               styles.label,
  //               {
  //                 color: isFocused ? "#FFFFFF" : "#C5A8A8",
  //               },
  //             ]}
  //           >
  //             {t(route.name)}
  //           </Text>
  //         </TouchableOpacity>
  //       );
  //     })}
  //   </ImageBackground>
  // );

//   return (
//   <View style={[styles.tabBar, { backgroundColor: COLORS.tabBarBg || COLORS.primary }]}>
//     <Animated.View
//       style={[
//         styles.indicator,
//         {
//           width: indicatorWidth,
//           backgroundColor: COLORS.accent,
//           transform: [{ translateX: indicatorAnim }],
//         },
//       ]}
//     />

//     {state.routes.map((route, index) => {
//       const isFocused = state.index === index;

//       const onPress = () => {
//         if (!isFocused) navigation.navigate(route.name);
//       };

//       return (
//         <TouchableOpacity
//           key={route.key}
//           activeOpacity={0.8}
//           onPress={onPress}
//           style={styles.tabItem}
//         >
//           <Image
//             source={TAB_ICONS[route.name]}
//             resizeMode="contain"
//             style={[
//               styles.icon,
//               { tintColor: isFocused ? COLORS.viewBackground : "rgba(255,255,255,0.6)" },
//             ]}
//           />
//           <Text
//             numberOfLines={1}
//             style={[
//               styles.label,
//               { color: isFocused ? COLORS.viewBackground : "rgba(255,255,255,0.6)" },
//             ]}
//           >
//             {t(route.name)}
//           </Text>
//         </TouchableOpacity>
//       );
//     })}
//   </View>
// );
return (
  <View
    style={[
      styles.tabBar,
      {
        backgroundColor: COLORS.tabBarBg || COLORS.primary,
        height: hp(8) + insets.bottom,
        paddingBottom: insets.bottom,
      },
    ]}
  >
    <Animated.View
      style={[
        styles.indicator,
        {
          width: indicatorWidth,
          transform: [{ translateX: indicatorAnim }],
        },
      ]}
    />

    {state.routes.map((route, index) => {
      const isFocused = state.index === index;

      const onPress = () => {
        if (!isFocused) navigation.navigate(route.name);
      };

      return (
        <TouchableOpacity
          key={route.key}
          activeOpacity={0.8}
          onPress={onPress}
          style={styles.tabItem}
        >
          <Image
            source={TAB_ICONS[route.name]}
            resizeMode="contain"
            style={[
              styles.icon,
              { tintColor: isFocused ? "#FFFFFF" : "rgba(255,255,255,0.55)" },
            ]}
          />
          <Text
            numberOfLines={1}
            style={[
              styles.label,
              { color: isFocused ? "#FFFFFF" : "rgba(255,255,255,0.55)" },
            ]}
          >
            {t(route.name)}
          </Text>
        </TouchableOpacity>
      );
    })}
  </View>
);
}




export default function BottomTab() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
      }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tab.Screen name="Home" component={Homescreen} />
      <Tab.Screen name="My Task" component={MyTaskListScreen} />
      {/* <Tab.Screen name="Assign Task" component={AssignTaskListScreen} /> */}
      <Tab.Screen name="Chats" component={MessageChatList} />
      <Tab.Screen name="My Account" component={ProfileScreenTabs} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  // tabBar: {
  //   flexDirection: "row",
  //   height: hp(8),
  //   alignItems: "center",
  //   position: "relative",
  // },

  tabItem: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 2,
  },

  icon: {
    width: wp(6.8),
    height: wp(6.8),
    marginBottom: hp(0.3),
  },

  label: {
    fontSize: wp(2.45),
    fontFamily: "Poppins_500Medium",
  },
  // indicator: {
  //   position: "absolute",
  //   bottom: 0,
  //   height: hp(0.55),
  //   backgroundColor: "#FFFFFF",
  //   borderTopLeftRadius: wp(1),
  //   borderTopRightRadius: wp(1),
  //   zIndex: 1,
  // },
  tabBar: {
  flexDirection: "row",
  alignItems: "center",
  position: "relative",
  borderTopLeftRadius: wp(7),
  borderTopRightRadius: wp(7),
  // shadow so the curve lifts off the page
  elevation: 12,
  shadowColor: "#000",
  shadowOpacity: 0.15,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: -2 },
},

indicator: {
  position: "absolute",
  top: hp(1.2),                          
  height: hp(5.6),
  borderRadius: wp(5),
  backgroundColor: "rgba(255,255,255,0.16)",
  zIndex: 1,
},
});
