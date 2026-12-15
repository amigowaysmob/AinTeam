// import { useNavigation } from "@react-navigation/native";
// import * as Location from "expo-location";
// import { useCallback, useEffect, useRef, useState } from "react";
// import {
//   ActivityIndicator,
//   Dimensions,
//   FlatList,
//   Pressable,
//   StyleSheet,
//   Text,
//   View,
// } from "react-native";
// import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
// import MapViewDirections from "react-native-maps-directions";
// import Ionicons from "react-native-vector-icons/Ionicons";
// import { useSelector } from "react-redux";
// import { COLORS } from "../../app/resources/colors";
// import { useToast } from "../../constants/ToastContext";
// import { fetchData } from "./api/Api";
// import FaceCaptureModal from "./FaceCaptureModal";

// const { height } = Dimensions.get("window");

// // TODO: move to env config, don't ship a hardcoded key in production
// const GOOGLE_MAPS_APIKEY = "AIzaSyD3aWLyn9qHavlshIy49b1Pi9jjKjIPMnc";

// // Only recompute the live route if the user has moved at least this far,
// // to avoid firing a Directions API call on every 10m location tick.
// const ROUTE_RECOMPUTE_THRESHOLD_METERS = 50;

// function todayStr() {
//   const d = new Date();
//   const mm = String(d.getMonth() + 1).padStart(2, "0");
//   const dd = String(d.getDate()).padStart(2, "0");
//   return `${d.getFullYear()}-${mm}-${dd}`;
// }

// // Haversine distance in meters between two lat/lng points
// function distanceMeters(lat1, lon1, lat2, lon2) {
//   const R = 6371000;
//   const toRad = (v) => (v * Math.PI) / 180;
//   const dLat = toRad(lat2 - lat1);
//   const dLon = toRad(lon2 - lon1);
//   const a =
//     Math.sin(dLat / 2) ** 2 +
//     Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
//   return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
// }

// export default function CollectionAreas() {
//   const navigation = useNavigation();
//   const { showToast } = useToast();
//   const mapRef = useRef(null);

//   const profileDetails = useSelector((state) => state?.auth?.profileDetails?.data);
//   const employeeId = profileDetails?._id || profileDetails?.id;

//   const [loading, setLoading] = useState(true);
//   const [checkingIn, setCheckingIn] = useState(false);
//   const [data, setData] = useState(null);

//   const [faceCaptureVisible, setFaceCaptureVisible] = useState(false);

//   const [currentPosition, setCurrentPosition] = useState(null); // { latitude, longitude }
//   const locationWatchRef = useRef(null);

//   // Position actually used to draw/recompute the live route (throttled)
//   const [routeOrigin, setRouteOrigin] = useState(null);
//   const [routeError, setRouteError] = useState(false);

//   const fetchLocations = useCallback(async () => {
//     if (!employeeId) return;
//     try {
//       setLoading(true);
//       const response = await fetchData("employee-location-list", "POST", {
//         employeeId,
//         date: todayStr(),
//       });

//       if (response?.success) {
//         setData(response);
//       } else {
//         showToast("Could not load collection areas", "info");
//       }
//     } catch (error) {
//       console.log("employee-location-list error:", error);
//       showToast("Could not load collection areas", "info");
//     } finally {
//       setLoading(false);
//     }
//   }, [employeeId]);

//   useEffect(() => {
//     fetchLocations();
//   }, [fetchLocations]);

//   useEffect(() => {
//     let isMounted = true;

//     (async () => {
//       const { status } = await Location.requestForegroundPermissionsAsync();
//       if (status !== "granted") return;

//       const initial = await Location.getCurrentPositionAsync({});
//       if (isMounted) {
//         const pos = {
//           latitude: initial.coords.latitude,
//           longitude: initial.coords.longitude,
//         };
//         setCurrentPosition(pos);
//         setRouteOrigin(pos);
//       }

//       locationWatchRef.current = await Location.watchPositionAsync(
//         {
//           accuracy: Location.Accuracy.Balanced,
//           timeInterval: 5000,
//           distanceInterval: 10,
//         },
//         (pos) => {
//           if (!isMounted) return;
//           const next = {
//             latitude: pos.coords.latitude,
//             longitude: pos.coords.longitude,
//           };
//           setCurrentPosition(next);
//         },
//       );
//     })();

//     return () => {
//       isMounted = false;
//       locationWatchRef.current?.remove?.();
//     };
//   }, []);

