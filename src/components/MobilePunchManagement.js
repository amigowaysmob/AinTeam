// // import AsyncStorage from "@react-native-async-storage/async-storage";
// // import NetInfo from "@react-native-community/netinfo";
// // import { useFocusEffect, useNavigation } from "@react-navigation/native";
// // import * as Location from "expo-location";
// // import { useCallback, useEffect, useRef, useState } from "react";
// // import { Alert, AppState, Linking, Platform } from "react-native";
// // import { useSelector } from "react-redux";
// // import { useToast } from "../../constants/ToastContext";
// // import { GEOFENCE_TASK } from "../tasks/geofenceTask";
// // import { fetchData } from "./api/Api";

// // import ActionConfirmModal from "./ActionConfirmModal";
// // import BackgroundLocationDisclosure from "./BackgroundLocationDisclosure";
// // import ForegroundLocationDisclosure from "./Foregroundlocationdisclosure";
// // import FaceCaptureModal from "./FaceCaptureModal";
// // import PunchCardView from "./PunchCardView";

// // const GEOFENCE_RADIUS_METERS = 50;

// // const MobilePunchManagement = () => {
// //   const navigation = useNavigation();
// //   const { showToast } = useToast();

// //   const getDistanceMeters = (lat1, lon1, lat2, lon2) => {
// //     const R = 6371000; // Earth radius in meters
// //     const dLat = ((lat2 - lat1) * Math.PI) / 180;
// //     const dLon = ((lon2 - lon1) * Math.PI) / 180;
// //     const a =
// //       Math.sin(dLat / 2) * Math.sin(dLat / 2) +
// //       Math.cos((lat1 * Math.PI) / 180) *
// //       Math.cos((lat2 * Math.PI) / 180) *
// //       Math.sin(dLon / 2) *
// //       Math.sin(dLon / 2);
// //     const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
// //     return R * c;
// //   };

// //   const profile = useSelector((state) => state?.auth?.profileDetails?.data);

// //   const [location, setLocation] = useState(null);
// //   const [locationPermission, setLocationPermission] = useState(null);
// //   const [loading, setLoading] = useState(false);

// //   const [faceCaptureVisible, setFaceCaptureVisible] = useState(false);
// //   const [capturedPhoto, setCapturedPhoto] = useState(null);

// //   const [showBgDisclosure, setShowBgDisclosure] = useState(false);
// //   const [bgPermissionGranted, setBgPermissionGranted] = useState(false);
// //   const [showForegroundDisclosure, setShowForegroundDisclosure] = useState(false);

// //   const awaitingSettingsReturnRef = useRef(false);

// //   const appState = useRef(AppState.currentState);

// //   const lastAutoLogoutMsgRef = useRef(null);

// //   const [modal, setModal] = useState({
// //     visible: false,
// //     title: "",
// //     message: "",
// //     action: null,
// //   });

// //   const [status, setStatus] = useState({
// //     is_punched_in: false,
// //     on_break: false,

// //     auto_logged_out: false,
// //     auto_logout_reason: null,

// //     login_time: "--",
// //     logout_time: "--",

// //     current_session_start: null,
// //     current_break_start: null,

// //     total_hours_worked: 0,
// //     total_break_hours: 0,

// //     shift_working_hours: 9,

// //     daily_break_allowed_minutes: 0,
// //     break_minutes_used_today: 0,
// //     break_minutes_remaining: 0,
// //     break_overage_minutes: 0,
// //     break_over_limit: false,

// //     employee: null,
// //   });

// //   const alertedRef = useRef(false);

// //   useEffect(() => {
// //     let subscription;

// //     const startDebugWatch = async () => {
// //       if (!status.is_punched_in) return;

// //       const raw = await AsyncStorage.getItem("activeGeofence");
// //       if (!raw) return;
// //       const zone = JSON.parse(raw);

// //       subscription = await Location.watchPositionAsync(
// //         { accuracy: Location.Accuracy.High, distanceInterval: 1 },
// //         (pos) => {
// //           const distance = getDistanceMeters(
// //             zone.lat,
// //             zone.lng,
// //             pos.coords.latitude,
// //             pos.coords.longitude,
// //           );

// //           console.log(
// //             `Distance from punch-in point: ${distance.toFixed(1)}m (radius: ${zone.radius}m)`,
// //           );

// //           if (distance > zone.radius && !alertedRef.current) {
// //             alertedRef.current = true;
// //             Alert.alert(
// //               "Debug: Outside Radius",
// //               `You are ${distance.toFixed(1)}m from the punch-in point (radius ${zone.radius}m). If auto punch-out doesn't fire shortly, the background geofence task isn't delivering the exit event.`,
// //             );
// //           }

// //           if (distance <= zone.radius) {
// //             alertedRef.current = false;
// //           }
// //         },
// //       );
// //     };

// //     startDebugWatch();

// //     return () => {
// //       subscription?.remove();
// //     };
// //   }, [status.is_punched_in]);

// //   useEffect(() => {
// //     const checkForegroundPermission = async () => {
// //       try {
// //         const { status } = await Location.getForegroundPermissionsAsync();
// //         const granted = status === "granted";
// //         setLocationPermission(granted);

// //         if (granted) {
// //           const currentLocation = await Location.getCurrentPositionAsync({});
// //           setLocation(currentLocation.coords);
// //         } else {
// //           setShowForegroundDisclosure(true);
// //         }
// //       } catch (error) {
// //         console.log("Location Error:", error);
// //       }
// //     };
// //     checkForegroundPermission();
// //   }, []);

