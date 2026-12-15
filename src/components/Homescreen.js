
// import messaging from "@react-native-firebase/messaging";
// import { useFocusEffect, useNavigation } from "@react-navigation/native";
// import * as Location from "expo-location";
// import { useCallback, useEffect, useRef, useState } from "react";
// import { useTranslation } from "react-i18next";
// import {
//   AppState,
//   Linking,
//   RefreshControl,
//   ScrollView,
//   StyleSheet,
//   Text,
//   View,
// } from "react-native";
// import { useSelector } from "react-redux";
// import { getStoredLanguage } from "../../app/i18ns";
// import { COLORS } from "../../app/resources/colors";
// import { hp } from "../../app/resources/dimensions";
// import { useToast } from "../../constants/ToastContext";
// import HomeSkeleton from "../../homeSkelton";
// import { navigationRef, navigate as rootNavigate } from "../components/navigation/RootNavigation";
// import { fetchData } from "./api/Api";
// import AttendanceManagement from "./AttendanceManagement";
// import BackgroundLocationDisclosure from "./BackgroundLocationDisclosure";
// import CreateTaskButton from "./CreateTaskButton";
// import ForegroundLocationDisclosure from "./Foregroundlocationdisclosure";
// import Header from "./Header";
// import InAppNotificationModal from "./InappNotification";
// import LanguageMenu from "./LanguageMenu";
// import MobilePunchManagement from "./MobilePunchManagement";
// import PolicyReminderModal from "./PolicyReminderModal";
// import PunchCardComponent from "./PunchCardComponent";
// import QuickActions from "./QuickActions";
// import SideMenu from "./Sidemenu";
// import TaskRow from "./TaskRow";
// import TaskStats from "./Taskstats";



// // Finds a section by name from the "sections" array
// const getSection = (data, name) =>
//   data?.sections?.find((s) => s.section === name)?.[name];

// // my_tasks / assign_tasks don't have a [name] key, they hold today_tasks / total_tasks directly
// const getTaskSection = (data, name) =>
//   data?.sections?.find((s) => s.section === name);
// export default function Homescreen() {
//   const [isMenuOpen, setIsMenuOpen] = useState(false);
//   const [langMenuMOdal, setOpenLangMenu] = useState(false);
//   const [punchLoading, setpunchLoading] = useState(false);
//   const [homepageData, setHomepageData] = useState(null);
//   console.log(homepageData,"homehomescreen")
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [lang, setLang] = useState(null);
//   const [notifModalVisible, setNotifModalVisible] = useState(false);
//   const [notifData, setNotifData] = useState(null);
//   const [policyReminderVisible, setPolicyReminderVisible] = useState(false);
//   const [pendingCount, setPendingCount] = useState(0);
//   const [isForcedPolicy, setIsForcedPolicy] = useState(false);
//   const { t } = useTranslation();
//   const { showToast } = useToast();

//   const navigation = useNavigation();
// console.log("empDetails", JSON.stringify(empDetails, null, 2));
// console.log("profileDetails", JSON.stringify(profileDetails, null, 2));
// console.log("siteDetails", JSON.stringify(siteDetails, null, 2));
// console.log("homepageData", JSON.stringify(homepageData, null, 2));
//   // const siteDetails = useSelector((state) => state.auth?.siteDetails?.data[0]);
//   const siteDetails = useSelector((state) => state.auth?.siteDetails?.data?.[0]);
//   console.log(siteDetails,"sitedetails")
//   const profileDetails = useSelector(
//     (state) => state?.auth?.profileDetails?.data,
//   );
// console.log(profileDetails,"profile")
//   // --- use _id (Mongo-style) with fallback to id ---
//   const employeeId = profileDetails?._id || profileDetails?.id;

//   // ---------------- Location / permission state ----------------
//   const [location, setLocation] = useState(null);
//   const [locationPermission, setLocationPermission] = useState(null);
//   const [bgPermissionGranted, setBgPermissionGranted] = useState(false);

//   // First modal shown, BEFORE any permission is requested at all
//   const [showBgDisclosure, setShowBgDisclosure] = useState(false);
//   // Reused as the "go to Settings for Allow all the time" disclosure
//   const [showForegroundDisclosure, setShowForegroundDisclosure] = useState(false);

//   const awaitingSettingsReturnRef = useRef(false);
//   const pendingPunchCallbackRef = useRef(null);
//   const appStateRef = useRef(AppState.currentState);

//   // ---- On mount: ONLY CHECK current permission status. Never request. ----
//   // No system dialog or disclosure modal is triggered here — this just
//   // decides whether the BackgroundLocationDisclosure needs to be shown.
//   const locationSubRef = useRef(null);
//   const [appImages, setAppImages] = useState({});

// const fetchAppImages = async () => {
//   try {
//     const res = await fetchData("app-employee-images", "POST", {});//common images api
//     console.log("APP IMAGES:", JSON.stringify(res)); 
//     if (res?.text === "Success") {
//       setAppImages(res.data ?? {});
//     }
//   } catch (error) {
//     console.log("App images error:", error);
//   }
// };

// useEffect(() => {
//   fetchAppImages();
// }, []);