//   // Throttle route recomputation: only update routeOrigin (which drives
//   // MapViewDirections) once the user has moved far enough from the last
//   // point a route was actually requested for.
//   useEffect(() => {
//     if (!currentPosition) return;
//     if (!routeOrigin) {
//       setRouteOrigin(currentPosition);
//       return;
//     }
//     const moved = distanceMeters(
//       routeOrigin.latitude,
//       routeOrigin.longitude,
//       currentPosition.latitude,
//       currentPosition.longitude,
//     );
//     if (moved >= ROUTE_RECOMPUTE_THRESHOLD_METERS) {
//       setRouteOrigin(currentPosition);
//     }
//   }, [currentPosition, routeOrigin]);

//   // Nearest PENDING (not completed) location to current position
//   const nearestLocation = (() => {
//     if (!currentPosition || !data?.locations?.length) return null;

//     const pending = data.locations.filter((l) => !l.completed);
//     if (!pending.length) return null;

//     let closest = null;
//     let closestDist = Infinity;
//     for (const loc of pending) {
//       const d = distanceMeters(
//         currentPosition.latitude,
//         currentPosition.longitude,
//         loc.latitude,
//         loc.longitude,
//       );
//       if (d < closestDist) {
//         closestDist = d;
//         closest = loc;
//       }
//     }
//     return closest ? { ...closest, distanceMeters: closestDist } : null;
//   })();

//   // Completed stops, in the order they were visited
//   const completedLocations = (data?.locations || [])
//     .filter((l) => l.completed)
//     .sort((a, b) => a.location_index - b.location_index);

//   // Fit map to current position + all location pins whenever either changes
//   useEffect(() => {
//     if (!mapRef.current) return;
//     const coords = [];
//     if (currentPosition) coords.push(currentPosition);
//     if (data?.locations?.length) {
//       coords.push(
//         ...data.locations.map((l) => ({ latitude: l.latitude, longitude: l.longitude })),
//       );
//     }
//     if (coords.length) {
//       mapRef.current.fitToCoordinates(coords, {
//         edgePadding: { top: 60, right: 60, bottom: 60, left: 60 },
//         animated: true,
//       });
//     }
//   }, [currentPosition, data]);

//   const handleCheckInPress = async () => {
//     const { status } = await Location.requestForegroundPermissionsAsync();
//     if (status !== "granted") {
//       showToast("Location permission is required to check in", "info");
//       return;
//     }
//     setFaceCaptureVisible(true);
//   };

//   const handleFaceCancel = () => setFaceCaptureVisible(false);

//   const handleFaceCapture = async (photo) => {
//     setFaceCaptureVisible(false);

//     try {
//       setCheckingIn(true);

//       const position = await Location.getCurrentPositionAsync({});
//       const { latitude, longitude } = position.coords;

//       const formData = new FormData();
//       formData.append("employeeId", employeeId);
//       formData.append("locationIndex", String(nextIndex));
//       formData.append("latitude", String(latitude));
//       formData.append("longitude", String(longitude));
//       formData.append("faceImage", {
//         uri: photo.uri,
//         name: "face.jpg",
//         type: "image/jpeg",
//       });

//       const response = await fetchData("employee-location-checkin", "POST", formData, true);

//       if (response?.success) {
//         showToast("Checked in successfully", "success");
//         fetchLocations();
//       } else {
//         showToast(response?.message || "Check-in failed", "info");
//       }
//     } catch (error) {
//       console.log("Check-in error:", error);
//       showToast("Check-in failed", "info");
//     } finally {
//       setCheckingIn(false);
//     }
//   };

//   const nextIndex = data?.next_location?.location_index;

//   return (
//     <View style={styles.container}>
//       <View style={styles.header}>
//         <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
//           <Ionicons name="arrow-back" size={22} color="#fff" />
//         </Pressable>
//         <View>
//           <Text style={styles.headerTitle}>Collection Areas</Text>
//           {data?.progress && (
//             <Text style={styles.headerSub}>
//               {data.progress.completed}/{data.progress.total} completed
//             </Text>
//           )}
//         </View>
//       </View>

