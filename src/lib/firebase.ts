import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBMplTHCnGQ4yciYUXGS_Qtu-XAM0JvrWc",
  authDomain: "epiqu-invoice.firebaseapp.com",
  projectId: "epiqu-invoice",
  storageBucket: "epiqu-invoice.firebasestorage.app",
  messagingSenderId: "495185907192",
  appId: "1:495185907192:web:734a82a396ee7f56e35a0d"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
