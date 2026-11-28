import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "../../app/resources/colors";

const ConfirmAcknowledgeModal = ({visible, onCancel, onConfirm, loading}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.iconWrapper}>
            <Text style={styles.icon}>🛡️</Text>
          </View>

          <Text style={styles.title}>Acknowledge Policy</Text>

          <Text style={styles.message}>
            Are you sure you want to acknowledge this policy?
            {"\n\n"}
            Once acknowledged, this action cannot be undone.
          </Text>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onCancel}
              disabled={loading}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.confirmButton}
              onPress={onConfirm}
              disabled={loading}>
              <Text style={styles.confirmText}>
                {loading ? "Please Wait..." : "Yes, Acknowledge"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ConfirmAcknowledgeModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },

  container: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 24,
  },

  iconWrapper: {
    width: 65,
    height: 65,
    borderRadius: 33,
    backgroundColor: "#EEF4FF",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 15,
  },

  icon: {
    fontSize: 30,
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#222",
    textAlign: "center",
    marginBottom: 10,
  },

  message: {
    fontSize: 15,
    color: "#666",
    lineHeight: 24,
    textAlign: "center",
    marginBottom: 25,
  },

  buttonRow: {
    flexDirection: "row",
  },

  cancelButton: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  confirmButton: {
    flex: 1,
    height: 48,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },

  cancelText: {
    color: "#666",
    fontWeight: "600",
    fontSize: 15,
  },

  confirmText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
  },
});
