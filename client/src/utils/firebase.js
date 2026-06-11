

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import {getAuth, GoogleAuthProvider} from "firebase/auth";
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "interviewiq-e969e.firebaseapp.com",
  projectId: "interviewiq-e969e",
  storageBucket: "interviewiq-e969e.firebasestorage.app",
  messagingSenderId: "490602297612",
  appId: "1:490602297612:web:1bacae2d19797286287129"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const provider= new GoogleAuthProvider

export {auth , provider};