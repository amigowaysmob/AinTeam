import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";

/**
 * Shown BEFORE the system's foreground location permission dialog.
 * This is the in-app "prominent disclosure" Google's User Data policy
 * requires — it must appear first, and the actual
 * requestForegroundPermissionsAsync() call must only fire after the
 * user taps "Continue" here (see MobilePunchManagement.js).
 */
const ForegroundLocationDisclosure = ({ visible, onAllow, onDeny }) => {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Location Access</Text>
          <Text style={styles.body}>
            AINTeam Employee uses your location while you use the app to verify
            you are at your registered work zone when you punch in or out.
          </Text>
          <Text style={styles.body}>
            We only use this location to confirm your attendance — it is not
            used for any other purpose.
          </Text>
          <View style={styles.actions}>
            <TouchableOpacity onPress={onDeny} style={styles.denyBtn}>
              <Text style={styles.denyText}></Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onAllow} style={styles.allowBtn}>
              <Text style={styles.allowText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", padding: 24 },
  card: { backgroundColor: "#fff", borderRadius: 12, padding: 20 },
  title: { fontSize: 18, fontWeight: "700", marginBottom: 12 },
  body: { fontSize: 14, color: "#333", marginBottom: 12, lineHeight: 20 },
  actions: { flexDirection: "row", justifyContent: "flex-end", marginTop: 8 },
  denyBtn: { paddingVertical: 10, paddingHorizontal: 16 },
  denyText: { color: "#666", fontWeight: "600" },
  allowBtn: { paddingVertical: 10, paddingHorizontal: 16, backgroundColor: "#8B0000", borderRadius: 8, marginLeft: 8 },
  allowText: { color: "#fff", fontWeight: "600" },
});

export default ForegroundLocationDisclosure;