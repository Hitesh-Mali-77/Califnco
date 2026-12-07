import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBAQ0wM_6JyNUfRw-PDrMp5Z3WOPl1IaJc",
  authDomain: "califnco-app-1d92f.firebaseapp.com",
  projectId: "califnco-app-1d92f",
  storageBucket: "califnco-app-1d92f.firebasestorage.app",
  messagingSenderId: "969745801349",
  appId: "1:969745801349:web:2a21087ec54ed07ab509ec",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
