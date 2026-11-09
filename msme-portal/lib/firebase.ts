import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBS5mRci30auVJIXbbE_zuvmqPh1jN0HWI",
  authDomain: "msme-awards.firebaseapp.com",
  projectId: "msme-awards",
  storageBucket: "msme-awards.firebasestorage.app",
  messagingSenderId: "455753796798",
  appId: "1:455753796798:web:0131015ee8fb3a8765a2ef",
  measurementId: "G-BCPQ6D2J06"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);