import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyD-CUABd1r7Z3Zu-BvZhT9pDDTKtQjxNwc",
  authDomain: "akashmrdesign.firebaseapp.com",
  projectId: "akashmrdesign",
  storageBucket: "akashmrdesign.firebasestorage.app",
  messagingSenderId: "244061817659",
  appId: "1:244061817659:web:9d1b2a05c2f38d4e4d451e",
  measurementId: "G-W90QEBW4GD"
};

// Initialize Firebase (SSR-safe singleton setup)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { app, db };
