// import AsyncStorage from "@react-native-async-storage/async-storage";
// import DateTimePicker from '@react-native-community/datetimepicker';
// import { useFocusEffect, useNavigation } from "@react-navigation/native";
// import dayjs from "dayjs";
// import * as FileSystem from "expo-file-system/legacy";
// import * as ImagePicker from "expo-image-picker";
// import * as Sharing from "expo-sharing";
// import { useCallback, useMemo, useState } from "react";
// import {
//   ActivityIndicator, Alert, FlatList, Image,
//   Keyboard,
//   Modal, Platform,
//   Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput,
//   ToastAndroid,
//   View
// } from "react-native";
// import Ionicons from "react-native-vector-icons/Ionicons";
// import { useSelector } from "react-redux";
// import { COLORS } from "../../app/resources/colors";
// import { hp, wp } from "../../app/resources/dimensions";
// import { BASE_URL, fetchData } from "./api/Api";
// import CommonHeader from "./CommonHeader";
// import CustomDropdownData from "./CustomDropDownwihtUI";


// // ---- status -> visual treatment, matches the exact strings the API sends ----
// const STATUS_STYLES = {
//   present: { color: "#2ecc71", bg: "#2ecc7118", icon: "checkmark-circle" },
//   late: { color: "#f39c12", bg: "#f39c1218", icon: "time" },
//   absent: { color: "#e74c3c", bg: "#e74c3c18", icon: "close-circle" },
//   weekend: { color: "#7f8c8d", bg: "#7f8c8d15", icon: "cafe" },
//   "week off": { color: "#7f8c8d", bg: "#7f8c8d15", icon: "cafe" },
//   leave: { color: "#9b59b6", bg: "#9b59b618", icon: "airplane" },
//   "on duty": { color: "#0e7490", bg: "#0e749018", icon: "briefcase" },
//   permission: { color: "#6d28d9", bg: "#6d28d918", icon: "hourglass" },
//   holiday: { color: "#3498db", bg: "#3498db18", icon: "sunny" },
//   "half day": { color: "#e67e22", bg: "#e67e2218", icon: "contrast" },
//   "present (missed punchout)": { color: "#e67e22", bg: "#e67e2218", icon: "alert-circle" },
// };

// const getStatusStyle = (status) => {
//   const key = (status || "").toLowerCase().trim();
//   return STATUS_STYLES[key] || { color: "#95a5a6", bg: "#95a5a615", icon: "help-circle-outline" };
// };
// const parseTime = (str) => {
//   const d = new Date();
//   const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec((str || "").trim());
//   if (m) {
//     let h = parseInt(m[1], 10) % 12;
//     if (m[3].toUpperCase() === "PM") h += 12;
//     d.setHours(h, parseInt(m[2], 10), 0, 0);
//   } else {
//     d.setHours(9, 0, 0, 0);
//   }
//   return d;
// };

// const formatTime = (d) => {
//   let h = d.getHours();
//   const min = String(d.getMinutes()).padStart(2, "0");
//   const ap = h >= 12 ? "PM" : "AM";
//   h = h % 12 || 12;
//   return `${String(h).padStart(2, "0")}:${min} ${ap}`;
// };
// // "01:30 PM" -> minutes since midnight (null if empty)
// const toMinutes = (str) => {
//   const t = to24h(str);
//   if (!t) return null;
//   const [h, m] = t.split(":").map(Number);
//   return h * 60 + m;
// };
// // "01:30 PM" -> "13:30"
// const to24h = (str) => {
//   const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec((str || "").trim());
//   if (!m) return "";
//   let h = parseInt(m[1], 10) % 12;
//   if (m[3].toUpperCase() === "PM") h += 12;
//   return `${String(h).padStart(2, "0")}:${m[2]}`;
// };
// // minutes -> "45m" / "1h 05m" / "2h"
// const fmtMin = (mins) => {
//   const m = Math.max(0, Math.round(mins || 0));
//   if (!m) return "0m";
//   const h = Math.floor(m / 60);
//   const mm = m % 60;
//   if (!h) return `${mm}m`;
//   return mm ? `${h}h ${String(mm).padStart(2, "0")}m` : `${h}h`;
// };


// const notify = (message) => {
//   if (Platform.OS === "android") {
//     ToastAndroid.show(String(message), ToastAndroid.LONG);
//   } else {
//     Alert.alert(String(message)); // iOS fallback only
//   }
// };
// export default function AttendanceLog() {
//   const navigation = useNavigation();
//   const profileDetails = useSelector((state) => state?.auth?.profileDetails?.data);
//   const employeeId = profileDetails?.id;

//   const [refreshing, setRefreshing] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const [downloadingPdf, setDownloadingPdf] = useState(false);
//   const [requestMap, setRequestMap] = useState({});
//   const [formError, setFormError] = useState(null);
//   const [requestDetailMap, setRequestDetailMap] = useState({});
//   const [requestStatusListMap, setRequestStatusListMap] = useState({});
// const [viewRequest, setViewRequest] = useState(null);
//   const [days, setDays] = useState([]);
//   const [employee, setEmployee] = useState(null);
//   const [monthlyStats, setMonthlyStats] = useState(null);
//   const [today, setToday] = useState(null);

//   const [yearDropdownVisible, setYearDropdownVisible] = useState(false);
//   const [monthDropdownVisible, setMonthDropdownVisible] = useState(false);
//   const [selectedYear, setSelectedYear] = useState(dayjs().year());
//   const [selectedMonth, setSelectedMonth] = useState(dayjs().month() + 1); // 1-12
  
// const [requestItem, setRequestItem] = useState(null);
// const hasPunches = (requestItem?.punches || []).length > 0;
// const actionLabel = hasPunches ? "Edit" : "Add";
// const [editMode, setEditMode] = useState(false);
// const [editedPunches, setEditedPunches] = useState({});

// const [form, setForm] = useState({ punchIn: "", punchOut: "", breakIn: "", breakOut: "" });
// const [proof, setProof] = useState(null);
// console.log(proof)
// // const [pendingDates, setPendingDates] = useState([]);
// const [requestReason, setRequestReason] = useState("");
// const [submittingRequest, setSubmittingRequest] = useState(false);
// const [pickerField, setPickerField] = useState(null);
// const [targetIdx, setTargetIdx] = useState("new"); // punch index being edited, or "new"
// // is the selected attendance date today?
// const isRequestToday = () => {
//   const day = parseInt(requestItem?.date?.split(" ")[0], 10);
//   const now = dayjs();
//   return (
//     day === now.date() &&
//     selectedMonth === now.month() + 1 &&
//     selectedYear === now.year()
//   );
// };

// const nowMinutes = () => {
//   const n = new Date();
//   return n.getHours() * 60 + n.getMinutes();
// };

// // returns error text if any selected time is later than current time (today only)
// const getFutureTimeError = (f) => {
//   if (!isRequestToday()) return null;
//   const now = nowMinutes();

//   const checks = [
//     ["Punch in", f.punchIn],
//     ["Punch out", f.punchOut],
//     ["Break in", f.breakIn],
//     ["Break out", f.breakOut],
//   ];

//   for (const [label, value] of checks) {
//     const m = toMinutes(value);
//     if (m !== null && m > now) {
//       return `${label} cannot be later than the current time (${formatTime(new Date())}).`;
//     }
//   }
//   return null;
// };
// const validateForm = () => {
//   const pIn = toMinutes(form.punchIn);
//   const pOut = toMinutes(form.punchOut);
//   const bIn = toMinutes(form.breakIn);
//   const bOut = toMinutes(form.breakOut);

//   if (!requestReason.trim()) return "Please enter a reason.";
//   if (!proof) return "Please upload a proof image.";
//     if (!requestReason.trim()) return "Please enter a reason.";
//   if (!proof) return "Please upload a proof image.";

//   // ✅ NEW: future time not allowed
//   const futureErr = getFutureTimeError(form);
//   if (futureErr) return futureErr;

//   // break: both or none
//   if (bIn !== null && bOut === null) return "Please select break out time.";
//   if (bOut !== null && bIn === null) return "Please select break in time.";

//   // punch out needs punch in
//   if (pOut !== null && pIn === null) return "Please select punch in time.";
//   if (pIn !== null && pOut === null) return "Please select punch Out time.";

//   const hasPunchPair = pIn !== null && pOut !== null;
//   const hasBreakPair = bIn !== null && bOut !== null;

//   if (!hasPunchPair && !hasBreakPair) {
//     return "Give punch in & punch out, or break in & break out.";
//   }

//   if (hasPunchPair && pOut <= pIn) return "Punch out must be after punch in.";
//   if (hasBreakPair && bOut <= bIn) return "Break out must be after break in.";

//   if (hasPunchPair && hasBreakPair) {
//     if (bIn < pIn) return "Break in must be after punch in.";
//     if (bOut > pOut) return "Break out must be before punch out.";
//   }
  


// if (hasPunchPair) {
//   const list = requestItem?.punches || [];

//   for (let i = 0; i < list.length; i++) {

//     // Skip current punch while editing
//     if (targetIdx !== "new" && i === targetIdx) {
//       continue;
//     }

//     const p = list[i];

//     if (p.missing) continue;

//     const ps = toMinutes(p.in);
//     const pe = toMinutes(p.out);

//     if (ps === null || pe === null) continue;

//     // Actual overlap check
//     if (pIn < pe && pOut > ps) {
//       return `This overlaps punch ${p.no || i + 1} (${p.in} – ${p.out}). Choose another time.`;
//     }
//   }
// }



//   return null;
// };
// const onTimeChange = (event, date) => {
//   const field = pickerField;
//   console.log("PICKER EVENT:", event?.type, field, date);

//   // always close the picker first (Android dialog)
//   if (Platform.OS === "android") setPickerField(null);

//   // only OK ("set") may change the form. Cancel/dismiss, or no date -> do nothing
//   if (event?.type !== "set" || !date || !field) {
//     if (event?.type === "dismissed") setPickerField(null);
//     return;
//   }

//   const value = formatTime(date);
//   setForm((prev) => {
//     const next = { ...prev, [field]: value };
//     setFormError(getTimeConflict(next));
//     return next;
//   });
// };

//   const yearOptions = useMemo(
//     () =>
//       Array.from({ length: 10 }, (_, i) => {
//         const y = dayjs().year() - i;
//         return { label: y.toString(), value: y };
//       }),
//     [],
//   );

//   const monthOptions = useMemo(
//     () =>
//       Array.from({ length: 12 }, (_, i) => ({
//         label: dayjs().month(i).format("MMMM"),
//         value: i + 1,
//       })),
//     [],
//   );

//   const selectedMonthLabel = useMemo(
//     () => monthOptions.find((m) => m.value === selectedMonth)?.label || "Month",
//     [monthOptions, selectedMonth],
//   );
  

//   const loadAttendance = useCallback(async () => {
    
//     if (!employeeId) {
//       setError("Missing employee ID");
//       setRefreshing(false);
//       setLoading(false);
//       return;
//     }

//     try {
//       setError(null);
//       setLoading(true);

//       const response = await fetchData("attendance-log", "POST", {
//         employeeId,
//         month: selectedMonth,
//         year: selectedYear,
//       });
//       // console.log(response,"attendance response")
//       console.log("ATTENDANCE RESPONSE:", JSON.stringify(response, null, 2));
//       if (response?.success) {
//         setDays(Array.isArray(response.days) ? response.days : []);
//         setEmployee(response.employee || null);
//         setMonthlyStats(response.monthly_stats || null);
//         setToday(response.today || null);
//       } else {
//         setError("Failed to load attendance log");
//         setDays([]);
//         setEmployee(null);
//         setMonthlyStats(null);
//         setToday(null);
//       }
//     } catch (err) {
//       console.error("Attendance log API error:", err);
//       setError("Failed to load attendance log");
//       setDays([]);
//       setEmployee(null);
//       setMonthlyStats(null);
//       setToday(null);
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [employeeId, selectedMonth, selectedYear]);
// const loadPunchRequests = useCallback(async () => {
//   if (!employeeId) return;

//   const statuses = ["pending", "approved", "rejected"];
//   const map = {};
//   const detailMap = {};
//   const allRequestsMap = {};

//   // pending > approved > rejected
//   const rank = { pending: 3, approved: 2, rejected: 1 };

//   try {
//     const results = await Promise.all(
//       statuses.map((status) =>
//         fetchData("punch-correction-list", "POST", {
//           employeeId,
//           companyId: profileDetails?.companyId,
//           status,
//           month: selectedMonth,
//           year: selectedYear,
//           page: 1,
//           limit: 100,
//         }).catch(() => null)
//       )
//     );

//     console.log("PUNCH LIST RESPONSE:", JSON.stringify(results));

//     results.forEach((res, i) => {
//       const status = statuses[i];
//       const items = res?.data?.items || res?.data || res?.requests || [];

//       (Array.isArray(items) ? items : []).forEach((r) => {
//         let d, m, y;
//         if (r.day && r.month && r.year) {
//           d = Number(r.day); m = Number(r.month); y = Number(r.year);
//         } else if (r.date) {
//           const dt = new Date(r.date);
//           d = dt.getDate(); m = dt.getMonth() + 1; y = dt.getFullYear();
//         }
//         if (!d) return;

//         const key = `${y}-${m}-${d}`;
//         // Store ALL requests for this attendance date
// if (!allRequestsMap[key]) {
//   allRequestsMap[key] = [];
// }

// allRequestsMap[key].push({
//   ...r,
//   status: status,
// });
//         if (!map[key] || rank[status] > rank[map[key]]) {
//   map[key] = status;
//   console.log("REQUEST DETAIL FOR MODAL:", JSON.stringify(r, null, 2));
//   detailMap[key] = r;

// }
//       });
//     });

//     setRequestMap(map);
//     setRequestDetailMap(detailMap);
//     setRequestStatusListMap(allRequestsMap);
//   } catch (err) {
//     console.log("PUNCH LIST ERROR:", err);
//   }
// }, [employeeId, profileDetails, selectedMonth, selectedYear]);

// useFocusEffect(
//   useCallback(() => {
//     loadAttendance();
//     loadPunchRequests();
//   }, [loadAttendance, loadPunchRequests])
// );

//   const onRefresh = useCallback(async () => {
//   setRefreshing(true);
//   await Promise.all([loadAttendance(), loadPunchRequests()]);
//   setRefreshing(false);
// }, [loadAttendance, loadPunchRequests]);

//   // ------------------------------------------------------------------
//   // PDF download (unchanged): the endpoint returns raw PDF binary, so we
//   // bypass fetchData -> blob -> base64 -> write to a real folder.
//   // Android: SAF folder picked once and remembered. iOS: save to the
//   // app Documents folder and open the "Save to Files" share sheet.
//   // ------------------------------------------------------------------
//  const handleDownloadPdf = useCallback(async () => {
//   if (!employeeId) {
//     notify("Missing employee ID.");
//     return;
//   }

//   try {
//     setDownloadingPdf(true);

//     const response = await fetch(`${BASE_URL}attendance-log-pdf`, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         Accept: "application/pdf",
//       },
//       body: JSON.stringify({
//         employeeId,
//         month: selectedMonth,
//         year: selectedYear,
//       }),
//     });

//     if (!response.ok) {
//       throw new Error(`Server returned status ${response.status}`);
//     }

//     const blob = await response.blob();

//     const base64Data = await new Promise((resolve, reject) => {
//       const reader = new FileReader();
//       reader.onload = () => resolve(reader.result.split(",")[1]);
//       reader.onerror = () => reject(new Error("Failed to read PDF data"));
//       reader.readAsDataURL(blob);
//     });

//     const fileName = `Attendance-${selectedYear}-${selectedMonth}.pdf`;

//     if (Platform.OS === "android") {
//       let directoryUri = await AsyncStorage.getItem("DOWNLOADS_URI");

//       if (!directoryUri) {
//         const permission =
//           await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
//         if (!permission.granted) {
//           notify("Please choose a folder to save the PDF.");
//           return;
//         }
//         directoryUri = permission.directoryUri;
//         await AsyncStorage.setItem("DOWNLOADS_URI", directoryUri);
//       }

//       const destFileUri = await FileSystem.StorageAccessFramework.createFileAsync(
//         directoryUri,
//         fileName,
//         "application/pdf",
//       );
//       await FileSystem.StorageAccessFramework.writeAsStringAsync(destFileUri, base64Data, {
//         encoding: FileSystem.EncodingType.Base64,
//       });

//       notify(`${fileName} saved to your chosen folder.`);
//     } else {
//       const destFileUri = `${FileSystem.documentDirectory}${fileName}`;
//       await FileSystem.writeAsStringAsync(destFileUri, base64Data, {
//         encoding: FileSystem.EncodingType.Base64,
//       });

//       const canShare = await Sharing.isAvailableAsync();
//       if (canShare) {
//         await Sharing.shareAsync(destFileUri, {
//           mimeType: "application/pdf",
//           dialogTitle: "Save Attendance Report",
//           UTI: "com.adobe.pdf",
//         });
//       } else {
//         notify(`Saved to ${destFileUri}`);
//       }
//     }
//   } catch (err) {
//     console.error("Attendance PDF download error:", err);
//     notify("Failed to download attendance PDF.");
//   } finally {
//     setDownloadingPdf(false);
//   }
// }, [employeeId, selectedMonth, selectedYear, notify]);

//   const keyExtractor = useCallback((item, index) => `${item.date}-${index}`, []);

//   // ------------------------------------------------------------------
//   // One day card: status, worked time, late/extra/permission chips,
//   // EVERY punch (in -> out + hours), EVERY break, and a gross/break/net
//   // summary line.
//   // ------------------------------------------------------------------

 
// // const handleSubmitRequest = useCallback(async () => {
 
// //   const errorMsg = validateForm();

// //   if (errorMsg) {
// //     Alert.alert("Check details", errorMsg);
// //     return;
// //   }

// //   // if (!form.punchOut) {
// //   //   Alert.alert("Required", "Please select punch out time.");
// //   //   return;
// //   // }

// //   if (!requestReason.trim()) {
// //     Alert.alert("Required", "Please enter a reason.");
// //     return;
// //   }

  
// //   const day = parseInt(requestItem?.date?.split(" ")[0], 10);

// //   if (!day || !employeeId) {
// //     Alert.alert("Error", "Employee ID or attendance date is missing.");
// //     return;
// //   }
// // const punchList = requestItem?.punches || [];
// // const requestType = punchList.length > 0 ? "edit" : "add";
// // const missingIdx = punchList.findIndex((p) => p.missing);
// // const punchIndex = missingIdx >= 0 ? missingIdx : Math.max(punchList.length - 1, 0);
// // const sendPunch = toMinutes(form.punchIn) !== null && toMinutes(form.punchOut) !== null;
// // const sendBreak = toMinutes(form.breakIn) !== null && toMinutes(form.breakOut) !== null;
 
// //   // const payload = {
// //   //   employeeId: String(employeeId),
// //   //   requestType,
// //   //   day: String(day),
// //   //   month: String(selectedMonth),
// //   //   year: String(selectedYear),
// //   //   punchIndex: String(requestItem?.punchIndex ?? 0),
// //   //   punchIn: form.punchIn,
// //   //   punchOut: form.punchOut,
// //   //   reason: requestReason.trim(),
// //   // };
// //   const payload = {
// //   employeeId: String(employeeId),
// //   requestType,
// //   day: String(day),
// //   month: String(selectedMonth),
// //   year: String(selectedYear),

// //   reason: requestReason.trim(),
// // };

// // if (requestType === "edit") {
// //   payload.punchIndex = String(punchIndex);
// // }
 
// // if (sendPunch) {
// //   payload.punchIn = form.punchIn;
// //   payload.punchOut = form.punchOut;
// // }

// // if (sendBreak) {
// //   payload.breakIn = form.breakIn;
// //   payload.breakOut = form.breakOut;
// // }
// //   try {
// //     setSubmittingRequest(true);

    
// //     const body = new FormData();

// //     Object.entries(payload).forEach(([key, value]) => {
// //       body.append(key, value);
// //     });

    
// //     if (proof?.uri) {
// //       body.append("proofImage", {
// //         uri: proof.uri,
// //         name: proof.fileName || "proof.jpg",
// //         type: proof.mimeType || "image/jpeg",
// //       });
// //     }

    
// //     const url = `${BASE_URL}punch-correction-request`;

// //     console.log("PUNCH CORRECTION URL:", url);
// //     console.log("PUNCH CORRECTION PAYLOAD:", payload);
// //     console.log("PUNCH CORRECTION PAYLOAD:", JSON.stringify(payload, null, 2));
// // console.log("PROOF IMAGE:", JSON.stringify(proof, null, 2));

// // console.log("FORM DATA PARTS:", JSON.stringify(body._parts, null, 2));

   
// //     const response = await fetch(url, {
// //       method: "POST",
// //       headers: {
// //         Accept: "application/json",
// //       },
// //       body: body,
// //     });

    
// //     const responseText = await response.text();

// // console.log("STATUS CODE:", response.status);
// // console.log("RAW API RESPONSE:", responseText);

// // let res;

// // try {
// //   res = JSON.parse(responseText);
// // } catch (error) {
// //   console.log("INVALID JSON RESPONSE:", responseText.substring(0, 1000));

// //   // Alert.alert(
// //   //   "Server Error",
// //   //   "API returned an invalid response. Please check the API URL."
// //   // );
// //   return;
// // }

// //     console.log("PUNCH CORRECTION RESPONSE:", res);

// //         if (response.ok && res?.success) {
// //       if (Platform.OS === "android") {
// //         ToastAndroid.show("Your request has been sent", ToastAndroid.LONG);
// //       } else {
// //         Alert.alert("Success", "Your request has been sent");
// //       }
// // //       const key = `${selectedYear}-${selectedMonth}-${day}`;
// // // setPendingDates((prev) => [...prev, key]);

// //       setRequestItem(null);
// //       setEditMode(false);
// //       setProof(null);
// //       setPickerField(null);
// //       setRequestReason("");
// //       setForm({ punchIn: "", punchOut: "", breakIn: "", breakOut: "" });

      
// //       await loadAttendance();
// // await loadPunchRequests();


// //     } else {
// //       Alert.alert(
// //         "Error",
// //         res?.message || "Could not submit punch correction request."
// //       );
// //     }

// //   } catch (error) {
// //     console.error("PUNCH CORRECTION ERROR:", error);

// //     Alert.alert(
// //       "Error",
// //       "Something went wrong. Please try again."
// //     );

// //   } finally {
// //     setSubmittingRequest(false);
// //   }

// // }, [
// //   form,
// //   requestReason,
// //   requestItem,
// //   proof,
// //   employeeId,
// //   selectedMonth,
// //   selectedYear,
// //   loadAttendance,
// //   loadPunchRequests,
// //   validateForm,
// // ]);
// const getTimeConflict = (f) => {
//   // 1. future time not allowed (today only)
//   const futureErr = getFutureTimeError(f);
//   if (futureErr) return futureErr;

//   const pIn = toMinutes(f.punchIn);
//   const pOut = toMinutes(f.punchOut);
//   const bIn = toMinutes(f.breakIn);
//   const bOut = toMinutes(f.breakOut);

//   // 2. punch out must be after punch in
//   if (pIn !== null && pOut !== null && pOut <= pIn) {
//     return `Punch out must be after punch in (${f.punchIn}).`;
//   }

//   // 3. break must be inside punch in / punch out
//   if (bIn !== null && pIn !== null && bIn < pIn) {
//     return `Break in must be after punch in (${f.punchIn}).`;
//   }
//   if (bIn !== null && bOut !== null && bOut <= bIn) {
//     return "Break out must be after break in.";
//   }
//   if (bOut !== null && pOut !== null && bOut > pOut) {
//     return `Break out must be before punch out (${f.punchOut}).`;
//   }

//   // 4. overlap with existing punches
//   const list = requestItem?.punches || [];

//   for (let i = 0; i < list.length; i++) {
//     if (targetIdx !== "new" && i === targetIdx) continue;

//     const p = list[i];
//     if (p.missing) continue;

//     const ps = toMinutes(p.in);
//     const pe = toMinutes(p.out);
//     if (ps === null || pe === null) continue;

//     const label = `punch ${p.no || i + 1} (${p.in} – ${p.out})`;

//     if (pIn !== null && pIn >= ps && pIn < pe)
//       return `Punch in ${f.punchIn} is inside ${label}. Choose another time.`;

//     if (pOut !== null && pOut > ps && pOut <= pe)
//       return `Punch out ${f.punchOut} is inside ${label}. Choose another time.`;

//     if (pIn !== null && pOut !== null && pIn < ps && pOut > pe)
//       return `This overlaps ${label}. Choose another time.`;
//   }
//   return null;
// };
// // true if the current error mentions any of these words
// const errAbout = (...words) =>
//   !!formError && words.some((w) => formError.toLowerCase().includes(w));
// const clearField = (field) => {
//   setForm((prev) => {
//     const next = { ...prev, [field]: "" };
//     setFormError(getTimeConflict(next));
//     return next;
//   });
// };
// const handleSubmitRequest = useCallback(async () => {


// console.log("EDIT / ADD MODE:", targetIdx);
// console.log("PUNCH IN:", form.punchIn);
// console.log("PUNCH OUT:", form.punchOut);
// console.log("EXISTING PUNCHES:", JSON.stringify(requestItem?.punches, null, 2));
// // Returns an error string if the selected punch in/out clashes with another punch

// const errorMsg = validateForm();

// console.log("FRONTEND VALIDATION RESULT:", errorMsg || "PASSED");

// if (errorMsg) {
//   setFormError(errorMsg);
//   return;
// }
// // setFormError(null);

//   const day = parseInt(requestItem?.date?.split(" ")[0], 10);
//   if (!day || !employeeId) {
//     notify("Employee ID or attendance date is missing.");
//     return;
//   }

