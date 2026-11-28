import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  Linking,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import ImageViewing from "react-native-image-viewing";
import Pdf from "react-native-pdf";
import { WebView } from "react-native-webview";
import { useSelector } from "react-redux";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import { useToast } from "../../constants/ToastContext";
import { BASE_URL, fetchData } from "./api/Api";
import ApplyLeaveModal from "./ApplyLeaveModal";
import CommonHeader from "./CommonHeader";

// Adjust this to wherever your uploaded employee images are actually served from
const IMAGE_BASE_URL = "https://icspro.in/uploads/";
const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");

// Host that serves /assets/images/leaveProofs/... (adjust if different)
const FILE_BASE_URL = "https://icspro.in";
const MAX_PROOF_MB = 10;
const MAX_PROOF_FILES = 5;

const statuses = ["All", "Pending", "Approved", "Rejected"];

const LeaveManagement = () => {
  const navigation = useNavigation();
   const topInset = StatusBar.currentHeight || 30;
  const bottomInset = 24;
  const profileDetails = useSelector(
    (state) => state?.auth?.profileDetails?.data,
  );
  console.log(profileDetails,"profiledetails_leavemanagement")

  const [selectedStatus, setSelectedStatus] = useState("All");
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [leaves, setLeaves] = useState([]);

  const [modalVisible, setModalVisible] = useState(false);
  const [leaveType, setLeaveType] = useState(""); // selected option object { value, label, ... }
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [permissionDate, setPermissionDate] = useState("");
  const [fromTime, setFromTime] = useState("");
  const [toTime, setToTime] = useState("");
  const [reason, setReason] = useState("");
  const [leaveTypeArr, seleaveTypeArr] = useState([]);
  const [customShiftSlots, setCustomShiftSlots] = useState([]);
  const [halfDaySplit, setHalfDaySplit] = useState(null);
  const [slotStart, setSlotStart] = useState("");
  const [slotEnd, setSlotEnd] = useState("");
  const [slotDate, setSlotDate] = useState("");

  // --- Half Day fields (non-customshift employees) ---
  const [halfDayDate, setHalfDayDate] = useState("");
  const [halfDayPart, setHalfDayPart] = useState(null); // { label, start, end }

  // --- Emergency leave proof (image / PDF / Word) ---
  const [proofFiles, setProofFiles] = useState([]);

  const [loading, setLoading] = useState(false);
  const [sourceModal, setSourceModal] = useState(false);
const [onPickedCb, setOnPickedCb] = useState(null);
  // const [previewUri, setPreviewUri] = useState(null);
const [docUri, setDocUri] = useState(null);
const [docName, setDocName] = useState("");
const [docLoading, setDocLoading] = useState(true);
const [previewUri, setPreviewUri] = useState(null);
const openProof = (f) => {
  const url = `${FILE_BASE_URL}${f.url}`;
  const fileName = f?.name || f?.url || "";
  const isImage = /\.(jpe?g|png|gif|webp|heic)$/i.test(fileName);
  const isDoc = /\.(pdf|docx?)$/i.test(fileName);

  if (isImage) {
    setPreviewUri(url);
  } else if (isDoc) {
    setDocName(f?.name || "Document");
    setDocLoading(true);
    // Android la PDF/Word direct render aagadhu, so Google viewer use pannrom
    const viewerUrl =
      Platform.OS === "ios" && /\.pdf$/i.test(fileName)
        ? url
        : `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(url)}`;
    setDocUri(viewerUrl);
  } else {
    Linking.openURL(url);
  }
};

const closeDoc = () => setDocUri(null);


// const openProof = (f) => {
//   const url = `${FILE_BASE_URL}${f.url}`;
//   const isImage = /\.(jpe?g|png|gif|webp|heic)$/i.test(f?.name || f?.url || "");
//   if (isImage) {
//     setPreviewUri(url);
//   } else {
//     Linking.openURL(url);
//   }
// };

const closePreview = () => setPreviewUri(null);

// const openProof = (f) => {
//   const url = `${FILE_BASE_URL}${f.url}`;
//   const isImage = /\.(jpe?g|png|gif|webp|heic)$/i.test(f?.name || f?.url || "");
//   if (isImage) {
//     setZoomed(false);
//     setPreviewUri(url);   // inside app
//   } else {
//     Linking.openURL(url); // pdf / word mattum veliya
//   }
// };

// const closePreview = () => {
//   setPreviewUri(null);
//   setZoomed(false);
// };

  const {showToast} = useToast();

  // leaveType is the selected option object, so read its label
  const isEmergency =
    (leaveType?.label || "").trim().toLowerCase() === "emergency";

  const formatDate = (date) => {
    if (!date) return "-";
    try {
      return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return "-";
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Approved":
        return "#16A34A";
      case "Rejected":
        return "#DC2626";
      case "Pending":
        return "#F59E0B";
      default:
        return "#6B7280";
    }
  };

  // --- Fetch leave TYPES for the dropdown ---
  const getLeaveTypes = async () => {
    try {
      const response = await fetchData("get-leave-type-list", "POST", {
        companyId: profileDetails?.companyId,
        employeeId: profileDetails?.id,
      });

      if (response?.success) {
        const mappedLeaveTypes = (response?.leaveTypes || []).map((item) => {
          const typeLower = (item.typeName || "").trim().toLowerCase();
          return {
            value: item.id,
            label: item.typeName,
            allowed: item.allowed,
            isSlot: typeLower === "slot",
            isHalfDay: typeLower === "half day",
          };
        });
        seleaveTypeArr(mappedLeaveTypes);
        setCustomShiftSlots(response?.customShiftSlots || []);
        setHalfDaySplit(response?.halfDaySplit || null);
      }
    } catch (error) {
      console.log("Leave Type List API Error:", error);
    }
  };

  // --- Fetch leave HISTORY/LIST for the FlatList ---
  const getMyLeaves = async () => {
    try {
      setLoading(true);
      setRefreshing(true);

      const response = await fetchData("get-my-leaves", "POST", {
        employeeId: profileDetails?._id,
        companyId: profileDetails?.companyId,
      });
      if (response?.success) {
        const formattedLeaves =
          response?.data?.map((item) => {
            const currentApprover = (item?.approvalSummary || []).find(
              (s) => s?.isCurrentTurn,
            );

            const typeLower = (item?.leaveType || "").trim().toLowerCase();

            return {
              id: item?._id || Date.now(),
              leaveType: item?.leaveType || "Leave",
              fromDate: formatDate(item?.startDate),
              toDate: formatDate(item?.endDate),
              fromTime: item?.fromTime || "",
              toTime: item?.toTime || "",
              isPermission: typeLower.startsWith("perm"),
              isSlot: typeLower === "slot",
              slotStart: item?.slotStart || "",
              slotEnd: item?.slotEnd || "",
              isHalfDay: typeLower === "half day",
              halfDayLabel: item?.halfDayLabel || "",
              halfDayStart: item?.halfDayStart || "",
              halfDayEnd: item?.halfDayEnd || "",
              isEmergency: typeLower === "emergency",
              proofFiles: item?.proofFiles || [],
              status: item?.status || "Pending",
              reason: item?.reason || "-",
              approvalReason: item?.approvalReason || "",
              approvalSummary: item?.approvalSummary || [],
              waitingOnName: currentApprover?.name || null,
              days: item?.days,
            };
          }) || [];

        setLeaves(formattedLeaves);
      } else {
        setLeaves([]);
      }
    } catch (error) {
      console.log("Leave API Error:", error);
      setLeaves([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    getLeaveTypes();
    getMyLeaves();
  }, [profileDetails]);

  const filteredLeaves = useMemo(() => {
    return leaves.filter((item) => {
      const matchesStatus =
        selectedStatus === "All" || item?.status === selectedStatus;

      const searchText = search.toLowerCase();

      const matchesSearch =
        item?.leaveType?.toLowerCase()?.includes(searchText) ||
        item?.reason?.toLowerCase()?.includes(searchText);

      return matchesStatus && matchesSearch;
    });
  }, [leaves, selectedStatus, search]);

  const statusCounts = useMemo(() => {
    const counts = {All: leaves.length, Pending: 0, Approved: 0, Rejected: 0};
    leaves.forEach((item) => {
      if (counts[item.status] !== undefined) {
        counts[item.status] += 1;
      }
    });
    return counts;
  }, [leaves]);

  const onRefresh = () => {
    getLeaveTypes();
    getMyLeaves();
  };

  // ───────────────────────── Proof pickers ─────────────────────────
  const pickProofFiles = async (source) => {
    let picked = [];
    try {
      if (source === "document") {
        const r = await DocumentPicker.getDocumentAsync({
          type: [
            "image/*",
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          ],
          multiple: true,
          copyToCacheDirectory: true,
        });
        if (r.canceled) return [];
        picked = r.assets.map((a) => ({
          uri: a.uri,
          name: a.name,
          type: a.mimeType || "application/octet-stream",
          size: a.size,
        }));
      } else {
        const perm =
          source === "camera"
            ? await ImagePicker.requestCameraPermissionsAsync()
            : await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) return [];
        const opts = {
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.7,
          allowsMultipleSelection: source === "gallery",
        };
        const r =
          source === "camera"
            ? await ImagePicker.launchCameraAsync(opts)
            : await ImagePicker.launchImageLibraryAsync(opts);
        if (r.canceled) return [];
        picked = r.assets.map((a, i) => ({
          uri: a.uri,
          name: a.fileName || `proof_${Date.now()}_${i}.jpg`,
          type: a.mimeType || "image/jpeg",
          size: a.fileSize,
        }));
      }
    } catch (e) {
      console.log("Pick proof error:", e);
      return [];
    }

    const valid = picked.filter(
      (f) => !f.size || f.size <= MAX_PROOF_MB * 1024 * 1024,
    );
    if (valid.length < picked.length) {
      showToast(`Files larger than ${MAX_PROOF_MB} MB were skipped`, "error");
    }
    return valid;
  };

  // const chooseProofSource = (onPicked) => {
  //   Alert.alert("Add proof", "Choose a source", [
  //     {text: "Gallery", onPress: async () => onPicked(await pickProofFiles("gallery"))},
  //     {text: "Camera", onPress: async () => onPicked(await pickProofFiles("camera"))},
  //     {text: "Document", onPress: async () => onPicked(await pickProofFiles("document"))},
  //     {text: "Cancel", style: "cancel"},
  //   ]);
  // };
const chooseProofSource = (onPicked) => {
  setOnPickedCb(() => onPicked);
  setSourceModal(true);
};

const closeSourceModal = () => setSourceModal(false);

const handleSourcePick = (source) => {
  const cb = onPickedCb;
  setSourceModal(false);
  setTimeout(async () => {
    const files = await pickProofFiles(source);
    if (cb) cb(files);
  }, 300);
};
  // used by the Apply modal
  const addProofToForm = () =>
    chooseProofSource((files) =>
      setProofFiles((prev) => [...prev, ...files].slice(0, MAX_PROOF_FILES)),
    );

  const removeProofFromForm = (index) =>
    setProofFiles((prev) => prev.filter((_, i) => i !== index));

  // used on the leave card, after applying
  const uploadProofLater = (leaveId) =>
    chooseProofSource(async (files) => {
      if (!files.length) return;
      try {
        setLoading(true);
        const fd = new FormData();
        fd.append("leaveId", String(leaveId));
        fd.append("employeeId", String(profileDetails?._id));
        files.forEach((f) =>
          fd.append("proof", {uri: f.uri, name: f.name, type: f.type}),
        );
        const r = await fetch(`${BASE_URL}add-leave-proof`, {
          method: "POST",
          body: fd,
          headers: {Accept: "application/json"},
        });
        const res = await r.json();
        console.log("add-leave-proof response:", JSON.stringify(res, null, 2));
        showToast(res?.message, res?.success ? "success" : "error");
        if (res?.success) await getMyLeaves();
      } catch (e) {
        console.log("Upload proof error:", e);
        showToast("Something went wrong", "error");
      } finally {
        setLoading(false);
      }
    });

  const closeApplyModal = () => {
    setModalVisible(false);
    setProofFiles([]);
  };

  // formValues comes from ApplyLeaveModal's handleSubmit, already shaped correctly per mode
  const applyLeave = async (formValues) => {
    try {
      setLoading(true);

      const {mode, ...rest} = formValues;

      const payload = {
        employeeId: profileDetails?._id,
        companyId: profileDetails?.companyId,
        ...rest,
      };

      let response;
      if (isEmergency && proofFiles.length) {
        // multipart so the proof files can go along with the request
        const fd = new FormData();
        Object.entries(payload).forEach(([k, v]) => {
          if (v === undefined || v === null) return;
          fd.append(k, typeof v === "object" ? JSON.stringify(v) : String(v));
        });
        proofFiles.forEach((f) =>
          fd.append("proof", {uri: f.uri, name: f.name, type: f.type}),
        );
        const r = await fetch(`${BASE_URL}add-leave`, {
          method: "POST",
          body: fd,
          headers: {Accept: "application/json"},
        });
        response = await r.json();
      } else {
        response = await fetchData("add-leave", "POST", payload);
      }

      if (response?.success) {
        showToast(response?.message, "success");

        await getMyLeaves();
        setLeaveType("");
        setFromDate("");
        setToDate("");
        setPermissionDate("");
        setFromTime("");
        setToTime("");
        setSlotStart("");
        setSlotEnd("");
        setSlotDate("");
        setHalfDayDate("");
        setHalfDayPart(null);
        setReason("");
        setProofFiles([]);

        setModalVisible(false);
      } else {
        showToast(response?.message, "error");
      }
    } catch (error) {
      console.log("Add Leave Error:", error);
      showToast("Something went wrong", "error");
    } finally {
      setLoading(false);
    }
  };

  const renderApprovalFlow = (approvalSummary) => {
    if (!approvalSummary?.length) return null;

    return (
      <View style={styles.flowWrap}>
        {approvalSummary.map((step, index) => {
          const color = getStatusColor(step.status);
          const isLast = index === approvalSummary.length - 1;
          const lineColor =
            step.status === "Approved"
              ? "#16A34A"
              : step.status === "Rejected"
              ? "#DC2626"
              : "#E5E7EB";

          return (
            <View key={step.approverId || index} style={styles.flowItem}>
              <View style={styles.flowNodeCol}>
                <View style={styles.flowNodeWrap}>
                  {step.image ? (
                    <Image
                      source={{uri: IMAGE_BASE_URL + step.image}}
                      style={[styles.flowAvatar, {borderColor: color}]}
                    />
                  ) : (
                    <View style={[styles.flowAvatarFallback, {borderColor: color}]}>
                      <Text style={styles.flowAvatarInitial}>
                        {(step.name || "?").charAt(0).toUpperCase()}
                      </Text>
                    </View>
                  )}

                  <View style={[styles.flowStatusDot, {backgroundColor: color}]}>
                    <Text style={styles.flowStatusIcon}>
                      {step.status === "Approved"
                        ? "✓"
                        : step.status === "Rejected"
                        ? "✕"
                        : step.isCurrentTurn
                        ? "…"
                        : ""}
                    </Text>
                  </View>
                </View>

                {!isLast && (
                  <View style={[styles.flowLine, {backgroundColor: lineColor}]} />
                )}
              </View>

              <View style={styles.flowTextCol}>
                <Text numberOfLines={1} style={styles.flowName}>
                  {step.name}
                </Text>
                <Text style={[styles.flowStatusText, {color}]}>
                  {step.status}
                  {step.isCurrentTurn ? " · Reviewing now" : ""}
                </Text>
                {!!step.comment && (
                  <Text numberOfLines={2} style={styles.flowComment}>
                    "{step.comment}"
                  </Text>
                )}
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  const renderItem = ({item}) => (
    <View style={styles.card}>
      <View style={styles.cardTopRow}>
        <View style={{flex: 1}}>
          <Text style={styles.leaveType}>{item.leaveType}</Text>

          <Text style={styles.dateText}>
            📅 {item.fromDate}
            {item.toDate && item.toDate !== item.fromDate
              ? ` - ${item.toDate}`
              : ""}
          </Text>

          {item.isPermission ? (
            <Text style={styles.daysText}>
              🕒 {item.fromTime} - {item.toTime}
            </Text>
          ) : item.isSlot ? (
            <Text style={styles.daysText}>
              🕒 Slot: {item.slotStart} - {item.slotEnd}
            </Text>
          ) : item.isHalfDay ? (
            <Text style={styles.daysText}>
              🕒 {item.halfDayLabel ? `${item.halfDayLabel}: ` : "Half Day: "}
              {item.halfDayStart} - {item.halfDayEnd}
            </Text>
          ) : (
            <Text style={styles.daysText}>🗓️ {item.days} Day(s)</Text>
          )}

          <Text style={styles.reasonText}>{item.reason}</Text>
          {!!item.approvalReason && (
            <Text style={styles.reasonText}>{item.approvalReason}</Text>
          )}

          {/* Emergency leave proof */}
          {item.isEmergency && (
            <View style={styles.proofWrap}>
              <Text style={styles.proofTitle}>
                Proof ({item.proofFiles.length})
              </Text>
 <View style={styles.proofGrid}>
  {item.proofFiles.map((f, i) => {
    const name = f?.name || f?.url || "";
    const isImg = /\.(jpe?g|png|gif|webp|heic)$/i.test(name);
    const isPdf = /\.pdf$/i.test(name);
    const isWord = /\.docx?$/i.test(name);

    return (
      <Pressable
        key={i}
        style={styles.proofTile}
        onPress={() => openProof(f)}>
        {/* {isImg ? (
          <Image
            source={{ uri: `${FILE_BASE_URL}${f.url}` }}
            style={styles.proofThumbImg}
            resizeMode="cover"
          />
        ) : (
          <View
            style={[
              styles.proofDocBox,
              { backgroundColor: isPdf ? "#FEE2E2" : "#DBEAFE" },
            ]}>
            <Text style={{ fontSize: wp(7) }}>{isPdf ? "📕" : "📄"}</Text>
            <Text
              style={[
                styles.proofDocLabel,
                { color: isPdf ? "#DC2626" : "#2563EB" },
              ]}>
              {isPdf ? "PDF" : isWord ? "DOC" : "FILE"}
            </Text>
          </View>
        )} */}
        {isImg ? (
  <Image
    source={{ uri: `${FILE_BASE_URL}${f.url}` }}
    style={styles.proofThumbImg}
    resizeMode="cover"
  />
) : isPdf ? (
  <View style={styles.proofThumbImg} pointerEvents="none">
    <Pdf
      source={{ uri: `${FILE_BASE_URL}${f.url}`, cache: true }}
      page={1}
      singlePage
      enablePaging={false}
      scale={1}
      trustAllCerts={false}
      style={{ flex: 1, backgroundColor: "#FFF" }}
      activityIndicator={<ActivityIndicator size="small" color={COLORS.primary} />}
      onError={(e) => console.log("PDF thumb error:", e)}
    />
    <View style={styles.pdfBadge}>
      <Text style={styles.pdfBadgeText}>PDF</Text>
    </View>
  </View>
) : (
  <View style={[styles.proofDocBox, { backgroundColor: "#DBEAFE" }]}>
    <Text style={{ fontSize: wp(5) }}>📄</Text>
    <Text style={[styles.proofDocLabel, { color: "#2563EB" }]}>DOC</Text>
  </View>
)}
      </Pressable>
    );
  })}
</View>
              {/* {item.proofFiles.map((f, i) => (
                // <Pressable
                //   key={i}
                //   style={styles.proofRow}
                //   onPress={() => Linking.openURL(`${FILE_BASE_URL}${f.url}`)}>
                //   <Text numberOfLines={1} style={styles.proofName}>
                //     📎 {f.name}
                //   </Text>
                // </Pressable>
                <Pressable
                  key={i}
                  style={styles.proofRow}
                  onPress={() => openProof(f)}>
                  <Text numberOfLines={1} style={styles.proofName}>
                    📎 {f.name}
                  </Text>
                </Pressable>
              
              ))} */}
             {item.proofFiles.length < MAX_PROOF_FILES && (
  <Pressable
    style={styles.addProofBtn}
    onPress={() => uploadProofLater(item.id)}>
    <Text style={styles.addProofText}>+ Add proof</Text>
  </Pressable>
)}
            </View>
          )}
        </View>

        <View
          style={[
            styles.statusBadge,
            {backgroundColor: getStatusColor(item.status) + "20"},
          ]}>
          <Text style={[styles.statusText, {color: getStatusColor(item.status)}]}>
            {item.status}
          </Text>
        </View>
      </View>

      {item.approvalSummary?.length > 0 && (
        <>
          <View style={styles.divider} />
          {renderApprovalFlow(item.approvalSummary)}

          {item.status === "Pending" && item.waitingOnName && (
            <Text style={styles.waitingText}>
              Waiting on {item.waitingOnName}
            </Text>
          )}
        </>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <CommonHeader
        title="Leave Management"
        showBackButton
        onBackPress={() => navigation.goBack()}
      />

      <TextInput
        placeholder="Search Leave..."
        placeholderTextColor="#888"
        value={search}
        onChangeText={setSearch}
        style={styles.searchBar}
      />

      <View style={styles.tabs}>
        {statuses.map((status) => (
          <Pressable
            key={status}
            onPress={() => setSelectedStatus(status)}
            style={[styles.tab, selectedStatus === status && styles.activeTab]}>
            <Text
              style={[
                styles.tabText,
                selectedStatus === status && styles.activeTabText,
              ]}>
              {status} ({statusCounts[status]})
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filteredLeaves}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{padding: wp(4), paddingBottom: hp(12)}}
        ItemSeparatorComponent={() => <View style={{height: hp(1.5)}} />}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
          />
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>No Leave Requests Found</Text>
        }
      />

      <Pressable
        style={styles.applyButton}
        onPress={() => setModalVisible(true)}>
        <Text style={styles.applyButtonText}>+ Apply Leave</Text>
      </Pressable>

      <Modal transparent visible={loading}>
        <View style={styles.loaderContainer}>
          <View style={styles.loaderBox}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loaderText}>Please wait...</Text>
          </View>
        </View>
      </Modal>

      <ApplyLeaveModal
        visible={modalVisible}
        onClose={closeApplyModal}
        onSubmit={applyLeave}
        leaveType={leaveType}
        setLeaveType={setLeaveType}
        fromDate={fromDate}
        setFromDate={setFromDate}
        toDate={toDate}
        setToDate={setToDate}
        permissionDate={permissionDate}
        setPermissionDate={setPermissionDate}
        fromTime={fromTime}
        setFromTime={setFromTime}
        toTime={toTime}
        setToTime={setToTime}
        reason={reason}
        setReason={setReason}
        formatDate={formatDate}
        leaveTypeArr={leaveTypeArr}
        customShiftSlots={customShiftSlots}
        slotStart={slotStart}
        setSlotStart={setSlotStart}
        slotEnd={slotEnd}
        setSlotEnd={setSlotEnd}
        slotDate={slotDate}
        setSlotDate={setSlotDate}
        halfDaySplit={halfDaySplit}
        halfDayDate={halfDayDate}
        setHalfDayDate={setHalfDayDate}
        halfDayPart={halfDayPart}
        setHalfDayPart={setHalfDayPart}
        proofFiles={proofFiles}
        onAddProof={addProofToForm}
        onRemoveProof={removeProofFromForm}
      />
 {/* <ImageViewing
  images={previewUri ? [{ uri: previewUri }] : []}
  imageIndex={0}
  visible={!!previewUri}
  onRequestClose={closePreview}
  swipeToCloseEnabled
  doubleTapToZoomEnabled
  backgroundColor="#000"
  presentationStyle="overFullScreen"
  HeaderComponent={() => (
    <View style={[styles.viewerHeader, { paddingTop: topInset + 12 }]}>
    <Pressable style={styles.previewClose2} hitSlop={12} onPress={closePreview}>
      <Text style={styles.previewCloseText2}>✕</Text>
    </Pressable>
  </View>
  )}
  FooterComponent={() => (
    <View style={[styles.viewerFooter, { paddingBottom: bottomInset }]}>
      <Pressable style={styles.viewerCloseBtn} onPress={closePreview}>
        <Text style={styles.viewerCloseBtnText}>Close</Text>
      </Pressable>
    </View>
  )}
/> */}
      {/* Image viewer (nee kudutha code, appadiye) */}
     <ImageViewing
  images={previewUri ? [{ uri: previewUri }] : []}
  imageIndex={0}
  visible={!!previewUri}
  onRequestClose={closePreview}

  // Important Android fix
  swipeToCloseEnabled={false}

  // Enable double-tap zoom
  doubleTapToZoomEnabled={true}

  backgroundColor="#000"
  presentationStyle="overFullScreen"
  animationType="fade"

  HeaderComponent={() => (
    <View style={[styles.viewerHeader, { paddingTop: topInset + 12 }]}>
      <Pressable
        style={styles.previewClose2}
        hitSlop={12}
        onPress={closePreview}
      >
        <Text style={styles.previewCloseText2}>✕</Text>
      </Pressable>
    </View>
  )}

  FooterComponent={() => (
    <View style={[styles.viewerFooter, { paddingBottom: bottomInset }]}>
      <Pressable
        style={styles.viewerCloseBtn}
        onPress={closePreview}
      >
        <Text style={styles.viewerCloseBtnText}>Close</Text>
      </Pressable>
    </View>
  )}
/>

      {/* Document viewer: ImageViewing ku keela, thani Modal */}
      <Modal visible={!!docUri} animationType="slide" onRequestClose={closeDoc}>
        <View style={{ flex: 1, backgroundColor: "#FFF" }}>
          <View style={[styles.docHeader, { paddingTop: topInset + 8 }]}>
            <Text numberOfLines={1} style={styles.docTitle}>{docName}</Text>
            <Pressable style={styles.docCloseBtn} hitSlop={10} onPress={closeDoc}>
              <Text style={styles.docCloseText}>✕</Text>
            </Pressable>
          </View>

          {docUri && (
            <WebView
              source={{ uri: docUri }}
              style={{ flex: 1 }}
              onLoadStart={() => setDocLoading(true)}
              onLoadEnd={() => setDocLoading(false)}
              startInLoadingState
              javaScriptEnabled
              domStorageEnabled
              scalesPageToFit
            />
          )}

          {docLoading && (
            <View style={styles.docLoader}>
              <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
          )}
        </View>
      </Modal>
<Modal
  visible={sourceModal}
  transparent
  animationType="fade"
  onRequestClose={closeSourceModal}>
  <Pressable style={styles.sheetBg} onPress={closeSourceModal}>
    <Pressable style={styles.sheet} onPress={() => {}}>
      <View style={styles.sheetHeader}>
        <Text style={styles.sheetTitle}>Add proof</Text>
        <Pressable style={styles.sheetClose} hitSlop={10} onPress={closeSourceModal}>
          <Text style={styles.sheetCloseText}>✕</Text>
        </Pressable>
      </View>

     <Pressable style={styles.sheetOption} onPress={() => handleSourcePick("gallery")}>
  <View style={[styles.sheetIconWrap, { backgroundColor: "#DBEAFE" }]}>
    <Ionicons name="images-outline" size={22} color="#2563EB" />
  </View>
  <Text style={styles.sheetOptionText}>Gallery</Text>
</Pressable>

<Pressable style={styles.sheetOption} onPress={() => handleSourcePick("camera")}>
  <View style={[styles.sheetIconWrap, { backgroundColor: "#DCFCE7" }]}>
    <Ionicons name="camera-outline" size={22} color="#16A34A" />
  </View>
  <Text style={styles.sheetOptionText}>Camera</Text>
</Pressable>

<Pressable style={styles.sheetOption} onPress={() => handleSourcePick("document")}>
  <View style={[styles.sheetIconWrap, { backgroundColor: "#FEF3C7" }]}>
    <Ionicons name="document-text-outline" size={22} color="#D97706" />
  </View>
  <Text style={styles.sheetOptionText}>Document</Text>
</Pressable>

      <Pressable style={styles.sheetCancel} onPress={closeSourceModal}>
        <Text style={styles.sheetCancelText}>Cancel</Text>
      </Pressable>
    </Pressable>
  </Pressable>
</Modal>
    </View>
  );
};

export default LeaveManagement;

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: "#F8FAFC"},
  loaderContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  loaderBox: {
    backgroundColor: "#FFF",
    paddingVertical: hp(3),
    paddingHorizontal: wp(8),
    borderRadius: wp(3),
    alignItems: "center",
  },
  loaderText: {marginTop: hp(1), fontSize: wp(3.5), color: "#333"},
  searchBar: {
    margin: wp(4),
    backgroundColor: "#FFF",
    borderRadius: wp(3),
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.4),
    elevation: 2,
    fontSize: wp(3.5),
  },
  tabs: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: wp(4),
    marginBottom: hp(1),
  },
  tab: {
    backgroundColor: "#E5E7EB",
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.8),
    borderRadius: wp(2),
    marginRight: wp(2),
    marginBottom: wp(2),
  },
  activeTab: {backgroundColor: COLORS.primary},
  tabText: {fontSize: wp(3), color: "#374151"},
  activeTabText: {color: "#FFF", fontWeight: "600"},

  card: {
    backgroundColor: "#FFF",
    borderRadius: wp(3),
    padding: wp(4),
    elevation: 2,
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  leaveType: {fontSize: wp(4), fontWeight: "700", color: "#111827"},
  dateText: {marginTop: hp(0.6), color: "#4B5563", fontSize: wp(3.2)},
  daysText: {marginTop: hp(0.4), color: "#6B7280", fontSize: wp(3)},
  reasonText: {marginTop: hp(0.8), color: "#374151", fontSize: wp(3.1)},
  statusBadge: {
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.6),
    borderRadius: wp(2),
    marginLeft: wp(2),
  },
  statusText: {fontWeight: "700", fontSize: wp(3)},

  proofWrap: {marginTop: hp(1)},
  proofTitle: {fontSize: wp(3.2), fontWeight: "700", color: "#374151"},
  proofRow: {
    marginTop: hp(0.5),
    padding: wp(2),
    borderRadius: wp(2),
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  proofName: {fontSize: wp(3.1), color: "#111827"},
  addProofBtn: {
    marginTop: hp(0.8),
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: wp(2),
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.6),
  },
  addProofText: {color: COLORS.primary, fontWeight: "700", fontSize: wp(3.1)},

  divider: {
    height: 1,
    backgroundColor: "#F0F0F0",
    marginVertical: hp(1.4),
  },

  flowWrap: {
    marginTop: hp(0.2),
  },
  flowItem: {
    flexDirection: "row",
  },
  flowNodeCol: {
    alignItems: "center",
    width: wp(11),
  },
  flowNodeWrap: {
    position: "relative",
  },
  flowAvatar: {
    width: wp(9),
    height: wp(9),
    borderRadius: wp(4.5),
    borderWidth: 2,
  },
  flowAvatarFallback: {
    width: wp(9),
    height: wp(9),
    borderRadius: wp(4.5),
    borderWidth: 2,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  flowAvatarInitial: {
    fontSize: wp(3.5),
    fontWeight: "700",
    color: "#374151",
  },
  flowStatusDot: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: wp(4),
    height: wp(4),
    borderRadius: wp(2),
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#FFF",
  },
  flowStatusIcon: {
    color: "#FFF",
    fontSize: wp(2.4),
    fontWeight: "900",
    lineHeight: wp(2.8),
  },
  flowLine: {
    width: 2,
    flex: 1,
    minHeight: hp(2.6),
    marginTop: hp(0.4),
    marginBottom: hp(0.4),
  },
  flowTextCol: {
    flex: 1,
    paddingBottom: hp(1.8),
    paddingLeft: wp(2),
    justifyContent: "center",
  },
  flowName: {
    fontSize: wp(3.4),
    fontWeight: "700",
    color: "#111827",
  },
  flowStatusText: {
    fontSize: wp(3),
    fontWeight: "600",
    marginTop: hp(0.1),
  },
  flowComment: {
    fontSize: wp(2.9),
    color: "#6B7280",
    fontStyle: "italic",
    marginTop: hp(0.3),
  },

  waitingText: {
    marginTop: hp(0.2),
    color: "#9CA3AF",
    fontSize: wp(3),
    fontStyle: "italic",
  },

  applyButton: {
    position: "absolute",
    bottom: hp(3),
    right: wp(5),
    backgroundColor: COLORS.primary,
    borderRadius: wp(10),
    paddingHorizontal: wp(5),
    paddingVertical: hp(1.5),
    elevation: 5,
  },
  applyButtonText: {color: "#FFF", fontWeight: "700", fontSize: wp(3.5)},
  emptyText: {textAlign: "center", marginTop: hp(10), color: "#6B7280"},
  // previewBg: { flex: 1, backgroundColor: "rgba(0,0,0,0.95)" },
previewClose: {
  position: "absolute", top: hp(5), right: wp(5),
  width: wp(10), height: wp(10), borderRadius: wp(5),
  backgroundColor: "rgba(255,255,255,0.2)",
  justifyContent: "center", alignItems: "center",
},
sheetBg: {
  flex: 1,
  backgroundColor: "rgba(0,0,0,0.5)",
  justifyContent: "center",
  alignItems: "center",
},
sheet: {
  width: "85%",
  backgroundColor: "#FFF",
  borderRadius: wp(4),
  padding: wp(4),
},
sheetHeader: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: hp(1.5),
},
sheetTitle: { fontSize: wp(4.2), fontWeight: "700", color: "#111827" },
sheetOption: {
  flexDirection: "row",
  alignItems: "center",
  paddingVertical: hp(1.2),
  paddingHorizontal: wp(3),
  borderRadius: wp(2),
  backgroundColor: "#F9FAFB",
  marginBottom: hp(1),
  borderWidth: 1,
  borderColor: "#E5E7EB",
},
sheetIconWrap: {
  width: wp(10),
  height: wp(10),
  borderRadius: wp(5),
  justifyContent: "center",
  alignItems: "center",
  marginRight: wp(3),
},
sheetOptionText: { fontSize: wp(3.8), color: "#111827", fontWeight: "600" },
sheetClose: {
  width: wp(8),
  height: wp(8),
  borderRadius: wp(4),
  backgroundColor: "#F3F4F6",
  justifyContent: "center",
  alignItems: "center",
},
sheetCloseText: { fontSize: wp(4), color: "#374151", fontWeight: "700" },

sheetOptionText: { fontSize: wp(3.8), color: "#111827" },
sheetCancel: {
  marginTop: hp(0.5),
  paddingVertical: hp(1.4),
  borderRadius: wp(2),
  backgroundColor: "#FEE2E2",
  alignItems: "center",
},
// viewerHeader: {
//   position: "absolute",
//   top: (StatusBar.currentHeight || 40) + 8, // notch / status bar keela varum
//   right: 16,
//   zIndex: 10,
// },
pdfBadge: {
  position: "absolute",
  bottom: 0,
  left: 0,
  right: 0,
  backgroundColor: "rgba(220,38,38,0.9)",
  alignItems: "center",
  paddingVertical: 1,
},
pdfBadgeText: { color: "#FFF", fontSize: wp(2.2), fontWeight: "700" },
viewerHeader: {
  position: "absolute",
  right: 16,
  zIndex: 10,
},
previewClose2: {
  width: 40,
  height: 40,
  borderRadius: 20,
  backgroundColor: "rgba(255,255,255,0.25)",
  justifyContent: "center",
  alignItems: "center",
},
viewerHeader: {
  position: "absolute",
  right: 16,
  zIndex: 10,
},
viewerFooter: {
  alignItems: "center",
  paddingTop: 12,
},
viewerCloseBtn: {
  backgroundColor: "rgba(255,255,255,0.25)",
  paddingHorizontal: 32,
  paddingVertical: 10,
  borderRadius: 24,
},
previewClose2: {
  width: 44,
  height: 44,
  borderRadius: 22,
  backgroundColor: "#111827",   // solid dark
  borderWidth: 2,
  borderColor: "#FFFFFF",       // white border
  justifyContent: "center",
  alignItems: "center",
  elevation: 8,
},
docHeader: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  paddingHorizontal: 16,
  paddingBottom: 10,
  backgroundColor: "#FFF",
  borderBottomWidth: 1,
  borderBottomColor: "#E5E7EB",
},
docTitle: { flex: 1, fontSize: 16, fontWeight: "700", color: "#111827", marginRight: 12 },
docCloseBtn: {
  width: 40,
  height: 40,
  borderRadius: 20,
  backgroundColor: "#111827",
  justifyContent: "center",
  alignItems: "center",
},
docCloseText: { color: "#FFF", fontSize: 20, fontWeight: "700" },
docLoader: {
  ...StyleSheet.absoluteFillObject,
  top: 90,
  justifyContent: "center",
  alignItems: "center",
},
proofGrid: {
  flexDirection: "row",
  flexWrap: "nowrap",
  marginTop: hp(0.6),
},
proofTile: {
  width: wp(15),
  height: wp(15),
  borderRadius: wp(2.5),
  marginRight: wp(2.5),
  marginBottom: wp(2.5),
  overflow: "hidden",
  backgroundColor: "#E5E7EB",
  borderWidth: 1,
  borderColor: "#E5E7EB",
},
proofThumbImg: { width: "100%", height: "100%" },
proofDocBox: {
  flex: 1,
  justifyContent: "center",
  alignItems: "center",
},
proofDocLabel: { fontSize: wp(2.8), fontWeight: "700", marginTop: 2 },
previewCloseText2: { color: "#FFF", fontSize: 22, fontWeight: "700" },
viewerCloseBtnText: { color: "#FFF", fontSize: 16, fontWeight: "700" },
viewerCloseBtnText: { color: "#FFF", fontSize: 16, fontWeight: "700" },
previewCloseText2: { color: "#FFF", fontSize: 20, fontWeight: "700" },
sheetCancelText: { fontSize: wp(3.8), color: "#DC2626", fontWeight: "700" },
previewCloseText: { color: "#FFF", fontSize: wp(5), fontWeight: "700" },
previewHint: { position: "absolute", bottom: hp(4), alignSelf: "center", color: "#D1D5DB", fontSize: wp(3) },
});