// //   const handleForegroundDisclosureAllow = async () => {
// //     setShowForegroundDisclosure(false);
// //     try {
// //       const { status } = await Location.requestForegroundPermissionsAsync();
// //       const granted = status === "granted";
// //       setLocationPermission(granted);

// //       if (granted) {
// //         const currentLocation = await Location.getCurrentPositionAsync({});
// //         setLocation(currentLocation.coords);
// //       } else {
// //         showToast("Location permission is required to punch in", "info");
// //       }
// //     } catch (error) {
// //       console.log("Location Error:", error);
// //     }
// //   };

// //   const handleForegroundDisclosureDeny = () => {
// //     setShowForegroundDisclosure(false);
// //     showToast("Location permission is required to punch in", "info");
// //   };

// //   useEffect(() => {
// //     const checkExistingBgPermission = async () => {
// //       const bg = await Location.getBackgroundPermissionsAsync();
// //       setBgPermissionGranted(bg.granted);
// //     };
// //     checkExistingBgPermission();
// //   }, []);

// //   const requestBackgroundLocation = async () => {
// //     const bg = await Location.requestBackgroundPermissionsAsync();
// //     console.log("Background permission:", bg.status, bg.granted);
// //     setBgPermissionGranted(bg.granted);
// //     return bg.granted;
// //   };

// //   const handleDisclosureAllow = async () => {
// //     setShowBgDisclosure(false);
// //     const granted = await requestBackgroundLocation();

// //     if (granted) {
// //       setFaceCaptureVisible(true);
// //       return;
// //     }

// //     if (Platform.OS === "android") {
// //       awaitingSettingsReturnRef.current = true;

// //       Alert.alert(
// //         "One more step",
// //         "On the next screen:\n\n1. Tap Permissions\n2. Tap Location\n3. Select 'Allow all the time'\n\nThen come back to this app to punch in.",
// //         [
// //           {
// //             text: "Open Settings",
// //             onPress: () => Linking.openSettings(),
// //           },
// //           {
// //             text: "Cancel",
// //             style: "cancel",
// //             onPress: () => {
// //               awaitingSettingsReturnRef.current = false;
// //               showToast("Background location is required to punch in", "info");
// //             },
// //           },
// //         ],
// //         { cancelable: false },
// //       );
// //       return;
// //     }

// //     showToast("Background location is required to punch in", "info");
// //   };

// //   const handleDisclosureDeny = () => {
// //     setShowBgDisclosure(false);
// //     showToast("Background location is required to punch in", "info");
// //   };

// //   const loadStatus = useCallback(async () => {
// //     try {
// //       const res = await fetchData("web-punch-status", "POST", {
// //         employeeId: profile?.id,
// //         device: "mobile",
// //         latitude: location?.latitude,
// //         longitude: location?.longitude,
// //       });

// //       if (res?.success) {
// //         setStatus({
// //           is_punched_in: res.is_punched_in ?? false,
// //           on_break: res.on_break ?? false,

// //           auto_logged_out: res.auto_logged_out ?? false,
// //           auto_logout_reason: res.auto_logout_reason ?? null,

// //           login_time: res.login_time || "--",
// //           logout_time: res.logout_time || "--",

// //           current_session_start: res.current_session_start || null,
// //           current_break_start: res.current_break_start || null,

// //           total_hours_worked: res.total_hours_worked || 0,
// //           total_break_hours: res.total_break_hours || 0,

// //           shift_working_hours: res.shift_working_hours ?? 9,

// //           daily_break_allowed_minutes: res.daily_break_allowed_minutes ?? 0,
// //           break_minutes_used_today: res.break_minutes_used_today ?? 0,
// //           break_minutes_remaining: res.break_minutes_remaining ?? 0,
// //           break_overage_minutes: res.break_overage_minutes ?? 0,
// //           break_over_limit: res.break_over_limit ?? false,

// //           employee: res.employee || null,
// //         });

// //         if (
// //           res.auto_logged_out &&
// //           res.auto_logout_reason &&
// //           lastAutoLogoutMsgRef.current !== res.auto_logout_reason
// //         ) {
// //           lastAutoLogoutMsgRef.current = res.auto_logout_reason;
// //           showToast(res.auto_logout_reason, "error");
// //         }
// //       }
// //     } catch (error) {
// //       console.log("Status Error:", error);
// //     }
// //   }, [profile?.id, location, showToast]);

// //   useFocusEffect(
// //     useCallback(() => {
// //       loadStatus();
// //     }, [loadStatus]),
// //   );

// //   const tryFlushAutoPunchOut = useCallback(async () => {
// //     try {
// //       const raw = await AsyncStorage.getItem("pendingAutoPunchOut");
// //       console.log("Pending:", raw);
// //       if (!raw) return;

// //       const exitEvent = JSON.parse(raw);

// //       const res = await fetchData("web-punch-mark", "POST", {
// //         employeeId: profile?.id,
// //         type: "out",
// //         device: "mobile",
// //         latitude: exitEvent.lat,
// //         longitude: exitEvent.lng,
// //         punchOutTime: exitEvent.exitTime,
// //         auto: true,
// //       });

// //       if (res?.success) {
// //         await AsyncStorage.removeItem("pendingAutoPunchOut");
// //         await AsyncStorage.removeItem("activeGeofence");

// //         const isRegistered = await Location.hasStartedGeofencingAsync(GEOFENCE_TASK);
// //         if (isRegistered) {
// //           await Location.stopGeofencingAsync(GEOFENCE_TASK);
// //         }

