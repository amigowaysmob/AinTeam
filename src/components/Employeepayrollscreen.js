// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { useNavigation } from "@react-navigation/native";
// import * as FileSystem from "expo-file-system/legacy";
// import * as Sharing from "expo-sharing";
// import { useCallback, useEffect, useState } from "react";
// import {
//   ActivityIndicator,
//   Alert,
//   Modal,
//   Platform,
//   ScrollView,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from "react-native";
// import { useSelector } from "react-redux";
// import { useToast } from "../../constants/ToastContext";
// import { fetchData } from "./api/Api";
// import CommonHeader from "./CommonHeader";

// const BASE_URL = "https://icspro.in/api/";

// const MONTHS = [
//   "January", "February", "March", "April", "May", "June",
//   "July", "August", "September", "October", "November", "December",
// ];

// const currentYear = new Date().getFullYear();
// const YEARS = Array.from({ length: 6 }, (_, i) => currentYear - i); // last 6 years

// const SCOPE_LABEL = {
//   self: "Self",
//   branch_overall: "Branch overall",
//   department_overall: "Department overall",
//   collection_department_overall: "Collection dept. overall",
// };

// const incentiveFormula = (b) => {
//   if (b.calculationType === "per_gram") return `${b.base} g × ₹${b.value}/gm`;
//   if (b.calculationType === "percentage")
//     return `${b.value}% of ₹${Number(b.base).toLocaleString("en-IN")}`;
//   return `Flat ₹${b.value}`;
// };

// const titleCase = (s) =>
//   String(s || "")
//     .replace(/_/g, " ")
//     .toLowerCase()
//     .replace(/\b\w/g, (c) => c.toUpperCase());

// const EmployeePayrollScreen = () => {
//   const navigation = useNavigation();
//   const { showToast } = useToast();
//   const profile = useSelector((state) => state?.auth?.profileDetails?.data);

//   const now = new Date();
//   const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1); // 1-12
//   const [selectedYear, setSelectedYear] = useState(now.getFullYear());

//   const [showMonthPicker, setShowMonthPicker] = useState(false);
//   const [showYearPicker, setShowYearPicker] = useState(false);

//   const [payroll, setPayroll] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [downloading, setDownloading] = useState(false);

//   const loadPayroll = useCallback(async () => {
//     if (!profile?.id) return;

//     setLoading(true);
//     setPayroll(null);

//     try {
//       const res = await fetchData("get-employee-payroll", "POST", {
//         employeeId: profile.id,
//         month: selectedMonth,
//         year: selectedYear,
//       });

//       if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
//         setPayroll(res.data[0]);
//       } else {
//         setPayroll(null);
//       }
//     } catch (error) {
//       console.log("Payroll fetch error:", error);
//       showToast("Failed to load payroll", "error");
//     } finally {
//       setLoading(false);
//     }
//   }, [profile?.id, selectedMonth, selectedYear, showToast]);

//   useEffect(() => {
//     loadPayroll();
//   }, [loadPayroll]);

//   /**
//    * Writes a PDF blob to disk using the platform-appropriate save flow.
//    * Shared by the "direct PDF response" and "JSON-with-a-link" cases.
//    */
//   const saveBlobAsPdf = async (blob) => {
//     const base64Data = await new Promise((resolve, reject) => {
//       const reader = new FileReader();
//       reader.onload = () => {
//         // reader.result looks like "data:application/pdf;base64,JVBERi0x..."
//         const base64 = reader.result.split(",")[1];
//         resolve(base64);
//       };
//       reader.onerror = () => reject(new Error("Failed to read PDF data"));
//       reader.readAsDataURL(blob);
//     });

//     const fileName = `Payslip-${payroll.monthYear || `${selectedMonth}-${selectedYear}`}.pdf`;

//     if (Platform.OS === "android") {
//       // 1. get (or ask for, once) a real folder the user picked
//       let directoryUri = await AsyncStorage.getItem("DOWNLOADS_URI");

//       if (!directoryUri) {
//         const permission =
//           await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
//         if (!permission.granted) {
//           Alert.alert("Permission needed", "Please choose a folder to save the PDF.");
//           return;
//         }
//         directoryUri = permission.directoryUri;
//         await AsyncStorage.setItem("DOWNLOADS_URI", directoryUri);
//       }

//       // 2. write the actual file into that folder
//       const destFileUri = await FileSystem.StorageAccessFramework.createFileAsync(
//         directoryUri,
//         fileName,
//         "application/pdf",
//       );
//       await FileSystem.StorageAccessFramework.writeAsStringAsync(destFileUri, base64Data, {
//         encoding: FileSystem.EncodingType.Base64,
//       });

//       Alert.alert("Downloaded", `${fileName} saved to your chosen folder.`);
//     } else {
//       // iOS: save into the app's Documents directory, then offer "Save to Files"
//       const destFileUri = `${FileSystem.documentDirectory}${fileName}`;
//       await FileSystem.writeAsStringAsync(destFileUri, base64Data, {
//         encoding: FileSystem.EncodingType.Base64,
//       });

//       const canShare = await Sharing.isAvailableAsync();
//       if (canShare) {
//         await Sharing.shareAsync(destFileUri, {
//           mimeType: "application/pdf",
//           dialogTitle: "Save Payslip",
//           UTI: "com.adobe.pdf",
//         });
//       } else {
//         Alert.alert("Downloaded", `Saved to ${destFileUri}`);
//       }
//     }
//   };

//   /**
//    * Download the payslip PDF for the currently loaded payroll record.
//    */
//   const handleDownloadPdf = useCallback(async () => {
//     if (!payroll?._id) {
//       Alert.alert("Error", "No payroll record to download.");
//       return;
//     }

//     try {
//       setDownloading(true);

//       const response = await fetch(`${BASE_URL}?url=payroll/export-pdf`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Accept: "application/pdf",
//         },
//         body: JSON.stringify({
//           payrollId: payroll._id,
//         }),
//       });

//       if (!response.ok) {
//         throw new Error(`Server returned status ${response.status}`);
//       }

//       // Don't trust the content-type header — sniff the real bytes instead.
//       const blob = await response.blob();

//       const textPreview = await new Promise((resolve, reject) => {
//         const reader = new FileReader();
//         reader.onload = () => resolve(reader.result);
//         reader.onerror = () => reject(new Error("Failed to read response body"));
//         reader.readAsText(blob);
//       });

//       if (textPreview.trim().startsWith("%PDF")) {
//         await saveBlobAsPdf(blob);
//         return;
//       }

//       let json;
//       try {
//         json = JSON.parse(textPreview);
//       } catch (parseErr) {
//         throw new Error("Server did not return a valid PDF file.");
//       }

//       console.log("Payslip PDF endpoint returned JSON instead of a file:", json);

//       const pdfLink = json?.url || json?.pdfUrl || json?.data?.url;

//       if (pdfLink) {
//         const fileResponse = await fetch(pdfLink);
//         if (!fileResponse.ok) {
//           throw new Error(`Failed to fetch generated PDF (status ${fileResponse.status})`);
//         }
//         const pdfBlob = await fileResponse.blob();
//         await saveBlobAsPdf(pdfBlob);
//         return;
//       }

//       throw new Error(json?.message || "Server did not return a PDF file.");
//     } catch (err) {
//       console.error("Payslip PDF download error:", err);
//       Alert.alert("Error", err.message || "Failed to download payslip PDF.");
//     } finally {
//       setDownloading(false);
//     }
//   }, [payroll, selectedMonth, selectedYear]);

//   const formatCurrency = (value) =>
//     `₹${Number(value ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

//   // ── Section renderers (use payroll + formatCurrency) ──────────────────

//   const renderAttendance = () => {
//     const total = Number(payroll.totalWorkingDays) || 0;
//     const payable = Number(payroll.daysWorked) || 0;
//     const unpaid = payroll.unpaidDays ?? Math.max(0, total - payable);
//     const pct = total ? Math.min(100, (payable / total) * 100) : 0;

//     const chips = [
//       ["Present", payroll.presentDays, "#166534", "#dcfce7"],
//       ["Half day", payroll.halfDayCount, "#92400e", "#fef3c7"],
//       ["Absent", payroll.absentDaysCount ?? payroll.daysAbsent, "#991b1b", "#fee2e2"],
//       ["Leave", payroll.leaveDaysCount, "#0e7490", "#cffafe"],
//       ["Holiday", payroll.holidayDaysCount, "#4b5563", "#f3f4f6"],
//       ["Week off", payroll.weekOffDaysCount, "#4b5563", "#f3f4f6"],
//     ];
//     if (Number(payroll.unmarkedDays) > 0) {
//       chips.push(["Not marked", payroll.unmarkedDays, "#6b7280", "#f9fafb"]);
//     }

//     return (
//       <View style={styles.section}>
//         <View style={styles.sectionHead}>
//           <Text style={styles.sectionTitleNoMargin}>Attendance</Text>
//           <Text style={styles.mutedSmall}>{total} days in month</Text>
//         </View>

//         <View style={styles.chipWrap}>
//           {chips.map(([label, value, color, bg]) => (
//             <View key={label} style={[styles.chip, { backgroundColor: bg }]}>
//               <Text style={[styles.chipValue, { color }]}>{value ?? 0}</Text>
//               <Text style={[styles.chipLabel, { color }]}>{label}</Text>
//             </View>
//           ))}
//         </View>

//         <View style={styles.payableRow}>
//           <Text style={styles.rowBold}>
//             Payable {payable} of {total} days
//           </Text>
//           <Text style={styles.mutedSmall}>
//             {unpaid > 0 ? `${unpaid} unpaid` : "Full month paid"}
//           </Text>
//         </View>
//         <View style={styles.barTrack}>
//           <View style={[styles.barFill, { width: `${pct}%` }]} />
//         </View>

