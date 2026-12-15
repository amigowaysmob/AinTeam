// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { useNavigation } from "@react-navigation/native";
// import Constants from "expo-constants";
// import { t } from "i18next";
// import { useEffect, useState } from "react";
// import {
//   Animated,
//   Dimensions,
//   FlatList,
//   Image,
//   Modal,
//   RefreshControl,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   TouchableWithoutFeedback,
//   View,
// } from "react-native";
// import Icon from "react-native-vector-icons/Ionicons";
// import { useDispatch, useSelector } from "react-redux";
// import { getStoredLanguage } from "../../app/i18ns";
// import { COLORS } from "../../app/resources/colors";
// import { hp, wp } from "../../app/resources/dimensions";
// import { fetchData } from "./api/Api";
// import ProfileCard from "./profileCard";
// import { setSidebarMenu } from "./store/store";
// const SCREEN_WIDTH = Dimensions.get("window").width;
// const SCREEN_HEIGHT = Dimensions.get("window").height;

// export default function SideMenu({visible, onClose, onItemPress}) {
//   const [slideAnim] = useState(new Animated.Value(-SCREEN_WIDTH * 0.8));
//   const [menuData, setMenuData] = useState([]);
//   const [loadingMenu, setLoadingMenu] = useState(false);
//   const [refreshing, setRefreshing] = useState(false);
//   const [logoutModalVisible, setLogoutModalVisible] = useState(false);
//   const SidebarMenu = useSelector((state) => state?.auth?.SidebarMenu);
//   const [pendingLogout, setPendingLogout] = useState(false);
//   const profileDetails = useSelector(
//     (state) => state?.auth?.profileDetails?.data,
//   );
//   const dispatch = useDispatch();
//   const navigation = useNavigation();
//   useEffect(() => {
//     if (visible) {
//       if (!SidebarMenu || SidebarMenu.length === 0) {
//         loadSideMenu();
//       } else {
//         setMenuData(SidebarMenu);
//       }
//       Animated.timing(slideAnim, {
//         toValue: 0,
//         duration: 300,
//         useNativeDriver: false,
//       }).start();
//     } else {
//       Animated.timing(slideAnim, {
//         toValue: -SCREEN_WIDTH * 0.8,
//         duration: 200,
//         useNativeDriver: false,
//       }).start();
//     }
//   }, [visible]);
//   const loadSideMenu = async () => {
//     setLoadingMenu(true);
//     const lang = await getStoredLanguage();

//     try {
//       const response = await fetchData("app-employee-sidebar-menu", "POST", {
//         user_id: profileDetails?.id,
//         lang: lang ? lang : "en",
//       });
//       // console.log(response.data, "test122222222");
//       console.log("FULL API RESPONSE:", JSON.stringify(response, null, 2));
// console.log("RESPONSE DATA:", JSON.stringify(response?.data, null, 2));

//       if (response?.data && response.data.length > 0) {
//         setMenuData(response.data);
//         dispatch(setSidebarMenu(response.data));
//       } else {
//         setMenuData([]); // fallback empty menu
//       }
//     } catch (err) {
//       console.error("Side Menu API Error:", err);
//       setMenuData([]); // fallback empty menu
//     } finally {
//       setLoadingMenu(false);
//     }
//   };
//   const onRefresh = async () => {
//     setRefreshing(true);
//     await loadSideMenu();
//     setRefreshing(false);
//   };
//   const handleClose = (label) => {
//     if (label === "Logout") {
//       setPendingLogout(true);
//     }
//     Animated.timing(slideAnim, {
//       toValue: -SCREEN_WIDTH * 0.8,
//       duration: 200,
//       useNativeDriver: false,
//     }).start(() => {
//       onClose && onClose();

//       // 🔥 Open logout modal AFTER side menu closes
//       if (label === "Logout") {
//         setLogoutModalVisible(true);
//         setPendingLogout(false);
//       }
//     });
//   };

