// // import messaging from "@react-native-firebase/messaging";
// import { registerRootComponent } from "expo";
// import * as Notifications from "expo-notifications";
// import { NativeModules, Platform } from "react-native";
// // import {
// //   canScheduleExactAlarms,
// //   scheduleReminder
// // } from "react-native-reminder-notifier";
// import App from "./App";
// import "./src/tasks/geofenceTask";

// Notifications.setNotificationHandler({
//   handleNotification: async () => ({
//     shouldShowAlert: true,
//     shouldPlaySound: true,
//     shouldSetBadge: true,
//   }),
// });
// const { ReminderNotifierNative } = NativeModules;
// async function setupNotificationChannel() {
//   if (Platform.OS === "android") {
//     await Notifications.setNotificationChannelAsync("alarm-channel-v2", {
//       name: "Alarm Channel",
//       importance: Notifications.AndroidImportance.MAX,
//       sound: "notification_sound",
//       vibrationPattern: [0, 250, 250, 250],
//       lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
//     });
//   }
// }

// export async function ensureOverlayPermission() {
//   if (Platform.OS !== "android") return;
//   const granted = await ReminderNotifierNative.canDrawOverlays();
//   if (!granted) {
//     ReminderNotifierNative.requestOverlayPermission();
//   }
// } 


// export async function showFullScreenReminderNative(title, body, soundName = "tone", isForeground = false) {
//   if (Platform.OS !== "android" || !ReminderNotifierNative) return;

//   if (isForeground) {
//     ReminderNotifierNative.launchFullScreenReminder(title, body, soundName);
//     return;
//   }

//   const locked = await ReminderNotifierNative.isDeviceLocked();

//   if (locked) {
//     // Overlay windows never draw above the keyguard — only an Activity
//     // launched via the notification's full-screen intent (which has
//     // setShowWhenLocked) can appear over a locked screen.
//     const allowed = await ReminderNotifierNative.canUseFullScreenIntent();
//     if (!allowed) ReminderNotifierNative.openFullScreenIntentSettings();
//     ReminderNotifierNative.showFullScreenReminder(title, body, soundName);
//     return;
//   }

//   // Unlocked, screen on, app backgrounded — overlay is the only reliable path here
//   const canOverlay = await ReminderNotifierNative.canDrawOverlays();
//   if (canOverlay) {
//     ReminderNotifierNative.showOverlayReminder(title, body, soundName);
//     return;
//   }

//   const allowed = await ReminderNotifierNative.canUseFullScreenIntent();
//   if (!allowed) ReminderNotifierNative.openFullScreenIntentSettings();
//   ReminderNotifierNative.showFullScreenReminder(title, body, soundName);
// }

// setupNotificationChannel();

// function getReminderContent(remoteMessage) {
//   return {
//     title:
//       remoteMessage?.notification?.title ||
//       remoteMessage?.data?.title ||
//       "Reminder",
//     body:
//       remoteMessage?.notification?.body ||
//       remoteMessage?.data?.body ||
//       "Check your App",
//   };
// }

// /**
//  * Attempts to show the alarm-style reminder via react-native-reminder-notifier.
//  * NOTE: showReminderNow appears to only reliably render its overlay when the
//  * app is in the FOREGROUND — it needs an active UI context. In background /
//  * killed state it can resolve successfully without actually displaying
//  * anything to the user, so callers must not treat `created: true` as proof
//  * something was shown unless this ran in the foreground.
//  */
// // async function createCalendarReminder(remoteMessage) {
// //   try {
// //     const scope = remoteMessage?.data?.scope;
// //     if (scope !== "create_event") {
// //       console.log("Skipping reminder. Scope:", scope);
// //       return false;
// //     }

// //     const { title, body } = getReminderContent(remoteMessage);