//         {unpaid > 0 && payroll.perDaySalary != null && (
//           <Text style={[styles.mutedSmall, { marginTop: 6 }]}>
//             Loss of pay: {unpaid} day{unpaid === 1 ? "" : "s"} ×{" "}
//             {formatCurrency(payroll.perDaySalary)} = {formatCurrency(payroll.lopDeduction)}
//           </Text>
//         )}
//       </View>
//     );
//   };

//   const renderIncentive = () => {
//     const rows = Array.isArray(payroll.incentiveBreakdown) ? payroll.incentiveBreakdown : [];
//     if (!rows.length) return null;

//     return (
//       <View style={styles.section}>
//         <View style={styles.sectionHead}>
//           <Text style={styles.sectionTitleNoMargin}>Incentive</Text>
//           <Text style={styles.mutedSmall}>
//             {rows.length} rule{rows.length > 1 ? "s" : ""} applied
//           </Text>
//         </View>

//         {rows.map((b, i) => (
//           <View key={b.ruleId || i} style={styles.incCard}>
//             <View style={{ flex: 1 }}>
//               <Text style={styles.incName}>{b.name}</Text>
//               <Text style={styles.mutedSmall}>
//                 {SCOPE_LABEL[b.scope] || b.scope}
//                 {b.matched ? ` · ${b.matched} item${b.matched > 1 ? "s" : ""}` : ""}
//               </Text>
//             </View>
//             <View style={{ alignItems: "flex-end" }}>
//               <Text style={styles.mutedSmall}>{incentiveFormula(b)}</Text>
//               <Text style={styles.incAmount}>{formatCurrency(b.amount)}</Text>
//             </View>
//           </View>
//         ))}

//         <Row label="Total Incentive" value={formatCurrency(payroll.incentiveAmount)} bold />
//       </View>
//     );
//   };

//   const renderEarnings = () => (
//     <View style={styles.section}>
//       <Text style={styles.sectionTitle}>Earnings</Text>
//       {(payroll.additionsBreakdown || [])
//         .filter((c) => Number(c.computed) > 0)
//         .map((item, i) => (
//           <Row
//             key={item._id || i}
//             label={titleCase(item.name)}
//             value={formatCurrency(item.computed)}
//           />
//         ))}
//       <Row label="Gross Salary" value={formatCurrency(payroll.grossSalary)} bold />
//     </View>
//   );

//   const renderDeductions = () => {
//     const items = [
//       ["Loss of Pay", payroll.lopDeduction],
//       ["PF", payroll.pfDeduction],
//       ["ESI", payroll.esiDeduction],
//       ["Other Deductions", payroll.otherDeductions],
//     ].filter(([, v]) => Number(v) > 0);

//     return (
//       <View style={styles.section}>
//         <Text style={styles.sectionTitle}>Deductions</Text>
//         {items.map(([label, v]) => (
//           <Row key={label} label={label} value={formatCurrency(v)} />
//         ))}
//         {items.length === 0 && <Text style={styles.mutedSmall}>No deductions</Text>}
//         <Row label="Total Deductions" value={formatCurrency(payroll.totalDeductions)} bold />
//       </View>
//     );
//   };

//   return (
//     <View style={styles.container}>
//       <CommonHeader title="Employee Payroll" onBackPress={() => navigation.goBack()} />

//       {/* Filter Row */}
//       <View style={styles.filterRow}>
//         <TouchableOpacity style={styles.filterBtn} onPress={() => setShowMonthPicker(true)}>
//           <Text style={styles.filterText}>{MONTHS[selectedMonth - 1]}</Text>
//         </TouchableOpacity>

//         <TouchableOpacity style={styles.filterBtn} onPress={() => setShowYearPicker(true)}>
//           <Text style={styles.filterText}>{selectedYear}</Text>
//         </TouchableOpacity>
//       </View>

//       {/* Content */}
//       {loading ? (
//         <View style={styles.centerBox}>
//           <ActivityIndicator size="large" color="#8B0000" />
//         </View>
//       ) : !payroll ? (
//         <View style={styles.centerBox}>
//           <Text style={styles.emptyText}>
//             No payroll record found for {MONTHS[selectedMonth - 1]} {selectedYear}
//           </Text>
//         </View>
//       ) : (
//         <ScrollView contentContainerStyle={styles.scrollContent}>
//           {/* Summary Card */}
//           <View style={styles.summaryCard}>
//             <Text style={styles.summaryMonth}>{payroll.monthYear}</Text>
//             <Text style={styles.netSalary}>{formatCurrency(payroll.netSalary)}</Text>
//             <Text style={styles.statusBadge}>
//               {payroll.payrollStatus?.toUpperCase() || "PENDING"}
//             </Text>
//           </View>

//           {renderAttendance()}
//           {renderIncentive()}
//           {renderEarnings()}
//           {renderDeductions()}

//           {/* Net Salary */}
//           <View style={styles.section}>
//             <Row label="Net Salary" value={formatCurrency(payroll.netSalary)} bold big />
//           </View>

//           {/* Download Button */}
//           <TouchableOpacity
//             style={[styles.downloadBtn, downloading && styles.downloadBtnDisabled]}
//             onPress={handleDownloadPdf}
//             disabled={downloading}
//           >
//             {downloading ? (
//               <ActivityIndicator color="#fff" />
//             ) : (
//               <Text style={styles.downloadText}>Download Payslip (PDF)</Text>
//             )}
//           </TouchableOpacity>
//         </ScrollView>
//       )}

//       {/* Month Picker Modal */}
//       <Modal visible={showMonthPicker} transparent animationType="fade">
//         <View style={styles.overlay}>
//           <View style={styles.pickerCard}>
//             <Text style={styles.pickerTitle}>Select Month</Text>
//             <ScrollView style={{ maxHeight: 320 }}>
//               {MONTHS.map((m, idx) => (
//                 <TouchableOpacity
//                   key={m}
//                   style={[
//                     styles.pickerOption,
//                     selectedMonth === idx + 1 && styles.pickerOptionActive,
//                   ]}
//                   onPress={() => {
//                     setSelectedMonth(idx + 1);
//                     setShowMonthPicker(false);
//                   }}
//                 >
//                   <Text
//                     style={[
//                       styles.pickerOptionText,
//                       selectedMonth === idx + 1 && styles.pickerOptionTextActive,
//                     ]}
//                   >
//                     {m}
//                   </Text>
//                 </TouchableOpacity>
//               ))}
//             </ScrollView>
//             <TouchableOpacity style={styles.pickerClose} onPress={() => setShowMonthPicker(false)}>
//               <Text style={styles.pickerCloseText}>Close</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>

//       {/* Year Picker Modal */}
//       <Modal visible={showYearPicker} transparent animationType="fade">
//         <View style={styles.overlay}>
//           <View style={styles.pickerCard}>
//             <Text style={styles.pickerTitle}>Select Year</Text>
//             <ScrollView style={{ maxHeight: 320 }}>
//               {YEARS.map((y) => (
//                 <TouchableOpacity
//                   key={y}
//                   style={[styles.pickerOption, selectedYear === y && styles.pickerOptionActive]}
//                   onPress={() => {
//                     setSelectedYear(y);
//                     setShowYearPicker(false);
//                   }}
//                 >
//                   <Text
//                     style={[
//                       styles.pickerOptionText,
//                       selectedYear === y && styles.pickerOptionTextActive,
//                     ]}
//                   >
//                     {y}
//                   </Text>
//                 </TouchableOpacity>
//               ))}
//             </ScrollView>
//             <TouchableOpacity style={styles.pickerClose} onPress={() => setShowYearPicker(false)}>
//               <Text style={styles.pickerCloseText}>Close</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// };

// const Row = ({ label, value, bold, big }) => (
//   <View style={styles.row}>
//     <Text style={[styles.rowLabel, bold && styles.rowBold]}>{label}</Text>
//     <Text style={[styles.rowValue, bold && styles.rowBold, big && styles.rowBig]}>{value}</Text>
//   </View>
// );

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#f5f5f5" },

//   filterRow: {
//     flexDirection: "row",
//     backgroundColor: "#823169",
//     padding: 12,
//     gap: 10,
//   },
//   filterBtn: {
//     flex: 1,
//     backgroundColor: "rgba(255,255,255,0.15)",
//     borderRadius: 8,
//     paddingVertical: 10,
//     alignItems: "center",
//   },
//   filterText: { color: "#fff", fontWeight: "700", fontSize: 15 },

//   centerBox: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20 },
//   emptyText: { color: "#666", fontSize: 14, textAlign: "center" },

//   scrollContent: { padding: 16, paddingBottom: 40 },

//   summaryCard: {
//     backgroundColor: "#8B0000",
//     borderRadius: 12,
//     padding: 20,
//     alignItems: "center",
//     marginBottom: 16,
//   },
//   summaryMonth: { color: "#fff", fontSize: 14, opacity: 0.85, marginBottom: 6 },
//   netSalary: { color: "#fff", fontSize: 28, fontWeight: "800", marginBottom: 8 },
//   statusBadge: {
//     color: "#fff",
//     backgroundColor: "rgba(255,255,255,0.2)",
//     paddingHorizontal: 12,
//     paddingVertical: 4,
//     borderRadius: 20,
//     fontSize: 12,
//     fontWeight: "700",
//     overflow: "hidden",
//   },

//   section: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 12,
//   },
//   sectionTitle: {
//     fontSize: 15,
//     fontWeight: "700",
//     color: "#8B0000",
//     marginBottom: 10,
//   },
//   sectionTitleNoMargin: {
//     fontSize: 15,
//     fontWeight: "700",
//     color: "#8B0000",
//   },
//   sectionHead: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 10,
//   },
//   mutedSmall: { fontSize: 12, color: "#6b7280" },

//   chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
//   chip: { width: "31%", borderRadius: 10, paddingVertical: 10, alignItems: "center" },
//   chipValue: { fontSize: 18, fontWeight: "800" },
//   chipLabel: { fontSize: 11, fontWeight: "700", marginTop: 2 },

//   payableRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginTop: 14,
//     marginBottom: 6,
//   },
//   barTrack: { height: 7, borderRadius: 4, backgroundColor: "#e5e7eb", overflow: "hidden" },
//   barFill: { height: 7, backgroundColor: "#15803d", borderRadius: 4 },

