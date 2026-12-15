// import {
//   Poppins_100Thin,
//   Poppins_100Thin_Italic,
//   Poppins_200ExtraLight,
//   Poppins_200ExtraLight_Italic,
//   Poppins_300Light,
//   Poppins_300Light_Italic,
//   Poppins_400Regular,
//   Poppins_400Regular_Italic,
//   Poppins_500Medium,
//   Poppins_500Medium_Italic,
//   Poppins_600SemiBold,
//   Poppins_600SemiBold_Italic,
//   Poppins_700Bold,
//   Poppins_700Bold_Italic,
//   Poppins_800ExtraBold,
//   Poppins_800ExtraBold_Italic,
//   Poppins_900Black,
//   Poppins_900Black_Italic,
//   useFonts,
// } from "@expo-google-fonts/poppins";
// import NetInfo from "@react-native-community/netinfo";
// import {
//   NavigationContainer,
// } from "@react-navigation/native";
// import * as Notifications from "expo-notifications";
// import { useEffect, useRef, useState } from "react";
// import {
//   Linking,
//   Modal,
//   Platform,
//   StatusBar,
//   StyleSheet,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   useColorScheme,
//   View,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import VersionCheck from "react-native-version-check";
// import { Provider, useSelector } from "react-redux";
// import { COLORS } from "./app/resources/colors";
// import { hp } from "./app/resources/dimensions";
// import { ToastProvider } from "./constants/ToastContext";
// import NoInternetScreen from "./NoInternetScreen";
// import { navigate, navigationRef } from "./src/components/navigation/RootNavigation";
// import StackNavi from "./src/components/navigation/StackNavi";
// import ServerDownScreen from "./src/components/ServerDown";
// import { store } from "./src/components/store/store";
// /* 🔔 SHOW NOTIFICATION EVEN IN FOREGROUND */
// Notifications.setNotificationHandler({
//   handleNotification: async () => ({
//     shouldShowAlert: true,
//     shouldPlaySound: true,
//     shouldSetBadge: false,
//   }),
// });
//   function AppContent({isConnected, onRetry}) {
//     const serverDown = useSelector((state) => state?.auth?.serverDown);

//     if (serverDown) {
//       return <ServerDownScreen />;
//     }

//     if (!isConnected) {
//       return <NoInternetScreen onRetry={onRetry} />;
//     }

//     return (
//       <ToastProvider>
//         <NavigationContainer ref={navigationRef}>
//           <StackNavi />
//         </NavigationContainer>
//       </ToastProvider>
//     );
//   }


// export default function App() {
//   const [isConnected, setIsConnected] = useState(true);
//   const [visible, setVisible] = useState(false);
//   const [currentVersion, setCurrentVersion] = useState("");
//   const [latestVersion, setLatestVersion] = useState("");
//   const notificationListener = useRef(null);
//   const responseListener = useRef(null);
//   const colorScheme = useColorScheme(); // 'dark' or 'light'

//   /** 🔤 Fonts */
//   const [fontsLoaded] = useFonts({
//     Poppins_100Thin,
//     Poppins_100Thin_Italic,
//     Poppins_200ExtraLight,
//     Poppins_200ExtraLight_Italic,
//     Poppins_300Light,
//     Poppins_300Light_Italic,
//     Poppins_400Regular,
//     Poppins_400Regular_Italic,
//     Poppins_500Medium,
//     Poppins_500Medium_Italic,
//     Poppins_600SemiBold,
//     Poppins_600SemiBold_Italic,
//     Poppins_700Bold,
//     Poppins_700Bold_Italic,
//     Poppins_800ExtraBold,
//     Poppins_800ExtraBold_Italic,
//     Poppins_900Black,
//     Poppins_900Black_Italic,
//   });
//   /** 🌐 Network listener */
//   useEffect(() => {
//     const unsubscribe = NetInfo.addEventListener((state) => {
//       setIsConnected(state.isConnected);
//     });
//     return unsubscribe;
//   }, []);

//   /** 🔄 Version Check */
//   useEffect(() => {
//     checkVersion();
//   }, []);


