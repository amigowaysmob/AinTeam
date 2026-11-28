import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSelector } from "react-redux";
import { useToast } from "../../constants/ToastContext";
import { fetchData } from "./api/Api";
import CommonHeader from "./CommonHeader";

const BASE_URL = "https://icspro.in/api/";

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

const EmployeePayrollScreen = () => {
  const navigation = useNavigation();
  const { showToast } = useToast();
  const profile = useSelector((state) => state?.auth?.profileDetails?.data);

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1); // 1-12
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);

  const [payroll, setPayroll] = useState(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);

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

      if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
        setPayroll(res.data[0]);
      } else {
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
  const handleDownloadPdf = useCallback(async () => {
    if (!payroll?._id) {
      Alert.alert("Error", "No payroll record to download.");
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
          payrollId: payroll._id,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      // Don't trust the content-type header — sniff the real bytes instead.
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
        json = JSON.parse(textPreview);
      } catch (parseErr) {
        throw new Error("Server did not return a valid PDF file.");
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
  }, [payroll, selectedMonth, selectedYear]);

  const formatCurrency = (value) =>
    `₹${Number(value ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  // ── Section renderers (use payroll + formatCurrency) ──────────────────

  const renderAttendance = () => {
    const total = Number(payroll.totalWorkingDays) || 0;
    const payable = Number(payroll.daysWorked) || 0;
    const unpaid = payroll.unpaidDays ?? Math.max(0, total - payable);
    const pct = total ? Math.min(100, (payable / total) * 100) : 0;

    const chips = [
      ["Present", payroll.presentDays, "#166534", "#dcfce7"],
      ["Half day", payroll.halfDayCount, "#92400e", "#fef3c7"],
      ["Absent", payroll.absentDaysCount ?? payroll.daysAbsent, "#991b1b", "#fee2e2"],
      ["Leave", payroll.leaveDaysCount, "#0e7490", "#cffafe"],
      ["Holiday", payroll.holidayDaysCount, "#4b5563", "#f3f4f6"],
      ["Week off", payroll.weekOffDaysCount, "#4b5563", "#f3f4f6"],
    ];
    if (Number(payroll.unmarkedDays) > 0) {
      chips.push(["Not marked", payroll.unmarkedDays, "#6b7280", "#f9fafb"]);
    }

    return (
      <View style={styles.section}>
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitleNoMargin}>Attendance</Text>
          <Text style={styles.mutedSmall}>{total} days in month</Text>
        </View>

        <View style={styles.chipWrap}>
          {chips.map(([label, value, color, bg]) => (
            <View key={label} style={[styles.chip, { backgroundColor: bg }]}>
              <Text style={[styles.chipValue, { color }]}>{value ?? 0}</Text>
              <Text style={[styles.chipLabel, { color }]}>{label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.payableRow}>
          <Text style={styles.rowBold}>
            Payable {payable} of {total} days
          </Text>
          <Text style={styles.mutedSmall}>
            {unpaid > 0 ? `${unpaid} unpaid` : "Full month paid"}
          </Text>
        </View>
        <View style={styles.barTrack}>
          <View style={[styles.barFill, { width: `${pct}%` }]} />
        </View>

        {unpaid > 0 && payroll.perDaySalary != null && (
          <Text style={[styles.mutedSmall, { marginTop: 6 }]}>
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
      <View style={styles.section}>
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitleNoMargin}>Incentive</Text>
          <Text style={styles.mutedSmall}>
            {rows.length} rule{rows.length > 1 ? "s" : ""} applied
          </Text>
        </View>

        {rows.map((b, i) => (
          <View key={b.ruleId || i} style={styles.incCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.incName}>{b.name}</Text>
              <Text style={styles.mutedSmall}>
                {SCOPE_LABEL[b.scope] || b.scope}
                {b.matched ? ` · ${b.matched} item${b.matched > 1 ? "s" : ""}` : ""}
              </Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.mutedSmall}>{incentiveFormula(b)}</Text>
              <Text style={styles.incAmount}>{formatCurrency(b.amount)}</Text>
            </View>
          </View>
        ))}

        <Row label="Total Incentive" value={formatCurrency(payroll.incentiveAmount)} bold />
      </View>
    );
  };

  const renderEarnings = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Earnings</Text>
      {(payroll.additionsBreakdown || [])
        .filter((c) => Number(c.computed) > 0)
        .map((item, i) => (
          <Row
            key={item._id || i}
            label={titleCase(item.name)}
            value={formatCurrency(item.computed)}
          />
        ))}
      <Row label="Gross Salary" value={formatCurrency(payroll.grossSalary)} bold />
    </View>
  );

  const renderDeductions = () => {
    const items = [
      ["Loss of Pay", payroll.lopDeduction],
      ["PF", payroll.pfDeduction],
      ["ESI", payroll.esiDeduction],
      ["Other Deductions", payroll.otherDeductions],
    ].filter(([, v]) => Number(v) > 0);

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Deductions</Text>
        {items.map(([label, v]) => (
          <Row key={label} label={label} value={formatCurrency(v)} />
        ))}
        {items.length === 0 && <Text style={styles.mutedSmall}>No deductions</Text>}
        <Row label="Total Deductions" value={formatCurrency(payroll.totalDeductions)} bold />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <CommonHeader title="Employee Payroll" onBackPress={() => navigation.goBack()} />

      {/* Filter Row */}
      <View style={styles.filterRow}>
        <TouchableOpacity style={styles.filterBtn} onPress={() => setShowMonthPicker(true)}>
          <Text style={styles.filterText}>{MONTHS[selectedMonth - 1]}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.filterBtn} onPress={() => setShowYearPicker(true)}>
          <Text style={styles.filterText}>{selectedYear}</Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#8B0000" />
        </View>
      ) : !payroll ? (
        <View style={styles.centerBox}>
          <Text style={styles.emptyText}>
            No payroll record found for {MONTHS[selectedMonth - 1]} {selectedYear}
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Summary Card */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryMonth}>{payroll.monthYear}</Text>
            <Text style={styles.netSalary}>{formatCurrency(payroll.netSalary)}</Text>
            <Text style={styles.statusBadge}>
              {payroll.payrollStatus?.toUpperCase() || "PENDING"}
            </Text>
          </View>

          {renderAttendance()}
          {renderIncentive()}
          {renderEarnings()}
          {renderDeductions()}

          {/* Net Salary */}
          <View style={styles.section}>
            <Row label="Net Salary" value={formatCurrency(payroll.netSalary)} bold big />
          </View>

          {/* Download Button */}
          <TouchableOpacity
            style={[styles.downloadBtn, downloading && styles.downloadBtnDisabled]}
            onPress={handleDownloadPdf}
            disabled={downloading}
          >
            {downloading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.downloadText}>Download Payslip (PDF)</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      )}

      {/* Month Picker Modal */}
      <Modal visible={showMonthPicker} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.pickerCard}>
            <Text style={styles.pickerTitle}>Select Month</Text>
            <ScrollView style={{ maxHeight: 320 }}>
              {MONTHS.map((m, idx) => (
                <TouchableOpacity
                  key={m}
                  style={[
                    styles.pickerOption,
                    selectedMonth === idx + 1 && styles.pickerOptionActive,
                  ]}
                  onPress={() => {
                    setSelectedMonth(idx + 1);
                    setShowMonthPicker(false);
                  }}
                >
                  <Text
                    style={[
                      styles.pickerOptionText,
                      selectedMonth === idx + 1 && styles.pickerOptionTextActive,
                    ]}
                  >
                    {m}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.pickerClose} onPress={() => setShowMonthPicker(false)}>
              <Text style={styles.pickerCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Year Picker Modal */}
      <Modal visible={showYearPicker} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.pickerCard}>
            <Text style={styles.pickerTitle}>Select Year</Text>
            <ScrollView style={{ maxHeight: 320 }}>
              {YEARS.map((y) => (
                <TouchableOpacity
                  key={y}
                  style={[styles.pickerOption, selectedYear === y && styles.pickerOptionActive]}
                  onPress={() => {
                    setSelectedYear(y);
                    setShowYearPicker(false);
                  }}
                >
                  <Text
                    style={[
                      styles.pickerOptionText,
                      selectedYear === y && styles.pickerOptionTextActive,
                    ]}
                  >
                    {y}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.pickerClose} onPress={() => setShowYearPicker(false)}>
              <Text style={styles.pickerCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const Row = ({ label, value, bold, big }) => (
  <View style={styles.row}>
    <Text style={[styles.rowLabel, bold && styles.rowBold]}>{label}</Text>
    <Text style={[styles.rowValue, bold && styles.rowBold, big && styles.rowBig]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },

  filterRow: {
    flexDirection: "row",
    backgroundColor: "#8B0000",
    padding: 12,
    gap: 10,
  },
  filterBtn: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
  },
  filterText: { color: "#fff", fontWeight: "700", fontSize: 15 },

  centerBox: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20 },
  emptyText: { color: "#666", fontSize: 14, textAlign: "center" },

  scrollContent: { padding: 16, paddingBottom: 40 },

  summaryCard: {
    backgroundColor: "#8B0000",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    marginBottom: 16,
  },
  summaryMonth: { color: "#fff", fontSize: 14, opacity: 0.85, marginBottom: 6 },
  netSalary: { color: "#fff", fontSize: 28, fontWeight: "800", marginBottom: 8 },
  statusBadge: {
    color: "#fff",
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    fontSize: 12,
    fontWeight: "700",
    overflow: "hidden",
  },

  section: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#8B0000",
    marginBottom: 10,
  },
  sectionTitleNoMargin: {
    fontSize: 15,
    fontWeight: "700",
    color: "#8B0000",
  },
  sectionHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  mutedSmall: { fontSize: 12, color: "#6b7280" },

  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { width: "31%", borderRadius: 10, paddingVertical: 10, alignItems: "center" },
  chipValue: { fontSize: 18, fontWeight: "800" },
  chipLabel: { fontSize: 11, fontWeight: "700", marginTop: 2 },

  payableRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
    marginBottom: 6,
  },
  barTrack: { height: 7, borderRadius: 4, backgroundColor: "#e5e7eb", overflow: "hidden" },
  barFill: { height: 7, backgroundColor: "#15803d", borderRadius: 4 },

  incCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f3ff",
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  incName: { fontSize: 14, fontWeight: "700", color: "#111" },
  incAmount: { fontSize: 15, fontWeight: "800", color: "#15803d", marginTop: 2 },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#eee",
  },
  rowLabel: { fontSize: 13, color: "#444" },
  rowValue: { fontSize: 13, color: "#222", fontWeight: "500" },
  rowBold: { fontWeight: "800", color: "#000" },
  rowBig: { fontSize: 16 },

  downloadBtn: {
    backgroundColor: "#8B0000",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 8,
  },
  downloadBtnDisabled: { opacity: 0.6 },
  downloadText: { color: "#fff", fontWeight: "700", fontSize: 15 },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 30,
  },
  pickerCard: { backgroundColor: "#fff", borderRadius: 12, padding: 16 },
  pickerTitle: { fontSize: 16, fontWeight: "700", marginBottom: 10, color: "#111" },
  pickerOption: { paddingVertical: 12, paddingHorizontal: 10, borderRadius: 8 },
  pickerOptionActive: { backgroundColor: "#8B0000" },
  pickerOptionText: { fontSize: 14, color: "#333" },
  pickerOptionTextActive: { color: "#fff", fontWeight: "700" },
  pickerClose: { marginTop: 10, alignItems: "center", paddingVertical: 10 },
  pickerCloseText: { color: "#8B0000", fontWeight: "700" },
});

export default EmployeePayrollScreen;