// useEffect(() => {
//   const checkPermissions = async () => {
//     try {
//       const bg = await Location.getBackgroundPermissionsAsync();
//       console.log("Background permission (checked):", bg.status, bg.granted);
//       setBgPermissionGranted(bg.granted);

//       const fg = await Location.getForegroundPermissionsAsync();
//       console.log("Foreground permission (checked):", fg.status, fg.granted);
//       setLocationPermission(fg.status === "granted");

//       if (fg.status === "granted") {
//         // Get an immediate fix first (fast UI feedback)...
//         try {
//           const currentLocation = await Location.getCurrentPositionAsync({});
//           setLocation(currentLocation.coords);
//         } catch (e) {
//           console.log("Initial location fetch failed:", e);
//         }

//         // ...then keep it fresh for as long as the screen is mounted
//         locationSubRef.current = await Location.watchPositionAsync(
//           { accuracy: Location.Accuracy.High, timeInterval: 5000, distanceInterval: 5 },
//           (pos) => setLocation(pos.coords),
//         );
//       }

//       if (!bg.granted) {
//         setShowBgDisclosure(true);
//       }
//     } catch (error) {
//       console.log("Location Error:", error);
//     }
//   };
//   checkPermissions();

//   return () => {
//     locationSubRef.current?.remove();
//   };
// }, []);

//   /**
//    * Fires ONLY when the user taps "Continue" on BackgroundLocationDisclosure.
//    * Step 1: request foreground ("while using the app") permission.
//    * Step 2: if granted, immediately try background ("all the time").
//    * Step 3: if background isn't granted directly, show the Foreground
//    *         disclosure (reused) as the "go enable Allow all the time in
//    *         Settings" step — again, nothing happens until THAT Continue
//    *         is tapped.
//    */
//   const handleDisclosureAllow = async () => {
//     setShowBgDisclosure(false);
//     try {
//       const { status } = await Location.requestForegroundPermissionsAsync();
//       const granted = status === "granted";
//       console.log("Foreground permission (requested):", status, granted);
//       setLocationPermission(granted);

//       if (!granted) {
//         pendingPunchCallbackRef.current = null;
//         showToast("Location permission is required to punch in", "info");
//         return;
//       }

//       const currentLocation = await Location.getCurrentPositionAsync({});
//       console.log("Current location:", currentLocation.coords);
//       setLocation(currentLocation.coords);

//       locationSubRef.current?.remove();
// locationSubRef.current = await Location.watchPositionAsync(
//   { accuracy: Location.Accuracy.High, timeInterval: 5000, distanceInterval: 5 },
//   (pos) => setLocation(pos.coords),
// );

//       const bg = await Location.requestBackgroundPermissionsAsync();
//       console.log("Background permission (requested):", bg.status, bg.granted);
//       setBgPermissionGranted(bg.granted);

//       if (bg.granted) {
//         const cb = pendingPunchCallbackRef.current;
//         pendingPunchCallbackRef.current = null;
//         cb?.();
//         return;
//       }

//       // "Allow all the time" wasn't granted directly (common on Android 11+).
//       // Show the disclosure; DO NOT open Settings yet — wait for its
//       // own "Continue" tap.
//       setShowForegroundDisclosure(true);
//     } catch (error) {
//       console.log("Location Error:", error);
//     }
//   };

//   const handleDisclosureDeny = () => {
//     setShowBgDisclosure(false);
//     pendingPunchCallbackRef.current = null;
//     showToast("Location permission is required to punch in", "info");
//   };

//   /**
//    * Fires ONLY when the user taps "Continue" on the settings disclosure
//    * (ForegroundLocationDisclosure, reused). This is the single place
//    * Linking.openSettings() is called.
//    */
//   const handleSettingsDisclosureAllow = () => {
//     setShowForegroundDisclosure(false);
//     awaitingSettingsReturnRef.current = true;
//     Linking.openSettings();
//   };

//   const handleSettingsDisclosureDeny = () => {
//     setShowForegroundDisclosure(false);
//     awaitingSettingsReturnRef.current = false;
//     pendingPunchCallbackRef.current = null;
//     showToast("Background location is required to punch in", "info");
//   };

//   // Entry point used by MobilePunchManagement before punch-in.
//   // If background permission was denied/revoked, this re-triggers the
//   // same disclosure flow from the top (shows BackgroundLocationDisclosure
//   // again — still gated on the user tapping Continue).
//   const requestPunchPermission = useCallback(
//     (onGranted) => {
//       if (bgPermissionGranted) {
//         onGranted?.();
//         return;
//       }
//       pendingPunchCallbackRef.current = onGranted;
//       setShowBgDisclosure(true);
//     },
//     [bgPermissionGranted],
//   );

//   // Handle returning from Settings after granting "Allow all the time".
//   // This only re-checks permission — it never opens a modal or requests
//   // anything on its own.
//   useEffect(() => {
//     const appStateSub = AppState.addEventListener("change", async (nextState) => {
//       console.log("AppState changed:", appStateRef.current, "->", nextState);

//       if (
//         appStateRef.current.match(/inactive|background/) &&
//         nextState === "active" &&
//         awaitingSettingsReturnRef.current
//       ) {
//         awaitingSettingsReturnRef.current = false;