//   incCard: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#f5f3ff",
//     borderRadius: 10,
//     padding: 12,
//     marginBottom: 8,
//   },
//   incName: { fontSize: 14, fontWeight: "700", color: "#111" },
//   incAmount: { fontSize: 15, fontWeight: "800", color: "#15803d", marginTop: 2 },

//   row: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     paddingVertical: 6,
//     borderBottomWidth: StyleSheet.hairlineWidth,
//     borderBottomColor: "#eee",
//   },
//   rowLabel: { fontSize: 13, color: "#444" },
//   rowValue: { fontSize: 13, color: "#222", fontWeight: "500" },
//   rowBold: { fontWeight: "800", color: "#000" },
//   rowBig: { fontSize: 16 },

//   downloadBtn: {
//     backgroundColor: "#8B0000",
//     borderRadius: 10,
//     paddingVertical: 14,
//     alignItems: "center",
//     marginTop: 8,
//   },
//   downloadBtnDisabled: { opacity: 0.6 },
//   downloadText: { color: "#fff", fontWeight: "700", fontSize: 15 },

//   overlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     padding: 30,
//   },
//   pickerCard: { backgroundColor: "#fff", borderRadius: 12, padding: 16 },
//   pickerTitle: { fontSize: 16, fontWeight: "700", marginBottom: 10, color: "#111" },
//   pickerOption: { paddingVertical: 12, paddingHorizontal: 10, borderRadius: 8 },
//   pickerOptionActive: { backgroundColor: "#8B0000" },
//   pickerOptionText: { fontSize: 14, color: "#333" },
//   pickerOptionTextActive: { color: "#fff", fontWeight: "700" },
//   pickerClose: { marginTop: 10, alignItems: "center", paddingVertical: 10 },
//   pickerCloseText: { color: "#8B0000", fontWeight: "700" },
// });

// export default EmployeePayrollScreen;








// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { useNavigation } from "@react-navigation/native";
// import * as FileSystem from "expo-file-system/legacy";
// import * as Sharing from "expo-sharing";
// import { useCallback, useEffect, useState } from "react";
// import {
//   ActivityIndicator,
//   Alert,
//   Modal,
//   Platform,
//   ScrollView,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from "react-native";
// import { useSelector } from "react-redux";
// import { useToast } from "../../constants/ToastContext";
// import { fetchData } from "./api/Api";
// import CommonHeader from "./CommonHeader";

// const BASE_URL = "https://icspro.in/api/";

// const MONTHS = [
//   "January", "February", "March", "April", "May", "June",
//   "July", "August", "September", "October", "November", "December",
// ];

// const currentYear = new Date().getFullYear();
// const YEARS = Array.from({ length: 6 }, (_, i) => currentYear - i); // last 6 years

// const SCOPE_LABEL = {
//   self: "Self",
//   branch_overall: "Branch overall",
//   department_overall: "Department overall",
//   collection_department_overall: "Collection dept. overall",
// };

// const incentiveFormula = (b) => {
//   if (b.calculationType === "per_gram") return `${b.base} g × ₹${b.value}/gm`;
//   if (b.calculationType === "percentage")
//     return `${b.value}% of ₹${Number(b.base).toLocaleString("en-IN")}`;
//   return `Flat ₹${b.value}`;
// };

// const titleCase = (s) =>
//   String(s || "")
//     .replace(/_/g, " ")
//     .toLowerCase()
//     .replace(/\b\w/g, (c) => c.toUpperCase());

// const EmployeePayrollScreen = () => {
//   const navigation = useNavigation();
//   const { showToast } = useToast();
//   const profile = useSelector((state) => state?.auth?.profileDetails?.data);

//   const now = new Date();
//   const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1); // 1-12
//   const [selectedYear, setSelectedYear] = useState(now.getFullYear());

//   const [showMonthPicker, setShowMonthPicker] = useState(false);
//   const [showYearPicker, setShowYearPicker] = useState(false);

//   const [payroll, setPayroll] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [downloading, setDownloading] = useState(false);

//   const loadPayroll = useCallback(async () => {
//     if (!profile?.id) return;

//     setLoading(true);
//     setPayroll(null);

//     try {
//       const res = await fetchData("get-employee-payroll", "POST", {
//         employeeId: profile.id,
//         month: selectedMonth,
//         year: selectedYear,
//       });

//       if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
//         setPayroll(res.data[0]);
//       } else {
//         setPayroll(null);
//       }
//     } catch (error) {
//       console.log("Payroll fetch error:", error);
//       showToast("Failed to load payroll", "error");
//     } finally {
//       setLoading(false);
//     }
//   }, [profile?.id, selectedMonth, selectedYear, showToast]);

//   useEffect(() => {
//     loadPayroll();
//   }, [loadPayroll]);

//   /**
//    * Writes a PDF blob to disk using the platform-appropriate save flow.
//    * Shared by the "direct PDF response" and "JSON-with-a-link" cases.
//    */
//   const saveBlobAsPdf = async (blob) => {
//     const base64Data = await new Promise((resolve, reject) => {
//       const reader = new FileReader();
//       reader.onload = () => {
//         // reader.result looks like "data:application/pdf;base64,JVBERi0x..."
//         const base64 = reader.result.split(",")[1];
//         resolve(base64);
//       };
//       reader.onerror = () => reject(new Error("Failed to read PDF data"));
//       reader.readAsDataURL(blob);
//     });

//     const fileName = `Payslip-${payroll.monthYear || `${selectedMonth}-${selectedYear}`}.pdf`;

//     if (Platform.OS === "android") {
//       // 1. get (or ask for, once) a real folder the user picked
//       let directoryUri = await AsyncStorage.getItem("DOWNLOADS_URI");

//       if (!directoryUri) {
//         const permission =
//           await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
//         if (!permission.granted) {
//           Alert.alert("Permission needed", "Please choose a folder to save the PDF.");
//           return;
//         }
//         directoryUri = permission.directoryUri;
//         await AsyncStorage.setItem("DOWNLOADS_URI", directoryUri);
//       }

//       // 2. write the actual file into that folder
//       const destFileUri = await FileSystem.StorageAccessFramework.createFileAsync(
//         directoryUri,
//         fileName,
//         "application/pdf",
//       );
//       await FileSystem.StorageAccessFramework.writeAsStringAsync(destFileUri, base64Data, {
//         encoding: FileSystem.EncodingType.Base64,
//       });

//       Alert.alert("Downloaded", `${fileName} saved to your chosen folder.`);
//     } else {
//       // iOS: save into the app's Documents directory, then offer "Save to Files"
//       const destFileUri = `${FileSystem.documentDirectory}${fileName}`;
//       await FileSystem.writeAsStringAsync(destFileUri, base64Data, {
//         encoding: FileSystem.EncodingType.Base64,
//       });

//       const canShare = await Sharing.isAvailableAsync();
//       if (canShare) {
//         await Sharing.shareAsync(destFileUri, {
//           mimeType: "application/pdf",
//           dialogTitle: "Save Payslip",
//           UTI: "com.adobe.pdf",
//         });
//       } else {
//         Alert.alert("Downloaded", `Saved to ${destFileUri}`);
//       }
//     }
//   };

//   /**
//    * Download the payslip PDF for the currently loaded payroll record.
//    */
//   const handleDownloadPdf = useCallback(async () => {
//     if (!payroll?._id) {
//       Alert.alert("Error", "No payroll record to download.");
//       return;
//     }

//     try {
//       setDownloading(true);

//       const response = await fetch(`${BASE_URL}?url=payroll/export-pdf`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Accept: "application/pdf",
//         },
//         body: JSON.stringify({
//           payrollId: payroll._id,
//         }),
//       });

//       if (!response.ok) {
//         throw new Error(`Server returned status ${response.status}`);
//       }

//       // Don't trust the content-type header — sniff the real bytes instead.
//       const blob = await response.blob();

//       const textPreview = await new Promise((resolve, reject) => {
//         const reader = new FileReader();
//         reader.onload = () => resolve(reader.result);
//         reader.onerror = () => reject(new Error("Failed to read response body"));
//         reader.readAsText(blob);
//       });

//       if (textPreview.trim().startsWith("%PDF")) {
//         await saveBlobAsPdf(blob);
//         return;
//       }

//       let json;
//       try {
//         json = JSON.parse(textPreview);
//       } catch (parseErr) {
//         throw new Error("Server did not return a valid PDF file.");
//       }

//       console.log("Payslip PDF endpoint returned JSON instead of a file:", json);

//       const pdfLink = json?.url || json?.pdfUrl || json?.data?.url;

//       if (pdfLink) {
//         const fileResponse = await fetch(pdfLink);
//         if (!fileResponse.ok) {
//           throw new Error(`Failed to fetch generated PDF (status ${fileResponse.status})`);
//         }
//         const pdfBlob = await fileResponse.blob();
//         await saveBlobAsPdf(pdfBlob);
//         return;
//       }

//       throw new Error(json?.message || "Server did not return a PDF file.");
//     } catch (err) {
//       console.error("Payslip PDF download error:", err);
//       Alert.alert("Error", err.message || "Failed to download payslip PDF.");
//     } finally {
//       setDownloading(false);
//     }
//   }, [payroll, selectedMonth, selectedYear]);

//   const formatCurrency = (value) =>
//     `₹${Number(value ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

//   // ── Section renderers (use payroll + formatCurrency) ──────────────────

//   const renderAttendance = () => {
//     const total = Number(payroll.totalWorkingDays) || 0;
//     const payable = Number(payroll.daysWorked) || 0;
//     const unpaid = payroll.unpaidDays ?? Math.max(0, total - payable);
//     const pct = total ? Math.min(100, (payable / total) * 100) : 0;