//   const punchList = requestItem?.punches || [];
//  const sendPunch =
//   toMinutes(form.punchIn) !== null && toMinutes(form.punchOut) !== null;
// const requestType = targetIdx === "new" ? "add" : "edit";

// const punchIndex =
//   typeof targetIdx === "number" ? targetIdx : undefined;

//   const sendBreak =
//     toMinutes(form.breakIn) !== null && toMinutes(form.breakOut) !== null;

//   const payload = {
//     employeeId: String(employeeId),
//     requestType,
//     day: String(day),
//     month: String(selectedMonth),
//     year: String(selectedYear),
//     reason: requestReason.trim(),
//   };
//   if (requestType === "edit") payload.punchIndex = String(punchIndex);
//   if (sendPunch) {
//     payload.punchIn = form.punchIn;
//     payload.punchOut = form.punchOut;
//   }
//   if (sendBreak) {
//     payload.breakIn = form.breakIn;
//     payload.breakOut = form.breakOut;
//   }

//   try {
//     setSubmittingRequest(true);

//     const body = new FormData();
//     Object.entries(payload).forEach(([key, value]) => body.append(key, value));
//     if (proof?.uri) {
//       body.append("proofImage", {
//         uri: proof.uri,
//         name: proof.fileName || "proof.jpg",
//         type: proof.mimeType || "image/jpeg",
//       });
//     }

//     const url = `${BASE_URL}punch-correction-request`;
//     console.log("PUNCH CORRECTION URL:", url);
//     console.log("FORM DATA PARTS:", JSON.stringify(body._parts, null, 2));
//     console.log("API URL:", url);
// console.log("REQUEST TYPE:", requestType);
// console.log("REQUEST PAYLOAD:", JSON.stringify(payload, null, 2));
// console.log("FORM DATA:", JSON.stringify(body._parts, null, 2));

//     const response = await fetch(url, {
//       method: "POST",
//       headers: { Accept: "application/json" },
//       body,
//     });

//     const responseText = await response.text();
//     console.log("STATUS CODE:", response.status);
//     console.log("RAW API RESPONSE:", responseText);

//     let res;
//     try {
//       res = JSON.parse(responseText);
//     } catch (e) {
//       notify(`Server error (${response.status})`);
//       return;
//     }

//     if (response.ok && res?.success) {
//       notify("Your request has been sent");
//       setRequestItem(null);
//       setEditMode(false);
//       setProof(null);
//       setPickerField(null);
//       setRequestReason("");
//       setForm({ punchIn: "", punchOut: "", breakIn: "", breakOut: "" });
//       await loadAttendance();
//       await loadPunchRequests();
//     } else {
//       notify(res?.message || "Could not submit punch correction request.");
//     }
//   } catch (error) {
//     console.error("PUNCH CORRECTION ERROR:", error);
//     notify("Something went wrong. Please try again.");
//   } finally {
//     setSubmittingRequest(false);
//   }
// }, [
//   form,
//   requestReason,
//   requestItem,
//   proof,
//   employeeId,
//   selectedMonth,
//   selectedYear,
//   loadAttendance,
//   loadPunchRequests,
//   validateForm,
//   notify,
// ]);
// const pickProof = useCallback(async () => {
//   const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
//   if (!perm.granted) {
//     Alert.alert("Permission needed", "Allow photo access to attach proof.");
//     return;
//   }
//   const result = await ImagePicker.launchImageLibraryAsync({
//     mediaTypes: ["images"],
//     quality: 0.7,
//   });
//   if (!result.canceled) {
//     setProof(result.assets[0]);
//     setFormError(null);
//   }
// }, []);
// const getPunchReqStatus = useCallback((dateStr, idx) => {
//   const day = parseInt(dateStr?.split(" ")[0], 10);
//   const list = requestStatusListMap[`${selectedYear}-${selectedMonth}-${day}`] || [];

//   const mine = list.filter(
//     (r) =>
//       r.requestType?.toLowerCase() === "edit" &&
//       Number(r.punchIndex ?? r.requested?.punchIndex) === idx
//   );

//   if (mine.some((r) => r.status === "pending")) return "pending";
//   if (mine.some((r) => r.status === "approved")) return "approved";
//   if (mine.length) return "rejected";
//   return null;
// }, [requestStatusListMap, selectedYear, selectedMonth]);

// const startEdit = (i, sourceItem = requestItem) => {
//   Keyboard.dismiss();
// setFormError(null);
//   const p = (sourceItem?.punches || [])[i];
//   if (!p || p.edited) return;               // edited punch: never editable

//   const st = getPunchReqStatus(sourceItem?.date, i);
//   if (st === "pending" || st === "approved") return;   // already requested or approved

//   setRequestItem(sourceItem);
//   setTargetIdx(i);

//   setForm({
//     punchIn: p?.in || "",
//     punchOut: p && !p.missing ? p.out || "" : "",
//     breakIn: "",
//     breakOut: "",
//   });

//   setEditMode(true);
// };

// const startAdd = () => {
//   Keyboard.dismiss();
// setFormError(null);
//   setTargetIdx("new");

//   setForm({
//     punchIn: "",
//     punchOut: "",
//     breakIn: "",
//     breakOut: "",
//   });

//   setPickerField(null);
//   setEditMode(true);
// };
// const renderDayRow = useCallback(({ item }) => {
  
//     const statusStyle = getStatusStyle(item.status);
//     // const punches = item.punches || [];
//     const attendancePunches = item.punches || [];
//     const breaks = item.breaks || [];
    
//     // const hasPunches = punches.length > 0;
//     const isFuture = !!item.is_future;
//     const statusKey = (item.status || "").toLowerCase().trim();
// const noRequestStatuses = ["week off", "weekend", "holiday", "leave"];
// const dayNum = parseInt(item.date?.split(" ")[0], 10);
//  const reqKey = `${selectedYear}-${selectedMonth}-${dayNum}`;
//  const dayRequests = requestStatusListMap[reqKey] || [];

// const allRequestsApproved =
//   dayRequests.length > 0 &&
//   dayRequests.every((req) => req.status?.toLowerCase() === "approved");

// const hasPending = dayRequests.some(
//   (req) => req.status?.toLowerCase() === "pending"
// );
// const hasRejected = dayRequests.some(
//   (req) => req.status?.toLowerCase() === "rejected"
// );

// const reqStatus =
//   dayRequests.length > 0
//     ? hasPending
//       ? "pending"
//       : allRequestsApproved
//       ? "approved"
//       : hasRejected
//       ? "rejected"
//       : "approved"
//     : requestMap[reqKey];


// const reqDetail = requestDetailMap[reqKey];
// // const reqStatus = requestMap[reqKey];
// // const reqDetail = requestDetailMap[reqKey];
// // const requestedPunch = reqDetail?.requested;
// const requestedPunch = reqDetail?.requested || reqDetail;

// const isAddRequest =
//   reqDetail?.requestType?.toLowerCase() === "add";

// const showRequestedPunch =
//   isAddRequest &&
//   ["pending", "approved"].includes(reqStatus) &&
//   requestedPunch?.punchIn &&
//   requestedPunch?.punchOut;

// // Avoid displaying the same punch twice after approval.
// // Compare by minutes so "1:11 PM" and "01:11 PM" count as the same punch.
// const reqInMin = toMinutes(requestedPunch?.punchIn);
// const reqOutMin = toMinutes(requestedPunch?.punchOut);

// const alreadyInAttendance = attendancePunches.some(
//   p =>
//     reqInMin !== null &&
//     reqOutMin !== null &&
//     toMinutes(p.in) === reqInMin &&
//     toMinutes(p.out) === reqOutMin
// );

// const punches = [
//   ...attendancePunches,
//   ...(showRequestedPunch && !alreadyInAttendance
//     ? [{
//         no: attendancePunches.length + 1,
//         in: requestedPunch.punchIn,
//         out: requestedPunch.punchOut,
//         requested: true,
//         requestStatus: reqStatus,
//       }]
//     : []),
// ];

// const hasPunches = punches.length > 0;
// const canRegularize =
//   !isFuture && (!noRequestStatuses.includes(statusKey) || !!reqStatus);
 
// // const dayNum = parseInt(item.date?.split(" ")[0], 10);
// // const isPending =
// //   item.request_status === "pending" ||
// //   pendingDates.includes(`${selectedYear}-${selectedMonth}-${dayNum}`);

//     // const needsRegularization =
//     //   hasMissingPunch ||
//     //   hasMissingBreak ||
//     //   item.status?.toLowerCase().includes("missed punchout");
//     const findReq = (s) => dayRequests.find((r) => r.status?.toLowerCase() === s);
// const pendingReq = findReq("pending");
// const rejectedReq = findReq("rejected");

// // approved = an approved request OR any punch the API marks as edited
// const editedPunch = attendancePunches.find((p) => p.edited);
// const approvedReq =
//   findReq("approved") ||
//   (editedPunch
//     ? {
//         requestType: "edit",
//         requested: { punchIn: editedPunch.in, punchOut: editedPunch.out },
//         reason: "--",
//       }
//     : null);
//     const openPunchRequest = (p, i, status) => {
//   const match = dayRequests.find((r) => {
//     const requestStatus = r.status?.toLowerCase();
//     const requestIndex = Number(
//       r.punchIndex ?? r.requested?.punchIndex
//     );

//     if (requestStatus !== status) return false;

//     // Add request: match by request type
//     if (r.requestType?.toLowerCase() === "add") {
//       return p.requested === true;
//     }

//     // Edit request: match by punch index
//     return requestIndex === i;
//   });

//   console.log("SELECTED REQUEST DETAILS:", match);

//   if (!match) {
//     console.log("Pending request details not found");
//     return;
//   }

//   setViewRequest({
//     ...match,
//     _status: status,
//     _date: item.date,
//     _day: item.day,
//     _item: item,
//   });
// };

// const openViewFor = (req, status) =>
//   setViewRequest({ ...req, _status: status, _date: item.date, _day: item.day, _item: item });
  
//  const openView = () =>


//   setViewRequest({ ...reqDetail, _status: reqStatus, _date: item.date, _day: item.day, _item: item });

//     return (
//       <View style={[styles.dayRow, isFuture && { opacity: 0.5 }]}>
//         <View style={[styles.dayAccent, { backgroundColor: isFuture ? "#ddd" : statusStyle.color }]} />

//         <View style={styles.dayContent}>
//           {/* top: date badge, day + status, worked time */}
//           <View style={styles.dayTopRow}>
//             <View style={styles.dayDateBadge}>
//               <Text style={styles.dayNumber}>{item.date?.split(" ")[0]}</Text>
//               <Text style={styles.dayMonth}>{item.date?.split(" ")[1]}</Text>
//             </View>

//             <View style={{ flex: 1, marginLeft: wp(3) }}>
//               <Text style={styles.dayName}>{item.day}</Text>
//               {!isFuture && (
//                 <View style={[styles.statusPill, { backgroundColor: statusStyle.bg }]}>
//                   <Ionicons name={statusStyle.icon} size={wp(3.4)} color={statusStyle.color} />
//                   <Text numberOfLines={1} style={[styles.statusPillText, { color: statusStyle.color }]}>
//                     {item.status || "Pending"}
//                   </Text>
//                 </View>
//               )}
//             </View>

//             {!isFuture && (
//               <View style={styles.workedBox}>
//                 <Text style={styles.workedLabel}>Worked</Text>
//                 <Text style={[styles.workedValue, item.worked === "--" && { color: "#bbb" }]}>
//                   {item.worked || "--"}
//                 </Text>
//               </View>
//             )}
//           </View>

//           {/* late / extra / permission chips */}
//           {!isFuture && (item.late_text || item.extra_text || item.permission_text) ? (
//             <View style={styles.chipRow}>
//               {item.late_text ? (
//                 <View style={[styles.tagChip, { backgroundColor: "#f39c1218" }]}>
//                   <Ionicons name="time-outline" size={wp(3.2)} color="#d68910" />
//                   <Text style={[styles.tagChipText, { color: "#d68910" }]}>Late {item.late_text}</Text>
//                 </View>
//               ) : null}
//               {item.extra_text ? (
//                 <View style={[styles.tagChip, { backgroundColor: "#2ecc7118" }]}>
//                   <Ionicons name="add-circle-outline" size={wp(3.2)} color="#1e8449" />
//                   <Text style={[styles.tagChipText, { color: "#1e8449" }]}>Extra {item.extra_text}</Text>
//                 </View>
//               ) : null}
//               {item.permission_text ? (
//                 <View style={[styles.tagChip, { backgroundColor: "#6d28d918" }]}>
//                   <Ionicons name="hourglass-outline" size={wp(3.2)} color="#6d28d9" />
//                   <Text style={[styles.tagChipText, { color: "#6d28d9" }]}>Permission {item.permission_text}</Text>
//                 </View>
//               ) : null}
//             </View>
//           ) : null}

//           {/* punches */}
//           {/* {!isFuture && hasPunches ? (
//             <View style={styles.detailBox}>
              
//               <Text style={styles.detailTitle}>Punches</Text>
              
//               {punches.map((p, i) => (
//                 <View key={`p-${i}`} style={styles.punchRow}>
//                   <View style={styles.punchIndex}>
//                     <Text style={styles.punchIndexText}>{p.no || i + 1}</Text>
//                   </View>

//                   <View style={styles.punchTimes}>
//                     <Ionicons name="log-in-outline" size={wp(3.6)} color="#2ecc71" />
//                     <Text style={styles.punchTime}>{p.in}</Text>
//                     <Ionicons name="arrow-forward" size={wp(3)} color="#bbb" style={{ marginHorizontal: wp(1.2) }} />
//                     <Ionicons name="log-out-outline" size={wp(3.6)} color={p.missing ? "#e74c3c" : "#e67e22"} />
//                     <Text style={[styles.punchTime, p.missing && styles.punchMissing]}>
//                       {p.missing ? "Missing" : p.out}
//                     </Text>
//                   </View>

//                   <View style={{ alignItems: "flex-end" }}>
//                     <Text style={styles.punchHours}>{p.hours || ""}</Text>
//                     {p.auto ? <Text style={[styles.miniTag, { color: "#d68910" }]}>Auto</Text> : null}
//                     {p.edited ? <Text style={[styles.miniTag, { color: "#6d28d9" }]}>Edited</Text> : null}
//                   </View>
//                 </View>
//               ))}
//             </View>
//           ) : null} */}

//           {!isFuture && hasPunches ? (
//   <View style={styles.detailBox}>

//     {/* Punches title + Regularize button in same row */}
//     <View style={styles.punchHeaderRow}>
//       <Text style={styles.detailTitle}>Punches</Text>

      
//     </View>

// {/* {punches.map((p, i) => (
//   <View key={`p-${i}`} style={styles.punchRow}>
//     <View style={styles.punchIndex}>
//       <Text style={styles.punchIndexText}>
//         {p.no || i + 1}
//       </Text>
//     </View>

//     <View style={styles.punchTimes}>
//       <Ionicons
//         name="log-in-outline"
//         size={wp(3.6)}
//         color="#2ecc71"
//       />

//       <Text style={styles.punchTime}>{p.in}</Text>

//       <Ionicons
//         name="arrow-forward"
//         size={wp(3)}
//         color="#bbb"
//         style={{ marginHorizontal: wp(1.2) }}
//       />

//       <Ionicons
//         name="log-out-outline"
//         size={wp(3.6)}
//         color={p.missing ? "#e74c3c" : "#e67e22"}
//       />

//       <Text style={[styles.punchTime, p.missing && styles.punchMissing]}>
//         {p.missing ? "Missing" : p.out}
//       </Text>
//     </View>


// <View style={{ alignItems: "flex-end", minWidth: wp(12) }}>
//   <Text style={styles.punchHours}>{p.hours || ""}</Text>

//   {p.auto && (
//     <Text style={[styles.miniTag, { color: "#d68910" }]}>
//       Auto
//     </Text>
//   )}

// {(() => {
//   const punchReq = p.requested ? null : getPunchReqStatus(item.date, i);

//   if (p.edited || punchReq === "approved")
//     return <Text style={[styles.miniTag, { color: "#6d28d9" }]}>Edited</Text>;

//   if (punchReq === "pending")
//     return <Text style={[styles.miniTag, { color: "#d68910" }]}>Pending</Text>;

//   if (p.requested)
//     return <Text style={[styles.miniTag, { color: "#d68910" }]}>Requested</Text>;

//   // no request, or rejected -> edit icon comes back
//   return (
//     <Pressable
//       hitSlop={10}
//       onPress={() => {
//         setRequestReason("");
//         setProof(null);
//         setPickerField(null);
//         startEdit(i, item);
//       }}
//       style={{ padding: 4 }}
//     >
//       <Ionicons name="create-outline" size={wp(4)} color="#b94b45" />
//     </Pressable>
//   );
// })()}
// </View>


//   </View>
// ))} */}
// {punches.map((p, i) => {
//   const st = p.requested ? p.requestStatus : getPunchReqStatus(item.date, i);
//   const isApproved = p.edited || st === "approved";
//   const isPending = !isApproved && st === "pending";

//   return (
//     <View key={`p-${i}`} style={{ marginBottom: hp(0.4) }}>
//       <View style={styles.punchRow}>
//         <View style={styles.punchIndex}>
//           <Text style={styles.punchIndexText}>{p.no || i + 1}</Text>
//         </View>

//         <View style={styles.punchTimes}>
//           <Ionicons name="log-in-outline" size={wp(3.6)} color="#2ecc71" />
//           <Text style={styles.punchTime}>{p.in}</Text>
//           <Ionicons name="arrow-forward" size={wp(3)} color="#bbb" style={{ marginHorizontal: wp(1.2) }} />
//           <Ionicons name="log-out-outline" size={wp(3.6)} color={p.missing ? "#e74c3c" : "#e67e22"} />
//           <Text style={[styles.punchTime, p.missing && styles.punchMissing]}>
//             {p.missing ? "Missing" : p.out}
//           </Text>
//         </View>

//         <View style={{ alignItems: "flex-end", minWidth: wp(12) }}>
//           <Text style={styles.punchHours}>{p.hours || ""}</Text>

//           {p.auto && <Text style={[styles.miniTag, { color: "#d68910" }]}>Auto</Text>}

//           {isApproved ? (
//             <Text style={[styles.miniTag, { color: "#6d28d9" }]}>Edited</Text>
//           ) : isPending ? (
//             <Text style={[styles.miniTag, { color: "#d68910" }]}>Pending</Text>
//           ) : p.requested ? null : (
//             <Pressable
//               hitSlop={10}
//               onPress={() => {
//                 setFormError(null);
//                 setRequestReason("");
//                 setProof(null);
//                 setPickerField(null);
//                 startEdit(i, item);
//               }}
//               style={{ padding: 4 }}
//             >
//               <Ionicons name="create-outline" size={wp(4)} color="#b94b45" />
//             </Pressable>
//           )}
//         </View>
//       </View>

//       {/* {isApproved ? (
//         <View style={[styles.approvedPill, styles.smallPill, styles.punchPill]}>
//           <Ionicons name="checkmark-circle-outline" size={wp(3.2)} color="#1e8449" />
//           <Text style={[styles.approvedPillText, styles.smallPillText]}>Request Approved</Text>
//         </View>
//       ) : isPending ? (
//         <View style={[styles.pendingPill, styles.smallPill, styles.punchPill]}>
//           <Ionicons name="time-outline" size={wp(3.2)} color="#d68910" />
//           <Text style={[styles.pendingPillText, styles.smallPillText]}>Request Pending</Text>
//         </View>
//       ) : null} */}
//       {isApproved ? (
//   <View style={[styles.approvedPill, styles.smallPill, styles.punchPill]}>
//     <Ionicons
//       name="checkmark-circle-outline"
//       size={wp(3.2)}
//       color="#1e8449"
//     />
//     <Text style={[styles.approvedPillText, styles.smallPillText]}>
//       Request Approved
//     </Text>
//   </View>
// ) : isPending ? (
//   <Pressable
//     onPress={() => {
//       console.log("PENDING REQUEST CLICKED:", {
//         date: item.date,
//         punchIndex: i,
//         punch: p,
//         dayRequests,
//       });

//       openPunchRequest(p, i, "pending");
//     }}
//     hitSlop={10}
//     style={[styles.pendingPill, styles.smallPill, styles.punchPill]}
//   >
//     <Ionicons
//       name="time-outline"
//       size={wp(3.2)}
//       color="#d68910"
//     />
//     <Text style={[styles.pendingPillText, styles.smallPillText]}>
//       Request Pending
//     </Text>
//   </Pressable>
// ) : null}
//     </View>
//   );
// })}
// </View>
// ) : null}


//           {/* breaks */}
//           {!isFuture && breaks.length > 0 ? (
//             <View style={[styles.detailBox, { backgroundColor: "#FFF8EC" }]}>
//               <Text style={[styles.detailTitle, { color: "#b9770e" }]}>Breaks</Text>
//               {breaks.map((b, i) => (
//                 <View key={`b-${i}`} style={styles.breakRow}>
//                   <Ionicons name="cafe-outline" size={wp(3.6)} color="#b9770e" />
//                   <Text style={styles.breakTime}>
//                     {b.in} - {b.missing ? "Missing" : b.out}
//                   </Text>
//                   <Text style={styles.breakDur}>{b.text}</Text>
//                 </View>
//               ))}
//             </View>
//           ) : null}

//           {/* gross / break / net summary */}
//           {!isFuture && hasPunches ? (
//             <View style={styles.summaryRow}>
//               <View style={styles.summaryCell}>
//                 <Text style={styles.summaryLabel}>Total in</Text>
//                 <Text style={styles.summaryValue}>{item.gross}</Text>
//               </View>
//               <View style={styles.summaryDivider} />
//               <View style={styles.summaryCell}>
//                 <Text style={styles.summaryLabel}>Break</Text>
//                 <Text style={styles.summaryValue}>{item.break_text}</Text>
//               </View>
//               <View style={styles.summaryDivider} />
//               <View style={styles.summaryCell}>
//                 <Text style={styles.summaryLabel}>Net worked</Text>
//                 <Text style={[styles.summaryValue, { color: COLORS.primary }]}>{item.worked}</Text>
//               </View>
//             </View>
//           ) : null}

//           {!isFuture && item.hours_mismatch ? (
//             <Text style={styles.noteText}>
//               Worked hours differ from punches minus breaks (edited or adjusted).
//             </Text>
//           ) : null}

//           {/* no punches at all */}
//           {!isFuture && !hasPunches ? (
//             <Text style={styles.noPunchText}>No punches recorded</Text>
//           ) : null}



// {canRegularize && dayRequests.length === 0 && !editedPunch ? (
//   <Pressable
//     style={styles.regularizeFooterBtn}
//     onPress={() => {
//       setFormError(null);
//       setRequestReason("");
//       setProof(null);
//       setEditMode(false);
//       setPickerField(null);
//       setRequestItem(item);
//     }}
//   >
//     <Ionicons name="create-outline" size={wp(3.5)} color="#fff" />
//     <Text style={styles.regularizeBtnText}>Missed Punch Request</Text>
//   </Pressable>
// ) : null}
//         </View>
     
//       </View>
//     );
//   }, [  requestMap,
//   requestDetailMap,
//   requestStatusListMap,
//   selectedYear,
//   selectedMonth,
//   getPunchReqStatus,]);

//   const listHeader = useMemo(() => {
//     const todayStyle = today ? getStatusStyle(today.status) : null;
//     const liveLabel = today
//       ? today.on_break
//         ? "On break"
//         : today.is_punched_in
//         ? "Working"
//         : today.login_time && today.login_time !== "--"
//         ? "Punched out"
//         : "Not punched in"
//       : "";

//     return (
//       <>
//         {/* Month / Year selector row */}
//         <View style={styles.selectorRow}>
//           <View style={{ flex: 1, marginRight: wp(2) }}>
//             <Pressable style={styles.selectorBtn} onPress={() => setMonthDropdownVisible((v) => !v)}>
//               <Ionicons name="calendar-outline" size={wp(4.2)} color="#fff" />
//               <Text style={styles.selectorBtnText}>{selectedMonthLabel}</Text>
//               <Ionicons name={monthDropdownVisible ? "chevron-up" : "chevron-down"} size={wp(4)} color="#fff" />
//             </Pressable>
//             <CustomDropdownData
//               title="Choose Month"
//               isVisible={monthDropdownVisible}
//               onClose={() => setMonthDropdownVisible(false)}
//               data={monthOptions}
//               selectedItem={{ value: selectedMonth }}
//               onSelect={(item) => {
//                 setSelectedMonth(item.value);
//                 setMonthDropdownVisible(false);
//               }}
//             />
//           </View>

//           <View style={{ flex: 1 }}>
//             <Pressable style={styles.selectorBtn} onPress={() => setYearDropdownVisible((v) => !v)}>
//               <Ionicons name="time-outline" size={wp(4.2)} color="#fff" />
//               <Text style={styles.selectorBtnText}>{selectedYear}</Text>
//               <Ionicons name={yearDropdownVisible ? "chevron-up" : "chevron-down"} size={wp(4)} color="#fff" />
//             </Pressable>
//             <CustomDropdownData
//               title="Choose Year"
//               isVisible={yearDropdownVisible}
//               onClose={() => setYearDropdownVisible(false)}
//               data={yearOptions}
//               selectedItem={{ value: selectedYear }}
//               onSelect={(item) => {
//                 setSelectedYear(item.value);
//                 setYearDropdownVisible(false);
//               }}
//             />
//           </View>
//         </View>

