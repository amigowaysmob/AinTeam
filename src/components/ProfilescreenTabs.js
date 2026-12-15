// // const ProfileScreenTabs = () => {
// import { useNavigation } from "@react-navigation/native";
// import { useEffect, useState } from "react";
// import { useTranslation } from "react-i18next";
// import {
//   Image,
//   RefreshControl,
//   ScrollView,
//   StyleSheet,
//   Text,
//   View,
// } from "react-native";
// import Ionicons from "react-native-vector-icons/Ionicons";
// import { useSelector } from "react-redux";
// import { COLORS } from "../../app/resources/colors";
// import { hp, wp } from "../../app/resources/dimensions";
// import { fetchData } from "./api/Api";
// import EmployeeProfileTabs from "./EmployeeProfileTabs";

// // Fallback icon per tab key (backend doesn't send icons)
// const ICON_MAP = {
//   personal_details: "person-outline",
//   department_details: "business-outline",
//   employement_details: "briefcase-outline",
//   account_details: "card-outline",
//   assets_details: "hardware-chip-outline",
//   documents_details: "document-text-outline",
//   exit_details: "log-out-outline",
// };

// // Used only if backend doesn't return profile_tabs
// const DEFAULT_TABS = [
//   { label: "Personal", key: "personal_details", icon: "person-outline" },
//   { label: "Department", key: "department_details", icon: "business-outline" },
//   { label: "Employment", key: "employement_details", icon: "briefcase-outline" },
//   { label: "Account", key: "account_details", icon: "card-outline" },
//   { label: "Assets", key: "assets_details", icon: "hardware-chip-outline" },
//   { label: "Documents", key: "documents_details", icon: "document-text-outline" },
//   { label: "Exit", key: "exit_details", icon: "log-out-outline" },
// ];

// const Item = ({ label, value, icon }) => (
//   <View style={styles.item}>
//     <View style={styles.iconBox}>
//       <Ionicons name={icon} size={wp(5)} color={COLORS.primary} />
//     </View>
//     <View style={{ flex: 1 }}>
//       <Text style={styles.label}>{label}</Text>
//       <Text style={styles.value}>{value || "-"}</Text>
//     </View>
//   </View>
// );

// export default function ProfileScreenTabs() {
//   const navigation = useNavigation();
//   const { t } = useTranslation();

//   const [tabs, setTabs] = useState(DEFAULT_TABS);
//   const [tab, setTab] = useState(null); // holds the selected tab's `key`

//   const profileDetails = useSelector(
//     (state) => state?.auth?.profileDetails?.data,
//   );
//   const [employee, setEmployee] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);

//   const onRefresh = async () => {
//     setRefreshing(true);
//     await fetchEmpDetails(false); // Don't show skeleton
//     setRefreshing(false);
//   };

//   useEffect(() => {
//     fetchEmpDetails();
//   }, []);

//   const fetchEmpDetails = async (showLoader = true) => {
//     try {
//       if (showLoader) {
//         setLoading(true);
//       }
//       const response = await fetchData("app-employee-view-profile", "POST", {
//         user_id: profileDetails?._id,
//       });
//  console.log("profile responce", response)
//       if (response?.success) {
//         const userData = response?.data?.user_data;
//         setEmployee(userData);
//            console.log("profile responce sucess", response)
//         // Build tabs from backend, sorted by `order`; fall back to defaults
//         const backendTabs = Array.isArray(userData?.profile_tabs)
//           ? [...userData.profile_tabs]
//               .sort((a, b) => (a?.order ?? 0) - (b?.order ?? 0))
//               .map((t) => ({
//                 key: t?.key,
//                 label: t?.tab_name || t?.key,
//                 icon: ICON_MAP[t?.key] || "ellipse-outline",
//               }))
//               .filter((t) => !!t.key)
//           : [];

//         const resolvedTabs = backendTabs.length ? backendTabs : DEFAULT_TABS;
//         setTabs(resolvedTabs);

//         // Keep current selection if it still exists, otherwise default to first tab
//         setTab((prevTab) => {
//           const stillValid = resolvedTabs.some((t) => t.key === prevTab);
//           return stillValid ? prevTab : resolvedTabs[0]?.key || null;
//         });
//       }
//     } catch (e) {
//       console.log(e);
//     } finally {
//       if (showLoader) {
//         setLoading(false);
//       }
//     }
//   };

//   if (!employee && !loading) {
//     return (
//       <View style={styles.centered}>
//         <Text>Employee not found.</Text>
//       </View>
//     );
//   }

//   const personal = employee?.personal_details || {};
//   const dept = employee?.department_details || {};
//   const job = employee?.employement_details || {};
//   const account = employee?.account_details || {};
//   const assets = employee?.assets_details || {};
//   const documents = employee?.documents_details || {};
//   const exitInfo = employee?.exit_details || {};
//   const addr = personal?.current_address || {};
//   const permAddr = personal?.permanent_address || {};