// //     if (Platform.OS === "android") {
// //       try {
// //         // await showReminderNow(title, body, "tone", true, 10);
// //         await showFullScreenReminderNative(title, body, "tone");
// //         console.log(" ? Reminder shown immediately");
// //         return true;
// //       } catch (error) {
// //         console.log("❌ showReminderNow failed:", error);
// //       }
// //     }

// //     const reminderId = `alarm-${Date.now()}-${Math.random()}`;

// //     if (Platform.OS === "android" && !canScheduleExactAlarms?.()) {
// //       console.log("Skipping scheduled reminder. Exact alarm permission denied");
// //       return false;
// //     }

// //     console.log("Scheduling reminder:", {
// //       reminderId,
// //       title,
// //       body,
// //     });

// //     await scheduleReminder({
// //       id: reminderId,
// //       title,
// //       description: body,
// //       date: Date.now(),
// //       soundName: "tone",
// //       loopSound: true,
// //       snoozeTime: 10,
// //     });

// //     console.log("? Reminder scheduled successfully");

// //     return true;
// //   } catch (error) {
// //     console.log("❌ scheduleReminder failed:", error);
// //     return false;
// //   }
// // }

// /**
//  * Local notification via expo-notifications — uses alarm-channel-v2, which
//  * carries the custom notification_sound. This is the reliable fallback path
//  * for background/killed delivery, since showReminderNow can't be trusted
//  * there (see note above).
//  */
// async function showNotification(remoteMessage, created) {
//   try {
//     const title =
//       remoteMessage?.notification?.title || remoteMessage?.data?.title || "";

//     const body =
//       remoteMessage?.notification?.body || remoteMessage?.data?.body || "";

//     const shouldOpen = remoteMessage?.data?.openCalendar === "1" && created;

//     await Notifications.scheduleNotificationAsync({
//       content: {
//         title,
//         body,
//         // NOTE: `sound` here is ignored on Android — the actual sound comes
//         // from the channel (alarm-channel-v2) set in `trigger` below. Kept
//         // for iOS, where content.sound IS respected.
//         sound: "notification_sound",
//         data: {
//           ...remoteMessage?.data,
//           openCalendar: shouldOpen,
//         },
//       },
//       trigger: { channelId: "alarm-channel-v2" },
//     });

//     console.log("✅ Notification shown");
//   } catch (error) {
//     console.log("❌ Notification error:", error);
//   }
// }

// /**
//  * Main message handler.
//  *
//  * isForeground is passed explicitly by the caller (onMessage vs
//  * setBackgroundMessageHandler) rather than read from AppState, since
//  * AppState.currentState can be unreliable inside a headless background JS
//  * context.
//  *
//  * Behavior:
//  *  - Foreground + reminder shown (create_event scope) -> that's the only
//  *    notification; skip showNotification to avoid a duplicate/sound clash.
//  *  - Background/killed, OR reminder not shown -> always fall back to
//  *    showNotification so something reliably reaches the user.
//  */
// async function scheduleNativeAlarm(remoteMessage) {
//   try {
//     if (Platform.OS !== "android") return false;
//     if (remoteMessage?.data?.scope !== "create_event") return false;

//     if (!canScheduleExactAlarms?.()) {
//       console.log("Exact alarm permission denied");
//       return false;
//     }

//     const { title, body } = getReminderContent(remoteMessage);

//     await scheduleReminder({
//       id: `alarm-${Date.now()}-${Math.random()}`,
//       title,
//       description: body,
//       date: Date.now() + 1000, // fire ~1s from now
//       soundName: "tone",
//       loopSound: true,
//       snoozeTime: 10,
//     });
//     return true;
//   } catch (e) {
//     console.log("❌ scheduleNativeAlarm failed:", e);
//     return false;
//   }
// }

// async function handleMessage(remoteMessage, isForeground = false) {
//   try {
//     console.log("handleMessage isForeground:", isForeground);

//     if (remoteMessage?.data?.scope !== "create_event") {
//       await showNotification(remoteMessage, false);
//       return;
//     }

