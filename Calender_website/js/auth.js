import { auth, db } from "./firebase.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

export const USER_ROLES = {
  PUBLIC: "public",
  PRESIDENT: "president",
  ADMIN: "admin"
};

const USERS_COLLECTION = "users";
const ADMIN_EMAILS = ["admin@comsats.edu"];

function normalizeRole(role) {
  return role === USER_ROLES.PRESIDENT || role === USER_ROLES.ADMIN ? role : USER_ROLES.PUBLIC;
}

export async function signInUser(email, password) {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  const profile = await ensureUserProfile(credential.user);
  return { user: credential.user, profile };
}

export async function signOutUser() {
  await signOut(auth);
}

export async function createPresidentUser({ email, password, displayName, society }) {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  const profile = {
    uid: credential.user.uid,
    email: credential.user.email,
    displayName: displayName || credential.user.email,
    role: USER_ROLES.PRESIDENT,
    society: society || "",
    createdAt: serverTimestamp()
  };

  await setDoc(doc(db, USERS_COLLECTION, credential.user.uid), profile, { merge: true });
  return { user: credential.user, profile };
}

export async function loadUserProfile(uid) {
  if (!uid) return null;
  const snapshot = await getDoc(doc(db, USERS_COLLECTION, uid));
  return snapshot.exists() ? snapshot.data() : null;
}

export async function ensureUserProfile(user) {
  if (!user) return null;

  const profileRef = doc(db, USERS_COLLECTION, user.uid);
  const snapshot = await getDoc(profileRef);

  if (snapshot.exists()) {
    const existing = snapshot.data();
    return {
      ...existing,
      role: normalizeRole(existing.role)
    };
  }

  const inferredRole = ADMIN_EMAILS.includes(user.email?.toLowerCase()) ? USER_ROLES.ADMIN : USER_ROLES.PUBLIC;
  const profile = {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName || user.email,
    role: inferredRole,
    society: "",
    createdAt: serverTimestamp()
  };

  await setDoc(profileRef, profile, { merge: true });
  return profile;
}

export function observeAuthState(callback) {
  return onAuthStateChanged(auth, async (user) => {
    const profile = await ensureUserProfile(user);
    callback({ user, profile });
  });
}