//   useEffect(() => {
//     const checkInitialNotification = async () => {
//       const response = await Notifications.getLastNotificationResponseAsync();
//       if (response) {
//         console.log("📌 Initial notification response:", response);
//         const notification = response.notification;
//         const title = notification.request.content.title;
//         const body = notification.request.content.body;
//         const data = notification.request.content.data;
//         console.log("📌 Title:", title);
//         console.log("📌 Body:", body);
//         console.log("📌 Data:", data);
//         if (data?.task_id) {
//           navigate("TaskDetails", {
//             taskId: data.task_id,
//             notificationTitle: title,
//             notificationBody: body,
//           });
//         }
//       }
//     };
//     checkInitialNotification();
//   }, []);

//   const checkVersion = async () => {
//     try {
//       const latest = await VersionCheck.getLatestVersion();
//       const current = VersionCheck.getCurrentVersion();

//       setCurrentVersion(current);
//       setLatestVersion(latest);

//       if (isUpdateAvailable(current, latest)) {
//         setVisible(true);
//       }
//     } catch (error) {
//       console.log("Version check failed:", error);
//     }
//   };

//   const isUpdateAvailable = (current, latest) => {
//     const c = current.split(".").map(Number);
//     const l = latest.split(".").map(Number);
//     for (let i = 0; i < Math.max(c.length, l.length); i++) {
//       const curr = c[i] || 0;
//       const lat = l[i] || 0;
//       if (lat > curr) return true;
//       if (lat < curr) return false;
//     }
//     return false;
//   };

//   const goToStore = () => {
//     const url =
//       Platform.OS === "android"
//         ? `market://details?id=${VersionCheck.getPackageName()}`
//         : `itms-apps://apps.apple.com/app/idYOUR_APP_ID`; // Replace with real App Store ID
//     Linking.openURL(url).catch((err) =>
//       console.error("Failed to open store:", err),
//     );
//   };

//   if (!fontsLoaded) return null;
//   Text.defaultProps = Text.defaultProps || {};
//   Text.defaultProps.allowFontScaling = false;
//   TextInput.defaultProps = TextInput.defaultProps || {};
//   TextInput.defaultProps.allowFontScaling = false;

//   return (
//     <Provider store={store}>
//       <SafeAreaView
//         style={{
//           flex: 1,
//           backgroundColor: colorScheme === "dark" ? COLORS?.white : "#fff",
//         }}>
//         <StatusBar
//           barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
//           backgroundColor={colorScheme === "dark" ? "#000" : "#fff"}
//         />
//         <AppContent
//           isConnected={isConnected}
//           onRetry={() => {
//             NetInfo.fetch().then((state) => {
//               setIsConnected(state.isConnected);
//             });
//           }}
//         />
//         <Modal transparent visible={visible} animationType="fade">
//           <View style={styles.overlay}>
//             <View style={styles.modal}>
//               <Text style={styles.title}>New Version Available</Text>
//               <Text style={styles.text}>Latest: {latestVersion}</Text>
//               <TouchableOpacity style={styles.button} onPress={goToStore}>
//                 <Text style={styles.buttonText}>Update Now</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </Modal>
//       </SafeAreaView>
//     </Provider>
//   );
// }
// /* 🔑 REGISTER FOR EXPO PUSH */
// const styles = StyleSheet.create({
//   centerContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: COLORS?.primary,
//     padding: 20,
//   },
//   box: {
//     width: "100%",
//     maxWidth: 320,
//     padding: hp(5),
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: "#FF4D4D",
//     backgroundColor: "#FFF1F1",
//     alignItems: "center",
//   },
//   title: {
//     fontFamily: "Poppins_600SemiBold",
//     fontSize: 16,
//     color: "#D8000C",
//     textAlign: "center",
//   },
//   subtitle: {
//     fontFamily: "Poppins_400Regular",
//     fontSize: 13,
//     color: "#333",
//     textAlign: "center",
//   },
//   overlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.6)",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   modal: {
//     width: "80%",
//     backgroundColor: "#fff",
//     padding: 20,
//     borderRadius: 12,
//     alignItems: "center",
//   },
//   text: {
//     fontFamily: "Poppins_400Regular",
//     fontSize: 14,
//     marginVertical: 2,
//     color: "#333",
//   },
//   button: {
//     marginTop: 15,
//     backgroundColor: COLORS.primary,
//     paddingVertical: 10,
//     paddingHorizontal: 30,
//     borderRadius: 5,
//   },
//   buttonText: {
//     fontFamily: "Poppins_500Medium",
//     color: "#fff",
//     fontSize: 16,
//   },
// });