//     const { title, body } = getReminderContent(remoteMessage);

//     try {
//       await showFullScreenReminderNative(title, body, "tone", isForeground);
//       console.log("✅ Full-screen reminder triggered");
//     } catch (error) {
//       console.log("❌ showFullScreenReminderNative failed:", error);
//       // fall back so the user still gets something
//       await showNotification(remoteMessage, false);
//     }
//   } catch (error) {
//     console.log("❌ handleMessage error:", error);
//   }
// }

// /**
//  * Foreground messages
//  */
// // messaging().onMessage(async (remoteMessage) => {
// //   console.log("📱 Foreground message received");
// //   await handleMessage(remoteMessage, true);
// // });

// /**
//  * Background / Killed messages
//  */
// // messaging().setBackgroundMessageHandler(async (remoteMessage) => {
// //   console.log("? Background message received");
// //   await handleMessage(remoteMessage, false);
// // });

// /**
//  * Notification click listener
//  */
// Notifications.addNotificationResponseReceivedListener(async (response) => {
//   try {
//     const data = response?.notification?.request?.content?.data || {};

//     console.log("🔔 Notification clicked:", data);

//     // Only trigger full-screen reminder for your alarm-style notifications
//     if (data?.scope === "create_event") {
//       const title = data?.title || "Reminder";
//       const body = data?.body || "Check your App";

//       if (Platform.OS === "android") {
//         try {
//           // This will show the full-screen reminder overlay when the app is
//           // brought to foreground by the tap.
//           // await showReminderNow(title, body, "tone", true, 10);
//           await showFullScreenReminderNative(title, body, "tone");
//           console.log("✅ Full-screen reminder shown on notification tap");
//         } catch (error) {
//           console.log("❌ showReminderNow on tap failed:", error);
//         }
//       }
//     }

//     if (data?.openCalendar) {
//       // openCalendarApp();
//       console.log("Open calendar requested");
//     }
//   } catch (error) {
//     console.log("❌ Notification click error:", error);
//   }
// });

// /**
//  * App entry
//  */
// registerRootComponent(App);

// // import messaging from "@react-native-firebase/messaging";
// // import { registerRootComponent } from "expo";
// // import * as Notifications from "expo-notifications";
// // import { Platform } from "react-native";
// // import {
// //   canScheduleExactAlarms,
// //   scheduleReminder,
// //   showReminderNow,
// // } from "react-native-reminder-notifier";
// // import App from "./App";
// // Notifications.setNotificationHandler({
// //   handleNotification: async () => ({
// //     shouldShowAlert: true,
// //     shouldPlaySound: true,
// //     shouldSetBadge: true,
// //   }),
// // });

// // async function setupNotificationChannel() {
// //   if (Platform.OS === "android") {
// //     await Notifications.setNotificationChannelAsync("alarm-channel", {
// //       name: "Alarm Channel",
// //       importance: Notifications.AndroidImportance.MAX,
// //       sound: "default",
// //       vibrationPattern: [0, 250, 250, 250],
// //       lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
// //     });
// //   }
// // }

// // setupNotificationChannel();
// // function getReminderContent(remoteMessage) {
// //   return {
// //     title:
// //       remoteMessage?.notification?.title ||
// //       remoteMessage?.data?.title ||
// //       "Reminder",
// //     body:
// //       remoteMessage?.notification?.body ||
// //       remoteMessage?.data?.body ||
// //       "Check your App",
// //   };
// // }

// // async function createCalendarReminder(remoteMessage) {
// //   try {
// //     const scope = remoteMessage?.data?.scope;
// //     if (scope !== "create_event") {
// //       console.log("Skipping reminder. Scope:", scope);
// //       return false;
// //     }

// //     const { title, body } = getReminderContent(remoteMessage);

// //     if (Platform.OS === "android") {
// //       try {
// //         await showReminderNow(title, body, "tone", true, 10);
// //         console.log("✅ Reminder shown immediately");
// //         return true;
// //       } catch (error) {
// //         console.log("❌ showReminderNow failed:", error);
// //       }
// //     }