//     const chips = [
//       ["Present", payroll.presentDays, "#166534", "#dcfce7"],
//       ["Half day", payroll.halfDayCount, "#92400e", "#fef3c7"],
//       ["Absent", payroll.absentDaysCount ?? payroll.daysAbsent, "#991b1b", "#fee2e2"],
//       ["Leave", payroll.leaveDaysCount, "#0e7490", "#cffafe"],
//       ["Holiday", payroll.holidayDaysCount, "#4b5563", "#f3f4f6"],
//       ["Week off", payroll.weekOffDaysCount, "#4b5563", "#f3f4f6"],
//     ];
//     if (Number(payroll.unmarkedDays) > 0) {
//       chips.push(["Not marked", payroll.unmarkedDays, "#6b7280", "#f9fafb"]);
//     }

//     return (
//       <View style={styles.section}>
//         <View style={styles.sectionHead}>
//           <Text style={styles.sectionTitleNoMargin}>Attendance</Text>
//           <Text style={styles.mutedSmall}>{total} days in month</Text>
//         </View>

//         <View style={styles.chipWrap}>
//           {chips.map(([label, value, color, bg]) => (
//             <View key={label} style={[styles.chip, { backgroundColor: bg }]}>
//               <Text style={[styles.chipValue, { color }]}>{value ?? 0}</Text>
//               <Text style={[styles.chipLabel, { color }]}>{label}</Text>
//             </View>
//           ))}
//         </View>

//         <View style={styles.payableRow}>
//           <Text style={styles.rowBold}>
//             Payable {payable} of {total} days
//           </Text>
//           <Text style={styles.mutedSmall}>
//             {unpaid > 0 ? `${unpaid} unpaid` : "Full month paid"}
//           </Text>
//         </View>
//         <View style={styles.barTrack}>
//           <View style={[styles.barFill, { width: `${pct}%` }]} />
//         </View>

//         {unpaid > 0 && payroll.perDaySalary != null && (
//           <Text style={[styles.mutedSmall, { marginTop: 6 }]}>
//             Loss of pay: {unpaid} day{unpaid === 1 ? "" : "s"} ×{" "}
//             {formatCurrency(payroll.perDaySalary)} = {formatCurrency(payroll.lopDeduction)}
//           </Text>
//         )}
//       </View>
//     );
//   };

//   const renderIncentive = () => {
//     const rows = Array.isArray(payroll.incentiveBreakdown) ? payroll.incentiveBreakdown : [];
//     if (!rows.length) return null;

//     return (
//       <View style={styles.section}>
//         <View style={styles.sectionHead}>
//           <Text style={styles.sectionTitleNoMargin}>Incentive</Text>
//           <Text style={styles.mutedSmall}>
//             {rows.length} rule{rows.length > 1 ? "s" : ""} applied
//           </Text>
//         </View>

//         {rows.map((b, i) => (
//           <View key={b.ruleId || i} style={styles.incCard}>
//             <View style={{ flex: 1 }}>
//               <Text style={styles.incName}>{b.name}</Text>
//               <Text style={styles.mutedSmall}>
//                 {SCOPE_LABEL[b.scope] || b.scope}
//                 {b.matched ? ` · ${b.matched} item${b.matched > 1 ? "s" : ""}` : ""}
//               </Text>
//             </View>
//             <View style={{ alignItems: "flex-end" }}>
//               <Text style={styles.mutedSmall}>{incentiveFormula(b)}</Text>
//               <Text style={styles.incAmount}>{formatCurrency(b.amount)}</Text>
//             </View>
//           </View>
//         ))}

//         <Row label="Total Incentive" value={formatCurrency(payroll.incentiveAmount)} bold />
//       </View>
//     );
//   };

//   const renderEarnings = () => (
//     <View style={styles.section}>
//       <Text style={styles.sectionTitle}>Earnings</Text>
//       {(payroll.additionsBreakdown || [])
//         .filter((c) => Number(c.computed) > 0)
//         .map((item, i) => (
//           <Row
//             key={item._id || i}
//             label={titleCase(item.name)}
//             value={formatCurrency(item.computed)}
//           />
//         ))}
//       <Row label="Gross Salary" value={formatCurrency(payroll.grossSalary)} bold />
//     </View>
//   );

//   const renderDeductions = () => {
//     const items = [
//       ["Loss of Pay", payroll.lopDeduction],
//       ["PF", payroll.pfDeduction],
//       ["ESI", payroll.esiDeduction],
//       ["Other Deductions", payroll.otherDeductions],
//     ].filter(([, v]) => Number(v) > 0);

//     return (
//       <View style={styles.section}>
//         <Text style={styles.sectionTitle}>Deductions</Text>
//         {items.map(([label, v]) => (
//           <Row key={label} label={label} value={formatCurrency(v)} />
//         ))}
//         {items.length === 0 && <Text style={styles.mutedSmall}>No deductions</Text>}
//         <Row label="Total Deductions" value={formatCurrency(payroll.totalDeductions)} bold />
//       </View>
//     );
//   };

//   return (
//     <View style={styles.container}>
//       <CommonHeader title="Employee Payroll" onBackPress={() => navigation.goBack()} />

//       {/* Filter Row */}
//       <View style={styles.filterRow}>
//         <TouchableOpacity style={styles.filterBtn} onPress={() => setShowMonthPicker(true)}>
//           <Text style={styles.filterText}>{MONTHS[selectedMonth - 1]}</Text>
//         </TouchableOpacity>

//         <TouchableOpacity style={styles.filterBtn} onPress={() => setShowYearPicker(true)}>
//           <Text style={styles.filterText}>{selectedYear}</Text>
//         </TouchableOpacity>
//       </View>

//       {/* Content */}
//       {loading ? (
//         <View style={styles.centerBox}>
//           <ActivityIndicator size="large" color="#8B0000" />
//         </View>
//       ) : !payroll ? (
//         <View style={styles.centerBox}>
//           <Text style={styles.emptyText}>
//             No payroll record found for {MONTHS[selectedMonth - 1]} {selectedYear}
//           </Text>
//         </View>
//       ) : (
//         <ScrollView contentContainerStyle={styles.scrollContent}>
//           {/* Summary Card */}
//           <View style={styles.summaryCard}>
//             <Text style={styles.summaryMonth}>{payroll.monthYear}</Text>
//             <Text style={styles.netSalary}>{formatCurrency(payroll.netSalary)}</Text>
//             <Text style={styles.statusBadge}>
//               {payroll.payrollStatus?.toUpperCase() || "PENDING"}
//             </Text>
//           </View>

//           {renderAttendance()}
//           {renderIncentive()}
//           {renderEarnings()}
//           {renderDeductions()}

//           {/* Net Salary */}
//           <View style={styles.section}>
//             <Row label="Net Salary" value={formatCurrency(payroll.netSalary)} bold big />
//           </View>

//           {/* Download Button */}
//           <TouchableOpacity
//             style={[styles.downloadBtn, downloading && styles.downloadBtnDisabled]}
//             onPress={handleDownloadPdf}
//             disabled={downloading}
//           >
//             {downloading ? (
//               <ActivityIndicator color="#fff" />
//             ) : (
//               <Text style={styles.downloadText}>Download Payslip (PDF)</Text>
//             )}
//           </TouchableOpacity>
//         </ScrollView>
//       )}

//       {/* Month Picker Modal */}
//       <Modal visible={showMonthPicker} transparent animationType="fade">
//         <View style={styles.overlay}>
//           <View style={styles.pickerCard}>
//             <Text style={styles.pickerTitle}>Select Month</Text>
//             <ScrollView style={{ maxHeight: 320 }}>
//               {MONTHS.map((m, idx) => (
//                 <TouchableOpacity
//                   key={m}
//                   style={[
//                     styles.pickerOption,
//                     selectedMonth === idx + 1 && styles.pickerOptionActive,
//                   ]}
//                   onPress={() => {
//                     setSelectedMonth(idx + 1);
//                     setShowMonthPicker(false);
//                   }}
//                 >
//                   <Text
//                     style={[
//                       styles.pickerOptionText,
//                       selectedMonth === idx + 1 && styles.pickerOptionTextActive,
//                     ]}
//                   >
//                     {m}
//                   </Text>
//                 </TouchableOpacity>
//               ))}
//             </ScrollView>
//             <TouchableOpacity style={styles.pickerClose} onPress={() => setShowMonthPicker(false)}>
//               <Text style={styles.pickerCloseText}>Close</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>

//       {/* Year Picker Modal */}
//       <Modal visible={showYearPicker} transparent animationType="fade">
//         <View style={styles.overlay}>
//           <View style={styles.pickerCard}>
//             <Text style={styles.pickerTitle}>Select Year</Text>
//             <ScrollView style={{ maxHeight: 320 }}>
//               {YEARS.map((y) => (
//                 <TouchableOpacity
//                   key={y}
//                   style={[styles.pickerOption, selectedYear === y && styles.pickerOptionActive]}
//                   onPress={() => {
//                     setSelectedYear(y);
//                     setShowYearPicker(false);
//                   }}
//                 >
//                   <Text
//                     style={[
//                       styles.pickerOptionText,
//                       selectedYear === y && styles.pickerOptionTextActive,
//                     ]}
//                   >
//                     {y}
//                   </Text>
//                 </TouchableOpacity>
//               ))}
//             </ScrollView>
//             <TouchableOpacity style={styles.pickerClose} onPress={() => setShowYearPicker(false)}>
//               <Text style={styles.pickerCloseText}>Close</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// };

// const Row = ({ label, value, bold, big }) => (
//   <View style={styles.row}>
//     <Text style={[styles.rowLabel, bold && styles.rowBold]}>{label}</Text>
//     <Text style={[styles.rowValue, bold && styles.rowBold, big && styles.rowBig]}>{value}</Text>
//   </View>
// );

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#f5f5f5" },

//   filterRow: {
//     flexDirection: "row",
//     backgroundColor: "#8B0000",
//     padding: 12,
//     gap: 10,
//   },
//   filterBtn: {
//     flex: 1,
//     backgroundColor: "rgba(255,255,255,0.15)",
//     borderRadius: 8,
//     paddingVertical: 10,
//     alignItems: "center",
//   },
//   filterText: { color: "#fff", fontWeight: "700", fontSize: 15 },

