import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  User as FirebaseAuthUser,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocFromServer,
  getDocs,
  query,
  where,
  updateDoc,
  orderBy,
  limit,
  onSnapshot,
  runTransaction,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { User, CalloutRequest, ChatMessage, CocRequest } from '../types';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

// Initialize Firebase from the provisioned applet config
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const googleProvider = new GoogleAuthProvider();

function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup connection validation
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

function stripUndefined<T extends Record<string, any>>(obj: T): Record<string, any> {
  const cleaned: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

function buildUserDocPayload(user: User, uid: string): Record<string, any> {
  return stripUndefined({
    ...user,
    id: uid,
    email: (user.email || auth.currentUser?.email || '').toLowerCase(),
    name: (user.fullName || auth.currentUser?.displayName || 'User').slice(0, 128),
    fullName: (user.fullName || auth.currentUser?.displayName || 'User').slice(0, 128),
    role: user.role || 'client',
  });
}

function canAccessFirestoreAs(expectedUserId?: string): boolean {
  if (!auth.currentUser) return false;
  if (expectedUserId && auth.currentUser.uid !== expectedUserId) return false;
  return true;
}

export function onAuthChange(callback: (user: FirebaseAuthUser | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle(): Promise<FirebaseAuthUser> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

let lastVerificationError: string | null = null;

export function consumeLastVerificationError(): string | null {
  const err = lastVerificationError;
  lastVerificationError = null;
  return err;
}

export async function registerWithEmailPassword(
  email: string,
  password: string,
  displayName: string
): Promise<FirebaseAuthUser> {
  lastVerificationError = null;
  const credential = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  if (displayName.trim()) {
    await updateProfile(credential.user, { displayName: displayName.trim() });
  }
  try {
    await sendEmailVerification(credential.user);
  } catch (verifyErr: any) {
    const code = verifyErr?.code || verifyErr?.message || 'unknown-error';
    lastVerificationError = code;
    console.warn('Could not send initial verification email:', verifyErr);
  }
  return credential.user;
}

export async function resendEmailVerification(): Promise<void> {
  if (!auth.currentUser) {
    throw new Error('No authenticated user found.');
  }
  await sendEmailVerification(auth.currentUser);
}

export async function refreshFirebaseUser(): Promise<FirebaseAuthUser | null> {
  if (!auth.currentUser) {
    return null;
  }
  await auth.currentUser.reload();
  return auth.currentUser;
}

export async function signInWithEmailPassword(
  email: string,
  password: string
): Promise<FirebaseAuthUser> {
  const credential = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  await credential.user.reload();
  return auth.currentUser ?? credential.user;
}

export async function resendVerificationWithCredentials(
  email: string,
  password: string
): Promise<void> {
  const credential = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  try {
    await sendEmailVerification(credential.user);
  } finally {
    await signOut(auth);
  }
}

export async function sendPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim().toLowerCase());
}

export async function signOutFirebase(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Error signing out of Firebase Auth:', error);
  }
}

/**
 * Saves or updates a user profile in Firestore when signed into Firebase Auth.
 * Local/demo accounts without a matching Firebase Auth session remain in localStorage only.
 */