// //     const reminderId = `alarm-${Date.now()}-${Math.random()}`;

// //     if (Platform.OS === "android" && !canScheduleExactAlarms?.()) {
// //       console.log("Skipping scheduled reminder. Exact alarm permission denied");
// //       return false;
// //     }

// //     console.log("Scheduling reminder:", {
// //       reminderId,
// //       title,
// //       body,
// //     });

// //     await scheduleReminder({
// //       id: reminderId,
// //       title,
// //       description: body,
// //       date: Date.now(),
// //       soundName: "tone",
// //       loopSound: true,
// //       snoozeTime: 10,
// //     });

// //     console.log("✅ Reminder scheduled successfully");

// //     return true;
// //   } catch (error) {
// //     console.log("❌ scheduleReminder failed:", error);
// //     return false;
// //   }
// // }

// // /**
// //  * Local notification
// //  */
// // async function showNotification(remoteMessage, created) {
// //   try {
// //     const title =
// //       remoteMessage?.notification?.title || remoteMessage?.data?.title || "";

// //     const body =
// //       remoteMessage?.notification?.body || remoteMessage?.data?.body || "";

// //     const shouldOpen = remoteMessage?.data?.openCalendar === "1" && created;

// //     const id = await Notifications.scheduleNotificationAsync({
// //       content: {
// //         title,
// //         body,
// //         sound: "default",
// //         data: {
// //           ...remoteMessage?.data,
// //           openCalendar: shouldOpen,
// //         },
// //       },
// //       trigger: null,
// //     });

// //     console.log("✅ Notification shown");
// //     return id;
// //   } catch (error) {
// //     console.log("❌ Notification error:", error);
// //   }
// // }

// // /**
// //  * Main message handler
// //  */
// // async function handleMessage(remoteMessage) {
// //   try {
// //     console.log("📩 FCM Message:", JSON.stringify(remoteMessage, null, 2));

// //     const created = await createCalendarReminder(remoteMessage);
// //     await showNotification(remoteMessage, created);
// //   } catch (error) {
// //     console.log("❌ handleMessage error:", error);
// //   }
// // }

// // /**
// //  * Foreground messages
// //  */
// // messaging().onMessage(async (remoteMessage) => {
// //   console.log("📱 Foreground message received");
// //   await handleMessage(remoteMessage);
// // });

// // /**
// //  * Background / Killed messages
// //  */
// // messaging().setBackgroundMessageHandler(async (remoteMessage) => {
// //   console.log("🌙 Background message received");
// //   await handleMessage(remoteMessage);
// // });

// // /**
// //  * Notification click listener
// //  */
// // Notifications.addNotificationResponseReceivedListener((response) => {
// //   try {
// //     const data = response?.notification?.request?.content?.data || {};

// //     console.log("🔔 Notification clicked:", data);

// //     if (data?.openCalendar) {
// //       // openCalendarApp();
// //       console.log("Open calendar requested");
// //     }
// //   } catch (error) {
// //     console.log("❌ Notification click error:", error);
// //   }
// // });

// // /**
// //  * App entry
// //  */
// // registerRootComponent(App);


// import { registerRootComponent } from "expo";
// import { useEffect, useState } from "react";
// import { loadTheme } from "./app/resources/themeLoader";

// function Root() {
//   const [App, setApp] = useState(null);

//   useEffect(() => {
//     loadTheme().finally(() => {
//       // loaded here, after the theme, so styles pick up the new colors
//       const Loaded = require("./App").default;
//       setApp(() => Loaded);
//     });
//   }, []);

//   return App ? <App /> : null;
// }

// registerRootComponent(Root);

import messaging from "@react-native-firebase/messaging";
import { registerRootComponent } from "expo";
import * as Notifications from "expo-notifications";
import { useEffect, useState } from "react";
import { NativeModules, Platform } from "react-native";
import { loadTheme } from "./app/resources/themeLoader";