//       {loading ? (
//         <View style={styles.loaderContainer}>
//           <ActivityIndicator size="large" color={COLORS.primary} />
//         </View>
//       ) : (
//         <>
//           <MapView
//             ref={mapRef}
//             provider={PROVIDER_GOOGLE}
//             style={styles.map}
//             showsUserLocation
//             showsMyLocationButton
//             initialRegion={
//               data?.locations?.length
//                 ? {
//                     latitude: data.locations[0].latitude,
//                     longitude: data.locations[0].longitude,
//                     latitudeDelta: 2,
//                     longitudeDelta: 2,
//                   }
//                 : undefined
//             }>
//             {data?.locations?.map((loc) => (
//               <Marker
//                 key={loc.location_index}
//                 coordinate={{ latitude: loc.latitude, longitude: loc.longitude }}
//                 title={loc.label}
//                 description={loc.address}
//                 pinColor={
//                   loc.completed
//                     ? "green"
//                     : loc.location_index === nearestLocation?.location_index
//                       ? COLORS.primary
//                       : "gray"
//                 }
//               />
//             ))}

//             {/* Real road route through already-completed stops, in visit order */}
//             {completedLocations.length >= 2 && (
//               <MapViewDirections
//                 origin={{
//                   latitude: completedLocations[0].latitude,
//                   longitude: completedLocations[0].longitude,
//                 }}
//                 destination={{
//                   latitude: completedLocations[completedLocations.length - 1].latitude,
//                   longitude: completedLocations[completedLocations.length - 1].longitude,
//                 }}
//                 waypoints={completedLocations.slice(1, -1).map((l) => ({
//                   latitude: l.latitude,
//                   longitude: l.longitude,
//                 }))}
//                 apikey={GOOGLE_MAPS_APIKEY}
//                 strokeWidth={4}
//                 strokeColor="#2ecc71"
//                 onError={(err) => console.log("Completed route error:", err)}
//               />
//             )}

//             {/* Real road route from current position to the next pending stop */}
//             {routeOrigin && nearestLocation && (
//               <MapViewDirections
//                 origin={routeOrigin}
//                 destination={{
//                   latitude: nearestLocation.latitude,
//                   longitude: nearestLocation.longitude,
//                 }}
//                 apikey={GOOGLE_MAPS_APIKEY}
//                 strokeWidth={4}
//                 strokeColor={COLORS.primary}
//                 onStart={() => setRouteError(false)}
//                 onError={(err) => {
//                   console.log("Nearest route error:", err);
//                   setRouteError(true);
//                 }}
//               />
//             )}
//           </MapView>

//           {nearestLocation && (
//             <View style={styles.nearestBanner}>
//               <Ionicons name="navigate" size={16} color={COLORS.primary} />
//               <Text style={styles.nearestText}>
//                 Nearest: {nearestLocation.label} · {(nearestLocation.distanceMeters / 1000).toFixed(2)} km
//               </Text>
//               {routeError && (
//                 <Text style={styles.routeErrorText}>(showing straight-line distance)</Text>
//               )}
//             </View>
//           )}

//           <FlatList
//             style={styles.list}
//             data={data?.locations || []}
//             keyExtractor={(item) => String(item.location_index)}
//             renderItem={({ item }) => (
//               <View style={styles.row}>
//                 <View
//                   style={[
//                     styles.statusDot,
//                     {
//                       backgroundColor: item.completed
//                         ? "#2ecc71"
//                         : item.location_index === nextIndex
//                           ? COLORS.primary
//                           : "#ccc",
//                     },
//                   ]}
//                 />
//                 <View style={{ flex: 1 }}>
//                   <Text style={styles.rowTitle}>{item.label}</Text>
//                   <Text style={styles.rowSub} numberOfLines={1}>
//                     {item.address}
//                   </Text>
//                   {item.completed ? (
//                     <Text style={styles.rowMeta}>Checked in at {item.checkin_time}</Text>
//                   ) : item.location_index === nextIndex ? (
//                     <Text style={[styles.rowMeta, { color: COLORS.primary }]}>Next stop</Text>
//                   ) : (
//                     <Text style={styles.rowMeta}>Pending</Text>
//                   )}
//                 </View>
//                 {item.location_index === nextIndex && !item.completed && (
//                   <Pressable
//                     style={styles.checkInBtn}
//                     disabled={checkingIn}
//                     onPress={handleCheckInPress}>
//                     {checkingIn ? (
//                       <ActivityIndicator size="small" color="#fff" />
//                     ) : (
//                       <Text style={styles.checkInText}>Check In</Text>
//                     )}
//                   </Pressable>
//                 )}
//               </View>
//             )}
//           />
//         </>
//       )}

