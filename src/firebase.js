import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDkmDEUJdE-pEukX7C0YiHGhVxiOcA4Ogw",
  authDomain: "language-learning-app-c6c72.firebaseapp.com",
  projectId: "language-learning-app-c6c72",
  storageBucket: "language-learning-app-c6c72.firebasestorage.app",
  messagingSenderId: "671131453328",
  appId: "1:671131453328:web:41a53e9e5c94c63278d515"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);