//         const bg = await Location.getBackgroundPermissionsAsync();
//         console.log("Background permission after settings return:", bg.status, bg.granted);
//         setBgPermissionGranted(bg.granted);

//         if (bg.granted) {
//           const cb = pendingPunchCallbackRef.current;
//           pendingPunchCallbackRef.current = null;
//           cb?.();
//         } else {
//           pendingPunchCallbackRef.current = null;
//           showToast(
//             "Background location still isn't allowed — punch in was cancelled",
//             "info",
//           );
//         }
//       }
//       appStateRef.current = nextState;
//     });

//     return () => appStateSub.remove();
//   }, [showToast]);

//   // ---------------- Existing homepage logic ----------------

//  const getPendingPolicyCount = async () => {
//     if (!employeeId) return;

//     try {
//       const response = await fetchData("mob-get-policy-pending-count", "POST", {
//         employeeId,
//         status: "",
//         page: 1,
//         limit: 20,
//       });

//       console.log("Policy Count API Response:", response);

//       if (response?.success) {
//         const count = response?.count || 0;
//         const forced = response?.forced || false;   

//         setPendingCount(count);
//         setIsForcedPolicy(forced);                   

//         if (count > 0) {
//           setPolicyReminderVisible(true);
//         } else {
//           setPolicyReminderVisible(false);
//         }
//       } else {
//         setPendingCount(0);
//         setIsForcedPolicy(false);                     
//         setPolicyReminderVisible(false);
//       }
//     } catch (error) {
//       console.log("Pending Policy Error:", error);
//       setPendingCount(0);
//       setIsForcedPolicy(false);                       
//       setPolicyReminderVisible(false);
//     }
//   };

//   useEffect(() => {
//     getStoredLanguage().then((storedLang) => {
//       setLang(storedLang || "en");
//     });
//   }, []);

//   const fetchHomepageData = async () => {
//     if (!employeeId) return;
//     try {
//       if (!refreshing) setLoading(true);
//       const response = await fetchData("app-employee-homepage", "POST", {
//         user_id: employeeId,
//         lang: lang || "en",
//       });
//       console.log("Homepage API response:", JSON.stringify(response, null, 2));
//       if (
//         response?.text === "Success" ||
//         response?.text === "Fetched successfully"
//       ) {
//         setHomepageData(response.data);
//        console.log("homepage",JSON.stringify(response.data,null,2))
//       } else {
//         console.warn("API returned failure:", response);
//       }
//     } catch (error) {
//       console.error("API Error:", error);
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   };
//   useEffect(() => {
//     fetchHomepageData();
//   }, [employeeId, lang]);

//   useFocusEffect(
//     useCallback(() => {
//       fetchHomepageData();
//       getPendingPolicyCount();

//       return () => {};
//     }, [employeeId, lang]),
//   );

 

//   useEffect(() => {
//     console.log("Profile:", profileDetails);
//     console.log("Lang:", lang);

//     if (employeeId && lang) {
//       console.log("Calling getPendingPolicyCount...");
//       getPendingPolicyCount();
//     }
//   }, [employeeId, lang]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchHomepageData();
//     getPendingPolicyCount();
//   };
//   // const empDetails = getSection(homepageData, "employee_details");

// const headerImage = getSection(homepageData, "header_image");



// const attendanceSummary = getSection(homepageData, "attendance");
// const empDetails = getSection(homepageData, "employee_details");
// const headerImageUrl = getSection(homepageData, "header_image"); // already a string
// const myTasks = getTaskSection(homepageData, "my_tasks")?.total_tasks;
// // const getSection = (name) =>
// //   homepageData?.sections?.find((s) => s.section === name);

// const taskOverviewData = {
//   completed: Number(myTasks?.completed || 0),
//   inProgress: Number(myTasks?.in_progress || 0),
//   movedToQc: Number(myTasks?.waiting_for_approval || 0),
//   openTasks: Number(myTasks?.open || 0),
//   openTickets: 0, // not in this API yet
//   rework: Number(myTasks?.re_work || 0),
//   overdue: Number(myTasks?.over_due || 0),
// };

// // const headerData = {
// //   greeting: empDetails?.welcome_text,
// //   name: empDetails?.name,
// //   title: siteDetails?.name,
// //   subtitle: empDetails?.designation || empDetails?.employee_id,
// //   avatarUrl: profileDetails?.profile_image || profileDetails?.photo,
// //   notificationCount: Number(homepageData?.notification_count) || 0,
// //   bannerUrl: headerImageUrl || appImages?.homeBanner || headerImage,
// //   logoUrl: appImages?.headerlogo,
// //   chatCount: Number(homepageData?.chat_count) || 0,
// // };
// const headerData = {
//   greeting: empDetails?.welcome_text,   // Header falls back to time-based greeting
//   name: empDetails?.name || profileDetails?.name,
//   title: empDetails?.branch_name || siteDetails?.name || "Madurai Branch",
//   subtitle: empDetails?.designation ||  empDetails?.employee_id ||"Sales Executive",
//   avatarUrl:
//     empDetails?.profile_image ||
//     profileDetails?.profile_image ||
//     profileDetails?.photo ||
//     null,                               
//   logoUrl:
//     getSection(homepageData, "header_logo") || siteDetails?.["header-logo"],
//   notificationCount: Number(homepageData?.notification_count) || 0,
//   chatCount: Number(homepageData?.chat_count) || 0,
//   bannerUrl: headerImageUrl || appImages?.homeBanner,
// };