//   centerBox: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20 },
//   emptyText: { color: "#666", fontSize: 14, textAlign: "center" },

//   scrollContent: { padding: 16, paddingBottom: 40 },

//   summaryCard: {
//     backgroundColor: "#8B0000",
//     borderRadius: 12,
//     padding: 20,
//     alignItems: "center",
//     marginBottom: 16,
//   },
//   summaryMonth: { color: "#fff", fontSize: 14, opacity: 0.85, marginBottom: 6 },
//   netSalary: { color: "#fff", fontSize: 28, fontWeight: "800", marginBottom: 8 },
//   statusBadge: {
//     color: "#fff",
//     backgroundColor: "rgba(255,255,255,0.2)",
//     paddingHorizontal: 12,
//     paddingVertical: 4,
//     borderRadius: 20,
//     fontSize: 12,
//     fontWeight: "700",
//     overflow: "hidden",
//   },

//   section: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 12,
//   },
//   sectionTitle: {
//     fontSize: 15,
//     fontWeight: "700",
//     color: "#8B0000",
//     marginBottom: 10,
//   },
//   sectionTitleNoMargin: {
//     fontSize: 15,
//     fontWeight: "700",
//     color: "#8B0000",
//   },
//   sectionHead: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 10,
//   },
//   mutedSmall: { fontSize: 12, color: "#6b7280" },

//   chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
//   chip: { width: "31%", borderRadius: 10, paddingVertical: 10, alignItems: "center" },
//   chipValue: { fontSize: 18, fontWeight: "800" },
//   chipLabel: { fontSize: 11, fontWeight: "700", marginTop: 2 },

//   payableRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginTop: 14,
//     marginBottom: 6,
//   },
//   barTrack: { height: 7, borderRadius: 4, backgroundColor: "#e5e7eb", overflow: "hidden" },
//   barFill: { height: 7, backgroundColor: "#15803d", borderRadius: 4 },

//   incCard: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#f5f3ff",
//     borderRadius: 10,
//     padding: 12,
//     marginBottom: 8,
//   },
//   incName: { fontSize: 14, fontWeight: "700", color: "#111" },
//   incAmount: { fontSize: 15, fontWeight: "800", color: "#15803d", marginTop: 2 },

//   row: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     paddingVertical: 6,
//     borderBottomWidth: StyleSheet.hairlineWidth,
//     borderBottomColor: "#eee",
//   },
//   rowLabel: { fontSize: 13, color: "#444" },
//   rowValue: { fontSize: 13, color: "#222", fontWeight: "500" },
//   rowBold: { fontWeight: "800", color: "#000" },
//   rowBig: { fontSize: 16 },

//   downloadBtn: {
//     backgroundColor: "#8B0000",
//     borderRadius: 10,
//     paddingVertical: 14,
//     alignItems: "center",
//     marginTop: 8,
//   },
//   downloadBtnDisabled: { opacity: 0.6 },
//   downloadText: { color: "#fff", fontWeight: "700", fontSize: 15 },

//   overlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     padding: 30,
//   },
//   pickerCard: { backgroundColor: "#fff", borderRadius: 12, padding: 16 },
//   pickerTitle: { fontSize: 16, fontWeight: "700", marginBottom: 10, color: "#111" },
//   pickerOption: { paddingVertical: 12, paddingHorizontal: 10, borderRadius: 8 },
//   pickerOptionActive: { backgroundColor: "#8B0000" },
//   pickerOptionText: { fontSize: 14, color: "#333" },
//   pickerOptionTextActive: { color: "#fff", fontWeight: "700" },
//   pickerClose: { marginTop: 10, alignItems: "center", paddingVertical: 10 },
//   pickerCloseText: { color: "#8B0000", fontWeight: "700" },
// });

// export default EmployeePayrollScreen;





import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSelector } from "react-redux";
import { getStoredLanguage } from "../../app/i18ns";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import { useToast } from "../../constants/ToastContext";
import { BASE_URL, fetchData, getSessionToken } from "./api/Api";

const GOLD = "#FFE08A";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 6 }, (_, i) => currentYear - i); // last 6 years

const SCOPE_LABEL = {
  self: "Self",
  branch_overall: "Branch overall",
  department_overall: "Department overall",
  collection_department_overall: "Collection dept. overall",
};

const incentiveFormula = (b) => {
  if (b.calculationType === "per_gram") return `${b.base} g × ₹${b.value}/gm`;
  if (b.calculationType === "percentage")
    return `${b.value}% of ₹${Number(b.base).toLocaleString("en-IN")}`;
  return `Flat ₹${b.value}`;
};

const titleCase = (s) =>
  String(s || "")
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

const iconForEarning = (name) => {
  const n = String(name || "").toLowerCase();
  if (n.includes("basic")) return "wallet-outline";
  if (n.includes("incentive")) return "ribbon-outline";
  if (n.includes("overtime")) return "time-outline";
  if (n.includes("bonus")) return "gift-outline";
  if (n.includes("hra") || n.includes("rent")) return "home-outline";
  return "cash-outline";
};
const mapProfile = (res) => {
  const d = res?.data ?? {};
  const u = d?.user_data ?? d;
  const p = u?.personal_details ?? {};
  return {
    name: u?.admin_name ?? p?.employee_name ?? u?.full_name ?? u?.name,
    empId: u?.employee_id ?? p?.employee_id,
    photoUrl: u?.photo ?? p?.photo,
    designation: p?.designation ?? u?.designation,
  };
};