//         {/* Shift + working hours rules */}
//         {employee && (
//           <View style={styles.empCard}>
//             <View style={styles.empTop}>
//               <Ionicons name="briefcase-outline" size={wp(4.6)} color={COLORS.primary} />
//               <View style={{ marginLeft: wp(2.5), flex: 1 }}>
//                 <Text style={styles.empLabel}>Shift</Text>
//                 <Text style={styles.empShift} numberOfLines={2}>
//                   {employee.shift || "--"}
//                 </Text>
//               </View>
//             </View>

//             <View style={styles.policyRow}>
//               <View style={styles.policyCell}>
//                 <Text style={styles.policyValue}>{employee.shift_working_text}</Text>
//                 <Text style={styles.policyLabel}>Shift hours</Text>
//               </View>
//               <View style={styles.policyDivider} />
//               <View style={styles.policyCell}>
//                 <Text style={styles.policyValue}>{employee.full_day_min_text}</Text>
//                 <Text style={styles.policyLabel}>Full day from</Text>
//               </View>
//               <View style={styles.policyDivider} />
//               <View style={styles.policyCell}>
//                 <Text style={styles.policyValue}>{employee.half_day_min_text}</Text>
//                 <Text style={styles.policyLabel}>Half day from</Text>
//               </View>
//             </View>
//             <Text style={styles.policyHint}>
//               Below {employee.half_day_min_text} is counted as Absent.
//             </Text>
//           </View>
//         )}

//         {/* Today card */}
//         {today && (
//           <View style={styles.todayCard}>
//             <View style={styles.todayHeader}>
//               <View style={{ flex: 1 }}>
//                 <Text style={styles.todayLabel}>Today</Text>
//                 <Text style={styles.todayDate}>{today.date}</Text>
//               </View>
//               <View style={[styles.statusPill, { backgroundColor: todayStyle.bg }]}>
//                 <Ionicons name={todayStyle.icon} size={wp(3.4)} color={todayStyle.color} />
//                 <Text style={[styles.statusPillText, { color: todayStyle.color }]}>{today.status}</Text>
//               </View>
//             </View>

//             <View style={styles.liveRow}>
//               <View style={[styles.liveDot, { backgroundColor: today.is_punched_in ? "#2ecc71" : "#bbb" }]} />
//               <Text style={styles.liveText}>{liveLabel}</Text>
//             </View>

//             <View style={styles.todayGrid}>
//               <View style={styles.todayCell}>
//                 <Text style={styles.todayCellLabel}>Login</Text>
//                 <Text style={styles.todayCellValue}>{today.login_time}</Text>
//               </View>
//               <View style={styles.todayCell}>
//                 <Text style={styles.todayCellLabel}>Logout</Text>
//                 <Text style={styles.todayCellValue}>{today.logout_time}</Text>
//               </View>
//               <View style={styles.todayCell}>
//                 <Text style={styles.todayCellLabel}>Worked</Text>
//                 <Text style={[styles.todayCellValue, { color: COLORS.primary }]}>{today.today_working_text}</Text>
//               </View>
//             </View>

//             <View style={styles.todayGrid}>
//               <View style={styles.todayCell}>
//                 <Text style={styles.todayCellLabel}>Break allowed</Text>
//                 <Text style={styles.todayCellValue}>{fmtMin(today.break_allotted_minutes)}</Text>
//               </View>
//               <View style={styles.todayCell}>
//                 <Text style={styles.todayCellLabel}>Break taken</Text>
//                 <Text style={styles.todayCellValue}>{fmtMin(today.break_taken_minutes)}</Text>
//               </View>
//               <View style={styles.todayCell}>
//                 <Text style={styles.todayCellLabel}>Break left</Text>
//                 <Text style={styles.todayCellValue}>{fmtMin(today.break_remaining_minutes)}</Text>
//               </View>
//             </View>

//             {today.late_minutes > 0 || today.permission_minutes > 0 ? (
//               <View style={styles.chipRow}>
//                 {today.late_minutes > 0 ? (
//                   <View style={[styles.tagChip, { backgroundColor: "#f39c1218" }]}>
//                     <Ionicons name="time-outline" size={wp(3.2)} color="#d68910" />
//                     <Text style={[styles.tagChipText, { color: "#d68910" }]}>Late {fmtMin(today.late_minutes)}</Text>
//                   </View>
//                 ) : null}
//                 {today.permission_minutes > 0 ? (
//                   <View style={[styles.tagChip, { backgroundColor: "#6d28d918" }]}>
//                     <Ionicons name="hourglass-outline" size={wp(3.2)} color="#6d28d9" />
//                     <Text style={[styles.tagChipText, { color: "#6d28d9" }]}>
//                       Permission {fmtMin(today.permission_minutes)}
//                     </Text>
//                   </View>
//                 ) : null}
//               </View>
//             ) : null}
//           </View>
//         )}

//         {/* Monthly stats grid */}
//         {monthlyStats && (
//           <>
//             <View style={styles.statsGrid}>
//               <StatChip label="Present" value={monthlyStats.present_days} color="#2ecc71" />
//               <StatChip label="Absent" value={monthlyStats.absent_days} color="#e74c3c" />
//               <StatChip label="Half day" value={monthlyStats.half_days} color="#e67e22" />
//               <StatChip label="Late" value={monthlyStats.late_days} color="#f39c12" />
//               <StatChip label="Leave" value={monthlyStats.leave_days} color="#9b59b6" />
//               <StatChip label="Permission" value={monthlyStats.permission_days} color="#6d28d9" />
//               <StatChip label="Holiday" value={monthlyStats.holiday_days} color="#3498db" />
//               <StatChip label="Week off" value={monthlyStats.weekend_days} color="#7f8c8d" />
//             </View>

//             <View style={styles.totalsCard}>
//               <View style={styles.totalsCell}>
//                 <Text style={styles.totalsValue}>{monthlyStats.total_worked_text}</Text>
//                 <Text style={styles.totalsLabel}>Total worked</Text>
//               </View>
//               <View style={styles.policyDivider} />
//               <View style={styles.totalsCell}>
//                 <Text style={[styles.totalsValue, { color: "#1e8449" }]}>{monthlyStats.total_extra_text}</Text>
//                 <Text style={styles.totalsLabel}>Extra hours</Text>
//               </View>
//               <View style={styles.policyDivider} />
//               <View style={styles.totalsCell}>
//                 <Text style={[styles.totalsValue, { color: "#d68910" }]}>{monthlyStats.total_late_text}</Text>
//                 <Text style={styles.totalsLabel}>Total late</Text>
//               </View>
//             </View>
//           </>
//         )}

//         {/* Download button */}
//         <Pressable
//           disabled={downloadingPdf}
//           style={[styles.downloadBtn, downloadingPdf && { opacity: 0.6 }]}
//           onPress={handleDownloadPdf}
//         >
//           {downloadingPdf ? (
//             <ActivityIndicator size="small" color={COLORS.primary} />
//           ) : (
//             <>
//               <Ionicons name="download-outline" size={wp(4.2)} color={COLORS.primary} />
//               <Text style={styles.downloadBtnText}>Download PDF</Text>
//             </>
//           )}
//         </Pressable>

//         <View style={styles.sectionTitleRow}>
//           <Ionicons name="list-outline" size={wp(4)} color="#333" />
//           <Text style={styles.sectionTitle}>  Daily log</Text>
//         </View>
//       </>
//     );
//   }, [
//     monthDropdownVisible,
//     monthOptions,
//     selectedMonth,
//     selectedMonthLabel,
//     yearDropdownVisible,
//     yearOptions,
//     selectedYear,
//     employee,
//     today,
//     monthlyStats,
//     downloadingPdf,
//     handleDownloadPdf,
   
//   ]);

//   return (
//     <View style={styles.container}>
//       <CommonHeader title="Attendance Log" onBackPress={() => navigation.goBack()} />

//       {loading && !refreshing && days.length === 0 ? (
//         <View style={styles.centered}>
//           <ActivityIndicator size="large" color={COLORS.primary} />
//         </View>
//       ) : error ? (
//         <View style={styles.centered}>
//           <Ionicons name="alert-circle-outline" size={wp(12)} color="#E53935" />
//           <Text style={styles.errorText}>{error}</Text>
//           <Pressable style={styles.retryButton} onPress={loadAttendance}>
//             <Text style={styles.retryText}>Retry</Text>
//           </Pressable>
//         </View>
//       ) : (
//         <FlatList
//           data={days}
//           keyExtractor={keyExtractor}
//           extraData={[requestMap, requestDetailMap, requestStatusListMap]}
//           renderItem={renderDayRow}
//           ListHeaderComponent={listHeader}
//           ListEmptyComponent={
//             <View style={{ alignItems: "center", marginTop: hp(6) }}>
//               <Ionicons name="calendar-outline" size={wp(16)} color="#ccc" />
//               <Text style={styles.emptyText}>No attendance records found.</Text>
//             </View>
//           }
//           refreshControl={
//             <RefreshControl
//               refreshing={refreshing}
//               onRefresh={onRefresh}
//               colors={[COLORS.primary]}
//               tintColor={COLORS.primary}
//             />
//           }
//           contentContainerStyle={{ paddingHorizontal: wp(4), paddingBottom: hp(4), paddingTop: hp(1.5) }}
//           initialNumToRender={10}
//           maxToRenderPerBatch={8}
//           windowSize={10}
//           removeClippedSubviews={Platform.OS === "android"}
//         />
//       )}
//       {/* <Modal
//   visible={!!requestItem}
//   transparent
//   animationType="slide"
//   onRequestClose={() => setRequestItem(null)}
// >
//   <KeyboardAvoidingView
//     style={styles.modalOverlay}
//     behavior={Platform.OS === "ios" ? "padding" : undefined}
//   >
//     <View style={styles.modalCard}>
//       <View style={styles.modalHeader}>
//         <Text style={styles.modalTitle}>Missed Punch Request</Text>
//         <Pressable onPress={() => setRequestItem(null)}>
//           <Ionicons name="close" size={wp(5.5)} color="#555" />
//         </Pressable>
//       </View>

//       <Text style={styles.modalLabel}>Date</Text>
//       <Text style={styles.modalValue}>
//         {requestItem?.date} · {requestItem?.day}
//       </Text>

//       <Text style={styles.modalLabel}>Current status</Text>
//       <Text style={styles.modalValue}>{requestItem?.status || "--"}</Text>

//       <Text style={styles.modalLabel}>Reason</Text>
//       <TextInput
//         style={styles.modalInput}
//         value={requestReason}
//         onChangeText={setRequestReason}
//         placeholder="Forgot to punch / technical issue..."
//         placeholderTextColor="#aaa"
//         multiline
//       />

//       <Pressable
//         disabled={submittingRequest}
//         style={[styles.modalSubmit, submittingRequest && { opacity: 0.6 }]}
//         onPress={handleSubmitRequest}
//       >
//         {submittingRequest ? (
//           <ActivityIndicator size="small" color="#fff" />
//         ) : (
//           <Text style={styles.modalSubmitText}>Submit Request</Text>
//         )}
//       </Pressable>
//     </View>
//   </KeyboardAvoidingView>
// </Modal> */}



// {requestItem ? (
//   <Modal
//     visible
//     transparent
//     animationType="fade"
//     statusBarTranslucent
//     onRequestClose={() => setRequestItem(null)}
//   >
//     <View style={styles.mpOverlay}>
//       <Pressable style={StyleSheet.absoluteFill} onPress={() => setRequestItem(null)} />

//       <View style={styles.mpCard}>
//         <ScrollView
//           showsVerticalScrollIndicator={false}
//           keyboardShouldPersistTaps="handled"
//         >
//           <View style={styles.mpTitleRow}>
//             <Text style={styles.mpTitle}>{requestItem?.date}</Text>
//             <Text style={styles.mpDay}>{requestItem?.day}</Text>
//             <Text style={styles.mpDay}>{requestItem?.worked}</Text>
//             <Pressable onPress={() => setRequestItem(null)} hitSlop={10}>
//               <Ionicons name="close" size={wp(5.5)} color="#555" />
//             </Pressable>
//           </View>

//           {requestItem?.status?.toLowerCase().includes("present") ? (
//             <View style={styles.mpStatusRow}>
//               <Text style={styles.mpStatusLabel}>Current status :</Text>
//               <Text style={styles.mpStatusValue}>{requestItem?.status}</Text>
//             </View>
//           ) : null}

//           <View style={styles.mpBox}>
//             <View style={styles.mpBoxHeader}>
//               <Text style={styles.mpBoxTitle}>Punches</Text>
//               {editMode ? (
//   <Pressable
//     hitSlop={10}
//     onPress={() => {
//       setEditMode(false);
//       setTargetIdx("new");
//       setPickerField(null);
//       setForm({ punchIn: "", punchOut: "", breakIn: "", breakOut: "" });
//       setFormError(null);
//     }}
//     style={styles.mpEditPill}
//   >
//     <Ionicons name="close" size={wp(3.6)} color="#fff" />
//     <Text style={styles.mpEditPillText}>Cancel</Text>
//   </Pressable>
// ) : (
//   <Pressable style={styles.mpEditPill} hitSlop={10} onPress={startAdd}>
//     <Ionicons name="add-circle-outline" size={wp(3.6)} color="#fff" />
//     <Text style={styles.mpEditPillText}>Add punch</Text>
//   </Pressable>
// )}
//             </View>

//             {(requestItem?.punches || []).length === 0 ? (
//               <Text style={styles.mpEmpty}>No punches recorded</Text>
//             ) : (
//               (requestItem?.punches || []).map((p, i) => (
//                 <View
//                   key={`mp-${i}`}
//                   style={[
//                     styles.mpRow,
//                     editMode && targetIdx === i && { borderWidth: 1, borderColor: COLORS.primary },
//                   ]}
//                 >
//                   <Text style={styles.mpRowNo}>{p.no || i + 1}</Text>
//                   <Text style={styles.mpTimes}>
//                     {p.in}
//                     {"   →   "}
//                     <Text style={p.missing && styles.mpMissing}>
//                       {p.missing ? "Missing" : p.out}
//                     </Text>
//                                    </Text>

//                   {(() => {
//                     const st = getPunchReqStatus(requestItem?.date, i);

//                     if (p.edited || st === "approved")
//                       return (
//                         <Text style={[styles.miniTag, { color: "#6d28d9", marginLeft: wp(2) }]}>
//                           Edited
//                         </Text>
//                       );

//                     if (st === "pending")
//                       return (
//                         <Text style={[styles.miniTag, { color: "#d68910", marginLeft: wp(2) }]}>
//                           Pending
//                         </Text>
//                       );

//                     return (
//                       <Pressable hitSlop={10} onPress={() => startEdit(i)} style={styles.mpRowEdit}>
//                         <Ionicons name="create-outline" size={wp(4.5)} color={COLORS.primary} />
//                       </Pressable>
//                     );
//                   })()}
//                 </View>
//               ))
//             )}
//             {/* Show new punch as the last row */}
// {editMode && targetIdx === "new" && (
//   <View style={[styles.mpRow, { borderWidth: 1, borderColor: COLORS.primary }]}>
//     <Text style={styles.mpRowNo}>
//       {(requestItem?.punches || []).length + 1}
//     </Text>

//     <Text style={styles.mpTimes}>
//       {form.punchIn || "Select punch in"}
//       {"   →   "}
//       {form.punchOut || "Select punch out"}
//     </Text>

//     <Ionicons
//       name="add-circle-outline"
//       size={wp(4.5)}
//       color={COLORS.primary}
//     />
//   </View>
// )}
//           </View>

//           {editMode ? (
//             <>
//               <View style={styles.mpFormRow}>
//                 <View style={styles.mpField}>
//                   <Text style={styles.mpLabel}>Punch In</Text>
//                   <Pressable style={[styles.mpInput, errAbout("punch in", "overlaps") && styles.mpInputError]} onPress={() => setPickerField("punchIn")}>
//                     <Text style={{ color: form.punchIn ? "#222" : "#aaa" }}>
//                       {form.punchIn || "09:00 AM"}
//                     </Text>
//                   </Pressable>
//                 </View>
//                 <View style={styles.mpField}>
//                   <Text style={styles.mpLabel}>Punch Out</Text>
//                   {/* <Pressable style={styles.mpInput} onPress={() => setPickerField("punchOut")}> */}
//                   <Pressable style={[styles.mpInput, errAbout("punch out", "overlaps") && styles.mpInputError]} onPress={() => setPickerField("punchOut")}>
//                     <Text style={{ color: form.punchOut ? "#222" : "#aaa" }}>
//                       {form.punchOut || "06:00 PM"}
//                     </Text>
//                   </Pressable>
//                 </View>
//               </View>

//               {/* <View style={styles.mpFormRow}>
//                 <View style={styles.mpField}>
//                   <Text style={styles.mpLabel}>Break In</Text>
//                   <Pressable style={[styles.mpInput, errAbout("break in") && styles.mpInputError]} onPress={() => setPickerField("breakIn")}>

//                     <Text style={{ color: form.breakIn ? "#222" : "#aaa" }}>
//                       {form.breakIn || "01:00 PM"}
//                     </Text>
//                   </Pressable>
//                 </View>
//                 <View style={styles.mpField}>
//                   <Text style={styles.mpLabel}>Break Out</Text>
//                   <Pressable style={[styles.mpInput, errAbout("break out") && styles.mpInputError]} onPress={() => setPickerField("breakOut")}>
//                     <Text style={{ color: form.breakOut ? "#222" : "#aaa" }}>
//                       {form.breakOut || "01:30 PM"}
//                     </Text>
//                   </Pressable>
//                 </View>
//               </View> */}
//               <View style={styles.mpFormRow}>
//   <View style={styles.mpField}>
//     <Text style={styles.mpLabel}>Break In</Text>
//     <Pressable
//       style={[styles.mpInput, styles.mpInputRow, errAbout("break in") && styles.mpInputError]}
//       onPress={() => setPickerField("breakIn")}
//     >
//       <Text style={{ color: form.breakIn ? "#222" : "#aaa" }}>
//         {form.breakIn || "01:00 PM"}
//       </Text>
//       {form.breakIn ? (
//         <Pressable hitSlop={10} onPress={() => clearField("breakIn")}>
//           <Ionicons name="close-circle" size={wp(4.5)} color="#999" />
//         </Pressable>
//       ) : null}
//     </Pressable>
//   </View>

//   <View style={styles.mpField}>
//     <Text style={styles.mpLabel}>Break Out</Text>
//     <Pressable
//       style={[styles.mpInput, styles.mpInputRow, errAbout("break out") && styles.mpInputError]}
//       onPress={() => setPickerField("breakOut")}
//     >
//       <Text style={{ color: form.breakOut ? "#222" : "#aaa" }}>
//         {form.breakOut || "01:30 PM"}
//       </Text>
//       {form.breakOut ? (
//         <Pressable hitSlop={10} onPress={() => clearField("breakOut")}>
//           <Ionicons name="close-circle" size={wp(4.5)} color="#999" />
//         </Pressable>
//       ) : null}
//     </Pressable>
//   </View>
// </View>

//               {pickerField ? (
//                 <DateTimePicker
//                   value={parseTime(form[pickerField])}
//                   mode="time"
//                   is24Hour={false}
//                   display={Platform.OS === "ios" ? "spinner" : "default"}
//                   onChange={onTimeChange}
//                 />
//               ) : null}
// <Text style={styles.mpLabel}>Reason</Text>
// <TextInput
//   style={[styles.mpReason, errAbout("reason") && styles.mpInputError]}
//   value={requestReason}
//   onChangeText={(t) => {
//     setRequestReason(t);
//     setFormError(null);
//   }}
//   placeholder="Forgot to punch / technical issue..."
//   placeholderTextColor="#aaa"
//   multiline
// />

//               <Text style={styles.mpLabel}>Proof</Text>
//               {proof ? (
//                 <View style={styles.mpProofWrap}>
//                   <Image source={{ uri: proof.uri }} style={styles.mpProofImg} />
//                   <Pressable style={styles.mpProofRemove} onPress={() => setProof(null)}>
//                     <Ionicons name="close" size={wp(3.8)} color="#fff" />
//                   </Pressable>
//                 </View>
//               ) : (
//                 <Pressable style={[styles.mpProofBtn, errAbout("proof") && { borderColor: "#d32f2f" }]} onPress={pickProof}>
//                   <Ionicons name="image-outline" size={wp(5)} color={COLORS.primary} />
//                   <Text style={styles.mpProofBtnText}>Upload proof image</Text>
//                 </Pressable>
//               )}
// {formError ? (
//   <View style={styles.mpErrorBox}>
//     <Ionicons name="alert-circle" size={wp(4)} color="#d32f2f" />
//     <Text style={styles.mpErrorText}>{formError}</Text>
//   </View>
// ) : null}

// <Pressable
//   disabled={submittingRequest}
//   style={[styles.mpSubmit, submittingRequest && { opacity: 0.6 }]}
//   onPress={handleSubmitRequest}
// >
              
//                 {submittingRequest ? (
//                   <ActivityIndicator size="small" color="#fff" />
//                 ) : (
//                   <Text style={styles.mpSubmitText}>Submit Request</Text>
//                 )}
//               </Pressable>
//             </>
//           ) : null}
//         </ScrollView>
//       </View>
//     </View>
//   </Modal>
// ) : null}

// {viewRequest ? (
//   <Modal
//     visible
//     transparent
//     animationType="fade"
//     statusBarTranslucent
//     onRequestClose={() => setViewRequest(null)}
//   >
//     <View style={styles.mpOverlay}>
//       <Pressable style={StyleSheet.absoluteFill} onPress={() => setViewRequest(null)} />

//       <View style={styles.mpCard}>
//         <ScrollView showsVerticalScrollIndicator={false}>
//           <View style={styles.mpTitleRow}>
//             <Text style={styles.mpTitle}>{viewRequest._date}</Text>
//             <Text style={styles.mpDay}>{viewRequest._day}</Text>
//             <Pressable onPress={() => setViewRequest(null)} hitSlop={10}>
//               <Ionicons name="close" size={wp(5.5)} color="#555" />
//             </Pressable>
//           </View>



//           {viewRequest._status === "approved" ? (
//             <View style={styles.approvedPill}>
//               <Ionicons name="checkmark-circle-outline" size={wp(3.5)} color="#1e8449" />
//               <Text style={styles.approvedPillText}>Approved</Text>
//             </View>
//           ) : viewRequest._status === "rejected" ? (
//             <View style={styles.rejectedPill}>
//               <Ionicons name="close-circle-outline" size={wp(3.5)} color="#c0392b" />
//               <Text style={styles.rejectedPillText}>Rejected</Text>
//             </View>
//           ) : (
//             <View style={styles.pendingPill}>
//               <Ionicons name="time-outline" size={wp(3.5)} color="#d68910" />
//               <Text style={styles.pendingPillText}>Pending approval</Text>
//             </View>
//           )}

//           <Text style={styles.mpLabel}>Request type</Text>
//           <Text style={styles.vrValue}>
//            {viewRequest.requestType?.toUpperCase() || "--"}
//           </Text>

//           <View style={styles.mpFormRow}>
//             <View style={styles.mpField}>
//               <Text style={styles.mpLabel}>Punch In</Text>
//               <Text style={styles.vrValue}>
//                  {viewRequest.requested?.punchIn || "--"}
//               </Text>
//             </View>
//             <View style={styles.mpField}>
//               <Text style={styles.mpLabel}>Punch Out</Text>
//               <Text style={styles.vrValue}>
//                 {viewRequest.requested?.punchOut || "--"}
//               </Text>
//             </View>
//           </View>

//           <View style={styles.mpFormRow}>
//             <View style={styles.mpField}>
//               <Text style={styles.mpLabel}>Break In</Text>
//               <Text style={styles.vrValue}>
//                 {viewRequest.requested?.breakIn || "--"}
//               </Text>
//             </View>
//             <View style={styles.mpField}>
//               <Text style={styles.mpLabel}>Break Out</Text>
//               <Text style={styles.vrValue}>
//                 {viewRequest.requested?.breakOut || "--"}
//               </Text>
//             </View>
//           </View>

//           <Text style={styles.mpLabel}>Reason</Text>
//           <Text style={styles.vrValue}>{viewRequest.reason || "--"}</Text>

//           {viewRequest.proofImage ? (
//   <Image
//     source={{ uri: viewRequest.proofImage }}
//     style={styles.vrProof}
//     resizeMode="contain"
//     onError={(e) =>
//       console.log("Proof image error:", e.nativeEvent)
//     }
//   />
// ) : (
//   <Text style={styles.vrValue}>No proof uploaded</Text>
// )}

//           {viewRequest._status === "rejected" ? (
//             <>
//               {viewRequest.rejectReason || viewRequest.reject_reason || viewRequest.remarks ? (
//                 <>
//                   <Text style={styles.mpLabel}>Manager remarks</Text>
//                   <Text style={styles.vrValue}>
//                     {viewRequest.rejectReason || viewRequest.reject_reason || viewRequest.remarks}
//                   </Text>
//                 </>
//               ) : null}

//               <Pressable
//                 style={styles.mpSubmit}
//                 onPress={() => {
//                   const it = viewRequest._item;
//                   setViewRequest(null);
//                   setRequestReason("");
//                   setProof(null);
//                   setEditMode(false);
//                   setPickerField(null);
//                   setRequestItem(it);
//                 }}
//               >
//                 <Text style={styles.mpSubmitText}>Request Again</Text>
//               </Pressable>
//             </>
//           ) : null}
//         </ScrollView>
//       </View>
//     </View>
//   </Modal>
// ) : null}
//     </View>
    
//   );
// }

