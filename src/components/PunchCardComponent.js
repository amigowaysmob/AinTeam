import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";
import { useFocusEffect } from "@react-navigation/native";
import * as Location from "expo-location";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  AppState,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSelector } from "react-redux";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import { useToast } from "../../constants/ToastContext";
import { GEOFENCE_TASK } from "../tasks/geofenceTask";
import ActionConfirmModal from "./ActionConfirmModal";
import { fetchData } from "./api/Api";
import FaceCaptureModal from "./FaceCaptureModal";

const withAlpha = (color, alpha) =>
  /^#[0-9a-f]{6}$/i.test(color || "")
    ? color + Math.round(alpha * 255).toString(16).padStart(2, "0")
    : COLORS.ashGrey;
const formatNow = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
const PURPLE = "#8B2F7A";
const MAROON = "#8B1A2B";
const BEIGE = "#EDE4D3";
const getDistanceMeters = (lat1, lon1, lat2, lon2) => {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const startGeofence = async (lat, lng, radius) => {
  try {
    await AsyncStorage.setItem(
      "activeGeofence",
      JSON.stringify({ lat, lng, radius }),
    );
    await Location.startGeofencingAsync(GEOFENCE_TASK, [
      {
        identifier: "punch-zone",
        latitude: lat,
        longitude: lng,
        radius,
        notifyOnExit: true,
        notifyOnEnter: true,
      },
    ]);
  } catch (error) {
    console.log("Start Geofence Error:", error);
  }
};

const stopGeofence = async () => {
  try {
    await AsyncStorage.removeItem("activeGeofence");
    await AsyncStorage.removeItem("pendingAutoPunchOut");
    const isRegistered = await Location.hasStartedGeofencingAsync(GEOFENCE_TASK);
    if (isRegistered) await Location.stopGeofencingAsync(GEOFENCE_TASK);
  } catch (error) {
    console.log("Stop Geofence Error:", error);
  }
};
const getCoords = async (fallback) => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") throw new Error("denied");
    const pos = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });
    return pos.coords;
  } catch (e) {
    if (fallback?.latitude && fallback?.longitude) return fallback;
    return null;
  }
};
export default function PunchCardComponent({
  location,
  requestPunchPermission,
  autoPunchOut,
}) {
  const { t } = useTranslation();
  const { showToast } = useToast();

  const profile = useSelector((s) => s?.auth?.profileDetails?.data);
  const employeeId = profile?._id || profile?.id;

  const [loading, setLoading] = useState(false);
  const [faceCaptureVisible, setFaceCaptureVisible] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState(null);
  const [modal, setModal] = useState({
    visible: false,
    title: "",
    message: "",
    action: null,
  });
  const [status, setStatus] = useState({
    is_punched_in: false,
    on_break: false,
    login_time: "--",
  });

  const appState = useRef(AppState.currentState);

  /* ---------- Fetch punch status ---------- */
  const loadStatus = useCallback(async () => {
    if (!employeeId) return;
    try {
      const res = await fetchData("web-punch-status", "POST", {
        employeeId,
        device: "mobile",
        latitude: location?.latitude,
        longitude: location?.longitude,
      });
      if (res?.success) {
      setStatus((prev) => {
  const apiTime = res.login_time && res.login_time !== "--" ? res.login_time : null;
  const isIn = res.is_punched_in ?? false;
  return {
    is_punched_in: isIn,
    on_break: res.on_break ?? false,
    login_time: isIn ? apiTime || (prev.login_time !== "--" ? prev.login_time : "--") : "--",
  };
});

        if (res.is_punched_in && autoPunchOut && res.geofence) {
          const registered = await Location.hasStartedGeofencingAsync(GEOFENCE_TASK);
          if (!registered) {
            await startGeofence(
              res.geofence.latitude,
              res.geofence.longitude,
              res.geofence.radius,
            );
          }
        }
      }
    } catch (error) {
      console.log("Status Error:", error);
    }
  }, [employeeId, location, autoPunchOut]);

  useFocusEffect(
    useCallback(() => {
      loadStatus();
    }, [loadStatus]),
  );

  /* ---------- Flush queued offline auto punch-out ---------- */
  const tryFlushAutoPunchOut = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem("pendingAutoPunchOut");
      if (!raw) return;
      const exitEvent = JSON.parse(raw);

      const zoneRaw = await AsyncStorage.getItem("activeGeofence");
      if (!zoneRaw) {
        await AsyncStorage.removeItem("pendingAutoPunchOut");
        return;
      }
      const zone = JSON.parse(zoneRaw);

      let pos;
      try {
        pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
      } catch (e) {
        return;
      }

      const dist = getDistanceMeters(
        zone.lat,
        zone.lng,
        pos.coords.latitude,
        pos.coords.longitude,
      );
      if (dist <= zone.radius) {
        await AsyncStorage.removeItem("pendingAutoPunchOut");
        return;
      }

      const res = await fetchData("web-punch-mark", "POST", {
        employeeId,
        type: "out",
        device: "mobile",
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        punchOutTime: exitEvent.exitTime,
        auto: true,
      });

      if (res?.success) {
        await stopGeofence();
        showToast("Auto punched out (left work zone)", "success");
        if (type === "in") {
  setStatus((prev) => ({
    ...prev,
    is_punched_in: true,
    login_time: res.login_time && res.login_time !== "--" ? res.login_time : formatNow(),
  }));
}
        await loadStatus();
      } else if (/No active punch-in/i.test(res?.message || "")) {
        await AsyncStorage.removeItem("pendingAutoPunchOut");
        await AsyncStorage.removeItem("activeGeofence");
      }
    } catch (error) {
      console.log("Flush Auto Punch-Out Error:", error);
    }
  }, [employeeId, loadStatus, showToast]);

  useEffect(() => {
    const netUnsub = NetInfo.addEventListener((state) => {
      if (state.isConnected) tryFlushAutoPunchOut();
    });
    const appStateSub = AppState.addEventListener("change", (next) => {
      if (appState.current.match(/inactive|background/) && next === "active") {
        tryFlushAutoPunchOut();
      }
      appState.current = next;
    });
    tryFlushAutoPunchOut();
    return () => {
      netUnsub();
      appStateSub.remove();
    };
  }, [tryFlushAutoPunchOut]);

  /* ---------- Modal helpers ---------- */
  const openModal = (title, message, action) =>
    setModal({ visible: true, title, message, action });

  const closeModal = () =>
    setModal({ visible: false, title: "", message: "", action: null });

  /* ---------- Punch / break actions ---------- */
  const executeAction = async () => {
    const type = modal.action;
    try {
      setLoading(true);
       const coords = await getCoords(location);
    if (!coords) {
      showToast("Unable to get your location. Turn on GPS and allow location access.", "error");
      return;
    }
    console.log("COORDS", coords.latitude, coords.longitude);

    let payload;
      

      if ((type === "in" || type === "out") && capturedPhoto) {
        payload = new FormData();
        payload.append("employeeId", employeeId);
        payload.append("type", type);
        payload.append("device", "mobile");
        payload.append("latitude", String(location?.latitude ?? ""));
        payload.append("longitude", String(location?.longitude ?? ""));
        payload.append("faceImage", {
          uri: capturedPhoto.uri,
          name: "face.jpg",
          type: "image/jpeg",
        });
      } else {
        payload = {
          employeeId,
          type,
          device: "mobile",
          latitude: location?.latitude,
          longitude: location?.longitude,
        };
      }

      const res = await fetchData("web-punch-mark", "POST", payload);

    if (res?.success) {
  showToast(res.message, "success");
  if (type === "in") {
    setStatus((prev) => ({
      ...prev,
      is_punched_in: true,
      login_time: res.login_time && res.login_time !== "--" ? res.login_time : formatNow(),
    }));
  }
  if (type === "in" && autoPunchOut && res.geofence) {
    await startGeofence(
      res.geofence.latitude,
      res.geofence.longitude,
      res.geofence.radius,
    );
  }
  if (type === "out") await stopGeofence();
  await loadStatus();
}  else {
        showToast(res?.message || "Failed", "error");
      }
    } catch (error) {
      console.log(error);
      showToast("Something went wrong", "error");
    } finally {
      setLoading(false);
      setCapturedPhoto(null);
      closeModal();
    }
  };

  // Punch In / Punch Out button: face capture first
  const punchAction = () => {
    if (!status.is_punched_in) {
      if (autoPunchOut) {
        requestPunchPermission?.(() => setFaceCaptureVisible(true));
      } else {
        setFaceCaptureVisible(true);
      }
      return;
    }
    setFaceCaptureVisible(true);
  };

  const handleFaceCapture = (photo) => {
    setCapturedPhoto(photo);
    setFaceCaptureVisible(false);
    if (status.is_punched_in) {
      openModal("Punch Out", "Do you want to Punch Out?", "out");
    } else {
      openModal("Punch In", "Do you want to Punch In?", "in");
    }
  };

  const breakAction = () => {
    openModal(
      status.on_break ? "End Break" : "Start Break",
      status.on_break
        ? "Do you want to end break?"
        : "Do you want to start break?",
      status.on_break ? "break_out" : "break_in",
    );
  };

  /* ---------- UI ---------- */
 const isOut = !status.is_punched_in;
