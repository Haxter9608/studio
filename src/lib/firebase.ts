// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "south-park-city-clicker",
  "appId": "1:189568161767:web:f782d8de5094871f9b0f42",
  "storageBucket": "south-park-city-clicker.firebasestorage.app",
  "apiKey": "AIzaSyAV61L-rVRxXc1amCjsMfIzNAXadvtEx3s",
  "authDomain": "south-park-city-clicker.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "189568161767"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export { app };
