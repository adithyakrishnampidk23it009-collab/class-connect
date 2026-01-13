// firebaseConfig.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyB5ASSpyaV2C9WRkmlGyAg-TSSF-dBqk8k",
  authDomain: "class-connect-bbf80.firebaseapp.com",
  projectId: "class-connect-bbf80",
  storageBucket: "class-connect-bbf80.appspot.com",
  messagingSenderId: "90373690848",
  appId: "1:90373690848:web:6377a149e8b0cac995c785",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// ✅ THIS WAS MISSING
export const auth = getAuth(app);