import {
  Poppins_100Thin,
  Poppins_100Thin_Italic,
  Poppins_200ExtraLight,
  Poppins_200ExtraLight_Italic,
  Poppins_300Light,
  Poppins_300Light_Italic,
  Poppins_400Regular,
  Poppins_400Regular_Italic,
  Poppins_500Medium,
  Poppins_500Medium_Italic,
  Poppins_600SemiBold,
  Poppins_600SemiBold_Italic,
  Poppins_700Bold,
  Poppins_700Bold_Italic,
  Poppins_800ExtraBold,
  Poppins_800ExtraBold_Italic,
  Poppins_900Black,
  Poppins_900Black_Italic,
  useFonts,
} from "@expo-google-fonts/poppins";
import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";
import { NavigationContainer } from "@react-navigation/native";
import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { useEffect, useState } from "react";
import {
  Linking,
  Modal,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import VersionCheck from "react-native-version-check";
import { Provider, useDispatch, useSelector } from "react-redux";
import { COLORS } from "./app/resources/colors";
import { ToastProvider } from "./constants/ToastContext";
import NoInternetScreen from "./NoInternetScreen";
import { navigate, navigationRef } from "./src/components/navigation/RootNavigation";
import StackNavi from "./src/components/navigation/StackNavi";
import ServerDownScreen from "./src/components/ServerDown";
import { setProfileDetails, store } from "./src/components/store/store";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// function AppContent({ isConnected, onRetry }) {
//   const dispatch = useDispatch();
//   const serverDown = useSelector((state) => state?.auth?.serverDown);
//   const [authReady, setAuthReady] = useState(false);

  // useEffect(() => {
  //   (async () => {
  //     try {
  //       const token = await AsyncStorage.getItem("token");   // use the SAME key as your login
  //       const profile = await AsyncStorage.getItem("profile"); // only if your login saves it
  //       if (token) {
  //         dispatch(setTokens(token));
  //         if (profile) dispatch(updateProfile(JSON.parse(profile)));
  //       }
  //     } catch (e) {
  //       console.log("Auth restore failed:", e?.message);
  //     } finally {
  //       setAuthReady(true);
  //     }
  //   })();
  // }, []);

//   useEffect(() => {
//   (async () => {
//     try {
//       const userData = await AsyncStorage.getItem("USER_DATA");
//       const token = await AsyncStorage.getItem("token");

//       if (userData) dispatch(setProfileDetails(JSON.parse(userData)));
//       if (token) dispatch(setTokens(token));
//     } catch (e) {
//       console.log("Auth restore failed:", e?.message);
//     } finally {
//       setAuthReady(true);
//     }
//   })();
// }, []);

//   if (serverDown) return <ServerDownScreen />;
//   if (!isConnected) return <NoInternetScreen onRetry={onRetry} />;
//   if (!authReady) return null;

//   return (
//     <ToastProvider>
//       <NavigationContainer ref={navigationRef}>
//         <StackNavi />
//       </NavigationContainer>
//     </ToastProvider>
//   );
// }

function AppContent({ isConnected, onRetry }) {
  const dispatch = useDispatch();
  const serverDown = useSelector((state) => state?.auth?.serverDown);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    let isActive = true;

    const restoreProfile = async () => {
      try {
        const userData = await AsyncStorage.getItem("USER_DATA");
        if (userData) {
          dispatch(setProfileDetails(JSON.parse(userData)));
        }
      } catch (error) {
        console.error("Auth restore failed:", error);
      } finally {
        if (isActive) setAuthReady(true);
      }
    };

    restoreProfile();

    return () => {
      isActive = false;
    };
  }, [dispatch]);

  if (serverDown) return <ServerDownScreen />;
  if (!isConnected) return <NoInternetScreen onRetry={onRetry} />;
  if (!authReady) return null;

  return (
    <ToastProvider>
      <NavigationContainer ref={navigationRef}>
        <StackNavi />
      </NavigationContainer>
    </ToastProvider>
  );
}
export default function App() {
  const [isConnected, setIsConnected] = useState(true);
  const [visible, setVisible] = useState(false);
  const [latestVersion, setLatestVersion] = useState("");
  const colorScheme = useColorScheme();

  const [fontsLoaded] = useFonts({
    Poppins_100Thin,
    Poppins_100Thin_Italic,
    Poppins_200ExtraLight,
    Poppins_200ExtraLight_Italic,
    Poppins_300Light,
    Poppins_300Light_Italic,
    Poppins_400Regular,
    Poppins_400Regular_Italic,
    Poppins_500Medium,
    Poppins_500Medium_Italic,
    Poppins_600SemiBold,
    Poppins_600SemiBold_Italic,
    Poppins_700Bold,
    Poppins_700Bold_Italic,
    Poppins_800ExtraBold,
    Poppins_800ExtraBold_Italic,
    Poppins_900Black,
    Poppins_900Black_Italic,
  });
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    checkVersion();
  }, []);

  useEffect(() => {
    const checkInitialNotification = async () => {
      const response = await Notifications.getLastNotificationResponseAsync();
      if (response) {
        const notification = response.notification;
        const title = notification.request.content.title;
        const body = notification.request.content.body;
        const data = notification.request.content.data;
        if (data?.task_id) {
          navigate("TaskDetails", {
            taskId: data.task_id,
            notificationTitle: title,
            notificationBody: body,
          });
        }
      }
    };
    checkInitialNotification();
  }, []);