//   const renderPersonal = () => (
//     <View style={styles.card}>
//       <Item label={t("employee_name")} value={personal?.employee_name} icon="person-outline" />
//       <Item label={t("father_husband_name")} value={personal?.father_or_husband_name} icon="people-outline" />
//       <Item label={t("gender")} value={personal?.gender} icon="male-female-outline" />
//       <Item label={t("date_of_birth")} value={personal?.date_of_birth} icon="calendar-outline" />
//       <Item label={t("marital_status")} value={personal?.marital_status} icon="heart-outline" />
//       <Item label={t("religion")} value={personal?.religion} icon="book-outline" />
//       <Item label={t("mobile_number")} value={personal?.mobile_number} icon="call-outline" />
//       <Item label={t("alternate_mobile_number")} value={personal?.alternate_mobile_number} icon="call-outline" />
//       <Item label={t("email")} value={personal?.email} icon="mail-outline" />
//       <Item label={t("aadhaar_number")} value={personal?.aadhaar_number} icon="document-text-outline" />
//       <Item label={t("pan_number")} value={personal?.pan_number} icon="document-text-outline" />
//       <Item
//         label={t("current_address")}
//         value={[addr?.addressOne, addr?.addressTwo, addr?.landMark, addr?.taluk, addr?.district, addr?.pincode].filter(Boolean).join(", ")}
//         icon="location-outline"
//       />
//       <Item
//         label={t("permanent_address")}
//         value={[permAddr?.addressOne, permAddr?.addressTwo, permAddr?.landMark, permAddr?.taluk, permAddr?.district, permAddr?.pincode].filter(Boolean).join(", ")}
//         icon="location-outline"
//       />
//     </View>
//   );

//   const renderEmployment = () => {
//     const shift = job?.shift_details;
//     const hasSlots = shift?.is_custom && Array.isArray(shift?.slots) && shift.slots.length > 0;

//     return (
//       <View style={styles.card}>
//         <Item label={t("date_of_joining")} value={job?.date_of_joining} icon="calendar-outline" />
//         <Item label={t("employee_status")} value={job?.employee_status} icon="checkmark-circle-outline" />

//         {shift?.shift_name && (
//           <Item label={t("shift_name")} value={shift.shift_name} icon="briefcase-outline" />
//         )}

//         {hasSlots ? (
//           shift.slots.map((slot, index) => (
//             <Item
//               key={`slot-${index}`}
//               label={`${t("shift_slot")} ${index + 1}`}
//               value={`${slot.start || "-"} - ${slot.end || "-"}${
//                 slot.minimum_working_hours ? ` (${slot.minimum_working_hours}h min)` : ""
//               }`}
//               icon="time-outline"
//             />
//           ))
//         ) : (
//           <>
//             <Item label={t("shift_start_time")} value={job?.shift_start_time} icon="time-outline" />
//             <Item label={t("shift_end_time")} value={job?.shift_end_time} icon="time-outline" />
//           </>
//         )}

//         <Item label={t("previous_employer")} value={job?.previous_employer} icon="briefcase-outline" />
//         <Item label={t("appraisal_mark")} value={job?.appraisal_mark} icon="ribbon-outline" />
//         <Item label={t("last_appraisal_date")} value={job?.last_appraisal_date} icon="calendar-outline" />
//       </View>
//     );
//   };

//   const renderAssets = () => (
//     <View style={styles.card}>
//       <Item label={t("mobile_brand")} value={assets?.mobile_brand_name} icon="phone-portrait-outline" />
//       <Item label={t("mobile_ime_number")} value={assets?.mobile_ime_number} icon="hardware-chip-outline" />
//       <Item label={t("sim_number")} value={assets?.sim_number} icon="hardware-chip-outline" />
//       <Item label={t("collection_machine_brand")} value={assets?.collection_machine_brand_name} icon="hardware-chip-outline" />
//       <Item label={t("pendrive_details")} value={assets?.pendrive_details} icon="save-outline" />
//       <Item label={t("laptop_details")} value={assets?.laptop_details} icon="laptop-outline" />
//       <Item label={t("room_key")} value={assets?.room_key} icon="key-outline" />
//     </View>
//   );

//   const renderDocuments = () => (
//     <View style={styles.card}>
//       <Item label={t("address_proof")} value={documents?.address_proof} icon="document-attach-outline" />
//       <Item label={t("education_certificates_issued")} value={documents?.education_certificates_issued_details} icon="school-outline" />
//     </View>
//   );

//   const renderExit = () => (
//     <View style={styles.card}>
//       <Item label={t("resignation_date")} value={exitInfo?.resignation_date} icon="calendar-outline" />
//       <Item label={t("last_working_day")} value={exitInfo?.last_working_day} icon="calendar-outline" />
//       <Item label={t("notice_period_status")} value={exitInfo?.notice_period_status} icon="time-outline" />
//       <Item label={t("noc_form_completed")} value={exitInfo?.noc_form_completed} icon="checkmark-done-outline" />
//       <Item label={t("full_and_final_settlement")} value={exitInfo?.full_and_final_settlement_status} icon="cash-outline" />
//     </View>
//   );

//   const renderDepartment = () => (
//     <View style={styles.card}>
//       <Item label={t("department")} value={dept?.department_name} icon="business-outline" />
//       <Item label={t("sub_department")} value={dept?.sub_department_name} icon="git-branch-outline" />
//       <Item label={t("designation")} value={dept?.designation_name} icon="ribbon-outline" />
//       <Item label={t("branch")} value={dept?.branch_name} icon="location-outline" />
//       <Item label={t("reporting_manager")} value={dept?.reporting_manager} icon="person-circle-outline" />
//     </View>
//   );



