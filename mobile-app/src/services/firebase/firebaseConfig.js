// import { initializeApp } from "firebase/app";
// import { getAuth } from "firebase/auth";
// import { getFirestore } from "firebase/firestore";

// // Firebase configuration
// const firebaseConfig = {
//   apiKey: "AIzaSyBAQ0wM_6JyNUfRw-PDrMp5Z3WOPl1IaJc",
//   authDomain: "califnco-app-1d92f.firebaseapp.com",
//   projectId: "califnco-app-1d92f",
//   storageBucket: "califnco-app-1d92f.firebasestorage.app",
//   messagingSenderId: "969745801349",
//   appId: "1:969745801349:web:2a21087ec54ed07ab509ec",
// };

// // Initialize Firebase
// const app = initializeApp(firebaseConfig);

// // Initialize Authentication
// export const auth = getAuth(app);
import { initializeApp } from "firebase/app";
import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
} from "firebase/auth";

import { getFirestore } from "firebase/firestore";
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyBAQ0wM_6JyNUfRw-PDrMp5Z3WOPl1IaJc",
  authDomain: "califnco-app-1d92f.firebaseapp.com",
  projectId: "califnco-app-1d92f",
  storageBucket: "califnco-app-1d92f.firebasestorage.app",
  messagingSenderId: "969745801349",
  appId: "1:969745801349:web:2a21087ec54ed07ab509ec",
};

const app = initializeApp(firebaseConfig);
let auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage),
  });
} catch (error) {
  if (error.code === "auth/already-initialized") {
    auth = getAuth(app);
  } else {
    throw error;
  }
}

export { auth };
export const db = getFirestore(app);
