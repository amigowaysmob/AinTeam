import { Feather } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity, useWindowDimensions, View
} from "react-native";
import Pdf from "react-native-pdf";
import RenderHtml from "react-native-render-html";
import { useSelector } from "react-redux";
import { COLORS } from "../../app/resources/colors";
import { useToast } from "../../constants/ToastContext";
import { fetchData } from "./api/Api";
import CommonHeader from "./CommonHeader";
import ConfirmAcknowledgeModal from "./ConfirmAcknowledgeModal";

export default function PolicyDetails() {
  const navigation = useNavigation();
  const route = useRoute();

  const { policyId } = route.params || {};

  const profileDetails = useSelector(
    (state) => state?.auth?.profileDetails?.data,
  );

  const { showToast } = useToast();
const { width } = useWindowDimensions();
  const [loading, setLoading] = useState(true);
  const [policy, setPolicy] = useState(null);
  const [btnLoading, setBtnLoading] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [docViewerVisible, setDocViewerVisible] = useState(false);

  useEffect(() => {
    getPolicyDetails();
  }, []);

  const getPolicyDetails = async () => {
    try {
      setLoading(true);

      const response = await fetchData("mob-get-policy-detail", "POST", {
        employeeId: profileDetails.id,
        policyId,
      });

      console.log("Policy Detail:", response);

      if (response?.success) {
        setPolicy(response.data);
      }
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
    }
  };

  const confirmAcknowledge = async () => {
    try {
      setBtnLoading(true);

      const response = await fetchData("mob-acknowledge-policy", "POST", {
        employeeId: profileDetails.id,
        policyId,
      });

      if (response?.success) {
        setConfirmVisible(false);

        showToast("Policy acknowledged successfully.", "success");

        setTimeout(() => {
          navigation.goBack();
        }, 800);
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

  const documentUrl = `https://icspro.in/${policy?.documentUrl}`;

  // Android WebView can't render PDFs natively, so route through Google's
  // doc viewer. iOS WebView renders PDFs fine directly.
  const viewerUrl =
    Platform.OS === "android"
      ? `https://docs.google.com/viewer?url=${encodeURIComponent(
          documentUrl,
        )}&embedded=true`
      : documentUrl;

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CommonHeader
          title={"Policy Details"}
          showBackButton
          onBackPress={() => navigation.goBack()}
        />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{policy?.title}</Text>

        <RenderHtml
  contentWidth={width - 40} // 20px padding on each side
  source={{ html: policy?.description || "" }}
  baseStyle={styles.description}
  tagsStyles={{
    strong: { fontWeight: "700", color: "#222" },
    p: { marginTop: 0 },
  }}
/>
        {/* <TouchableOpacity
          style={styles.documentCard}
          onPress={() => setDocViewerVisible(true)}>
          <View style={styles.documentLeft}>
            <View style={styles.iconContainer}>
              <Feather name="file-text" size={26} color="#2F80ED" />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.documentTitle} numberOfLines={1}>
                {policy?.documentName || "Policy Document"}
              </Text>

              <Text style={styles.documentSubtitle}>Tap to view document</Text>
            </View>
          </View>

          <Feather name="eye" size={22} color="#666" />
        </TouchableOpacity> */}
      </ScrollView>

      <TouchableOpacity
        style={styles.button}
        disabled={btnLoading}
        onPress={() => setConfirmVisible(true)}>
        <Text style={styles.buttonText}>
          {btnLoading ? "Please Wait..." : "Acknowledge"}
        </Text>
      </TouchableOpacity>

      <ConfirmAcknowledgeModal
        visible={confirmVisible}
        loading={btnLoading}
        onCancel={() => setConfirmVisible(false)}
        onConfirm={confirmAcknowledge}
      />

      <Modal
  visible={docViewerVisible}
  animationType="slide"
  onRequestClose={() => setDocViewerVisible(false)}>
  <View style={styles.viewerContainer}>
    <View style={styles.viewerHeader}>
      <Text style={styles.viewerTitle} numberOfLines={1}>
        {policy?.documentName || "Policy Document"}
      </Text>

      <TouchableOpacity onPress={() => setDocViewerVisible(false)}>
        <Feather name="x" size={24} color="#222" />
      </TouchableOpacity>
    </View>

    <Pdf
      source={{ uri: documentUrl, cache: true }}
      style={styles.pdf}
      trustAllCerts={false}
      onError={(error) => {
        console.log("PDF load error:", error);
      }}
      renderActivityIndicator={() => (
        <ActivityIndicator size="large" color={COLORS.primary} />
      )}
    />
  </View>
</Modal>     
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  content: {
    padding: 20,
    paddingBottom: 100,
  },

  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#222",
    marginBottom: 20,
  },

  description: {
    fontSize: 16,
    lineHeight: 26,
    color: "#555",
  },

  button: {
    margin: 20,
    height: 50,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  documentCard: {
    marginTop: 20,
    backgroundColor: "#F7F8FA",
    borderRadius: 12,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#E6E6E6",
  },

  documentLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#EAF2FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  documentTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#222",
  },

  documentSubtitle: {
    marginTop: 4,
    fontSize: 13,
    color: "#777",
  },

  viewerContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },

  viewerHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },

  viewerTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#222",
    flex: 1,
    marginRight: 12,
  },
  pdf: {
  flex: 1,
  width: "100%",
},
  
});