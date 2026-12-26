// This project ID is the address of the team's existing database. Renaming it would disconnect the app.
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyCyZqBVC-6M5iaDc7XGAvYZLHRld9zeYks",
    authDomain: "evora-102fe.firebaseapp.com",
    projectId: "evora-102fe",
    storageBucket: "evora-102fe.firebasestorage.app",
    messagingSenderId: "175874307776",
    appId: "1:175874307776:web:535c0984451df688189f25"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);