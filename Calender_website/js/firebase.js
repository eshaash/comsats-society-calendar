import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyB2qO_LBaRryYcykiZ4Z2qAjR9vtwKHmuE",
  authDomain: "comsats-event-management.firebaseapp.com",
  projectId: "comsats-event-management",
  storageBucket: "comsats-event-management.firebasestorage.app",
  messagingSenderId: "384098287220",
  appId: "1:384098287220:web:e263f018d5a3226bb31b21"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);