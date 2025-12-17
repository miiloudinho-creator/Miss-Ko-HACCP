import { collection, doc, getDoc, getDocs, query, orderBy, where, setDoc, addDoc, updateDoc, deleteDoc, serverTimestamp, Timestamp } from "firebase/firestore";
import { db, ORG_ID } from "./firebase";
import type { User } from "firebase/auth";

export type Role = "admin" | "staff";
export type UserProfile = { uid: string; email: string; displayName: string; role: Role; createdAt?: any; lastLoginAt?: any; };

export function orgPath(...parts: string[]) { return ["orgs", ORG_ID, ...parts].join("/"); }

export async function ensureUserProfile(user: User) {
  const ref = doc(db, orgPath("users", user.uid));
  const snap = await getDoc(ref);
  const bootstrap = (process.env.NEXT_PUBLIC_BOOTSTRAP_ADMIN_EMAIL || "").toLowerCase();
  if (!snap.exists()) {
    const role: Role = user.email?.toLowerCase() === bootstrap ? "admin" : "staff";
    const profile: UserProfile = {
      uid: user.uid,
      email: user.email || "",
      displayName: user.displayName || (user.email || "").split("@")[0] || "Utilisateur",
      role,
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
    };
    await setDoc(ref, profile, { merge: true });
    return profile;
  }
  await updateDoc(ref, { lastLoginAt: serverTimestamp() });
  return snap.data() as UserProfile;
}

export async function listDocs<T>(col: string, opts?: { orderByField?: string }) {
  const ref = collection(db, orgPath(col));
  const clauses: any[] = [];
  if (opts?.orderByField) clauses.push(orderBy(opts.orderByField, "desc"));
  const q = query(ref, ...clauses);
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...(d.data() as any) })) as T[];
}

export async function addToCollection(col: string, payload: any) {
  const ref = collection(db, orgPath(col));
  const docRef = await addDoc(ref, payload);
  return docRef.id;
}
export async function updateInCollection(col: string, id: string, payload: any) {
  await updateDoc(doc(db, orgPath(col, id)), payload);
}
export async function deleteFromCollection(col: string, id: string) {
  await deleteDoc(doc(db, orgPath(col, id)));
}
export function nowTs(){ return Timestamp.now(); }
