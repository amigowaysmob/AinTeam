// import AsyncStorage from "@react-native-async-storage/async-storage";
// import * as Location from "expo-location";
// // import * as Notifications from "expo-notifications";
// import * as TaskManager from "expo-task-manager";

// export const GEOFENCE_TASK = "punch-geofence";

// TaskManager.defineTask(GEOFENCE_TASK, async ({ data, error }) => {
//   console.log("🔵 Geofence task fired!", JSON.stringify(data), error);

//   // await Notifications.scheduleNotificationAsync({
//   //   content: {
//   //     title: "🔵 Geofence fired",
//   //     body: `error: ${error?.message || "none"} | data: ${JSON.stringify(data)}`,
//   //   },
//   //   trigger: null,
//   // });

//   if (error) {
//     console.log("Geofence Task Error:", error);
//     return;
//   }

//   const { eventType, region } = data;
//   console.log("🔵 Event type:", eventType);

//   // await Notifications.scheduleNotificationAsync({
//   //   content: {
//   //     title: "🔵 Event type",
//   //     body: `${eventType} (1=Enter, 2=Exit)`,
//   //   },
//   //   trigger: null,
//   // });

//   try {
//     if (eventType === Location.GeofencingEventType.Exit) {
//       const exitEvent = {
//         lat: region.latitude,
//         lng: region.longitude,
//         exitTime: Date.now(),
//       };
//       await AsyncStorage.setItem(
//         "pendingAutoPunchOut",
//         JSON.stringify(exitEvent),
//       );
//       // await Notifications.scheduleNotificationAsync({
//       //   content: { title: "🔵 Wrote pending", body: JSON.stringify(exitEvent) },
//       //   trigger: null,
//       // });
//     }

//     if (eventType === Location.GeofencingEventType.Enter) {
//       await AsyncStorage.removeItem("pendingAutoPunchOut");
//       // await Notifications.scheduleNotificationAsync({
//       //   content: { title: "🔵 Cleared pending (Enter)", body: "" },
//       //   trigger: null,
//       // });
//     }
//   } catch (e) {
//     console.log("Geofence Task Storage Error:", e);
//     // await Notifications.scheduleNotificationAsync({
//     //   content: { title: "❌ Storage Error", body: String(e) },
//     //   trigger: null,
//     // });
//   }
// });



import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
// import * as Notifications from "expo-notifications";
import * as TaskManager from "expo-task-manager";

export const GEOFENCE_TASK = "punch-geofence";

TaskManager.defineTask(GEOFENCE_TASK, async ({ data, error }) => {
  console.log("🔵 Geofence task fired!", JSON.stringify(data), error);

  // await Notifications.scheduleNotificationAsync({
  //   content: {
  //     title: "🔵 Geofence fired",
  //     body: `error: ${error?.message || "none"} | data: ${JSON.stringify(data)}`,
  //   },
  //   trigger: null,
  // });

  if (error) {
    console.log("Geofence Task Error:", error);
    return;
  }

  const { eventType, region } = data;
  console.log("🔵 Event type:", eventType);

  // await Notifications.scheduleNotificationAsync({
  //   content: {
  //     title: "🔵 Event type",
  //     body: `${eventType} (1=Enter, 2=Exit)`,
  //   },
  //   trigger: null,
  // });

    try {
    if (eventType === Location.GeofencingEventType.Exit) {
      let pos = null;
      try {
        pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
      } catch (e) {}

      const exitEvent = {
        lat: pos?.coords.latitude ?? null,    // where the phone really is
        lng: pos?.coords.longitude ?? null,
        centerLat: region.latitude,           // zone centre, for reference only
        centerLng: region.longitude,
        exitTime: Date.now(),
      };
      await AsyncStorage.setItem("pendingAutoPunchOut", JSON.stringify(exitEvent));
    }

    if (eventType === Location.GeofencingEventType.Enter) {
      await AsyncStorage.removeItem("pendingAutoPunchOut");
    }
  } catch (e) {
    console.log("Geofence Task Storage Error:", e);
  }
});