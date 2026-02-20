import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js"; // <== Agregado

// CONFIGURACIÓN FIREBASE
const firebaseConfig = {
    apiKey: "AIzaSyCE05BhhSf-D1l2FYG8mJekbjdgK0cQZ0o",
    authDomain: "taller-motof.firebaseapp.com",
    projectId: "taller-motof",
    storageBucket: "taller-motof.firebasestorage.app",
    messagingSenderId: "146378833640",
    appId: "1:146378833640:web:c211394fe8acdc6939d35d"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Exportar Firestore y Auth
export const db = getFirestore(app);
export const auth = getAuth(app); // <== MUY IMPORTANTE para login
