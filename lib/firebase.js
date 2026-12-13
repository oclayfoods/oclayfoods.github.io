// Firebase (feedback form). Loaded only when someone submits feedback.
const firebaseConfig = {
  apiKey: "AIzaSyDu4ZhQdxrnI0DVuEJfxfwghAPJeabEgRs",
  authDomain: "oclay-feedback.firebaseapp.com",
  projectId: "oclay-feedback",
  storageBucket: "oclay-feedback.firebasestorage.app",
  messagingSenderId: "909802406072",
  appId: "1:909802406072:web:84d46adebc7983c05c744d",
};

export async function saveFeedback(data) {
  const [{ initializeApp, getApps }, { getFirestore, collection, addDoc }] = await Promise.all([
    import("firebase/app"),
    import("firebase/firestore"),
  ]);
  const app = getApps()[0] || initializeApp(firebaseConfig);
  await addDoc(collection(getFirestore(app), "feedbacks"), { ...data, createdAt: new Date() });
}
