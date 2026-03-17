import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";
import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import "firebase/compat/firestore";

const config = {
  apiKey: "AIzaSyB-3EGX8ZKI1P7Q7vhqb_D1NQlGs24gILI",
  authDomain: "my-life-saver-53caa.firebaseapp.com",
  projectId: "my-life-saver-53caa",
  storageBucket: "my-life-saver-53caa.firebasestorage.app",
  messagingSenderId: "255392478615",
  appId: "1:255392478615:web:451e1c648b5686b037c0d2",
  measurementId: "G-K03TEMS19C",
};

const m_app = initializeApp(config);

const app = firebase.initializeApp(config);

const db = firebase.firestore();

const m_db = getFirestore(m_app);
const realDb = getDatabase(m_app);

export { db, firebase, realDb, m_db, m_app };
