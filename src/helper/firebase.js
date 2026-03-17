  import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getMessaging } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyB-3EGX8ZKI1P7Q7vhqb_D1NQlGs24gILI",
  authDomain: "my-life-saver-53caa.firebaseapp.com",
  projectId: "my-life-saver-53caa",
  storageBucket: "my-life-saver-53caa.firebasestorage.app",
  messagingSenderId: "255392478615",
  appId: "1:255392478615:web:451e1c648b5686b037c0d2",
  measurementId: "G-K03TEMS19C",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

let analytics = null;
if (typeof window !== "undefined") {
  try {
    analytics = getAnalytics(app);
  } catch (e) {
    console.warn("Firebase Analytics not available.", e);
  }
}

let messaging = null;
if ("serviceWorker" in navigator && "PushManager" in window) {
  try {
    messaging = getMessaging(app);
  } catch (e) {
    console.warn("Push messaging is not supported in this browser.", e);
  }
}

export { app, auth, analytics, messaging };
