// src/screens/SplashScreen.js

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import * as Calendar from "expo-calendar";
import * as Notifications from "expo-notifications";
import { useEffect, useRef } from "react";
import {
  Alert,
  Animated,
  Easing,
  Platform,
  StyleSheet,
  View,
} from "react-native";
import {
  canScheduleExactAlarms,
  canUseFullScreenIntent,
  openExactAlarmSettings,
  openFullScreenIntentSettings,
} from "react-native-reminder-notifier";
import { useDispatch } from "react-redux";
import { loadStoredLanguage } from "../../app/i18ns";
import { COLORS } from "../../app/resources/colors";
import { hp, wp } from "../../app/resources/dimensions";
import { fetchData } from "./api/Api";
import { setSiteDetails, setTokens } from "./store/store";
export default function SplashScreen() {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0)).current;
 useEffect(() => {
   console.log("STEP 1: Splash mounted");

  startAnimation();

  initializeApp();

  return () => {
    pulseAnim.stopAnimation();
  };
}, []);
  // const initializeApp = async () => {
  //   await requestAllPermissions();
  //   await fnGetToken();
  // };
 const initializeApp = async () => {
  try {
    console.log("SPLASH: Initialization started");

    await fnGetToken();

  } catch (error) {
    console.error("SPLASH INITIALIZATION ERROR:", error);

    navigation.replace("MobileLogin");
  }
};

  const startAnimation = () => {
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 800,
      easing: Easing.out(Easing.exp),
      useNativeDriver: true,
    }).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  };
  const requestAllPermissions = async () => {
    try {
      await requestNotificationPermission();
      // await requestCalendarPermission();
      checkReminderAlertPermissions();
    } catch (error) {
      console.log("Permission Error:", error);
    }
  };
  const requestNotificationPermission = async () => {
    try {
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();

      let finalStatus = existingStatus;

      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== "granted") {
        Alert.alert("Notification permission not granted");
        return;
      }

      // const tokenData = await Notifications.getExpoPushTokenAsync();
      console.log("📱 Expo Push Token:", tokenData.data);
      if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("default", {
          name: "default",
          importance: Notifications.AndroidImportance.MAX,
          sound: "default",
          vibrationPattern: [0, 250, 250, 250],
          enableVibrate: true,
        });
      }
    } catch (error) {
      console.error("Notification Error:", error);
    }
  };
  const requestCalendarPermission = async () => {
    try {
      const { status } = await Calendar.requestCalendarPermissionsAsync();

      if (status !== "granted") {
        Alert.alert("Calendar permission denied");
      }
    } catch (error) {
      console.error("Calendar Error:", error);
    }
  };
  const checkReminderAlertPermissions = () => {
    if (Platform.OS !== "android") return;
    const exactAlarm = canScheduleExactAlarms?.() ?? false;
    const fullScreen = canUseFullScreenIntent?.() ?? false;

    if (!exactAlarm) {
      Alert.alert(
        "Exact Alarm Permission Required",
        "Enable exact alarm permission so scheduled reminder alerts can fire reliably.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Enable",
            onPress: () => {
              openExactAlarmSettings?.();
            },
          },
        ],
      );
      return;
    }

    if (!fullScreen) {
      Alert.alert(
        "Full-Screen Alert Permission Required",
        "Enable full-screen alerts so reminders can open on the locked screen.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Enable",
            onPress: () => {
              openFullScreenIntentSettings?.();
            },
          },
        ],
      );
    }
  };
  // const fnGetToken = async () => {
  //   try {
  //     await loadStoredLanguage();
  //     const tokenResponse = await fetchData(
  //       "app-employee-generate-token",
  //       "POST",
  //     );
  //     console.log("SPLASH: token response", tokenResponse?.text);
  //     if (tokenResponse?.text === "Success") {
  //       dispatch(setTokens(tokenResponse));
  //       const siteDetailsData = await fetchData(
  //         "app-employee-site-settings",
  //         "POST",
  //         {
  //           Authorization: `${tokenResponse?.token}`,
  //         },
  //       );
  //       if (siteDetailsData?.text === "Success") {
  //         if (siteDetailsData?.data?.[0]?.site_mode == "1") {
  //           navigation.replace("MaintainancePage");
  //           return;
  //         }
  //         dispatch(setSiteDetails(siteDetailsData));
  //         const userDataString = await AsyncStorage.getItem("USER_DATA");
  //         const userData = JSON.parse(userDataString);
  //         setTimeout(() => {
  //           if (userData?.data?.[0]?.id || userData?.id || userData?.data?.id) {
  //             navigation.replace("MpinLoginScreen");
  //           } else {
  //             navigation.replace("MobileLogin");
  //           }
  //         }, 1000);
  //       }
  //     } else {
  //       navigation.replace("MobileLogin");
  //     }
  //   } catch (error) {
  //     console.error("Init Error:", error);
  //     navigation.replace("MobileLogin");
  //   }
  // };
  const fnGetToken = async () => {
  try {
    console.log("SPLASH: Loading language");

    await loadStoredLanguage();

    console.log("SPLASH: Generating token");

    const tokenResponse = await fetchData(
      "app-employee-generate-token",
      "POST"
    );

    console.log("SPLASH TOKEN RESPONSE:", tokenResponse);

    if (tokenResponse?.text !== "Success") {
      console.log("SPLASH: Token failed");
      navigation.replace("MobileLogin");
      return;
    }

    dispatch(setTokens(tokenResponse));

    console.log("SPLASH: Fetching site settings");

    const siteDetailsData = await fetchData(
      "app-employee-site-settings",
      "POST",
      {
        Authorization: `${tokenResponse?.token}`,
      }
    );

    console.log("SPLASH SITE RESPONSE:", siteDetailsData);

    if (siteDetailsData?.text !== "Success") {
      console.log("SPLASH: Site settings failed");
      navigation.replace("MobileLogin");
      return;
    }

    if (siteDetailsData?.data?.[0]?.site_mode == "1") {
      navigation.replace("MaintainancePage");
      return;
    }

    dispatch(setSiteDetails(siteDetailsData));

    console.log("SPLASH: Reading user data");

    const userDataString = await AsyncStorage.getItem("USER_DATA");

    let userData = null;

    try {
      userData = userDataString
        ? JSON.parse(userDataString)
        : null;
    } catch (error) {
      console.log("USER_DATA JSON ERROR:", error);
    }

    const isLoggedIn =
      userData?.data?.[0]?.id ||
      userData?.id ||
      userData?.data?.id;

    console.log("SPLASH: Navigation decision:", isLoggedIn);

    // if (isLoggedIn) {
    //   navigation.replace("MpinLoginScreen");
    // } else {
    //   navigation.replace("MobileLogin");
    // }
    if (isLoggedIn) {
  navigation.replace("home");
} else {
  navigation.replace("MobileLogin");
}

  } catch (error) {
    console.error("SPLASH TOKEN ERROR:", error);

    navigation.replace("MobileLogin");
  }
};
  
  const AnimatedDot = ({ delay }) => (
    <Animated.View
      style={[
        styles.dot,
        {
          opacity: pulseAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [0.3, 1],
          }),
          transform: [
            {
              scale: pulseAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.8, 1.2],
              }),
            },
          ],
          marginLeft: delay ? wp(2) : 0,
        },
      ]}
    />
  );
  return (
    <View style={styles.container}>
      <Animated.Image
        // source={require("../../assets/amigowayslogo.jpg")}
        source={require("../../assets/images/ain-app-icon.png")}
      
        style={[styles.logo, { transform: [{ scale: scaleAnim }] }]}
        resizeMode="contain"
      />
      <View style={styles.loader}>
        <AnimatedDot />
        <AnimatedDot delay />
        <AnimatedDot delay />
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  logo: {
    width: wp(90),
    height: hp(45),
    marginBottom: hp(5),
    backgroundColor:"#fff"
  },
  loader: {
    flexDirection: "row",
    marginTop: 10,
  },
  dot: {
    width: wp(3),
    height: wp(3),
    borderRadius: wp(1.5),
    backgroundColor: COLORS.primary,
  },
});
