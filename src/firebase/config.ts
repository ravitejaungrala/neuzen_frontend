// src/firebase.ts
import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  RecaptchaVerifier, 
  signInWithPhoneNumber,
  type ApplicationVerifier
} from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAEpE3yhGKGa_ox7xkxHs4BPv---5yAyAo",
  authDomain: "hiregenai-9be5b.firebaseapp.com",
  projectId: "hiregenai-9be5b",
  storageBucket: "hiregenai-9be5b.firebasestorage.app",
  messagingSenderId: "579972825428",
  appId: "1:579972825428:web:cb57c8bf1c54507cb248c1",
  measurementId: "G-CTXZV04C6M"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Configure auth settings
auth.settings.appVerificationDisabledForTesting = false; // Set to false for production

// Enable debug mode in development
if (import.meta.env.DEV) {
  console.log('Firebase initialized with config:', {
    projectId: firebaseConfig.projectId,
    appId: firebaseConfig.appId
  });
}

export { 
  RecaptchaVerifier, 
  signInWithPhoneNumber 
};

// Type declarations
declare global {
  interface Window {
    recaptchaVerifier: ApplicationVerifier | null;
    confirmationResult: any;
    grecaptcha: any;
  }
}