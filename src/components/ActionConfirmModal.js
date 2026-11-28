import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { COLORS } from "../../app/resources/colors";

import { hp, wp } from "../../app/resources/dimensions";

const ActionConfirmModal = ({
  visible,
  title,
  message,
  loading,
  onCancel,
  onConfirm,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>{title}</Text>

          <Text style={styles.message}>{message}</Text>

          <View style={styles.buttons}>
            <Pressable
              disabled={loading}
              onPress={onCancel}
              style={[styles.button, styles.cancelButton]}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>

            <Pressable
              disabled={loading}
              onPress={onConfirm}
              style={[
                styles.button,

                styles.confirmButton,

                loading && {
                  opacity: 0.5,
                },
              ]}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.confirmText}>Confirm</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ActionConfirmModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,

    backgroundColor: "rgba(0,0,0,0.45)",

    justifyContent: "center",

    alignItems: "center",
  },

  modal: {
    width: wp(85),

    backgroundColor: "#fff",

    borderRadius: 16,

    padding: wp(5),
  },

  title: {
    fontSize: wp(5),

    fontWeight: "700",

    color: "#222",

    textAlign: "center",
  },

  message: {
    marginTop: hp(1),
    fontSize: wp(3.5),

    color: "#555",

    textAlign: "center",
  },

  buttons: {
    flexDirection: "row",

    justifyContent: "space-between",

    marginTop: hp(3),
  },

  button: {
    flex: 1,

    height: hp(5.5),

    borderRadius: 12,

    justifyContent: "center",

    alignItems: "center",

    marginHorizontal: 5,
  },

  cancelButton: {
    backgroundColor: "#eee",
  },

  confirmButton: {
    backgroundColor: COLORS.primary,
  },

  cancelText: {
    color: "#555",

    fontSize: wp(3.5),

    fontWeight: "600",
  },

  confirmText: {
    color: "#fff",

    fontSize: wp(3.5),

    fontWeight: "600",
  },
});