//   const sidebarIcons = {
//     my_account: require("../../assets/MyAccount.png"),
//     my_task: require("../../assets/MyTaskside.png"),
//     my_assign_task: require("../../assets/MyAssignTask.png"),
//     notification: require("../../assets/NotificationSideb.png"),
//     our_stores: require("../../assets/OurStoresSid.png"),
//     settings: require("../../assets/Settings.png"),
//     terms_conditions: require("../../assets/TermsandConditions.png"),
//     privacy_policy: require("../../assets/PrivacyPolicy.png"),
//     ChangeMpin: require("../../assets/ChangeMpin.png"),
//     reminder: require("../../assets/NotificationSideb.png"),
//     digital_assets: require("../../assets/no-data.png"),
//     holiday_management: require("../../assets/MyAssignTask.png"),
//     policy_management: require("../../assets/MyAssignTask.png"),
//     training_material: require("../../assets/teaching.png"),
//   };
//   const confirmLogout = async () => {
//     setLogoutModalVisible(false);
//     await AsyncStorage.clear();
//     navigation.reset({
//       index: 0,
//       routes: [{name: "MobileLogin"}],
//     });
//   };
//   const cancelLogout = () => {
//     setLogoutModalVisible(false);
//   };
//   const handleNavigation = (key) => {
//     if (key && key == "my_task") {
//       navigation.navigate("MyTaskListScreen", {status: null});
//     }
//     if (key && key == "my_assign_task") {
//       navigation.navigate("Assign Task");
//     }
//     if (key && key == "notification") {
//       navigation.navigate("Notification");
//     }
//     if (key && key == "our_stores") {
//       navigation.navigate("OurStoreScreen");
//     }
//     if (key && key == "terms_conditions") {
//       navigation.navigate("TermsScreen");
//     }
//     if (key && key == "privacy_policy") {
//       navigation.navigate("PrivacyPolicyScreen");
//     }
//     if (key && key == "settings") {
//       navigation.navigate("SettingsScreen");
//     }
//     if (key && key == "my_account") {
//       navigation.navigate("My Account");
//     }
//     if (key && key == "ChangeMpin") {
//       navigation.navigate("ChangeMpin");
//     }
//     if (key && key == "reminder") {
//       // navigation.navigate('AttendanceMarkScreen');
//       navigation.navigate("Remainder");
//     }
//     if (key && key == "digital_assets") {
//       // navigation.navigate('AttendanceMarkScreen');
//       navigation.navigate("DigiAssets");
//     }
//     if (key && key == "holiday_management") {
//       navigation.navigate("HolidayManagement");
//     }
//     if (key && key == "policy_management") {
//       navigation.navigate("PolicyManagement");
//         // navigation.navigate("TrainingMaterial");

//     }
//     if (key && key == "approval_management") {
//       navigation.navigate("ApproveLeaveManagement");
//     }
//     if (key && key == "training_material") {
//       navigation.navigate("TrainingMaterial");
//     }
//      if (key && key == "collection_location") {
//       navigation.navigate("CollectionAreas");
//     }
//   };
//   const renderMenuItem = ({item}) => {
//     const displayText = item?.value || item?.key?.replace(/_/g, " ");
//     // const useVectorIcon = item?.key === "approval_management";
//     const useVectorIcon =
//   item?.key === "approval_management" || item?.key === "digital_assets";

// const vectorIconName =
//   item?.key === "digital_assets"
//     ? "folder-open-outline"
//     : "checkmark-done-outline";
//     const iconColor =
//       item?.key == "digital_assets"
//         ? null
//         : item?.key == "#000"
         
          

//     return (
//       <TouchableOpacity
//         key={item.id}
//         style={styles.menuItem}
//         activeOpacity={0.7}
//         onPress={() => {
//           handleNavigation(item?.key);
//           handleClose(item.key);
//         }}>
//         {useVectorIcon ? (
//           // <Icon
//           //   name="checkmark-done-outline"
//           //   size={wp(6)}
//           //   color={iconColor}
//           //   style={{marginRight: hp(2)}}
//           // />
//           <Icon
//   name={vectorIconName}
//   size={wp(6)}
//   color="#000"
//   style={{marginRight: hp(2)}}
// />
//         ) : (
//           <Image
//             tintColor={iconColor}
//             source={sidebarIcons[item.key]}
//             style={{
//               width: wp(6),
//               height: wp(6),
//               marginRight: hp(2),
//               backgroundColor:
//                 item?.key == "reminder"
//                   ? COLORS?.primary + "15"
//                   : "transparent",
//             }}
//           />
//         )}
//         <Text style={styles.menuText}>{displayText}</Text>
//       </TouchableOpacity>
//     );
//   };

