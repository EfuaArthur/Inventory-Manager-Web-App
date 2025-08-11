import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyB3vo4Wis6jIk0S5q0XKmhaQMaklfLZfUs",
  authDomain: "aba-inventory-manager.firebaseapp.com",
  projectId: "aba-inventory-manager",
  storageBucket: "aba-inventory-manager.firebasestorage.app",
  messagingSenderId: "903553185854",
  appId: "1:903553185854:web:32292f9d41540699f5796f",
  measurementId: "G-DWRFKS5KBF"
};

  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);

export {auth, db};