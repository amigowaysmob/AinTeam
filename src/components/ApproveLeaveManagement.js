import { useNavigation } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSelector } from "react-redux";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import { useToast } from "../../constants/ToastContext";
import CommonHeader from "./CommonHeader";
import CustomDropdownData from "./CustomDropDownwihtUI";
import { BASE_URL, fetchData, getSessionToken } from "./api/Api";
// Adjust this to wherever your uploaded employee images are actually served from
const IMAGE_BASE_URL = "https://icspro.in/uploads/";
// Base host used to resolve relative proof-image paths returned by the server
// (e.g. "/assets/images/leaveProofs/xxx.png")
const HOST_BASE_URL = "https://icspro.in";

const statuses = ["Pending", "Approved", "Rejected", "All"];

const ApproveLeaveManagement = () => {
  const navigation = useNavigation();
  const profileDetails = useSelector(
    (state) => state?.auth?.profileDetails?.data,
  );

  const {showToast} = useToast();

  const [selectedStatus, setSelectedStatus] = useState("Pending");
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);

  const [actionModalVisible, setActionModalVisible] = useState(false);
  const [activeRequest, setActiveRequest] = useState(null);
  const [actionType, setActionType] = useState(null); // "Approved" | "Rejected"
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // --- alternateAllocate category: pick who covers the leave ---
  const [alternateEmployees, setAlternateEmployees] = useState([]);
  const [alternateEmployee, setAlternateEmployee] = useState(null); // { value, label }
  const [alternatePickerVisible, setAlternatePickerVisible] = useState(false);
  const [loadingAlternates, setLoadingAlternates] = useState(false);

  // --- emergency category: attach proof image ---
  // proofImageLocalUri is used purely for the in-modal preview.
  // proofImageAsset holds the raw ImagePicker asset (uri/fileName/type) so we
  // can attach it directly to the approve-leave-step multipart request —
  // there's no separate pre-upload step/endpoint.
  const [proofImageLocalUri, setProofImageLocalUri] = useState(null);
  const [proofImageAsset, setProofImageAsset] = useState(null);

  const [actionErrors, setActionErrors] = useState({});

  const approverId = profileDetails?._id 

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

  const getMyApprovalLeaves = async () => {
    try {
      setLoading(true);
      setRefreshing(true);

      const response = await fetchData("my-approval-leaves", "POST", {
        approverId,
      });
       console.log("alternateName",JSON.stringify(response,null,2))
      if (response?.success) {
        const formatted = (response?.data || []).map((item) => {
          const mySummary = (item?.approvalSummary || []).find(
            (s) => s?.approverId === approverId,
          );

          const isPermission = (item?.leaveType || "")
            .trim()
            .toLowerCase()
            .startsWith("perm");

          return {
            id: item?._id,
            employeeName: item?.employeeId?.employeeName || "-",
            employeeCode: item?.employeeId?.employeeId || "",
            employeeImage: item?.employeeId?.employeeImage || null,
            employeeMongoId: item?.employeeId?._id || null,
            leaveType: item?.leaveType || "Leave",
            isPermission,
            startDate: formatDate(item?.startDate),
            endDate: formatDate(item?.endDate),
            fromTime: item?.fromTime || "",
            toTime: item?.toTime || "",
            reason: item?.reason || "-",
            overallStatus: item?.status || "Pending",
            myStatus: mySummary?.status || "Pending",
            isMyTurn: !!mySummary?.isCurrentTurn,
            // Determines which extra field the action modal needs to collect
            approverCategory: mySummary?.approverCategory || null,
            approvalSummary: item?.approvalSummary || [],
          };
        });

        setRequests(formatted);
      } else {
        setRequests([]);
      }
    } catch (error) {
      console.log("Approval Leave API Error:", error);
      setRequests([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (approverId) {
      getMyApprovalLeaves();
    }
  }, [approverId]);

  const filteredRequests = useMemo(() => {
    return requests.filter((item) => {
      const matchesStatus =
        selectedStatus === "All" || item.myStatus === selectedStatus;

      const searchText = search.toLowerCase();
      const matchesSearch =
        item.employeeName?.toLowerCase()?.includes(searchText) ||
        item.leaveType?.toLowerCase()?.includes(searchText) ||
        item.reason?.toLowerCase()?.includes(searchText);

      return matchesStatus && matchesSearch;
    });
  }, [requests, selectedStatus, search]);

  const statusCounts = useMemo(() => {
    const counts = {Pending: 0, Approved: 0, Rejected: 0, All: requests.length};
    requests.forEach((item) => {
      if (counts[item.myStatus] !== undefined) {
        counts[item.myStatus] += 1;
      }
    });
    return counts;
  }, [requests]);

  const onRefresh = () => {
    getMyApprovalLeaves();
  };

  // Fetch employee list to populate the "alternate employee" dropdown for
  // alternateAllocate-category approval steps. The API paginates (default
  // limit 20), so we page through everything, then filter out inactive
  // statuses and the current approver / applicant.
  const INACTIVE_STATUSES = ["Resigned", "Abscond", "Terminated"];

  const getAlternateEmployees = async (request) => {
    try {
      setLoadingAlternates(true);

      let page = 1;
      let totalPages = 1;
      let allEmployees = [];

      do {
        const response = await fetchData("app-employee-list", "POST", {
          companyId: profileDetails?.companyId,
          page,
          limit: 50, // fewer round trips than the default 20
        });

        if (!response?.success) break;

        allEmployees = allEmployees.concat(response?.data?.employees || []);
        totalPages = response?.data?.pagination?.total_pages || 1;
        page += 1;
      } while (page <= totalPages);

      const mapped = allEmployees
        .filter((emp) => !INACTIVE_STATUSES.includes(emp.employee_status))
        .filter((emp) => emp.id !== approverId)
        .filter((emp) => emp.id !== request?.employeeMongoId)
        .map((emp) => ({
          value: emp.id,
          label: `${emp.employee_name} (${emp.employee_id})`,
        }));

      setAlternateEmployees(mapped);
    } catch (error) {
      console.log("Employee List API Error:", error);
      setAlternateEmployees([]);
    } finally {
      setLoadingAlternates(false);
    }
  };

  const openActionModal = (request, type) => {
    setActiveRequest(request);
    setActionType(type);
    setComment("");
    setActionErrors({});
    setAlternateEmployee(null);
    setProofImageLocalUri(null);
    setProofImageAsset(null);

    if (request.approverCategory === "alternateAllocate") {
      getAlternateEmployees(request);
    }

    setActionModalVisible(true);
  };

  const closeActionModal = () => {
    if (submitting) return; // don't let them dismiss mid-submit
    setActionModalVisible(false);
    setActiveRequest(null);
    setActionType(null);
    setComment("");
    setActionErrors({});
    setAlternateEmployee(null);
    setAlternateEmployees([]);
    setProofImageLocalUri(null);
    setProofImageAsset(null);
  };

  // Just picks the image and stashes it locally for preview + later
  // submission. No network call here — the file is sent as part of the
  // approve-leave-step multipart request in submitAction, matching how the
  // backend's multer middleware (uploadProof.single("proofImage")) expects it.
  const pickProofImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showToast("Permission to access photos is required", "error");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });

    if (result.canceled) return;

    const asset = result.assets?.[0];
    if (!asset) return;

    setProofImageLocalUri(asset.uri);
    setProofImageAsset(asset);
  };

  // ---- Approve / Reject a single step in the sequential approval chain ----
  const submitAction = async () => {
    if (!activeRequest || !actionType) return;

    const newErrors = {};

    // Require a reason when rejecting, matching the sample payload's "comment" usage
    if (actionType === "Rejected" && !comment.trim()) {
      newErrors.comment = "Please add a reason for rejecting";
    }

    // alternateAllocate: must name someone to cover the leave before approving
    if (
      activeRequest.approverCategory === "alternateAllocate" &&
      actionType === "Approved" &&
      !alternateEmployee?.value
    ) {
      newErrors.alternateEmployee = "Please select an alternate employee";
    }

    if (Object.keys(newErrors).length > 0) {
      setActionErrors(newErrors);
      showToast(Object.values(newErrors)[0], "error");
      return;
    }

    try {
      setSubmitting(true);
      setLoading(true);

      let response;

      // emergency category: send the image as multipart, in the SAME request
      // as the approve/reject action — the backend's /approve-leave-step
      // route accepts a `proofImage` file field directly via multer.
      if (
        activeRequest.approverCategory === "emergency" &&
        proofImageAsset
      ) {
        const formData = new FormData();
        formData.append("leaveId", activeRequest.id);
        formData.append("approverId", approverId);
        formData.append("status", actionType);
        formData.append("comment", comment?.trim() || "");

        const filename =
          proofImageAsset.fileName ||
          proofImageAsset.uri.split("/").pop() ||
          "proof.jpg";
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : "image/jpeg";

        formData.append("proofImage", {
          uri: proofImageAsset.uri,
          name: filename,
          type,
        });

        const token = await getSessionToken();

       const rawResponse = await fetch(`${BASE_URL}approve-leave-step`, {
          method: "POST",
          headers: {
            Accept: "application/json",
            ...(token ? {"x-session-token": token} : {}),
            // deliberately no Content-Type — RN sets the multipart boundary itself
          },
          body: formData,
        });

        const rawText = await rawResponse.text();
        try {
          response = rawText ? JSON.parse(rawText) : null;
        } catch (parseErr) {
          console.log("Approve Leave Step: non-JSON response:", rawText);
          response = null;
        }
      } else {
        const payload = {
          leaveId: activeRequest.id,
          approverId,
          status: actionType, // "Approved" | "Rejected"
          comment: comment?.trim() || "",
        };

        if (activeRequest.approverCategory === "alternateAllocate") {
          payload.alternateEmployeeId = alternateEmployee?.value || null;
        }

        response = await fetchData("approve-leave-step", "POST", payload);
      }

      if (response?.success) {
        showToast(
          response?.message ||
            `Leave ${actionType === "Approved" ? "approved" : "rejected"}`,
          "success",
        );
        closeActionModal();
        await getMyApprovalLeaves(); // refresh list so the next approver's turn / updated status reflects
      } else {
        showToast(response?.message || "Something went wrong", "error");
      }
    } catch (error) {
      console.log("Approve/Reject Error:", error);
      showToast("Something went wrong", "error");
    } finally {
      setSubmitting(false);
      setLoading(false);
    }
  };

  const renderStepper = (approvalSummary) => (
    <View style={styles.stepperRow}>
      {approvalSummary.map((step, index) => {
        const color = getStatusColor(step.status);
        return (
          <View key={step.approverId || index} style={styles.stepperItem}>
            <View style={styles.stepperNodeWrap}>
              {step.image ? (
                <Image
                  source={{uri: IMAGE_BASE_URL + step.image}}
                  style={[styles.avatar, {borderColor: color}]}
                />
              ) : (
                <View style={[styles.avatarFallback, {borderColor: color}]}>
                  <Text style={styles.avatarInitial}>
                    {(step.name || "?").charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
              {step.isCurrentTurn && <View style={styles.currentTurnDot} />}
            </View>
            <Text numberOfLines={1} style={styles.stepperName}>
              {step.name}
            </Text>
            <Text style={[styles.stepperStatus, {color}]}>{step.status}</Text>

            {/* Only surface these extra details once this step is Approved */}
            {step.status === "Approved" &&
              step.approverCategory === "alternateAllocate" &&
              step.alternateEmployeeName && (
                <Text style={styles.stepperExtra} numberOfLines={2}>
                  Covered by: {step.alternateEmployeeName}
                </Text>
              )}

            {step.status === "Approved" &&
              step.approverCategory === "emergency" &&
              step.proofImage && (
                <Image
                  source={{uri: `${HOST_BASE_URL}${step.proofImage}`}}
                  style={styles.stepperProofThumb}
                />
              )}

            {index < approvalSummary.length - 1 && (
              <View
                style={[
                  styles.stepperLine,
                  {
                    backgroundColor:
                      step.status === "Approved" ? "#16A34A" : "#E5E7EB",
                  },
                ]}
              />
            )}
          </View>
        );
      })}
    </View>
  );

  const renderItem = ({item}) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        {item.employeeImage ? (
          <Image
            source={{uri: IMAGE_BASE_URL + item.employeeImage}}
            style={styles.employeeAvatar}
          />
        ) : (
          <View style={styles.employeeAvatarFallback}>
            <Text style={styles.employeeAvatarInitial}>
              {item.employeeName.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}

        <View style={{flex: 1, marginLeft: wp(3)}}>
          <Text style={styles.employeeName}>{item.employeeName}</Text>
          {!!item.employeeCode && (
            <Text style={styles.employeeCode}>{item.employeeCode}</Text>
          )}
        </View>

        <View
          style={[
            styles.statusBadge,
            {backgroundColor: getStatusColor(item.myStatus) + "20"},
          ]}>
          <Text
            style={[styles.statusText, {color: getStatusColor(item.myStatus)}]}>
            {item.myStatus}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <Text style={styles.leaveType}>{item.leaveType}</Text>

      {item.isPermission ? (
        <Text style={styles.dateText}>
          📅 {item.startDate} &nbsp; 🕒 {item.fromTime} - {item.toTime}
        </Text>
      ) : (
        <Text style={styles.dateText}>
          📅 {item.startDate}
          {item.endDate && item.endDate !== item.startDate
            ? ` - ${item.endDate}`
            : ""}
        </Text>
      )}

      <Text style={styles.reasonText}>{item.reason}</Text>

      {item.approvalSummary?.length > 0 && renderStepper(item.approvalSummary)}

      {item.myStatus === "Pending" && item.isMyTurn && (
        <View style={styles.actionButtons}>
          <Pressable
            style={styles.rejectBtn}
            onPress={() => openActionModal(item, "Rejected")}>
            <Text style={styles.actionBtnText}>Reject</Text>
          </Pressable>
          <Pressable
            style={styles.approveBtn}
            onPress={() => openActionModal(item, "Approved")}>
            <Text style={styles.actionBtnText}>Approve</Text>
          </Pressable>
        </View>
      )}

      {item.myStatus === "Pending" && !item.isMyTurn && (
        <Text style={styles.waitingText}>Waiting for a previous approver</Text>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <CommonHeader
        title="Approve Leave"
        showBackButton
        onBackPress={() => navigation.goBack()}
      />

      <TextInput
        placeholder="Search by employee, type, reason..."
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
        data={filteredRequests}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{padding: wp(4), paddingBottom: hp(6)}}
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

      <Modal transparent visible={loading && !actionModalVisible}>
        <View style={styles.loaderContainer}>
          <View style={styles.loaderBox}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loaderText}>Please wait...</Text>
          </View>
        </View>
      </Modal>

      <Modal transparent visible={actionModalVisible} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              {actionType === "Approved" ? "Approve Leave" : "Reject Leave"}
            </Text>

            {activeRequest && (
              <Text style={styles.modalSubtitle}>
                {activeRequest.employeeName} — {activeRequest.leaveType}
              </Text>
            )}

            {/* --- alternateAllocate: pick who covers the leave --- */}
            {activeRequest?.approverCategory === "alternateAllocate" && (
              <>
                <Pressable
                  style={styles.input}
                  onPress={() => setAlternatePickerVisible(true)}
                  disabled={loadingAlternates}>
                  <Text style={{color: alternateEmployee?.label ? "#000" : "#555"}}>
                    {loadingAlternates
                      ? "Loading employees..."
                      : alternateEmployee?.label || "Select Alternate Employee"}
                  </Text>
                </Pressable>
                {actionErrors.alternateEmployee && (
                  <Text style={styles.errorText}>
                    {actionErrors.alternateEmployee}
                  </Text>
                )}
              </>
            )}

            {/* --- emergency: attach optional proof image --- */}
            {activeRequest?.approverCategory === "emergency" && (
              <>
                <Pressable
                  style={[styles.input, styles.proofButton]}
                  onPress={pickProofImage}
                  disabled={submitting}>
                  {proofImageLocalUri ? (
                    <Image
                      source={{uri: proofImageLocalUri}}
                      style={styles.proofPreview}
                    />
                  ) : (
                    <Text style={{color: "#555"}}>Attach Proof (optional)</Text>
                  )}
                </Pressable>
              </>
            )}

            <TextInput
              placeholder={
                actionType === "Approved"
                  ? "Optional note"
                  : "Reason for rejection"
              }
              value={comment}
              onChangeText={(text) => {
                setComment(text);
                setActionErrors((prev) => ({...prev, comment: ""}));
              }}
              style={[styles.input, styles.textArea]}
              placeholderTextColor="#555"
              multiline
              editable={!submitting}
            />
            {actionErrors.comment && (
              <Text style={styles.errorText}>{actionErrors.comment}</Text>
            )}

            <View style={styles.modalButtons}>
              <Pressable
                style={[styles.cancelButton, submitting && {opacity: 0.6}]}
                onPress={closeActionModal}
                disabled={submitting}>
                <Text style={styles.modalBtnText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[
                  styles.submitButton,
                  {
                    backgroundColor:
                      actionType === "Approved" ? "#16A34A" : "#DC2626",
                  },
                  submitting && {opacity: 0.6},
                ]}
                onPress={submitAction}
                disabled={submitting}>
                {submitting ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <Text style={styles.modalBtnText}>
                    {actionType === "Approved" ? "Approve" : "Reject"}
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <CustomDropdownData
        title="Choose Alternate Employee"
        isVisible={alternatePickerVisible}
        data={alternateEmployees}
        selectedItem={alternateEmployee}
        onClose={() => setAlternatePickerVisible(false)}
        onSelect={(item) => {
          setAlternateEmployee(item);
          setActionErrors((prev) => ({...prev, alternateEmployee: ""}));
          setAlternatePickerVisible(false);
        }}
      />
    </View>
  );
};

export default ApproveLeaveManagement;

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: "#F8FAFC"},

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

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  employeeAvatar: {
    width: wp(11),
    height: wp(11),
    borderRadius: wp(5.5),
  },
  employeeAvatarFallback: {
    width: wp(11),
    height: wp(11),
    borderRadius: wp(5.5),
    backgroundColor: COLORS?.primary + "30",
    justifyContent: "center",
    alignItems: "center",
  },
  employeeAvatarInitial: {
    fontSize: wp(4.5),
    fontWeight: "700",
    color: COLORS?.primary,
  },

  employeeName: {
    fontSize: wp(4),
    fontWeight: "700",
    color: "#111827",
  },
  employeeCode: {
    fontSize: wp(3),
    color: "#6B7280",
    marginTop: hp(0.2),
  },

  divider: {
    height: 1,
    backgroundColor: "#F0F0F0",
    marginVertical: hp(1.2),
  },

  leaveType: {
    fontSize: wp(3.8),
    fontWeight: "700",
    color: "#111827",
  },
  dateText: {
    marginTop: hp(0.6),
    color: "#4B5563",
    fontSize: wp(3.2),
  },
  reasonText: {
    marginTop: hp(0.8),
    color: "#374151",
    fontSize: wp(3.1),
  },

  statusBadge: {
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.6),
    borderRadius: wp(2),
  },
  statusText: {
    fontWeight: "700",
    fontSize: wp(3),
  },

  stepperRow: {
    flexDirection: "row",
    marginTop: hp(1.6),
    paddingTop: hp(1),
  },
  stepperItem: {
    flex: 1,
    alignItems: "center",
    position: "relative",
  },
  stepperNodeWrap: {
    position: "relative",
  },
  avatar: {
    width: wp(9),
    height: wp(9),
    borderRadius: wp(4.5),
    borderWidth: 2,
  },
  avatarFallback: {
    width: wp(9),
    height: wp(9),
    borderRadius: wp(4.5),
    borderWidth: 2,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarInitial: {
    fontSize: wp(3.5),
    fontWeight: "700",
    color: "#374151",
  },
  currentTurnDot: {
    position: "absolute",
    top: -2,
    right: -2,
    width: wp(2.5),
    height: wp(2.5),
    borderRadius: wp(1.25),
    backgroundColor: COLORS?.primary,
    borderWidth: 1,
    borderColor: "#FFF",
  },
  stepperName: {
    fontSize: wp(2.6),
    color: "#374151",
    marginTop: hp(0.4),
    maxWidth: wp(18),
  },
  stepperStatus: {
    fontSize: wp(2.4),
    fontWeight: "700",
    marginTop: hp(0.1),
  },
  // NEW: "Covered by: <alternate employee>" label under an approved
  // alternateAllocate step
  stepperExtra: {
    fontSize: wp(2.4),
    color: "#374151",
    marginTop: hp(0.3),
    maxWidth: wp(20),
    textAlign: "center",
  },
  // NEW: small proof-image thumbnail under an approved emergency step
  stepperProofThumb: {
    width: wp(8),
    height: wp(8),
    borderRadius: wp(1.5),
    marginTop: hp(0.4),
  },
  stepperLine: {
    position: "absolute",
    top: wp(4.5),
    right: -wp(9),
    width: wp(18),
    height: 2,
  },

  actionButtons: {
    flexDirection: "row",
    marginTop: hp(1.6),
  },
  rejectBtn: {
    flex: 1,
    backgroundColor: "#DC2626",
    padding: wp(3),
    borderRadius: wp(2),
    marginRight: wp(2),
    alignItems: "center",
  },
  approveBtn: {
    flex: 1,
    backgroundColor: "#16A34A",
    padding: wp(3),
    borderRadius: wp(2),
    alignItems: "center",
  },
  actionBtnText: {
    color: "#FFF",
    fontWeight: "700",
  },

  waitingText: {
    marginTop: hp(1.4),
    color: "#9CA3AF",
    fontSize: wp(3),
    fontStyle: "italic",
    textAlign: "center",
  },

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

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: wp(5),
  },
  modalContainer: {
    backgroundColor: "#FFF",
    borderRadius: wp(4),
    padding: wp(5),
  },
  modalTitle: {
    fontSize: wp(5),
    fontWeight: "700",
    marginBottom: hp(0.5),
  },
  modalSubtitle: {
    fontSize: wp(3.3),
    color: "#6B7280",
    marginBottom: hp(1.5),
  },
  input: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: wp(2),
    padding: wp(3),
    marginBottom: hp(1.5),
    justifyContent: "center",
  },
  proofButton: {
    minHeight: hp(6),
  },
  proofPreview: {
    width: wp(20),
    height: wp(20),
    borderRadius: wp(2),
  },
  textArea: {
    height: hp(10),
    textAlignVertical: "top",
  },
  errorText: {
    color: "#DC2626",
    fontSize: wp(3),
    marginBottom: hp(1),
    marginTop: -hp(1),
  },
  modalButtons: {
    flexDirection: "row",
    marginTop: hp(1),
  },
  cancelButton: {
    flex: 1,
    backgroundColor: "#9CA3AF",
    padding: wp(3),
    borderRadius: wp(2),
    marginRight: wp(2),
    alignItems: "center",
  },
  submitButton: {
    flex: 1,
    padding: wp(3),
    borderRadius: wp(2),
    alignItems: "center",
    justifyContent: "center",
  },
  modalBtnText: {
    color: "#FFF",
    fontWeight: "700",
  },

  emptyText: {
    textAlign: "center",
    marginTop: hp(10),
    color: "#6B7280",
  },
});