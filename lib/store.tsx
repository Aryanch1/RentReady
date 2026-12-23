import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { firebaseConfigured } from './config';
import { auth, db, createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut as firebaseSignOut, updateProfile, type User } from './firebase';
import { doc, getDoc, setDoc, serverTimestamp } from './firebase';
import { signInWithGoogle } from './google';
import type { HistoryEntry, SavedTour, TourInput } from './types';

const HISTORY_KEY = 'rentready:history:v1';
const TOURS_KEY = 'rentready:tours:v1';
const CHECKED_KEY = 'rentready:checked:v1';
const HISTORY_LIMIT = 40;
const TOURS_LIMIT = 30;

/** Seeded demo tour, clearly labelled in the UI and clearable. */
export function demoInput(): TourInput {
  return {
    placeName: 'Demo: Maple Court 2B', rent: 1650, monthlyFees: 145, utilities: 160,
    parking: 75, deposit: 3300, applicationFee: 75, leaseMonths: 12,
    commuteMinutes: 38, monthlyIncome: 5200,
    issues: ['waterStains', 'weakLocks', 'loudStreet', 'poorLight'],
    positives: ['inUnitLaundry', 'dishwasher'],
  };
}
/** Fresh selections every visit start from the labelled demo tour. */
export function defaultInput(): TourInput { return demoInput(); }
export function freshInput(): TourInput {
  return {
    placeName: '', rent: 1500, monthlyFees: 0, utilities: 120, parking: 0,
    deposit: 1500, applicationFee: 50, leaseMonths: 12, commuteMinutes: 20,
    monthlyIncome: 0, issues: [], positives: [],
  };
}

