import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "../../app/resources/colors";

const PolicyReminderModal = ({
  visible,
  pendingCount,
  forceAcknowledge = false,   // 👈 NEW
  onClose,
  onViewPolicy,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {
        // Android hardware back button — swallow it when forced
        if (!forceAcknowledge) onClose?.();
      }}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>
            {forceAcknowledge ? "Action Required" : "Policy Reminder"}
          </Text>

          <Text style={styles.message}>
            You have {pendingCount} pending policy
            {pendingCount > 1 ? " acknowledgements" : " acknowledgement"}.
            {forceAcknowledge
              ? " You must review and acknowledge before you can continue."
              : ""}
          </Text>

          <View style={styles.buttonRow}>
            {!forceAcknowledge && (   // 👈 "Later" only shows when NOT forced
              <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                <Text style={styles.cancelText}>Later</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity style={styles.viewBtn} onPress={onViewPolicy}>
              <Text style={styles.viewText}>View Policy</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default PolicyReminderModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  container: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#222",
    marginBottom: 10,
  },
  message: {
    fontSize: 15,
    color: "#555",
    lineHeight: 22,
    marginBottom: 25,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  cancelBtn: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginRight: 10,
  },
  cancelText: {
    color: "#777",
    fontWeight: "600",
  },
  viewBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  viewText: {
    color: "#fff",
    fontWeight: "600",
  },
});