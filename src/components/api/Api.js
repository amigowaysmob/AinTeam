// export const BASE_URL = "https://billing.sonasanchay.com/api/?url=";
// export const BASE_URL="https://billing.aingoldwallet.com/api/?url="
 export const BASE_URL="https://billing.aingoldwallet.ae/api/?url="
// export const BASE_URL = "https://kasjewellery.com/";
const Live_URL = "https://kasjewellery.com/";
// https://kasjewellery.org/api/?url=app-employee-site-settings
import AsyncStorage from "@react-native-async-storage/async-storage";
import { navigationRef } from "../navigation/RootNavigation";

let sessionToken = null;
const LOGIN_ENDPOINTS = new Set([
  "app-employee-login",
  "app-employee-login-mpin",
  "app-employee-login-create-mpin",
  "app-employee-forgot-mpin",
  "app-employee-generate-token",
]);

const extractSessionToken = (responseBody) => {
  if (!responseBody || typeof responseBody !== "object") return null;
  return (
    responseBody.session_token ||
    responseBody.sessionToken ||
    responseBody.token ||
    responseBody?.data?.session_token ||
    responseBody?.data?.sessionToken ||
    responseBody?.data?.token ||
    null
  );
};

export const setSessionToken = async (token) => {
  sessionToken = token || null;
  if (token) {
    try {
      await AsyncStorage.setItem("SESSION_TOKEN", token);
    } catch (e) {
      console.warn("Failed to persist session token", e);
    }
  } else {
    try {
      await AsyncStorage.removeItem("SESSION_TOKEN");
    } catch (e) {
      console.warn("Failed to remove session token", e);
    }
  }
};

export const getSessionToken = async () => {
  if (sessionToken) return sessionToken;
  try {
    const token = await AsyncStorage.getItem("SESSION_TOKEN");
    sessionToken = token || null;
    return sessionToken;
  } catch (e) {
    console.warn("Failed to read session token", e);
    return null;
  }
};

export const clearAuth = async () => {
  sessionToken = null;
  try {
    await AsyncStorage.multiRemove([
      "SESSION_TOKEN",
      "USER_DATA",
      "isLoggedIn",
      "IS_LOGGED_IN",
      "profile",
      "hasAccount",
      "USER_ID",
    ]);
  } catch (e) {
    console.warn("Failed to clear auth storage", e);
  }

  if (navigationRef.isReady()) {
    navigationRef.reset({
      index: 0,
      routes: [{ name: "MobileLogin" }],
    });
  } else {
    console.warn("Navigation ref is not ready to reset to login");
  }
};

export const fetchData = async (
  endpoint,
  method = "POST",
  body = null,
  headers = {},
) => {
  const url = `${BASE_URL}${endpoint}`;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  // ensure we have the session token (from memory or storage)
  const token = await getSessionToken();
  const isLoginRequest = LOGIN_ENDPOINTS.has(endpoint);

  const defaultHeaders = isFormData
    ? {
        ...headers,
        ...(!isLoginRequest && token ? { "x-session-token": token } : {}),
      }
    : {
        "Content-Type": "application/json",
        ...headers,
        ...(!isLoginRequest && token ? { "x-session-token": token } : {}),
      };

  console.log(`🔗 Fetching: ${url} with method: ${method} and body:`, body);
  try {
    const response = await fetch(url, {
      method,
      headers: defaultHeaders,
      body: body ? (isFormData ? body : JSON.stringify(body)) : null,
    });

    const rawText = await response.text();
    let jsonData = null;
    try {
      jsonData = rawText ? JSON.parse(rawText) : null;
    } catch (e) {
      jsonData = null;
    }

    const shouldForceLogout =
      (jsonData && (jsonData.force_logout || jsonData.forceLogout)) ||
      response.status === 401;

    if (shouldForceLogout && !isLoginRequest) {
      await clearAuth();
      const message =
        (jsonData && (jsonData.message || jsonData.msg)) ||
        "Session expired. Please log in again.";
      throw new Error(message);
    }

    if (!response.ok) {
      if (response.status === 401 && isLoginRequest) {
        // allow login to proceed normally if the login endpoint itself returns 401
      } else {
        throw new Error(`HTTP ${response.status}: ${rawText}`);
      }
    }

    // If response returns a session token, persist it
    const responseToken = extractSessionToken(jsonData);
    if (responseToken) {
      await setSessionToken(String(responseToken));
    }

    return jsonData;
  } catch (error) {
    console.error("fetchData Error:", error);
    throw error;
  }
};