//   const renderAccount = () => (
//     <View style={styles.card}>
//       <Item label={t("bank_name")} value={account?.bank_name} icon="card-outline" />
//       <Item label={t("account_number")} value={account?.account_number} icon="card-outline" />
//       <Item label={t("ifsc_code")} value={account?.ifsc_code} icon="business-outline" />
//       <Item label={t("salary_mode")} value={account?.salary_mode} icon="cash-outline" />
//       <Item label={t("uan_number")} value={account?.uan_number} icon="document-text-outline" />
//       <Item label={t("esic_number")} value={account?.esic_number} icon="document-text-outline" />
//     </View>
//   );



//   const renderContent = () => {
//     switch (tab) {
//       case "personal_details":
//         return renderPersonal();
//       case "department_details":
//         return renderDepartment();
//       case "employement_details":
//         return renderEmployment();
//       case "account_details":
//         return renderAccount();
//       case "assets_details":
//         return renderAssets();
//       case "documents_details":
//         return renderDocuments();
//       case "exit_details":
//         return renderExit();
//       default:
//         return null;
//     }
//   };

//   return (
//     <View style={styles.container}>
//       {loading ? (
//         <View style={styles.skeletonContainer}>
//           {/* Profile Card */}
//           <View style={styles.skeletonProfile}>
//             <View style={styles.skeletonAvatar} />
//             <View style={styles.skeletonInfo}>
//               <View
//                 style={[styles.skeletonLine, { width: "70%", height: hp(2.2) }]}
//               />
//               <View
//                 style={[
//                   styles.skeletonLine,
//                   { width: "50%", height: hp(1.6), marginTop: hp(1) },
//                 ]}
//               />
//               <View
//                 style={[
//                   styles.skeletonLine,
//                   { width: "35%", height: hp(1.4), marginTop: hp(0.8) },
//                 ]}
//               />
//             </View>
//           </View>

//           {/* Tabs */}
//           <View style={styles.skeletonTabs}>
//             {[1, 2, 3, 4].map((item) => (
//               <View key={item} style={styles.skeletonTab} />
//             ))}
//           </View>

//           {/* Content Card */}
//           <View style={styles.skeletonCard}>
//             {[1, 2, 3, 4, 5, 6, 7].map((item) => (
//               <View key={item} style={styles.skeletonItem}>
//                 <View style={styles.skeletonIcon} />
//                 <View style={{ flex: 1 }}>
//                   <View
//                     style={[
//                       styles.skeletonLine,
//                       { width: "35%", height: hp(1.2) },
//                     ]}
//                   />
//                   <View
//                     style={[
//                       styles.skeletonLine,
//                       {
//                         width: "75%",
//                         height: hp(1.8),
//                         marginTop: hp(0.8),
//                       },
//                     ]}
//                   />
//                 </View>
//               </View>
//             ))}
//           </View>
//         </View>
//       ) : (
//         <>
//           <View style={styles.profileCard}>
//             <View style={styles.avatar}>
//               {employee?.photo ? (
//                 <Image
//                   source={{ uri: employee.photo }}
//                   style={styles.avatarImage}
//                 />
//               ) : (
//                 <Ionicons name="person" size={wp(8)} color="#fff" />
//               )}
//             </View>
//             <View>
//               <Text style={styles.name}>{personal?.employee_name || "-"}</Text>
//               <Text style={styles.designation}>
//                 {dept?.designation_name || "-"}
//               </Text>
//               <Text style={styles.empId}>
//                 Employee ID : {employee?.employee_id || "-"}
//               </Text>
//             </View>
//           </View>
//           <EmployeeProfileTabs
//             tabs={tabs}
//             selectedTab={tab}
//             onTabChange={setTab}
//           />
//           <ScrollView
//             style={styles.contentScroll}
//             showsVerticalScrollIndicator={false}
//             contentContainerStyle={[styles.content, { paddingBottom: hp(10) }]}
//             refreshControl={
//               <RefreshControl
//                 refreshing={refreshing}
//                 onRefresh={onRefresh}
//                 colors={[COLORS.primary]}
//                 tintColor={COLORS.primary}
//               />
//             }
//           >
//             {renderContent()}
//           </ScrollView>
//         </>
//       )}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#fff",
//     justifyContent: "flex-start",
//   },
//   centered: { flex: 1, justifyContent: "center", alignItems: "center" },
//   profileCard: {
//     flexDirection: "row",
//     backgroundColor: COLORS.primary,
//     marginHorizontal: wp(4),
//     marginTop: hp(1),
//     borderRadius: wp(2),
//     paddingVertical: hp(1),
//     alignItems: "center",
//     elevation: 5,
//     paddingLeft: wp(2),
//   },
//   skeletonContainer: {
//     flex: 1,
//     backgroundColor: "#fff",
//   },

//   skeletonProfile: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginHorizontal: wp(4),
//     marginTop: hp(1),
//     padding: wp(4),
//     borderRadius: wp(2),
//     backgroundColor: "#F4F4F4",
//   },

//   skeletonAvatar: {
//     width: wp(12),
//     height: wp(12),
//     borderRadius: wp(6),
//     backgroundColor: "#E2E2E2",
//   },

//   skeletonInfo: {
//     flex: 1,
//     marginLeft: wp(4),
//   },

//   skeletonLine: {
//     backgroundColor: "#E2E2E2",
//     borderRadius: 6,
//   },