// //         showToast("Auto punched out (left work zone)", "success");
// //         await loadStatus();
// //       }
// //     } catch (error) {
// //       console.log("Flush Auto Punch-Out Error:", error);
// //     }
// //   }, [profile?.id, loadStatus, showToast]);

// //   useEffect(() => {
// //     const netUnsub = NetInfo.addEventListener((state) => {
// //       if (state.isConnected) {
// //         tryFlushAutoPunchOut();
// //       }
// //     });

// //     const appStateSub = AppState.addEventListener("change", async (nextState) => {
// //       if (
// //         appState.current.match(/inactive|background/) &&
// //         nextState === "active"
// //       ) {
// //         tryFlushAutoPunchOut();

// //         if (awaitingSettingsReturnRef.current) {
// //           awaitingSettingsReturnRef.current = false;

// //           const bg = await Location.getBackgroundPermissionsAsync();
// //           setBgPermissionGranted(bg.granted);

// //           if (bg.granted) {
// //             setFaceCaptureVisible(true);
// //           } else {
// //             showToast(
// //               "Background location still isn't allowed — punch in was cancelled",
// //               "info",
// //             );
// //           }
// //         }
// //       }
// //       appState.current = nextState;
// //     });

// //     tryFlushAutoPunchOut();

// //     return () => {
// //       netUnsub();
// //       appStateSub.remove();
// //     };
// //   }, [tryFlushAutoPunchOut]);

// //   const setLoader = (value) => {
// //     setLoading(value);
// //   };

// //   const startGeofence = async (lat, lng) => {
// //     try {
// //       await AsyncStorage.setItem(
// //         "activeGeofence",
// //         JSON.stringify({ lat, lng, radius: GEOFENCE_RADIUS_METERS }),
// //       );

// //       await Location.startGeofencingAsync(GEOFENCE_TASK, [
// //         {
// //           identifier: "punch-zone",
// //           latitude: lat,
// //           longitude: lng,
// //           radius: GEOFENCE_RADIUS_METERS,
// //           notifyOnExit: true,
// //           notifyOnEnter: true,
// //         },
// //       ]);
// //       const registered = await Location.hasStartedGeofencingAsync(GEOFENCE_TASK);
// //       console.log("Started after punch-in:", registered);
// //     } catch (error) {
// //       console.log("Start Geofence Error:", error);
// //     }
// //   };

// //   const stopGeofence = async () => {
// //     try {
// //       await AsyncStorage.removeItem("activeGeofence");
// //       await AsyncStorage.removeItem("pendingAutoPunchOut");

// //       const isRegistered = await Location.hasStartedGeofencingAsync(GEOFENCE_TASK);
// //       console.log("Geofence registered:", isRegistered);
// //       if (isRegistered) {
// //         await Location.stopGeofencingAsync(GEOFENCE_TASK);
// //       }
// //     } catch (error) {
// //       console.log("Stop Geofence Error:", error);
// //     }
// //   };

// //   const executeAction = async () => {
// //     const type = modal.action;
// //     await performPunch(type, capturedPhoto);
// //   };

// //   const performPunch = async (type, photo) => {
// //     try {
// //       setLoader(true);

// //       let payload;

// //       if ((type === "in" || type === "out") && photo) {
// //         payload = new FormData();
// //         payload.append("employeeId", profile?.id);
// //         payload.append("type", type);
// //         payload.append("device", "mobile");
// //         payload.append("latitude", String(location?.latitude ?? ""));
// //         payload.append("longitude", String(location?.longitude ?? ""));
// //         payload.append("faceImage", {
// //           uri: photo.uri,
// //           name: "face.jpg",
// //           type: "image/jpeg",
// //         });
// //       } else {
// //         payload = {
// //           employeeId: profile?.id,
// //           type,
// //           device: "mobile",
// //           latitude: location?.latitude,
// //           longitude: location?.longitude,
// //         };
// //       }

// //       const res = await fetchData("web-punch-mark", "POST", payload);

// //       if (res?.success) {
// //         showToast(res.message, "success");

// //         if (
// //           type === "in" &&
// //           bgPermissionGranted &&
// //           location?.latitude &&
// //           location?.longitude
// //         ) {
// //           await startGeofence(location.latitude, location.longitude);
// //         }

// //         if (type === "out") {
// //           await stopGeofence();
// //         }

// //         await loadStatus();
// //       } else {
// //         showToast(res?.message || "Failed", "error");
// //         console.log(res?.message);
// //       }
// //     } catch (error) {
// //       console.log(error);
// //       showToast("Something went wrong", "error");
// //     } finally {
// //       setLoader(false);
// //       setCapturedPhoto(null);
// //       closeModal();
// //     }
// //   };

// //   const openModal = (title, message, action) => {
// //     setModal({
// //       visible: true,
// //       title,
// //       message,
// //       action,
// //     });
// //   };

// //   const closeModal = () => {
// //     setModal({
// //       visible: false,
// //       title: "",
// //       message: "",
// //       action: null,
// //     });
// //   };

// //   const punchAction = async () => {
// //     if (!status.is_punched_in) {
// //       const bg = await Location.getBackgroundPermissionsAsync();

// //       if (!bg.granted) {
// //         setShowBgDisclosure(true);
// //         return;
// //       }
// //     }

// //     setFaceCaptureVisible(true);
// //   };

// //   const handleFaceCapture = (photo) => {
// //     setCapturedPhoto(photo);
// //     setFaceCaptureVisible(false);