// // small presentational helper for the stats grid
// const StatChip = ({ label, value, color }) => (
//   <View style={styles.statChip}>
//     <Text style={[styles.statChipValue, { color }]}>{value ?? 0}</Text>
//     <Text style={styles.statChipLabel}>{label}</Text>
//   </View>
// );

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#F7F8FA" },
//   centered: { flex: 1, justifyContent: "center", alignItems: "center", paddingTop: hp(10) },
//   errorText: { color: "#E53935", fontSize: wp(3.6), marginTop: hp(1), marginBottom: hp(1.5) },
//   retryButton: {
//     paddingVertical: hp(1),
//     paddingHorizontal: wp(6),
//     backgroundColor: COLORS.primary,
//     borderRadius: wp(20),
//   },
//   retryText: { color: "#fff", fontWeight: "700" },
//   emptyText: { textAlign: "center", color: "#999", marginTop: hp(1.5), fontFamily: "Poppins_500Medium" },

//   // ---- selector row ----
//   selectorRow: { flexDirection: "row", marginTop: hp(1) },
//   selectorBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     backgroundColor: COLORS.primary,
//     paddingVertical: hp(1.2),
//     paddingHorizontal: wp(3.5),
//     borderRadius: wp(4),
//   },
//   selectorBtnText: {
//     color: "#fff",
//     fontSize: wp(3.6),
//     fontFamily: "Poppins_600SemiBold",
//     marginHorizontal: wp(2),
//     flex: 1,
//     textAlign: "center",
//   },

//   // ---- shift / policy card ----
//   empCard: {
//     backgroundColor: "#fff",
//     borderRadius: wp(4),
//     padding: wp(4),
//     marginTop: hp(2),
//     elevation: 2,
//     shadowColor: "#000",
//     shadowOpacity: 0.05,
//     shadowRadius: 6,
//     shadowOffset: { width: 0, height: 2 },
//   },
//   empTop: { flexDirection: "row", alignItems: "center" },
//   empLabel: { fontSize: wp(2.6), color: "#999", fontFamily: "Poppins_400Regular" },
//   empShift: { fontSize: wp(3.6), color: "#222", fontFamily: "Poppins_600SemiBold" },
//   policyRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginTop: hp(1.5),
//     paddingTop: hp(1.3),
//     borderTopWidth: 1,
//     borderTopColor: "#F2F2F2",
//   },
//   policyCell: { flex: 1, alignItems: "center" },
//   policyValue: { fontSize: wp(3.6), color: COLORS.primary, fontFamily: "Poppins_700Bold" },
//   policyLabel: { fontSize: wp(2.5), color: "#888", fontFamily: "Poppins_400Regular", marginTop: 2 },
//   policyDivider: { width: 1, height: wp(8), backgroundColor: "#EEE" },
//   policyHint: {
//     fontSize: wp(2.4),
//     color: "#999",
//     fontFamily: "Poppins_400Regular",
//     textAlign: "center",
//     marginTop: hp(1),
//   },

//   // ---- today card ----
//   todayCard: {
//     backgroundColor: "#fff",
//     borderRadius: wp(4),
//     padding: wp(4),
//     marginTop: hp(1.8),
//     elevation: 2,
//     shadowColor: "#000",
//     shadowOpacity: 0.05,
//     shadowRadius: 6,
//     shadowOffset: { width: 0, height: 2 },
//   },
//   todayHeader: { flexDirection: "row", alignItems: "center" },
//   todayLabel: { fontSize: wp(2.6), color: "#999", fontFamily: "Poppins_400Regular" },
//   todayDate: { fontSize: wp(3.6), color: "#222", fontFamily: "Poppins_600SemiBold" },
//   liveRow: { flexDirection: "row", alignItems: "center", marginTop: hp(0.8) },
//   liveDot: { width: wp(2), height: wp(2), borderRadius: wp(1) },
//   liveText: { marginLeft: wp(1.8), fontSize: wp(3), color: "#555", fontFamily: "Poppins_500Medium" },
//   todayGrid: {
//     flexDirection: "row",
//     marginTop: hp(1.4),
//     paddingTop: hp(1.2),
//     borderTopWidth: 1,
//     borderTopColor: "#F2F2F2",
//   },
//   todayCell: { flex: 1, alignItems: "center" },
//   todayCellLabel: { fontSize: wp(2.5), color: "#999", fontFamily: "Poppins_400Regular" },
//   todayCellValue: { fontSize: wp(3.3), color: "#222", fontFamily: "Poppins_600SemiBold", marginTop: 2 },

//   // ---- monthly stats ----
//   statsGrid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     justifyContent: "space-between",
//     marginTop: hp(2),
//   },
//   statChip: {
//     width: "23.5%",
//     backgroundColor: "#fff",
//     borderRadius: wp(3),
//     paddingVertical: hp(1.4),
//     alignItems: "center",
//     marginBottom: hp(1.2),
//     elevation: 1,
//     shadowColor: "#000",
//     shadowOpacity: 0.04,
//     shadowRadius: 4,
//     shadowOffset: { width: 0, height: 1 },
//   },
//   statChipValue: { fontSize: wp(4.4), fontFamily: "Poppins_700Bold", marginTop: 2 },
//   statChipLabel: { fontSize: wp(2.4), color: "#777", fontFamily: "Poppins_400Regular", marginTop: 2, textAlign: "center" },

//   totalsCard: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     borderRadius: wp(4),
//     paddingVertical: hp(1.6),
//     marginBottom: hp(1.5),
//     elevation: 1,
//     shadowColor: "#000",
//     shadowOpacity: 0.04,
//     shadowRadius: 4,
//     shadowOffset: { width: 0, height: 1 },
//   },
//   totalsCell: { flex: 1, alignItems: "center" },
//   totalsValue: { fontSize: wp(3.8), color: "#222", fontFamily: "Poppins_700Bold" },
//   totalsLabel: { fontSize: wp(2.5), color: "#888", fontFamily: "Poppins_400Regular", marginTop: 2 },

//   // ---- download button ----
//   downloadBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     backgroundColor: "#fff",
//     borderWidth: wp(0.4),
//     borderColor: COLORS.primary,
//     borderRadius: wp(3),
//     paddingVertical: hp(1.4),
//     marginTop: hp(0.5),
//     marginBottom: hp(2),
//   },
//   downloadBtnText: {
//     color: COLORS.primary,
//     fontFamily: "Poppins_600SemiBold",
//     fontSize: wp(3.4),
//     marginLeft: wp(2),
//   },

//   sectionTitleRow: { flexDirection: "row", alignItems: "center", marginBottom: hp(1) },
//   sectionTitle: { fontSize: wp(3.6), fontFamily: "Poppins_600SemiBold", color: "#333" },

//   // ---- day card ----
//   dayRow: {
//     flexDirection: "row",
//     backgroundColor: "#fff",
//     borderRadius: wp(3),
//     marginBottom: hp(1.2),
//     overflow: "hidden",
//     elevation: 1,
//     shadowColor: "#000",
//     shadowOpacity: 0.03,
//     shadowRadius: 3,
//     shadowOffset: { width: 0, height: 1 },
//   },
//   dayAccent: { width: wp(1.2) },
//   dayContent: { flex: 1, padding: wp(3.5) },
//   dayTopRow: { flexDirection: "row", alignItems: "center" },
//   dayDateBadge: {
//     width: wp(13),
//     height: wp(13),
//     borderRadius: wp(2.5),
//     backgroundColor: "#F7F8FA",
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   dayNumber: { fontSize: wp(4.2), fontFamily: "Poppins_700Bold", color: "#222" },
//   dayMonth: { fontSize: wp(2.4), fontFamily: "Poppins_500Medium", color: "#999", marginTop: -2 },
//   dayName: { fontSize: wp(3.2), fontFamily: "Poppins_600SemiBold", color: "#444", marginBottom: hp(0.5) },

//   statusPill: {
//     flexDirection: "row",
//     alignItems: "center",
//     alignSelf: "flex-start",
//     paddingHorizontal: wp(2.4),
//     paddingVertical: hp(0.5),
//     borderRadius: wp(4),
//   },
//   statusPillText: { fontSize: wp(2.7), fontFamily: "Poppins_600SemiBold", marginLeft: wp(1) },

//   workedBox: { alignItems: "flex-end", marginLeft: wp(2) },
//   workedLabel: { fontSize: wp(2.4), color: "#999", fontFamily: "Poppins_400Regular" },
//   workedValue: { fontSize: wp(4), color: "#222", fontFamily: "Poppins_700Bold" },

//   chipRow: { flexDirection: "row", flexWrap: "wrap", marginTop: hp(1) },
//   tagChip: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: wp(2.2),
//     paddingVertical: hp(0.4),
//     borderRadius: wp(4),
//     marginRight: wp(2),
//     marginTop: hp(0.4),
//   },
//   mpInputRow: {
//   flexDirection: "row",
//   alignItems: "center",
//   justifyContent: "space-between",
// },
//   tagChipText: { fontSize: wp(2.6), fontFamily: "Poppins_600SemiBold", marginLeft: wp(1) },

//   detailBox: {
//     backgroundColor: "#F7F8FA",
//     borderRadius: wp(2.5),
//     padding: wp(2.8),
//     marginTop: hp(1.2),
//   },
//   detailTitle: {
//     fontSize: wp(2.5),
//     color: "#888",
//     fontFamily: "Poppins_600SemiBold",
//     marginBottom: hp(0.6),
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   punchRow: { flexDirection: "row", alignItems: "center", paddingVertical: hp(0.6) },
//   punchIndex: {
//     width: wp(5),
//     height: wp(5),
//     borderRadius: wp(2.5),
//     backgroundColor: "#E8EAF0",
//     alignItems: "center",
//     justifyContent: "center",
//     marginRight: wp(2),
//   },
//   punchIndexText: { fontSize: wp(2.4), color: "#555", fontFamily: "Poppins_600SemiBold" },
//   punchTimes: { flex: 1, flexDirection: "row", alignItems: "center", flexWrap: "wrap" },
//   punchTime: { fontSize: wp(3), color: "#222", fontFamily: "Poppins_600SemiBold", marginLeft: wp(1) },
//   punchMissing: { color: "#e74c3c" },
//   punchHours: { fontSize: wp(3), color: "#555", fontFamily: "Poppins_500Medium" },
//   miniTag: { fontSize: wp(2.2), fontFamily: "Poppins_600SemiBold" },

//   breakRow: { flexDirection: "row", alignItems: "center", paddingVertical: hp(0.5) },
//   breakTime: { flex: 1, fontSize: wp(3), color: "#444", fontFamily: "Poppins_500Medium", marginLeft: wp(2) },
//   breakDur: { fontSize: wp(3), color: "#b9770e", fontFamily: "Poppins_600SemiBold" },
//   punchHeaderRow: {
//   flexDirection: "row",
//   alignItems: "center",
//   justifyContent: "space-between",
//   marginBottom: hp(0.8),
// },

// regularizeBtn: {
//   flexDirection: "row",
//   alignItems: "center",
//   justifyContent: "center",
//   backgroundColor: COLORS.primary,
//   paddingVertical: hp(0.7),
//   paddingHorizontal: wp(2.5),
//   borderRadius: wp(2),
// },

// regularizeBtnText: {
//   color: "#fff",
//   fontSize: wp(2.5),
//   fontFamily: "Poppins_600SemiBold",
//   marginLeft: wp(1),
// },

//   summaryRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginTop: hp(1.2),
//     paddingTop: hp(1),
//     borderTopWidth: 1,
//     borderTopColor: "#F2F2F2",
//   },
//   mpEditBtn: {
//   flexDirection: "row",
//   alignItems: "center",
//   justifyContent: "center",
//   backgroundColor: COLORS.primary,
//   paddingVertical: hp(0.6),
//   paddingHorizontal: wp(3),
//   borderRadius: wp(5),
// },
// mpEditBtnText: {
//   color: "#fff",
//   fontSize: wp(2.8),
//   fontFamily: "Poppins_600SemiBold",
//   marginLeft: wp(1),
// },
//   summaryCell: { flex: 1, alignItems: "center" },
//   summaryLabel: { fontSize: wp(2.4), color: "#999", fontFamily: "Poppins_400Regular" },
//   summaryValue: { fontSize: wp(3.2), color: "#222", fontFamily: "Poppins_600SemiBold", marginTop: 1 },
//   summaryDivider: { width: 1, height: wp(6), backgroundColor: "#F0F0F0" },

//   noteText: { fontSize: wp(2.4), color: "#a0a0a0", fontFamily: "Poppins_400Regular", marginTop: hp(0.8), fontStyle: "italic" },
//   noPunchText: { fontSize: wp(2.9), color: "#bbb", fontFamily: "Poppins_400Regular", marginTop: hp(1) },

//   regularizeFooterBtn: {
//   flexDirection: "row",
//   alignItems: "center",
//   justifyContent: "center",
//   alignSelf: "flex-end",
//   backgroundColor: COLORS.primary,
//   paddingVertical: hp(0.8),
//   paddingHorizontal: wp(3),
//   borderRadius: wp(2),
//   marginTop: hp(1.2),
// },
// mpRowEdit: { padding: wp(1.5), marginLeft: wp(2) },
// modalOverlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.45)" },
// modalCard: {
//   backgroundColor: "#fff",
//   borderTopLeftRadius: wp(5),
//   borderTopRightRadius: wp(5),
//   padding: wp(5),
// },
// modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: hp(1.5) },
// modalTitle: { fontSize: wp(4.2), fontFamily: "Poppins_700Bold", color: "#222" },
// modalLabel: { fontSize: wp(2.8), color: "#999", fontFamily: "Poppins_400Regular", marginTop: hp(1) },
// modalValue: { fontSize: wp(3.6), color: "#222", fontFamily: "Poppins_600SemiBold" },
// modalInput: {
//   borderWidth: 1,
//   borderColor: "#E3E3E3",
//   borderRadius: wp(2.5),
//   padding: wp(3),
//   minHeight: hp(10),
//   textAlignVertical: "top",
//   marginTop: hp(0.6),
//   fontFamily: "Poppins_500Medium",
//   color: "#222",
// },
// statusRow: {
//   flexDirection: "row",
//   alignItems: "center",
//   flexWrap: "wrap",
//   marginTop: hp(1),
// },
// statusLabel: {
//   fontSize: wp(3.2),
//   color: "#999",
//   fontFamily: "Poppins_400Regular",
//   marginRight: wp(1.5),
// },
// statusValue: {
//   flexShrink: 1,
//   fontSize: wp(3.4),
//   color: "#222",
//   fontFamily: "Poppins_600SemiBold",
// },
// modalSubmit: {
//   backgroundColor: COLORS.primary,
//   borderRadius: wp(3),
//   paddingVertical: hp(1.5),
//   alignItems: "center",
//   marginTop: hp(2),
// },
// mpOverlay: {
//   flex: 1,
//   justifyContent: "center",
//   alignItems: "center",
//   backgroundColor: "rgba(0,0,0,0.45)",
//   paddingHorizontal: wp(5),
// },
// mpCard: { width: "100%", backgroundColor: "#fff", borderRadius: wp(4), padding: wp(5) },
// mpTitleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
// mpTitle: { fontSize: wp(4.2), fontFamily: "Poppins_700Bold", color: "#222" },
// mpDay: { fontSize: wp(3.6), fontFamily: "Poppins_600SemiBold", color: "#444" },

// mpStatusRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", marginTop: hp(1) },
// mpStatusLabel: { fontSize: wp(3.2), color: "#999", fontFamily: "Poppins_400Regular", marginRight: wp(1.5) },
// mpStatusValue: { flexShrink: 1, fontSize: wp(3.4), color: "#222", fontFamily: "Poppins_600SemiBold" },

// mpBox: {
//   borderWidth: 1,
//   borderColor: "#ECECEC",
//   borderRadius: wp(3),
//   backgroundColor: "#FAFAFB",
//   padding: wp(3),
//   marginTop: hp(1.5),
// },
// mpBoxHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: hp(0.8) },
// mpBoxTitle: { fontSize: wp(3.2), fontFamily: "Poppins_600SemiBold", color: "#555" },
// mpEditBtn: {
//   width: wp(6.5),
//   height: wp(6.5),
//   borderRadius: wp(3.25),
//   backgroundColor: COLORS.primary,
//   alignItems: "center",
//   justifyContent: "center",
// },
// mpRow: {
//   flexDirection: "row",
//   alignItems: "center",
//   backgroundColor: "#fff",
//   borderRadius: wp(2),
//   paddingVertical: hp(0.9),
//   paddingHorizontal: wp(2.5),
//   marginTop: hp(0.6),
// },
// mpRowNo: { width: wp(5), fontSize: wp(3), color: "#999", fontFamily: "Poppins_600SemiBold" },
// mpTimes: { flex: 1, fontSize: wp(3.2), color: "#222", fontFamily: "Poppins_600SemiBold" },
// mpMissing: { color: "#e74c3c" },
// mpEditWrap: { flex: 1, flexDirection: "row", alignItems: "center" },
// mpInput: {
//   flex: 1,
//   borderWidth: 1,
//   borderColor: "#E3E3E3",
//   borderRadius: wp(2),
//   paddingVertical: hp(0.5),
//   paddingHorizontal: wp(2),
//   fontSize: wp(3),
//   color: "#222",
//   fontFamily: "Poppins_500Medium",
// },
// mpTo: { marginHorizontal: wp(1.5), fontSize: wp(2.8), color: "#999" },
// mpEmpty: { fontSize: wp(3), color: "#aaa", fontFamily: "Poppins_400Regular" },

// mpLabel: { fontSize: wp(2.8), color: "#999", fontFamily: "Poppins_400Regular", marginTop: hp(1.5) },
// mpReason: {
//   borderWidth: 1,
//   borderColor: "#E3E3E3",
//   borderRadius: wp(2.5),
//   padding: wp(3),
//   minHeight: hp(9),
//   textAlignVertical: "top",
//   marginTop: hp(0.6),
//   fontFamily: "Poppins_500Medium",
//   color: "#222",
// },
// mpSubmit: {
//   backgroundColor: COLORS.primary,
//   borderRadius: wp(3),
//   paddingVertical: hp(1.5),
//   alignItems: "center",
//   marginTop: hp(2),
// },
// mpEditPill: {
//   flexDirection: "row",
//   alignItems: "center",
//   justifyContent: "center",
//   alignSelf: "center",
//   backgroundColor: COLORS.primary,
//   paddingVertical: hp(0.7),
//   paddingHorizontal: wp(3.5),
//   borderRadius: wp(5),
// },
// mpEditPillText: {
//   color: "#fff",
//   fontSize: wp(3),
//   fontFamily: "Poppins_600SemiBold",
//   marginLeft: wp(1.2),
// },
// mpSubmitText: { color: "#fff", fontFamily: "Poppins_600SemiBold", fontSize: wp(3.6) },
// modalSubmitText: { color: "#fff", fontFamily: "Poppins_600SemiBold", fontSize: wp(3.6) },
// mpCard: {
//   width: "100%",
//   maxHeight: hp(88),
//   backgroundColor: "#fff",
//   borderRadius: wp(4),
//   padding: wp(5),
// },
// mpFormRow: { flexDirection: "row", marginTop: hp(1.2) },
// mpField: { flex: 1, marginRight: wp(2) },
// mpLabel: {
//   fontSize: wp(2.8),
//   color: "#999",
//   fontFamily: "Poppins_400Regular",
//   marginTop: hp(1.2),
//   marginBottom: hp(0.4),
// },
// mpInput: {
//   borderWidth: 1,
//   borderColor: "#E3E3E3",
//   borderRadius: wp(2.5),
//   paddingVertical: hp(1),
//   paddingHorizontal: wp(3),
//   fontSize: wp(3.2),
//   color: "#222",
//   fontFamily: "Poppins_500Medium",
// },
// mpProofBtn: {
//   flexDirection: "row",
//   alignItems: "center",
//   justifyContent: "center",
//   borderWidth: 1,
//   borderStyle: "dashed",
//   borderColor: COLORS.primary,
//   borderRadius: wp(2.5),
//   paddingVertical: hp(1.6),
// },
// mpProofBtnText: {
//   marginLeft: wp(2),
//   color: COLORS.primary,
//   fontSize: wp(3.2),
//   fontFamily: "Poppins_600SemiBold",
// },
// mpProofWrap: { width: wp(28), height: wp(28) },
// mpProofImg: { width: "100%", height: "100%", borderRadius: wp(2.5) },
// mpProofRemove: {
//   position: "absolute",
//   top: -wp(2),
//   right: -wp(2),
//   width: wp(6),
//   height: wp(6),
//   borderRadius: wp(3),
//   backgroundColor: "#e74c3c",
//   alignItems: "center",
//   justifyContent: "center",
// },
// pendingPill: {
//   flexDirection: "row",
//   alignItems: "center",
//   alignSelf: "flex-end",
//   backgroundColor: "#f39c1218",
//   paddingVertical: hp(0.8),
//   paddingHorizontal: wp(3),
//   borderRadius: wp(2),
//   marginTop: hp(1.2),
// },
// pendingPillText: {
//   color: "#d68910",
//   fontSize: wp(2.8),
//   fontFamily: "Poppins_600SemiBold",
//   marginLeft: wp(1),
// },
// approvedPill: {
//   flexDirection: "row",
//   alignItems: "center",
//   alignSelf: "flex-end",
//   backgroundColor: "#2ecc7118",
//   paddingVertical: hp(0.8),
//   paddingHorizontal: wp(3),
//   borderRadius: wp(2),
//   marginTop: hp(1.2),
// },
// approvedPillText: {
//   color: "#1e8449",
//   fontSize: wp(2.8),
//   fontFamily: "Poppins_600SemiBold",
//   marginLeft: wp(1),
// },

// rejectedPill: {
//   flexDirection: "row",
//   alignItems: "center",
//   alignSelf: "flex-end",
//   backgroundColor: "#e74c3c18",
//   paddingVertical: hp(0.8),
//   paddingHorizontal: wp(3),
//   borderRadius: wp(2),
//   marginTop: hp(1.2),
// },
// rejectedPillText: {
//   color: "#c0392b",
//   fontSize: wp(2.8),
//   fontFamily: "Poppins_600SemiBold",
//   marginLeft: wp(1),
// },
// vrValue: {
//   fontSize: wp(3.4),
//   color: "#222",
//   fontFamily: "Poppins_600SemiBold",
//   marginTop: hp(0.3),
// },
// vrProof: {
//   width: "100%",
//   height: hp(22),
//   borderRadius: wp(2.5),
//   marginTop: hp(0.6),
//   resizeMode: "contain",
//   backgroundColor: "#F7F8FA",
// },
// mpInputError: {
//   borderColor: "#d32f2f",
//   backgroundColor: "#d32f2f0A",
// },
// mpErrorBox: {
//   flexDirection: "row",
//   alignItems: "center",
//   backgroundColor: "#d32f2f12",
//   borderWidth: 1,
//   borderColor: "#d32f2f55",
//   borderRadius: wp(2.5),
//   paddingVertical: hp(1),
//   paddingHorizontal: wp(3),
//   marginTop: hp(1.8),
// },
// mpErrorText: {
//   flex: 1,
//   marginLeft: wp(2),
//   color: "#d32f2f",
//   fontSize: wp(3),
//   fontFamily: "Poppins_500Medium",
// },
// pillRow: {
//   flexDirection: "row",
//   flexWrap: "wrap",
//   justifyContent: "flex-end",
// },
// smallPill: {
//   paddingVertical: hp(0.5),
//   paddingHorizontal: wp(2.4),
//   marginLeft: wp(2),
// },
// smallPillText: {
//   fontSize: wp(2.4),
// },
// });


import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from '@react-native-community/datetimepicker';
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import dayjs from "dayjs";
import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import * as Sharing from "expo-sharing";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator, Alert, FlatList, Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal, Platform,
  Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput,
  ToastAndroid,
  View
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useSelector } from "react-redux";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import { BASE_URL, fetchData } from "./api/Api";
import CommonHeader from "./CommonHeader";
import CustomDropdownData from "./CustomDropDownwihtUI";


// ---- status -> visual treatment, matches the exact strings the API sends ----
const STATUS_STYLES = {
  present: { color: "#2ecc71", bg: "#2ecc7118", icon: "checkmark-circle" },
  late: { color: "#f39c12", bg: "#f39c1218", icon: "time" },
  absent: { color: "#e74c3c", bg: "#e74c3c18", icon: "close-circle" },
  weekend: { color: "#7f8c8d", bg: "#7f8c8d15", icon: "cafe" },
  "week off": { color: "#7f8c8d", bg: "#7f8c8d15", icon: "cafe" },
  leave: { color: "#9b59b6", bg: "#9b59b618", icon: "airplane" },
  "on duty": { color: "#0e7490", bg: "#0e749018", icon: "briefcase" },
  permission: { color: "#6d28d9", bg: "#6d28d918", icon: "hourglass" },
  holiday: { color: "#3498db", bg: "#3498db18", icon: "sunny" },
  "half day": { color: "#e67e22", bg: "#e67e2218", icon: "contrast" },
  "present (missed punchout)": { color: "#e67e22", bg: "#e67e2218", icon: "alert-circle" },
};

const getStatusStyle = (status) => {
  const key = (status || "").toLowerCase().trim();
  return STATUS_STYLES[key] || { color: "#95a5a6", bg: "#95a5a615", icon: "help-circle-outline" };
};
const parseTime = (str) => {
  const d = new Date();
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec((str || "").trim());
  if (m) {
    let h = parseInt(m[1], 10) % 12;
    if (m[3].toUpperCase() === "PM") h += 12;
    d.setHours(h, parseInt(m[2], 10), 0, 0);
  } else {
    d.setHours(9, 0, 0, 0);
  }
  return d;
};

