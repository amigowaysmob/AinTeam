import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useSelector } from "react-redux";
import { wp } from "../../app/resources/dimensions";
import { useToast } from "../../constants/ToastContext";
import { fetchData } from "./api/Api";

const DeleteMessagesButton = ({
  selectedMessages = [],
  onRefresh,
  canDeleteForEveryone,
}) => {
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const profileDetails = useSelector(
    (state) => state?.auth?.profileDetails?.data,
  );

  const ids = selectedMessages?.map((m) => m.id) || [];

  const handleDelete = async (deleteType) => {
    // Alert.alert("", JSON.stringify({ ids }));
    // return; // Remove this line after testing
    if (!ids.length) {
      Alert.alert("No messages selected");
      return;
    }
    try {
      setLoading(true);
      const response = await fetchData("chat-delete-messages", "POST", {
        userId: profileDetails?.id,
        companyId: profileDetails?.companyId,
        messageIds: ids,
        deleteFor: deleteType, // "me" or "all"
      });
      if (response?.success) {
        onRefresh?.();
        showToast(
          response?.message || "Messages removed successfully",
          "success",
        );
        setVisible(false);
      } else {
        showToast(response?.message || "Delete failed", "error");
      }
    } catch (err) {
      console.log("DELETE ERROR:", err);
      showToast("Something went wrong", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* TRASH BUTTON */}
      <TouchableOpacity
        style={[
          styles.trashButton,
          !selectedMessages?.length && styles.trashDisabled,
        ]}
        onPress={() => setVisible(true)}
        disabled={!selectedMessages?.length}
        activeOpacity={0.7}
      >
        <Ionicons
          name="trash-outline"
          size={wp(6)}
          color={selectedMessages?.length ? "#111" : "#bbb"}
        />
      </TouchableOpacity>

      {/* DELETE OPTIONS MODAL */}
      <Modal transparent visible={visible} animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.card}>
            <View style={styles.iconWrap}>
              <Ionicons name="trash-outline" size={wp(10)} color="#E53935" />
            </View>

            <Text style={styles.title}>Delete Messages</Text>

            <Text style={styles.subtitle}>
              Choose how you want to delete{" "}
              <Text style={{ fontWeight: "700" }}>
                {selectedMessages?.length || 0}
              </Text>{" "}
              message(s).
            </Text>

            {/* Delete For Me */}
            <TouchableOpacity
              style={styles.optionBtn}
              onPress={() => handleDelete("me")}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#111" />
              ) : (
                <>
                  <Ionicons name="person-outline" size={wp(5)} color="#111" />
                  <Text style={styles.optionText}>Delete for Me</Text>
                </>
              )}
            </TouchableOpacity>

            {/* Delete For All */}
            {canDeleteForEveryone && (
              <TouchableOpacity
                style={[
                  styles.optionBtn,
                  // styles.deleteAllBtn
                ]}
                onPress={() => handleDelete("all")}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#111" />
                ) : (
                  <>
                    <Ionicons name="people-outline" size={wp(5)} color="#111" />
                    <Text style={styles.deleteAllText}>Delete for All</Text>
                  </>
                )}
              </TouchableOpacity>
            )}

            {/* Cancel */}
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => {
                (setVisible(false), onRefresh?.());
              }}
              disabled={loading}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default DeleteMessagesButton;

const styles = StyleSheet.create({
  trashButton: {
    marginHorizontal: wp(2),
    padding: wp(2),
    borderRadius: wp(2),
  },

  trashDisabled: {
    opacity: 0.5,
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
  },

  card: {
    width: wp(91),
    backgroundColor: "#fff",
    borderRadius: wp(4),
    paddingVertical: wp(6),
    paddingHorizontal: wp(5),
    alignItems: "center",
    elevation: 12,
  },

  iconWrap: {
    marginBottom: wp(3),
  },

  title: {
    fontSize: wp(4.5),
    fontWeight: "700",
    color: "#111",
    textAlign: "center",
  },

  subtitle: {
    fontSize: wp(3.6),
    color: "#666",
    textAlign: "center",
    marginTop: wp(2),
    marginBottom: wp(5),
    lineHeight: wp(5),
  },

  optionBtn: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: wp(3.5),
    borderRadius: wp(3),
    backgroundColor: "#fff",
    marginBottom: wp(3),
    borderWidth: 1,
    borderColor: "#DDD",
  },

  optionText: {
    marginLeft: wp(2),
    color: "#111",
    fontSize: wp(3.8),
    fontWeight: "600",
  },

  deleteAllBtn: {
    backgroundColor: "#E53935",
  },

  deleteAllText: {
    marginLeft: wp(2),
    color: "#111",
    fontSize: wp(3.8),
    fontWeight: "700",
  },

  cancelBtn: {
    width: "100%",
    paddingVertical: wp(3.5),
    borderRadius: wp(3),
    backgroundColor: "#fff",
    alignItems: "center",
    marginTop: wp(1),
    borderWidth: 1,
    borderColor: "#ff0000",
  },
  cancelText: {
    color: "#ff0000",
    fontWeight: "600",
    fontSize: wp(3.8),
  },
});