// //     if (status.is_punched_in) {
// //       openModal("Punch Out", "Do you want to Punch Out?", "out");
// //     } else {
// //       openModal("Punch In", "Do you want to Punch In?", "in");
// //     }
// //   };

// //   const handleFaceCancel = () => setFaceCaptureVisible(false);

// //   const breakAction = () => {
// //     if (!status.is_punched_in) return;

// //     openModal(
// //       status.on_break ? "End Break" : "Start Break",
// //       status.on_break
// //         ? "Do you want to end your break?"
// //         : status.break_over_limit
// //           ? "You've used up today's break allowance. Starting a break now will be recorded as overage. Continue?"
// //           : "Do you want to start your break?",
// //       status.on_break ? "break_out" : "break_in",
// //     );
// //   };

// //   return (
// //     <>
// //       <PunchCardView
// //         status={status}
// //         loading={loading}
// //         onPunch={punchAction}
// //         onBreak={breakAction}
// //         onRefresh={loadStatus}
// //         onLog={() =>
// //           navigation.navigate("AttendanceLog", {
// //             hData: null,
// //           })
// //         }
// //       />
// //       <ActionConfirmModal
// //         visible={modal.visible}
// //         title={modal.title}
// //         message={modal.message}
// //         loading={loading}
// //         onCancel={closeModal}
// //         onConfirm={executeAction}
// //       />
// //       <FaceCaptureModal
// //         visible={faceCaptureVisible}
// //         onCapture={handleFaceCapture}
// //         onCancel={handleFaceCancel}
// //       />
// //       <BackgroundLocationDisclosure
// //         visible={showBgDisclosure}
// //         onAllow={handleDisclosureAllow}
// //         onDeny={handleDisclosureDeny}
// //       />
// //       <ForegroundLocationDisclosure
// //         visible={showForegroundDisclosure}
// //         onAllow={handleForegroundDisclosureAllow}
// //         onDeny={handleForegroundDisclosureDeny}
// //       />
// //     </>
// //   );
// // };

// // export default MobilePunchManagement;
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import NetInfo from "@react-native-community/netinfo";
// import { useFocusEffect, useNavigation } from "@react-navigation/native";
// import * as Location from "expo-location";
// import { useCallback, useEffect, useRef, useState } from "react";
// import { AppState } from "react-native";
// import { useSelector } from "react-redux";
// import { useToast } from "../../constants/ToastContext";
// import { GEOFENCE_TASK } from "../tasks/geofenceTask";
// import ActionConfirmModal from "./ActionConfirmModal";
// import { fetchData } from "./api/Api";
// import FaceCaptureModal from "./FaceCaptureModal";
// import PunchCardView from "./PunchCardView";

//   const startGeofence = async (lat, lng, radius) => {
//     try {
//       await AsyncStorage.setItem(
//         "activeGeofence",
//         JSON.stringify({ lat, lng, radius }),
//       );

//       await Location.startGeofencingAsync(GEOFENCE_TASK, [
//         {
//           identifier: "punch-zone",
//           latitude: lat,
//           longitude: lng,
//           radius,
//           notifyOnExit: true,
//           notifyOnEnter: true,
//         },
//       ]);
//       const registered = await Location.hasStartedGeofencingAsync(GEOFENCE_TASK);
//       console.log("Started after punch-in:", registered);
//     } catch (error) {
//       console.log("Start Geofence Error:", error);
//     }
//   };

// const MobilePunchManagement = ({
//   location,
//   locationPermission,
//   bgPermissionGranted,
//   requestPunchPermission,
//   autoPunchOut,
// }) => {
//   const navigation = useNavigation();
//   const { showToast } = useToast();

//   const getDistanceMeters = (lat1, lon1, lat2, lon2) => {
//     const R = 6371000; // Earth radius in meters
//     const dLat = ((lat2 - lat1) * Math.PI) / 180;
//     const dLon = ((lon2 - lon1) * Math.PI) / 180;
//     const a =
//       Math.sin(dLat / 2) * Math.sin(dLat / 2) +
//       Math.cos((lat1 * Math.PI) / 180) *
//         Math.cos((lat2 * Math.PI) / 180) *
//         Math.sin(dLon / 2) *
//         Math.sin(dLon / 2);
//     const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
//     return R * c;
//   };

//   const profile = useSelector((state) => state?.auth?.profileDetails?.data);

//   // --- use _id (Mongo-style) with fallback to id ---
//   const employeeId = profile?._id || profile?.id;

//   const [loading, setLoading] = useState(false);

//   const [faceCaptureVisible, setFaceCaptureVisible] = useState(false);
//   const [capturedPhoto, setCapturedPhoto] = useState(null);

//   const appState = useRef(AppState.currentState);

//   const [modal, setModal] = useState({
//     visible: false,
//     title: "",
//     message: "",
//     action: null,
//   });

//   const [status, setStatus] = useState({
//     is_punched_in: false,

//     login_time: "--",
//     logout_time: "--",

//     total_hours_worked: 0,
//     total_break_hours: 0,
//     total_lunch_hours: 0,
//     total_meeting_hours: 0,

//     current_session_start: "--",

//     break_start_time: null,
//     lunch_start_time: null,
//     meeting_start_time: null,

//     break_available: false,
//     lunch_available: false,

//     on_break: false,
//     on_lunch: false,
//     on_meeting: false,

//     break_breakdown: [],
//   });

//   /**
//    * Debug: watch distance from punch-in point while punched in.
//    * NOTE: this is a FOREGROUND-ONLY JS watcher, purely for visually
//    * confirming GPS/distance math. It has no connection to the actual
//    * OS-level geofence Exit event that drives auto punch-out — see
//    * geofenceTask.js for that.
//    */
//   const alertedRef = useRef(false);

