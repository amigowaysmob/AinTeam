// import { useNavigation } from "@react-navigation/native";
// import { useEffect, useRef } from "react";
// import {
//   Animated, Image, Pressable, StyleSheet, Text, View
// } from "react-native";
// import { COLORS } from "../../app/resources/colors";
// import { wp } from "../../app/resources/dimensions";
// import VersionUpgradeModal from "./VersionUpgradeModal";
// export default function Header({
//   openMenu, headerL,
//   openLanguageMenu,
//   notificationCount = "0", // can be string
// }) {
//   const scaleAnim = useRef(new Animated.Value(1)).current;
//   const notifCountNum = Number(notificationCount) || 0; // convert string to number
//   const navigation = useNavigation();
//   useEffect(() => {
//     if (notifCountNum > 0) {
//       Animated.sequence([
//         Animated.timing(scaleAnim, {
//           toValue: 1.5,
//           duration: 100,
//           useNativeDriver: true,
//         }),
//         Animated.timing(scaleAnim, {
//           toValue: 1,
//           duration: 100,
//           useNativeDriver: true,
//         }),
//       ]).start();
//     }
//   }, [notifCountNum]);

//   return (
//     <View style={styles.container}>
//       {/* Menu Icon */}
//       <Pressable style={styles.iconContainer} onPress={openMenu}>
//         <Image source={require("../../assets/menu.png")} style={styles.icon} />
//       </Pressable>
//       {/* Logo */}
//       <View style={styles.logoContainer}>
//         <Image source={{ uri: headerL }} style={styles.logo} />
//       </View>
//       {/* Right Icons */}
//       <View style={styles.rightContainer}>
//         {/* Language Icon */}
//         <Pressable style={styles.iconContainer} onPress={openLanguageMenu}>
//           <Image
//             source={require("../../assets/langIco.png")}
//             style={styles.icon}
//           />
//         </Pressable>
//         {/* Notification Icon */}
//         <Pressable style={styles.iconContainer} onPress={() => navigation.navigate(
//           'Notification'
//         )}>
//           <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
//             <Image
//               source={require("../../assets/notifi.png")}
//               style={styles.icon}
//             />
//             {notifCountNum > 0 && (
//               <View style={styles.badge}>
//                 <Text style={styles.badgeText}>
//                   {notifCountNum > 9 ? "9+" : notifCountNum}
//                 </Text>
//               </View>
//             )}
//           </Animated.View>
//         </Pressable>
//         <VersionUpgradeModal />
//       </View>

//     </View>
//   );
// }
// const styles = StyleSheet.create({
//   container: {
//     flexDirection: "row",
//     alignItems: "center", backgroundColor: "#fff", paddingHorizontal: wp(1.5), height: wp(20),
//     justifyContent: "space-between",
//   }, logoContainer: { flex: 1, alignItems: "center" },
//   rightContainer: { flexDirection: "row", alignItems: "center" },
//   iconContainer: { padding: wp(1), marginHorizontal: wp(0.8) },
//   icon: { width: wp(10), height: wp(10), resizeMode: "contain" },
//   logo: { width: wp(50), height: wp(11), resizeMode: "contain", marginBottom: wp(1) },
//   badge: {
//     position: "absolute", top: wp(-1.5), right: wp(-0.8),
//     minWidth: wp(4.7), height: wp(4.7), borderRadius: wp(2.35), backgroundColor: COLORS.primary || "red",
//     justifyContent: "center", alignItems: "center", paddingHorizontal: wp(1),
//     borderColor: "white", borderWidth: wp(0.4),
//   },
//   badgeText: {
//     color: "#fff", fontSize: wp(2.5), fontFamily: "Poppins_600SemiBold",
//   },
// });

import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";

// inside Header, after destructuring data:



const greetingByTime = () => {
  const h = new Date().getHours();
  return h < 12
    ? "Good Morning"
    : h < 17
    ? "Good Afternoon"
    : "Good Evening";
};

const initialsOf = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

const RoundButton = ({ icon, onPress, badge, iconColor = "#fff" }) => (
  <TouchableOpacity
    style={styles.roundBtn}
    onPress={onPress}
    activeOpacity={0.8}
  >
    <Ionicons name={icon} size={wp(5.5)} color={iconColor} />

    {Number(badge) > 0 && (
      <View style={styles.badge}>
        <Text style={styles.badgeText}>
          {Number(badge) > 9 ? "9+" : badge}
        </Text>
      </View>
    )}
  </TouchableOpacity>
);