const checkVersion = async () => {
  if (__DEV__) return; // skip in development builds

  try {
    const latest = await VersionCheck.getLatestVersion({
      provider: Platform.OS === "ios" ? "appStore" : "playStore",
    });
    const current = VersionCheck.getCurrentVersion();

    if (!latest || !current) return; // store page not found, skip silently

    setLatestVersion(latest);
    if (isUpdateAvailable(current, latest)) setVisible(true);
  } catch (error) {
    console.log("Version check failed:", error?.message);
  }
};

const isUpdateAvailable = (current, latest) => {
  if (!current || !latest) return false;
  const c = String(current).split(".").map(Number);
  const l = String(latest).split(".").map(Number);
  for (let i = 0; i < Math.max(c.length, l.length); i++) {
    const curr = c[i] || 0;
    const lat = l[i] || 0;
    if (lat > curr) return true;
    if (lat < curr) return false;
  }
  return false;
};

  const goToStore = () => {
    const appStoreId = Constants.expoConfig?.extra?.appStoreId;
    const url = Platform.OS === "android"
      ? `market://details?id=${VersionCheck.getPackageName()}`
      : appStoreId
        ? `itms-apps://apps.apple.com/app/id${appStoreId}`
        : "itms-apps://apps.apple.com/";
    Linking.openURL(url).catch((err) =>
      console.error("Failed to open store:", err),
    );
  };

  if (!fontsLoaded) return null;


  return (
    <Provider store={store}>
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: colorScheme === "dark" ? COLORS?.white : "#fff",
        }}>
        <StatusBar
          barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
          backgroundColor={colorScheme === "dark" ? "#000" : "#fff"}
        />
        <AppContent
          isConnected={isConnected}
          onRetry={() => {
            NetInfo.fetch().then((state) => {
              setIsConnected(state.isConnected);
            });
          }}
        />
        <Modal transparent visible={visible} animationType="fade">
          <View style={styles.overlay}>
            <View style={styles.modal}>
              <Text style={styles.title}>New Version Available</Text>
              <Text style={styles.text}>Latest: {latestVersion}</Text>
              <TouchableOpacity style={styles.button} onPress={goToStore}>
                <Text style={styles.buttonText}>Update Now</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </Provider>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 16,
    color: "#D8000C",
    textAlign: "center",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    width: "80%",
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
  },
  text: {
    fontFamily: "Poppins_400Regular",
    fontSize: 14,
    marginVertical: 2,
    color: "#333",
  },
  button: {
    marginTop: 15,
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 5,
  },
  buttonText: {
    fontFamily: "Poppins_500Medium",
    color: "#fff",
    fontSize: 16,
  },
});