//   skeletonTabs: {
//     flexDirection: "row",
//     paddingHorizontal: wp(4),
//     paddingVertical: hp(2),
//   },

//   skeletonTab: {
//     width: wp(22),
//     height: hp(4.6),
//     borderRadius: wp(2),
//     backgroundColor: "#E2E2E2",
//     marginRight: wp(3),
//   },
//   skeletonCard: {
//     marginHorizontal: wp(4),
//     borderRadius: wp(3),
//     backgroundColor: "#F8F8F8",
//     padding: wp(4),
//   },
//   skeletonItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: hp(2),
//   },
//   skeletonIcon: {
//     width: 46,
//     height: 46,
//     borderRadius: 23,
//     backgroundColor: "#E2E2E2",
//     marginRight: wp(3),
//   },
//   avatar: {
//     width: wp(12),
//     height: wp(12),
//     borderRadius: wp(6),
//     backgroundColor: "rgba(255,255,255,0.25)",
//     justifyContent: "center",
//     alignItems: "center",
//     marginHorizontal: wp(4),
//     overflow: "hidden",
//   },
//   avatarImage: { width: "100%", height: "100%" },
//   name: { color: "#fff", fontSize: wp(5), fontFamily: "Poppins_600SemiBold" },
//   tabIcon: { marginRight: wp(1.5) },
//   designation: {
//     color: "#F2F2F2",
//     marginTop: 4,
//     fontSize: wp(3),
//     fontFamily: "Poppins_400Regular",
//   },
//   empId: {
//     color: "#fff",
//     marginTop: hp(0.6),
//     opacity: 0.9,
//     fontFamily: "Poppins_400Regular",
//     fontSize: wp(2.5),
//   },
//   contentScroll: {},
//   content: {
//     paddingHorizontal: wp(4),
//     paddingTop: wp(2),
//     justifyContent: "flex-start",
//   },
//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 18,
//     padding: wp(4),
//     elevation: 4,
//     alignSelf: "stretch",
//     justifyContent: "flex-start",
//   },
//   item: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: hp(1.2),
//     borderBottomWidth: 1,
//     borderBottomColor: "#F2F2F2",
//   },
//   iconBox: {
//     width: wp(10),
//     height: wp(10),
//     borderRadius: wp(5),
//     backgroundColor: "#F2F2F2",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: wp(3),
//     borderStartWidth: wp(0.3),
//     borderColor: COLORS?.primary,
//   },
//   label: {
//     fontSize: wp(3),
//     color: "#8A8A8A",
//     marginBottom: wp(1),
//     fontFamily: "Poppins_400Regular",
//   },
//   value: {
//     fontSize: wp(3.5),
//     color: "#222",
//     fontFamily: "Poppins_600SemiBold",
//   },
//   historyEntry: {
//     paddingVertical: hp(1.2),
//     borderBottomWidth: 1,
//     borderBottomColor: "#F2F2F2",
//   },
//   historyCompany: { fontSize: wp(3.8), fontWeight: "700", color: "#222" },
//   historyRole: { fontSize: wp(3.4), color: "#555", marginTop: 2 },
//   historyDates: { fontSize: wp(3.1), color: "#8A8A8A", marginTop: 2 },
//   emptyText: { fontSize: wp(3.4), color: "#8A8A8A", paddingVertical: hp(1) },
// });

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Image,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useSelector } from "react-redux";

import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import { fetchData } from "./api/Api";
// Fallback icons for backend tabs
const ICON_MAP = {
  personal_details: "person-outline",
  department_details: "business-outline",
  employement_details: "briefcase-outline",
  account_details: "card-outline",
  assets_details: "hardware-chip-outline",
  documents_details: "document-text-outline",
  exit_details: "log-out-outline",
  promotions_details: "pricetag-outline",
  history_details: "time-outline",
};

// Default tabs
const DEFAULT_TABS = [
  {
    label: "Personal Details",
    key: "personal_details",
    icon: "person-outline",
  },
  {
    label: "Department",
    key: "department_details",
    icon: "business-outline",
  },
  {
    label: "Employment",
    key: "employement_details",
    icon: "briefcase-outline",
  },
  {
    label: "Account",
    key: "account_details",
    icon: "card-outline",
  },
  {
    label: "Assets",
    key: "assets_details",
    icon: "hardware-chip-outline",
  },
  {
    label: "Documents",
    key: "documents_details",
    icon: "document-text-outline",
  },
  {
    label: "Exit",
    key: "exit_details",
    icon: "log-out-outline",
  },
];

const ICON_COLORS = [
  "#A56AFF",
  "#B8D934",
  "#E9B500",
  "#8BCF35",
  "#FF8733",
  "#FF8733",
  "#FF8733",
];

const ICON_BACKGROUNDS = [
  "#E9DFFF",
  "#F0F8CE",
  "#FFF5CF",
  "#E8F9D1",
  "#FFF0E4",
  "#FFF0E4",
  "#FFF0E4",
];

// Employee detail item
// const Item = ({ label, value, icon }) => (
//   <View style={styles.item}>
//     <View style={styles.iconBox}>
//       <Ionicons
//         name={icon}
//         size={wp(5)}
//         color={COLORS.primary}
//       />
//     </View>