//   useEffect(() => {
//     let subscription;

//     const startDebugWatch = async () => {
//       if (!status.is_punched_in) return;

//       const raw = await AsyncStorage.getItem("activeGeofence");
//       if (!raw) return;
//       const zone = JSON.parse(raw);

//       subscription = await Location.watchPositionAsync(
//         { accuracy: Location.Accuracy.High, distanceInterval: 1 },
//         (pos) => {
//           const distance = getDistanceMeters(
//             zone.lat,
//             zone.lng,
//             pos.coords.latitude,
//             pos.coords.longitude,
//           );

//           console.log(
//             `Distance from punch-in point: ${distance.toFixed(1)}m (radius: ${zone.radius}m)`,
//           );

//           if (distance > zone.radius && !alertedRef.current) {
//             alertedRef.current = true;
//             // Alert.alert(
//             //   "Debug: Outside Radius",
//             //   `You are ${distance.toFixed(1)}m from the punch-in point (radius ${zone.radius}m). If auto punch-out doesn't fire shortly, the background geofence task isn't delivering the exit event.`,
//             // );
//           }

//           if (distance <= zone.radius) {
//             alertedRef.current = false;
//           }
//         },
//       );
//     };

//     startDebugWatch();

//     return () => {
//       subscription?.remove();
//     };
//   }, [status.is_punched_in]);

//   /**
//    * Fetch Punch Status
//    */
//   const loadStatus = useCallback(async () => {
//     try {
//       const res = await fetchData("web-punch-status", "POST", {
//         employeeId,
//         device: "mobile",
//         latitude: location?.latitude,
//         longitude: location?.longitude,
//       });
//       console.log("punchstatus",JSON.stringify(res,null,2))
//       if (res?.success) {
//         setStatus({  
//           is_punched_in: res.is_punched_in ?? false,

//           login_time: res.login_time || "--",
//           logout_time: res.logout_time || "--",

//           total_hours_worked: res.total_hours_worked || 0,
//           total_break_hours: res.total_break_hours || 0,
//           total_lunch_hours: res.total_lunch_hours || 0,
//           total_meeting_hours: res.total_meeting_hours || 0,

//           current_session_start: res.current_session_start || "--",

//           break_start_time: res.break_start_time || null,
//           lunch_start_time: res.lunch_start_time || null,
//           meeting_start_time: res.meeting_start_time || null,

//           break_available: res.break_available ?? false,
//           lunch_available: res.lunch_available ?? false,

//           on_break: res.on_break ?? false,
//           on_lunch: res.on_lunch ?? false,
//           on_meeting: res.on_meeting ?? false,

//           break_breakdown: res.break_breakdown || [],

//           break_minutes_used_today:res.break_minutes_used_today || 0,
//           daily_break_allowed_minutes:res.daily_break_allowed_minutes || 0,
//           break_minutes_remaining:res.break_minutes_remaining || 0,
//           break_overage_minutes:res.break_overage_minutes || 0,
//           break_over_limit:res.break_over_limit || false,
//           auto_logged_out:res.auto_logged_out || false,
//           current_break_start:res.current_break_start || null,
//           current_session_start :res.current_session_start || null,
//           shift_working_hours :res.shift_working_hours || 0
          
//         });
//           if (res.is_punched_in && autoPunchOut && res.geofence) {
//           const registered = await Location.hasStartedGeofencingAsync(GEOFENCE_TASK);
//           if (!registered) {
//             await startGeofence(
//               res.geofence.latitude,
//               res.geofence.longitude,
//               res.geofence.radius,
//             );
//           }
//         }
//       }
//     } catch (error) {
//       console.log("Status Error:", error);
//     }
//   }, [employeeId, location]);

//   /**
//    * Reload when screen is focused
//    */
//   useFocusEffect(
//     useCallback(() => {
//       loadStatus();
//     }, [loadStatus]),
//   );

//   /**
//    * Attempt to sync a queued offline auto punch-out (geofence exit).
//    * No face capture here — this fires from a background task with no UI.
//    */
//     const tryFlushAutoPunchOut = useCallback(async () => {
//     try {
//       const raw = await AsyncStorage.getItem("pendingAutoPunchOut");
//       if (!raw) return;
//       const exitEvent = JSON.parse(raw);

//       // No active session -> stale event, drop it
//       const zoneRaw = await AsyncStorage.getItem("activeGeofence");
//       if (!zoneRaw) {
//         await AsyncStorage.removeItem("pendingAutoPunchOut");
//         return;
//       }
//       const zone = JSON.parse(zoneRaw);

//       // Re-verify with a fresh GPS fix
//       let pos;
//       try {
//         pos = await Location.getCurrentPositionAsync({
//           accuracy: Location.Accuracy.Balanced,
//         });
//       } catch (e) {
//         return; // no fix right now, keep the pending event and retry later
//       }

//       const dist = getDistanceMeters(
//         zone.lat,
//         zone.lng,
//         pos.coords.latitude,
//         pos.coords.longitude,
//       );

//       // Still inside the zone -> the Exit event was a false alarm
//       if (dist <= zone.radius) {
//         await AsyncStorage.removeItem("pendingAutoPunchOut");
//         return;
//       }