const formatTime = (d) => {
  let h = d.getHours();
  const min = String(d.getMinutes()).padStart(2, "0");
  const ap = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${String(h).padStart(2, "0")}:${min} ${ap}`;
};
// "01:30 PM" -> minutes since midnight (null if empty)
const toMinutes = (str) => {
  const t = to24h(str);
  if (!t) return null;
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
// "01:30 PM" -> "13:30"
const to24h = (str) => {
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec((str || "").trim());
  if (!m) return "";
  let h = parseInt(m[1], 10) % 12;
  if (m[3].toUpperCase() === "PM") h += 12;
  return `${String(h).padStart(2, "0")}:${m[2]}`;
};
// minutes -> "45m" / "1h 05m" / "2h"
const fmtMin = (mins) => {
  const m = Math.max(0, Math.round(mins || 0));
  if (!m) return "0m";
  const h = Math.floor(m / 60);
  const mm = m % 60;
  if (!h) return `${mm}m`;
  return mm ? `${h}h ${String(mm).padStart(2, "0")}m` : `${h}h`;
};


const notify = (message) => {
  if (Platform.OS === "android") {
    ToastAndroid.show(String(message), ToastAndroid.LONG);
  } else {
    Alert.alert(String(message)); // iOS fallback only
  }
};
// ---------- Working-hours chart helpers (UI only) ----------
const CHART_H = hp(20);
const TICKS = [10, 8, 6, 4, 2, 0];
const BAR_W = wp(5.6);
const LABEL_W = hp(14);
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const BAR_KINDS = {
  off: { bg: "#F3EEF1", text: "#9A8F96" },
  absent: { bg: "#FDE7E9", text: "#D32F2F" },
  leave: { bg: "#F1E7F7", text: "#8E44AD" },
};

// "8h 30m" | "08:30" | "08:30:00" | "45m" | "8.5" -> minutes
const parseDuration = (str) => {
  const s = String(str ?? "").trim();
  if (!s || s === "--") return 0;
  const hm = /^(\d{1,3}):(\d{2})(?::\d{2})?$/.exec(s);
  if (hm) return parseInt(hm[1], 10) * 60 + parseInt(hm[2], 10);
  const h = /(\d+(?:\.\d+)?)\s*h/i.exec(s);
  const m = /(\d+)\s*m/i.exec(s);
  if (h || m) {
    return Math.round((h ? parseFloat(h[1]) : 0) * 60 + (m ? parseInt(m[1], 10) : 0));
  }
  const n = parseFloat(s);
  return Number.isNaN(n) ? 0 : Math.round(n * 60);
};

// minutes -> "38:24"
const fmtHM = (mins) => {
  const m = Math.max(0, Math.round(mins || 0));
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

const getBar = (item) => {
  if (!item || item.is_future) return null;
  const status = (item.status || "").toLowerCase().trim();
  if (status === "holiday") return { kind: "off", label: "Holiday" };
  if (status === "weekend" || status === "week off") return { kind: "off", label: "Week off" };
  if (status === "leave") return { kind: "leave", label: "Leave" };
  if (status === "absent") return { kind: "absent", label: "Absent" };
  const minutes = parseDuration(item.worked);
  if (minutes > 0) return { kind: "bar", minutes };
  return null;
};

const WorkingHoursChart = ({
  slots,
  rangeLabel,
  totalText,
  overtimeText,
  canPrev,
  canNext,
  onPrev,
  onNext,
}) => (
  <View style={styles.whCard}>
    <View style={styles.whHeader}>
      <Text style={styles.whTitle}>Working Hours</Text>
      <View style={styles.rangePill}>
        <Pressable disabled={!canPrev} onPress={onPrev} hitSlop={8}>
          <Ionicons name="chevron-back" size={wp(3.6)} color={canPrev ? COLORS.primary : "#ccc"} />
        </Pressable>
        <Text style={styles.rangeText}>{rangeLabel}</Text>
        <Pressable disabled={!canNext} onPress={onNext} hitSlop={8}>
          <Ionicons name="chevron-forward" size={wp(3.6)} color={canNext ? COLORS.primary : "#ccc"} />
        </Pressable>
      </View>
    </View>

    <View style={styles.whStatsBox}>
      <View style={styles.whStatRow}>
        <Ionicons name="time-outline" size={wp(4.2)} color={COLORS.primary} />
        <Text style={styles.whStatLabel}>Total Hours :</Text>
        <Text style={styles.whStatValue}>{totalText} hrs</Text>
      </View>
      <View style={styles.whStatRow}>
        <Ionicons name="time-outline" size={wp(4.2)} color="#E8920C" />
        <Text style={styles.whStatLabel}>Overtime :</Text>
        <Text style={styles.whStatValue}>{overtimeText} hrs</Text>
      </View>
    </View>

    <View style={styles.whPlotWrap}>
      {/* y axis */}
      <View style={{ width: wp(8), height: CHART_H }}>
        {TICKS.map((tk, i) => (
          <Text key={tk} style={[styles.whTick, { top: (i * CHART_H) / 5 - hp(0.9) }]}>
            {tk}h
          </Text>
        ))}
      </View>

      {/* plot */}
      <View style={{ flex: 1, height: CHART_H }}>
        {TICKS.map((tk, i) => (
          <View key={tk} style={[styles.whGrid, { top: (i * CHART_H) / 5 }]} />
        ))}

        <View style={styles.whBarsRow}>
          {DAY_NAMES.map((name, i) => {
            const bar = getBar(slots[i]?.item);
            let content = null;

            if (bar?.kind === "bar") {
              const h = Math.max(Math.min(bar.minutes / 60 / 10, 1) * CHART_H, wp(2));
              content = <View style={[styles.whBar, { height: h, backgroundColor: COLORS.primary }]} />;
            } else if (bar) {
              const c = BAR_KINDS[bar.kind];
              content = (
                <View style={[styles.whBar, { height: CHART_H, backgroundColor: c.bg }]}>
                  <Text numberOfLines={1} style={[styles.whBarLabel, { color: c.text }]}>
                    {bar.label}
                  </Text>
                </View>
              );
            }

            return (
              <View key={name} style={styles.whBarCell}>
                {content}
              </View>
            );
          })}
        </View>
      </View>
    </View>

    <View style={styles.whDaysRow}>
      <View style={{ width: wp(8) }} />
      <View style={styles.whDaysInner}>
        {DAY_NAMES.map((n) => (
          <Text key={n} style={styles.whDayText}>
            {n}
          </Text>
        ))}
      </View>
    </View>
  </View>
);

const TotalBox = ({ value, label, bg, color }) => (
  <View style={[styles.taBox, { backgroundColor: bg }]}>
    <Text style={[styles.taValue, { color }]}>{value ?? 0}</Text>
    <Text style={[styles.taLabel, { color }]}>{label}</Text>
  </View>
);
export default function AttendanceLog() {
  const navigation = useNavigation();
  const profileDetails = useSelector((state) => state?.auth?.profileDetails?.data);
  const employeeId = profileDetails?.id;

  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [requestMap, setRequestMap] = useState({});
  const [formError, setFormError] = useState(null);
  const [requestDetailMap, setRequestDetailMap] = useState({});
  const [requestStatusListMap, setRequestStatusListMap] = useState({});
const [viewRequest, setViewRequest] = useState(null);
  const [days, setDays] = useState([]);
  const [employee, setEmployee] = useState(null);
  const [monthlyStats, setMonthlyStats] = useState(null);
  const [today, setToday] = useState(null);

  const [yearDropdownVisible, setYearDropdownVisible] = useState(false);
  const [monthDropdownVisible, setMonthDropdownVisible] = useState(false);
  const [selectedYear, setSelectedYear] = useState(dayjs().year());
  const [selectedMonth, setSelectedMonth] = useState(dayjs().month() + 1); // 1-12
  
const [requestItem, setRequestItem] = useState(null);
const hasPunches = (requestItem?.punches || []).length > 0;
const actionLabel = hasPunches ? "Edit" : "Add";
const [editMode, setEditMode] = useState(false);
const [editedPunches, setEditedPunches] = useState({});

const [form, setForm] = useState({ punchIn: "", punchOut: "", breakIn: "", breakOut: "" });
const [proof, setProof] = useState(null);
console.log(proof)
// const [pendingDates, setPendingDates] = useState([]);
const [requestReason, setRequestReason] = useState("");
const [submittingRequest, setSubmittingRequest] = useState(false);
const [pickerField, setPickerField] = useState(null);
const [targetIdx, setTargetIdx] = useState("new"); // punch index being edited, or "new"
// is the selected attendance date today?
const isRequestToday = () => {
  const day = parseInt(requestItem?.date?.split(" ")[0], 10);
  const now = dayjs();
  return (
    day === now.date() &&
    selectedMonth === now.month() + 1 &&
    selectedYear === now.year()
  );
};

const nowMinutes = () => {
  const n = new Date();
  return n.getHours() * 60 + n.getMinutes();
};

// returns error text if any selected time is later than current time (today only)
const getFutureTimeError = (f) => {
  if (!isRequestToday()) return null;
  const now = nowMinutes();

  const checks = [
    ["Punch in", f.punchIn],
    ["Punch out", f.punchOut],
    ["Break in", f.breakIn],
    ["Break out", f.breakOut],
  ];

  for (const [label, value] of checks) {
    const m = toMinutes(value);
    if (m !== null && m > now) {
      return `${label} cannot be later than the current time (${formatTime(new Date())}).`;
    }
  }
  return null;
};
const validateForm = () => {
  const pIn = toMinutes(form.punchIn);
  const pOut = toMinutes(form.punchOut);
  const bIn = toMinutes(form.breakIn);
  const bOut = toMinutes(form.breakOut);

  if (!requestReason.trim()) return "Please enter a reason.";
  if (!proof) return "Please upload a proof image.";
    if (!requestReason.trim()) return "Please enter a reason.";
  if (!proof) return "Please upload a proof image.";

  // ✅ NEW: future time not allowed
  const futureErr = getFutureTimeError(form);
  if (futureErr) return futureErr;

  // break: both or none
  if (bIn !== null && bOut === null) return "Please select break out time.";
  if (bOut !== null && bIn === null) return "Please select break in time.";

  // punch out needs punch in
  if (pOut !== null && pIn === null) return "Please select punch in time.";
  if (pIn !== null && pOut === null) return "Please select punch Out time.";

  const hasPunchPair = pIn !== null && pOut !== null;
  const hasBreakPair = bIn !== null && bOut !== null;

  if (!hasPunchPair && !hasBreakPair) {
    return "Give punch in & punch out, or break in & break out.";
  }

  if (hasPunchPair && pOut <= pIn) return "Punch out must be after punch in.";
  if (hasBreakPair && bOut <= bIn) return "Break out must be after break in.";

  if (hasPunchPair && hasBreakPair) {
    if (bIn < pIn) return "Break in must be after punch in.";
    if (bOut > pOut) return "Break out must be before punch out.";
  }
  


if (hasPunchPair) {
  const list = requestItem?.punches || [];

  for (let i = 0; i < list.length; i++) {

    // Skip current punch while editing
    if (targetIdx !== "new" && i === targetIdx) {
      continue;
    }

    const p = list[i];

    if (p.missing) continue;

    const ps = toMinutes(p.in);
    const pe = toMinutes(p.out);

    if (ps === null || pe === null) continue;

    // Actual overlap check
    if (pIn < pe && pOut > ps) {
      return `This overlaps punch ${p.no || i + 1} (${p.in} – ${p.out}). Choose another time.`;
    }
  }
}



  return null;
};
const onTimeChange = (event, date) => {
  const field = pickerField;
  console.log("PICKER EVENT:", event?.type, field, date);

  // always close the picker first (Android dialog)
  if (Platform.OS === "android") setPickerField(null);

  // only OK ("set") may change the form. Cancel/dismiss, or no date -> do nothing
  if (event?.type !== "set" || !date || !field) {
    if (event?.type === "dismissed") setPickerField(null);
    return;
  }

  const value = formatTime(date);
  setForm((prev) => {
    const next = { ...prev, [field]: value };
    setFormError(getTimeConflict(next));
    return next;
  });
};

  const yearOptions = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => {
        const y = dayjs().year() - i;
        return { label: y.toString(), value: y };
      }),
    [],
  );

  const monthOptions = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        label: dayjs().month(i).format("MMMM"),
        value: i + 1,
      })),
    [],
  );

  const selectedMonthLabel = useMemo(
    () => monthOptions.find((m) => m.value === selectedMonth)?.label || "Month",
    [monthOptions, selectedMonth],
  );
  
  // ---- weekly chart data (UI only) ----
  const [weekIdx, setWeekIdx] = useState(0);

  const weeks = useMemo(() => {
    const map = {};
    days.forEach((item) => {
      const dayNum = parseInt(item.date?.split(" ")[0], 10);
      if (!dayNum) return;
      const d = new Date(selectedYear, selectedMonth - 1, dayNum);
      const start = new Date(d);
      start.setDate(d.getDate() - d.getDay());
      start.setHours(0, 0, 0, 0);
      const key = start.getTime();
      if (!map[key]) map[key] = { start, slots: Array(7).fill(null) };
      map[key].slots[d.getDay()] = { item, date: d };
    });
    return Object.values(map).sort((a, b) => a.start - b.start);
  }, [days, selectedMonth, selectedYear]);

  useEffect(() => {
    if (!weeks.length) return;
    const now = new Date();
    let idx = 0;
    if (now.getFullYear() === selectedYear && now.getMonth() + 1 === selectedMonth) {
      const f = weeks.findIndex((w) => {
        const end = new Date(w.start);
        end.setDate(end.getDate() + 6);
        end.setHours(23, 59, 59, 999);
        return now >= w.start && now <= end;
      });
      if (f >= 0) idx = f;
    }
    setWeekIdx(idx);
  }, [weeks, selectedMonth, selectedYear]);

  const currentWeek = weeks[Math.min(weekIdx, Math.max(weeks.length - 1, 0))];

  const weekRangeLabel = useMemo(() => {
    if (!currentWeek) return "--";
    const end = new Date(currentWeek.start);
    end.setDate(end.getDate() + 6);
    return `${dayjs(currentWeek.start).format("D MMM")} - ${dayjs(end).format("D MMM")}`;
  }, [currentWeek]);

  const weekStats = useMemo(() => {
    let total = 0;
    let extra = 0;
    (currentWeek?.slots || []).forEach((s) => {
      if (!s) return;
      total += parseDuration(s.item.worked);
      extra += parseDuration(s.item.extra_text);
    });
    return { total, extra };
  }, [currentWeek]);
  const loadAttendance = useCallback(async () => {
    
    if (!employeeId) {
      setError("Missing employee ID");
      setRefreshing(false);
      setLoading(false);
      return;
    }

    try {
      setError(null);
      setLoading(true);

      const response = await fetchData("attendance-log", "POST", {
        employeeId,
        month: selectedMonth,
        year: selectedYear,
      });
      // console.log(response,"attendance response")
      console.log("ATTENDANCE RESPONSE:", JSON.stringify(response, null, 2));
      if (response?.success) {
        setDays(Array.isArray(response.days) ? response.days : []);
        setEmployee(response.employee || null);
        setMonthlyStats(response.monthly_stats || null);
        setToday(response.today || null);
      } else {
        setError("Failed to load attendance log");
        setDays([]);
        setEmployee(null);
        setMonthlyStats(null);
        setToday(null);
      }
    } catch (err) {
      console.error("Attendance log API error:", err);
      setError("Failed to load attendance log");
      setDays([]);
      setEmployee(null);
      setMonthlyStats(null);
      setToday(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [employeeId, selectedMonth, selectedYear]);
const loadPunchRequests = useCallback(async () => {
  if (!employeeId) return;

  const statuses = ["pending", "approved", "rejected"];
  const map = {};
  const detailMap = {};
  const allRequestsMap = {};

  // pending > approved > rejected
  const rank = { pending: 3, approved: 2, rejected: 1 };

  try {
    const results = await Promise.all(
      statuses.map((status) =>
        fetchData("punch-correction-list", "POST", {
          employeeId,
          companyId: profileDetails?.companyId,
          status,
          month: selectedMonth,
          year: selectedYear,
          page: 1,
          limit: 100,
        }).catch(() => null)
      )
    );

    console.log("PUNCH LIST RESPONSE:", JSON.stringify(results));

    results.forEach((res, i) => {
      const status = statuses[i];
      const items = res?.data?.items || res?.data || res?.requests || [];

      (Array.isArray(items) ? items : []).forEach((r) => {
        let d, m, y;
        if (r.day && r.month && r.year) {
          d = Number(r.day); m = Number(r.month); y = Number(r.year);
        } else if (r.date) {
          const dt = new Date(r.date);
          d = dt.getDate(); m = dt.getMonth() + 1; y = dt.getFullYear();
        }
        if (!d) return;

        const key = `${y}-${m}-${d}`;
        // Store ALL requests for this attendance date
if (!allRequestsMap[key]) {
  allRequestsMap[key] = [];
}

allRequestsMap[key].push({
  ...r,
  status: status,
});
        if (!map[key] || rank[status] > rank[map[key]]) {
  map[key] = status;
  console.log("REQUEST DETAIL FOR MODAL:", JSON.stringify(r, null, 2));
  detailMap[key] = r;

}
      });
    });

    setRequestMap(map);
    setRequestDetailMap(detailMap);
    setRequestStatusListMap(allRequestsMap);
  } catch (err) {
    console.log("PUNCH LIST ERROR:", err);
  }
}, [employeeId, profileDetails, selectedMonth, selectedYear]);

useFocusEffect(
  useCallback(() => {
    loadAttendance();
    loadPunchRequests();
  }, [loadAttendance, loadPunchRequests])
);

  const onRefresh = useCallback(async () => {
  setRefreshing(true);
  await Promise.all([loadAttendance(), loadPunchRequests()]);
  setRefreshing(false);
}, [loadAttendance, loadPunchRequests]);

  // ------------------------------------------------------------------
  // PDF download (unchanged): the endpoint returns raw PDF binary, so we
  // bypass fetchData -> blob -> base64 -> write to a real folder.
  // Android: SAF folder picked once and remembered. iOS: save to the
  // app Documents folder and open the "Save to Files" share sheet.
  // ------------------------------------------------------------------
 const handleDownloadPdf = useCallback(async () => {
  if (!employeeId) {
    notify("Missing employee ID.");
    return;
  }

  try {
    setDownloadingPdf(true);

    const response = await fetch(`${BASE_URL}attendance-log-pdf`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/pdf",
      },
      body: JSON.stringify({
        employeeId,
        month: selectedMonth,
        year: selectedYear,
      }),
    });

    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}`);
    }

    const blob = await response.blob();

    const base64Data = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(",")[1]);
      reader.onerror = () => reject(new Error("Failed to read PDF data"));
      reader.readAsDataURL(blob);
    });

    const fileName = `Attendance-${selectedYear}-${selectedMonth}.pdf`;

    if (Platform.OS === "android") {
      let directoryUri = await AsyncStorage.getItem("DOWNLOADS_URI");

      if (!directoryUri) {
        const permission =
          await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
        if (!permission.granted) {
          notify("Please choose a folder to save the PDF.");
          return;
        }
        directoryUri = permission.directoryUri;
        await AsyncStorage.setItem("DOWNLOADS_URI", directoryUri);
      }

      const destFileUri = await FileSystem.StorageAccessFramework.createFileAsync(
        directoryUri,
        fileName,
        "application/pdf",
      );
      await FileSystem.StorageAccessFramework.writeAsStringAsync(destFileUri, base64Data, {
        encoding: FileSystem.EncodingType.Base64,
      });

      notify(`${fileName} saved to your chosen folder.`);
    } else {
      const destFileUri = `${FileSystem.documentDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(destFileUri, base64Data, {
        encoding: FileSystem.EncodingType.Base64,
      });

      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(destFileUri, {
          mimeType: "application/pdf",
          dialogTitle: "Save Attendance Report",
          UTI: "com.adobe.pdf",
        });
      } else {
        notify(`Saved to ${destFileUri}`);
      }
    }
  } catch (err) {
    console.error("Attendance PDF download error:", err);
    notify("Failed to download attendance PDF.");
  } finally {
    setDownloadingPdf(false);
  }
}, [employeeId, selectedMonth, selectedYear, notify]);

  const keyExtractor = useCallback((item, index) => `${item.date}-${index}`, []);

  // ------------------------------------------------------------------
  // One day card: status, worked time, late/extra/permission chips,
  // EVERY punch (in -> out + hours), EVERY break, and a gross/break/net
  // summary line.
  // ------------------------------------------------------------------

 
// const handleSubmitRequest = useCallback(async () => {
 
//   const errorMsg = validateForm();

//   if (errorMsg) {
//     Alert.alert("Check details", errorMsg);
//     return;
//   }

//   // if (!form.punchOut) {
//   //   Alert.alert("Required", "Please select punch out time.");
//   //   return;
//   // }

//   if (!requestReason.trim()) {
//     Alert.alert("Required", "Please enter a reason.");
//     return;
//   }

  
//   const day = parseInt(requestItem?.date?.split(" ")[0], 10);

//   if (!day || !employeeId) {
//     Alert.alert("Error", "Employee ID or attendance date is missing.");
//     return;
//   }
// const punchList = requestItem?.punches || [];
// const requestType = punchList.length > 0 ? "edit" : "add";
// const missingIdx = punchList.findIndex((p) => p.missing);
// const punchIndex = missingIdx >= 0 ? missingIdx : Math.max(punchList.length - 1, 0);
// const sendPunch = toMinutes(form.punchIn) !== null && toMinutes(form.punchOut) !== null;
// const sendBreak = toMinutes(form.breakIn) !== null && toMinutes(form.breakOut) !== null;
 
//   // const payload = {
//   //   employeeId: String(employeeId),
//   //   requestType,
//   //   day: String(day),
//   //   month: String(selectedMonth),
//   //   year: String(selectedYear),
//   //   punchIndex: String(requestItem?.punchIndex ?? 0),
//   //   punchIn: form.punchIn,
//   //   punchOut: form.punchOut,
//   //   reason: requestReason.trim(),
//   // };
//   const payload = {
//   employeeId: String(employeeId),
//   requestType,
//   day: String(day),
//   month: String(selectedMonth),
//   year: String(selectedYear),

//   reason: requestReason.trim(),
// };

// if (requestType === "edit") {
//   payload.punchIndex = String(punchIndex);
// }
 
// if (sendPunch) {
//   payload.punchIn = form.punchIn;
//   payload.punchOut = form.punchOut;
// }

// if (sendBreak) {
//   payload.breakIn = form.breakIn;
//   payload.breakOut = form.breakOut;
// }
//   try {
//     setSubmittingRequest(true);

    
//     const body = new FormData();

//     Object.entries(payload).forEach(([key, value]) => {
//       body.append(key, value);
//     });

    
//     if (proof?.uri) {
//       body.append("proofImage", {
//         uri: proof.uri,
//         name: proof.fileName || "proof.jpg",
//         type: proof.mimeType || "image/jpeg",
//       });
//     }

    
//     const url = `${BASE_URL}punch-correction-request`;

//     console.log("PUNCH CORRECTION URL:", url);
//     console.log("PUNCH CORRECTION PAYLOAD:", payload);
//     console.log("PUNCH CORRECTION PAYLOAD:", JSON.stringify(payload, null, 2));
// console.log("PROOF IMAGE:", JSON.stringify(proof, null, 2));

// console.log("FORM DATA PARTS:", JSON.stringify(body._parts, null, 2));

   
//     const response = await fetch(url, {
//       method: "POST",
//       headers: {
//         Accept: "application/json",
//       },
//       body: body,
//     });

    
//     const responseText = await response.text();

// console.log("STATUS CODE:", response.status);
// console.log("RAW API RESPONSE:", responseText);

// let res;

// try {
//   res = JSON.parse(responseText);
// } catch (error) {
//   console.log("INVALID JSON RESPONSE:", responseText.substring(0, 1000));

//   // Alert.alert(
//   //   "Server Error",
//   //   "API returned an invalid response. Please check the API URL."
//   // );
//   return;
// }

//     console.log("PUNCH CORRECTION RESPONSE:", res);

//         if (response.ok && res?.success) {
//       if (Platform.OS === "android") {
//         ToastAndroid.show("Your request has been sent", ToastAndroid.LONG);
//       } else {
//         Alert.alert("Success", "Your request has been sent");
//       }
// //       const key = `${selectedYear}-${selectedMonth}-${day}`;
// // setPendingDates((prev) => [...prev, key]);

//       setRequestItem(null);
//       setEditMode(false);
//       setProof(null);
//       setPickerField(null);
//       setRequestReason("");
//       setForm({ punchIn: "", punchOut: "", breakIn: "", breakOut: "" });

      
//       await loadAttendance();
// await loadPunchRequests();


//     } else {
//       Alert.alert(
//         "Error",
//         res?.message || "Could not submit punch correction request."
//       );
//     }

//   } catch (error) {
//     console.error("PUNCH CORRECTION ERROR:", error);

//     Alert.alert(
//       "Error",
//       "Something went wrong. Please try again."
//     );

//   } finally {
//     setSubmittingRequest(false);
//   }

// }, [
//   form,
//   requestReason,
//   requestItem,
//   proof,
//   employeeId,
//   selectedMonth,
//   selectedYear,
//   loadAttendance,
//   loadPunchRequests,
//   validateForm,
// ]);
const getTimeConflict = (f) => {
  // 1. future time not allowed (today only)
  const futureErr = getFutureTimeError(f);
  if (futureErr) return futureErr;

  const pIn = toMinutes(f.punchIn);
  const pOut = toMinutes(f.punchOut);
  const bIn = toMinutes(f.breakIn);
  const bOut = toMinutes(f.breakOut);

  // 2. punch out must be after punch in
  if (pIn !== null && pOut !== null && pOut <= pIn) {
    return `Punch out must be after punch in (${f.punchIn}).`;
  }

  // 3. break must be inside punch in / punch out
  if (bIn !== null && pIn !== null && bIn < pIn) {
    return `Break in must be after punch in (${f.punchIn}).`;
  }
  if (bIn !== null && bOut !== null && bOut <= bIn) {
    return "Break out must be after break in.";
  }
  if (bOut !== null && pOut !== null && bOut > pOut) {
    return `Break out must be before punch out (${f.punchOut}).`;
  }

  // 4. overlap with existing punches
  const list = requestItem?.punches || [];

  for (let i = 0; i < list.length; i++) {
    if (targetIdx !== "new" && i === targetIdx) continue;

    const p = list[i];
    if (p.missing) continue;

    const ps = toMinutes(p.in);
    const pe = toMinutes(p.out);
    if (ps === null || pe === null) continue;

    const label = `punch ${p.no || i + 1} (${p.in} – ${p.out})`;

    if (pIn !== null && pIn >= ps && pIn < pe)
      return `Punch in ${f.punchIn} is inside ${label}. Choose another time.`;

    if (pOut !== null && pOut > ps && pOut <= pe)
      return `Punch out ${f.punchOut} is inside ${label}. Choose another time.`;

    if (pIn !== null && pOut !== null && pIn < ps && pOut > pe)
      return `This overlaps ${label}. Choose another time.`;
  }
  return null;
};
// true if the current error mentions any of these words
const errAbout = (...words) =>
  !!formError && words.some((w) => formError.toLowerCase().includes(w));
const clearField = (field) => {
  setForm((prev) => {
    const next = { ...prev, [field]: "" };
    setFormError(getTimeConflict(next));
    return next;
  });
};
const handleSubmitRequest = useCallback(async () => {


console.log("EDIT / ADD MODE:", targetIdx);
console.log("PUNCH IN:", form.punchIn);
console.log("PUNCH OUT:", form.punchOut);
console.log("EXISTING PUNCHES:", JSON.stringify(requestItem?.punches, null, 2));
// Returns an error string if the selected punch in/out clashes with another punch

const errorMsg = validateForm();

console.log("FRONTEND VALIDATION RESULT:", errorMsg || "PASSED");

if (errorMsg) {
  setFormError(errorMsg);
  return;
}
// setFormError(null);

  const day = parseInt(requestItem?.date?.split(" ")[0], 10);
  if (!day || !employeeId) {
    notify("Employee ID or attendance date is missing.");
    return;
  }

  const punchList = requestItem?.punches || [];
 const sendPunch =
  toMinutes(form.punchIn) !== null && toMinutes(form.punchOut) !== null;
const requestType = targetIdx === "new" ? "add" : "edit";

const punchIndex =
  typeof targetIdx === "number" ? targetIdx : undefined;

  const sendBreak =
    toMinutes(form.breakIn) !== null && toMinutes(form.breakOut) !== null;

  const payload = {
    employeeId: String(employeeId),
    requestType,
    day: String(day),
    month: String(selectedMonth),
    year: String(selectedYear),
    reason: requestReason.trim(),
  };
  if (requestType === "edit") payload.punchIndex = String(punchIndex);
  if (sendPunch) {
    payload.punchIn = form.punchIn;
    payload.punchOut = form.punchOut;
  }
  if (sendBreak) {
    payload.breakIn = form.breakIn;
    payload.breakOut = form.breakOut;
  }

  try {
    setSubmittingRequest(true);

    const body = new FormData();
    Object.entries(payload).forEach(([key, value]) => body.append(key, value));
    if (proof?.uri) {
      body.append("proofImage", {
        uri: proof.uri,
        name: proof.fileName || "proof.jpg",
        type: proof.mimeType || "image/jpeg",
      });
    }

    const url = `${BASE_URL}punch-correction-request`;
    console.log("PUNCH CORRECTION URL:", url);
    console.log("FORM DATA PARTS:", JSON.stringify(body._parts, null, 2));
    console.log("API URL:", url);
console.log("REQUEST TYPE:", requestType);
console.log("REQUEST PAYLOAD:", JSON.stringify(payload, null, 2));
console.log("FORM DATA:", JSON.stringify(body._parts, null, 2));

    const response = await fetch(url, {
      method: "POST",
      headers: { Accept: "application/json" },
      body,
    });

    const responseText = await response.text();
    console.log("STATUS CODE:", response.status);
    console.log("RAW API RESPONSE:", responseText);

    let res;
    try {
      res = JSON.parse(responseText);
    } catch (e) {
      notify(`Server error (${response.status})`);
      return;
    }

    if (response.ok && res?.success) {
      notify("Your request has been sent");
      setRequestItem(null);
      setEditMode(false);
      setProof(null);
      setPickerField(null);
      setRequestReason("");
      setForm({ punchIn: "", punchOut: "", breakIn: "", breakOut: "" });
      await loadAttendance();
      await loadPunchRequests();
    } else {
      notify(res?.message || "Could not submit punch correction request.");
    }
  } catch (error) {
    console.error("PUNCH CORRECTION ERROR:", error);
    notify("Something went wrong. Please try again.");
  } finally {
    setSubmittingRequest(false);
  }
}, [
  form,
  requestReason,
  requestItem,
  proof,
  employeeId,
  selectedMonth,
  selectedYear,
  loadAttendance,
  loadPunchRequests,
  validateForm,
  notify,
]);
const pickProof = useCallback(async () => {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    Alert.alert("Permission needed", "Allow photo access to attach proof.");
    return;
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    quality: 0.7,
  });
  if (!result.canceled) {
    setProof(result.assets[0]);
    setFormError(null);
  }
}, []);
const getPunchReqStatus = useCallback((dateStr, idx) => {
  const day = parseInt(dateStr?.split(" ")[0], 10);
  const list = requestStatusListMap[`${selectedYear}-${selectedMonth}-${day}`] || [];

  const mine = list.filter(
    (r) =>
      r.requestType?.toLowerCase() === "edit" &&
      Number(r.punchIndex ?? r.requested?.punchIndex) === idx
  );

  if (mine.some((r) => r.status === "pending")) return "pending";
  if (mine.some((r) => r.status === "approved")) return "approved";
  if (mine.length) return "rejected";
  return null;
}, [requestStatusListMap, selectedYear, selectedMonth]);

const startEdit = (i, sourceItem = requestItem) => {
  Keyboard.dismiss();
setFormError(null);
  const p = (sourceItem?.punches || [])[i];
  if (!p || p.edited) return;               // edited punch: never editable

  const st = getPunchReqStatus(sourceItem?.date, i);
  if (st === "pending" || st === "approved") return;   // already requested or approved

  setRequestItem(sourceItem);
  setTargetIdx(i);

  setForm({
    punchIn: p?.in || "",
    punchOut: p && !p.missing ? p.out || "" : "",
    breakIn: "",
    breakOut: "",
  });

  setEditMode(true);
};

const startAdd = () => {
  Keyboard.dismiss();
setFormError(null);
  setTargetIdx("new");

  setForm({
    punchIn: "",
    punchOut: "",
    breakIn: "",
    breakOut: "",
  });

  setPickerField(null);
  setEditMode(true);
};
const renderDayRow = useCallback(({ item }) => {
  
    const statusStyle = getStatusStyle(item.status);
    // const punches = item.punches || [];
    const attendancePunches = item.punches || [];
    const breaks = item.breaks || [];
    
    // const hasPunches = punches.length > 0;
    const firstPunch = attendancePunches[0];
const lastPunch = attendancePunches[attendancePunches.length - 1];
const checkInText = firstPunch?.in || "--:--";
const checkOutText =
  lastPunch && !lastPunch.missing && lastPunch.out ? lastPunch.out : "--:--";
const workedText = item.worked && item.worked !== "--" ? item.worked : "--";
const checkInColor = item.late_text ? "#8E3B7A" : "#2E9E5B";
const workedColor =
  item.late_text || String(item.status || "").toLowerCase().includes("half")
    ? "#E8920C"
    : "#2E9E5B";
    const isFuture = !!item.is_future;
    const statusKey = (item.status || "").toLowerCase().trim();
const noRequestStatuses = ["week off", "weekend", "holiday", "leave"];
const dayNum = parseInt(item.date?.split(" ")[0], 10);
 const reqKey = `${selectedYear}-${selectedMonth}-${dayNum}`;
 const dayRequests = requestStatusListMap[reqKey] || [];

const allRequestsApproved =
  dayRequests.length > 0 &&
  dayRequests.every((req) => req.status?.toLowerCase() === "approved");

const hasPending = dayRequests.some(
  (req) => req.status?.toLowerCase() === "pending"
);
const hasRejected = dayRequests.some(
  (req) => req.status?.toLowerCase() === "rejected"
);

const reqStatus =
  dayRequests.length > 0
    ? hasPending
      ? "pending"
      : allRequestsApproved
      ? "approved"
      : hasRejected
      ? "rejected"
      : "approved"
    : requestMap[reqKey];


const reqDetail = requestDetailMap[reqKey];
// const reqStatus = requestMap[reqKey];
// const reqDetail = requestDetailMap[reqKey];
// const requestedPunch = reqDetail?.requested;
const requestedPunch = reqDetail?.requested || reqDetail;

const isAddRequest =
  reqDetail?.requestType?.toLowerCase() === "add";

const showRequestedPunch =
  isAddRequest &&
  ["pending", "approved"].includes(reqStatus) &&
  requestedPunch?.punchIn &&
  requestedPunch?.punchOut;

// Avoid displaying the same punch twice after approval.
// Compare by minutes so "1:11 PM" and "01:11 PM" count as the same punch.
const reqInMin = toMinutes(requestedPunch?.punchIn);
const reqOutMin = toMinutes(requestedPunch?.punchOut);

const alreadyInAttendance = attendancePunches.some(
  p =>
    reqInMin !== null &&
    reqOutMin !== null &&
    toMinutes(p.in) === reqInMin &&
    toMinutes(p.out) === reqOutMin
);

const punches = [
  ...attendancePunches,
  ...(showRequestedPunch && !alreadyInAttendance
    ? [{
        no: attendancePunches.length + 1,
        in: requestedPunch.punchIn,
        out: requestedPunch.punchOut,
        requested: true,
        requestStatus: reqStatus,
      }]
    : []),
];

const hasPunches = punches.length > 0;
const canRegularize =
  !isFuture && (!noRequestStatuses.includes(statusKey) || !!reqStatus);
 
// const dayNum = parseInt(item.date?.split(" ")[0], 10);
// const isPending =
//   item.request_status === "pending" ||
//   pendingDates.includes(`${selectedYear}-${selectedMonth}-${dayNum}`);

    // const needsRegularization =
    //   hasMissingPunch ||
    //   hasMissingBreak ||
    //   item.status?.toLowerCase().includes("missed punchout");
    const findReq = (s) => dayRequests.find((r) => r.status?.toLowerCase() === s);
const pendingReq = findReq("pending");
const rejectedReq = findReq("rejected");

// approved = an approved request OR any punch the API marks as edited
const editedPunch = attendancePunches.find((p) => p.edited);
const approvedReq =
  findReq("approved") ||
  (editedPunch
    ? {
        requestType: "edit",
        requested: { punchIn: editedPunch.in, punchOut: editedPunch.out },
        reason: "--",
      }
    : null);
    const openPunchRequest = (p, i, status) => {
  const match = dayRequests.find((r) => {
    const requestStatus = r.status?.toLowerCase();
    const requestIndex = Number(
      r.punchIndex ?? r.requested?.punchIndex
    );

    if (requestStatus !== status) return false;

    // Add request: match by request type
    if (r.requestType?.toLowerCase() === "add") {
      return p.requested === true;
    }

    // Edit request: match by punch index
    return requestIndex === i;
  });

  console.log("SELECTED REQUEST DETAILS:", match);

  if (!match) {
    console.log("Pending request details not found");
    return;
  }

  setViewRequest({
    ...match,
    _status: status,
    _date: item.date,
    _day: item.day,
    _item: item,
  });
};

const openViewFor = (req, status) =>
  setViewRequest({ ...req, _status: status, _date: item.date, _day: item.day, _item: item });
  
 const openView = () =>


  setViewRequest({ ...reqDetail, _status: reqStatus, _date: item.date, _day: item.day, _item: item });

    return (
      <View style={[styles.dayRow, isFuture && { opacity: 0.5 }]}>
        <View style={styles.dayContent}>
          {/* heading: date + status tag */}
          <View style={styles.dayHeadRow}>
            <View style={styles.dayHeadLeft}>
              <View
                style={[
                  styles.dayHeadBar,
                  { backgroundColor: isFuture ? "#ddd" : statusStyle.color },
                ]}
              />
              <Text style={styles.dayHeadText} numberOfLines={1}>
                {`${item.day || ""}, ${item.date || ""}, ${selectedYear}`}
              </Text>
            </View>

            {!isFuture && (
              <View
                style={[
                  styles.statusPill,
                  { backgroundColor: statusStyle.bg, flexShrink: 1, marginLeft: wp(2) },
                ]}
              >
                <Ionicons name={statusStyle.icon} size={wp(3.4)} color={statusStyle.color} />
                <Text numberOfLines={1} style={[styles.statusPillText, { color: statusStyle.color }]}>
                  {item.status || "Pending"}
                </Text>
              </View>
            )}
          </View>

          {/* Check In / Check Out / Working Hr's */}
          {!isFuture && (
            <View style={styles.dayStatsRow}>
              <View style={styles.dayStatCell}>
                <Text style={[styles.dayStatValue, { color: checkInColor }]}>{checkInText}</Text>
                <Text style={styles.dayStatLabel}>Check In</Text>
              </View>
              <View style={styles.dayStatCell}>
                <Text style={[styles.dayStatValue, { color: "#2E9E5B" }]}>{checkOutText}</Text>
                <Text style={styles.dayStatLabel}>Check Out</Text>
              </View>
              <View style={styles.dayStatCell}>
                <Text style={[styles.dayStatValue, { color: workedColor }]}>{workedText}</Text>
                <Text style={styles.dayStatLabel}>Working Hr's</Text>
              </View>
            </View>
          )}

          {/* late / extra / permission chips */}
          {!isFuture && (item.late_text || item.extra_text || item.permission_text) ? (
            <View style={styles.chipRow}>
              {item.late_text ? (
                <View style={[styles.tagChip, { backgroundColor: "#f39c1218" }]}>
                  <Ionicons name="time-outline" size={wp(3.2)} color="#d68910" />
                  <Text style={[styles.tagChipText, { color: "#d68910" }]}>Late {item.late_text}</Text>
                </View>
              ) : null}
              {item.extra_text ? (
                <View style={[styles.tagChip, { backgroundColor: "#2ecc7118" }]}>
                  <Ionicons name="add-circle-outline" size={wp(3.2)} color="#1e8449" />
                  <Text style={[styles.tagChipText, { color: "#1e8449" }]}>Extra {item.extra_text}</Text>
                </View>
              ) : null}
              {item.permission_text ? (
                <View style={[styles.tagChip, { backgroundColor: "#6d28d918" }]}>
                  <Ionicons name="hourglass-outline" size={wp(3.2)} color="#6d28d9" />
                  <Text style={[styles.tagChipText, { color: "#6d28d9" }]}>Permission {item.permission_text}</Text>
                </View>
              ) : null}
            </View>
          ) : null}

          {/* punches */}
          {/* {!isFuture && hasPunches ? (
            <View style={styles.detailBox}>
              
              <Text style={styles.detailTitle}>Punches</Text>
              
              {punches.map((p, i) => (
                <View key={`p-${i}`} style={styles.punchRow}>
                  <View style={styles.punchIndex}>
                    <Text style={styles.punchIndexText}>{p.no || i + 1}</Text>
                  </View>

                  <View style={styles.punchTimes}>
                    <Ionicons name="log-in-outline" size={wp(3.6)} color="#2ecc71" />
                    <Text style={styles.punchTime}>{p.in}</Text>
                    <Ionicons name="arrow-forward" size={wp(3)} color="#bbb" style={{ marginHorizontal: wp(1.2) }} />
                    <Ionicons name="log-out-outline" size={wp(3.6)} color={p.missing ? "#e74c3c" : "#e67e22"} />
                    <Text style={[styles.punchTime, p.missing && styles.punchMissing]}>
                      {p.missing ? "Missing" : p.out}
                    </Text>
                  </View>

                  <View style={{ alignItems: "flex-end" }}>
                    <Text style={styles.punchHours}>{p.hours || ""}</Text>
                    {p.auto ? <Text style={[styles.miniTag, { color: "#d68910" }]}>Auto</Text> : null}
                    {p.edited ? <Text style={[styles.miniTag, { color: "#6d28d9" }]}>Edited</Text> : null}
                  </View>
                </View>
              ))}
            </View>
          ) : null} */}

          {!isFuture && hasPunches ? (
  <View style={styles.detailBox}>

    {/* Punches title + Regularize button in same row */}
    <View style={styles.punchHeaderRow}>
      <Text style={styles.detailTitle}>Punches</Text>

      
    </View>

{/* {punches.map((p, i) => (
  <View key={`p-${i}`} style={styles.punchRow}>
    <View style={styles.punchIndex}>
      <Text style={styles.punchIndexText}>
        {p.no || i + 1}
      </Text>
    </View>

    <View style={styles.punchTimes}>
      <Ionicons
        name="log-in-outline"
        size={wp(3.6)}
        color="#2ecc71"
      />

      <Text style={styles.punchTime}>{p.in}</Text>

      <Ionicons
        name="arrow-forward"
        size={wp(3)}
        color="#bbb"
        style={{ marginHorizontal: wp(1.2) }}
      />

      <Ionicons
        name="log-out-outline"
        size={wp(3.6)}
        color={p.missing ? "#e74c3c" : "#e67e22"}
      />

      <Text style={[styles.punchTime, p.missing && styles.punchMissing]}>
        {p.missing ? "Missing" : p.out}
      </Text>
    </View>


<View style={{ alignItems: "flex-end", minWidth: wp(12) }}>
  <Text style={styles.punchHours}>{p.hours || ""}</Text>

  {p.auto && (
    <Text style={[styles.miniTag, { color: "#d68910" }]}>
      Auto
    </Text>
  )}

{(() => {
  const punchReq = p.requested ? null : getPunchReqStatus(item.date, i);

  if (p.edited || punchReq === "approved")
    return <Text style={[styles.miniTag, { color: "#6d28d9" }]}>Edited</Text>;

  if (punchReq === "pending")
    return <Text style={[styles.miniTag, { color: "#d68910" }]}>Pending</Text>;

  if (p.requested)
    return <Text style={[styles.miniTag, { color: "#d68910" }]}>Requested</Text>;

  // no request, or rejected -> edit icon comes back
  return (
    <Pressable
      hitSlop={10}
      onPress={() => {
        setRequestReason("");
        setProof(null);
        setPickerField(null);
        startEdit(i, item);
      }}
      style={{ padding: 4 }}
    >
      <Ionicons name="create-outline" size={wp(4)} color="#b94b45" />
    </Pressable>
  );
})()}
</View>


  </View>
))} */}
{punches.map((p, i) => {
  const st = p.requested ? p.requestStatus : getPunchReqStatus(item.date, i);
  const isApproved = p.edited || st === "approved";
  const isPending = !isApproved && st === "pending";

  return (
    <View key={`p-${i}`} style={{ marginBottom: hp(0.4) }}>
      <View style={styles.punchRow}>
        <View style={styles.punchIndex}>
          <Text style={styles.punchIndexText}>{p.no || i + 1}</Text>
        </View>

        <View style={styles.punchTimes}>
          <Ionicons name="log-in-outline" size={wp(3.6)} color="#2ecc71" />
          <Text style={styles.punchTime}>{p.in}</Text>
          <Ionicons name="arrow-forward" size={wp(3)} color="#bbb" style={{ marginHorizontal: wp(1.2) }} />
          <Ionicons name="log-out-outline" size={wp(3.6)} color={p.missing ? "#e74c3c" : "#e67e22"} />
          <Text style={[styles.punchTime, p.missing && styles.punchMissing]}>
            {p.missing ? "Missing" : p.out}
          </Text>
        </View>

        <View style={{ alignItems: "flex-end", minWidth: wp(12) }}>
          <Text style={styles.punchHours}>{p.hours || ""}</Text>

          {p.auto && <Text style={[styles.miniTag, { color: "#d68910" }]}>Auto</Text>}

          {isApproved ? (
            <Text style={[styles.miniTag, { color: "#6d28d9" }]}>Edited</Text>
          ) : isPending ? (
            <Text style={[styles.miniTag, { color: "#d68910" }]}>Pending</Text>
          ) : p.requested ? null : (
            <Pressable
              hitSlop={10}
              onPress={() => {
                setFormError(null);
                setRequestReason("");
                setProof(null);
                setPickerField(null);
                startEdit(i, item);
              }}
              style={{ padding: 4 }}
            >
              <Ionicons name="create-outline" size={wp(4)} color="#b94b45" />
            </Pressable>
          )}
        </View>
      </View>

      {/* {isApproved ? (
        <View style={[styles.approvedPill, styles.smallPill, styles.punchPill]}>
          <Ionicons name="checkmark-circle-outline" size={wp(3.2)} color="#1e8449" />
          <Text style={[styles.approvedPillText, styles.smallPillText]}>Request Approved</Text>
        </View>
      ) : isPending ? (
        <View style={[styles.pendingPill, styles.smallPill, styles.punchPill]}>
          <Ionicons name="time-outline" size={wp(3.2)} color="#d68910" />
          <Text style={[styles.pendingPillText, styles.smallPillText]}>Request Pending</Text>
        </View>
      ) : null} */}
      {isApproved ? (
  <View style={[styles.approvedPill, styles.smallPill, styles.punchPill]}>
    <Ionicons
      name="checkmark-circle-outline"
      size={wp(3.2)}
      color="#1e8449"
    />
    <Text style={[styles.approvedPillText, styles.smallPillText]}>
      Request Approved
    </Text>
  </View>
) : isPending ? (
  <Pressable
    onPress={() => {
      console.log("PENDING REQUEST CLICKED:", {
        date: item.date,
        punchIndex: i,
        punch: p,
        dayRequests,
      });

      openPunchRequest(p, i, "pending");
    }}
    hitSlop={10}
    style={[styles.pendingPill, styles.smallPill, styles.punchPill]}
  >
    <Ionicons
      name="time-outline"
      size={wp(3.2)}
      color="#d68910"
    />
    <Text style={[styles.pendingPillText, styles.smallPillText]}>
      Request Pending
    </Text>
  </Pressable>
) : null}
    </View>
  );
})}
</View>
) : null}


          {/* breaks */}
          {!isFuture && breaks.length > 0 ? (
            <View style={[styles.detailBox, { backgroundColor: "#FFF8EC" }]}>
              <Text style={[styles.detailTitle, { color: "#b9770e" }]}>Breaks</Text>
              {breaks.map((b, i) => (
                <View key={`b-${i}`} style={styles.breakRow}>
                  <Ionicons name="cafe-outline" size={wp(3.6)} color="#b9770e" />
                  <Text style={styles.breakTime}>
                    {b.in} - {b.missing ? "Missing" : b.out}
                  </Text>
                  <Text style={styles.breakDur}>{b.text}</Text>
                </View>
              ))}
            </View>
          ) : null}

          {/* gross / break / net summary */}
          {!isFuture && hasPunches ? (
            <View style={styles.summaryRow}>
              <View style={styles.summaryCell}>
                <Text style={styles.summaryLabel}>Total in</Text>
                <Text style={styles.summaryValue}>{item.gross}</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryCell}>
                <Text style={styles.summaryLabel}>Break</Text>
                <Text style={styles.summaryValue}>{item.break_text}</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryCell}>
                <Text style={styles.summaryLabel}>Net worked</Text>
                <Text style={[styles.summaryValue, { color: COLORS.primary }]}>{item.worked}</Text>
              </View>
            </View>
          ) : null}

          {!isFuture && item.hours_mismatch ? (
            <Text style={styles.noteText}>
              Worked hours differ from punches minus breaks (edited or adjusted).
            </Text>
          ) : null}

          {/* no punches at all */}
          {!isFuture && !hasPunches ? (
            <Text style={styles.noPunchText}>No punches recorded</Text>
          ) : null}



{canRegularize && dayRequests.length === 0 && !editedPunch ? (
  <Pressable
    style={styles.regularizeFooterBtn}
    onPress={() => {
      setFormError(null);
      setRequestReason("");
      setProof(null);
      setEditMode(false);
      setPickerField(null);
      setRequestItem(item);
    }}
  >
    <Ionicons name="create-outline" size={wp(3.5)} color="#fff" />
    <Text style={styles.regularizeBtnText}>Missed Punch Request</Text>
  </Pressable>
) : null}
        </View>
     
      </View>
    );
  }, [  requestMap,
  requestDetailMap,
  requestStatusListMap,
  selectedYear,
  selectedMonth,
  getPunchReqStatus,]);

  const listHeader = useMemo(() => {
    const todayStyle = today ? getStatusStyle(today.status) : null;
    const liveLabel = today
      ? today.on_break
        ? "On break"
        : today.is_punched_in
        ? "Working"
        : today.login_time && today.login_time !== "--"
        ? "Punched out"
        : "Not punched in"
      : "";

    return (

      <>
             {/* Working hours chart */}
        <WorkingHoursChart
          slots={currentWeek?.slots || Array(7).fill(null)}
          rangeLabel={weekRangeLabel}
          totalText={fmtHM(weekStats.total)}
          overtimeText={fmtHM(weekStats.extra)}
          canPrev={weekIdx > 0}
          canNext={weekIdx < weeks.length - 1}
          onPrev={() => setWeekIdx((i) => Math.max(i - 1, 0))}
          onNext={() => setWeekIdx((i) => Math.min(i + 1, weeks.length - 1))}
        />

        {/* Total attendance */}
        {monthlyStats && (
          <View style={styles.taCard}>
            <View style={styles.whHeader}>
              <Text style={styles.whTitle}>
                Total Attendance <Text style={styles.whSub}>(Days)</Text>
              </Text>
              <View style={styles.rangePill}>
                <Text style={styles.rangeText}>{`${selectedMonthLabel} ${selectedYear}`}</Text>
              </View>
            </View>

            <View style={styles.taRow}>
              <TotalBox value={monthlyStats.present_days} label="Present" bg="#E6F4EA" color="#2E7D32" />
              <TotalBox value={monthlyStats.late_days} label="Late Login" bg="#FFF1CF" color="#B7791F" />
              <TotalBox value={monthlyStats.absent_days} label="Absent" bg="#FDE7E9" color="#D32F2F" />
            </View>

            <View style={[styles.statsGrid, { marginTop: hp(1.4), marginBottom: 0 }]}>
              <StatChip small label="Half day" value={monthlyStats.half_days} color="#e67e22" />
              <StatChip small label="Leave" value={monthlyStats.leave_days} color="#9b59b6" />
              <StatChip small label="Permission" value={monthlyStats.permission_days} color="#6d28d9" />
              <StatChip small label="Holiday" value={monthlyStats.holiday_days} color="#3498db" />
              <StatChip small label="Week off" value={monthlyStats.weekend_days} color="#7f8c8d" />
            </View>
          </View>
        )}
        {/* Month / Year selector row */}
        <View style={styles.selectorRow}>
          <View style={{ flex: 1, marginRight: wp(2) }}>
            <Pressable style={styles.selectorBtn} onPress={() => setMonthDropdownVisible((v) => !v)}>
              <Ionicons name="calendar-outline" size={wp(4.2)} color="#fff" />
              <Text style={styles.selectorBtnText}>{selectedMonthLabel}</Text>
              <Ionicons name={monthDropdownVisible ? "chevron-up" : "chevron-down"} size={wp(4)} color="#fff" />
            </Pressable>
            <CustomDropdownData
              title="Choose Month"
              isVisible={monthDropdownVisible}
              onClose={() => setMonthDropdownVisible(false)}
              data={monthOptions}
              selectedItem={{ value: selectedMonth }}
              onSelect={(item) => {
                setSelectedMonth(item.value);
                setMonthDropdownVisible(false);
              }}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Pressable style={styles.selectorBtn} onPress={() => setYearDropdownVisible((v) => !v)}>
              <Ionicons name="time-outline" size={wp(4.2)} color="#fff" />
              <Text style={styles.selectorBtnText}>{selectedYear}</Text>
              <Ionicons name={yearDropdownVisible ? "chevron-up" : "chevron-down"} size={wp(4)} color="#fff" />
            </Pressable>
            <CustomDropdownData
              title="Choose Year"
              isVisible={yearDropdownVisible}
              onClose={() => setYearDropdownVisible(false)}
              data={yearOptions}
              selectedItem={{ value: selectedYear }}
              onSelect={(item) => {
                setSelectedYear(item.value);
                setYearDropdownVisible(false);
              }}
            />
          </View>
        </View>

        {/* Shift + working hours rules */}
        {employee && (
          <View style={styles.empCard}>
            <View style={styles.empTop}>
              <Ionicons name="briefcase-outline" size={wp(4.6)} color={COLORS.primary} />
              <View style={{ marginLeft: wp(2.5), flex: 1 }}>
                <Text style={styles.empLabel}>Shift</Text>
                <Text style={styles.empShift} numberOfLines={2}>
                  {employee.shift || "--"}
                </Text>
              </View>
            </View>

            <View style={styles.policyRow}>
              <View style={styles.policyCell}>
                <Text style={styles.policyValue}>{employee.shift_working_text}</Text>
                <Text style={styles.policyLabel}>Shift hours</Text>
              </View>
              <View style={styles.policyDivider} />
              <View style={styles.policyCell}>
                <Text style={styles.policyValue}>{employee.full_day_min_text}</Text>
                <Text style={styles.policyLabel}>Full day from</Text>
              </View>
              <View style={styles.policyDivider} />
              <View style={styles.policyCell}>
                <Text style={styles.policyValue}>{employee.half_day_min_text}</Text>
                <Text style={styles.policyLabel}>Half day from</Text>
              </View>
            </View>
            <Text style={styles.policyHint}>
              Below {employee.half_day_min_text} is counted as Absent.
            </Text>
          </View>
        )}

        {/* Today card */}
        {today && (
          <View style={styles.todayCard}>
            <View style={styles.todayHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.todayLabel}>Today</Text>
                <Text style={styles.todayDate}>{today.date}</Text>
              </View>
              <View style={[styles.statusPill, { backgroundColor: todayStyle.bg }]}>
                <Ionicons name={todayStyle.icon} size={wp(3.4)} color={todayStyle.color} />
                <Text style={[styles.statusPillText, { color: todayStyle.color }]}>{today.status}</Text>
              </View>
            </View>

            <View style={styles.liveRow}>
              <View style={[styles.liveDot, { backgroundColor: today.is_punched_in ? "#2ecc71" : "#bbb" }]} />
              <Text style={styles.liveText}>{liveLabel}</Text>
            </View>

            <View style={styles.todayGrid}>
              <View style={styles.todayCell}>
                <Text style={styles.todayCellLabel}>Login</Text>
                <Text style={styles.todayCellValue}>{today.login_time}</Text>
              </View>
              <View style={styles.todayCell}>
                <Text style={styles.todayCellLabel}>Logout</Text>
                <Text style={styles.todayCellValue}>{today.logout_time}</Text>
              </View>
              <View style={styles.todayCell}>
                <Text style={styles.todayCellLabel}>Worked</Text>
                <Text style={[styles.todayCellValue, { color: COLORS.primary }]}>{today.today_working_text}</Text>
              </View>
            </View>

            <View style={styles.todayGrid}>
              <View style={styles.todayCell}>
                <Text style={styles.todayCellLabel}>Break allowed</Text>
                <Text style={styles.todayCellValue}>{fmtMin(today.break_allotted_minutes)}</Text>
              </View>
              <View style={styles.todayCell}>
                <Text style={styles.todayCellLabel}>Break taken</Text>
                <Text style={styles.todayCellValue}>{fmtMin(today.break_taken_minutes)}</Text>
              </View>
              <View style={styles.todayCell}>
                <Text style={styles.todayCellLabel}>Break left</Text>
                <Text style={styles.todayCellValue}>{fmtMin(today.break_remaining_minutes)}</Text>
              </View>
            </View>

            {today.late_minutes > 0 || today.permission_minutes > 0 ? (
              <View style={styles.chipRow}>
                {today.late_minutes > 0 ? (
                  <View style={[styles.tagChip, { backgroundColor: "#f39c1218" }]}>
                    <Ionicons name="time-outline" size={wp(3.2)} color="#d68910" />
                    <Text style={[styles.tagChipText, { color: "#d68910" }]}>Late {fmtMin(today.late_minutes)}</Text>
                  </View>
                ) : null}
                {today.permission_minutes > 0 ? (
                  <View style={[styles.tagChip, { backgroundColor: "#6d28d918" }]}>
                    <Ionicons name="hourglass-outline" size={wp(3.2)} color="#6d28d9" />
                    <Text style={[styles.tagChipText, { color: "#6d28d9" }]}>
                      Permission {fmtMin(today.permission_minutes)}
                    </Text>
                  </View>
                ) : null}
              </View>
            ) : null}
          </View>
        )}

        {/* Monthly stats grid */}
        {monthlyStats && (
          <>
            <View style={styles.statsGrid}>
              <StatChip label="Present" value={monthlyStats.present_days} color="#2ecc71" />
              <StatChip label="Absent" value={monthlyStats.absent_days} color="#e74c3c" />
              <StatChip label="Half day" value={monthlyStats.half_days} color="#e67e22" />
              <StatChip label="Late" value={monthlyStats.late_days} color="#f39c12" />
              <StatChip label="Leave" value={monthlyStats.leave_days} color="#9b59b6" />
              <StatChip label="Permission" value={monthlyStats.permission_days} color="#6d28d9" />
              <StatChip label="Holiday" value={monthlyStats.holiday_days} color="#3498db" />
              <StatChip label="Week off" value={monthlyStats.weekend_days} color="#7f8c8d" />
            </View>

            <View style={styles.totalsCard}>
              <View style={styles.totalsCell}>
                <Text style={styles.totalsValue}>{monthlyStats.total_worked_text}</Text>
                <Text style={styles.totalsLabel}>Total worked</Text>
              </View>
              <View style={styles.policyDivider} />
              <View style={styles.totalsCell}>
                <Text style={[styles.totalsValue, { color: "#1e8449" }]}>{monthlyStats.total_extra_text}</Text>
                <Text style={styles.totalsLabel}>Extra hours</Text>
              </View>
              <View style={styles.policyDivider} />
              <View style={styles.totalsCell}>
                <Text style={[styles.totalsValue, { color: "#d68910" }]}>{monthlyStats.total_late_text}</Text>
                <Text style={styles.totalsLabel}>Total late</Text>
              </View>
            </View>
          </>
        )}

        {/* Download button */}
        <Pressable
          disabled={downloadingPdf}
          style={[styles.downloadBtn, downloadingPdf && { opacity: 0.6 }]}
          onPress={handleDownloadPdf}
        >
          {downloadingPdf ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <>
              <Ionicons name="download-outline" size={wp(4.2)} color={COLORS.primary} />
              <Text style={styles.downloadBtnText}>Download PDF</Text>
            </>
          )}
        </Pressable>

               <View style={[styles.whHeader, { marginBottom: hp(1.2) }]}>
          <Text style={styles.whTitle}>Attendance Daily</Text>
          <View style={styles.rangePill}>
            <Text style={styles.rangeText}>{`${selectedMonthLabel} ${selectedYear}`}</Text>
          </View>
        </View>
      </>
    );
  }, [
    monthDropdownVisible,
    monthOptions,
    selectedMonth,
    selectedMonthLabel,
    yearDropdownVisible,
    yearOptions,
    selectedYear,
    employee,
    today,
    monthlyStats,
    downloadingPdf,
    handleDownloadPdf,
       weeks,
    weekIdx,
    currentWeek,
    weekRangeLabel,
    weekStats,
  ]);

  return (
    <View style={styles.container}>
      <CommonHeader title="Attendance Log" onBackPress={() => navigation.goBack()} />

      {loading && !refreshing && days.length === 0 ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : error ? (
        <View style={styles.centered}>
          <Ionicons name="alert-circle-outline" size={wp(12)} color="#E53935" />
          <Text style={styles.errorText}>{error}</Text>
          <Pressable style={styles.retryButton} onPress={loadAttendance}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={days}
          keyExtractor={keyExtractor}
          extraData={[requestMap, requestDetailMap, requestStatusListMap]}
          renderItem={renderDayRow}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={
            <View style={{ alignItems: "center", marginTop: hp(6) }}>
              <Ionicons name="calendar-outline" size={wp(16)} color="#ccc" />
              <Text style={styles.emptyText}>No attendance records found.</Text>
            </View>
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[COLORS.primary]}
              tintColor={COLORS.primary}
            />
          }
          contentContainerStyle={{ paddingHorizontal: wp(4), paddingBottom: hp(4), paddingTop: hp(1.5) }}
          initialNumToRender={10}
          maxToRenderPerBatch={8}
          windowSize={10}
          removeClippedSubviews={Platform.OS === "android"}
        />
      )}
      {/* <Modal
  visible={!!requestItem}
  transparent
  animationType="slide"
  onRequestClose={() => setRequestItem(null)}
>
  <KeyboardAvoidingView
    style={styles.modalOverlay}
    behavior={Platform.OS === "ios" ? "padding" : undefined}
  >
    <View style={styles.modalCard}>
      <View style={styles.modalHeader}>
        <Text style={styles.modalTitle}>Missed Punch Request</Text>
        <Pressable onPress={() => setRequestItem(null)}>
          <Ionicons name="close" size={wp(5.5)} color="#555" />
        </Pressable>
      </View>

      <Text style={styles.modalLabel}>Date</Text>
      <Text style={styles.modalValue}>
        {requestItem?.date} · {requestItem?.day}
      </Text>

      <Text style={styles.modalLabel}>Current status</Text>
      <Text style={styles.modalValue}>{requestItem?.status || "--"}</Text>

      <Text style={styles.modalLabel}>Reason</Text>
      <TextInput
        style={styles.modalInput}
        value={requestReason}
        onChangeText={setRequestReason}
        placeholder="Forgot to punch / technical issue..."
        placeholderTextColor="#aaa"
        multiline
      />

      <Pressable
        disabled={submittingRequest}
        style={[styles.modalSubmit, submittingRequest && { opacity: 0.6 }]}
        onPress={handleSubmitRequest}
      >
        {submittingRequest ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <Text style={styles.modalSubmitText}>Submit Request</Text>
        )}
      </Pressable>
    </View>
  </KeyboardAvoidingView>
</Modal> */}



{requestItem ? (
  <Modal
    visible
    transparent
    animationType="fade"
    statusBarTranslucent
    onRequestClose={() => setRequestItem(null)}
  >
    <KeyboardAvoidingView
  style={{ flex: 1 }}
  behavior={Platform.OS === "ios" ? "padding" : "height"}
>
    <View style={styles.mpOverlay}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => setRequestItem(null)} />

      <View style={styles.mpCard}>
        <ScrollView
  style={{ flexGrow: 0 }}
  keyboardShouldPersistTaps="handled"
  keyboardDismissMode="on-drag"
  showsVerticalScrollIndicator={false}
  nestedScrollEnabled={true}
  contentContainerStyle={{ paddingBottom: 40 }}
>
          <View style={styles.mpTitleRow}>
            <Text style={styles.mpTitle}>{requestItem?.date}</Text>
            <Text style={styles.mpDay}>{requestItem?.day}</Text>
            <Text style={styles.mpDay}>{requestItem?.worked}</Text>
            <Pressable onPress={() => setRequestItem(null)} hitSlop={10}>
              <Ionicons name="close" size={wp(5.5)} color="#555" />
            </Pressable>
          </View>

          {requestItem?.status?.toLowerCase().includes("present") ? (
            <View style={styles.mpStatusRow}>
              <Text style={styles.mpStatusLabel}>Current status :</Text>
              <Text style={styles.mpStatusValue}>{requestItem?.status}</Text>
            </View>
          ) : null}

          <View style={styles.mpBox}>
            <View style={styles.mpBoxHeader}>
              <Text style={styles.mpBoxTitle}>Punches</Text>
              {editMode ? (
  <Pressable
    hitSlop={10}
    onPress={() => {
      setEditMode(false);
      setTargetIdx("new");
      setPickerField(null);
      setForm({ punchIn: "", punchOut: "", breakIn: "", breakOut: "" });
      setFormError(null);
    }}
    style={styles.mpEditPill}
  >
    <Ionicons name="close" size={wp(3.6)} color="#fff" />
    <Text style={styles.mpEditPillText}>Cancel</Text>
  </Pressable>
) : (
  <Pressable style={styles.mpEditPill} hitSlop={10} onPress={startAdd}>
    <Ionicons name="add-circle-outline" size={wp(3.6)} color="#fff" />
    <Text style={styles.mpEditPillText}>Add punch</Text>
  </Pressable>
)}
            </View>

            {(requestItem?.punches || []).length === 0 ? (
              <Text style={styles.mpEmpty}>No punches recorded</Text>
            ) : (
              (requestItem?.punches || []).map((p, i) => (
                <View
                  key={`mp-${i}`}
                  style={[
                    styles.mpRow,
                    editMode && targetIdx === i && { borderWidth: 1, borderColor: COLORS.primary },
                  ]}
                >
                  <Text style={styles.mpRowNo}>{p.no || i + 1}</Text>
                  <Text style={styles.mpTimes}>
                    {p.in}
                    {"   →   "}
                    <Text style={p.missing && styles.mpMissing}>
                      {p.missing ? "Missing" : p.out}
                    </Text>
                                   </Text>

                  {(() => {
                    const st = getPunchReqStatus(requestItem?.date, i);

                    if (p.edited || st === "approved")
                      return (
                        <Text style={[styles.miniTag, { color: "#6d28d9", marginLeft: wp(2) }]}>
                          Edited
                        </Text>
                      );

                    if (st === "pending")
                      return (
                        <Text style={[styles.miniTag, { color: "#d68910", marginLeft: wp(2) }]}>
                          Pending
                        </Text>
                      );

                    return (
                      <Pressable hitSlop={10} onPress={() => startEdit(i)} style={styles.mpRowEdit}>
                        <Ionicons name="create-outline" size={wp(4.5)} color={COLORS.primary} />
                      </Pressable>
                    );
                  })()}
                </View>
              ))
            )}
            {/* Show new punch as the last row */}
{editMode && targetIdx === "new" && (
  <View style={[styles.mpRow, { borderWidth: 1, borderColor: COLORS.primary }]}>
    <Text style={styles.mpRowNo}>
      {(requestItem?.punches || []).length + 1}
    </Text>

    <Text style={styles.mpTimes}>
      {form.punchIn || "Select punch in"}
      {"   →   "}
      {form.punchOut || "Select punch out"}
    </Text>

    <Ionicons
      name="add-circle-outline"
      size={wp(4.5)}
      color={COLORS.primary}
    />
  </View>
)}
          </View>

          {editMode ? (
            <>
              <View style={styles.mpFormRow}>
                <View style={styles.mpField}>
                  <Text style={styles.mpLabel}>Punch In</Text>
                  <Pressable style={[styles.mpInput, errAbout("punch in", "overlaps") && styles.mpInputError]} onPress={() => setPickerField("punchIn")}>
                    <Text style={{ color: form.punchIn ? "#222" : "#aaa" }}>
                      {form.punchIn || "09:00 AM"}
                    </Text>
                  </Pressable>
                </View>
                <View style={styles.mpField}>
                  <Text style={styles.mpLabel}>Punch Out</Text>
                  {/* <Pressable style={styles.mpInput} onPress={() => setPickerField("punchOut")}> */}
                  <Pressable style={[styles.mpInput, errAbout("punch out", "overlaps") && styles.mpInputError]} onPress={() => setPickerField("punchOut")}>
                    <Text style={{ color: form.punchOut ? "#222" : "#aaa" }}>
                      {form.punchOut || "06:00 PM"}
                    </Text>
                  </Pressable>
                </View>
              </View>

              {/* <View style={styles.mpFormRow}>
                <View style={styles.mpField}>
                  <Text style={styles.mpLabel}>Break In</Text>
                  <Pressable style={[styles.mpInput, errAbout("break in") && styles.mpInputError]} onPress={() => setPickerField("breakIn")}>

                    <Text style={{ color: form.breakIn ? "#222" : "#aaa" }}>
                      {form.breakIn || "01:00 PM"}
                    </Text>
                  </Pressable>
                </View>
                <View style={styles.mpField}>
                  <Text style={styles.mpLabel}>Break Out</Text>
                  <Pressable style={[styles.mpInput, errAbout("break out") && styles.mpInputError]} onPress={() => setPickerField("breakOut")}>
                    <Text style={{ color: form.breakOut ? "#222" : "#aaa" }}>
                      {form.breakOut || "01:30 PM"}
                    </Text>
                  </Pressable>
                </View>
              </View> */}
              <View style={styles.mpFormRow}>
  <View style={styles.mpField}>
    <Text style={styles.mpLabel}>Break In</Text>
    <Pressable
      style={[styles.mpInput, styles.mpInputRow, errAbout("break in") && styles.mpInputError]}
      onPress={() => setPickerField("breakIn")}
    >
      <Text style={{ color: form.breakIn ? "#222" : "#aaa" }}>
        {form.breakIn || "01:00 PM"}
      </Text>
      {form.breakIn ? (
        <Pressable hitSlop={10} onPress={() => clearField("breakIn")}>
          <Ionicons name="close-circle" size={wp(4.5)} color="#999" />
        </Pressable>
      ) : null}
    </Pressable>
  </View>

  <View style={styles.mpField}>
    <Text style={styles.mpLabel}>Break Out</Text>
    <Pressable
      style={[styles.mpInput, styles.mpInputRow, errAbout("break out") && styles.mpInputError]}
      onPress={() => setPickerField("breakOut")}
    >
      <Text style={{ color: form.breakOut ? "#222" : "#aaa" }}>
        {form.breakOut || "01:30 PM"}
      </Text>
      {form.breakOut ? (
        <Pressable hitSlop={10} onPress={() => clearField("breakOut")}>
          <Ionicons name="close-circle" size={wp(4.5)} color="#999" />
        </Pressable>
      ) : null}
    </Pressable>
  </View>
</View>

              {pickerField ? (
                <DateTimePicker
                  value={parseTime(form[pickerField])}
                  mode="time"
                  is24Hour={false}
                  display={Platform.OS === "ios" ? "spinner" : "default"}
                  onChange={onTimeChange}
                />
              ) : null}
<Text style={styles.mpLabel}>Reason</Text>
{/* <TextInput
  style={[styles.mpReason, errAbout("reason") && styles.mpInputError]}
  value={requestReason}
  onChangeText={(t) => {
    setRequestReason(t);
    setFormError(null);
  }}
  placeholder="Forgot to punch / technical issue..."
  placeholderTextColor="#aaa"
  multiline
/> */}
<TextInput
  style={[
    styles.mpReason,
    errAbout("reason") && styles.mpInputError,
    {
      color: "#222222",
      backgroundColor: "#FFFFFF",
      fontSize: 14,
      textAlignVertical: "top",
    },
  ]}
  value={requestReason}
  onChangeText={(t) => {
    setRequestReason(t);
    setFormError(null);
  }}
  placeholder="Forgot to punch / technical issue..."
  placeholderTextColor="#999999"
  multiline={true}
  editable={true}
  selectionColor="#963879"
/>

              <Text style={styles.mpLabel}>Proof</Text>
              {proof ? (
                <View style={styles.mpProofWrap}>
                  <Image source={{ uri: proof.uri }} style={styles.mpProofImg} />
                  <Pressable style={styles.mpProofRemove} onPress={() => setProof(null)}>
                    <Ionicons name="close" size={wp(3.8)} color="#fff" />
                  </Pressable>
                </View>
              ) : (
                <Pressable style={[styles.mpProofBtn, errAbout("proof") && { borderColor: "#d32f2f" }]} onPress={pickProof}>
                  <Ionicons name="image-outline" size={wp(5)} color={COLORS.primary} />
                  <Text style={styles.mpProofBtnText}>Upload proof image</Text>
                </Pressable>
              )}
{formError ? (
  <View style={styles.mpErrorBox}>
    <Ionicons name="alert-circle" size={wp(4)} color="#d32f2f" />
    <Text style={styles.mpErrorText}>{formError}</Text>
  </View>
) : null}

<Pressable
  disabled={submittingRequest}
  style={[styles.mpSubmit, submittingRequest && { opacity: 0.6 }]}
  onPress={handleSubmitRequest}
>
              
                {submittingRequest ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.mpSubmitText}>Submit Request</Text>
                )}
              </Pressable>
            </>
          ) : null}
        </ScrollView>
      </View>
    </View>
  </KeyboardAvoidingView>
  </Modal>
) : null}

{viewRequest ? (
  <Modal
    visible
    transparent
    animationType="fade"
    statusBarTranslucent
    onRequestClose={() => setViewRequest(null)}
  >
    <View style={styles.mpOverlay}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => setViewRequest(null)} />

      <View style={styles.mpCard}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.mpTitleRow}>
            <Text style={styles.mpTitle}>{viewRequest._date}</Text>
            <Text style={styles.mpDay}>{viewRequest._day}</Text>
            <Pressable onPress={() => setViewRequest(null)} hitSlop={10}>
              <Ionicons name="close" size={wp(5.5)} color="#555" />
            </Pressable>
          </View>



          {viewRequest._status === "approved" ? (
            <View style={styles.approvedPill}>
              <Ionicons name="checkmark-circle-outline" size={wp(3.5)} color="#1e8449" />
              <Text style={styles.approvedPillText}>Approved</Text>
            </View>
          ) : viewRequest._status === "rejected" ? (
            <View style={styles.rejectedPill}>
              <Ionicons name="close-circle-outline" size={wp(3.5)} color="#c0392b" />
              <Text style={styles.rejectedPillText}>Rejected</Text>
            </View>
          ) : (
            <View style={styles.pendingPill}>
              <Ionicons name="time-outline" size={wp(3.5)} color="#d68910" />
              <Text style={styles.pendingPillText}>Pending approval</Text>
            </View>
          )}

          <Text style={styles.mpLabel}>Request type</Text>
          <Text style={styles.vrValue}>
           {viewRequest.requestType?.toUpperCase() || "--"}
          </Text>

          <View style={styles.mpFormRow}>
            <View style={styles.mpField}>
              <Text style={styles.mpLabel}>Punch In</Text>
              <Text style={styles.vrValue}>
                 {viewRequest.requested?.punchIn || "--"}
              </Text>
            </View>
            <View style={styles.mpField}>
              <Text style={styles.mpLabel}>Punch Out</Text>
              <Text style={styles.vrValue}>
                {viewRequest.requested?.punchOut || "--"}
              </Text>
            </View>
          </View>

          <View style={styles.mpFormRow}>
            <View style={styles.mpField}>
              <Text style={styles.mpLabel}>Break In</Text>
              <Text style={styles.vrValue}>
                {viewRequest.requested?.breakIn || "--"}
              </Text>
            </View>
            <View style={styles.mpField}>
              <Text style={styles.mpLabel}>Break Out</Text>
              <Text style={styles.vrValue}>
                {viewRequest.requested?.breakOut || "--"}
              </Text>
            </View>
          </View>

          <Text style={styles.mpLabel}>Reason</Text>
          <Text style={styles.vrValue}>{viewRequest.reason || "--"}</Text>

          {viewRequest.proofImage ? (
  <Image
    source={{ uri: viewRequest.proofImage }}
    style={styles.vrProof}
    resizeMode="contain"
    onError={(e) =>
      console.log("Proof image error:", e.nativeEvent)
    }
  />
) : (
  <Text style={styles.vrValue}>No proof uploaded</Text>
)}

          {viewRequest._status === "rejected" ? (
            <>
              {viewRequest.rejectReason || viewRequest.reject_reason || viewRequest.remarks ? (
                <>
                  <Text style={styles.mpLabel}>Manager remarks</Text>
                  <Text style={styles.vrValue}>
                    {viewRequest.rejectReason || viewRequest.reject_reason || viewRequest.remarks}
                  </Text>
                </>
              ) : null}

              <Pressable
                style={styles.mpSubmit}
                onPress={() => {
                  const it = viewRequest._item;
                  setViewRequest(null);
                  setRequestReason("");
                  setProof(null);
                  setEditMode(false);
                  setPickerField(null);
                  setRequestItem(it);
                }}
              >
                <Text style={styles.mpSubmitText}>Request Again</Text>
              </Pressable>
            </>
          ) : null}
        </ScrollView>
      </View>
    </View>
  </Modal>
) : null}
    </View>
    
  );
}

// small presentational helper for the stats grid
const StatChip = ({ label, value, color, small }) => (
  <View style={[styles.statChip, small && styles.statChipSmall]}>
    <Text style={[styles.statChipValue, { color }]}>{value ?? 0}</Text>
    <Text style={styles.statChipLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F8FA" },
  centered: { flex: 1, justifyContent: "center", alignItems: "center", paddingTop: hp(10) },
  errorText: { color: "#E53935", fontSize: wp(3.6), marginTop: hp(1), marginBottom: hp(1.5) },
  retryButton: {
    paddingVertical: hp(1),
    paddingHorizontal: wp(6),
    backgroundColor: COLORS.primary,
    borderRadius: wp(20),
  },
  retryText: { color: "#fff", fontWeight: "700" },
  emptyText: { textAlign: "center", color: "#999", marginTop: hp(1.5), fontFamily: "Poppins_500Medium" },

  // ---- selector row ----
  selectorRow: { flexDirection: "row", marginTop: hp(1) },
  selectorBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.primary,
    paddingVertical: hp(1.2),
    paddingHorizontal: wp(3.5),
    borderRadius: wp(4),
  },
  selectorBtnText: {
    color: "#fff",
    fontSize: wp(3.6),
    fontFamily: "Poppins_600SemiBold",
    marginHorizontal: wp(2),
    flex: 1,
    textAlign: "center",
  },

  // ---- shift / policy card ----
  empCard: {
    backgroundColor: "#fff",
    borderRadius: wp(4),
    padding: wp(4),
    marginTop: hp(2),
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  empTop: { flexDirection: "row", alignItems: "center" },
  empLabel: { fontSize: wp(2.6), color: "#999", fontFamily: "Poppins_400Regular" },
  empShift: { fontSize: wp(3.6), color: "#222", fontFamily: "Poppins_600SemiBold" },
  policyRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: hp(1.5),
    paddingTop: hp(1.3),
    borderTopWidth: 1,
    borderTopColor: "#F2F2F2",
  },
  policyCell: { flex: 1, alignItems: "center" },
  policyValue: { fontSize: wp(3.6), color: COLORS.primary, fontFamily: "Poppins_700Bold" },
  policyLabel: { fontSize: wp(2.5), color: "#888", fontFamily: "Poppins_400Regular", marginTop: 2 },
  policyDivider: { width: 1, height: wp(8), backgroundColor: "#EEE" },
  policyHint: {
    fontSize: wp(2.4),
    color: "#999",
    fontFamily: "Poppins_400Regular",
    textAlign: "center",
    marginTop: hp(1),
  },

  // ---- today card ----
  todayCard: {
    backgroundColor: "#fff",
    borderRadius: wp(4),
    padding: wp(4),
    marginTop: hp(1.8),
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  todayHeader: { flexDirection: "row", alignItems: "center" },
  todayLabel: { fontSize: wp(2.6), color: "#999", fontFamily: "Poppins_400Regular" },
  todayDate: { fontSize: wp(3.6), color: "#222", fontFamily: "Poppins_600SemiBold" },
  liveRow: { flexDirection: "row", alignItems: "center", marginTop: hp(0.8) },
  liveDot: { width: wp(2), height: wp(2), borderRadius: wp(1) },
  liveText: { marginLeft: wp(1.8), fontSize: wp(3), color: "#555", fontFamily: "Poppins_500Medium" },
  todayGrid: {
    flexDirection: "row",
    marginTop: hp(1.4),
    paddingTop: hp(1.2),
    borderTopWidth: 1,
    borderTopColor: "#F2F2F2",
  },
  todayCell: { flex: 1, alignItems: "center" },
  todayCellLabel: { fontSize: wp(2.5), color: "#999", fontFamily: "Poppins_400Regular" },
  todayCellValue: { fontSize: wp(3.3), color: "#222", fontFamily: "Poppins_600SemiBold", marginTop: 2 },

  // ---- monthly stats ----
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: hp(2),
  },
  statChip: {
    width: "23.5%",
    backgroundColor: "#fff",
    borderRadius: wp(3),
    paddingVertical: hp(1.4),
    alignItems: "center",
    marginBottom: hp(1.2),
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
  },
  statChipValue: { fontSize: wp(4.4), fontFamily: "Poppins_700Bold", marginTop: 2 },
  statChipLabel: { fontSize: wp(2.4), color: "#777", fontFamily: "Poppins_400Regular", marginTop: 2, textAlign: "center" },

  totalsCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: wp(4),
    paddingVertical: hp(1.6),
    marginBottom: hp(1.5),
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
  },
  totalsCell: { flex: 1, alignItems: "center" },
  totalsValue: { fontSize: wp(3.8), color: "#222", fontFamily: "Poppins_700Bold" },
  totalsLabel: { fontSize: wp(2.5), color: "#888", fontFamily: "Poppins_400Regular", marginTop: 2 },

  // ---- download button ----
  downloadBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    borderWidth: wp(0.4),
    borderColor: COLORS.primary,
    borderRadius: wp(3),
    paddingVertical: hp(1.4),
    marginTop: hp(0.5),
    marginBottom: hp(2),
  },
  downloadBtnText: {
    color: COLORS.primary,
    fontFamily: "Poppins_600SemiBold",
    fontSize: wp(3.4),
    marginLeft: wp(2),
  },

  sectionTitleRow: { flexDirection: "row", alignItems: "center", marginBottom: hp(1) },
  sectionTitle: { fontSize: wp(3.6), fontFamily: "Poppins_600SemiBold", color: "#333" },

  // ---- day card ----
  dayRow: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: wp(3),
    marginBottom: hp(1.2),
    overflow: "hidden",
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
  },
  dayAccent: { width: wp(1.2) },
  dayContent: { flex: 1, padding: wp(3.5) },
  dayTopRow: { flexDirection: "row", alignItems: "center" },
  dayDateBadge: {
    width: wp(13),
    height: wp(13),
    borderRadius: wp(2.5),
    backgroundColor: "#F7F8FA",
    alignItems: "center",
    justifyContent: "center",
  },
  dayNumber: { fontSize: wp(4.2), fontFamily: "Poppins_700Bold", color: "#222" },
  dayMonth: { fontSize: wp(2.4), fontFamily: "Poppins_500Medium", color: "#999", marginTop: -2 },
  dayName: { fontSize: wp(3.2), fontFamily: "Poppins_600SemiBold", color: "#444", marginBottom: hp(0.5) },

  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: wp(2.4),
    paddingVertical: hp(0.5),
    borderRadius: wp(4),
  },
  statusPillText: { fontSize: wp(2.7), fontFamily: "Poppins_600SemiBold", marginLeft: wp(1) },

  workedBox: { alignItems: "flex-end", marginLeft: wp(2) },
  workedLabel: { fontSize: wp(2.4), color: "#999", fontFamily: "Poppins_400Regular" },
  workedValue: { fontSize: wp(4), color: "#222", fontFamily: "Poppins_700Bold" },

  chipRow: { flexDirection: "row", flexWrap: "wrap", marginTop: hp(1) },
  tagChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: wp(2.2),
    paddingVertical: hp(0.4),
    borderRadius: wp(4),
    marginRight: wp(2),
    marginTop: hp(0.4),
  },
  mpInputRow: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
},
  tagChipText: { fontSize: wp(2.6), fontFamily: "Poppins_600SemiBold", marginLeft: wp(1) },

  detailBox: {
    backgroundColor: "#F7F8FA",
    borderRadius: wp(2.5),
    padding: wp(2.8),
    marginTop: hp(1.2),
  },
  detailTitle: {
    fontSize: wp(2.5),
    color: "#888",
    fontFamily: "Poppins_600SemiBold",
    marginBottom: hp(0.6),
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  punchRow: { flexDirection: "row", alignItems: "center", paddingVertical: hp(0.6) },
  punchIndex: {
    width: wp(5),
    height: wp(5),
    borderRadius: wp(2.5),
    backgroundColor: "#E8EAF0",
    alignItems: "center",
    justifyContent: "center",
    marginRight: wp(2),
  },
  punchIndexText: { fontSize: wp(2.4), color: "#555", fontFamily: "Poppins_600SemiBold" },
  punchTimes: { flex: 1, flexDirection: "row", alignItems: "center", flexWrap: "wrap" },
  punchTime: { fontSize: wp(3), color: "#222", fontFamily: "Poppins_600SemiBold", marginLeft: wp(1) },
  punchMissing: { color: "#e74c3c" },
  punchHours: { fontSize: wp(3), color: "#555", fontFamily: "Poppins_500Medium" },
  miniTag: { fontSize: wp(2.2), fontFamily: "Poppins_600SemiBold" },

  breakRow: { flexDirection: "row", alignItems: "center", paddingVertical: hp(0.5) },
  breakTime: { flex: 1, fontSize: wp(3), color: "#444", fontFamily: "Poppins_500Medium", marginLeft: wp(2) },
  breakDur: { fontSize: wp(3), color: "#b9770e", fontFamily: "Poppins_600SemiBold" },
  punchHeaderRow: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  marginBottom: hp(0.8),
},

regularizeBtn: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: COLORS.primary,
  paddingVertical: hp(0.7),
  paddingHorizontal: wp(2.5),
  borderRadius: wp(2),
},

regularizeBtnText: {
  color: "#fff",
  fontSize: wp(2.5),
  fontFamily: "Poppins_600SemiBold",
  marginLeft: wp(1),
},

  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: hp(1.2),
    paddingTop: hp(1),
    borderTopWidth: 1,
    borderTopColor: "#F2F2F2",
  },
  mpEditBtn: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: COLORS.primary,
  paddingVertical: hp(0.6),
  paddingHorizontal: wp(3),
  borderRadius: wp(5),
},
mpEditBtnText: {
  color: "#fff",
  fontSize: wp(2.8),
  fontFamily: "Poppins_600SemiBold",
  marginLeft: wp(1),
},
  summaryCell: { flex: 1, alignItems: "center" },
  summaryLabel: { fontSize: wp(2.4), color: "#999", fontFamily: "Poppins_400Regular" },
  summaryValue: { fontSize: wp(3.2), color: "#222", fontFamily: "Poppins_600SemiBold", marginTop: 1 },
  summaryDivider: { width: 1, height: wp(6), backgroundColor: "#F0F0F0" },

  noteText: { fontSize: wp(2.4), color: "#a0a0a0", fontFamily: "Poppins_400Regular", marginTop: hp(0.8), fontStyle: "italic" },
  noPunchText: { fontSize: wp(2.9), color: "#bbb", fontFamily: "Poppins_400Regular", marginTop: hp(1) },

  regularizeFooterBtn: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  alignSelf: "flex-end",
  backgroundColor: COLORS.primary,
  paddingVertical: hp(0.8),
  paddingHorizontal: wp(3),
  borderRadius: wp(2),
  marginTop: hp(1.2),
},
mpRowEdit: { padding: wp(1.5), marginLeft: wp(2) },
modalOverlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.45)" },
modalCard: {
  backgroundColor: "#fff",
  borderTopLeftRadius: wp(5),
  borderTopRightRadius: wp(5),
  padding: wp(5),
},
modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: hp(1.5) },
modalTitle: { fontSize: wp(4.2), fontFamily: "Poppins_700Bold", color: "#222" },
modalLabel: { fontSize: wp(2.8), color: "#999", fontFamily: "Poppins_400Regular", marginTop: hp(1) },
modalValue: { fontSize: wp(3.6), color: "#222", fontFamily: "Poppins_600SemiBold" },
modalInput: {
  borderWidth: 1,
  borderColor: "#E3E3E3",
  borderRadius: wp(2.5),
  padding: wp(3),
  minHeight: hp(10),
  textAlignVertical: "top",
  marginTop: hp(0.6),
  fontFamily: "Poppins_500Medium",
  color: "#222",
},
statusRow: {
  flexDirection: "row",
  alignItems: "center",
  flexWrap: "wrap",
  marginTop: hp(1),
},
statusLabel: {
  fontSize: wp(3.2),
  color: "#999",
  fontFamily: "Poppins_400Regular",
  marginRight: wp(1.5),
},
statusValue: {
  flexShrink: 1,
  fontSize: wp(3.4),
  color: "#222",
  fontFamily: "Poppins_600SemiBold",
},
modalSubmit: {
  backgroundColor: COLORS.primary,
  borderRadius: wp(3),
  paddingVertical: hp(1.5),
  alignItems: "center",
  marginTop: hp(2),
},
mpOverlay: {
  flex: 1,
  justifyContent: "center",
  alignItems: "center",
  backgroundColor: "rgba(0,0,0,0.45)",
  paddingHorizontal: wp(5),
},
mpCard: { width: "100%", backgroundColor: "#fff", borderRadius: wp(4), padding: wp(5) },
mpTitleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
mpTitle: { fontSize: wp(4.2), fontFamily: "Poppins_700Bold", color: "#222" },
mpDay: { fontSize: wp(3.6), fontFamily: "Poppins_600SemiBold", color: "#444" },

mpStatusRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", marginTop: hp(1) },
mpStatusLabel: { fontSize: wp(3.2), color: "#999", fontFamily: "Poppins_400Regular", marginRight: wp(1.5) },
mpStatusValue: { flexShrink: 1, fontSize: wp(3.4), color: "#222", fontFamily: "Poppins_600SemiBold" },

mpBox: {
  borderWidth: 1,
  borderColor: "#ECECEC",
  borderRadius: wp(3),
  backgroundColor: "#FAFAFB",
  padding: wp(3),
  marginTop: hp(1.5),
},
mpBoxHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: hp(0.8) },
mpBoxTitle: { fontSize: wp(3.2), fontFamily: "Poppins_600SemiBold", color: "#555" },
mpEditBtn: {
  width: wp(6.5),
  height: wp(6.5),
  borderRadius: wp(3.25),
  backgroundColor: COLORS.primary,
  alignItems: "center",
  justifyContent: "center",
},
mpRow: {
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: "#fff",
  borderRadius: wp(2),
  paddingVertical: hp(0.9),
  paddingHorizontal: wp(2.5),
  marginTop: hp(0.6),
},
mpRowNo: { width: wp(5), fontSize: wp(3), color: "#999", fontFamily: "Poppins_600SemiBold" },
mpTimes: { flex: 1, fontSize: wp(3.2), color: "#222", fontFamily: "Poppins_600SemiBold" },
mpMissing: { color: "#e74c3c" },
mpEditWrap: { flex: 1, flexDirection: "row", alignItems: "center" },
mpInput: {
  flex: 1,
  borderWidth: 1,
  borderColor: "#E3E3E3",
  borderRadius: wp(2),
  paddingVertical: hp(0.5),
  paddingHorizontal: wp(2),
  fontSize: wp(3),
  color: "#222",
  fontFamily: "Poppins_500Medium",
},
mpTo: { marginHorizontal: wp(1.5), fontSize: wp(2.8), color: "#999" },
mpEmpty: { fontSize: wp(3), color: "#aaa", fontFamily: "Poppins_400Regular" },

mpLabel: { fontSize: wp(2.8), color: "#999", fontFamily: "Poppins_400Regular", marginTop: hp(1.5) },
mpReason: {
  borderWidth: 1,
  borderColor: "#E3E3E3",
  borderRadius: wp(2.5),
  padding: wp(3),
  minHeight: hp(9),
  textAlignVertical: "top",
  marginTop: hp(0.6),
  fontFamily: "Poppins_500Medium",
  color: "#222",
},
mpSubmit: {
  backgroundColor: COLORS.primary,
  borderRadius: wp(3),
  paddingVertical: hp(1.5),
  alignItems: "center",
  marginTop: hp(2),
},
mpEditPill: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  alignSelf: "center",
  backgroundColor: COLORS.primary,
  paddingVertical: hp(0.7),
  paddingHorizontal: wp(3.5),
  borderRadius: wp(5),
},
mpEditPillText: {
  color: "#fff",
  fontSize: wp(3),
  fontFamily: "Poppins_600SemiBold",
  marginLeft: wp(1.2),
},
mpSubmitText: { color: "#fff", fontFamily: "Poppins_600SemiBold", fontSize: wp(3.6) },
modalSubmitText: { color: "#fff", fontFamily: "Poppins_600SemiBold", fontSize: wp(3.6) },
mpCard: {
  width: "100%",
  maxHeight: hp(88),
  backgroundColor: "#fff",
  borderRadius: wp(4),
  padding: wp(5),
},
mpFormRow: { flexDirection: "row", marginTop: hp(1.2) },
mpField: { flex: 1, marginRight: wp(2) },
mpLabel: {
  fontSize: wp(2.8),
  color: "#999",
  fontFamily: "Poppins_400Regular",
  marginTop: hp(1.2),
  marginBottom: hp(0.4),
},
mpInput: {
  borderWidth: 1,
  borderColor: "#E3E3E3",
  borderRadius: wp(2.5),
  paddingVertical: hp(1),
  paddingHorizontal: wp(3),
  fontSize: wp(3.2),
  color: "#222",
  fontFamily: "Poppins_500Medium",
},
mpReason: {
  minHeight: 90,
  borderWidth: 1,
  borderColor: "#DDDDDD",
  borderRadius: 10,
  padding: 12,
  color: "#222222",
  backgroundColor: "#FFFFFF",
  fontSize: 14,
  textAlignVertical: "top",
},
mpProofBtn: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  borderWidth: 1,
  borderStyle: "dashed",
  borderColor: COLORS.primary,
  borderRadius: wp(2.5),
  paddingVertical: hp(1.6),
},
mpProofBtnText: {
  marginLeft: wp(2),
  color: COLORS.primary,
  fontSize: wp(3.2),
  fontFamily: "Poppins_600SemiBold",
},
mpProofWrap: { width: wp(28), height: wp(28) },
mpProofImg: { width: "100%", height: "100%", borderRadius: wp(2.5) },
mpProofRemove: {
  position: "absolute",
  top: -wp(2),
  right: -wp(2),
  width: wp(6),
  height: wp(6),
  borderRadius: wp(3),
  backgroundColor: "#e74c3c",
  alignItems: "center",
  justifyContent: "center",
},
pendingPill: {
  flexDirection: "row",
  alignItems: "center",
  alignSelf: "flex-end",
  backgroundColor: "#f39c1218",
  paddingVertical: hp(0.8),
  paddingHorizontal: wp(3),
  borderRadius: wp(2),
  marginTop: hp(1.2),
},
pendingPillText: {
  color: "#d68910",
  fontSize: wp(2.8),
  fontFamily: "Poppins_600SemiBold",
  marginLeft: wp(1),
},
approvedPill: {
  flexDirection: "row",
  alignItems: "center",
  alignSelf: "flex-end",
  backgroundColor: "#2ecc7118",
  paddingVertical: hp(0.8),
  paddingHorizontal: wp(3),
  borderRadius: wp(2),
  marginTop: hp(1.2),
},
approvedPillText: {
  color: "#1e8449",
  fontSize: wp(2.8),
  fontFamily: "Poppins_600SemiBold",
  marginLeft: wp(1),
},

rejectedPill: {
  flexDirection: "row",
  alignItems: "center",
  alignSelf: "flex-end",
  backgroundColor: "#e74c3c18",
  paddingVertical: hp(0.8),
  paddingHorizontal: wp(3),
  borderRadius: wp(2),
  marginTop: hp(1.2),
},
rejectedPillText: {
  color: "#c0392b",
  fontSize: wp(2.8),
  fontFamily: "Poppins_600SemiBold",
  marginLeft: wp(1),
},
vrValue: {
  fontSize: wp(3.4),
  color: "#222",
  fontFamily: "Poppins_600SemiBold",
  marginTop: hp(0.3),
},
vrProof: {
  width: "100%",
  height: hp(22),
  borderRadius: wp(2.5),
  marginTop: hp(0.6),
  resizeMode: "contain",
  backgroundColor: "#F7F8FA",
},
mpInputError: {
  borderColor: "#d32f2f",
  backgroundColor: "#d32f2f0A",
},
mpErrorBox: {
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: "#d32f2f12",
  borderWidth: 1,
  borderColor: "#d32f2f55",
  borderRadius: wp(2.5),
  paddingVertical: hp(1),
  paddingHorizontal: wp(3),
  marginTop: hp(1.8),
},
mpErrorText: {
  flex: 1,
  marginLeft: wp(2),
  color: "#d32f2f",
  fontSize: wp(3),
  fontFamily: "Poppins_500Medium",
},
pillRow: {
  flexDirection: "row",
  flexWrap: "wrap",
  justifyContent: "flex-end",
},
smallPill: {
  paddingVertical: hp(0.5),
  paddingHorizontal: wp(2.4),
  marginLeft: wp(2),
},
smallPillText: {
  fontSize: wp(2.4),
},
  // ---- Working hours chart ----
  whCard: {
    backgroundColor: "#fff",
    borderRadius: wp(4),
    padding: wp(4),
    marginTop: hp(2),
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  whHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  whTitle: { fontSize: wp(4), fontFamily: "Poppins_700Bold", color: "#222" },
  whSub: { fontSize: wp(3), fontFamily: "Poppins_400Regular", color: "#999" },
  rangePill: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E6E1E4",
    borderRadius: wp(2),
    paddingVertical: hp(0.5),
    paddingHorizontal: wp(2),
  },
  rangeText: {
    fontSize: wp(2.8),
    fontFamily: "Poppins_500Medium",
    color: "#444",
    marginHorizontal: wp(1.5),
  },
  whStatsBox: {
    backgroundColor: "#FBF8FA",
    borderRadius: wp(3),
    padding: wp(3),
    marginTop: hp(1.5),
  },
  whStatRow: { flexDirection: "row", alignItems: "center", paddingVertical: hp(0.4) },
  whStatLabel: { fontSize: wp(3), color: "#777", fontFamily: "Poppins_400Regular", marginLeft: wp(2) },
  whStatValue: { fontSize: wp(3.2), color: "#222", fontFamily: "Poppins_700Bold", marginLeft: wp(1.5) },
  whPlotWrap: { flexDirection: "row", marginTop: hp(2.5) },
  whTick: { position: "absolute", left: 0, fontSize: wp(2.4), color: "#aaa", fontFamily: "Poppins_400Regular" },
  whGrid: { position: "absolute", left: 0, right: 0, height: 1, backgroundColor: "#F0ECEE" },
  whBarsRow: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    flexDirection: "row",
  },
  whBarCell: { flex: 1, height: CHART_H, alignItems: "center", justifyContent: "flex-end" },
  whBar: { width: BAR_W, borderRadius: BAR_W / 2 },
  whBarLabel: {
    position: "absolute",
    width: LABEL_W,
    height: hp(2.4),
    lineHeight: hp(2.4),
    left: (BAR_W - LABEL_W) / 2,
    top: (CHART_H - hp(2.4)) / 2,
    textAlign: "center",
    fontSize: wp(2.5),
    fontFamily: "Poppins_600SemiBold",
    transform: [{ rotate: "-90deg" }],
  },
  whDaysRow: { flexDirection: "row", marginTop: hp(1) },
  whDaysInner: { flex: 1, flexDirection: "row" },
  whDayText: {
    flex: 1,
    textAlign: "center",
    fontSize: wp(2.8),
    color: "#777",
    fontFamily: "Poppins_500Medium",
  },

  // ---- Total attendance ----
  taCard: {
    backgroundColor: "#fff",
    borderRadius: wp(4),
    padding: wp(4),
    marginTop: hp(1.8),
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  taRow: { flexDirection: "row", marginTop: hp(1.5) },
  taBox: {
    flex: 1,
    borderRadius: wp(3),
    paddingVertical: hp(1.4),
    alignItems: "center",
    marginHorizontal: wp(1),
  },
  taValue: { fontSize: wp(5.5), fontFamily: "Poppins_700Bold" },
  taLabel: { fontSize: wp(2.8), fontFamily: "Poppins_500Medium", marginTop: 2 },
  statChipSmall: { width: "19%" },

  // ---- Attendance daily card ----
  dayHeadRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  dayHeadLeft: { flex: 1, flexDirection: "row", alignItems: "center" },
  dayHeadBar: { width: wp(1), height: hp(2), borderRadius: wp(0.5), marginRight: wp(2) },
  dayHeadText: { flexShrink: 1, fontSize: wp(3.2), color: "#222", fontFamily: "Poppins_600SemiBold" },
  dayStatsRow: { flexDirection: "row", marginTop: hp(1.6) },
  dayStatCell: { flex: 1, alignItems: "center" },
  dayStatValue: { fontSize: wp(3.6), fontFamily: "Poppins_700Bold" },
  dayStatLabel: { fontSize: wp(2.6), color: "#999", fontFamily: "Poppins_400Regular", marginTop: 2 },
});