//     <View style={{ flex: 1 }}>
//       <Text style={styles.label}>{label}</Text>
//       <Text style={styles.value}>{value || "-"}</Text>
//     </View>
//   </View>
// );
const Item = ({ label, value, icon }) => (
  <View style={styles.item}>
    <View style={styles.iconBox}>
      <Ionicons
        name={icon}
        size={wp(5)}
        color="#823169"
      />
    </View>

    <View style={{ flex: 1 }}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value || "-"}</Text>
    </View>
  </View>
);
const isImageUrl = (value) =>
  typeof value === "string" &&
  /^https?:\/\/.+\.(png|jpe?g|gif|webp|bmp)(\?.*)?$/i.test(value.trim());

const DocumentItem = ({ label, value, icon }) => {
  const [preview, setPreview] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <View style={styles.item}>
      <View style={styles.iconBox}>
        <Ionicons name={icon} size={wp(5)} color="#823169" />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.label}>{label}</Text>

        {isImageUrl(value) && !failed ? (
          <>
            <TouchableOpacity activeOpacity={0.8} onPress={() => setPreview(true)}>
              <Image
                source={{ uri: value }}
                style={styles.docImage}
                resizeMode="cover"
                onError={() => setFailed(true)}
              />
            </TouchableOpacity>

            <Modal
              visible={preview}
              transparent
              animationType="fade"
              onRequestClose={() => setPreview(false)}
            >
              <TouchableOpacity
                activeOpacity={1}
                style={styles.previewOverlay}
                onPress={() => setPreview(false)}
              >
                <Image
                  source={{ uri: value }}
                  style={styles.previewImage}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            </Modal>
          </>
        ) : (
          <Text style={styles.value}>{value || "-"}</Text>
        )}
      </View>
    </View>
  );
};
export default function ProfileScreenTabs() {
  const { t } = useTranslation();

  const profileDetails = useSelector(
    (state) => state?.auth?.profileDetails?.data
  );

  const [tabs, setTabs] = useState(DEFAULT_TABS);
  const [tab, setTab] = useState(null);

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch employee details
  const fetchEmpDetails = async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      }

      const response = await fetchData(
        "app-employee-view-profile",
        "POST",
        {
          user_id: profileDetails?._id,
        }
      );

      console.log(JSON.stringify(response, null, 2));

      if (response?.success) {
        const userData = response?.data?.user_data;

        setEmployee(userData);

        // Get tabs from backend
        const backendTabs = Array.isArray(userData?.profile_tabs)
          ? [...userData.profile_tabs]
              .sort(
                (a, b) =>
                  (a?.order ?? 0) - (b?.order ?? 0)
              )
              .map((item) => ({
                key: item?.key,
                label: item?.tab_name || item?.key,
                icon:
                  ICON_MAP[item?.key] || "ellipse-outline",
              }))
              .filter((item) => !!item.key)
          : [];

        const resolvedTabs = backendTabs.length
          ? backendTabs
          : DEFAULT_TABS;

        setTabs(resolvedTabs);

        // Keep current selection if it still exists.
        // Initially null, so the menu appears first.
        setTab((previousTab) => {
          if (previousTab === null) {
            return null;
          }

          const stillValid = resolvedTabs.some(
            (item) => item.key === previousTab
          );

          return stillValid
            ? previousTab
            : null;
        });
      }
    } catch (error) {
      console.log("PROFILE ERROR:", error);
    } finally {
      if (showLoader) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchEmpDetails();
  }, []);

  // Pull to refresh
  const onRefresh = async () => {
    setRefreshing(true);

    await fetchEmpDetails(false);

    setRefreshing(false);
  };
  const STATIC_PROFILE = {
  name: "Employee Name",
  designation: "sales",
  mobile: "9454656445",
  email: "email@example.com",
};

  // Employee data
  const personal = employee?.personal_details || {};
  const dept = employee?.department_details || {};
  const job = employee?.employement_details || {};
  const account = employee?.account_details || {};
  const assets = employee?.assets_details || {};
  const documents = employee?.documents_details || {};
  const exitInfo = employee?.exit_details || {};

  const addr = personal?.current_address || {};
  const permAddr = personal?.permanent_address || {};

  // Address formatter
  const formatAddress = (address) => {
    return [
      address?.addressOne,
      address?.addressTwo,
      address?.landMark,
      address?.taluk,
      address?.district,
      address?.pincode,
    ]
      .filter(Boolean)
      .join(", ");
  };

  // Personal details
  const renderPersonal = () => (
    <View style={styles.card}>
      <Item
        label={t("employee_name")}
        value={personal?.employee_name}
        icon="person-outline"
      />

      <Item
        label={t("father_husband_name")}
        value={personal?.father_or_husband_name}
        icon="people-outline"
      />

      <Item
        label={t("gender")}
        value={personal?.gender}
        icon="male-female-outline"
      />

      <Item
        label={t("date_of_birth")}
        value={personal?.date_of_birth}
        icon="calendar-outline"
      />

      <Item
        label={t("marital_status")}
        value={personal?.marital_status}
        icon="heart-outline"
      />

      <Item
        label={t("religion")}
        value={personal?.religion}
        icon="book-outline"
      />

      <Item
        label={t("mobile_number")}
        value={personal?.mobile_number}
        icon="call-outline"
      />

      <Item
        label={t("alternate_mobile_number")}
        value={personal?.alternate_mobile_number}
        icon="call-outline"
      />

      <Item
        label={t("email")}
        value={personal?.email}
        icon="mail-outline"
      />

      <Item
        label={t("aadhaar_number")}
        value={personal?.aadhaar_number}
        icon="document-text-outline"
      />

      <Item
        label={t("pan_number")}
        value={personal?.pan_number}
        icon="document-text-outline"
      />

      <Item
        label={t("current_address")}
        value={formatAddress(addr)}
        icon="location-outline"
      />

      <Item
        label={t("permanent_address")}
        value={formatAddress(permAddr)}
        icon="location-outline"
      />
    </View>
  );

  // Department details
  const renderDepartment = () => (
    <View style={styles.card}>
      <Item
        label={t("department")}
        value={dept?.department_name}
        icon="business-outline"
      />

      <Item
        label={t("sub_department")}
        value={dept?.sub_department_name}
        icon="git-branch-outline"
      />

      <Item
        label={t("designation")}
        value={dept?.designation_name}
        icon="ribbon-outline"
      />

      <Item
        label={t("branch")}
        value={dept?.branch_name}
        icon="location-outline"
      />

      <Item
        label={t("reporting_manager")}
        value={dept?.reporting_manager}
        icon="person-circle-outline"
      />
    </View>
  );

  // Employment details
  const renderEmployment = () => {
    const shift = job?.shift_details;

    const hasSlots =
      shift?.is_custom &&
      Array.isArray(shift?.slots) &&
      shift.slots.length > 0;

    return (
      <View style={styles.card}>
        <Item
          label={t("date_of_joining")}
          value={job?.date_of_joining}
          icon="calendar-outline"
        />

        <Item
          label={t("employee_status")}
          value={job?.employee_status}
          icon="checkmark-circle-outline"
        />

        {shift?.shift_name && (
          <Item
            label={t("shift_name")}
            value={shift.shift_name}
            icon="briefcase-outline"
          />
        )}

        {hasSlots ? (
          shift.slots.map((slot, index) => (
            <Item
              key={`slot-${index}`}
              label={`${t("shift_slot")} ${index + 1}`}
              value={`${slot.start || "-"} - ${slot.end || "-"}${
                slot.minimum_working_hours
                  ? ` (${slot.minimum_working_hours}h min)`
                  : ""
              }`}
              icon="time-outline"
            />
          ))
        ) : (
          <>
            <Item
              label={t("shift_start_time")}
              value={job?.shift_start_time}
              icon="time-outline"
            />

            <Item
              label={t("shift_end_time")}
              value={job?.shift_end_time}
              icon="time-outline"
            />
          </>
        )}

        <Item
          label={t("previous_employer")}
          value={job?.previous_employer}
          icon="briefcase-outline"
        />

        <Item
          label={t("appraisal_mark")}
          value={job?.appraisal_mark}
          icon="ribbon-outline"
        />

        <Item
          label={t("last_appraisal_date")}
          value={job?.last_appraisal_date}
          icon="calendar-outline"
        />
      </View>
    );
  };

  // Account details
  const renderAccount = () => (
    <View style={styles.card}>
      <Item
        label={t("bank_name")}
        value={account?.bank_name}
        icon="card-outline"
      />

      <Item
        label={t("account_number")}
        value={account?.account_number}
        icon="card-outline"
      />

      <Item
        label={t("ifsc_code")}
        value={account?.ifsc_code}
        icon="business-outline"
      />

      <Item
        label={t("salary_mode")}
        value={account?.salary_mode}
        icon="cash-outline"
      />

      <Item
        label={t("uan_number")}
        value={account?.uan_number}
        icon="document-text-outline"
      />

      <Item
        label={t("esic_number")}
        value={account?.esic_number}
        icon="document-text-outline"
      />
    </View>
  );

  // Assets details
  const renderAssets = () => (
    <View style={styles.card}>
      <Item
        label={t("mobile_brand")}
        value={assets?.mobile_brand_name}
        icon="phone-portrait-outline"
      />

      <Item
        label={t("mobile_ime_number")}
        value={assets?.mobile_ime_number}
        icon="hardware-chip-outline"
      />

      <Item
        label={t("sim_number")}
        value={assets?.sim_number}
        icon="hardware-chip-outline"
      />

      <Item
        label={t("collection_machine_brand")}
        value={assets?.collection_machine_brand_name}
        icon="hardware-chip-outline"
      />

      <Item
        label={t("pendrive_details")}
        value={assets?.pendrive_details}
        icon="save-outline"
      />

      <Item
        label={t("laptop_details")}
        value={assets?.laptop_details}
        icon="laptop-outline"
      />

      <Item
        label={t("room_key")}
        value={assets?.room_key}
        icon="key-outline"
      />
    </View>
  );

  // Documents details
  // const renderDocuments = () => (
  //   <View style={styles.card}>
  //     <Item
  //       label={t("address_proof")}
  //       value={documents?.address_proof}
  //       icon="document-attach-outline"
  //     />

  //     <Item
  //       label={t("education_certificates_issued")}
  //       value={documents?.education_certificates_issued_details}
  //       icon="school-outline"
  //     />
  //   </View>
  // );