export default function Header({
  data = {},
  onMenu,
  onLanguage,
  onChat,
  onNotification,
}) {
  const {
    greeting,
    name,
    title,
    subtitle,
    avatarUrl,
    notificationCount,
    chatCount,
    logoUrl,
    bannerUrl,
  } = data;
  const [avatarFailed, setAvatarFailed] = useState(false);
  const bannerUri =
    typeof bannerUrl === "string" && /^https?:\/\//i.test(bannerUrl.trim())
      ? bannerUrl.trim()
      : null;
  const validAvatar =
    typeof avatarUrl === "string" && /^https?:\/\//i.test(avatarUrl);
  const showImage = validAvatar && !avatarFailed;

  useEffect(() => {
    console.log("[HomeHeader] Banner URL received:", bannerUrl ?? "(empty)");
    if (!bannerUri) {
      console.warn(
        "[HomeHeader] No valid banner URL received:",
        bannerUrl ?? "(empty)",
      );
    }
  }, [bannerUri, bannerUrl]);

  return (
    <View style={styles.hero}>
      {bannerUri ? (
        <Image
          source={{ uri: bannerUri }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          onLoad={() => console.log("[HomeHeader] Banner image loaded")}
          onError={({ nativeEvent }) =>
            console.error("[HomeHeader] Banner image failed to load", {
              uri: bannerUri,
              error: nativeEvent.error,
            })
          }
        />
      ) : null}

      {/* Background circles */}
      <View style={styles.circleBig} />
      <View style={styles.circleMedium} />
      <View style={styles.circleSmall} />

      {/* Top buttons */}
      {/* <View style={styles.topRow}>
        <RoundButton
          icon="menu-outline"
          onPress={onMenu}
        />

        <View style={styles.rightButtons}>
          <RoundButton
            icon="globe-outline"
            onPress={onLanguage}
          />

          <RoundButton
            icon="alarm-outline"
            onPress={onNotification}
            badge={notificationCount}
          />
        </View>
      </View> */}
      <View style={styles.topRow}>
  <View style={styles.leftButtons}>
    <RoundButton icon="menu-outline" onPress={onMenu}iconColor={COLORS.primary} />
    <Image
      source={logoUrl ? { uri: logoUrl } : require("../../assets/logo.png")}
      style={styles.logo}
      resizeMode="contain"
    />
  </View>

  {/* <View style={styles.rightButtons}>
    <RoundButton icon="globe-outline" onPress={onLanguage} />
    <RoundButton
      icon="chatbubble-outline"
      onPress={onChat}
      badge={chatCount}
    />
    <RoundButton
      icon="notifications-outline"
      onPress={onNotification}
      badge={notificationCount}
    />
  </View> */}
  <View style={styles.rightButtons}>
  <RoundButton
    icon="globe-outline"
    onPress={onLanguage}
    iconColor={COLORS.primary}
  />
  <RoundButton
    icon="chatbubble-outline"
    onPress={onChat}
    badge={chatCount}
    iconColor={COLORS.primary}
  />
  <RoundButton
    icon="notifications-outline"
    onPress={onNotification}
    badge={notificationCount}
    iconColor={COLORS.primary}
  />
</View>
</View>

      {/* User information */}
      <View style={styles.bottomRow}>
        <View style={styles.details}>
          <Text style={styles.greeting} numberOfLines={1}>
            {greeting || greetingByTime()}
            {name ? `, ${name}` : ""}
          </Text>

          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>

          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>

        {/* Profile avatar */}
        {/* <View style={styles.avatar}>
          {avatarUrl ? (
            <Image
              source={{ uri: avatarUrl }}
              style={styles.avatarImg}
            />
          ) : (
            <Text style={styles.avatarText}>
              {initialsOf(name)}
            </Text>
          )}
        </View> */}
        <View style={styles.avatar}>
  {showImage ? (
    <Image
      source={{ uri: avatarUrl }}
      style={styles.avatarImg}
      onError={() => setAvatarFailed(true)}
    />
  ) : (
    <Text style={styles.avatarText}>{initialsOf(name)}</Text>
  )}
</View>
      </View>

      <View style={styles.goldLine} />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: "#702257",
    paddingTop: hp(3),
    paddingBottom: hp(8),
    paddingHorizontal: wp(4.4),
    borderBottomLeftRadius: wp(9),
    borderBottomRightRadius: wp(9),
    overflow: "hidden",
    position: "relative",
  },

  // Decorative background circles
  circleBig: {
    position: "absolute",
    right: -wp(25),
    top: -wp(25),
    width: wp(90),
    height: wp(90),
    borderRadius: wp(45),
    borderWidth: 1,
    borderColor: "#82316926",
  },

  circleMedium: {
    position: "absolute",
    right: -wp(12),
    top: -wp(12),
    width: wp(68),
    height: wp(68),
    borderRadius: wp(34),
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.09)",
  },

  circleSmall: {
    position: "absolute",
    left: -wp(34),
    bottom: -wp(35),
    width: wp(100),
    height: wp(100),
    borderRadius: wp(50),
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
  },

  // Top buttons
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
leftButtons: {
  flexDirection: "row",
  alignItems: "center",
  gap: wp(3),
},
logo: {
  width: wp(28),
  height: wp(10),
},
  rightButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp(3),
  },

  roundBtn: {
    width: wp(10.5),
    height: wp(10.5),
    borderRadius: wp(5.25),
    backgroundColor: "rgba(255,255,255,0.13)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },

  badge: {
    position: "absolute",
    top: -2,
    right: -2,
    minWidth: wp(4.5),
    height: wp(4.5),
    borderRadius: wp(2.25),
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
  },

  badgeText: {
    fontSize: wp(2.6),
    color: COLORS.primary,
    fontWeight: "bold",
  },

  // User details
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: hp(3.5),
  },

  details: {
    flex: 1,
    paddingRight: wp(3),
  },

  greeting: {
    color: COLORS.headertext,
    fontSize: wp(3.5),
  },

  title: {
    color: COLORS.titleheader,
    fontSize: wp(6),
    fontWeight: "bold",
    marginTop: hp(0.5),
  },

  subtitle: {
    color: "#5C2149",
    fontSize: wp(3.4),
    marginTop: hp(0.3),
  },

  // Avatar
  avatar: {
    width: wp(14),
    height: wp(14),
    borderRadius: wp(7),
    borderWidth: 3,
    borderColor: "#FFE18A",
    backgroundColor: "rgba(40,0,30,0.4)",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  avatarImg: {
    width: "100%",
    height: "100%",
    borderRadius: wp(7),
  },

  avatarText: {
    color: "#FFE18A",
    fontSize: wp(5.5),
    fontWeight: "600",
  },

  goldLine: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: "rgba(255,220,120,0.7)",
  },
});