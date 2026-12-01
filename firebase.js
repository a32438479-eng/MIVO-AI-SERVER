
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
  getAuth
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  getFirestore
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyCfSBfajxPyLF8ZpPCdHBqdc1rLkBjwcwg",
  authDomain: "smarttools-6d5c0.firebaseapp.com",
  projectId: "smarttools-6d5c0",
  storageBucket: "smarttools-6d5c0.firebasestorage.app",
  messagingSenderId: "1059670191557",
  appId: "1:1059670191557:web:eb5d3dca45714655b4efac"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Authentication
export const auth = getAuth(app);

// Firestore Database
export const db = getFirestore(app);

// Export app
export { app };
