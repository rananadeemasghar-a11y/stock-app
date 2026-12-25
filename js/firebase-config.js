// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCmLarHOwWSH_x1Tw4ZInS9B259d_fvZ5s",
  authDomain: "stockflow-b57a7.firebaseapp.com",
  projectId: "stockflow-b57a7",
  storageBucket: "stockflow-b57a7.firebasestorage.app",
  messagingSenderId: "171561348134",
  appId: "1:171561348134:web:fbcbebde33f07e7f618ae7",
  measurementId: "G-Z6FYV5E26Y"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
