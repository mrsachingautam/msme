import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBASRi_efSCCWnpcKu1G9hmPfJVF8qi3UE",
  authDomain: "msme-awards.firebaseapp.com",
  projectId: "msme-awards",
  storageBucket: "msme-awards.firebasestorage.app",
  messagingSenderId: "455753796798",
  appId: "1:455753796798:web:604cbc47ddc537a865a2ef",
  measurementId: "G-J5SW2Y1SNS"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);
export const auth = getAuth(app);