//       const res = await fetchData("web-punch-mark", "POST", {
//         employeeId,
//         type: "out",
//         device: "mobile",
//         latitude: pos.coords.latitude,     // real position, not the zone centre
//         longitude: pos.coords.longitude,
//         punchOutTime: exitEvent.exitTime,  // server uses the real exit time
//         auto: true,
//       });

//       if (res?.success) {
//         await AsyncStorage.removeItem("pendingAutoPunchOut");
//         await AsyncStorage.removeItem("activeGeofence");

//         const isRegistered = await Location.hasStartedGeofencingAsync(GEOFENCE_TASK);
//         if (isRegistered) {
//           await Location.stopGeofencingAsync(GEOFENCE_TASK);
//         }

//         showToast("Auto punched out (left work zone)", "success");
//         await loadStatus();
//       } else if (/No active punch-in/i.test(res?.message || "")) {
//         // Already punched out some other way: clear so it does not retry forever
//         await AsyncStorage.removeItem("pendingAutoPunchOut");
//         await AsyncStorage.removeItem("activeGeofence");
//       }
//     } catch (error) {
//       console.log("Flush Auto Punch-Out Error:", error);
//     }
//   }, [employeeId, loadStatus, showToast]);

//   /**
//    * Retry the flush on reconnect and on app foreground
//    */
//   useEffect(() => {
//     const netUnsub = NetInfo.addEventListener((state) => {
//       if (state.isConnected) {
//         tryFlushAutoPunchOut();
//       }
//     });

//     const appStateSub = AppState.addEventListener("change", (nextState) => {
//       if (
//         appState.current.match(/inactive|background/) &&
//         nextState === "active"
//       ) {
//         tryFlushAutoPunchOut();
//       }
//       appState.current = nextState;
//     });

//     tryFlushAutoPunchOut();

//     return () => {
//       netUnsub();
//       appStateSub.remove();
//     };
//   }, [tryFlushAutoPunchOut]);

//   /**
//    * Loader
//    */
//   const setLoader = (value) => {
//     setLoading(value);
//   };

//   /**
//    * Start geofence monitoring around the punch-in point
//    */
//   const startGeofence = async (lat, lng) => {
//     try {
//       await AsyncStorage.setItem(
//         "activeGeofence",
//         JSON.stringify({ lat, lng, radius: GEOFENCE_RADIUS_METERS }),
//       );

//       await Location.startGeofencingAsync(GEOFENCE_TASK, [
//         {
//           identifier: "punch-zone",
//           latitude: lat,
//           longitude: lng,
//           radius: GEOFENCE_RADIUS_METERS,
//           notifyOnExit: true,
//           notifyOnEnter: true,
//         },
//       ]);
//       const registered = await Location.hasStartedGeofencingAsync(GEOFENCE_TASK);
//       console.log("Started after punch-in:", registered); // must be true
//     } catch (error) {
//       console.log("Start Geofence Error:", error);
//     }
//   };

//   /**
//    * Stop geofence monitoring (on manual punch-out)
//    */
//   const stopGeofence = async () => {
//     try {
//       await AsyncStorage.removeItem("activeGeofence");
//       await AsyncStorage.removeItem("pendingAutoPunchOut");

//       const isRegistered = await Location.hasStartedGeofencingAsync(GEOFENCE_TASK);
//       console.log("Geofence registered:", isRegistered);
//       if (isRegistered) {
//         await Location.stopGeofencingAsync(GEOFENCE_TASK);
//       }
//     } catch (error) {
//       console.log("Stop Geofence Error:", error);
//     }
//   };

//   /**
//    * Execute Punch/Break/Lunch/Meeting Action
//    */
//   const executeAction = async () => {
//     const type = modal.action;

//     try {
//       setLoader(true);

//       let payload;

//       if ((type === "in" || type === "out") && capturedPhoto) {
//         payload = new FormData();
//         payload.append("employeeId", employeeId);
//         payload.append("type", type);
//         payload.append("device", "mobile");
//         payload.append("latitude", String(location?.latitude ?? ""));
//         payload.append("longitude", String(location?.longitude ?? ""));
//         payload.append("faceImage", {
//           uri: capturedPhoto.uri,
//           name: "face.jpg",
//           type: "image/jpeg",
//         });
//       } else {
//         payload = {
//           employeeId,
//           type,
//           device: "mobile",
//           latitude: location?.latitude,
//           longitude: location?.longitude,
//         };
//       }

//       const res = await fetchData("web-punch-mark", "POST", payload);

//       if (res?.success) {
//         showToast(res.message, "success");

//         // Zone comes from the backend (matched branch / rule location).
//         // No zone from the server = no auto punch-out for this session.
//         if (type === "in" && autoPunchOut && res.geofence) {
//           await startGeofence(
//             res.geofence.latitude,
//             res.geofence.longitude,
//             res.geofence.radius,
//           );
//         }

//         if (type === "out") {
//           await stopGeofence();
//         }

//         await loadStatus();
//       } else {
//         showToast(res?.message || "Failed", "error");
//         console.log(res?.message);
//       }
//     } catch (error) {
//       console.log(error);
//       showToast("Something went wrong", "error");
//     } finally {
//       setLoader(false);
//       setCapturedPhoto(null);
//       closeModal();
//     }
//   };

//   const openModal = (title, message, action) => {
//     setModal({
//       visible: true,
//       title,
//       message,
//       action,
//     });
//   };

//   const closeModal = () => {
//     setModal({
//       visible: false,
//       title: "",
//       message: "",
//       action: null,
//     });
//   };

