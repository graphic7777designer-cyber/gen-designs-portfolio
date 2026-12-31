import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider, testConnection } from '../lib/firebase';
import { ADMIN_OWNER_EMAIL } from '../lib/portfolioTypes';

interface AuthContextValue {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  adminCheckLoading: boolean;
  signInGoogle: () => Promise<void>;
  signInEmail: (email: string, password: string) => Promise<void>;
  registerInitialAdminEmail: (email: string, password: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshAdminClaim: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function FirebaseAuthProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminCheckLoading, setAdminCheckLoading] = useState(false);

  const verifyAdminRole = useCallback(async (currentUser: User | null) => {
    if (!currentUser) {
      setIsAdmin(false);
      return;
    }
    setAdminCheckLoading(true);
    try {
      const emailMatchesOwner =
        currentUser.emailVerified &&
        currentUser.email?.toLowerCase() === ADMIN_OWNER_EMAIL.toLowerCase();

      if (emailMatchesOwner) {
        // Ensure owner record exists in /admins for auditable tracking
        try {
          const adminRef = doc(db, 'admins', currentUser.uid);
          const snap = await getDoc(adminRef);
          if (!snap.exists()) {
            await setDoc(adminRef, {
              uid: currentUser.uid,
              email: currentUser.email,
              displayName: currentUser.displayName || 'GEN DESIGNS Owner',
              role: 'owner',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch {
          // Owner email already satisfies Firestore security rules even if doc write is skipped
        }
        setIsAdmin(true);
        return;
      }

      if (currentUser.emailVerified) {
        try {
          const snap = await getDoc(doc(db, 'admins', currentUser.uid));
          setIsAdmin(snap.exists());
          return;
        } catch {
          setIsAdmin(false);
          return;
        }
      }

      setIsAdmin(false);
    } finally {
      setAdminCheckLoading(false);
    }
  }, []);

  useEffect(() => {
    testConnection();
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      void verifyAdminRole(nextUser);
    });
    return unsubscribe;
  }, [verifyAdminRole]);

  const signInGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signInEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const registerInitialAdminEmail = useCallback(async (email: string, password: string) => {
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    try {
      await sendEmailVerification(credential.user);
    } catch {
      // Verification mail delivery depends on Firebase project config
    }
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setIsAdmin(false);
  }, []);

  const refreshAdminClaim = useCallback(async () => {
    if (auth.currentUser) {
      await auth.currentUser.reload();
      setUser(auth.currentUser);
      await verifyAdminRole(auth.currentUser);
    }
  }, [verifyAdminRole]);

  return (
    <AuthContext.Provider
      value={{
        authReady,
        user,
        isAdmin,
        adminCheckLoading,
        signInGoogle,
        signInEmail,
        registerInitialAdminEmail,
        sendPasswordReset,
        logout,
        refreshAdminClaim,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useFirebaseAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useFirebaseAuth must be used inside FirebaseAuthProvider');
  }
  return ctx;
}
