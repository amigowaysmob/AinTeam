import { CameraView, useCameraPermissions } from "expo-camera";
import * as Location from "expo-location";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useNavigation } from "@react-navigation/native";
import { COLORS } from "../../app/resources/colors";
import { useToast } from "../../constants/ToastContext";

export default function AttendanceMarkScreen() {
  const cameraRef = useRef(null);

  const [location, setLocation] = useState(null);
  const { showToast } = useToast();

  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [locationPermission, setLocationPermission] = useState(null);

  // animation
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // permissions
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setLocationPermission(status === "granted");

      if (status === "granted") {
        const loc = await Location.getCurrentPositionAsync({});
        setLocation(loc.coords);
      }
    })();
  }, []);

  // selfie
  const takeSelfie = async () => {
    try {
      const pic = await cameraRef.current?.takePictureAsync({
        quality: 0.6,
      });
      if (pic?.uri) setPhoto(pic.uri);
    } catch (e) {
      Alert.alert("Error", "Failed to take selfie");
    }
  };

  // attendance submit
  const markAttendance = async () => {
    try {
      if (!photo || !location) {
        Alert.alert("Missing Data", "Selfie or location not available");
        return;
      }
      setLoading(true);

      const formData = new FormData();
      formData.append("latitude", String(location.latitude));
      formData.append("longitude", String(location.longitude));

      formData.append("selfie", {
        uri: photo,
        name: "selfie.jpg",
        type: "image/jpeg",
      });

      showToast("Attendance Marked", "success");
      navigation?.goBack();
      setLoading(false);

    } catch (err) {
      setLoading(false);
      // Alert.alert("Error", "Server error");
    }
  };

  // loading permissions
  if (!cameraPermission || locationPermission === null) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS?.primary} />
      </View>
    );
  }

  if (!cameraPermission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>Camera permission required</Text>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={requestCameraPermission}
        >
          <Text style={styles.btnText}>Grant Camera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View
        style={[
          styles.inner,
          { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
        ]}
      >
        {/* HEADER */}
        <Text style={styles.title}>Attendance System</Text>

        {/* LOCATION CARD */}
        {location && (
          <View style={styles.card}>
            <Text style={styles.cardText}>
              📍 Lat: {location.latitude.toFixed(5)}
            </Text>
            <Text style={styles.cardText}>
              📍 Lon: {location.longitude.toFixed(5)}
            </Text>
          </View>
        )}

        {/* CAMERA / PREVIEW */}
        <View style={styles.cameraBox}>
          {!photo ? (
            <CameraView
              style={styles.camera}
              ref={cameraRef}
              facing="front"
            />
          ) : (
            <Image source={{ uri: photo }} style={styles.preview} />
          )}
        </View>

        {/* BUTTONS */}
        <TouchableOpacity style={styles.primaryBtn} onPress={takeSelfie}>
          <Text style={styles.btnText}>📸 Take Selfie</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.primaryBtn,
            { backgroundColor: photo ? COLORS?.primary : "#ccc" },
          ]}
          onPress={markAttendance}
          disabled={!photo || loading}
        >
          <Text style={styles.btnText}>
            {loading ? "Submitting..." : "✅ Mark Attendance"}
          </Text>
        </TouchableOpacity>

        {/* LOADER */}
        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color={COLORS?.primary} />
          </View>
        )}
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7f7f7",
  },
  inner: {
    flex: 1,
    padding: 15,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 10,
    color: "#333",
  },
  text: {
    textAlign: "center",
  },

  card: {
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 2,
  },
  cardText: {
    color: "#444",
  },

  cameraBox: {
    height: 350,
    borderRadius: 15,
    overflow: "hidden",
    marginBottom: 15,
  },
  camera: {
    flex: 1,
  },
  preview: {
    flex: 1,
  },

  primaryBtn: {
    backgroundColor: COLORS?.primary, padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginVertical: 6,
  }, btnText: {
    color: "#fff",
    fontWeight: "600",
  }, center: {
    flex: 1, justifyContent: "center",
    alignItems: "center",
  }, loadingOverlay: {
    position: "absolute", top: 0,
    bottom: 0, left: 0, right: 0, justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.6)",
  },
});