//   /**
//    * Gate punch-in on background location permission (handled in Home).
//    * Punch-out and other actions don't need to re-check permission.
//    */
//   // const punchAction = () => {
//   //   if (!status.is_punched_in) {
//   //     requestPunchPermission?.(() => setFaceCaptureVisible(true));
//   //     return;
//   //   }
//   //   setFaceCaptureVisible(true);
//   // };

//   const punchAction = () => {
//   if (!status.is_punched_in) {
//     if (autoPunchOut) {
//       requestPunchPermission?.(() => setFaceCaptureVisible(true));
//     } else {
//       setFaceCaptureVisible(true); // skip bg-location gate entirely
//     }
//     return;
//   }
//   setFaceCaptureVisible(true);
// };

//   const handleFaceCapture = (photo) => {
//     setCapturedPhoto(photo);
//     setFaceCaptureVisible(false);

//     if (status.is_punched_in) {
//       openModal("Punch Out", "Do you want to Punch Out?", "out");
//     } else {
//       openModal("Punch In", "Do you want to Punch In?", "in");
//     }
//   };

//   const handleFaceCancel = () => setFaceCaptureVisible(false);

//   const breakAction = () => {
//     openModal(
//       status.on_break ? "End Break" : "Start Break",
//       status.on_break
//         ? "Do you want to end break?"
//         : "Do you want to start break?",
//       status.on_break ? "break_out" : "break_in",
//     );
//   };

//   const lunchAction = () => {
//     openModal(
//       status.on_lunch ? "End Lunch" : "Start Lunch",
//       status.on_lunch
//         ? "Do you want to end lunch?"
//         : "Do you want to start lunch?",
//       status.on_lunch ? "lunch_out" : "lunch_in",
//     );
//   };

//   const meetingAction = () => {
//     openModal(
//       status.on_meeting ? "End Meeting" : "Start Meeting",
//       status.on_meeting
//         ? "Do you want to end meeting?"
//         : "Do you want to start meeting?",
//       status.on_meeting ? "meeting_out" : "meeting_in",
//     );
//   };

//   return (
//     <>
//       <PunchCardView
//         status={status}
//         loading={loading}
//         onPunch={punchAction}
//         onBreak={breakAction}
//         onRefresh={loadStatus}
//         onLog={() =>
//           navigation.navigate("AttendanceLog", {
//             hData: null,
//           })
//         }
//       />
//       <ActionConfirmModal
//         visible={modal.visible}
//         title={modal.title}
//         message={modal.message}
//         loading={loading}
//         onCancel={closeModal}
//         onConfirm={executeAction}
//       />
//       <FaceCaptureModal
//         visible={faceCaptureVisible}
//         onCapture={handleFaceCapture}
//         onCancel={handleFaceCancel}
//       />
//     </>
//   );
// };

// export default MobilePunchManagement;


import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect, useState } from "react";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSelector } from "react-redux";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import { fetchData } from "./api/Api";

const DEFAULTS = {
  login: "--:--",
  logout: "--:--",
  worked: "0hrs",
  breakTaken: "00mins",
  shiftTiming: "--",
  breakText: "0/0mins",
  remainingText: "0Mins remaining today",
};

// Map the OLD web-punch-status response to the fields the UI uses.
// If a field name differs in your response, change only the right-hand side.
const mapPunchStatus = (res) => {
  const loggedIn = res?.is_punched_in;
  const hasLogin = res?.login_time && res.login_time !== "--";

  let status = "offline";
  if (res?.on_break || res?.on_lunch || res?.on_meeting) status = "break";
  else if (loggedIn) status = "working";
  else if (hasLogin) status = "done";

  const used = res?.break_minutes_used_today;
  const limit = res?.daily_break_allowed_minutes;

  return {
    status,
    login: res?.login_time,
    logout: res?.logout_time,
    worked:
      res?.total_hours_worked != null ? `${res.total_hours_worked}hrs` : undefined,
    breakTaken: used != null ? `${used}mins` : undefined,
    shiftTiming:
      res?.shift_timing ??
      (res?.shift_working_hours != null ? `${res.shift_working_hours}hrs` : undefined),
    breakUsed: used,
    breakLimit: limit,
    breakRemaining: res?.break_minutes_remaining,
  };
};

const STATUS = {
  working: { label: "Working", color: COLORS.green },
  break: { label: "On Break", color: COLORS.accent },
  done: { label: "Completed", color: COLORS.ashGrey },
  offline: { label: "Offline", color: COLORS.red },
};

// use the value if present, otherwise the fallback
const pick = (value, fallback) =>
  value !== undefined && value !== null && value !== "" ? value : fallback;

const withAlpha = (color, alpha) =>
  /^#[0-9a-f]{6}$/i.test(color || "")
    ? color + Math.round(alpha * 255).toString(16).padStart(2, "0")
    : color;