const normalizePhotoUrl = (value) => {
  const uri = String(value ?? "").trim();
  if (!uri) return null;
  if (uri.startsWith("//")) return `https:${uri}`;
  if (/^https?:\/\//i.test(uri)) {
    return uri.replace(/^http:\/\//i, "https://");
  }
  return `https://icspro.in/${uri.replace(/^\/+/, "")}`;
};

const EmployeePayrollScreen = () => {
  const navigation = useNavigation();
  const { showToast } = useToast();
  const profile = useSelector((state) => state?.auth?.profileDetails?.data);
const [apiProfile, setApiProfile] = useState(null);
const [photoFailed, setPhotoFailed] = useState(false);
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1); // 1-12
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);

  const [payroll, setPayroll] = useState(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [activeTab, setActiveTab] = useState("earnings");

  const scrollRef = useRef(null);
  const yCard = useRef(0);
  const yDed = useRef(0);

  const isCurrentMonth =
    selectedYear === now.getFullYear() && selectedMonth === now.getMonth() + 1;
useEffect(() => {
  const loadProfile = async () => {
    if (!profile?.id) return;
    try {
      const lang = await getStoredLanguage();
      const res = await fetchData("app-employee-view-profile", "POST", {
        user_id: profile.id,
        lang,
      });
      if (res?.text === "Success") setApiProfile(mapProfile(res));
    } catch (e) {
      console.log("Payroll header profile error:", e);
    }
  };
  loadProfile();
}, [profile?.id]);
  const changeMonth = (delta) => {
    let m = selectedMonth + delta;
    let y = selectedYear;
    if (m < 1) { m = 12; y -= 1; }
    if (m > 12) { m = 1; y += 1; }
    const isFuture =
      y > now.getFullYear() || (y === now.getFullYear() && m > now.getMonth() + 1);
    if (isFuture || y < YEARS[YEARS.length - 1]) return;
    setSelectedMonth(m);
    setSelectedYear(y);
  };

  const onTabPress = (tab) => {
    setActiveTab(tab);
    const y = yCard.current + (tab === "deductions" ? yDed.current : 0) - 8;
    scrollRef.current?.scrollTo({ y: Math.max(0, y), animated: true });
  };

  const loadPayroll = useCallback(async () => {
    if (!profile?.id) return;

    setLoading(true);
    setPayroll(null);

    try {
      const res = await fetchData("get-employee-payroll", "POST", {
        employeeId: profile.id,
        month: selectedMonth,
        year: selectedYear,
      });

      // if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
      //   setPayroll(res.data[0]);
      // } else {
      //   setPayroll(null);
      // }
      if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
  console.log("PAYROLL DATA:", JSON.stringify(res.data[0], null, 2));
  setPayroll(res.data[0]);
} else {
  console.log("PAYROLL NOT FOUND:", res);
  setPayroll(null);
}
    } catch (error) {
      console.log("Payroll fetch error:", error);
      showToast("Failed to load payroll", "error");
    } finally {
      setLoading(false);
    }
  }, [profile?.id, selectedMonth, selectedYear, showToast]);

  useEffect(() => {
    loadPayroll();
  }, [loadPayroll]);

  /**
   * Writes a PDF blob to disk using the platform-appropriate save flow.
   * Shared by the "direct PDF response" and "JSON-with-a-link" cases.
   */
  const saveBlobAsPdf = async (blob) => {
    const base64Data = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        // reader.result looks like "data:application/pdf;base64,JVBERi0x..."
        const base64 = reader.result.split(",")[1];
        resolve(base64);
      };
      reader.onerror = () => reject(new Error("Failed to read PDF data"));
      reader.readAsDataURL(blob);
    });

    const fileName = `Payslip-${payroll.monthYear || `${selectedMonth}-${selectedYear}`}.pdf`;

    if (Platform.OS === "android") {
      // 1. get (or ask for, once) a real folder the user picked
      let directoryUri = await AsyncStorage.getItem("DOWNLOADS_URI");

      if (!directoryUri) {
        const permission =
          await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
        if (!permission.granted) {
          Alert.alert("Permission needed", "Please choose a folder to save the PDF.");
          return;
        }
        directoryUri = permission.directoryUri;
        await AsyncStorage.setItem("DOWNLOADS_URI", directoryUri);
      }

      // 2. write the actual file into that folder
      const destFileUri = await FileSystem.StorageAccessFramework.createFileAsync(
        directoryUri,
        fileName,
        "application/pdf",
      );
      await FileSystem.StorageAccessFramework.writeAsStringAsync(destFileUri, base64Data, {
        encoding: FileSystem.EncodingType.Base64,
      });

      Alert.alert("Downloaded", `${fileName} saved to your chosen folder.`);
    } else {
      // iOS: save into the app's Documents directory, then offer "Save to Files"
      const destFileUri = `${FileSystem.documentDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(destFileUri, base64Data, {
        encoding: FileSystem.EncodingType.Base64,
      });

      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(destFileUri, {
          mimeType: "application/pdf",
          dialogTitle: "Save Payslip",
          UTI: "com.adobe.pdf",
        });
      } else {
        Alert.alert("Downloaded", `Saved to ${destFileUri}`);
      }
    }
  };

  /**
   * Download the payslip PDF for the currently loaded payroll record.
   */
  // const handleDownloadPdf = useCallback(async () => {
  //   if (!payroll?._id) {
  //     Alert.alert("Error", "No payroll record to download.");
  //     return;
  //   }

  //   try {
  //     setDownloading(true);

  //     const response = await fetch(`${BASE_URL}?url=payroll/export-pdf`, {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Accept: "application/pdf",
  //       },
  //       body: JSON.stringify({
  //         payrollId: payroll._id,
  //       }),
  //     });

  //     if (!response.ok) {
  //       throw new Error(`Server returned status ${response.status}`);
  //     }

  //     // Don't trust the content-type header — sniff the real bytes instead.
  //     const blob = await response.blob();

  //     const textPreview = await new Promise((resolve, reject) => {
  //       const reader = new FileReader();
  //       reader.onload = () => resolve(reader.result);
  //       reader.onerror = () => reject(new Error("Failed to read response body"));
  //       reader.readAsText(blob);
  //     });

  //     if (textPreview.trim().startsWith("%PDF")) {
  //       await saveBlobAsPdf(blob);
  //       return;
  //     }

  //     let json;
  //     try {
  //       json = JSON.parse(textPreview);
  //     } catch (parseErr) {
  //       throw new Error("Server did not return a valid PDF file.");
  //     }

  //     console.log("Payslip PDF endpoint returned JSON instead of a file:", json);

  //     const pdfLink = json?.url || json?.pdfUrl || json?.data?.url;

  //     if (pdfLink) {
  //       const fileResponse = await fetch(pdfLink);
  //       if (!fileResponse.ok) {
  //         throw new Error(`Failed to fetch generated PDF (status ${fileResponse.status})`);
  //       }
  //       const pdfBlob = await fileResponse.blob();
  //       await saveBlobAsPdf(pdfBlob);
  //       return;
  //     }

  //     throw new Error(json?.message || "Server did not return a PDF file.");
  //   } catch (err) {
  //     console.error("Payslip PDF download error:", err);
  //     Alert.alert("Error", err.message || "Failed to download payslip PDF.");
  //   } finally {
  //     setDownloading(false);
  //   }
  // }, [payroll, selectedMonth, selectedYear]);

const handleDownloadPdf = useCallback(async () => {
  const payrollId = payroll?._id || payroll?.id || payroll?.payrollId;

  console.log("PAYROLL OBJECT:", JSON.stringify(payroll, null, 2));
  console.log("PAYROLL ID:", payrollId);

  if (!payrollId) {
    Alert.alert(
      "Error",
      "Payroll ID is missing. Please check the payroll API response."
    );
    return;
  }

  try {
    setDownloading(true);

    const response = await fetch(`${BASE_URL}?url=payroll/export-pdf`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/pdf",
      },
      body: JSON.stringify({
        payrollId: payrollId,
      }),
    });

    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}`);
    }

    const blob = await response.blob();

    const textPreview = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Failed to read response body"));
      reader.readAsText(blob);
    });

    if (textPreview.trim().startsWith("%PDF")) {
      await saveBlobAsPdf(blob);
      return;
    }

    let json;
    try {
      setDownloading(true);
      const sessionToken = await getSessionToken();

      const response = await fetch(`${BASE_URL}payroll/export-pdf`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/pdf",
          ...(sessionToken ? { "x-session-token": sessionToken } : {}),
        },
        body: JSON.stringify({
          payrollId: payroll._id,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const contentType = (
        response.headers.get("content-type") || ""
      ).toLowerCase();
      if (
        contentType.includes("application/pdf") ||
        contentType.includes("application/octet-stream")
      ) {
        await saveBlobAsPdf(await response.blob());
        return;
      }

      let json;
      try {
        json = await response.json();
      } catch {
        throw new Error(
          `Unexpected payslip response (${contentType || "unknown content type"}).`,
        );
      }

      console.log("Payslip PDF endpoint returned JSON instead of a file:", json);

      const pdfLink = json?.url || json?.pdfUrl || json?.data?.url;

      if (pdfLink) {
        const fileResponse = await fetch(pdfLink);
        if (!fileResponse.ok) {
          throw new Error(`Failed to fetch generated PDF (status ${fileResponse.status})`);
        }
        const pdfBlob = await fileResponse.blob();
        await saveBlobAsPdf(pdfBlob);
        return;
      }

      throw new Error(json?.message || "Server did not return a PDF file.");
    } catch (err) {
      console.error("Payslip PDF download error:", err);
      Alert.alert("Error", err.message || "Failed to download payslip PDF.");
    } finally {
      setDownloading(false);
    }

    console.log("PDF API RESPONSE:", json);

    const pdfLink = json?.url || json?.pdfUrl || json?.data?.url;

    if (pdfLink) {
      const fileResponse = await fetch(pdfLink);

      if (!fileResponse.ok) {
        throw new Error(
          `Failed to fetch generated PDF (status ${fileResponse.status})`
        );
      }

      const pdfBlob = await fileResponse.blob();
      await saveBlobAsPdf(pdfBlob);
      return;
    }

    throw new Error(json?.message || "Server did not return a PDF file.");
  } catch (err) {
    console.error("Payslip PDF download error:", err);
    Alert.alert("Error", err.message || "Failed to download payslip PDF.");
  } finally {
    setDownloading(false);
  }
}, [payroll]);

  const formatCurrency = (value) =>
    `₹${Number(value ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  // ── UI ────────────────────────────────────────────────────────────────
const empName =
  apiProfile?.name || profile?.admin_name || profile?.full_name || "";
const empId = apiProfile?.empId || profile?.employee_id || "";
const designation = apiProfile?.designation || profile?.designation || "";
const photoUrl = normalizePhotoUrl(apiProfile?.photoUrl || profile?.photo);
const showPhoto = !!photoUrl && !photoFailed;

useEffect(() => {
  setPhotoFailed(false);
}, [photoUrl]);

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.profileRow}>
  <TouchableOpacity
    onPress={() => navigation.goBack()}
    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
  >
    <Ionicons name="arrow-back" size={wp(6)} color={GOLD} />
  </TouchableOpacity>

  {showPhoto ? (
    <Image
      source={{ uri: photoUrl }}
      style={styles.avatar}
      onError={() => setPhotoFailed(true)}
    />
  ) : (
    <View style={[styles.avatar, styles.avatarFallback]}>
      <Text style={styles.avatarLetter}>
        {(empName || empId || "?").charAt(0).toUpperCase()}
      </Text>
    </View>
  )}

  <View style={{ flex: 1 }}>
    <View style={styles.nameRow}>
      <Text numberOfLines={1} style={styles.empName}>{empName}</Text>
      {!!empId && (
        <View style={styles.idChip}>
          <Text style={styles.idChipText}>{empId}</Text>
        </View>
      )}
    </View>
    {!!designation && (
      <Text numberOfLines={1} style={styles.designation}>{designation}</Text>
    )}
  </View>

  <TouchableOpacity
    style={styles.bellBtn}
    onPress={() => navigation.navigate("Notification")}
  >
    <Ionicons name="notifications-outline" size={wp(5.5)} color={GOLD} />
  </TouchableOpacity>
</View>

      

      {/* Month pill: arrows change month, tap the names to pick */}
      <View style={styles.monthPill}>
        <TouchableOpacity
          onPress={() => changeMonth(-1)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="chevron-back" size={wp(5)} color={COLORS.primary} />
        </TouchableOpacity>

        <View style={styles.monthCenter}>
          <Ionicons name="calendar-outline" size={wp(4.5)} color={COLORS.primary} />
          <TouchableOpacity onPress={() => setShowMonthPicker(true)}>
            <Text style={styles.monthText}>{MONTHS[selectedMonth - 1]}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowYearPicker(true)}>
            <Text style={[styles.monthText, { color: COLORS.primary, marginLeft: wp(1.5) }]}>
              {selectedYear}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={() => changeMonth(1)}
          disabled={isCurrentMonth}
          style={isCurrentMonth && { opacity: 0.3 }}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="chevron-forward" size={wp(5)} color={COLORS.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderNetCard = () => (
    <View style={styles.netCard}>
      <View style={styles.netTopRow}>
        <Text style={styles.netLabel}>
          {`NET PAYABLE - ${MONTHS[selectedMonth - 1].toUpperCase()} ${selectedYear}`}
        </Text>
        <View style={styles.creditBadge}>
          <View style={styles.creditDot} />
          <Text style={styles.creditText}>
            {titleCase(payroll.payrollStatus) || "Pending"}
          </Text>
        </View>
      </View>

      <Text style={styles.netAmount}>
        {formatCurrency(payroll.netSalary)}
        <Text style={styles.perMonth}> / month</Text>
      </Text>

      <View style={styles.grossRow}>
        <Text style={styles.grossText}>
          Gross: <Text style={styles.grossValue}>{formatCurrency(payroll.grossSalary)}</Text>
        </Text>
        <View style={styles.grossDivider} />
        <Text style={styles.grossText}>
          Deductions:{" "}
          <Text style={[styles.grossValue, { color: GOLD }]}>
            {formatCurrency(payroll.totalDeductions)}
          </Text>
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.downloadBtn, downloading && { opacity: 0.6 }]}
        onPress={handleDownloadPdf}
        disabled={downloading}
      >
        {downloading ? (
          <ActivityIndicator color="#5A3A00" />
        ) : (
          <>
            <Ionicons name="download-outline" size={wp(4.5)} color="#5A3A00" />
            <Text style={styles.downloadText}>Download Payslip</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );

  const renderAttendance = () => {
    const total = Number(payroll.totalWorkingDays) || 0;
    const payable = Number(payroll.daysWorked) || 0;
    const unpaid = payroll.unpaidDays ?? Math.max(0, total - payable);
    const pct = total ? Math.min(100, (payable / total) * 100) : 0;

    const hasOvertime = payroll.overtimeHours != null;

    const extras = [
      ["Half day", payroll.halfDayCount],
      ["Absent", payroll.absentDaysCount ?? payroll.daysAbsent],
      ["Holiday", payroll.holidayDaysCount],
      ["Week off", payroll.weekOffDaysCount],
      ["Not marked", payroll.unmarkedDays],
    ].filter(([, v]) => Number(v) > 0);

    return (
      <View style={styles.sectionCard}>
        <View style={styles.sectionHead}>
          <View style={styles.sectionTitleRow}>
            <View style={styles.sectionBar} />
            <Text style={styles.sectionTitle}>ATTENDANCE SUMMARY</Text>
          </View>
          <Text style={styles.sectionSub}>
            {MONTHS[selectedMonth - 1].slice(0, 3)} {selectedYear}
          </Text>
        </View>

        <View style={styles.statsBox}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Present</Text>
            <Text style={styles.statValue}>
              {payroll.presentDays ?? 0}
              <Text style={styles.statUnit}> Days</Text>
            </Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Leave</Text>
            <Text style={styles.statValue}>
              {payroll.leaveDaysCount ?? 0}
              <Text style={styles.statUnit}> Days</Text>
            </Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>{hasOvertime ? "Overtime" : "Absent"}</Text>
            <Text style={styles.statValue}>
              {hasOvertime
                ? payroll.overtimeHours
                : payroll.absentDaysCount ?? payroll.daysAbsent ?? 0}
              <Text style={styles.statUnit}>{hasOvertime ? " Hrs" : " Days"}</Text>
            </Text>
          </View>
        </View>

        <View style={styles.rateRow}>
          <Text style={styles.rateLabel}>
            Payable {payable} of {total} days
          </Text>
          <Text style={styles.rateValue}>{pct.toFixed(1)}%</Text>
        </View>
        <View style={styles.rateTrack}>
          <View style={[styles.rateFill, { width: `${pct}%` }]} />
        </View>

        {extras.length > 0 && (
          <Text style={[styles.sectionSub, { marginTop: hp(1) }]}>
            {extras.map(([l, v]) => `${l}: ${v}`).join("  ·  ")}
          </Text>
        )}

        {unpaid > 0 && payroll.perDaySalary != null && (
          <Text style={[styles.sectionSub, { marginTop: hp(0.6) }]}>
            Loss of pay: {unpaid} day{unpaid === 1 ? "" : "s"} ×{" "}
            {formatCurrency(payroll.perDaySalary)} = {formatCurrency(payroll.lopDeduction)}
          </Text>
        )}
      </View>
    );
  };

  const renderIncentive = () => {
    const rows = Array.isArray(payroll.incentiveBreakdown) ? payroll.incentiveBreakdown : [];
    if (!rows.length) return null;

    return (
      <View style={styles.sectionCard}>
        <View style={styles.sectionHead}>
          <View style={styles.sectionTitleRow}>
            <View style={styles.sectionBar} />
            <Text style={styles.sectionTitle}>INCENTIVE</Text>
          </View>
          <Text style={styles.sectionSub}>
            {rows.length} rule{rows.length > 1 ? "s" : ""} applied
          </Text>
        </View>

        {rows.map((b, i) => (
          <View key={b.ruleId || i} style={styles.incCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.incName}>{b.name}</Text>
              <Text style={styles.sectionSub}>
                {SCOPE_LABEL[b.scope] || b.scope}
                {b.matched ? ` · ${b.matched} item${b.matched > 1 ? "s" : ""}` : ""}
              </Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.sectionSub}>{incentiveFormula(b)}</Text>
              <Text style={styles.incAmount}>{formatCurrency(b.amount)}</Text>
            </View>
          </View>
        ))}

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total Incentive</Text>
          <Text style={styles.totalAmount}>{formatCurrency(payroll.incentiveAmount)}</Text>
        </View>
      </View>
    );
  };

  const renderBreakdown = () => {
    const earningItems = (payroll.additionsBreakdown || [])
      .filter((c) => Number(c.computed) > 0)
      .map((c, i) => ({
        id: c._id || String(i),
        label: titleCase(c.name),
        amount: c.computed,
        icon: iconForEarning(c.name),
      }));

    const deductionItems = [
      ["Loss of Pay", payroll.lopDeduction, "remove-circle-outline"],
      ["PF (Provident Fund)", payroll.pfDeduction, "document-text-outline"],
      ["ESI (Medical Insurance)", payroll.esiDeduction, "heart-outline"],
      ["Other Deductions", payroll.otherDeductions, "cash-outline"],
    ]
      .filter(([, v]) => Number(v) > 0)
      .map(([label, amount, icon]) => ({ id: label, label, amount, icon }));

    const isEarn = activeTab === "earnings";

    return (
      <View
        style={styles.sectionCard}
        onLayout={(e) => (yCard.current = e.nativeEvent.layout.y)}
      >
        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            onPress={() => onTabPress("earnings")}
            style={[styles.tab, isEarn && styles.tabActive]}
          >
            <Text style={[styles.tabText, isEarn && styles.tabTextActive]}>
              {`Earnings (${earningItems.length})`}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => onTabPress("deductions")}
            style={[styles.tab, !isEarn && styles.tabActive]}
          >
            <Text style={[styles.tabText, !isEarn && styles.tabTextActive]}>
              {`Deductions (${deductionItems.length})`}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Earnings list */}
        {earningItems.map((item) => (
          <View key={item.id} style={styles.lineRow}>
            <View style={styles.lineIcon}>
              <Ionicons name={item.icon} size={wp(4.5)} color="#7A5A00" />
            </View>
            <Text style={styles.lineLabel}>{item.label}</Text>
            <Text style={styles.lineAmount}>{formatCurrency(item.amount)}</Text>
          </View>
        ))}
        {earningItems.length === 0 && (
          <Text style={[styles.sectionSub, { paddingVertical: hp(1) }]}>No earnings</Text>
        )}
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total Earnings</Text>
          <Text style={styles.totalAmount}>{formatCurrency(payroll.grossSalary)}</Text>
        </View>

        {/* Deductions list */}
        <View
          style={styles.dedHeader}
          onLayout={(e) => (yDed.current = e.nativeEvent.layout.y)}
        >
          <Text style={styles.dedHeaderText}>DEDUCTIONS BREAKDOWN</Text>
          <Text style={styles.autoText}>AUTO-DEDUCTED</Text>
        </View>

        {deductionItems.map((item) => (
          <View key={item.id} style={styles.lineRow}>
            <View style={styles.lineIcon}>
              <Ionicons name={item.icon} size={wp(4.5)} color="#7A5A00" />
            </View>
            <Text style={styles.lineLabel}>{item.label}</Text>
            <Text style={styles.lineAmount}>{formatCurrency(item.amount)}</Text>
          </View>
        ))}
        {deductionItems.length === 0 && (
          <Text style={[styles.sectionSub, { paddingVertical: hp(1) }]}>No deductions</Text>
        )}
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total Deductions</Text>
          <Text style={styles.totalAmount}>{formatCurrency(payroll.totalDeductions)}</Text>
        </View>
      </View>
    );
  };

  const renderPayment = () => (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHead}>
        <View style={styles.sectionTitleRow}>
          <View style={styles.sectionBar} />
          <Text style={styles.sectionTitle}>PAYMENT DETAILS</Text>
        </View>
      </View>

      <View style={styles.payRow}>
        <Text style={styles.payLabel}>Pay Period</Text>
        <Text style={styles.payValue}>
          {payroll.monthYear || `${MONTHS[selectedMonth - 1]} ${selectedYear}`}
        </Text>
      </View>
      <View style={styles.payRow}>
        <Text style={styles.payLabel}>Net Salary</Text>
        <Text style={styles.payValue}>{formatCurrency(payroll.netSalary)}</Text>
      </View>
      <View style={styles.payRow}>
        <Text style={styles.payLabel}>Payment Status</Text>
        <View style={styles.statusChip}>
          <Text style={styles.statusChipText}>
            {titleCase(payroll.payrollStatus) || "Pending"}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {renderHeader()}

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : !payroll ? (
        <View style={styles.centerBox}>
          <Text style={styles.emptyText}>
            No payroll record found for {MONTHS[selectedMonth - 1]} {selectedYear}
          </Text>
        </View>
      ) : (
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {renderNetCard()}
          {renderAttendance()}
          {renderIncentive()}
          {renderBreakdown()}
          {renderPayment()}
        </ScrollView>
      )}

      <PickerModal
        visible={showMonthPicker}
        title="Select Month"
        data={MONTHS.map((m, i) => ({ label: m, value: i + 1 }))}
        isActive={(v) => v === selectedMonth}
        onSelect={(v) => {
          setSelectedMonth(v);
          setShowMonthPicker(false);
        }}
        onClose={() => setShowMonthPicker(false)}
      />
      <PickerModal
        visible={showYearPicker}
        title="Select Year"
        data={YEARS.map((y) => ({ label: String(y), value: y }))}
        isActive={(v) => v === selectedYear}
        onSelect={(v) => {
          setSelectedYear(v);
          setShowYearPicker(false);
        }}
        onClose={() => setShowYearPicker(false)}
      />
    </View>
  );
};

const PickerModal = ({ visible, title, data, isActive, onSelect, onClose }) => (
  <Modal visible={visible} transparent animationType="fade">
    <View style={styles.overlay}>
      <View style={styles.pickerCard}>
        <Text style={styles.pickerTitle}>{title}</Text>
        <ScrollView style={{ maxHeight: 320 }}>
          {data.map((d) => (
            <TouchableOpacity
              key={d.value}
              style={[styles.pickerOption, isActive(d.value) && styles.pickerOptionActive]}
              onPress={() => onSelect(d.value)}
            >
              <Text
                style={[
                  styles.pickerOptionText,
                  isActive(d.value) && styles.pickerOptionTextActive,
                ]}
              >
                {d.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <TouchableOpacity style={styles.pickerClose} onPress={onClose}>
          <Text style={styles.pickerCloseText}>Close</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAF8F6" },
  centerBox: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20 },
  emptyText: { color: "#666", fontSize: wp(3.6), textAlign: "center" },
  scrollContent: { padding: wp(4), paddingBottom: hp(5) },

  /* header */
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: hp(1.5),
    paddingBottom: hp(2),
    paddingHorizontal: wp(4),
    borderBottomLeftRadius: wp(6),
    borderBottomRightRadius: wp(6),
  },
  profileRow: { flexDirection: "row", alignItems: "center" },
  avatar: {
    width: wp(12),
    height: wp(12),
    borderRadius: wp(6),
    marginHorizontal: wp(3),
    borderWidth: 2,
    borderColor: GOLD,
    backgroundColor: "#ccc",
  },
  avatarFallback: { alignItems: "center", justifyContent: "center" },
  avatarLetter: { fontFamily: "Poppins_600SemiBold", fontSize: wp(5), color: "#fff" },
  nameRow: { flexDirection: "row", alignItems: "center" },
  empName: { fontFamily: "Poppins_600SemiBold", fontSize: wp(4), color: "#fff", maxWidth: wp(32) },
  idChip: {
    marginLeft: wp(2),
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: wp(1),
    paddingHorizontal: wp(1.8),
  },
  idChipText: { fontFamily: "Poppins_500Medium", fontSize: wp(2.6), color: "#fff" },
  designation: { fontFamily: "Poppins_400Regular", fontSize: wp(3), color: GOLD },
  bellBtn: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(5),
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  monthPill: {
    marginTop: hp(2),
    backgroundColor: "#fff",
    borderRadius: wp(2.5),
    paddingVertical: hp(1.1),
    paddingHorizontal: wp(4),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  monthCenter: { flexDirection: "row", alignItems: "center" },
  monthText: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: wp(3.8),
    color: "#222",
    marginLeft: wp(2),
  },

  /* net card */
  netCard: {
    backgroundColor: COLORS.primary,
    borderRadius: wp(4),
    padding: wp(4),
    marginBottom: hp(2),
  },
  netTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  netLabel: {
    flex: 1,
    fontFamily: "Poppins_500Medium",
    fontSize: wp(2.8),
    color: "rgba(255,255,255,0.8)",
  },
  creditBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: GOLD,
    borderRadius: wp(5),
    paddingHorizontal: wp(2.5),
    paddingVertical: hp(0.3),
  },
  creditDot: {
    width: wp(1.8),
    height: wp(1.8),
    borderRadius: wp(1),
    backgroundColor: "#2E9E4F",
    marginRight: wp(1.3),
  },
  creditText: { fontFamily: "Poppins_600SemiBold", fontSize: wp(2.8), color: "#5A3A00" },
  netAmount: { fontFamily: "Poppins_700Bold", fontSize: wp(7.5), color: "#fff", marginTop: hp(0.8) },
  perMonth: { fontFamily: "Poppins_400Regular", fontSize: wp(3.6), color: "rgba(255,255,255,0.85)" },
  grossRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: "rgba(0,0,0,0.18)",
    borderRadius: wp(2),
    paddingVertical: hp(1),
    marginTop: hp(1.2),
  },
  grossText: { fontFamily: "Poppins_400Regular", fontSize: wp(3), color: "rgba(255,255,255,0.8)" },
  grossValue: { fontFamily: "Poppins_600SemiBold", color: "#fff" },
  grossDivider: { width: 1, height: hp(2.5), backgroundColor: "rgba(255,255,255,0.3)" },
  downloadBtn: {
    marginTop: hp(1.4),
    backgroundColor: GOLD,
    borderRadius: wp(2.5),
    paddingVertical: hp(1.2),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  downloadText: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: wp(3.6),
    color: "#5A3A00",
    marginLeft: wp(2),
  },

  /* section cards */
  sectionCard: {
    backgroundColor: "#fff",
    borderRadius: wp(4),
    padding: wp(4),
    marginBottom: hp(2),
    borderWidth: 1,
    borderColor: "#F0EAE4",
  },
  sectionHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: hp(1.2),
  },
  sectionTitleRow: { flexDirection: "row", alignItems: "center" },
  sectionBar: {
    width: wp(1.2),
    height: hp(2),
    borderRadius: wp(1),
    backgroundColor: COLORS.primary,
    marginRight: wp(2),
  },
  sectionTitle: { fontFamily: "Poppins_600SemiBold", fontSize: wp(3.2), color: "#222" },
  sectionSub: { fontFamily: "Poppins_400Regular", fontSize: wp(3), color: "#888" },

  statsBox: {
    flexDirection: "row",
    backgroundColor: "#FFF8EC",
    borderWidth: 1,
    borderColor: "#F7E2B8",
    borderRadius: wp(2.5),
    paddingVertical: hp(1.2),
  },
  statItem: { flex: 1, alignItems: "center" },
  statDivider: { width: 1, backgroundColor: "#F0DDB0" },
  statLabel: { fontFamily: "Poppins_400Regular", fontSize: wp(3), color: "#777" },
  statValue: { fontFamily: "Poppins_700Bold", fontSize: wp(5), color: "#222", marginTop: hp(0.3) },
  statUnit: { fontFamily: "Poppins_400Regular", fontSize: wp(3), color: "#777" },
  rateRow: { flexDirection: "row", justifyContent: "space-between", marginTop: hp(1.5) },
  rateLabel: { fontFamily: "Poppins_400Regular", fontSize: wp(3), color: "#555" },
  rateValue: { fontFamily: "Poppins_700Bold", fontSize: wp(3.2), color: COLORS.primary },
  rateTrack: {
    height: hp(0.9),
    borderRadius: hp(0.5),
    backgroundColor: "#F3E7C9",
    marginTop: hp(0.6),
    overflow: "hidden",
  },
  rateFill: { height: "100%", borderRadius: hp(0.5), backgroundColor: COLORS.primary },

  /* incentive */
  incCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF8EC",
    borderRadius: wp(2.5),
    padding: wp(3),
    marginBottom: hp(1),
  },
  incName: { fontFamily: "Poppins_600SemiBold", fontSize: wp(3.5), color: "#222" },
  incAmount: { fontFamily: "Poppins_700Bold", fontSize: wp(3.8), color: "#15803d", marginTop: 2 },

  /* tabs + lines */
  tabs: {
    flexDirection: "row",
    backgroundColor: "#FFF8EC",
    borderRadius: wp(2.5),
    padding: wp(0.8),
    marginBottom: hp(1),
  },
  tab: { flex: 1, paddingVertical: hp(1), borderRadius: wp(2), alignItems: "center" },
  tabActive: { backgroundColor: COLORS.primary },
  tabText: { fontFamily: "Poppins_600SemiBold", fontSize: wp(3.4), color: "#333" },
  tabTextActive: { color: "#fff" },
  lineRow: { flexDirection: "row", alignItems: "center", paddingVertical: hp(1.2) },
  lineIcon: {
    width: wp(8),
    height: wp(8),
    borderRadius: wp(2.5),
    backgroundColor: GOLD,
    alignItems: "center",
    justifyContent: "center",
    marginRight: wp(3),
  },
  lineLabel: { flex: 1, fontFamily: "Poppins_500Medium", fontSize: wp(3.5), color: "#333" },
  lineAmount: { fontFamily: "Poppins_600SemiBold", fontSize: wp(3.5), color: "#222" },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#F0DDB0",
    borderStyle: "dashed",
    marginTop: hp(0.8),
    paddingTop: hp(1.2),
  },
  totalLabel: { fontFamily: "Poppins_600SemiBold", fontSize: wp(3.6), color: "#333" },
  totalAmount: { fontFamily: "Poppins_700Bold", fontSize: wp(4), color: COLORS.primary },
  dedHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: hp(2),
    marginBottom: hp(0.5),
  },
  dedHeaderText: { fontFamily: "Poppins_500Medium", fontSize: wp(2.9), color: "#777" },
  autoText: { fontFamily: "Poppins_600SemiBold", fontSize: wp(2.7), color: COLORS.primary },

  /* payment */
  payRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: hp(0.9),
  },
  payLabel: { fontFamily: "Poppins_400Regular", fontSize: wp(3.4), color: "#777" },
  payValue: { fontFamily: "Poppins_600SemiBold", fontSize: wp(3.6), color: "#222" },
  statusChip: {
    backgroundColor: "#DCFCE7",
    borderRadius: wp(5),
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.3),
  },
  statusChipText: { fontFamily: "Poppins_600SemiBold", fontSize: wp(3), color: "#166534" },

  /* month / year picker modal */
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 30,
  },
  pickerCard: { backgroundColor: "#fff", borderRadius: wp(3), padding: wp(4) },
  pickerTitle: { fontFamily: "Poppins_600SemiBold", fontSize: wp(4), marginBottom: hp(1), color: "#111" },
  pickerOption: { paddingVertical: hp(1.4), paddingHorizontal: wp(3), borderRadius: wp(2) },
  pickerOptionActive: { backgroundColor: COLORS.primary },
  pickerOptionText: { fontFamily: "Poppins_400Regular", fontSize: wp(3.6), color: "#333" },
  pickerOptionTextActive: { color: "#fff", fontFamily: "Poppins_600SemiBold" },
  pickerClose: { marginTop: hp(1), alignItems: "center", paddingVertical: hp(1.2) },
  pickerCloseText: { fontFamily: "Poppins_600SemiBold", color: COLORS.primary },
});

export default EmployeePayrollScreen;