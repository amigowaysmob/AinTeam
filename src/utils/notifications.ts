import notifee, { AndroidImportance } from "@notifee/react-native";

const CHANNEL_ID = "default_custom_sound"; // bump this if you ever change the sound file later

export async function setupNotificationChannel() {
  await notifee.createChannel({
    id: CHANNEL_ID,
    name: "Notifications",
    sound: "notification_sound", // filename WITHOUT extension
    importance: AndroidImportance.HIGH,
  });
}

export async function displayNotification(remoteMessage: any) {
  await notifee.displayNotification({
    title: remoteMessage.notification?.title ?? remoteMessage.data?.title,
    body: remoteMessage.notification?.body ?? remoteMessage.data?.body,
    android: {
      channelId: CHANNEL_ID,
      sound: "notification_sound",
      smallIcon: "ic_notification", // optional, only if you have a custom icon in drawable
      pressAction: { id: "default" },
    },
  });
}

export function setupMessageHandlers() {
  // Foreground messages
  // messaging().onMessage(async (remoteMessage) => {
  //   await displayNotification(remoteMessage);
  // });
  // Background / killed state
  // messaging().setBackgroundMessageHandler(async (remoteMessage) => {
  //   await displayNotification(remoteMessage);
  // });
}