// const createTaskData = {
//   label: "Create Task",
//   // canCreate: homepageData?.allowCreateTask,
//   canCreate:true,
// };

// const quickItems = [
//   { key: "task", label: t("My Task"), icon: "clipboard-outline", route: "MyTaskListScreen" },
//   { key: "leave", label: t("Apply Leave"), icon: "document-text-outline", route: "LeaveManagement" },
//   { key: "assigned", label: t("Assigned Task"), icon: "people-outline", route: "AssignTaskListScreen" },
//   { key: "areas", label: t("Collection Area"), icon: "book-outline", route: "CollectionAreas" },
//   { key: "attendance", label: t("Attendance"), icon: "calendar-outline", route: "AttendanceLog" },
//   { key: "payroll", label: t("Payroll"), icon: "cash-outline", route: "Employeepayrollscreen"},
// ];

// const attendanceData = {
//   status: homepageData?.attendance_status,  
//   login: homepageData?.login_time,
//   logout: homepageData?.logout_time,
//   worked: homepageData?.worked_hours,
//   breakTaken: homepageData?.break_taken,
//   shiftTiming: homepageData?.shift_timing,
//   breakUsed: homepageData?.break_used,
//   breakLimit: homepageData?.break_limit,
//   breakRemaining: homepageData?.break_remaining,
// };

// const openPolicy = async () => {
//     const response = await fetchData("mob-get-my-policies", "POST", {
//       employeeId,
//     });

//     if (response?.success && response?.data?.length > 0) {
//       const selectedPolicy =
//         response.data.find((p) => p.policy?.forceAcknowledge) ||
//         response.data[0];

//       if (!selectedPolicy?.policy?._id) {
//         console.warn("openPolicy: selectedPolicy.policy._id missing", selectedPolicy);
//         showToast("Unable to open policy right now", "error");
//         return;
//       }

//       setPolicyReminderVisible(false);

//       setTimeout(() => {
//         console.log("navigationRef.isReady():", navigationRef.isReady());   // 👈 temp debug
//         rootNavigate("PolicyDetails", {
//           policyId: selectedPolicy.policy._id,
//           forceAcknowledge: selectedPolicy.policy.forceAcknowledge || false,
//         });
//       }, 300);
//     } else {
//       console.warn("openPolicy: no policies returned", response);
//     }
//   };
//   const profileCardData = {
//   name: empDetails?.name || profileDetails?.name,
//   empId: empDetails?.employee_id || profileDetails?.employee_id,
//   photoUrl: profileDetails?.profile_image,
//   bgUrl: appImages?.sidebarbg,   
// };
//   return (
//     <View style={styles.container}>
//       <ScrollView
//         style={styles.scrollContainer}
//         contentContainerStyle={styles.scrollContent}
//         showsVerticalScrollIndicator={false}
//         refreshControl={
//           <RefreshControl
//             refreshing={refreshing}
//             onRefresh={onRefresh}
//             colors={[COLORS.primary]}
//             tintColor={COLORS.primary}
//             progressBackgroundColor={COLORS.viewBackground}
//           />
//         }>
//         <Header
//           data={headerData}
//           onMenu={() => setIsMenuOpen(!isMenuOpen)}
//           onLanguage={() => setOpenLangMenu(true)}
//           onNotification={() => navigation.navigate("Notification")}
//           onChat={() => navigation.navigate("Chats")}
          
//         />

//         {loading ? (
//           <HomeSkeleton />
//         ) : homepageData ? (
//           <>
//             <View style={styles.punchOverlap}>
//               <PunchCardComponent
//                 status="in"
//                 punchTime="09:30"
//                 onPunchOut={() => console.log("punch out")}
//                 onStartBreak={() => console.log("start break")}
//                 onEndBreak={() => console.log("end break")}
//               />
//             </View>

//             <QuickActions
//               items={quickItems}
//               onPress={(item) => navigation.navigate(item.route)}
//             />

//             <MobilePunchManagement
//   data={attendanceData}
//   location={location}
//   cardImage={appImages?.workshiftingcard}
//   onAttendanceLog={() => navigation.navigate("AttendanceLog")}
// />

//             <AttendanceManagement summary={attendanceSummary} />
//             <TaskStats
//               data={taskOverviewData}
//               onPressItem={(key) => navigation.navigate("TaskManagementAdmin")}
//             />
//             <TaskRow homepageData={homepageData} />
//             <CreateTaskButton
//               data={createTaskData}
//               onPress={() => navigation.navigate("CreateTask")}
//             />
//           </>
//         ) : (
//           <View style={styles.loaderContainer}>
//             <Text>{t("no_data")}</Text>
//           </View>
//         )}
//       </ScrollView>