const renderDocuments = () => (
  <View style={styles.card}>
    <DocumentItem
      label={t("address_proof")}
      value={documents?.address_proof}
      icon="document-attach-outline"
    />

    <DocumentItem
      label={t("education_certificates_issued")}
      value={documents?.education_certificates_issued_details}
      icon="school-outline"
    />
  </View>
);
  // Exit details
  const renderExit = () => (
    <View style={styles.card}>
      <Item
        label={t("resignation_date")}
        value={exitInfo?.resignation_date}
        icon="calendar-outline"
      />

      <Item
        label={t("last_working_day")}
        value={exitInfo?.last_working_day}
        icon="calendar-outline"
      />

      <Item
        label={t("notice_period_status")}
        value={exitInfo?.notice_period_status}
        icon="time-outline"
      />

      <Item
        label={t("noc_form_completed")}
        value={exitInfo?.noc_form_completed}
        icon="checkmark-done-outline"
      />

      <Item
        label={t("full_and_final_settlement")}
        value={exitInfo?.full_and_final_settlement_status}
        icon="cash-outline"
      />
    </View>
  );

  // Render selected details
  const renderContent = () => {
    switch (tab) {
      case "personal_details":
        return renderPersonal();

      case "department_details":
        return renderDepartment();

      case "employement_details":
        return renderEmployment();

      case "account_details":
        return renderAccount();

      case "assets_details":
        return renderAssets();

      case "documents_details":
        return renderDocuments();

      case "exit_details":
        return renderExit();

      default:
        return (
          <View style={styles.card}>
            <Text style={styles.emptyText}>
              Details are not available for this section.
            </Text>
          </View>
        );
    }
  };

  // Loading screen
  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.skeletonHeader}>
          <View style={styles.skeletonAvatar} />

          <View style={{ flex: 1 }}>
            <View style={styles.skeletonLine} />
            <View
              style={[
                styles.skeletonLine,
                { width: "60%" },
              ]}
            />
            <View
              style={[
                styles.skeletonLine,
                { width: "75%" },
              ]}
            />
          </View>
        </View>

        <View style={styles.skeletonCard}>
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <View
              key={item}
              style={styles.skeletonMenuItem}
            >
              <View style={styles.skeletonIcon} />
              <View style={styles.skeletonMenuLine} />
            </View>
          ))}
        </View>
      </View>
    );
  }

  if (!employee) {
    return (
      <View style={styles.centered}>
        <Text>Employee not found.</Text>
      </View>
    );
  }
  const selectedTabLabel =
  tabs.find((item) => item.key === tab)?.label || "Profile";

  return (
    <View style={styles.container}>
      {/* PROFILE HEADER */}
      <View style={styles.profileHeader}>
        <View style={styles.headerContent}>
          {/* Profile Image */}
          <View style={styles.avatar}>
            {employee?.photo ? (
              <Image
                source={{ uri: employee.photo }}
                style={styles.avatarImage}
              />
            ) : (
              <Ionicons
                name="person"
                size={wp(12)}
                color="#fff"
              />
            )}
          </View>

          {/* Employee Information */}
          {/* <View style={styles.headerInfo}>
            <Text style={styles.name}>
              {personal?.employee_name || "-"}
            </Text>

            <Text style={styles.designation}>
              {dept?.designation_name || "-"}
            </Text>

            <Text style={styles.headerText}>
              {personal?.mobile_number || "-"}
            </Text>

            <Text style={styles.headerText}>
              {personal?.email || "-"}
            </Text>
          </View> */}
          <View style={styles.headerInfo}>
  <Text style={styles.name}>
    {personal?.employee_name || STATIC_PROFILE.name}
  </Text>
  

  <Text style={styles.designation}>
    {dept?.designation_name || STATIC_PROFILE.designation}
  </Text>

  <Text style={styles.headerText}>
    {personal?.mobile_number || STATIC_PROFILE.mobile}
  </Text>

  <Text style={styles.headerText}>
    {personal?.email || STATIC_PROFILE.email}
  </Text>
</View>
        </View>
      </View>

      {/* PROFILE MENU */}
      {tab === null ? (
        <ScrollView
          style={styles.menuScroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.menuContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[COLORS.primary]}
              tintColor={COLORS.primary}
            />
          }
        >
          <View style={styles.menuCard}>
            {tabs.map((item, index) => (
              <TouchableOpacity
                key={item.key}
                activeOpacity={0.7}
                style={styles.menuItem}
                onPress={() => setTab(item.key)}
              >
                {/* Colored Icon */}
                <View
                  style={ styles.menuIcon}
                   
                  
                >
                  <Ionicons
                    name={item.icon}
                    size={wp(5)}
                    color={COLORS.primary}
                  />
                </View>

                {/* Menu Label */}
                <Text style={styles.menuLabel}>
                  {item.label}
                </Text>

                <View style={{ flex: 1 }} />

                {/* Right Arrow */}
                <Ionicons
                  name="chevron-forward"
                  size={wp(5)}
                  color="#222"
                />
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      ) : (
        /* SELECTED PROFILE DETAILS */
        <View style={styles.detailsContainer}>
          {/* Back Button */}
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.backButton}
            onPress={() => setTab(null)}
          >
            <Ionicons
              name="arrow-back"
              size={wp(5)}
              color={COLORS.primary}
            />

            <Text style={styles.backText}>
              Back to  {selectedTabLabel}
            </Text>
          </TouchableOpacity>

          <ScrollView
            style={styles.contentScroll}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[COLORS.primary]}
                tintColor={COLORS.primary}
              />
            }
          >
            {renderContent()}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAF9F6",
  },

  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  // PROFILE HEADER
  profileHeader: {
    backgroundColor: "#70245E",
    paddingTop: hp(5),
    paddingBottom: hp(2),
    paddingHorizontal: wp(5),
    borderBottomLeftRadius: wp(5),
    borderBottomRightRadius: wp(5),
  },

  headerContent: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: wp(21),
    height: wp(21),
    borderRadius: wp(11),
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    marginRight: wp(5),
  },

  avatarImage: {
    width: "100%",
    height: "100%",
  },

  headerInfo: {
    flex: 1,
  },

  name: {
    color: "#FFFFFF",
    fontSize: wp(6),
    fontFamily: "Poppins_600SemiBold",
  },

  designation: {
    color: "#E4B832",
    fontSize: wp(3.2),
    marginTop: hp(0.5),
    fontFamily: "Poppins_400Regular",
  },

  headerText: {
    color: "#FFFFFF",
    fontSize: wp(3.2),
    marginTop: hp(0.6),
    fontFamily: "Poppins_400Regular",
  },

  // MENU
  menuScroll: {
    flex: 1,
  },

  menuContent: {
    paddingHorizontal: wp(3.5),
    paddingTop: hp(1.5),
    paddingBottom: hp(10),
  },

  menuCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: wp(4),
    paddingHorizontal: wp(4),
    paddingVertical: hp(0.6),
    borderWidth: 1,
    borderColor: "#EAEAEA",
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: hp(6.8),
  },

  menuIcon: {
  width: wp(7),
  height: wp(7),
  borderRadius: wp(1.5),
  backgroundColor: "#F6EAF2",   // light tint of #823169
  borderWidth: 1,
  borderColor: "#E8CFE0",       // light border
  justifyContent: "center",
  alignItems: "center",
  marginRight: wp(2.5),
},
  menuLabel: {
    color: "#111111",
    fontSize: wp(3.6),
    fontFamily: "Poppins_500Medium",
  },

  // BACK BUTTON
  detailsContainer: {
    flex: 1,
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.8),
  },

  backText: {
    color: COLORS.primary,
    marginLeft: wp(2),
    fontSize: wp(3.5),
    fontFamily: "Poppins_500Medium",
  },

  // DETAILS CARD
  contentScroll: {
    flex: 1,
  },

  content: {
    paddingHorizontal: wp(4),
    paddingTop: wp(2),
    paddingBottom: hp(10),
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: wp(4),
    elevation: 3,
    alignSelf: "stretch",
  },

  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: hp(1.2),
    borderBottomWidth: 1,
    borderBottomColor: "#F2F2F2",
  },

  iconBox: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(5),
    backgroundColor: "#F2F2F2",
    justifyContent: "center",
    alignItems: "center",
    marginRight: wp(3),
  },
