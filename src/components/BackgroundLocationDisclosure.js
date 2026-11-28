import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const BackgroundLocationDisclosure = ({ visible, onAllow, onDeny }) => {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Background Location Access</Text>
          <Text style={styles.body}>
           Ain Employee collects your location even when the app is closed
            or not in use. This is required to automatically punch you out
            when you leave your registered work zone, so your attendance is
            recorded accurately without needing to open the app.
          </Text>
          <Text style={styles.body}>
            We only use this location to detect when you enter or leave your
            work site — it is not used for any other purpose.
          </Text>
          <Text style={styles.body}>
            On the next screen, please select{" "}
            <Text style={styles.bold}>"Allow all the time"</Text> for
            Location so this can work in the background.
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
  bold: { fontWeight: "700", color: "#000" },
  actions: { flexDirection: "row", justifyContent: "flex-end", marginTop: 8 },
  denyBtn: { paddingVertical: 10, paddingHorizontal: 16 },
  denyText: { color: "#666", fontWeight: "600" },
  allowBtn: { paddingVertical: 10, paddingHorizontal: 16, backgroundColor: "#8B0000", borderRadius: 8, marginLeft: 8 },
  allowText: { color: "#fff", fontWeight: "600" },
});

export default BackgroundLocationDisclosure;