//       <FaceCaptureModal
//         visible={faceCaptureVisible}
//         onCapture={handleFaceCapture}
//         onCancel={handleFaceCancel}
//       />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#fff" },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: COLORS.primary,
//     paddingTop: 45,
//     paddingBottom: 14,
//     paddingHorizontal: 16,
//   },
//   backBtn: { marginRight: 12 },
//   headerTitle: { color: "#fff", fontSize: 16, fontWeight: "700" },
//   headerSub: { color: "#fff", fontSize: 11, opacity: 0.85, marginTop: 2 },
//   loaderContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
//   map: { height: height * 0.42, width: "100%" },
//   nearestBanner: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     backgroundColor: "#f6f6ff",
//     gap: 6,
//   },
//   nearestText: { fontSize: 12, color: "#333", fontWeight: "600" },
//   routeErrorText: { fontSize: 10, color: "#999", marginLeft: 4 },
//   list: { flex: 1 },
//   row: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#f0f0f0",
//   },
//   statusDot: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
//   rowTitle: { fontSize: 14, fontWeight: "600", color: "#222", textTransform: "capitalize" },
//   rowSub: { fontSize: 11, color: "#777", marginTop: 1 },
//   rowMeta: { fontSize: 11, color: "#999", marginTop: 2 },
//   checkInBtn: {
//     backgroundColor: COLORS.primary,
//     paddingHorizontal: 14,
//     paddingVertical: 8,
//     borderRadius: 20,
//   },
//   checkInText: { color: "#fff", fontSize: 12, fontWeight: "700" },
// });
import { useNavigation } from "@react-navigation/native";
import * as Location from "expo-location";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Pressable,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import MapViewDirections from "react-native-maps-directions";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useSelector } from "react-redux";
import { COLORS } from "../../app/resources/colors";
import { useToast } from "../../constants/ToastContext";
import { fetchData } from "./api/Api";
import FaceCaptureModal from "./FaceCaptureModal";

const { height } = Dimensions.get("window");

// TODO: move to env config, don't ship a hardcoded key in production
const GOOGLE_MAPS_APIKEY = "AIzaSyD3aWLyn9qHavlshIy49b1Pi9jjKjIPMnc";

// Only recompute the live route if the user has moved at least this far,
// to avoid firing a Directions API call on every 10m location tick.
const ROUTE_RECOMPUTE_THRESHOLD_METERS = 50;

