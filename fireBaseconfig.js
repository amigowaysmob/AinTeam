// fireBaseconfig.js
import { getApp, getApps, initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCB7MEQKRhLUw7HMm-fAdc5AEqTeh1scXM",
  authDomain: "ain-emp-app.firebaseapp.com",
  projectId: "ain-emp-app",
  storageBucket: "ain-emp-app.firebasestorage.app",
  messagingSenderId: "826278947185",
  appId: "1:826278947185:web:985dc625d436352ffc6ed0",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;