//   const renderSkeleton = () => (
//     <View
//       style={[
//         styles.menuItem,
//         {backgroundColor: "#eee", height: hp(5), marginVertical: wp(1)},
//       ]}
//     />
//   );
//   return (
//     <>
//       <Modal transparent visible={visible} animationType="none">
//         <View style={[styles.modalWrapper, {height: SCREEN_HEIGHT}]}>
//           {/* Overlay */}
//           <TouchableWithoutFeedback onPress={handleClose}>
//             <View style={styles.overlay} />
//           </TouchableWithoutFeedback>
//           <Animated.View style={[styles.container, {left: slideAnim}]}>
//             <ProfileCard onClose={handleClose} loadingMenu={loadingMenu} />
//             {loadingMenu ? (
//               <View>
//                 {[...Array(10)].map((_, index) => (
//                   <View key={index}>{renderSkeleton()}</View>
//                 ))}
//               </View>
//             ) : (
//               <FlatList
//                 data={menuData}
//                 keyExtractor={(item) => item.key.toString()}
//                 renderItem={renderMenuItem}
//                 contentContainerStyle={{
//                   paddingBottom: hp(10),
//                   paddingTop: hp(1),
//                   paddingHorizontal: wp(1),
//                 }}
//                 refreshControl={
//                   <RefreshControl
//                     refreshing={refreshing}
//                     onRefresh={onRefresh}
//                   />
//                 }
//               />
//             )}
//             <View style={styles.footer}>
//               <TouchableOpacity
//                 style={{flexDirection: "row", alignItems: "center"}}
//                 onPress={() => handleClose("Logout")}>
//                 <Text
//                   style={[
//                     styles.footerText,
//                     {fontSize: wp(4), marginRight: wp(2)},
//                   ]}>
//                   {t("logout")}
//                 </Text>
//                 <Icon
//                   name={"log-out-outline"}
//                   size={wp(5)}
//                   color={COLORS?.black}
//                 />
//               </TouchableOpacity>
//               <Text style={styles.footerText}>
//                 KAS ({Constants?.manifest?.version})
//               </Text>
//             </View>
//           </Animated.View>
//         </View>
//       </Modal>
//       <Modal transparent visible={logoutModalVisible} animationType="fade">
//         <View style={styles.logoutModalOverlay}>
//           <View style={styles.logoutModalContainer}>
//             <Text style={styles.logoutTitle}>{`${t("logout")} ? `}</Text>
//             <Text style={styles.logoutMessage}>{t("logout_confirmation")}</Text>
//             <View style={styles.logoutButtons}>
//               <TouchableOpacity
//                 style={[styles.logoutBtn, {backgroundColor: COLORS.gray}]}
//                 onPress={cancelLogout}>
//                 <Text style={styles.logoutBtnText}>{t("cancel")}</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.logoutBtn, {backgroundColor: COLORS.primary}]}
//                 onPress={confirmLogout}>
//                 <Text
//                   style={[
//                     styles.logoutBtnText,
//                     {
//                       color: COLORS.white,
//                     },
//                   ]}>
//                   {t("logout")}
//                 </Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>
//     </>
//   );
// }
// const styles = StyleSheet.create({
//   modalWrapper: {flex: 1, flexDirection: "row"},
//   overlay: {flex: 1, backgroundColor: "rgba(0,0,0,0.3)"},
//   container: {
//     position: "absolute",
//     top: wp(9),
//     bottom: hp(4),
//     width: SCREEN_WIDTH * 0.8,
//     backgroundColor: COLORS.white,
//     paddingVertical: hp(2.5),
//     paddingHorizontal: wp(3),
//     shadowColor: "#000",
//     shadowOpacity: 0.3,
//     shadowOffset: {width: 3, height: 0},
//     shadowRadius: 5,
//     elevation: 5,
//   },
//   menuItem: {
//     paddingVertical: hp(1.2),
//     flexDirection: "row",
//     alignItems: "center",
//     borderBottomWidth: wp(0.5),
//     borderColor: COLORS?.primary + "10",
//   },
//   menuText: {
//     fontSize: wp(3.2),
//     fontFamily: "Poppins_500Medium",
//     color: "#333",
//     textTransform: "capitalize",
//   },
//   footer: {
//     position: "absolute",
//     bottom: hp(2),
//     left: 0,
//     width: wp(80),
//     borderTopWidth: 1,
//     borderTopColor: "#CCC",
//     backgroundColor: COLORS.white,
//     alignItems: "center",
//     justifyContent: "space-between",
//     flexDirection: "row",
//     paddingHorizontal: hp(2.5),
//     height: hp(9),
//   },
//   footerText: {
//     fontSize: wp(3),
//     fontFamily: "Poppins_500Medium",
//     color: "#333",
//   },
//   logoutModalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.4)",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   logoutModalContainer: {
//     width: wp(80),
//     backgroundColor: "#fff",
//     borderRadius: wp(2),
//     padding: wp(5),
//     alignItems: "center",
//   },
//   logoutTitle: {
//     fontSize: wp(5),
//     fontFamily: "Poppins_600SemiBold",
//     marginBottom: hp(1),
//   },
//   logoutMessage: {
//     fontSize: wp(3.5),
//     fontFamily: "Poppins_400Regular",
//     marginBottom: hp(3),
//     textAlign: "center",
//   },
//   logoutButtons: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     width: "100%",
//   },
//   logoutBtn: {
//     flex: 1,
//     paddingVertical: hp(0.8),
//     marginHorizontal: wp(1),
//     borderRadius: wp(1),
//     alignItems: "center",
//   },
//   logoutBtnText: {
//     color: COLORS?.primary,
//     fontFamily: "Poppins_600SemiBold",
//     fontSize: wp(3.9),
//   },
// });
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import Constants from "expo-constants";
import { t } from "i18next";
import { useEffect, useState } from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  Image,
  Modal,
  Platform,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { useDispatch, useSelector } from "react-redux";