//       {/* Everything below is OUTSIDE the ScrollView */}
//       {/* <SideMenu visible={isMenuOpen} onClose={() => setIsMenuOpen(false)} /> */}
//       <SideMenu
//   visible={isMenuOpen}
//   onClose={() => setIsMenuOpen(false)}
//   profileCardData={profileCardData}
// />
//       <LanguageMenu
//         visible={langMenuMOdal}
//         onClose={() => setOpenLangMenu(false)}
//         loadData={(newLang) => {
//           setLang(newLang);
//           fetchHomepageData();
//         }}
//       />
//       <InAppNotificationModal
//         visible={notifModalVisible}
//         title={notifData?.title}
//         message={notifData?.body}
//         onClose={() => setNotifModalVisible(false)}
//         onPress={() => {
//           console.log("Notification clicked:", notifData?.data);
//         }}
//       />
//       <PolicyReminderModal
//         visible={policyReminderVisible}
//         pendingCount={pendingCount}
//         forceAcknowledge={isForcedPolicy}
//         onClose={() => {
//           if (!isForcedPolicy) setPolicyReminderVisible(false);
//         }}
//         onViewPolicy={openPolicy}
//       />
//       <BackgroundLocationDisclosure
//         visible={showBgDisclosure}
//         onAllow={handleDisclosureAllow}
//         onDeny={handleDisclosureDeny}
//       />
//       <ForegroundLocationDisclosure
//         visible={showForegroundDisclosure}
//         onAllow={handleSettingsDisclosureAllow}
//         onDeny={handleSettingsDisclosureDeny}
//       />
//     </View>
//   );
// }
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: COLORS.background,
//   },
//   scrollContainer: {
//     flex: 1,
//     width: "100%",
//   },
//   scrollContent: {
//     paddingBottom: 20,
//   },
//   punchOverlap: {
//     marginTop: -hp(4),
//     zIndex: 10,
//     elevation: 10,
//   },
//   loaderContainer: {
//     flex: 1,
//     height: 200,
//     justifyContent: "center",
//     alignItems: "center",
//   },
// });


import messaging from "@react-native-firebase/messaging";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import * as Location from "expo-location";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AppState,
  Linking,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSelector } from "react-redux";
import { getStoredLanguage } from "../../app/i18ns";
import { COLORS } from "../../app/resources/colors";
import { hp } from "../../app/resources/dimensions";
import { useToast } from "../../constants/ToastContext";
import HomeSkeleton from "../../homeSkelton";
import {
  navigationRef,
  navigate as rootNavigate,
} from "../components/navigation/RootNavigation";
import { fetchData } from "./api/Api";
import AttendanceManagement from "./AttendanceManagement";
import BackgroundLocationDisclosure from "./BackgroundLocationDisclosure";
import ForegroundLocationDisclosure from "./Foregroundlocationdisclosure";
import Header from "./Header";
import InAppNotificationModal from "./InappNotification";
import LanguageMenu from "./LanguageMenu";
import MobilePunchManagement from "./MobilePunchManagement";
import PolicyReminderModal from "./PolicyReminderModal";
import PunchCardComponent from "./PunchCardComponent";
import QuickActions from "./QuickActions";
import SideMenu from "./Sidemenu";
import TaskRow from "./TaskRow";
import TaskStats from "./Taskstats";

// Finds a section by name from the "sections" array
const getSection = (data, name) =>
  data?.sections?.find((s) => s.section === name)?.[name];

// my_tasks / assign_tasks don't have a [name] key, they hold today_tasks / total_tasks directly
const getTaskSection = (data, name) =>
  data?.sections?.find((s) => s.section === name);

