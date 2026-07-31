// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD86VRVNe1H-QHRIWmIEY7ndY_XKEFCJJw",
  authDomain: "easy-hair-71e29.firebaseapp.com",
  projectId: "easy-hair-71e29",
  storageBucket: "easy-hair-71e29.firebasestorage.app",
  messagingSenderId: "688853309870",
  appId: "1:688853309870:web:cbd5f3f218bf47a04e503f",
  measurementId: "G-YKWXY35E1Z"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const analytics = getAnalytics(app);