const formatTime = (d) => {
  const h = d.getHours() % 12 || 12;
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${String(h).padStart(2, "0")}:${m}${d.getHours() >= 12 ? "pm" : "am"}`;
};

const Tile = ({ label, value, style }) => (
  <View style={[styles.tile, style]}>
    <Text style={styles.tileLabel}>{label}</Text>
    <Text style={styles.tileValue} numberOfLines={1}>{value}</Text>
  </View>
);

export default function MobilePunchManagement({
  data = {},
  cardImage,
  onAttendanceLog,
  location, // optional: pass from Homescreen
}) {
  const profile = useSelector((s) => s?.auth?.profileDetails?.data);
  const employeeId = profile?._id || profile?.id;
  const [apiData, setApiData] = useState({});
  const [now, setNow] = useState(new Date());

  // live clock
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const loadStatus = useCallback(async () => {
    if (!employeeId) return;
    try {
      const res = await fetchData("web-punch-status", "POST", {
        employeeId,
        device: "mobile",
        latitude: location?.latitude,
        longitude: location?.longitude,
      });
      console.log("punchstatus", JSON.stringify(res, null, 2));
      if (res?.success) setApiData(mapPunchStatus(res));
    } catch (e) {
      console.log("Punch status error:", e);
    }
  }, [employeeId, location?.latitude, location?.longitude]);

  useFocusEffect(
    useCallback(() => {
      loadStatus();
    }, [loadStatus]),
  );

  // API value first, then the `data` prop, then the DEFAULTS
  const d = (k) => (apiData[k] !== undefined ? apiData[k] : data[k]);

  const statusKey = String(d("status") || "").toLowerCase();
  const status = STATUS[statusKey] || STATUS.offline;

  const hasBreak = d("breakUsed") != null && d("breakLimit") != null;
  const breakText = hasBreak
    ? `${d("breakUsed")}/${d("breakLimit")}mins`
    : DEFAULTS.breakText;
  const remaining = pick(
    d("breakRemaining"),
    hasBreak ? Math.max(d("breakLimit") - d("breakUsed"), 0) : null,
  );
  const remainingText =
    remaining !== null ? `${remaining}Mins remaining today` : DEFAULTS.remainingText;

  return (
    <View style={styles.card}>
      {cardImage ? (
        <Image
          source={{ uri: cardImage }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
      ) : null}

      <View style={styles.topRow}>
        <View>
          <Text style={styles.date}>{now.toDateString()}</Text>
          <Text style={styles.time}>{formatTime(now)}</Text>
        </View>
        <View
          style={[
            styles.chip,
            {
              backgroundColor: withAlpha(status.color, 0.2),
              borderColor: withAlpha(status.color, 0.5),
            },
          ]}
        >
          <View style={[styles.dot, { backgroundColor: status.color }]} />
          <Text style={[styles.chipText, { color: status.color }]}>
            {status.label}
          </Text>
        </View>
      </View>

      <View style={styles.row}>
        <Tile label="LOGIN" value={pick(d("login"), DEFAULTS.login)} />
        <Tile label="LOGOUT" value={pick(d("logout"), DEFAULTS.logout)} />
        <Tile label="WORKED" value={pick(d("worked"), DEFAULTS.worked)} />
      </View>

      <View style={styles.row}>
        <Tile label="BREAK TAKEN" value={pick(d("breakTaken"), DEFAULTS.breakTaken)} />
        <Tile label="SHIFT TIMING" value={pick(d("shiftTiming"), DEFAULTS.shiftTiming)} />
      </View>

      <View style={[styles.creamBox, styles.breakBox]}>
        <Text style={styles.breakLabel}>Break</Text>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={styles.breakValue}>{breakText}</Text>
          <Text style={styles.breakSub}>{remainingText}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.creamBox, styles.logBtn]}
        onPress={onAttendanceLog}
        activeOpacity={0.85}
      >
        <Ionicons name="calendar-outline" size={wp(5)} color={COLORS.primary} />
        <Text style={styles.logText}>Attendance Log</Text>
      </TouchableOpacity>
    </View>
  );
}




const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.primary,
    borderRadius: wp(4),
    padding: wp(4),
    marginHorizontal: wp(4),
    marginTop: hp(0.8),
    marginBottom: hp(1.5),
    overflow: "hidden",
    elevation: 3,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  date: {
    color: "rgba(255,255,255,0.8)",
    fontSize: wp(3.1),
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginTop: hp(0.2),
  },
  time: {
    color: "#fff",
    fontSize: wp(6.5),
    fontWeight: "bold",
  },
  ampm: {
    color: "#fff",
    fontSize: wp(4),
    fontWeight: "bold",
    marginLeft: wp(0.4),
    marginBottom: wp(0.8),
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: wp(2.5),
    paddingVertical: hp(0.7),
    borderRadius: wp(2),
    borderWidth: 1,
  },
  dot: {
    width: wp(2.2),
    height: wp(2.2),
    borderRadius: wp(1.1),
    marginRight: wp(1.5),
  },
  chipText: {
    fontSize: wp(3.2),
    fontWeight: "600",
  },
  row: {
    flexDirection: "row",
    gap: wp(2),
    marginTop: hp(1.2),
  },
  tile: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: hp(1),
    borderRadius: wp(3),
    backgroundColor: "rgba(0,0,0,0.25)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  tileLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: wp(2.5),
    letterSpacing: 0.3,
  },
  tileValue: {
    color: "#fff",
    fontSize: wp(3.8),
    fontWeight: "bold",
    marginTop: hp(0.2),
  },
  creamBox: {
    backgroundColor: COLORS.cardCream || "#FBF3DC",
    borderRadius: wp(3),
    marginTop: hp(1),
  },
  breakBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.9),
  },
  breakLabel: {
    color: COLORS.breakLabel || "#6B4A0F",
    fontSize: wp(3.8),
    fontWeight: "bold",
  },
  breakValue: {
    color: COLORS.textPrimary,
    fontSize: wp(3.7),
    fontWeight: "bold",
  },
  breakSub: {
    color: COLORS.tabInActive,
    fontSize: wp(2.6),
    marginTop: hp(0.2),
  },
  logBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: wp(2),
    paddingVertical: hp(1.1),
  },
  logText: {
    color: COLORS.primary,
    fontSize: wp(3.8),
    fontWeight: "600",
  },
});
 