const { ReminderNotifierNative } = NativeModules;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

async function setupNotificationChannel() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("alarm-channel-v2", {
      name: "Alarm Channel",
      importance: Notifications.AndroidImportance.MAX,
      sound: "default", // custom sound add pannina "notification_sound" nu maathunga
      vibrationPattern: [0, 250, 250, 250],
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    });
  }
}
setupNotificationChannel();

function getReminderContent(remoteMessage) {
  return {
    title:
      remoteMessage?.notification?.title ||
      remoteMessage?.data?.title ||
      "Reminder",
    body:
      remoteMessage?.notification?.body ||
      remoteMessage?.data?.body ||
      "Check your App",
  };
}

// Full-screen reminder: native module irundha matum. Illati false return.
async function showFullScreenReminderNative(title, body, soundName = "tone", isForeground = false) {
  if (Platform.OS !== "android" || !ReminderNotifierNative) return false;

  if (isForeground) {
    ReminderNotifierNative.launchFullScreenReminder(title, body, soundName);
    return true;
  }

  const locked = await ReminderNotifierNative.isDeviceLocked();
  if (locked) {
    const allowed = await ReminderNotifierNative.canUseFullScreenIntent();
    if (!allowed) ReminderNotifierNative.openFullScreenIntentSettings();
    ReminderNotifierNative.showFullScreenReminder(title, body, soundName);
    return true;
  }

  const canOverlay = await ReminderNotifierNative.canDrawOverlays();
  if (canOverlay) {
    ReminderNotifierNative.showOverlayReminder(title, body, soundName);
    return true;
  }

  const allowed = await ReminderNotifierNative.canUseFullScreenIntent();
  if (!allowed) ReminderNotifierNative.openFullScreenIntentSettings();
  ReminderNotifierNative.showFullScreenReminder(title, body, soundName);
  return true;
}

async function showNotification(remoteMessage) {
  try {
    const { title, body } = getReminderContent(remoteMessage);
    await Notifications.scheduleNotificationAsync({
      content: { title, body, data: { ...remoteMessage?.data } },
      trigger: { channelId: "alarm-channel-v2" },
    });
  } catch (error) {
    console.log("Notification error:", error);
  }
}

async function handleMessage(remoteMessage, isForeground = false) {
  try {
    if (remoteMessage?.data?.scope !== "create_event") {
      await showNotification(remoteMessage);
      return;
    }
    const { title, body } = getReminderContent(remoteMessage);
    const shown = await showFullScreenReminderNative(title, body, "tone", isForeground).catch(() => false);
    if (!shown) await showNotification(remoteMessage); // native module illati normal notification
  } catch (error) {
    console.log("handleMessage error:", error);
  }
}

// Top level la register pannanum (Root kulla podakoodaathu)
messaging().onMessage(async (remoteMessage) => {
  await handleMessage(remoteMessage, true);
});

messaging().setBackgroundMessageHandler(async (remoteMessage) => {
  await handleMessage(remoteMessage, false);
});

Notifications.addNotificationResponseReceivedListener((response) => {
  const data = response?.notification?.request?.content?.data || {};
  console.log("Notification clicked:", data);
});

function Root() {
  const [App, setApp] = useState(null);

  useEffect(() => {
    loadTheme().finally(() => {
      const Loaded = require("./App").default;
      setApp(() => Loaded);
    });
  }, []);

  // Notification permission (Android 13+) and FCM token
  useEffect(() => {
    (async () => {
      try {
        await Notifications.requestPermissionsAsync();
        const token = await messaging().getToken();
        console.log("FCM token:", token);
        // TODO: indha token ah backend ku anuppunga
      } catch (e) {
        console.log("FCM token error:", e);
      }
    })();
  }, []);

  return App ? <App /> : null;
}

registerRootComponent(Root);