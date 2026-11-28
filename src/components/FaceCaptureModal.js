import * as Brightness from "expo-brightness";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Icon } from "react-native-elements";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const FaceCaptureModal = ({ visible, onCapture, onCancel }) => {
  const cameraRef = useRef(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [capturing, setCapturing] = useState(false);
  const [flashOn, setFlashOn] = useState(false);
  const [facing, setFacing] = useState("front");
  const [screenFlash, setScreenFlash] = useState(false); // white overlay

  useEffect(() => {
    if (visible && !permission?.granted) {
      requestPermission();
    }
    if (!visible) {
      setFlashOn(false);
      setFacing("front");
      setScreenFlash(false);
    }
  }, [visible]);

  const takePicture = async () => {
    if (!cameraRef.current) return;

    let oldBrightness = null;
    const useScreenFlash = flashOn && facing === "front";

    try {
      setCapturing(true);

      if (useScreenFlash) {
        try {
          oldBrightness = await Brightness.getBrightnessAsync();
          await Brightness.setBrightnessAsync(1);
        } catch (e) {
          console.log("Brightness error:", e);
        }
        setScreenFlash(true);
        await sleep(400); // let camera exposure adjust to the light
      }

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.5,
        base64: false,
      });
      onCapture(photo);
    } catch (error) {
      console.log("Capture Error:", error);
    } finally {
      if (useScreenFlash) {
        setScreenFlash(false);
        if (oldBrightness !== null) {
          try {
            await Brightness.setBrightnessAsync(oldBrightness);
          } catch (e) {}
        }
      }
      setCapturing(false);
    }
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="slide">
      <View style={styles.container}>
        {permission?.granted ? (
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            facing={facing}
            // real flash only works on the back camera
            flash={facing === "back" && flashOn ? "on" : "off"}
          />
        ) : (
          <View style={styles.center}>
            <Text style={styles.permText}>Camera permission required</Text>
          </View>
        )}

        {/* White screen used as flash for the front camera */}
        {screenFlash && <View style={styles.screenFlash} pointerEvents="none" />}

        {/* Top bar: flash + flip */}
        <View style={styles.topBar}>
          <Pressable
            style={styles.roundBtn}
            onPress={() => setFlashOn((p) => !p)}
          >
            <Icon
              name={flashOn ? "flash-on" : "flash-off"}
              color="#fff"
              size={22}
            />
          </Pressable>

          <Pressable
            style={styles.roundBtn}
            onPress={() =>
              setFacing((p) => (p === "front" ? "back" : "front"))
            }
          >
            <Icon name="flip-camera-android" color="#fff" size={22} />
          </Pressable>
        </View>

        <View style={styles.controls}>
          <Pressable style={styles.cancelBtn} onPress={onCancel}>
            <Icon name="close" color="#fff" size={22} />
          </Pressable>

          <Pressable
            style={[
              styles.captureBtn,
              screenFlash && { borderColor: "#999" },
            ]}
            onPress={takePicture}
            disabled={capturing || !permission?.granted}
          >
            {capturing ? (
              <ActivityIndicator color={screenFlash ? "#000" : "#fff"} />
            ) : (
              <View style={styles.captureInner} />
            )}
          </Pressable>

          <View style={{ width: 44 }} />
        </View>
      </View>
    </Modal>
  );
};

export default FaceCaptureModal;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  camera: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  permText: { color: "#fff", fontSize: 16 },
  screenFlash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#fff",
    opacity: 0.95,
  },
  topBar: {
    position: "absolute",
    top: 50,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 30,
  },
  roundBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  controls: {
    position: "absolute",
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 30,
  },
  cancelBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  captureBtn: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 4,
    borderColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  captureInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#fff",
  },
});