// ============================================================
// DemocracyCraft Crypto — Firebase Configuration
// These keys are PUBLIC and safe to expose in client-side code.
// Security is enforced by Firebase Auth rules + Supabase RLS.
// ============================================================

const firebaseConfig = {
  apiKey: "AIzaSyA-pP3Tzj-aExCNH359_FWus3QH8rUCt4o",
  authDomain: "democracycraft-crypto.firebaseapp.com",
  projectId: "democracycraft-crypto",
  storageBucket: "democracycraft-crypto.firebasestorage.app",
  messagingSenderId: "58961083217",
  appId: "1:58961083217:web:e936db43f98b68ec82f170",
  measurementId: "G-8R3VP5KDX5",
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Auth instance
const firebaseAuth = firebase.auth();

// Google Auth Provider
const googleProvider = new firebase.auth.GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });
