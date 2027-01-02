import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const ADMIN_APP_NAME = "msme-server";

export function getAdminFirestore() {
  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL?.trim();
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.trim();
  const hasAnyCredential = Boolean(projectId || clientEmail || privateKey);

  if (!hasAnyCredential) return null;
  if (!projectId || !clientEmail || !privateKey) {
    throw new Error("Firebase Admin credentials are incomplete.");
  }

  const existingApp = getApps().find((app) => app.name === ADMIN_APP_NAME);
  const app =
    existingApp ??
    initializeApp(
      {
        credential: cert({
          projectId,
          clientEmail,
          privateKey: privateKey.replace(/\\n/g, "\n"),
        }),
        projectId,
      },
      ADMIN_APP_NAME
    );

  return getFirestore(app);
}