export default function Homescreen() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [langMenuMOdal, setOpenLangMenu] = useState(false);
  const [punchLoading, setpunchLoading] = useState(false);
  const [homepageData, setHomepageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lang, setLang] = useState(null);
  const [notifModalVisible, setNotifModalVisible] = useState(false);
  const [notifData, setNotifData] = useState(null);
  const [policyReminderVisible, setPolicyReminderVisible] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [isForcedPolicy, setIsForcedPolicy] = useState(false);
  const { t } = useTranslation();
  const { showToast } = useToast();

  const navigation = useNavigation();

  const siteDetails = useSelector(
    (state) => state.auth?.siteDetails?.data?.[0],
  );
  const profileDetails = useSelector(
    (state) => state?.auth?.profileDetails?.data,
  );

  // --- use _id (Mongo-style) with fallback to id ---
  const employeeId = profileDetails?._id || profileDetails?.id;

  // ---------------- Location / permission state ----------------
  const [location, setLocation] = useState(null);
  const [locationPermission, setLocationPermission] = useState(null);
  const [bgPermissionGranted, setBgPermissionGranted] = useState(false);

  // First modal shown, BEFORE any permission is requested at all
  const [showBgDisclosure, setShowBgDisclosure] = useState(false);
  // Reused as the "go to Settings for Allow all the time" disclosure
  const [showForegroundDisclosure, setShowForegroundDisclosure] =
    useState(false);

  const awaitingSettingsReturnRef = useRef(false);
  const pendingPunchCallbackRef = useRef(null);
  const appStateRef = useRef(AppState.currentState);
  const locationSubRef = useRef(null);
  const [appImages, setAppImages] = useState({});

  const fetchAppImages = async () => {
  try {
    const res = await fetchData("get-app-images", "GET");
    console.log("APP IMAGES FULL RESPONSE:", JSON.stringify(res, null, 2));

    if (res?.success && Array.isArray(res.data)) {
      const imageMap = {};
      res.data.forEach((img) => {
        imageMap[img.name] = img.url;
      });
      setAppImages(imageMap);
    }
  } catch (error) {
    console.log("App images error:", error);
  }
};
  useEffect(() => {
    fetchAppImages();
  }, []);

  // ---- On mount: ONLY CHECK current permission status. Never request. ----
  useEffect(() => {
    const checkPermissions = async () => {
      try {
        const bg = await Location.getBackgroundPermissionsAsync();
        console.log("Background permission (checked):", bg.status, bg.granted);
        setBgPermissionGranted(bg.granted);

        const fg = await Location.getForegroundPermissionsAsync();
        console.log("Foreground permission (checked):", fg.status, fg.granted);
        setLocationPermission(fg.status === "granted");

        if (fg.status === "granted") {
          // Get an immediate fix first (fast UI feedback)...
          try {
            const currentLocation = await Location.getCurrentPositionAsync({});
            setLocation(currentLocation.coords);
          } catch (e) {
            console.log("Initial location fetch failed:", e);
          }

          // ...then keep it fresh for as long as the screen is mounted
          locationSubRef.current = await Location.watchPositionAsync(
            {
              accuracy: Location.Accuracy.High,
              timeInterval: 5000,
              distanceInterval: 5,
            },
            (pos) => setLocation(pos.coords),
          );
        }

        if (!bg.granted) {
          setShowBgDisclosure(true);
        }
      } catch (error) {
        console.log("Location Error:", error);
      }
    };
    checkPermissions();

    return () => {
      locationSubRef.current?.remove();
    };
  }, []);

  /**
   * Fires ONLY when the user taps "Continue" on BackgroundLocationDisclosure.
   * Step 1: request foreground ("while using the app") permission.
   * Step 2: if granted, immediately try background ("all the time").
   * Step 3: if background isn't granted directly, show the Foreground
   *         disclosure (reused) as the "go enable Allow all the time in
   *         Settings" step.
   */
  const handleDisclosureAllow = async () => {
    setShowBgDisclosure(false);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      const granted = status === "granted";
      console.log("Foreground permission (requested):", status, granted);
      setLocationPermission(granted);

      if (!granted) {
        pendingPunchCallbackRef.current = null;
        showToast("Location permission is required to punch in", "info");
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});
      console.log("Current location:", currentLocation.coords);
      setLocation(currentLocation.coords);

      locationSubRef.current?.remove();
      locationSubRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000,
          distanceInterval: 5,
        },
        (pos) => setLocation(pos.coords),
      );

      const bg = await Location.requestBackgroundPermissionsAsync();
      console.log("Background permission (requested):", bg.status, bg.granted);
      setBgPermissionGranted(bg.granted);

      if (bg.granted) {
        const cb = pendingPunchCallbackRef.current;
        pendingPunchCallbackRef.current = null;
        cb?.();
        return;
      }

      // "Allow all the time" wasn't granted directly (common on Android 11+).
      setShowForegroundDisclosure(true);
    } catch (error) {
      console.log("Location Error:", error);
    }
  };

  const handleDisclosureDeny = () => {
    setShowBgDisclosure(false);
    pendingPunchCallbackRef.current = null;
    showToast("Location permission is required to punch in", "info");
  };

  /**
   * Fires ONLY when the user taps "Continue" on the settings disclosure.
   * This is the single place Linking.openSettings() is called.
   */
  const handleSettingsDisclosureAllow = () => {
    setShowForegroundDisclosure(false);
    awaitingSettingsReturnRef.current = true;
    Linking.openSettings();
  };

  const handleSettingsDisclosureDeny = () => {
    setShowForegroundDisclosure(false);
    awaitingSettingsReturnRef.current = false;
    pendingPunchCallbackRef.current = null;
    showToast("Background location is required to punch in", "info");
  };

  // Entry point used by MobilePunchManagement before punch-in.
  const requestPunchPermission = useCallback(
    (onGranted) => {
      if (bgPermissionGranted) {
        onGranted?.();
        return;
      }
      pendingPunchCallbackRef.current = onGranted;
      setShowBgDisclosure(true);
    },
    [bgPermissionGranted],
  );

  // Handle returning from Settings after granting "Allow all the time".
  useEffect(() => {
    const appStateSub = AppState.addEventListener(
      "change",
      async (nextState) => {
        if (
          appStateRef.current.match(/inactive|background/) &&
          nextState === "active" &&
          awaitingSettingsReturnRef.current
        ) {
          awaitingSettingsReturnRef.current = false;

          const bg = await Location.getBackgroundPermissionsAsync();
          console.log(
            "Background permission after settings return:",
            bg.status,
            bg.granted,
          );
          setBgPermissionGranted(bg.granted);

          if (bg.granted) {
            const cb = pendingPunchCallbackRef.current;
            pendingPunchCallbackRef.current = null;
            cb?.();
          } else {
            pendingPunchCallbackRef.current = null;
            showToast(
              "Background location still isn't allowed — punch in was cancelled",
              "info",
            );
          }
        }
        appStateRef.current = nextState;
      },
    );

    return () => appStateSub.remove();
  }, [showToast]);

  // ---------------- Homepage logic ----------------

  const getPendingPolicyCount = async () => {
    if (!employeeId) return;

    try {
      const response = await fetchData("mob-get-policy-pending-count", "POST", {
        employeeId,
        status: "",
        page: 1,
        limit: 20,
      });

      console.log("Policy Count API Response:", response);

      if (response?.success) {
        const count = response?.count || 0;
        const forced = response?.forced || false;

        setPendingCount(count);
        setIsForcedPolicy(forced);
        setPolicyReminderVisible(count > 0);
      } else {
        setPendingCount(0);
        setIsForcedPolicy(false);
        setPolicyReminderVisible(false);
      }
    } catch (error) {
      console.log("Pending Policy Error:", error);
      setPendingCount(0);
      setIsForcedPolicy(false);
      setPolicyReminderVisible(false);
    }
  };

  useEffect(() => {
    getStoredLanguage().then((storedLang) => {
      setLang(storedLang || "en");
    });
  }, []);

  const fetchHomepageData = async () => {
    if (!employeeId) {
      setLoading(false);
      return;
    }
    try {
      if (!refreshing) setLoading(true);
      const response = await fetchData("app-employee-homepage", "POST", {
        user_id: employeeId,
        lang: lang || "en",
      });
      console.log("HOMEPAGE FULL RESPONSE:", JSON.stringify(response, null, 2));
      if (
        response?.text === "Success" ||
        response?.text === "Fetched successfully"
      ) {
        console.log(
          "[HomeHeader] Backend app-employee-homepage header_image:",
          getSection(response.data, "header_image") ?? "(empty)",
        );
        setHomepageData(response.data);
      } else {
        console.warn("API returned failure:", response);
      }
    } catch (error) {
      console.error("API Error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchHomepageData();
  }, [employeeId, lang]);

  useFocusEffect(
    useCallback(() => {
      fetchHomepageData();
      getPendingPolicyCount();

      return () => {};
    }, [employeeId, lang]),
  );

  // ---------------- Firebase foreground notification (same as kas) ----------------
  useEffect(() => {
    const unsubscribeOnMessage = messaging().onMessage(
      async (notification) => {
        console.log("🔔 Foreground notification received");
        setNotifData({
          title: notification?.notification?.title || notification?.data?.title,
          body: notification?.notification?.body || notification?.data?.body,
          data: notification?.data,
        });
        setNotifModalVisible(true);
      },
    );
    return () => {
      unsubscribeOnMessage();
    };
  }, []);

  useEffect(() => {
    if (employeeId && lang) {
      getPendingPolicyCount();
    }
  }, [employeeId, lang]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchHomepageData();
    getPendingPolicyCount();
  };

  // ---------------- Data mapping for UI ----------------
  const attendanceSummary = getSection(homepageData, "attendance");
  const empDetails = getSection(homepageData, "employee_details");
  const headerImageUrl = getSection(homepageData, "header_image"); // already a string
  const myTasks = getTaskSection(homepageData, "my_tasks")?.total_tasks;

  const taskOverviewData = {
    completed: Number(myTasks?.completed || 0),
    inProgress: Number(myTasks?.in_progress || 0),
    movedToQc: Number(myTasks?.waiting_for_approval || 0),
    openTasks: Number(myTasks?.open || 0),
    openTickets: 0, // not in this API yet
    rework: Number(myTasks?.re_work || 0),
    overdue: Number(myTasks?.over_due || 0),
  };

  const headerData = {
  greeting: empDetails?.welcome_text, // Header falls back to time-based greeting
  name: empDetails?.name || profileDetails?.name,
  title: empDetails?.branch_name || siteDetails?.name || "Madurai Branch",
  subtitle:
    empDetails?.designation || empDetails?.employee_id || "Sales Executive",
  avatarUrl:
    empDetails?.profile_image ||
    profileDetails?.profile_image ||
    profileDetails?.photo ||
    null,
  logoUrl:
    appImages?.headerlogo ||
    getSection(homepageData, "header_logo") ||
    siteDetails?.["header-logo"],
  notificationCount: Number(homepageData?.notification_count) || 0,
  chatCount: Number(homepageData?.chat_count) || 0,
  bannerUrl: appImages?.homeBanner || headerImageUrl,
};

  // const createTaskData = {
  //   label: "Create Task",
  //   canCreate: true,
  // };

  const quickItems = [
    {
      key: "task",
      label: t("My Task"),
      icon: "clipboard-outline",
      route: "MyTaskListScreen",
    },
    {
      key: "leave",
      label: t("Apply Leave"),
      icon: "document-text-outline",
      route: "LeaveManagement",
    },
    {
      key: "assigned",
      label: t("Assigned Task"),
      icon: "people-outline",
      route: "AssignTaskListScreen",
    },
    {
      key: "areas",
      label: t("Collection Area"),
      icon: "book-outline",
      route: "CollectionAreas",
    },
    {
      key: "attendance",
      label: t("Attendance"),
      icon: "calendar-outline",
      route: "AttendanceLog",
    },
    {
      key: "payroll",
      label: t("Payroll"),
      icon: "cash-outline",
      route: "Employeepayrollscreen",
    },
  ];

  const attendanceData = {
    status: homepageData?.attendance_status,
    login: homepageData?.login_time,
    logout: homepageData?.logout_time,
    worked: homepageData?.worked_hours,
    breakTaken: homepageData?.break_taken,
    shiftTiming: homepageData?.shift_timing,
    breakUsed: homepageData?.break_used,
    breakLimit: homepageData?.break_limit,
    breakRemaining: homepageData?.break_remaining,
  };

  const profileCardData = {
    name: empDetails?.name || profileDetails?.name,
    empId: empDetails?.employee_id || profileDetails?.employee_id,
    photoUrl: profileDetails?.profile_image,
    bgUrl: appImages?.sidebarbg,
  };

  const openPolicy = async () => {
    const response = await fetchData("mob-get-my-policies", "POST", {
      employeeId,
    });

    if (response?.success && response?.data?.length > 0) {
      const selectedPolicy =
        response.data.find((p) => p.policy?.forceAcknowledge) ||
        response.data[0];

      if (!selectedPolicy?.policy?._id) {
        console.warn(
          "openPolicy: selectedPolicy.policy._id missing",
          selectedPolicy,
        );
        showToast("Unable to open policy right now", "error");
        return;
      }

      setPolicyReminderVisible(false);

      setTimeout(() => {
        console.log("navigationRef.isReady():", navigationRef.isReady());
        rootNavigate("PolicyDetails", {
          policyId: selectedPolicy.policy._id,
          forceAcknowledge: selectedPolicy.policy.forceAcknowledge || false,
        });
      }, 300);
    } else {
      console.warn("openPolicy: no policies returned", response);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
            progressBackgroundColor={COLORS.viewBackground}
          />
        }>
        <Header
          data={headerData}
          onMenu={() => setIsMenuOpen(!isMenuOpen)}
          onLanguage={() => setOpenLangMenu(true)}
          onNotification={() => navigation.navigate("Notification")}
          onChat={() => navigation.navigate("Chats")}
        />

        {loading ? (
          <HomeSkeleton />
        ) : homepageData ? (
          <>
            <View style={styles.punchOverlap}>
              <PunchCardComponent
                status="in"
                punchTime="09:30"
                onPunchOut={() => console.log("punch out")}
                onStartBreak={() => console.log("start break")}
                onEndBreak={() => console.log("end break")}
              />
            </View>

            <QuickActions
              items={quickItems}
              onPress={(item) => navigation.navigate(item.route)}
            />

            <MobilePunchManagement
              data={attendanceData}
              location={location}
              cardImage={appImages?.workshiftingcard}
              onAttendanceLog={() => navigation.navigate("AttendanceLog")}
            />

            <AttendanceManagement summary={attendanceSummary} />
            <TaskStats
              data={taskOverviewData}
              onPressItem={() => navigation.navigate("TaskManagementAdmin")}
            />
            <TaskRow homepageData={homepageData} />
           
          </>
        ) : (
          <View style={styles.loaderContainer}>
            <Text>{t("no_data")}</Text>
          </View>
        )}
      </ScrollView>

      {/* Everything below is OUTSIDE the ScrollView */}
      <SideMenu
        visible={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        profileCardData={profileCardData}
      />
      <LanguageMenu
        visible={langMenuMOdal}
        onClose={() => setOpenLangMenu(false)}
        loadData={(newLang) => {
          setLang(newLang);
          fetchHomepageData();
        }}
      />
      <InAppNotificationModal
        visible={notifModalVisible}
        title={notifData?.title}
        message={notifData?.body}
        onClose={() => setNotifModalVisible(false)}
        onPress={() => {
          console.log("Notification clicked:", notifData?.data);
        }}
      />
      <PolicyReminderModal
        visible={policyReminderVisible}
        pendingCount={pendingCount}
        forceAcknowledge={isForcedPolicy}
        onClose={() => {
          if (!isForcedPolicy) setPolicyReminderVisible(false);
        }}
        onViewPolicy={openPolicy}
      />
      <BackgroundLocationDisclosure
        visible={showBgDisclosure}
        onAllow={handleDisclosureAllow}
        onDeny={handleDisclosureDeny}
      />
      <ForegroundLocationDisclosure
        visible={showForegroundDisclosure}
        onAllow={handleSettingsDisclosureAllow}
        onDeny={handleSettingsDisclosureDeny}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContainer: {
    flex: 1,
    width: "100%",
  },
  scrollContent: {
    paddingBottom: 20,
  },
  punchOverlap: {
    marginTop: -hp(4),
    zIndex: 10,
    elevation: 10,
  },
  loaderContainer: {
    flex: 1,
    height: 200,
    justifyContent: "center",
    alignItems: "center",
  },
});