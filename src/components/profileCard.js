// import { useNavigation } from "@react-navigation/native";
// import { useEffect, useRef, useState } from "react";
// import { useTranslation } from "react-i18next";
// import {
//   Animated,
//   Image,
//   Pressable,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from "react-native";
// import Icon from "react-native-vector-icons/Ionicons";
// import { useDispatch, useSelector } from "react-redux";
// import { getStoredLanguage } from "../../app/i18ns";
// import { COLORS } from "../../app/resources/colors";
// import { wp } from "../../app/resources/dimensions";
// import { fetchData } from "./api/Api";
// import { setProfileDetails } from "./store/store";

// const ProfileCard = ({onClose, loadingMenu, onEditProfile}) => {
//   const {t} = useTranslation();
//   const dispatch = useDispatch();
//   const profileDetails = useSelector(
//     (state) => state?.auth?.profileDetails?.data,
//   );
//   const [loading, setLoading] = useState(false);
//   const fadeAnim = useRef(new Animated.Value(0)).current;
//   const scaleAnim = useRef(new Animated.Value(0.95)).current;
//   const skeletonAnim = useRef(new Animated.Value(0.3)).current;
//   const navigation = useNavigation();

//   const animateCard = () => {
//     Animated.parallel([
//       Animated.timing(fadeAnim, {
//         toValue: 1,
//         duration: 400,
//         useNativeDriver: true,
//       }),
//       Animated.spring(scaleAnim, {
//         toValue: 1,
//         friction: 6,
//         tension: 80,
//         useNativeDriver: true,
//       }),
//     ]).start();
//   };
//   const animateSkeleton = () => {
//     Animated.loop(
//       Animated.sequence([
//         Animated.timing(skeletonAnim, {
//           toValue: 0.6,
//           duration: 600,
//           useNativeDriver: false,
//         }),
//         Animated.timing(skeletonAnim, {
//           toValue: 0.3,
//           duration: 600,
//           useNativeDriver: false,
//         }),
//       ]),
//     ).start();
//   };
//   const fetchHomepageData = async () => {
//     const lang = await getStoredLanguage();
//     if (!profileDetails?.id) return;
//     try {
//       setLoading(true);
//       animateSkeleton();
//       const response = await fetchData("app-employee-view-profile", "POST", {
//         user_id: profileDetails?.id,
//         lang: lang,
//       });
//       // Alert.alert("API Response", JSON.stringify(response));
//       if (response?.text === "Success") {
//         // dispatch(setProfileDetails({data: response?.data?.user_data}));
//         animateCard();
//       } else {
//         console.warn("API returned failure:", response);
//       }
//     } catch (error) {
//       console.error("API Error:", error);
//     } finally {
//       setLoading(false);
//     }
//   };
//   useEffect(() => {
//     if (!profileDetails?.id || !profileDetails?.photo) fetchHomepageData();
//   }, []);

//   const hanldPROCLick = () => {
//     navigation?.navigate("My Account");
//     onClose();
//   };
//   return (
//     <Pressable onPress={() => hanldPROCLick()} style={styles.wrapper}>
//       <View style={[styles.card]}>
//         {loading ? (
//           <View style={styles.loaderWrapper}>
//             {/* Skeleton Avatar */}
//             <Animated.View
//               style={[styles.skeletonCircle, {opacity: skeletonAnim}]}
//             />
//             {/* Skeleton Texts */}
//             <View style={{marginLeft: wp(3), flex: 1}}>
//               <Animated.View
//                 style={[styles.skeletonLineShort, {opacity: skeletonAnim}]}
//               />
//               <Animated.View
//                 style={[styles.skeletonLineLong, {opacity: skeletonAnim}]}
//               />
//               <Animated.View
//                 style={[styles.skeletonLineShort, {opacity: skeletonAnim}]}
//               />
//             </View>
//           </View>
//         ) : (
//           <View style={styles.topRow}>
//             {/* Profile Section */}
//             <View style={{flexDirection: "row", flex: 1}}>
//               <View style={styles.profileIconWrapper}>
//                 <Image
//                   source={{uri: profileDetails?.photo}}
//                   style={styles.profileIcon}
//                 />
//               </View>
//               <View
//                 style={{marginLeft: wp(3), justifyContent: "center", flex: 1}}>
//                 {/* <Text>{JSON.stringify(profileDetails)}</Text> */}
//                 <Text numberOfLines={1} style={styles.name}>
//                   {profileDetails?.admin_name ||
//                     profileDetails?.full_name ||
//                     t("")}
//                 </Text>
//                 {/* <Text style={styles.value}>{profileDetails?.admin_type}</Text> */}
//                 <Text style={styles.value}>
//                   {profileDetails?.employee_id || "-"}
//                 </Text>
//               </View>
//             </View>
//             {/* Close Button */}
//             <TouchableOpacity onPress={onClose} style={styles.closeButton}>
//               <Icon
//                 name={"close-circle"}
//                 size={wp(8)}
//                 color={COLORS?.primary}
//               />
//             </TouchableOpacity>
//           </View>
//         )}
//       </View>

