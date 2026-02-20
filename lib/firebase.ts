import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';

// Check if we have valid environment variables
const apiKey = process.env.FIREBASE_API_KEY;
// We consider it mock mode if the key is missing or is the placeholder
export const isMockMode = !apiKey || apiKey === "AIzaSyD-YOUR-KEY-HERE" || apiKey.includes("YOUR-KEY");

let app;
let auth: firebase.auth.Auth;
let db: firebase.firestore.Firestore;

if (!isMockMode) {
  const firebaseConfig = {
    apiKey: process.env.FIREBASE_API_KEY,
    authDomain: process.env.FIREBASE_AUTH_DOMAIN,
    projectId: process.env.FIREBASE_PROJECT_ID,
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.FIREBASE_APP_ID
  };

  try {
    if (!firebase.apps.length) {
        app = firebase.initializeApp(firebaseConfig);
    } else {
        app = firebase.app();
    }
    auth = firebase.auth();
    db = firebase.firestore();
  } catch (error) {
    console.warn("Firebase initialization failed, falling back to mock mode.", error);
    // Fallback if config is technically present but invalid
    app = null;
    // @ts-ignore
    auth = null;
    // @ts-ignore
    db = null;
  }
} else {
  console.log("%c MindWell Running in DEMO/MOCK Mode (No Firebase Keys detected) ", "background: #222; color: #bada55");
}

export { auth, db };