import { getStoredLanguage } from "../../app/i18ns";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import { fetchData } from "./api/Api";
import ProfileCard from "./profileCard";
import { setSidebarMenu } from "./store/store";

const SCREEN_WIDTH = Dimensions.get("window").width;
const SCREEN_HEIGHT = Dimensions.get("window").height;

// ---------- Shown when the API returns nothing ----------
const STATIC_MENU = [
  { id: "s1", key: "my_account", value: "My Account" },
  { id: "s2", key: "my_task", value: "My Task" },
  { id: "s3", key: "my_assign_task", value: "Assigned Task" },
  { id: "s4", key: "notification", value: "Notification" },
  { id: "s5", key: "our_stores", value: "Our Store" },
  { id: "s6", key: "reminder", value: "Reminder" },
  { id: "s7", key: "ChangeMpin", value: "Change MPIN" },
  { id: "s8", key: "settings", value: "Settings" },
];

// ---------- Static vector icon for each menu key ----------
const VECTOR_ICONS = {
  my_account: "person-outline",
  my_task: "clipboard-outline",
  my_assign_task: "people-outline",
  notification: "notifications-outline",
  our_stores: "storefront-outline",
  reminder: "alarm-outline",
  ChangeMpin: "lock-open-outline",
  settings: "settings-outline",
  terms_conditions: "document-text-outline",
  privacy_policy: "shield-checkmark-outline",
  digital_assets: "folder-open-outline",
  holiday_management: "calendar-outline",
  policy_management: "reader-outline",
  training_material: "school-outline",
  approval_management: "checkmark-done-outline",
  collection_location: "location-outline",
};
const DEFAULT_ICON = "apps-outline";

// API image if present, vector icon otherwise (also if the image fails to load)
const MenuIcon = ({ uri, name }) => {
  const [failed, setFailed] = useState(false);

  if (typeof uri === "string" && uri.trim() !== "" && !failed) {
    return (
      <Image
        source={{ uri }}
        onError={() => setFailed(true)}
        style={styles.menuIconImg}
        resizeMode="contain"
      />
    );
  }
  return (
    <Icon name={name} size={wp(6)} color="#333" style={styles.menuIconVec} />
  );
};