export async function saveUserProfile(user: User): Promise<void> {
  if (!canAccessFirestoreAs(user.id)) {
    return;
  }
  const path = `users/${user.id}`;
  try {
    const userRef = doc(db, 'users', user.id);
    const payload = buildUserDocPayload(user, user.id);
    const existingSnap = await getDoc(userRef);

    if (!existingSnap.exists()) {
      // Security rules forbid self-assigning isPaid: true or plumberId on initial create
      const createPayload = { ...payload };
      delete createPayload.plumberId;
      if (createPayload.isPaid === true) {
        createPayload.isPaid = false;
      }
      await setDoc(userRef, createPayload);
    } else {
      const existingData = existingSnap.data();
      const allowedUpdateKeys = [
        'name',
        'fullName',
        'phone',
        'streetAddress',
        'suburb',
        'city',
        'province',
        'isPretoriaGauteng',
        'bio',
        'experienceYears',
        'profilePhoto',
        'workPhotos',
        'popiaConsent',
        'activeJobId',
        'activeJob',
        'crewMemberIds',
        'subscriptionPlan',
        'subscriptionStatus',
        'monthlyPaid',
        'paidUntil',
        'isPaid',
      ];
      const updatePayload: Record<string, any> = {};
      for (const key of allowedUpdateKeys) {
        if (key in payload && payload[key] !== existingData[key]) {
          updatePayload[key] = payload[key];
        }
      }
      if (Object.keys(updatePayload).length > 0) {
        await updateDoc(userRef, updatePayload);
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Gets a user profile by email.
 * Uses direct document read when querying the currently authenticated user's own email.
 */
export async function getUserProfileByEmail(email: string): Promise<User | null> {
  if (!auth.currentUser) {
    return null;
  }
  const normalized = email.trim().toLowerCase();
  const authEmail = (auth.currentUser.email || '').toLowerCase();

  if (normalized === authEmail) {
    return getUserProfileById(auth.currentUser.uid);
  }

  // Cross-user email lookup is restricted by security rules (POPIA compliance).
  return null;
}

/**
 * Gets a user profile by ID
 */
export async function getUserProfileById(userId: string): Promise<User | null> {
  if (!auth.currentUser) {
    return null;
  }
  const path = `users/${userId}`;
  try {
    const userRef = doc(db, 'users', userId);
    const docSnap = await getDoc(userRef);
    if (docSnap.exists()) {
      const data = docSnap.data() as User & { name?: string };
      return {
        ...data,
        fullName: data.fullName || data.name || 'User',
      };
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Gets the POPIA-sensitive client details from the subcollection safely (returns null if unassigned/denied)
 */
export async function getCalloutPIIDetails(calloutId: string): Promise<Record<string, any> | null> {
  if (!auth.currentUser) {
    return null;
  }
  try {
    const piiRef = doc(db, 'callouts', calloutId, 'pii', 'details');
    const docSnap = await getDoc(piiRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
  } catch {
    // Expected if not the owner or not yet accepted/assigned
  }
  return null;
}

/**
 * Saves a CalloutRequest in Firestore with strict Zero-Trust PII separation
 */
export async function saveCalloutRequest(request: CalloutRequest): Promise<void> {
  if (!canAccessFirestoreAs(request.userId)) {
    return;
  }
  const path = `callouts/${request.id}`;
  try {
    const isEmergency = typeof request.isEmergency === 'boolean' ? request.isEmergency : true;
    // 1. Root callout document (masked PII for public/pre-acceptance safety)
    const rootRequest = stripUndefined({
      ...request,
      projectName: (request.projectName || 'Plumbing Service').slice(0, 256),
      isEmergency,
      termsAccepted: isEmergency ? true : (request.termsAccepted ?? true),
      responsePeriod: isEmergency ? 'Instant' : '48-hours',
      clientName: 'Resident (Hidden until accepted)',
      clientPhone: 'Hidden until accepted',
      clientAddress: 'Pretoria Area (Hidden until accepted)',
      clientEmail: 'Hidden until accepted',
    });

    const requestRef = doc(db, 'callouts', request.id);
    await setDoc(requestRef, rootRequest);

    // 2. Separate PII Details subcollection document
    const piiRef = doc(db, 'callouts', request.id, 'pii', 'details');
    await setDoc(
      piiRef,
      stripUndefined({
        clientName: (request.clientName || 'Client').slice(0, 128),
        clientPhone: (request.clientPhone || 'N/A').slice(0, 32),
        clientAddress: (request.clientAddress || 'N/A').slice(0, 256),
        clientEmail: (request.clientEmail || auth.currentUser?.email || '').slice(0, 256),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Gets CalloutRequests for the signed-in user, sorted by date with PII merged
 */
export async function getCalloutRequests(userId: string): Promise<CalloutRequest[]> {
  if (!canAccessFirestoreAs(userId)) {
    return [];
  }
  const path = 'callouts';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', userId),
      limit(50)
    );
    const querySnapshot = await getDocs(q);
    const requests: CalloutRequest[] = [];
    querySnapshot.forEach((docSnap) => {
      requests.push(docSnap.data() as CalloutRequest);
    });

    const mergedRequests = await Promise.all(
      requests.map(async (req) => {
        const pii = await getCalloutPIIDetails(req.id);
        if (pii) {
          return {
            ...req,
            clientName: pii.clientName || req.clientName,
            clientPhone: pii.clientPhone || req.clientPhone,
            clientAddress: pii.clientAddress || req.clientAddress,
            clientEmail: pii.clientEmail || req.clientEmail,
          };
        }
        return req;
      })
    );

    return mergedRequests.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Subscribes to CalloutRequests in real-time for the signed-in user
 */
export function subscribeCalloutRequests(
  userId: string,
  callback: (requests: CalloutRequest[]) => void
): () => void {
  if (!canAccessFirestoreAs(userId)) {
    return () => {};
  }
  const path = 'callouts';
  const q = query(
    collection(db, path),
    where('userId', '==', userId),
    limit(50)
  );

  return onSnapshot(
    q,
    async (snapshot) => {
      const requests: CalloutRequest[] = [];
      snapshot.forEach((docSnap) => {
        requests.push(docSnap.data() as CalloutRequest);
      });

      const mergedRequests = await Promise.all(
        requests.map(async (req) => {
          const pii = await getCalloutPIIDetails(req.id);
          if (pii) {
            return {
              ...req,
              clientName: pii.clientName || req.clientName,
              clientPhone: pii.clientPhone || req.clientPhone,
              clientAddress: pii.clientAddress || req.clientAddress,
              clientEmail: pii.clientEmail || req.clientEmail,
            };
          }
          return req;
        })
      );

      const sorted = mergedRequests.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      callback(sorted);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

/**
 * Updates specific fields on a callout request
 */
export async function updateCalloutRequestFields(
  id: string,
  fields: Partial<CalloutRequest>
): Promise<void> {
  if (!auth.currentUser) {
    return;
  }
  const path = `callouts/${id}`;
  try {
    const docRef = doc(db, 'callouts', id);
    await updateDoc(docRef, stripUndefined(fields as Record<string, any>));
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Subscribes to real-time chat messages for a specific callout request
 */
export function subscribeChatMessages(
  calloutId: string,
  callback: (messages: ChatMessage[]) => void
): () => void {
  if (!auth.currentUser) {
    return () => {};
  }
  const path = `callouts/${calloutId}/messages`;
  const messagesRef = collection(db, path);
  const q = query(messagesRef, orderBy('createdAt', 'asc'), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const messages: ChatMessage[] = [];
      snapshot.forEach((docSnap) => {
        messages.push(docSnap.data() as ChatMessage);
      });
      callback(messages);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

/**
 * Sends a chat message to a callout request's subcollection
 */
export async function sendChatMessage(calloutId: string, message: ChatMessage): Promise<void> {
  if (!auth.currentUser) {
    return;
  }
  const path = `callouts/${calloutId}/messages/${message.id}`;
  try {
    const messageDocRef = doc(db, 'callouts', calloutId, 'messages', message.id);
    await setDoc(
      messageDocRef,
      stripUndefined({
        ...message,
        createdAt: message.createdAt || Date.now(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Gets a user profile by Plumber ID (e.g., PLM-000001)
 */
export async function getPlumberByPlumberId(plumberId: string): Promise<User | null> {
  if (!auth.currentUser) {
    return null;
  }
  const path = 'users';
  try {
    const q = query(
      collection(db, path),
      where('plumberId', '==', plumberId.toUpperCase().trim()),
      limit(1)
    );
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      const data = querySnapshot.docs[0].data() as User & { name?: string };
      return {
        ...data,
        fullName: data.fullName || data.name || 'Plumber',
      };
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Generates a unique, sequential Plumber ID (PLM-XXXXXX) using a Firestore transaction
 */
export async function generatePlumberIdWithTransaction(): Promise<string> {
  if (!auth.currentUser) {
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    return `PLM-${randomNum}`;
  }
  const counterRef = doc(db, 'system', 'counters');
  try {
    return await runTransaction(db, async (transaction) => {
      const counterDoc = await transaction.get(counterRef);
      let count = 1;
      if (counterDoc.exists()) {
        count = (counterDoc.data().plumberCount || 0) + 1;
      }
      transaction.set(counterRef, { plumberCount: count }, { merge: true });
      return 'PLM-' + String(count).padStart(6, '0');
    });
  } catch {
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    return `PLM-${randomNum}`;
  }
}

/**
 * Subscribes to ALL CalloutRequests in real-time (for active paid plumbers viewing job board)
 */
export function subscribeAllCalloutRequests(
  callback: (requests: CalloutRequest[]) => void
): () => void {
  if (!auth.currentUser) {
    return () => {};
  }
  const path = 'callouts';
  const q = query(collection(db, path), limit(50));

  return onSnapshot(
    q,
    async (snapshot) => {
      const requests: CalloutRequest[] = [];
      snapshot.forEach((docSnap) => {
        requests.push(docSnap.data() as CalloutRequest);
      });

      const mergedRequests = await Promise.all(
        requests.map(async (req) => {
          const pii = await getCalloutPIIDetails(req.id);
          if (pii) {
            return {
              ...req,
              clientName: pii.clientName || req.clientName,
              clientPhone: pii.clientPhone || req.clientPhone,
              clientAddress: pii.clientAddress || req.clientAddress,
              clientEmail: pii.clientEmail || req.clientEmail,
            };
          }
          return req;
        })
      );

      const sorted = mergedRequests.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      callback(sorted);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

/**
 * Saves a Certificate of Compliance (CoC) request for an authenticated client
 */
export async function saveCocRequest(request: CocRequest): Promise<void> {
  if (!canAccessFirestoreAs(request.userId)) {
    return;
  }
  const path = `cocRequests/${request.id}`;
  try {
    const docRef = doc(db, 'cocRequests', request.id);
    const payload = stripUndefined({
      ...request,
      ownerFullName: request.ownerFullName.slice(0, 128),
      ownerPhone: request.ownerPhone.slice(0, 32),
      ownerEmail: request.ownerEmail.toLowerCase().slice(0, 256),
      ownerIdOrReg: request.ownerIdOrReg ? request.ownerIdOrReg.slice(0, 32) : undefined,
      siteAddress: request.siteAddress.slice(0, 256),
      siteSuburb: request.siteSuburb.slice(0, 128),
      siteCity: request.siteCity.slice(0, 128),
      siteProvince: request.siteProvince.slice(0, 128),
      erfNumber: request.erfNumber ? request.erfNumber.slice(0, 64) : undefined,
      accessNotes: request.accessNotes ? request.accessNotes.slice(0, 512) : undefined,
      preferredDate: request.preferredDate ? request.preferredDate.slice(0, 32) : undefined,
      additionalNotes: request.additionalNotes ? request.additionalNotes.slice(0, 1024) : undefined,
      systemsToInspect: request.systemsToInspect.slice(0, 10),
    });
    await setDoc(docRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/**
 * Loads CoC requests belonging to the currently signed-in client
 */
export async function getCocRequestsForUser(userId: string): Promise<CocRequest[]> {
  if (!canAccessFirestoreAs(userId)) {
    return [];
  }
  const path = 'cocRequests';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', userId),
      limit(25)
    );
    const snapshot = await getDocs(q);
    const list: CocRequest[] = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data() as CocRequest);
    });
    return list.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

