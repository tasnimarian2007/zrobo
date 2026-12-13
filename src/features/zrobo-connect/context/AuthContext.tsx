import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import { EngineerProfile, UserPrivate, EducationLevel, ProfileVisibility, ConnectionPolicy } from '../types/connect';

const BOOTSTRAP_ADMIN_EMAIL = 'tasnimarian2007@gmail.com';
const CURRENT_TERMS_VERSION = '2026-12-v1';

interface OnboardingInput {
  username: string;
  displayName: string;
  country: string;
  birthYear: number;
  headline?: string;
  school?: string;
  educationLevel: EducationLevel;
  skills: string[];
}

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  profile: EngineerProfile | null;
  privateData: UserPrivate | null;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  needsOnboarding: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  completeOnboarding: (input: OnboardingInput) => Promise<{ ok: boolean; error?: string }>;
  updateOwnProfile: (patch: {
    displayName: string;
    headline: string;
    bio: string;
    country: string;
    school: string;
    educationLevel: EducationLevel;
    fieldOfStudy: string;
    skills: string[];
    githubUrl: string;
    websiteUrl: string;
    profileVisibility: ProfileVisibility;
    searchable: boolean;
    allowConnectionRequestsFrom: ConnectionPolicy;
  }) => Promise<void>;
  refreshProfile: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<EngineerProfile | null>(null);
  const [privateData, setPrivateData] = useState<UserPrivate | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadUserContext = useCallback(async (firebaseUser: User) => {
    try {
      const profileSnap = await getDoc(doc(db, 'profiles', firebaseUser.uid));
      if (profileSnap.exists()) {
        setProfile(profileSnap.data() as EngineerProfile);
        setNeedsOnboarding(false);
      } else {
        setProfile(null);
        setNeedsOnboarding(true);
      }

      const privSnap = await getDoc(doc(db, 'users_private', firebaseUser.uid));
      if (privSnap.exists()) {
        setPrivateData(privSnap.data() as UserPrivate);
      } else {
        setPrivateData(null);
      }

      const isBootstrap =
        Boolean(firebaseUser.emailVerified) &&
        firebaseUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL;

      if (isBootstrap) {
        setIsAdmin(true);
        setIsSuperAdmin(true);
      } else {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
          if (adminSnap.exists()) {
            const role = adminSnap.data()?.role;
            setIsAdmin(true);
            setIsSuperAdmin(role === 'SUPER_ADMIN');
          } else {
            setIsAdmin(false);
            setIsSuperAdmin(false);
          }
        } catch {
          setIsAdmin(false);
          setIsSuperAdmin(false);
        }
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `profiles/${firebaseUser.uid}`);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        if (!nextUser.emailVerified) {
          setAuthError('Your Google account email must be verified to join ZRobo Connect.');
          setProfile(null);
          setNeedsOnboarding(false);
          setAuthReady(true);
          return;
        }
        try {
          await loadUserContext(nextUser);
        } catch (err) {
          console.error('Failed loading user context:', err);
        }
      } else {
        setProfile(null);
        setPrivateData(null);
        setIsAdmin(false);
        setIsSuperAdmin(false);
        setNeedsOnboarding(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, [loadUserContext]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (!cred.user.emailVerified) {
        await firebaseSignOut(auth);
        setAuthError("Your Google account's email isn't verified.");
        return;
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed. Please try again.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Sign-in failed. Please try again.');
      }
    }
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    setProfile(null);
    setPrivateData(null);
    setIsAdmin(false);
    setIsSuperAdmin(false);
    setNeedsOnboarding(false);
  }, []);

  const completeOnboarding = useCallback(
    async (input: OnboardingInput): Promise<{ ok: boolean; error?: string }> => {
      if (!user || !user.email || !user.emailVerified) {
        return { ok: false, error: 'Please sign in with an email-verified Google account.' };
      }

      const currentYear = new Date().getFullYear();
      const approxAge = currentYear - input.birthYear;
      if (approxAge < 13) {
        // Spec §4.8: Refuse under min_age and retain no data.
        await firebaseSignOut(auth);
        return { ok: false, error: 'You cannot create a ZRobo Connect account yet (minimum age is 13).' };
      }

      const isMinor = approxAge < 18;
      const cleanUsername = input.username.trim().toLowerCase();

      // Check username availability
      const unameRef = doc(db, 'usernames', cleanUsername);
      try {
        const existingUname = await getDoc(unameRef);
        if (existingUname.exists() && existingUname.data()?.uid !== user.uid) {
          return { ok: false, error: 'That username is already taken. Choose another.' };
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `usernames/${cleanUsername}`);
      }

      const profilePayload = {
        uid: user.uid,
        username: cleanUsername,
        displayName: input.displayName.trim().slice(0, 60),
        headline: (input.headline || '').trim().slice(0, 120),
        bio: '',
        country: input.country.trim().slice(0, 64),
        school: (input.school || '').trim().slice(0, 120),
        educationLevel: input.educationLevel,
        fieldOfStudy: '',
        skills: input.skills.slice(0, 20),
        interests: [],
        avatarUrl: '',
        githubUrl: '',
        websiteUrl: '',
        // Minor safety defaults enforced server-side & client-side (§6.6)
        profileVisibility: (isMinor ? 'members' : 'public') as ProfileVisibility,
        isMinor,
        searchable: !isMinor,
        allowConnectionRequestsFrom: (isMinor ? 'mutual_connections' : 'everyone') as ConnectionPolicy,
        verifiedGoogleMember: true,
        projectCount: 0,
        followerCount: 0,
        connectionCount: 0,
        helpedCount: 0,
        status: 'active' as const,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const privatePayload = {
        uid: user.uid,
        email: user.email,
        birthYear: input.birthYear,
        isMinor,
        termsVersion: CURRENT_TERMS_VERSION,
        showOnlineStatus: !isMinor,
        sendReadReceipts: true,
        messageNotifications: 'all' as const,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      try {
        const batch = writeBatch(db);
        batch.set(unameRef, { uid: user.uid, createdAt: serverTimestamp() });
        batch.set(doc(db, 'profiles', user.uid), profilePayload);
        batch.set(doc(db, 'users_private', user.uid), privatePayload);
        await batch.commit();
        await loadUserContext(user);
        return { ok: true };
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `profiles/${user.uid}`);
      }
    },
    [user, loadUserContext],
  );

  const updateOwnProfile = useCallback(
    async (patch: {
      displayName: string;
      headline: string;
      bio: string;
      country: string;
      school: string;
      educationLevel: EducationLevel;
      fieldOfStudy: string;
      skills: string[];
      githubUrl: string;
      websiteUrl: string;
      profileVisibility: ProfileVisibility;
      searchable: boolean;
      allowConnectionRequestsFrom: ConnectionPolicy;
    }) => {
      if (!user || !profile) return;
      // Enforce minor privacy maxima (§19.7)
      const safeVisibility: ProfileVisibility =
        profile.isMinor && patch.profileVisibility === 'public' ? 'members' : patch.profileVisibility;
      const safeConnPolicy: ConnectionPolicy =
        profile.isMinor && patch.allowConnectionRequestsFrom === 'everyone'
          ? 'mutual_connections'
          : patch.allowConnectionRequestsFrom;

      const ref = doc(db, 'profiles', user.uid);
      try {
        await updateDoc(ref, {
          displayName: patch.displayName.trim().slice(0, 60),
          headline: patch.headline.trim().slice(0, 120),
          bio: patch.bio.trim().slice(0, 500),
          country: patch.country.trim().slice(0, 64),
          school: patch.school.trim().slice(0, 120),
          educationLevel: patch.educationLevel,
          fieldOfStudy: patch.fieldOfStudy.trim().slice(0, 100),
          skills: patch.skills.slice(0, 20),
          githubUrl: patch.githubUrl.trim().slice(0, 200),
          websiteUrl: patch.websiteUrl.trim().slice(0, 200),
          profileVisibility: safeVisibility,
          searchable: profile.isMinor ? false : patch.searchable,
          allowConnectionRequestsFrom: safeConnPolicy,
          updatedAt: serverTimestamp(),
        });
        await loadUserContext(user);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `profiles/${user.uid}`);
      }
    },
    [user, profile, loadUserContext],
  );

  const refreshProfile = useCallback(async () => {
    if (user) await loadUserContext(user);
  }, [user, loadUserContext]);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        profile,
        privateData,
        isAdmin,
        isSuperAdmin,
        needsOnboarding,
        authError,
        signInWithGoogle,
        signOut,
        completeOnboarding,
        updateOwnProfile,
        refreshProfile,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