const isIn = status.is_punched_in && !status.on_break;
const isBreak = status.on_break;

const time =
  status.is_punched_in && status.login_time && status.login_time !== "--"
    ? ` (${status.login_time})`
    : "";
const chipText = isOut
  ? t("not_punched_in", "Not punched in")
  : `${t("punched_in_at", "Punched in at")}${time}`;

 return (
  <>
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={[styles.cell, isOut ? styles.chipOut : styles.chipIn]}>
          <Text
            style={[styles.chipText, { color: isOut ? "#6B7280" : "#065F46" }]}
            numberOfLines={1}>
            {chipText}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.cell,
            { backgroundColor: isOut ? PURPLE : MAROON },
            loading && styles.disabled,
          ]}
          disabled={loading}
          onPress={punchAction}
          activeOpacity={0.85}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>
              {isOut ? t("punch_in", "Punch In") : t("punch_out", "Punch Out")}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={[styles.row, { marginBottom: 0 }]}>
        <TouchableOpacity
          style={[styles.cell, styles.outline, !isIn && styles.disabled]}
          disabled={!isIn || loading}
          onPress={breakAction}
          activeOpacity={0.85}>
          <Text style={[styles.btnText, { color: PURPLE }]}>
            {t("start_break", "Start Break")}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.cell,
            { backgroundColor: isBreak ? PURPLE : BEIGE },
          ]}
          disabled={!isBreak || loading}
          onPress={breakAction}
          activeOpacity={0.85}>
          <Text
            style={[
              styles.btnText,
              { color: isBreak ? "#fff" : "#9A9487", fontWeight: isBreak ? "600" : "400" },
            ]}>
            {t("end_break", "End Break")}
          </Text>
        </TouchableOpacity>
      </View>
    </View>

    <FaceCaptureModal
      visible={faceCaptureVisible}
      onCapture={handleFaceCapture}
      onCancel={() => setFaceCaptureVisible(false)}
    />
    <ActionConfirmModal
      visible={modal.visible}
      title={modal.title}
      message={modal.message}
      loading={loading}
      onCancel={closeModal}
      onConfirm={executeAction}
    />
  </>
);
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    borderRadius: 14,
    padding: 12,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  row: { flexDirection: "row", gap: wp(3), marginBottom: hp(1.2) },
  cell: {
    flex: 1,
    height: hp(4.8),
    borderRadius: wp(2),
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: wp(2),
  },
  chipIn: {
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  chipOut: {
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  chipText: { fontSize: wp(3.2), fontWeight: "600", fontFamily: "Poppins-SemiBold" },
  outline: {
    borderWidth: 1.5,
    borderColor: PURPLE,
    backgroundColor: "#fff",
  },
  btnText: { color: "#fff", fontSize: wp(3.2), fontWeight: "600", fontFamily: "Poppins-SemiBold" },
  disabled: { opacity: 0.45 },
});