export interface AuthUser { uid: string; name: string | null; email: string | null; photo: string | null; provider: string | null; }
export interface AppState {
  history: HistoryEntry[]; savedTours: SavedTour[];
  input: TourInput; checked: string[]; demoActive: boolean;
  reuseNote: string | null; reuseTick: number;
  user: AuthUser | null; authReady: boolean; guest: boolean;
  signIn: () => Promise<void>; signInWithEmail: (e: string, p: string) => Promise<void>;
  signUpWithEmail: (n: string, e: string, p: string) => Promise<void>;
  updateDisplayName: (n: string) => Promise<void>; setAvatarData: (d: string) => Promise<void>;
  sendPasswordReset: () => Promise<void>; resetPasswordForEmail: (e: string) => Promise<void>;
  signOut: () => Promise<void>; continueAsGuest: () => void;
  setInput: (patch: Partial<TourInput>) => void;
  toggleIssue: (id: TourInput['issues'][number]) => void; togglePositive: (id: TourInput['positives'][number]) => void; toggleChecked: (item: string) => void;
  resetCheck: () => void; clearDemo: () => void; loadDemo: () => void;
  saveTour: () => SavedTour; deleteTour: (id: string) => void; loadTour: (route: TourInput, title: string) => void;
  recordHistory: (title: string, kind: HistoryEntry['kind'], input?: TourInput | null) => void;
  reuseHistory: (entry: HistoryEntry) => boolean;
  clearHistory: () => void;
}
const AppContext = createContext<AppState | null>(null);
function loadJson<T>(raw: string | null): T | null { if (!raw) return null; try { return JSON.parse(raw) as T; } catch { return null; } }
function uid(prefix: string): string { return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }
async function upsertProfile(u: User): Promise<void> {
  if (!firebaseConfigured) return;
  try { const ref = doc(db, 'users', u.uid); const snap = await getDoc(ref); const base = { displayName: u.displayName ?? '', email: u.email ?? '', photoURL: u.photoURL ?? '', lastLoginAt: serverTimestamp() }; if (!snap.exists()) await setDoc(ref, { ...base, createdAt: serverTimestamp() }); else await setDoc(ref, base, { merge: true }); } catch { /* best effort */ }
}
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [savedTours, setSavedTours] = useState<SavedTour[]>([]);
  // Tour selections live in memory only: every visit starts fresh
  // (from the labelled demo tour), history and saved tours persist.
  const [input, setInputState] = useState<TourInput>(() => defaultInput());
  const [demoActive, setDemoActive] = useState(true);
  const [checked, setChecked] = useState<string[]>([]);
  const [reuseNote, setReuseNote] = useState<string | null>(null);
  const [reuseTick, setReuseTick] = useState(0);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [guest, setGuest] = useState(false);
  const loadedRef = useRef(false);
  useEffect(() => { void (async () => {
    const [hRaw, rRaw, cRaw] = await Promise.all([
      AsyncStorage.getItem(HISTORY_KEY), AsyncStorage.getItem(TOURS_KEY), AsyncStorage.getItem(CHECKED_KEY),
    ]);
    setHistory(loadJson<HistoryEntry[]>(hRaw) ?? []);
    setSavedTours(loadJson<SavedTour[]>(rRaw) ?? []);
    setChecked(loadJson<string[]>(cRaw) ?? []);
    loadedRef.current = true;
  })(); }, []);
  useEffect(() => { if (!loadedRef.current) return; AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history)).catch(() => undefined); }, [history]);
  useEffect(() => { if (!loadedRef.current) return; AsyncStorage.setItem(TOURS_KEY, JSON.stringify(savedTours)).catch(() => undefined); }, [savedTours]);
  // Asked-question checklist state persists across visits.
  useEffect(() => { if (!loadedRef.current) return; AsyncStorage.setItem(CHECKED_KEY, JSON.stringify(checked)).catch(() => undefined); }, [checked]);
  useEffect(() => {
    let alive = true; void auth.authStateReady().then(() => { if (alive) setAuthReady(true); });
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) { setUser(null); return; }
      setUser({ uid: u.uid, name: u.displayName, email: u.email, photo: u.photoURL, provider: u.providerData[0]?.providerId ?? null }); void upsertProfile(u);
      if (!firebaseConfigured) return;
      void (async () => { try { const snap = await getDoc(doc(db, 'users', u.uid)); if (snap.exists()) { const d = snap.data(); setUser((prev) => (prev && prev.uid === u.uid ? { ...prev, name: (d.displayName as string) || prev.name, photo: (d.photoData as string) || prev.photo } : prev)); } } catch { /* keep */ } })();
    });
    return () => { alive = false; unsub(); };
  }, []);
  const signIn = useCallback(async () => { await signInWithGoogle(); }, []);
  const signInWithEmail = useCallback(async (e: string, p: string) => { await signInWithEmailAndPassword(auth, e.trim(), p); }, []);
  const signUpWithEmail = useCallback(async (n: string, e: string, p: string) => { const cred = await createUserWithEmailAndPassword(auth, e.trim(), p); const clean = n.trim(); if (clean) { await updateProfile(cred.user, { displayName: clean }); setUser({ uid: cred.user.uid, name: clean, email: cred.user.email, photo: null, provider: 'password' }); } }, []);
  const updateDisplayName = useCallback(async (n: string) => { const cu = auth.currentUser; if (!cu) return; const clean = n.trim(); await updateProfile(cu, { displayName: clean }); if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { displayName: clean }, { merge: true }); setUser((prev) => (prev ? { ...prev, name: clean } : prev)); }, []);
  const setAvatarData = useCallback(async (d: string) => { const cu = auth.currentUser; if (!cu) return; if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { photoData: d }, { merge: true }); setUser((prev) => (prev ? { ...prev, photo: d } : prev)); }, []);
  const sendPasswordReset = useCallback(async () => { const cu = auth.currentUser; if (!cu?.email) return; await sendPasswordResetEmail(auth, cu.email); }, []);
  const resetPasswordForEmail = useCallback(async (e: string) => { await sendPasswordResetEmail(auth, e.trim()); }, []);
  const signOut = useCallback(async () => { await firebaseSignOut(auth); setGuest(false); }, []);
  const continueAsGuest = useCallback(() => { setGuest(true); }, []);
  const setInput = useCallback((patch: Partial<TourInput>) => {
    setInputState((prev) => ({ ...prev, ...patch }));
    setDemoActive(false);
  }, []);
  const toggleIssue = useCallback((id: TourInput['issues'][number]) => {
    setInputState((prev) => ({ ...prev, issues: prev.issues.includes(id) ? prev.issues.filter((i) => i !== id) : [...prev.issues, id] }));
    setDemoActive(false);
  }, []);
  const togglePositive = useCallback((id: TourInput['positives'][number]) => {
    setInputState((prev) => ({ ...prev, positives: prev.positives.includes(id) ? prev.positives.filter((i) => i !== id) : [...prev.positives, id] }));
    setDemoActive(false);
  }, []);
  const toggleChecked = useCallback((item: string) => {
    setChecked((prev) => (prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]));
  }, []);
  const resetCheck = useCallback(() => { setInputState(freshInput()); setChecked([]); setDemoActive(false); }, []);
  const clearDemo = useCallback(() => { setInputState(freshInput()); setChecked([]); setDemoActive(false); }, []);
  const loadDemo = useCallback(() => { setInputState(demoInput()); setChecked([]); setDemoActive(true); }, []);
  const recordHistory = useCallback((title: string, kind: HistoryEntry['kind'], snap: TourInput | null = null) => {
    setHistory((prev) => [{ id: uid('h'), at: Date.now(), title, kind, detail: snap ? JSON.stringify(snap) : null }, ...prev].slice(0, HISTORY_LIMIT));
  }, []);
  const saveTour = useCallback((): SavedTour => {
    const route: SavedTour = { ...input, issues: [...input.issues], positives: [...input.positives], placeName: input.placeName.trim() || 'Unnamed tour', id: uid('s'), savedAt: Date.now() };
    setSavedTours((prev) => [route, ...prev].slice(0, TOURS_LIMIT));
    return route;
  }, [input]);
  const deleteTour = useCallback((id: string) => { setSavedTours((prev) => prev.filter((r) => r.id !== id)); }, []);
  const loadTour = useCallback((route: TourInput, title: string) => {
    setInputState({ ...route, issues: [...(route.issues ?? [])], positives: [...(route.positives ?? [])] });
    setDemoActive(false);
    setReuseNote(title);
    setReuseTick((t) => t + 1);
  }, []);
  const clearHistory = useCallback(() => setHistory([]), []);
  const reuseHistory = useCallback((entry: HistoryEntry): boolean => {
    const snap = loadJson<TourInput>(entry.detail);
    if (!snap) return false;
    loadTour(snap, entry.title);
    return true;
  }, [loadTour]);
  const value: AppState = useMemo(() => ({ history, savedTours, input, checked, demoActive, reuseNote, reuseTick, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, setInput, toggleIssue, togglePositive, toggleChecked, resetCheck, clearDemo, loadDemo, saveTour, deleteTour, loadTour, recordHistory, reuseHistory, clearHistory }), [history, savedTours, input, checked, demoActive, reuseNote, reuseTick, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, setInput, toggleIssue, togglePositive, toggleChecked, resetCheck, clearDemo, loadDemo, saveTour, deleteTour, loadTour, recordHistory, reuseHistory, clearHistory]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useApp(): AppState { const ctx = useContext(AppContext); if (!ctx) throw new Error('useApp must be used inside AppProvider'); return ctx; }
