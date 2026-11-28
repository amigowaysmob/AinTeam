import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useSelector } from "react-redux";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import { fetchData } from "./api/Api";
import CommonHeader from "./CommonHeader";
import EmployeeProfileTabs from "./EmployeeProfileTabs";

const tabs = [
  {label: "Personal", key: "personal_details", icon: "person-outline"},
  {label: "Department", key: "department_details", icon: "business-outline"},
  {
    label: "Employment",
    key: "employement_details",
    icon: "briefcase-outline",
  },
  {label: "Account", key: "account_details", icon: "card-outline"},
  {label: "Assets", key: "assets_details", icon: "hardware-chip-outline"},
  {
    label: "Documents",
    key: "documents_details",
    icon: "document-text-outline",
  },
  {label: "Exit", key: "exit_details", icon: "log-out-outline"},
  {label: "Payroll", key: "payroll", icon: "calculator-outline"},
];
const Item = ({label, value, icon}) => (
  <View style={styles.item}>
    <View style={styles.iconBox}>
      <Ionicons name={icon} size={wp(5)} color={COLORS.primary} />
    </View>
    <View style={{flex: 1}}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value || "-"}</Text>
    </View>
  </View>
);
export default function EmployeeProfile({route}) {
  const navigation = useNavigation();
  const {t} = useTranslation();
  const [tab, setTab] = useState("Personal");
  const {eId} = route?.params || {};
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const profileDetails = useSelector(
    (state) => state?.auth?.profileDetails?.data,
  );
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchEmpDetails(false); // Don't show skeleton
    setRefreshing(false);
  };
  useEffect(() => {
    fetchEmpDetails();
  }, [eId]);
  const fetchEmpDetails = async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      }
      const response = await fetchData("app-employee-details", "POST", {
        employee_id: eId,
      });
      if (response?.success) {
        setEmployee(response?.data?.user_data);
      }
    } catch (e) {
      console.log(e);
    } finally {
      if (showLoader) {
        setLoading(false);
      }
    }
  };
  const personal = employee?.personal_details || {};
  const dept = employee?.department_details || {};
  const job = employee?.employement_details || {};
  const account = employee?.account_details || {};
  const assets = employee?.assets_details || {};
  const documents = employee?.documents_details || {};
  const exitInfo = employee?.exit_details || {};
  const addr = personal?.current_address || {};
  const permAddr = personal?.permanent_address || {};
  const renderPersonal = () => (
    <View style={styles.card}>
      <Item
        label="Employee ID"
        value={personal?.employee_id}
        icon="card-outline"
      />
      <Item
        label="Employee Name"
        value={personal?.employee_name}
        icon="person-outline"
      />
      <Item
        label="Father / Husband"
        value={personal?.father_or_husband_name}
        icon="people-outline"
      />
      <Item
        label="Gender"
        value={personal?.gender}
        icon="male-female-outline"
      />
      <Item
        label="Date of Birth"
        value={personal?.date_of_birth}
        icon="calendar-outline"
      />
      <Item
        label="Age"
        value={personal?.age ? String(personal.age) : ""}
        icon="hourglass-outline"
      />
      <Item
        label="Marital Status"
        value={personal?.marital_status}
        icon="heart-outline"
      />
      <Item
        label="Caste"
        value={personal?.caste}
        icon="people-circle-outline"
      />
      <Item label="Religion" value={personal?.religion} icon="flower-outline" />
      <Item label="Email" value={personal?.email} icon="mail-outline" />
      <Item
        label="Mobile"
        value={personal?.mobile_number ? String(personal.mobile_number) : ""}
        icon="call-outline"
      />
      <Item
        label="Alternate Mobile"
        value={personal?.alternate_mobile_number}
        icon="call-outline"
      />
      <Item
        label="Aadhaar Number"
        value={personal?.aadhaar_number}
        icon="finger-print-outline"
      />
      <Item
        label="PAN Number"
        value={personal?.pan_number}
        icon="document-text-outline"
      />
      <Item
        label="Qualification"
        value={personal?.qualification}
        icon="school-outline"
      />
      <Item
        label="Current Address"
        value={[
          addr.addressOne,
          addr.addressTwo,
          addr.taluk,
          addr.district,
          addr.pincode,
        ]
          .filter(Boolean)
          .join(", ")}
        icon="location-outline"
      />
      <Item
        label="Current District"
        value={personal?.current_district}
        icon="location-outline"
      />
      <Item
        label="Current Landmark"
        value={personal?.current_landmark}
        icon="location-outline"
      />
      <Item
        label="Permanent Address"
        value={[
          permAddr.addressOne,
          permAddr.addressTwo,
          permAddr.taluk,
          permAddr.district,
          permAddr.pincode,
        ]
          .filter(Boolean)
          .join(", ")}
        icon="home-outline"
      />
      <Item
        label="Permanent District"
        value={personal?.permanent_district}
        icon="location-outline"
      />
      <Item
        label="Permanent Landmark"
        value={personal?.permanent_landmark}
        icon="location-outline"
      />
    </View>
  );

  const renderDepartment = () => (
    <View style={styles.card}>
      <Item
        label="Department"
        value={dept?.department_name}
        icon="business-outline"
      />
      <Item
        label="Designation"
        value={dept?.designation_name}
        icon="briefcase-outline"
      />
      <Item
        label="Sub Department"
        value={dept?.sub_department_name}
        icon="git-branch-outline"
      />
      <Item label="Branch" value={dept?.branch_name} icon="business-outline" />
      <Item
        label="Reporting Manager"
        value={dept?.reporting_manager}
        icon="people-outline"
      />
      <Item label="Team" value={dept?.teams} icon="people-circle-outline" />
    </View>
  );

  const renderEmployment = () => (
    <View style={styles.card}>
      <Item
        label="Date of Joining"
        value={job?.date_of_joining}
        icon="calendar-outline"
      />
      <Item
        label="Employee Status"
        value={job?.employee_status}
        icon="checkmark-circle-outline"
      />
      <Item
        label="Status of Employee"
        value={job?.status_of_employee}
        icon="pulse-outline"
      />
      <Item
        label="Shift"
        value={
          job?.shift_start_time || job?.shift_end_time
            ? `${job?.shift_start_time || ""} - ${job?.shift_end_time || ""}`
            : ""
        }
        icon="time-outline"
      />
      <Item
        label="Previous Employer"
        value={job?.previous_employer}
        icon="business-outline"
      />
      <Item
        label="Experience Details"
        value={job?.experience_details}
        icon="document-text-outline"
      />
      <Item
        label="Background Verification"
        value={job?.background_verification}
        icon="checkmark-done-outline"
      />
      <Item
        label="Appointment Letter"
        value={job?.appointment_letter}
        icon="document-outline"
      />
      <Item
        label="Certificate Acknowledgement Letter"
        value={job?.certificate_acknowledgement_letter}
        icon="document-outline"
      />
      <Item
        label="Password Access"
        value={job?.password_access}
        icon="key-outline"
      />
      <Item
        label="Assets Form"
        value={job?.assets_form}
        icon="clipboard-outline"
      />
      <Item
        label="Appraisal Mark"
        value={job?.appraisal_mark}
        icon="star-outline"
      />
      <Item
        label="Last Appraisal Date"
        value={job?.last_appraisal_date}
        icon="calendar-outline"
      />

      {(job?.experience || []).length > 0 ? (
        job.experience.map((exp, idx) => (
          <View key={idx} style={styles.historyEntry}>
            <Text style={styles.historyCompany}>{exp?.company || "-"}</Text>
            <Text style={styles.historyRole}>{exp?.role || "-"}</Text>
            <Text style={styles.historyDates}>
              {exp?.from || "-"} - {exp?.to || "Present"}
            </Text>
          </View>
        ))
      ) : (
        <Text style={styles.emptyText}>
          No previous work experience recorded.
        </Text>
      )}
    </View>
  );

  const renderAccount = () => (
    <View style={styles.card}>
      <Item
        label="Basic Salary"
        value={account?.basic_salary}
        icon="cash-outline"
      />
      <Item label="HRA" value={account?.hra} icon="cash-outline" />
      <Item
        label="Salary Type"
        value={account?.salary_type}
        icon="pricetag-outline"
      />
      <Item
        label="Gross Salary"
        value={account?.gross_salary}
        icon="cash-outline"
      />
      <Item
        label="PF Applicable"
        value={account?.is_pf_applicable === "true" ? "Yes" : "No"}
        icon="shield-checkmark-outline"
      />
      <Item
        label="ESI Applicable"
        value={account?.is_esi_applicable === "true" ? "Yes" : "No"}
        icon="shield-checkmark-outline"
      />
      <Item
        label="Net Salary"
        value={account?.net_salary}
        icon="cash-outline"
      />
      <Item
        label="Salary Mode"
        value={account?.salary_mode}
        icon="swap-horizontal-outline"
      />
      <Item
        label="Last Increment Date"
        value={account?.salary_last_increment_date}
        icon="trending-up-outline"
      />
      <Item
        label="Bank Name"
        value={account?.bank_name}
        icon="business-outline"
      />
      <Item
        label="Account Number"
        value={account?.account_number}
        icon="card-outline"
      />
      <Item label="IFSC Code" value={account?.ifsc_code} icon="code-outline" />
      <Item
        label="UAN Number"
        value={account?.uan_number}
        icon="document-outline"
      />
      <Item
        label="ESIC Number"
        value={account?.esic_number}
        icon="document-text-outline"
      />
    </View>
  );

  const renderAssets = () => (
    <View style={styles.card}>
      <Item
        label="Mobile Brand"
        value={assets?.mobile_brand_name}
        icon="phone-portrait-outline"
      />
      <Item
        label="Mobile IMEI"
        value={assets?.mobile_ime_number}
        icon="hardware-chip-outline"
      />
      <Item label="SIM Number" value={assets?.sim_number} icon="call-outline" />
      <Item
        label="Collection Machine Brand"
        value={assets?.collection_machine_brand_name}
        icon="calculator-outline"
      />
      <Item
        label="Collection Machine Number"
        value={assets?.collection_machine_number}
        icon="barcode-outline"
      />
      <Item
        label="Pendrive Details"
        value={assets?.pendrive_details}
        icon="save-outline"
      />
      <Item
        label="Laptop Details"
        value={assets?.laptop_details}
        icon="laptop-outline"
      />
      <Item
        label="Laptop Accessories"
        value={
          Array.isArray(assets?.laptop_accessories) &&
          assets.laptop_accessories.length
            ? assets.laptop_accessories.join(", ")
            : ""
        }
        icon="hardware-chip-outline"
      />
      <Item label="Room Key" value={assets?.room_key} icon="key-outline" />
      <Item
        label="Login Details"
        value={
          Array.isArray(assets?.login_details) && assets.login_details.length
            ? assets.login_details.join(", ")
            : ""
        }
        icon="log-in-outline"
      />
    </View>
  );

  const renderDocuments = () => (
    <View style={styles.card}>
      <Item
        label="Address Proof"
        value={documents?.address_proof}
        icon="document-outline"
      />
      <Item
        label="Education Documents"
        value={
          Array.isArray(documents?.education_documents) &&
          documents.education_documents.length
            ? documents.education_documents.join(", ")
            : ""
        }
        icon="document-attach-outline"
      />
      <Item
        label="Education Documents Location"
        value={documents?.education_documents_location}
        icon="folder-outline"
      />
      <Item
        label="Education"
        value={
          Array.isArray(documents?.education) && documents.education.length
            ? documents.education.join(", ")
            : ""
        }
        icon="school-outline"
      />
      <Item
        label="Education Certificates Issued Details"
        value={documents?.education_certificates_issued_details}
        icon="ribbon-outline"
      />
    </View>
  );

  const renderExit = () => (
    <View style={styles.card}>
      <Item
        label="Resigning Letter"
        value={exitInfo?.resigning_letter}
        icon="document-outline"
      />
      <Item
        label="Exit Interview Conducted By"
        value={exitInfo?.exit_interview_conducted_by}
        icon="person-outline"
      />
      <Item
        label="Exit Interview Documents"
        value={exitInfo?.exit_interview_conducted_documents}
        icon="document-attach-outline"
      />
      <Item
        label="Notice Period Status"
        value={exitInfo?.notice_period_status}
        icon="hourglass-outline"
      />
      <Item
        label="Resignation Date"
        value={exitInfo?.resignation_date}
        icon="calendar-outline"
      />
      <Item
        label="Last Working Day"
        value={exitInfo?.last_working_day}
        icon="calendar-outline"
      />
      <Item
        label="NOC Form Completed"
        value={exitInfo?.noc_form_completed}
        icon="checkmark-done-outline"
      />
      <Item
        label="NOC Form Document"
        value={exitInfo?.noc_form_completed_document}
        icon="document-outline"
      />
      <Item
        label="Full & Final Settlement Status"
        value={exitInfo?.full_and_final_settlement_status}
        icon="cash-outline"
      />
    </View>
  );
  const renderContent = () => {
    switch (tab) {
      case "Personal":
        return renderPersonal();
      case "Department":
        return renderDepartment();
      case "Employment":
        return renderEmployment();
      case "Account":
        return renderAccount();
      case "Assets":
        return renderAssets();
      case "Documents":
        return renderDocuments();
      case "Exit":
        return renderExit();
      default:
        return null;
    }
  };
  return (
    <View style={styles.container}>
      <CommonHeader
        title={t("Employee Profile")}
        showBackButton
        onBackPress={() => navigation.goBack()}
      />
      {loading ? (
        <View style={styles.skeletonContainer}>
          <View style={styles.skeletonProfile}>
            <View style={styles.skeletonAvatar} />
            <View style={styles.skeletonInfo}>
              <View
                style={[styles.skeletonLine, {width: "70%", height: hp(2.2)}]}
              />
              <View
                style={[
                  styles.skeletonLine,
                  {width: "50%", height: hp(1.6), marginTop: hp(1)},
                ]}
              />
              <View
                style={[
                  styles.skeletonLine,
                  {width: "35%", height: hp(1.4), marginTop: hp(0.8)},
                ]}
              />
            </View>
          </View>
          <View style={styles.skeletonTabs}>
            {[1, 2, 3, 4].map((item) => (
              <View key={item} style={styles.skeletonTab} />
            ))}
          </View>
          <View style={styles.skeletonCard}>
            {[1, 2, 3, 4, 5, 6, 7].map((item) => (
              <View key={item} style={styles.skeletonItem}>
                <View style={styles.skeletonIcon} />
                <View style={{flex: 1}}>
                  <View
                    style={[
                      styles.skeletonLine,
                      {width: "35%", height: hp(1.2)},
                    ]}
                  />
                  <View
                    style={[
                      styles.skeletonLine,
                      {
                        width: "75%",
                        height: hp(1.8),
                        marginTop: hp(0.8),
                      },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        </View>
      ) : (
        <>
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              {employee?.photo ? (
                <Image
                  source={{uri: employee.photo}}
                  style={styles.avatarImage}
                />
              ) : (
                <Ionicons name="person" size={wp(8)} color="#fff" />
              )}
            </View>
            <View>
              <Text style={styles.name}>{personal?.employee_name || "-"}</Text>
              <Text style={styles.designation}>
                {dept?.designation_name || "-"}
              </Text>
              <Text style={styles.empId}>
                Employee ID : {employee?.employee_id || "-"}
              </Text>
            </View>
            <View style={styles.actionContainer}>
              <Pressable
                onPress={() => {
                  navigation?.navigate("TaskAnalytics");
                }}
                style={({pressed}) => [
                  styles.analyticsButton,
                  pressed && {opacity: 0.8},
                ]}>
                <Ionicons
                  name="analytics-outline"
                  size={wp(4)}
                  color={COLORS.primary}
                  style={{marginRight: wp(1.5)}}
                />
                <Text style={styles.analyticsText}>Task Analytics</Text>
              </Pressable>
            </View>
          </View>
          <EmployeeProfileTabs
            employee={employee}
            tabs={tabs}
            selectedTab={tab}
            onTabChange={setTab}
          />
          <ScrollView
            style={styles.contentScroll}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.content,
              {
                paddingBottom: hp(10),
              },
            ]}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[COLORS.primary]} // Android
                tintColor={COLORS.primary} // iOS
              />
            }>
            {renderContent()}
          </ScrollView>
        </>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: "#fff", justifyContent: "flex-start"},
  centered: {flex: 1, justifyContent: "center", alignItems: "center"},
  profileCard: {
    flexDirection: "row",
    backgroundColor: COLORS.primary,
    marginHorizontal: wp(4),
    marginTop: hp(1),
    borderRadius: wp(2),
    paddingVertical: hp(1),
    alignItems: "center",
    elevation: 5,
    paddingLeft: wp(2),
  },
  skeletonContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  skeletonProfile: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: wp(4),
    marginTop: hp(1),
    padding: wp(4),
    borderRadius: wp(2),
    backgroundColor: "#F4F4F4",
  },
  skeletonAvatar: {
    width: wp(12),
    height: wp(12),
    borderRadius: wp(6),
    backgroundColor: "#E2E2E2",
  },
  skeletonInfo: {
    flex: 1,
    marginLeft: wp(4),
  },
  skeletonLine: {
    backgroundColor: "#E2E2E2",
    borderRadius: 6,
  },

  skeletonTabs: {
    flexDirection: "row",
    paddingHorizontal: wp(4),
    paddingVertical: hp(2),
  },
  skeletonTab: {
    width: wp(22),
    height: hp(4.6),
    borderRadius: wp(2),
    backgroundColor: "#E2E2E2",
    marginRight: wp(3),
  },
  skeletonCard: {
    marginHorizontal: wp(4),
    borderRadius: wp(3),
    backgroundColor: "#F8F8F8",
    padding: wp(4),
  },
  skeletonItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: hp(2),
  },
  skeletonIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#E2E2E2",
    marginRight: wp(3),
  },
  actionContainer: {
    marginLeft: "auto",
    marginRight: wp(3),
  },

  analyticsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    paddingHorizontal: wp(3),
    height: hp(3.5),
    borderRadius: wp(1),
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },

  analyticsText: {
    color: COLORS.primary,
    fontSize: wp(2.5),
    fontFamily: "Poppins_600SemiBold",
  },
  avatar: {
    width: wp(12),
    height: wp(12),
    borderRadius: wp(6),
    backgroundColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: wp(4),
    overflow: "hidden",
  },
  avatarImage: {width: "100%", height: "100%"},
  name: {
    color: "#fff",
    fontSize: wp(5),
    fontFamily: "Poppins_600SemiBold",
    textTransform: "capitalize",
  },
  tabIcon: {marginRight: wp(1.5)},
  designation: {
    color: "#F2F2F2",
    marginTop: 4,
    fontSize: wp(3),
    fontFamily: "Poppins_400Regular",
    textTransform: "capitalize",
  },
  empId: {
    color: "#fff",
    marginTop: hp(0.6),
    opacity: 0.9,
    fontFamily: "Poppins_400Regular",
    fontSize: wp(2.5),
    textTransform: "capitalize",
  },
  contentScroll: {},
  content: {
    paddingHorizontal: wp(4),
    paddingTop: wp(2),
    justifyContent: "flex-start",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: wp(4),
    elevation: 4,
    alignSelf: "stretch",
    justifyContent: "flex-start",
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: hp(1.2),
    borderBottomWidth: 1,
    borderBottomColor: "#F2F2F2",
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#EEF4FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: wp(3),
  },
  label: {
    fontSize: wp(3.3),
    color: "#8A8A8A",
    marginBottom: wp(1),
    fontFamily: "Poppins_400Regular",
  },
  value: {
    fontSize: wp(4),
    color: "#222",
    fontWeight: "600",
    fontFamily: "Poppins_600SemiBold",
  },
  historyEntry: {
    paddingVertical: hp(1.2),
    borderBottomWidth: 1,
    borderBottomColor: "#F2F2F2",
  },
  historyCompany: {fontSize: wp(3.8), fontWeight: "700", color: "#222"},
  historyRole: {fontSize: wp(3.4), color: "#555", marginTop: 2},
  historyDates: {fontSize: wp(3.1), color: "#8A8A8A", marginTop: 2},
  emptyText: {fontSize: wp(3.4), color: "#8A8A8A", paddingVertical: hp(1)},
});