//       {/* Divider */}
//       <View
//         style={{
//           height: wp(0.3),
//           backgroundColor: "#D9D9D9",
//           width: wp(80),
//           marginTop: wp(2),
//         }}
//       />
//     </Pressable>
//   );
// };

// export default ProfileCard;
// const styles = StyleSheet.create({
//   wrapper: {alignItems: "center"},
//   card: {
//     width: wp(75),
//     backgroundColor: COLORS.white,
//     borderRadius: wp(2),
//     justifyContent: "center",
//     paddingBottom: wp(1),
//   },
//   loaderWrapper: {
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   skeletonCircle: {
//     width: wp(15),
//     height: wp(15),
//     borderRadius: wp(8.5),
//     backgroundColor: "#999",
//   },
//   skeletonLineShort: {
//     height: wp(3),
//     width: wp(25),
//     borderRadius: wp(1),
//     backgroundColor: "#999",
//     marginBottom: wp(1),
//   },
//   skeletonLineLong: {
//     height: wp(3),
//     width: wp(40),
//     borderRadius: wp(1),
//     backgroundColor: "#999",
//     marginBottom: wp(1),
//   },
//   topRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//   },
//   name: {
//     fontFamily: "Poppins_600SemiBold",
//     color: COLORS.primary,
//     fontSize: wp(3.5),
//     flexShrink: 1,
//     textTransform: "capitalize",
//   },
//   value: {
//     fontFamily: "Poppins_500Medium",
//     color: COLORS.primary,
//     fontSize: wp(3.5),
//     marginTop: wp(0.5),
//   },
//   profileIconWrapper: {
//     width: wp(15),
//     height: wp(15),
//     borderRadius: wp(8.5),
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: wp(2),
//   },
//   profileIcon: {
//     width: wp(16),
//     height: wp(16),
//     borderRadius: wp(8.5),
//     resizeMode: "cover",
//     borderWidth: wp(0.4),
//     borderColor: COLORS?.primary,
//   },
//   editIcon: {
//     position: "absolute",
//     top: -1,
//     right: wp(-2),
//     width: wp(6),
//     height: wp(6),
//     borderRadius: wp(3),
//     backgroundColor: COLORS.primary,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   closeButton: {
//     width: wp(8),
//     height: wp(8),
//     justifyContent: "center",
//     alignItems: "center",
//     marginLeft: wp(2),
//   },
// });


import { useEffect, useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { useSelector } from "react-redux";
import { getStoredLanguage } from "../../app/i18ns";
import { hp, wp } from "../../app/resources/dimensions";
import { fetchData } from "./api/Api";

const GOLD = "#F8D382";
const GOLD_NUM = "#FFD35C";
const CARD_BG = "#842F62";
const TILE_BG = "#35205F";

// Shown whenever the API does not send that value.
// Delete this block (and the STATIC fallbacks) once the backend is ready.
const STATIC = {
  todayTask: 5,
  pending: 2,
  attendance: 90,
};

const firstChar = (name = "", empId = "") =>
  (name.trim()[0] || empId.trim()[0] || "").toUpperCase();

const isUrl = (v) => typeof v === "string" && v.trim() !== "";
const has = (v) => v !== undefined && v !== null && String(v).trim() !== "";

// ------------------------------------------------------------------
// MAPPING: when the backend sends the real field names, change ONLY
// the names on the right-hand side here.
// ------------------------------------------------------------------
const mapProfile = (res) => {
  const d = res?.data ?? {};
  const u = d?.user_data ?? d;
  const p = u?.personal_details ?? {};

  return {
    name: u?.admin_name ?? p?.employee_name ?? u?.full_name ?? u?.name,
    empId: u?.employee_id ?? p?.employee_id,
    email: p?.email ?? u?.email ?? u?.mail_id,
    photoUrl: u?.photo ?? p?.photo,
    bgUrl: u?.card_bg ?? u?.background_image,
    todayTask: d?.today_task ?? u?.today_task,
    pending: d?.pending_task ?? u?.pending_task,
    attendance: d?.attendance_percentage ?? u?.attendance_percentage,
  };
};

const Stat = ({ icon, label, value, suffix = "", dotColor }) => (
  <View style={styles.stat}>
    <View style={[styles.dot, { backgroundColor: dotColor }]} />
    <View style={styles.statLabelRow}>
      {icon}
      <Text style={styles.statLabel} numberOfLines={2}>
        {label}
      </Text>
    </View>
    <Text style={styles.statValue}>
      {has(value) ? `${value}${suffix}` : "-"}
    </Text>
  </View>
);

export default function ProfileCard({ onClose, data = {} }) {
  console.log("NEW PROFILECARD RENDERED");

  const profileDetails = useSelector((s) => s?.auth?.profileDetails?.data);
  const [api, setApi] = useState(null);
  const [photoFailed, setPhotoFailed] = useState(false);
  const [bgFailed, setBgFailed] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!profileDetails?.id) return;
      try {
        const lang = await getStoredLanguage();
        const res = await fetchData("app-employee-view-profile", "POST", {
          user_id: profileDetails.id,
          lang,
        });
        console.log("PROFILE API:", JSON.stringify(res));
        if (res?.text === "Success") setApi(mapProfile(res));
      } catch (e) {
        console.warn("ProfileCard API error:", e);
      }
    };
    load();
  }, [profileDetails?.id]);

  // API value first, then `data` prop
  const name = api?.name ?? data.name;
  const empId = api?.empId ?? data.empId;
  const email = api?.email ?? data.email;
  const photoUrl = api?.photoUrl ?? data.photoUrl;
  const bgUrl = api?.bgUrl ?? data.bgUrl;

  // API value first, then static value
  const todayTask = has(api?.todayTask) ? api.todayTask : STATIC.todayTask;
  const pending = has(api?.pending) ? api.pending : STATIC.pending;
  const attendance = has(api?.attendance)
    ? api.attendance
    : STATIC.attendance;

  const showBg = isUrl(bgUrl) && !bgFailed;
  const showPhoto = isUrl(photoUrl) && !photoFailed;

  return (
    <View style={styles.card}>
      {showBg ? (
        <Image
          source={{ uri: bgUrl }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          onError={() => setBgFailed(true)}
        />
      ) : (
        <>
          {/* gold glow at bottom-right */}
          <View style={styles.glow} />
          {/* faint arc on the left */}
          <View style={styles.arc} />
        </>
      )}

      {/* Top row: photo + details + close */}
      <View style={styles.topRow}>
        <View style={styles.photoFrame}>
          {showPhoto ? (
            <Image
              source={{ uri: photoUrl }}
              style={styles.photo}
              resizeMode="cover"
              onError={() => setPhotoFailed(true)}
            />
          ) : (
            <View style={styles.photoFallback}>
              {firstChar(name, empId) ? (
                <Text style={styles.initial}>{firstChar(name, empId)}</Text>
              ) : (
                <Icon name="person" size={wp(8)} color={GOLD} />
              )}
            </View>
          )}
        </View>

        <View style={styles.info}>
          {name ? (
            <Text style={styles.name} numberOfLines={1}>
              {name}
            </Text>
          ) : null}
          {empId ? (
            <Text style={styles.meta} numberOfLines={1}>
              Employee ID : {empId}
            </Text>
          ) : null}
          {email ? (
            <Text style={styles.meta} numberOfLines={1}>
              Mail ID : {email}
            </Text>
          ) : null}
        </View>

        <TouchableOpacity
          style={styles.closeBtn}
          onPress={() => onClose?.()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Icon name="close" size={wp(5.5)} color="#FFE3B0" />
        </TouchableOpacity>
      </View>

      <View style={styles.divider} />

      {/* Stat tiles */}
      <View style={styles.statsRow}>
        <Stat
          dotColor="#4C8DFF"
          icon={<Icon name="clipboard" size={wp(4.2)} color={GOLD} />}
          label="Today's Task"
          value={todayTask}
        />
        <Stat
          dotColor="#FF8A3D"
          icon={<Icon name="hourglass" size={wp(4.2)} color={GOLD} />}
          label="Pending"
          value={pending}
        />
        <Stat
          dotColor="#3DDC84"
          icon={
            <View style={styles.checkCircle}>
              <Icon name="checkmark" size={wp(3)} color="#5A2A5E" />
            </View>
          }
          label="Attendance"
          value={attendance}
          suffix="%"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    backgroundColor: CARD_BG,
    borderRadius: wp(4.5),
    overflow: "hidden",
    paddingVertical: hp(1.6),
    paddingHorizontal: wp(3),
  },
  glow: {
    position: "absolute",
    right: -wp(14),
    bottom: -wp(16),
    width: wp(46),
    height: wp(46),
    borderRadius: wp(23),
    backgroundColor: "#E2B374",
    opacity: 0.45,
  },
  arc: {
    position: "absolute",
    left: -wp(8),
    top: -wp(6),
    width: wp(38),
    height: wp(38),
    borderRadius: wp(19),
    borderWidth: 1,
    borderColor: "rgba(248,211,130,0.25)",
  },
  topRow: { flexDirection: "row", alignItems: "center" },
  photoFrame: {
    width: wp(15),
    height: wp(15),
    borderRadius: wp(7.5),
    borderWidth: 2,
    borderColor: GOLD,
    overflow: "hidden",
    backgroundColor: "rgba(0,0,0,0.25)",
  },
  photo: { width: "100%", height: "100%" },
  photoFallback: { flex: 1, alignItems: "center", justifyContent: "center" },
  initial: {
    color: GOLD,
    fontSize: wp(6.5),
    fontFamily: "Poppins_600SemiBold",
  },
  info: { flex: 1, marginLeft: wp(3), marginRight: wp(6) },
  name: {
    color: "#FFC983",
    fontSize: wp(4.2),
    fontFamily: "Poppins_600SemiBold",
  },
  meta: {
    color: "#FFD9A0",
    fontSize: wp(2.7),
    fontFamily: "Poppins_500Medium",
    marginTop: hp(0.1),
  },
  closeBtn: { position: "absolute", top: 0, right: wp(0.5), zIndex: 5 },
  divider: {
    height: 1,
    backgroundColor: "rgba(255,217,160,0.45)",
    marginTop: hp(1.2),
    marginBottom: hp(1.4),
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "stretch",
  },
  stat: {
    width: "31.5%",
    minWidth: 0,
    alignItems: "center",
    paddingTop: hp(0.9),
    paddingBottom: hp(0.6),
    paddingHorizontal: wp(0.5),
    borderRadius: wp(2),
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
    backgroundColor: TILE_BG,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
  },
  dot: {
    position: "absolute",
    top: wp(0.8),
    left: wp(0.8),
    width: wp(1.4),
    height: wp(1.4),
    borderRadius: wp(0.7),
  },
  statLabelRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  statLabel: {
    flexShrink: 1,
    color: "#FFE3B0",
    fontSize: wp(2.3),
    fontFamily: "Poppins_500Medium",
    marginLeft: wp(0.6),
    textAlign: "center",
  },
  statValue: {
    color: GOLD_NUM,
    fontSize: wp(7),
    fontFamily: "Poppins_600SemiBold",
    marginTop: hp(0.1),
  },
  checkCircle: {
    width: wp(4.5),
    height: wp(4.5),
    borderRadius: wp(2.25),
    backgroundColor: GOLD,
    alignItems: "center",
    justifyContent: "center",
  },
});