iconBox: {
  width: wp(10),
  height: wp(10),
  borderRadius: wp(5),
  backgroundColor: "#F6EAF2",   // light tint of #823169
  borderWidth: 1,
  borderColor: "#E8CFE0",       // light border
  justifyContent: "center",
  alignItems: "center",
  marginRight: wp(3),
},
  label: {
    fontSize: wp(3),
    color: "#8A8A8A",
    marginBottom: wp(1),
    fontFamily: "Poppins_400Regular",
  },

  value: {
    fontSize: wp(3.5),
    color: "#222222",
    fontFamily: "Poppins_600SemiBold",
  },

  emptyText: {
    fontSize: wp(3.4),
    color: "#8A8A8A",
    paddingVertical: hp(1),
    fontFamily: "Poppins_400Regular",
  },

  // LOADING SKELETON
  skeletonHeader: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#70245E",
    paddingHorizontal: wp(5),
    paddingTop: hp(5),
    paddingBottom: hp(2),
    borderBottomLeftRadius: wp(5),
    borderBottomRightRadius: wp(5),
    gap: wp(4),
  },

  skeletonAvatar: {
    width: wp(21),
    height: wp(21),
    borderRadius: wp(11),
    backgroundColor: "#A66A95",
  },

  skeletonLine: {
    width: "85%",
    height: hp(1.5),
    backgroundColor: "#A66A95",
    borderRadius: 6,
    marginBottom: hp(1),
  },

  skeletonCard: {
    marginHorizontal: wp(3.5),
    marginTop: hp(2),
    backgroundColor: "#FFFFFF",
    borderRadius: wp(4),
    paddingHorizontal: wp(4),
    paddingVertical: hp(2),
    borderWidth: 1,
    borderColor: "#EEEEEE",
  },

  skeletonMenuItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: hp(2),
  },

  skeletonIcon: {
    width: wp(7),
    height: wp(7),
    borderRadius: wp(1.5),
    backgroundColor: "#EEEEEE",
    marginRight: wp(3),
  },
docImage: {
  width: "100%",
  height: hp(18),
  borderRadius: wp(2),
  marginTop: hp(0.5),
  backgroundColor: "#F2F2F2",
},

previewOverlay: {
  flex: 1,
  backgroundColor: "rgba(0,0,0,0.9)",
  justifyContent: "center",
  alignItems: "center",
},

previewImage: {
  width: "100%",
  height: "80%",
},
  skeletonMenuLine: {
    width: "55%",
    height: hp(1.5),
    borderRadius: 5,
    backgroundColor: "#EEEEEE",
  },
});