export default function SideMenu({ visible, onClose, onItemPress, profileCardData }) {
  const [slideAnim] = useState(new Animated.Value(-SCREEN_WIDTH * 0.8));
  const [menuData, setMenuData] = useState([]);
  const [loadingMenu, setLoadingMenu] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);
  const [pendingLogout, setPendingLogout] = useState(false);

  const SidebarMenu = useSelector((state) => state?.auth?.SidebarMenu);
  const profileDetails = useSelector(
    (state) => state?.auth?.profileDetails?.data,
  );
  const dispatch = useDispatch();
  const navigation = useNavigation();

  const employeeId = profileDetails?._id || profileDetails?.id;

  useEffect(() => {
    if (visible) {
      if (!SidebarMenu || SidebarMenu.length === 0) {
        loadSideMenu();
      } else {
        setMenuData(SidebarMenu);
      }
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: -SCREEN_WIDTH * 0.8,
        duration: 200,
        useNativeDriver: false,
      }).start();
    }
  }, [visible]);

  const loadSideMenu = async () => {
    setLoadingMenu(true);
    const lang = await getStoredLanguage();

    try {
      const response = await fetchData("app-employee-sidebar-menu", "POST", {
        user_id: employeeId,
        lang: lang ? lang : "en",
      });
      console.log("RESPONSE DATA:", JSON.stringify(response?.data, null, 2));

      if (Array.isArray(response?.data) && response.data.length > 0) {
        setMenuData(response.data);
        dispatch(setSidebarMenu(response.data));
      } else {
        setMenuData([]); // static list will show
      }
    } catch (err) {
      console.error("Side Menu API Error:", err);
      setMenuData([]); // static list will show
    } finally {
      setLoadingMenu(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadSideMenu();
    setRefreshing(false);
  };

  const handleClose = (label) => {
    if (label === "Logout") {
      setPendingLogout(true);
    }
    Animated.timing(slideAnim, {
      toValue: -SCREEN_WIDTH * 0.8,
      duration: 200,
      useNativeDriver: false,
    }).start(() => {
      onClose && onClose();

      // Open logout modal AFTER side menu closes
      if (label === "Logout") {
        setLogoutModalVisible(true);
        setPendingLogout(false);
      }
    });
  };

  const confirmLogout = async () => {
    setLogoutModalVisible(false);
    await AsyncStorage.clear();
    navigation.reset({
      index: 0,
      routes: [{ name: "MobileLogin" }],
    });
  };

  const cancelLogout = () => {
    setLogoutModalVisible(false);
  };

  const handleNavigation = (key) => {
    if (key == "my_task") {
      navigation.navigate("MyTaskListScreen", { status: null });
    }
    if (key == "my_assign_task") {
      navigation.navigate("AssignTaskListScreen");
    }
    if (key == "notification") {
      navigation.navigate("Notification");
    }
    if (key == "our_stores") {
      navigation.navigate("OurStoreScreen");
    }
    if (key == "terms_conditions") {
      navigation.navigate("TermsScreen");
    }
    if (key == "privacy_policy") {
      navigation.navigate("PrivacyPolicyScreen");
    }
    if (key == "settings") {
      navigation.navigate("SettingsScreen");
    }
    if (key == "my_account") {
      navigation.navigate("My Account");
    }
    if (key == "ChangeMpin") {
      navigation.navigate("ChangeMpin");
    }
    if (key == "reminder") {
      navigation.navigate("Remainder");
    }
    if (key == "digital_assets") {
      navigation.navigate("DigiAssets");
    }
    if (key == "holiday_management") {
      navigation.navigate("HolidayManagement");
    }
    if (key == "policy_management") {
      navigation.navigate("PolicyManagement");
    }
    if (key == "approval_management") {
      navigation.navigate("ApproveLeaveManagement");
    }
    if (key == "training_material") {
      navigation.navigate("TrainingMaterial");
    }
    if (key == "collection_location") {
      navigation.navigate("CollectionAreas");
    }
  };

  // const renderMenuItem = ({ item }) => {
  //   const displayText = item?.value || item?.key?.replace(/_/g, " ");
  //   // change these to the real field name the backend sends
  //   const apiIcon = item?.icon || item?.icon_url || item?.image;

  //   return (
  //     <TouchableOpacity
  //       style={styles.menuItem}
  //       activeOpacity={0.7}
  //       onPress={() => {
  //         handleNavigation(item?.key);
  //         handleClose(item?.key);
  //       }}>
  //       <MenuIcon
  //         uri={apiIcon}
  //         name={VECTOR_ICONS[item?.key] || DEFAULT_ICON}
  //       />
  //       <Text style={styles.menuText}>{displayText}</Text>
  //     </TouchableOpacity>
  //   );
  // };
const renderMenuItem = ({ item }) => {
  const displayText = item?.value || item?.key?.replace(/_/g, " ");
  // backend will send the image later – change to the real field name then
  const apiIcon = item?.icon || item?.icon_url || item?.image;

  return (
    <TouchableOpacity
      style={styles.menuItem}
      activeOpacity={0.7}
      onPress={() => {
        handleNavigation(item?.key);
        handleClose(item?.key);
      }}>
      <MenuIcon
        uri={apiIcon}
        name={VECTOR_ICONS[item?.key] || DEFAULT_ICON}
      />
      <Text style={styles.menuText}>{displayText}</Text>
      <Icon
        name="chevron-forward"
        size={wp(4.5)}
        color="#222"
        style={styles.chevron}
      />
    </TouchableOpacity>
  );
};
  const renderSkeleton = () => (
    <View
      style={[
        styles.menuItem,
        { backgroundColor: "#eee", height: hp(5), marginVertical: wp(1) },
      ]}
    />
  );

  // API list if it has items, otherwise the static list
  const listData = menuData.length > 0 ? menuData : STATIC_MENU;

  return (
    <>
     <Modal
  transparent
  visible={visible}
  animationType="none"
  statusBarTranslucent
  onRequestClose={handleClose}
>
  <View style={styles.modalWrapper}>
          {/* Overlay */}
          <TouchableWithoutFeedback onPress={handleClose}>
            <View style={styles.overlay} />
          </TouchableWithoutFeedback>

          <Animated.View style={[styles.container, { left: slideAnim }]}>
            <ProfileCard
  onClose={handleClose}
  data={profileCardData}
/> 

            {loadingMenu ? (
              <View>
                {[...Array(10)].map((_, index) => (
                  <View key={index}>{renderSkeleton()}</View>
                ))}
              </View>
            ) : (
              <FlatList
                data={listData}
                keyExtractor={(item, index) => `${item?.key}-${index}`}
                renderItem={renderMenuItem}
              contentContainerStyle={{
  paddingBottom: hp(10),   // keep, so the last item clears the footer
  paddingTop: hp(0.3),
  paddingHorizontal: 0,
}}
                refreshControl={
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                  />
                }
              />
            )}

            <View style={styles.footer}>
              <TouchableOpacity
                style={{ flexDirection: "row", alignItems: "center" }}
                onPress={() => handleClose("Logout")}>
                <Text
                  style={[
                    styles.footerText,
                    { fontSize: wp(4), marginRight: wp(2) },
                  ]}>
                  {t("logout")}
                </Text>
                <Icon
                  name={"log-out-outline"}
                  size={wp(5)}
                  color={COLORS?.black}
                />
              </TouchableOpacity>
              <Text style={styles.footerText}>
                AINTeam(
                {Constants?.expoConfig?.version ||
                  Constants?.manifest?.version}
                )
              </Text>
            </View>
          </Animated.View>
        </View>
      </Modal>

      {/* Logout confirmation */}
      <Modal transparent visible={logoutModalVisible} animationType="fade">
        <View style={styles.logoutModalOverlay}>
          <View style={styles.logoutModalContainer}>
            <Text style={styles.logoutTitle}>{`${t("logout")} ? `}</Text>
            <Text style={styles.logoutMessage}>{t("logout_confirmation")}</Text>
            <View style={styles.logoutButtons}>
              <TouchableOpacity
                style={[styles.logoutBtn, { backgroundColor: COLORS.gray }]}
                onPress={cancelLogout}>
                <Text style={styles.logoutBtnText}>{t("cancel")}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.logoutBtn, { backgroundColor: COLORS.primary }]}
                onPress={confirmLogout}>
                <Text style={[styles.logoutBtnText, { color: COLORS.white }]}>
                  {t("logout")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  modalWrapper: { flex: 1, flexDirection: "row" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.3)" },
  // container: {
  //   position: "absolute",
  //   top: wp(9),
  //   bottom: hp(4),
  //   width: SCREEN_WIDTH * 0.8,
  //   backgroundColor: COLORS.white,
  //   paddingVertical: hp(2.5),
  //   paddingHorizontal: wp(3),
  //   shadowColor: "#000",
  //   shadowOpacity: 0.3,
  //   shadowOffset: { width: 3, height: 0 },
  //   shadowRadius: 5,
  //   elevation: 5,
  // },
  menuItem: {
    paddingVertical: hp(1.),
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: wp(0.5),
    borderColor: COLORS?.primary + "10",
  },
  menuIconImg: {
    width: wp(6),
    height: wp(6),
    marginRight: hp(2),
  },
  menuIconVec: {
    width: wp(6),
    marginRight: hp(2),
    textAlign: "center",
  },
  menuText: {
    fontSize: wp(3.2),
    fontFamily: "Poppins_500Medium",
    color: "#333",
    textTransform: "capitalize",
  },
  container: {
  position: "absolute",
  top: 0,
  bottom: 0,
  width: SCREEN_WIDTH * 0.8,
  backgroundColor: COLORS.white,
  paddingTop:
    (Platform.OS === "android" ? StatusBar.currentHeight || 0 : hp(4)) + hp(0.3), // was hp(1)
  paddingHorizontal: wp(2),   // was wp(3)
  shadowColor: "#000",
  shadowOpacity: 0.3,
  shadowOffset: { width: 3, height: 0 },
  shadowRadius: 5,
  elevation: 5,
},
  // footer: {
  //   position: "absolute",
  //   bottom: hp(2),
  //   left: 0,
  //   width: wp(80),
  //   borderTopWidth: 1,
  //   borderTopColor: "#CCC",
  //   backgroundColor: COLORS.white,
  //   alignItems: "center",
  //   justifyContent: "space-between",
  //   flexDirection: "row",
  //   paddingHorizontal: hp(2.5),
  //   height: hp(9),
  // },
  footer: {
  position: "absolute",
  bottom: 0,
  left: 0,
  width: SCREEN_WIDTH * 0.8,
  borderTopWidth: 1,
  borderTopColor: "#CCC",
  backgroundColor: COLORS.white,
  alignItems: "center",
  justifyContent: "space-between",
  flexDirection: "row",
  paddingHorizontal: hp(2.5),
  height: hp(9),
},
menuItem: {
  paddingVertical: hp(1.1),   // was hp(1.6)
  flexDirection: "row",
  alignItems: "center",
  borderBottomWidth: 1,
  borderColor: "#D9D9D9",
},
menuText: {
  flex: 1, // pushes the chevron to the far right
  fontSize: wp(3.4),
  fontFamily: "Poppins_500Medium",
  color: "#222",
  textTransform: "capitalize",
},
chevron: {
  marginLeft: wp(2),
},
  footerText: {
    fontSize: wp(3),
    fontFamily: "Poppins_500Medium",
    color: "#333",
  },
  logoutModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  logoutModalContainer: {
    width: wp(80),
    backgroundColor: "#fff",
    borderRadius: wp(2),
    padding: wp(5),
    alignItems: "center",
  },
  logoutTitle: {
    fontSize: wp(5),
    fontFamily: "Poppins_600SemiBold",
    marginBottom: hp(1),
  },
  logoutMessage: {
    fontSize: wp(3.5),
    fontFamily: "Poppins_400Regular",
    marginBottom: hp(3),
    textAlign: "center",
  },
  logoutButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  logoutBtn: {
    flex: 1,
    paddingVertical: hp(0.8),
    marginHorizontal: wp(1),
    borderRadius: wp(1),
    alignItems: "center",
  },
  logoutBtnText: {
    color: COLORS?.primary,
    fontFamily: "Poppins_600SemiBold",
    fontSize: wp(3.9),
  },
});