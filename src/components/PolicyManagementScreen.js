import { t } from "i18next";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/Ionicons";
import { useSelector } from "react-redux";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import { useToast } from "../../constants/ToastContext"; // adjust path to wherever ToastProvider actually lives
import { fetchData } from "./api/Api";
import CommonHeader from "./CommonHeader";
import ConfirmAcknowledgeModal from "./ConfirmAcknowledgeModal";

export default function PolicyManagementScreen({ navigation }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(null); // null = category list view

  const [confirmVisible, setConfirmVisible] = useState(false);
  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [btnLoading, setBtnLoading] = useState(false);

  // policy content reader (replaces the old PDF viewer modal)
  const [contentVisible, setContentVisible] = useState(false);
  const [activePolicy, setActivePolicy] = useState(null);

  const { showToast } = useToast();

  const profileDetails = useSelector(
    (state) => state?.auth?.profileDetails?.data,
  );

  useEffect(() => {
    loadPolicies();
  }, []);

  const loadPolicies = async (category = "") => {
    setLoading(true);
    try {
      const response = await fetchData("mob-get-policies-by-category", "POST", {
        employeeId: profileDetails?.id,
        category,
      });
      if (response?.success && response?.data) {
        setCategories(response.data);
      } else {
        setCategories([]);
      }
    } catch (err) {
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  const openPolicyContent = (policy) => {
    setActivePolicy(policy);
    setContentVisible(true);
  };

  const openAcknowledgeConfirm = (policy) => {
    setSelectedPolicy(policy);
    setConfirmVisible(true);
  };

  const confirmAcknowledge = async () => {
    if (!selectedPolicy) return;
    try {
      setBtnLoading(true);
      const response = await fetchData("mob-acknowledge-policy", "POST", {
        employeeId: profileDetails?.id,
        policyId: selectedPolicy._id,
      });

      if (response?.success) {
        showToast("Policy acknowledged successfully.", "success");

        // patch status locally, no refetch (harmless even though we're
        // about to navigate away — keeps state correct if nav is slow
        // or the user is still mounted briefly)
        setCategories((prev) =>
          prev.map((cat) => ({
            ...cat,
            policies: cat.policies.map((p) =>
              p._id === selectedPolicy._id
                ? { ...p, myStatus: "acknowledged" }
                : p,
            ),
          })),
        );
        setSelectedCategory((prev) =>
          prev
            ? {
                ...prev,
                policies: prev.policies.map((p) =>
                  p._id === selectedPolicy._id
                    ? { ...p, myStatus: "acknowledged" }
                    : p,
                ),
              }
            : prev,
        );

        setConfirmVisible(false);
        setContentVisible(false);
        setSelectedPolicy(null);
        setActivePolicy(null);

        // Go back to the home screen instead of staying on the reader.
        // Replace "Home" with your actual home/dashboard route name.
        navigation.navigate("Home");
      } else {
        showToast(
          response?.message || "Unable to acknowledge policy.",
          "error",
        );
      }
    } catch (e) {
      showToast("Something went wrong.", "error");
    } finally {
      setBtnLoading(false);
    }
  };

  const renderCategoryItem = ({ item }) => (
    <TouchableOpacity
      style={styles.categoryItem}
      activeOpacity={0.7}
      onPress={() => setSelectedCategory(item)}
      disabled={item.count === 0}>
      <View style={{ flex: 1 }}>
        <Text style={styles.categoryLabel}>{item.label}</Text>
        <Text style={styles.categoryCount}>
          {item.count} {item.count === 1 ? t("policy") : t("policies")}
        </Text>
      </View>
      {item.count > 0 && (
        <Icon name="chevron-forward" size={wp(5)} color={COLORS?.gray} />
      )}
    </TouchableOpacity>
  );

  const renderPolicyItem = ({ item }) => (
    <TouchableOpacity
      style={styles.policyItem}
      activeOpacity={0.7}
      onPress={() => openPolicyContent(item)}>
      <View style={{ flex: 1 }}>
        <Text style={styles.policyTitle}>{item.title}</Text>
        <Text style={styles.policyMeta}>
          v{item.version} ·{" "}
          {item.effectiveDate
            ? new Date(item.effectiveDate).toLocaleDateString()
            : ""}
        </Text>

        {item.requireAcknowledgement && (
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor:
                  item.myStatus === "acknowledged"
                    ? COLORS?.primary + "20"
                    : "#FFF3CD",
              },
            ]}>
            <Text
              style={[
                styles.statusText,
                {
                  color:
                    item.myStatus === "acknowledged"
                      ? COLORS?.primary
                      : "#8A6D00",
                },
              ]}>
              {item.myStatus === "acknowledged"
                ? t("acknowledged")
                : t("pending")}
            </Text>
          </View>
        )}

        {item.requireAcknowledgement && item.myStatus === "pending" && (
          <TouchableOpacity
            style={styles.acknowledgeBtn}
            onPress={() => openAcknowledgeConfirm(item)}>
            <Text style={styles.acknowledgeBtnText}>{t("acknowledge")}</Text>
          </TouchableOpacity>
        )}
      </View>
      <Icon name="document-text-outline" size={wp(6)} color={COLORS?.primary} />
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS?.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CommonHeader
        title={
          selectedCategory ? selectedCategory.label : t("policy_management")
        }
        showBackButton
        onBackPress={() =>
          selectedCategory ? setSelectedCategory(null) : navigation.goBack()
        }
      />

      {!selectedCategory ? (
        <FlatList
          data={categories}
          keyExtractor={(item) => item.category}
          renderItem={renderCategoryItem}
          contentContainerStyle={{ padding: wp(3) }}
        />
      ) : (
        <FlatList
          data={selectedCategory.policies}
          keyExtractor={(item) => item._id}
          renderItem={renderPolicyItem}
          contentContainerStyle={{ padding: wp(3) }}
          ListEmptyComponent={
            <Text style={styles.emptyText}>{t("no_policies_found")}</Text>
          }
        />
      )}

      <ConfirmAcknowledgeModal
        visible={confirmVisible}
        loading={btnLoading}
        onCancel={() => setConfirmVisible(false)}
        onConfirm={confirmAcknowledge}
      />

      {/* Policy content reader — plain-text description, no file/PDF involved */}
      <Modal
        visible={contentVisible}
        animationType="slide"
        onRequestClose={() => setContentVisible(false)}>
        <SafeAreaView style={styles.viewerContainer} edges={["top", "bottom"]}>
          <View style={styles.viewerHeader}>
            <Text style={styles.viewerTitle} numberOfLines={1}>
              {activePolicy?.title}
            </Text>
            <TouchableOpacity onPress={() => setContentVisible(false)}>
              <Icon name="close" size={wp(6)} color="#222" />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.contentBody}>
            <Text style={styles.contentMeta}>
              v{activePolicy?.version} ·{" "}
              {activePolicy?.effectiveDate
                ? new Date(activePolicy.effectiveDate).toLocaleDateString()
                : ""}
            </Text>
            <Text style={styles.contentText}>{activePolicy?.description}</Text>
          </ScrollView>

          {activePolicy?.requireAcknowledgement &&
            activePolicy?.myStatus === "pending" && (
              <TouchableOpacity
                style={styles.acknowledgeBtnFull}
                onPress={() => openAcknowledgeConfirm(activePolicy)}>
                <Text style={styles.acknowledgeBtnText}>{t("acknowledge")}</Text>
              </TouchableOpacity>
            )}
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  categoryItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: wp(4),
    backgroundColor: "#F8F8F8",
    borderRadius: wp(2),
    marginBottom: hp(1.2),
  },
  categoryLabel: {
    fontSize: wp(3.8),
    fontFamily: "Poppins_500Medium",
    color: "#333",
  },
  categoryCount: {
    fontSize: wp(3.2),
    fontFamily: "Poppins_400Regular",
    color: "#888",
    marginTop: hp(0.3),
  },
  policyItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: wp(4),
    backgroundColor: "#F8F8F8",
    borderRadius: wp(2),
    marginBottom: hp(1.2),
  },
  policyTitle: {
    fontSize: wp(3.8),
    fontFamily: "Poppins_500Medium",
    color: "#333",
  },
  policyMeta: {
    fontSize: wp(3),
    fontFamily: "Poppins_400Regular",
    color: "#888",
    marginTop: hp(0.3),
  },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: wp(2),
    paddingVertical: hp(0.3),
    borderRadius: wp(1),
    marginTop: hp(0.6),
  },
  statusText: {
    fontSize: wp(2.8),
    fontFamily: "Poppins_500Medium",
  },
  acknowledgeBtn: {
    alignSelf: "flex-start",
    marginTop: hp(1),
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.6),
    borderRadius: wp(1.5),
    backgroundColor: COLORS.primary,
  },
  acknowledgeBtnText: {
    color: "#fff",
    fontSize: wp(3),
    fontFamily: "Poppins_600SemiBold",
  },
  emptyText: {
    textAlign: "center",
    marginTop: hp(5),
    color: "#888",
    fontFamily: "Poppins_400Regular",
  },
  viewerContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  viewerHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.8),
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  viewerTitle: {
    fontSize: wp(4),
    fontFamily: "Poppins_500Medium",
    color: "#222",
    flex: 1,
    marginRight: wp(3),
  },
  contentBody: {
    padding: wp(4),
    paddingBottom: hp(10),
  },
  contentMeta: {
    fontSize: wp(3),
    fontFamily: "Poppins_400Regular",
    color: "#888",
    marginBottom: hp(1.5),
  },
  contentText: {
    fontSize: wp(3.6),
    fontFamily: "Poppins_400Regular",
    color: "#333",
    lineHeight: wp(5.5),
  },
  acknowledgeBtnFull: {
    margin: wp(4),
    paddingVertical: hp(1.4),
    borderRadius: wp(1.5),
    backgroundColor: COLORS.primary,
    alignItems: "center",
  },
});