function todayStr() {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

// Haversine distance in meters between two lat/lng points
function distanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (v) => (v * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function CollectionAreas() {
  const navigation = useNavigation();
  const { showToast } = useToast();
  const mapRef = useRef(null);

  const profileDetails = useSelector((state) => state?.auth?.profileDetails?.data);
  const employeeId = profileDetails?._id || profileDetails?.id;

  const [loading, setLoading] = useState(true);
  const [checkingIn, setCheckingIn] = useState(false);
  const [data, setData] = useState(null);

  const [faceCaptureVisible, setFaceCaptureVisible] = useState(false);

  const [currentPosition, setCurrentPosition] = useState(null); // { latitude, longitude }
  const locationWatchRef = useRef(null);

  // Position actually used to draw/recompute the live route (throttled)
  const [routeOrigin, setRouteOrigin] = useState(null);
  const [routeError, setRouteError] = useState(false);

  const fetchLocations = useCallback(async () => {
    if (!employeeId) return;
    try {
      setLoading(true);
      const response = await fetchData("employee-location-list", "POST", {
        employeeId,
        date: todayStr(),
      });

      if (response?.success) {
        setData(response);
      } else {
        showToast("Could not load collection areas", "info");
      }
    } catch (error) {
      console.log("employee-location-list error:", error);
      showToast("Could not load collection areas", "info");
    } finally {
      setLoading(false);
    }
  }, [employeeId]);

  useEffect(() => {
    fetchLocations();
  }, [fetchLocations]);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;

      const initial = await Location.getCurrentPositionAsync({});
      if (isMounted) {
        const pos = {
          latitude: initial.coords.latitude,
          longitude: initial.coords.longitude,
        };
        setCurrentPosition(pos);
        setRouteOrigin(pos);
      }

      locationWatchRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 5000,
          distanceInterval: 10,
        },
        (pos) => {
          if (!isMounted) return;
          const next = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          };
          setCurrentPosition(next);
        },
      );
    })();

    return () => {
      isMounted = false;
      locationWatchRef.current?.remove?.();
    };
  }, []);

  // Throttle route recomputation: only update routeOrigin (which drives
  // MapViewDirections) once the user has moved far enough from the last
  // point a route was actually requested for.
  useEffect(() => {
    if (!currentPosition) return;
    if (!routeOrigin) {
      setRouteOrigin(currentPosition);
      return;
    }
    const moved = distanceMeters(
      routeOrigin.latitude,
      routeOrigin.longitude,
      currentPosition.latitude,
      currentPosition.longitude,
    );
    if (moved >= ROUTE_RECOMPUTE_THRESHOLD_METERS) {
      setRouteOrigin(currentPosition);
    }
  }, [currentPosition, routeOrigin]);

  // Nearest PENDING (not completed) location to current position
  const nearestLocation = (() => {
    if (!currentPosition || !data?.locations?.length) return null;

    const pending = data.locations.filter((l) => !l.completed);
    if (!pending.length) return null;

    let closest = null;
    let closestDist = Infinity;
    for (const loc of pending) {
      const d = distanceMeters(
        currentPosition.latitude,
        currentPosition.longitude,
        loc.latitude,
        loc.longitude,
      );
      if (d < closestDist) {
        closestDist = d;
        closest = loc;
      }
    }
    return closest ? { ...closest, distanceMeters: closestDist } : null;
  })();

  // Completed stops, in the order they were visited
  const completedLocations = (data?.locations || [])
    .filter((l) => l.completed)
    .sort((a, b) => a.location_index - b.location_index);

  // Fit map to current position + all location pins whenever either changes
  useEffect(() => {
    if (!mapRef.current) return;
    const coords = [];
    if (currentPosition) coords.push(currentPosition);
    if (data?.locations?.length) {
      coords.push(
        ...data.locations.map((l) => ({ latitude: l.latitude, longitude: l.longitude })),
      );
    }
    if (coords.length) {
      mapRef.current.fitToCoordinates(coords, {
        edgePadding: { top: 60, right: 60, bottom: 60, left: 60 },
        animated: true,
      });
    }
  }, [currentPosition, data]);

  const handleCheckInPress = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      showToast("Location permission is required to check in", "info");
      return;
    }
    setFaceCaptureVisible(true);
  };

  const handleFaceCancel = () => setFaceCaptureVisible(false);

  const handleFaceCapture = async (photo) => {
    setFaceCaptureVisible(false);

    try {
      setCheckingIn(true);

      const position = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = position.coords;

      const formData = new FormData();
      formData.append("employeeId", employeeId);
      formData.append("locationIndex", String(nextIndex));
      formData.append("latitude", String(latitude));
      formData.append("longitude", String(longitude));
      formData.append("faceImage", {
        uri: photo.uri,
        name: "face.jpg",
        type: "image/jpeg",
      });

      const response = await fetchData("employee-location-checkin", "POST", formData, true);

      if (response?.success) {
        showToast("Checked in successfully", "success");
        fetchLocations();
      } else {
        showToast(response?.message || "Check-in failed", "info");
      }
    } catch (error) {
      console.log("Check-in error:", error);
      showToast("Check-in failed", "info");
    } finally {
      setCheckingIn(false);
    }
  };

  const nextIndex = data?.next_location?.location_index;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </Pressable>
        <View>
          <Text style={styles.headerTitle}>Collection Areas</Text>
          {data?.progress && (
            <Text style={styles.headerSub}>
              {data.progress.completed}/{data.progress.total} completed
            </Text>
          )}
        </View>
      </View>

      {loading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <>
          <MapView
            ref={mapRef}
            provider={Platform.OS === "android" ? PROVIDER_GOOGLE : undefined}
            style={styles.map}
            showsUserLocation
            showsMyLocationButton
            initialRegion={
              data?.locations?.length
                ? {
                    latitude: data.locations[0].latitude,
                    longitude: data.locations[0].longitude,
                    latitudeDelta: 2,
                    longitudeDelta: 2,
                  }
                : undefined
            }>
            {data?.locations?.map((loc) => (
              <Marker
                key={loc.location_index}
                coordinate={{ latitude: loc.latitude, longitude: loc.longitude }}
                title={loc.label}
                description={loc.address}
                pinColor={
                  loc.completed
                    ? "green"
                    : loc.location_index === nearestLocation?.location_index
                      ? COLORS.primary
                      : "gray"
                }
              />
            ))}

            {/* Real road route through already-completed stops, in visit order */}
            {completedLocations.length >= 2 && (
              <MapViewDirections
                origin={{
                  latitude: completedLocations[0].latitude,
                  longitude: completedLocations[0].longitude,
                }}
                destination={{
                  latitude: completedLocations[completedLocations.length - 1].latitude,
                  longitude: completedLocations[completedLocations.length - 1].longitude,
                }}
                waypoints={completedLocations.slice(1, -1).map((l) => ({
                  latitude: l.latitude,
                  longitude: l.longitude,
                }))}
                apikey={GOOGLE_MAPS_APIKEY}
                strokeWidth={4}
                strokeColor="#2ecc71"
                onError={(err) => console.log("Completed route error:", err)}
              />
            )}

            {/* Real road route from current position to the next pending stop */}
            {routeOrigin && nearestLocation && (
              <MapViewDirections
                origin={routeOrigin}
                destination={{
                  latitude: nearestLocation.latitude,
                  longitude: nearestLocation.longitude,
                }}
                apikey={GOOGLE_MAPS_APIKEY}
                strokeWidth={4}
                strokeColor={COLORS.primary}
                onStart={() => setRouteError(false)}
                onError={(err) => {
                  console.log("Nearest route error:", err);
                  setRouteError(true);
                }}
              />
            )}
          </MapView>

          {nearestLocation && (
            <View style={styles.nearestBanner}>
              <Ionicons name="navigate" size={16} color={COLORS.primary} />
              <Text style={styles.nearestText}>
                Nearest: {nearestLocation.label} · {(nearestLocation.distanceMeters / 1000).toFixed(2)} km
              </Text>
              {routeError && (
                <Text style={styles.routeErrorText}>(showing straight-line distance)</Text>
              )}
            </View>
          )}

          <FlatList
            style={styles.list}
            data={data?.locations || []}
            keyExtractor={(item) => String(item.location_index)}
            renderItem={({ item }) => (
              <View style={styles.row}>
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor: item.completed
                        ? "#2ecc71"
                        : item.location_index === nextIndex
                          ? COLORS.primary
                          : "#ccc",
                    },
                  ]}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle}>{item.label}</Text>
                  <Text style={styles.rowSub} numberOfLines={1}>
                    {item.address}
                  </Text>
                  {item.completed ? (
                    <Text style={styles.rowMeta}>Checked in at {item.checkin_time}</Text>
                  ) : item.location_index === nextIndex ? (
                    <Text style={[styles.rowMeta, { color: COLORS.primary }]}>Next stop</Text>
                  ) : (
                    <Text style={styles.rowMeta}>Pending</Text>
                  )}
                </View>
                {item.location_index === nextIndex && !item.completed && (
                  <Pressable
                    style={styles.checkInBtn}
                    disabled={checkingIn}
                    onPress={handleCheckInPress}>
                    {checkingIn ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <Text style={styles.checkInText}>Check In</Text>
                    )}
                  </Pressable>
                )}
              </View>
            )}
          />
        </>
      )}

      <FaceCaptureModal
        visible={faceCaptureVisible}
        onCapture={handleFaceCapture}
        onCancel={handleFaceCancel}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primary,
    paddingTop: 45,
    paddingBottom: 14,
    paddingHorizontal: 16,
  },
  backBtn: { marginRight: 12 },
  headerTitle: { color: "#fff", fontSize: 16, fontWeight: "700" },
  headerSub: { color: "#fff", fontSize: 11, opacity: 0.85, marginTop: 2 },
  loaderContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  map: { height: height * 0.42, width: "100%" },
  nearestBanner: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#f6f6ff",
    gap: 6,
  },
  nearestText: { fontSize: 12, color: "#333", fontWeight: "600" },
  routeErrorText: { fontSize: 10, color: "#999", marginLeft: 4 },
  list: { flex: 1 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  statusDot: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
  rowTitle: { fontSize: 14, fontWeight: "600", color: "#222", textTransform: "capitalize" },
  rowSub: { fontSize: 11, color: "#777", marginTop: 1 },
  rowMeta: { fontSize: 11, color: "#999", marginTop: 2 },
  checkInBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  checkInText: { color: "#fff", fontSize: 12, fontWeight: "700" },
});