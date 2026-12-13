/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import type {
  ActiveSpace,
  ActivityItem,
  ActivitySessionEvent,
  ActivitySessionRecord,
  AgeGroup,
  AppState,
  AssignedActivity,
  BrandProfile,
  ChildProfile,
  ChildSessionMode,
  FamilyMessageCategory,
  FamilyMessageRecord,
  GardenRewardKind,
  PairingCodeRecord,
  TeacherObservation,
  WorldId,
} from './types/app';
import { BUILT_IN_ACTIVITIES } from './data';
import { DEFAULT_BRAND_PROFILE } from './config/brand';
import {
  computeAssessmentLevel,
  computeSupportLevel,
  createCleanEmptyState,
  generateSecurePairingCode,
  loadAppState,
  pickNextGardenReward,
  saveAppState,
} from './utils/storage';
import {
  SONCA_RELAX_SPEECH,
  speakText,
  stopBackgroundMusic,
  stopSpeaking,
  syncBackgroundMusic,
  type SpeechTone,
} from './utils/audio';
import { signInWithGoogle, signOutUser, subscribeAuth, testConnection } from './firebase';
import {
  deleteChildFromCloud,
  ensureUserProfile,
  fetchCaregiverLinkedData,
  flushPendingMutations,
  getPendingQueueCount,
  redeemPairingCodeOnline,
  subscribeTeacherCloudData,
  syncArtworkToCloud,
  syncAssignmentToCloud,
  syncBrandToCloud,
  syncChildToCloud,
  syncCustomMaterialToCloud,
  syncFamilyLogToCloud,
  syncMessageToCloud,
  syncObservationToCloud,
  syncPairingCodeToCloud,
  syncSessionToCloud,
  updateAssignmentStatusCloud,
} from './services/ecosystemSync';
import { FirebaseErrorBoundary } from './components/FirebaseErrorBoundary';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { InclusiveDrawer } from './components/InclusiveDrawer';
import { ScreenTimeBanner } from './components/ScreenTimeBanner';
import { WelcomeScreen } from './components/WelcomeScreen';
import { SpaceAccessGate } from './components/SpaceAccessGate';
import { ActivityPlayer } from './components/games/ActivityPlayer';
import { ChildSpaceView } from './views/ChildSpaceView';
import { TeacherCornerView } from './views/TeacherCornerView';
import { FamilyCornerView } from './views/FamilyCornerView';
import { CreatorAboutView } from './views/CreatorAboutView';

const GUEST_CHILD_PROFILE: ChildProfile = {
  id: 'guest-child',
  name: 'Bạn nhỏ Khám phá',
  avatarEmoji: '🌟',
  ageGroup: '4-5',
  className: 'Chế độ khách',
  preferredLevel: 'kham_pha',
  autoAdaptLevel: true,
  records: [],
  garden: [],
  teacherNoteForFamily: '',
};

function mergeById<T extends { id: string }>(local: T[], remote: T[]): T[] {
  const map = new Map<string, T>();
  local.forEach((item) => map.set(item.id, item));
  remote.forEach((item) => map.set(item.id, item));
  return Array.from(map.values());
}

function AppContent() {
  const [state, setState] = useState<AppState>(() => loadAppState());

  // 4 Independent Interfaces Router
  const [activeSpace, setActiveSpace] = useState<ActiveSpace>('welcome');

  // Firebase Auth & Session state
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [pendingSyncCount, setPendingSyncCount] = useState(() => getPendingQueueCount());

  // Space authorization state
  const [teacherSessionOpen, setTeacherSessionOpen] = useState(false);
  const [childSessionMode, setChildSessionMode] = useState<ChildSessionMode | null>(null);
  const [boundChildId, setBoundChildId] = useState<string | null>(null);
  const [familyLinkedChildIds, setFamilyLinkedChildIds] = useState<string[]>([]);
  const [familySelectedChildId, setFamilySelectedChildId] = useState<string>('');
  const [familyForceGate, setFamilyForceGate] = useState(false);

  // Focused Gameplay State
  const [playingActivity, setPlayingActivity] = useState<ActivityItem | null>(null);
  const [playQueue, setPlayQueue] = useState<ActivityItem[]>([]);
  const [activeAssignment, setActiveAssignment] = useState<AssignedActivity | null>(null);
  const [presentationMode, setPresentationMode] = useState(false);
  const [playingReturnSpace, setPlayingReturnSpace] = useState<ActiveSpace>('child');
  const [playingStartedAtIso, setPlayingStartedAtIso] = useState<string>('');

  // Inclusive Settings & Screen-Time Reminder
  const [inclusiveOpen, setInclusiveOpen] = useState(false);
  const [minutesElapsed, setMinutesElapsed] = useState(0);
  const [screenTimeBannerOpen, setScreenTimeBannerOpen] = useState(false);

  // Persist local cache cleanly
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const brand = state.brand ?? DEFAULT_BRAND_PROFILE;

  // Sync page title & CSS brand variables
  useEffect(() => {
    document.title = `${brand.appName} – ${brand.appVietnameseTitle}`;
    const root = document.documentElement;
    root.style.setProperty('--sonca-primary', brand.colors.primary);
    root.style.setProperty('--sonca-gold', brand.colors.gold);
    root.style.setProperty('--sonca-cream', brand.colors.cream);
    root.style.setProperty('--sonca-pink', brand.colors.pink);
    root.style.setProperty('--sonca-purple', brand.colors.purple);
  }, [brand.appName, brand.appVietnameseTitle, brand.colors]);

  // Subscribe Firebase Auth & verify Firestore connection
  useEffect(() => {
    void testConnection();
    const unsub = subscribeAuth((user) => {
      setAuthUser(user);
      setAuthLoading(false);
      if (user) {
        void flushPendingMutations(user).then(() => {
          setPendingSyncCount(getPendingQueueCount());
        });
      }
    });
    return () => unsub();
  }, []);

  // Re-flush offline queue when browser regains connectivity
  useEffect(() => {
    const handleOnline = () => {
      if (authUser) {
        void flushPendingMutations(authUser).then(() => {
          setPendingSyncCount(getPendingQueueCount());
        });
      }
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [authUser]);

  // Real-time Firestore subscriptions when Teacher is signed in
  useEffect(() => {
    if (!authUser || activeSpace !== 'teacher') return;
    setTeacherSessionOpen(true);
    void ensureUserProfile(authUser, 'teacher');

    const unsub = subscribeTeacherCloudData(authUser, {
      onChildren: (cloudChildren) => {
        if (cloudChildren.length === 0) return;
        setState((prev) => {
          const merged = cloudChildren.map((cc) => {
            const existing = prev.children.find((lc) => lc.id === cc.id);
            return existing
              ? { ...existing, ...cc, records: existing.records }
              : cc;
          });
          const localOnly = prev.children.filter(
            (lc) => !cloudChildren.some((cc) => cc.id === lc.id)
          );
          return { ...prev, children: [...merged, ...localOnly] };
        });
      },
      onAssignments: (cloudAsgs) => {
        setState((prev) => ({
          ...prev,
          assignments: mergeById(prev.assignments, cloudAsgs),
        }));
      },
      onSessions: (cloudSessions) => {
        setState((prev) => ({
          ...prev,
          sessions: mergeById(prev.sessions, cloudSessions),
        }));
      },
      onObservations: (cloudObs) => {
        setState((prev) => ({
          ...prev,
          observations: mergeById(prev.observations, cloudObs),
        }));
      },
      onMessages: (cloudMsgs) => {
        setState((prev) => ({
          ...prev,
          messages: mergeById(prev.messages, cloudMsgs),
        }));
      },
      onFamilyLogs: (cloudLogs) => {
        setState((prev) => ({
          ...prev,
          familyLogs: mergeById(prev.familyLogs, cloudLogs),
        }));
      },
      onPairingCodes: (cloudCodes) => {
        setState((prev) => {
          const map = new Map<string, PairingCodeRecord>();
          prev.pairingCodes.forEach((p) => map.set(p.code, p));
          cloudCodes.forEach((p) => map.set(p.code, p));
          return { ...prev, pairingCodes: Array.from(map.values()) };
        });
      },
      onCaregiverLinks: (cloudLinks) => {
        setState((prev) => ({
          ...prev,
          caregiverLinks: mergeById(prev.caregiverLinks, cloudLinks),
        }));
      },
      onArtworks: (cloudArts) => {
        setState((prev) => ({
          ...prev,
          artworks: mergeById(prev.artworks, cloudArts),
        }));
      },
    });

    return () => unsub();
  }, [authUser, activeSpace]);

  // Fetch strictly scoped linked child data when Parent is signed in
  useEffect(() => {
    if (!authUser || activeSpace !== 'family') return;
    void ensureUserProfile(authUser, 'parent');
    let cancelled = false;
    void fetchCaregiverLinkedData(authUser).then((res) => {
      if (cancelled) return;
      if (res.children.length > 0) {
        const ids = res.children.map((c) => c.id);
        setFamilyLinkedChildIds((prev) => Array.from(new Set([...prev, ...ids])));
        setFamilySelectedChildId((prev) => prev || ids[0]);
        setState((prev) => ({
          ...prev,
          children: mergeById(prev.children, res.children),
          assignments: mergeById(prev.assignments, res.assignments),
          sessions: mergeById(prev.sessions, res.sessions),
          observations: mergeById(prev.observations, res.observations),
          messages: mergeById(prev.messages, res.messages),
          familyLogs: mergeById(prev.familyLogs, res.familyLogs),
          artworks: mergeById(prev.artworks, res.artworks),
          caregiverLinks: mergeById(prev.caregiverLinks, res.links),
        }));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [authUser, activeSpace]);

  const allActivities = useMemo(
    () => [...state.customActivities, ...BUILT_IN_ACTIVITIES],
    [state.customActivities]
  );

  const teacherActiveChild = useMemo(
    () => state.children.find((c) => c.id === state.activeChildId) ?? state.children[0],
    [state.children, state.activeChildId]
  );

  const childSpaceProfile = useMemo(() => {
    if (childSessionMode === 'guest') return GUEST_CHILD_PROFILE;
    if (boundChildId) {
      return state.children.find((c) => c.id === boundChildId) ?? GUEST_CHILD_PROFILE;
    }
    return GUEST_CHILD_PROFILE;
  }, [childSessionMode, boundChildId, state.children]);

  const familyLinkedChildren = useMemo(() => {
    const idSet = new Set(familyLinkedChildIds);
    return state.children.filter((c) => idSet.has(c.id));
  }, [state.children, familyLinkedChildIds]);

  // Children authorized for this adult to open on child device (NEVER arbitrary classmates!)
  const authorizedChildrenForChildGate = useMemo(() => {
    if (teacherSessionOpen) {
      return state.children.filter((c) => !c.archived);
    }
    if (familyLinkedChildren.length > 0) {
      return familyLinkedChildren;
    }
    return [];
  }, [teacherSessionOpen, state.children, familyLinkedChildren]);

  // Screen-time wellness monitor ONLY inside Child Space / Focused Gameplay
  useEffect(() => {
    const inChildArea =
      (activeSpace === 'child' && childSessionMode !== null) ||
      (Boolean(playingActivity) && !presentationMode);
    if (!inChildArea || screenTimeBannerOpen) return;

    const timer = window.setInterval(() => {
      setMinutesElapsed((prev) => {
        const next = prev + 1;
        if (next >= state.teacherSettings.screenTimeReminderMinutes) {
          setScreenTimeBannerOpen(true);
          speakText(SONCA_RELAX_SPEECH, {
            enabled: state.inclusive.soundEnabled,
            rate: state.inclusive.speechRate,
            volume: state.inclusive.voiceVolume,
            tone: 'relax',
          });
        }
        return next;
      });
    }, 60_000);

    return () => window.clearInterval(timer);
  }, [
    activeSpace,
    childSessionMode,
    playingActivity,
    presentationMode,
    screenTimeBannerOpen,
    state.teacherSettings.screenTimeReminderMinutes,
    state.inclusive.soundEnabled,
    state.inclusive.speechRate,
    state.inclusive.voiceVolume,
  ]);

  useEffect(() => {
    if (!state.inclusive.soundEnabled) {
      stopSpeaking();
    }
  }, [state.inclusive.soundEnabled]);

  // Sync gentle preschool background music (auto-ducks while teacher voice speaks; never auto-plays when disabled)
  useEffect(() => {
    syncBackgroundMusic({
      enabled: state.inclusive.backgroundMusicEnabled,
      volume: state.inclusive.bgMusicVolume,
    });
  }, [state.inclusive.backgroundMusicEnabled, state.inclusive.bgMusicVolume]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      stopBackgroundMusic();
    };
  }, []);

  const handleSpeak = useCallback(
    (
      text: string,
      tone: SpeechTone = 'instruction',
      customAudioDataUrl?: string,
      sourceId?: string
    ) => {
      speakText(text, {
        enabled: state.inclusive.soundEnabled,
        rate: state.inclusive.speechRate,
        volume: state.inclusive.voiceVolume,
        tone,
        customAudioDataUrl,
        sourceId: sourceId ?? 'sonca-voice',
        userTriggered: true,
      });
    },
    [state.inclusive.soundEnabled, state.inclusive.speechRate, state.inclusive.voiceVolume]
  );

  // =========================================================================
  // Auth & Pairing Code Handlers
  // =========================================================================
  const handleSignInGoogle = async (role: 'teacher' | 'parent') => {
    const user = await signInWithGoogle();
    await ensureUserProfile(user, role);
    if (role === 'teacher') {
      setTeacherSessionOpen(true);
    }
    await flushPendingMutations(user);
    setPendingSyncCount(getPendingQueueCount());
  };

  const handleSignOut = async () => {
    await signOutUser();
    setTeacherSessionOpen(false);
    setFamilyLinkedChildIds([]);
    setFamilySelectedChildId('');
    setBoundChildId(null);
    setChildSessionMode(null);
    setActiveSpace('welcome');
  };

  const localPairingChildLookup = (code: string): ChildProfile | null => {
    const normalized = code.trim().toUpperCase();
    const record = state.pairingCodes.find(
      (pc) =>
        pc.code === normalized &&
        !pc.revoked &&
        Date.parse(pc.expiresAt) > Date.now()
    );
    if (!record) return null;
    return state.children.find((c) => c.id === record.childId) ?? null;
  };

  const handleGeneratePairingCode = (child: ChildProfile): PairingCodeRecord => {
    const now = new Date();
    const expires = new Date(now.getTime() + 14 * 86400_000);
    const record: PairingCodeRecord = {
      code: generateSecurePairingCode(),
      childId: child.id,
      childNickname: child.name,
      childAvatar: child.avatarEmoji,
      ageGroup: child.ageGroup,
      className: child.className ?? 'Lớp Sơn Ca',
      teacherUid: authUser?.uid ?? 'local-teacher',
      teacherName: brand.authorTitleName,
      revoked: false,
      expiresAt: expires.toISOString(),
      createdAt: now.toISOString(),
    };
    setState((prev) => ({
      ...prev,
      pairingCodes: [record, ...prev.pairingCodes],
    }));
    void syncPairingCodeToCloud(authUser, record);
    return record;
  };

  const handleRevokePairingCode = (code: string) => {
    let updated: PairingCodeRecord | undefined;
    setState((prev) => ({
      ...prev,
      pairingCodes: prev.pairingCodes.map((pc) => {
        if (pc.code !== code) return pc;
        updated = { ...pc, revoked: true };
        return updated;
      }),
    }));
    if (updated) {
      void syncPairingCodeToCloud(authUser, updated);
    }
  };

  const handleRedeemPairingCode = async (
    code: string,
    relationship: string
  ): Promise<{ ok: boolean; error?: string; childId?: string }> => {
    if (!authUser) {
      const localChild = localPairingChildLookup(code);
      if (localChild) {
        setFamilyLinkedChildIds((prev) =>
          prev.includes(localChild.id) ? prev : [...prev, localChild.id]
        );
        setFamilySelectedChildId(localChild.id);
        setFamilyForceGate(false);
        return { ok: true, childId: localChild.id };
      }
      return { ok: false, error: 'Vui lòng đăng nhập Google để kết nối bằng mã từ thiết bị khác.' };
    }

    const res = await redeemPairingCodeOnline(authUser, code, relationship);
    if (!res.ok || !res.link) {
      return { ok: false, error: res.error };
    }

    const linkedChildId = res.link.childId;
    setFamilyLinkedChildIds((prev) =>
      prev.includes(linkedChildId) ? prev : [...prev, linkedChildId]
    );
    setFamilySelectedChildId(linkedChildId);
    setFamilyForceGate(false);

    setState((prev) => ({
      ...prev,
      children: res.child ? mergeById(prev.children, [res.child]) : prev.children,
      caregiverLinks: mergeById(prev.caregiverLinks, [res.link!]),
    }));

    // Refresh full scoped child data from Firestore
    const fresh = await fetchCaregiverLinkedData(authUser);
    setState((prev) => ({
      ...prev,
      children: mergeById(prev.children, fresh.children),
      assignments: mergeById(prev.assignments, fresh.assignments),
      sessions: mergeById(prev.sessions, fresh.sessions),
      observations: mergeById(prev.observations, fresh.observations),
      messages: mergeById(prev.messages, fresh.messages),
      familyLogs: mergeById(prev.familyLogs, fresh.familyLogs),
      artworks: mergeById(prev.artworks, fresh.artworks),
    }));

    return { ok: true, childId: linkedChildId };
  };

  // =========================================================================
  // Core Educational CRUD & Real-Time Assignment / Gameplay Handlers
  // =========================================================================
  const handleAddChild = (payload: {
    name: string;
    avatarEmoji: string;
    ageGroup: AgeGroup;
    className: string;
    groupName: string;
  }) => {
    const nowIso = new Date().toISOString();
    const newChild: ChildProfile = {
      id: `be-${Date.now()}`,
      teacherUid: authUser?.uid,
      name: payload.name,
      avatarEmoji: payload.avatarEmoji,
      ageGroup: payload.ageGroup,
      className: payload.className,
      groupName: payload.groupName,
      archived: false,
      preferredLevel:
        payload.ageGroup === '3-4'
          ? 'lam_quen'
          : payload.ageGroup === '4-5'
          ? 'kham_pha'
          : 'thu_suc',
      autoAdaptLevel: true,
      records: [],
      garden: [],
      teacherNoteForFamily: `Chào mừng ${payload.name} đến với ${brand.appName}! Gia đình cùng bé khám phá thật vui mỗi ngày nhé!`,
      isSample: false,
      createdAt: nowIso,
    };

    setState((prev) => ({
      ...prev,
      activeChildId: newChild.id,
      children: [...prev.children, newChild],
    }));
    void syncChildToCloud(authUser, newChild);
  };

  const handleUpdateChild = (id: string, patch: Partial<ChildProfile>) => {
    let target: ChildProfile | undefined;
    setState((prev) => ({
      ...prev,
      children: prev.children.map((c) => {
        if (c.id !== id) return c;
        target = { ...c, ...patch };
        return target;
      }),
    }));
    if (target) {
      void syncChildToCloud(authUser, target);
    }
  };

  const handleDeleteChild = (id: string) => {
    setState((prev) => {
      const remaining = prev.children.filter((c) => c.id !== id);
      return {
        ...prev,
        activeChildId:
          prev.activeChildId === id ? remaining[0]?.id ?? '' : prev.activeChildId,
        children: remaining.length > 0 ? remaining : createCleanEmptyState().children,
      };
    });
    void deleteChildFromCloud(authUser, id);
  };

  const handleSendAssignments = (payload: {
    activities: ActivityItem[];
    targetScope: 'class' | 'group' | 'child';
    targetChildIds: string[];
    groupName?: string;
    topic: string;
    teacherNote: string;
    startDate: string;
    recommendedWindow: string;
  }) => {
    const nowIso = new Date().toISOString();
    const batchId = `batch-${Date.now()}`;
    const created: AssignedActivity[] = [];

    payload.targetChildIds.forEach((childId) => {
      payload.activities.forEach((act, idx) => {
        const asg: AssignedActivity = {
          id: `asg-${batchId}-${childId}-${idx}`,
          batchId,
          teacherUid: authUser?.uid,
          childId,
          targetScope: payload.targetScope,
          groupName: payload.groupName,
          activityId: act.id,
          activityTitle: act.title,
          worldId: act.worldId,
          topic: payload.topic,
          teacherNote: payload.teacherNote,
          startDate: payload.startDate,
          recommendedWindow: payload.recommendedWindow,
          orderIndex: idx,
          status: 'chua_kham_pha',
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        created.push(asg);
        void syncAssignmentToCloud(authUser, asg);
      });
    });

    setState((prev) => ({
      ...prev,
      assignments: [...created, ...prev.assignments],
    }));
  };

  const handleDeleteAssignment = (id: string) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.filter((a) => a.id !== id),
    }));
  };

  const handleStartActivity = (
    activity: ActivityItem,
    queue?: ActivityItem[],
    options?: {
      presentation?: boolean;
      assignment?: AssignedActivity;
      returnSpace?: ActiveSpace;
    }
  ) => {
    const isPres = Boolean(options?.presentation);
    const asg = options?.assignment ?? null;
    const retSpace = options?.returnSpace ?? activeSpace;
    const nowIso = new Date().toISOString();

    setPlayQueue(queue && queue.length > 0 ? queue : [activity]);
    setPlayingActivity(activity);
    setActiveAssignment(asg);
    setPresentationMode(isPres);
    setPlayingReturnSpace(retSpace);
    setPlayingStartedAtIso(nowIso);

    // Mark teacher-assigned activity as "dang_kham_pha" immediately when real child starts it
    if (asg && !isPres && childSessionMode !== 'guest' && asg.status === 'chua_kham_pha') {
      setState((prev) => ({
        ...prev,
        assignments: prev.assignments.map((a) =>
          a.id === asg.id ? { ...a, status: 'dang_kham_pha', updatedAt: nowIso } : a
        ),
      }));
      void updateAssignmentStatusCloud(authUser, asg.id, 'dang_kham_pha');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getCurrentPlayingChild = (): ChildProfile | null => {
    if (presentationMode) return null;
    if (playingReturnSpace === 'family') {
      return familyLinkedChildren.find((c) => c.id === familySelectedChildId) ?? familyLinkedChildren[0] ?? null;
    }
    if (childSessionMode === 'guest') return null;
    if (boundChildId) {
      return state.children.find((c) => c.id === boundChildId) ?? null;
    }
    return null;
  };

  const handleFinishActivity = (stats: {
    attempts: number;
    usedHint: boolean;
    hintsUsed: number;
    durationSec: number;
    events: ActivitySessionEvent[];
  }): GardenRewardKind => {
    const act = playingActivity;
    const targetChild = getCurrentPlayingChild();
    const existingGardenCount = targetChild?.garden.length ?? 0;
    const rewardKind = pickNextGardenReward(existingGardenCount);

    // Guest Mode & Classroom Presentation Mode NEVER write to any child's profile!
    if (!act || !targetChild) return rewardKind;

    const nowIso = new Date().toISOString();
    const xPercent = 14 + ((existingGardenCount * 19) % 74);
    const isSkyReward = rewardKind === 'buom' || rewardKind === 'nang';
    const yPercent = isSkyReward
      ? 22 + ((existingGardenCount * 11) % 24)
      : 54 + ((existingGardenCount * 13) % 26);

    const sessionId = `sess-${targetChild.id}-${act.id}-${Date.parse(playingStartedAtIso) || Date.now()}`;
    const newSession: ActivitySessionRecord = {
      id: sessionId,
      childId: targetChild.id,
      teacherUid: targetChild.teacherUid ?? authUser?.uid,
      assignmentId: activeAssignment?.id,
      activityId: act.id,
      activityTitle: act.title,
      worldId: act.worldId,
      domain: act.domain,
      source: activeAssignment ? 'assigned' : 'self_selected',
      status: 'completed',
      attempts: stats.attempts,
      hintsUsed: stats.hintsUsed,
      independenceLevel: computeAssessmentLevel(stats.attempts, stats.usedHint),
      durationSec: stats.durationSec,
      events: stats.events,
      startedAt: playingStartedAtIso || nowIso,
      completedAt: nowIso,
      updatedAt: nowIso,
    };

    let updatedChild: ChildProfile | undefined;

    setState((prev) => ({
      ...prev,
      children: prev.children.map((child) => {
        if (child.id !== targetChild.id) return child;
        updatedChild = {
          ...child,
          records: [
            ...child.records,
            {
              id: `rec-${targetChild.id}-${Date.now()}`,
              activityId: act.id,
              activityTitle: act.title,
              worldId: act.worldId,
              domain: act.domain,
              completedAt: nowIso,
              attempts: stats.attempts,
              usedHint: stats.usedHint,
              supportLevel: computeSupportLevel(stats.attempts, stats.usedHint),
              assignmentId: activeAssignment?.id,
              source: activeAssignment ? 'assigned' : 'self_selected',
              durationSec: stats.durationSec,
            },
          ],
          garden: [
            ...child.garden,
            {
              id: `garden-${Date.now()}`,
              kind: rewardKind,
              activityTitle: act.title,
              earnedAt: nowIso,
              xPercent,
              yPercent,
            },
          ],
        };
        return updatedChild;
      }),
      assignments: prev.assignments.map((a) =>
        activeAssignment && a.id === activeAssignment.id
          ? { ...a, status: 'da_kham_pha', updatedAt: nowIso }
          : a
      ),
      sessions: [newSession, ...prev.sessions.filter((s) => s.id !== sessionId)],
    }));

    if (updatedChild) {
      void syncChildToCloud(authUser, updatedChild);
    }
    void syncSessionToCloud(authUser, newSession);
    if (activeAssignment) {
      void updateAssignmentStatusCloud(authUser, activeAssignment.id, 'da_kham_pha');
    }

    return rewardKind;
  };

  const handleExitActivity = (summary?: {
    completed: boolean;
    attempts: number;
    hintsUsed: number;
    durationSec: number;
    events: ActivitySessionEvent[];
  }) => {
    const act = playingActivity;
    const targetChild = getCurrentPlayingChild();

    // If child paused before completion, save paused session so "Tiếp tục hoạt động đang làm" works!
    if (act && targetChild && summary && !summary.completed) {
      const nowIso = new Date().toISOString();
      const sessionId = `sess-${targetChild.id}-${act.id}-${Date.parse(playingStartedAtIso) || Date.now()}`;
      const pausedSession: ActivitySessionRecord = {
        id: sessionId,
        childId: targetChild.id,
        teacherUid: targetChild.teacherUid ?? authUser?.uid,
        assignmentId: activeAssignment?.id,
        activityId: act.id,
        activityTitle: act.title,
        worldId: act.worldId,
        domain: act.domain,
        source: activeAssignment ? 'assigned' : 'self_selected',
        status: 'paused',
        attempts: summary.attempts,
        hintsUsed: summary.hintsUsed,
        independenceLevel: 'dang_tien_bo',
        durationSec: summary.durationSec,
        events: summary.events,
        startedAt: playingStartedAtIso || nowIso,
        updatedAt: nowIso,
      };
      setState((prev) => ({
        ...prev,
        sessions: [pausedSession, ...prev.sessions.filter((s) => s.id !== sessionId)],
      }));
      void syncSessionToCloud(authUser, pausedSession);
    }

    stopSpeaking();
    setPlayingActivity(null);
    setActiveAssignment(null);
    setPresentationMode(false);
    setActiveSpace(playingReturnSpace);
  };

  const handleSaveArtwork = (title: string, dataUrl: string) => {
    const targetChild = getCurrentPlayingChild();
    if (!targetChild) return; // Never save artwork in Guest or Classroom Presentation mode
    const nowIso = new Date().toISOString();
    const art = {
      id: `art-${targetChild.id}-${Date.now()}`,
      title,
      dataUrl,
      createdAt: nowIso,
      childId: targetChild.id,
      teacherUid: targetChild.teacherUid ?? authUser?.uid,
      activityId: playingActivity?.id,
      sharedWithFamily: true,
    };
    setState((prev) => ({
      ...prev,
      artworks: [art, ...prev.artworks],
    }));
    void syncArtworkToCloud(authUser, art);
  };

  const handleDeleteArtwork = (id: string) => {
    setState((prev) => ({
      ...prev,
      artworks: prev.artworks.filter((a) => a.id !== id),
    }));
  };

  const handleAddObservation = (obs: Omit<TeacherObservation, 'id'>) => {
    const targetChild = state.children.find((c) => c.id === obs.childId);
    const created: TeacherObservation = {
      ...obs,
      id: `obs-${obs.childId}-${Date.now()}`,
      teacherUid: targetChild?.teacherUid ?? authUser?.uid,
      createdAt: obs.createdAt ?? new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      observations: [...prev.observations, created],
    }));
    void syncObservationToCloud(authUser, created);
  };

  const handleSendTeacherMessage = (payload: {
    targetChildIds: string[];
    category: FamilyMessageCategory;
    content: string;
  }) => {
    const nowIso = new Date().toISOString();
    const created: FamilyMessageRecord[] = payload.targetChildIds.map((childId, idx) => {
      const child = state.children.find((c) => c.id === childId);
      const msg: FamilyMessageRecord = {
        id: `msg-${childId}-${Date.now()}-${idx}`,
        teacherUid: child?.teacherUid ?? authUser?.uid,
        childId,
        senderRole: 'teacher',
        senderUid: authUser?.uid,
        senderName: brand.authorTitleName,
        category: payload.category,
        content: payload.content,
        readByRecipient: false,
        createdAt: nowIso,
      };
      void syncMessageToCloud(authUser, msg);
      return msg;
    });

    setState((prev) => ({
      ...prev,
      messages: [...created, ...prev.messages],
    }));
  };

  const handleSendFamilyMessage = (childId: string, content: string) => {
    const child = state.children.find((c) => c.id === childId);
    const nowIso = new Date().toISOString();
    const msg: FamilyMessageRecord = {
      id: `msg-fam-${childId}-${Date.now()}`,
      teacherUid: child?.teacherUid ?? authUser?.uid,
      childId,
      senderRole: 'family',
      senderUid: authUser?.uid,
      senderName: authUser?.displayName || `Gia đình ${child?.name ?? 'bé'}`,
      category: 'chia_se_tu_gia_dinh',
      content,
      readByRecipient: false,
      createdAt: nowIso,
    };
    setState((prev) => ({
      ...prev,
      messages: [msg, ...prev.messages],
    }));
    void syncMessageToCloud(authUser, msg);
  };

  const handleLogFamilyHomeActivity = (payload: {
    childId: string;
    activityTitle: string;
    worldId?: WorldId;
    reflectionNote: string;
  }) => {
    const child = state.children.find((c) => c.id === payload.childId);
    const nowIso = new Date().toISOString();
    const log = {
      id: `flog-${payload.childId}-${Date.now()}`,
      teacherUid: child?.teacherUid ?? authUser?.uid,
      childId: payload.childId,
      parentUid: authUser?.uid,
      parentName: authUser?.displayName || `Gia đình ${child?.name ?? 'bé'}`,
      activityTitle: payload.activityTitle,
      worldId: payload.worldId,
      completedAtHome: true,
      reflectionNote: payload.reflectionNote,
      createdAt: nowIso,
    };
    setState((prev) => ({
      ...prev,
      familyLogs: [log, ...prev.familyLogs],
    }));
    void syncFamilyLogToCloud(authUser, log);
  };

  const handleSaveCustomActivity = (activity: ActivityItem) => {
    setState((prev) => ({
      ...prev,
      customActivities: [
        activity,
        ...prev.customActivities.filter((a) => a.id !== activity.id),
      ],
    }));
    void syncCustomMaterialToCloud(authUser, activity);
  };

  const handleDeleteCustomActivity = (id: string) => {
    setState((prev) => ({
      ...prev,
      customActivities: prev.customActivities.filter((a) => a.id !== id),
    }));
  };

  const handleToggleFavorite = (activityId: string) => {
    setState((prev) => {
      const exists = prev.teacherSettings.favoriteActivityIds.includes(activityId);
      return {
        ...prev,
        teacherSettings: {
          ...prev.teacherSettings,
          favoriteActivityIds: exists
            ? prev.teacherSettings.favoriteActivityIds.filter((id) => id !== activityId)
            : [...prev.teacherSettings.favoriteActivityIds, activityId],
        },
      };
    });
  };

  const handleUpdateBrand = (patch: Partial<BrandProfile>) => {
    let nextBrand: BrandProfile | undefined;
    setState((prev) => {
      nextBrand = {
        ...prev.brand,
        ...patch,
        colors: {
          ...prev.brand.colors,
          ...(patch.colors ?? {}),
        },
      };
      return { ...prev, brand: nextBrand };
    });
    if (nextBrand) {
      void syncBrandToCloud(authUser, nextBrand);
    }
  };

  const handleResetBrand = () => {
    const resetBrand = {
      ...DEFAULT_BRAND_PROFILE,
      colors: { ...DEFAULT_BRAND_PROFILE.colors },
    };
    setState((prev) => ({ ...prev, brand: resetBrand }));
    void syncBrandToCloud(authUser, resetBrand);
  };

  // Play queue navigation
  const currentQueueIndex = playingActivity
    ? playQueue.findIndex((a) => a.id === playingActivity.id)
    : -1;
  const hasNextInQueue = currentQueueIndex >= 0 && currentQueueIndex < playQueue.length - 1;

  const handleNextInQueue = () => {
    if (hasNextInQueue) {
      setPlayingActivity(playQueue[currentQueueIndex + 1]);
      setPlayingStartedAtIso(new Date().toISOString());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const rootClasses = [
    'min-h-screen relative text-[#1E293B]',
    state.inclusive.reduceMotion ? 'reduce-motion' : '',
    state.inclusive.largeVisuals ? 'large-visuals' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={rootClasses}>
      <AmbientBackdrop reduceMotion={state.inclusive.reduceMotion} />

      {/* FOCUSED GAMEPLAY MODE (Fullscreen clean distraction-free stage) */}
      {playingActivity ? (
        <ActivityPlayer
          activity={playingActivity}
          brand={brand}
          inclusive={state.inclusive}
          presentationMode={presentationMode}
          guestMode={!presentationMode && childSessionMode === 'guest' && playingReturnSpace === 'child'}
          teacherAssignmentNote={activeAssignment?.teacherNote}
          onToggleSound={() =>
            setState((prev) => ({
              ...prev,
              inclusive: { ...prev.inclusive, soundEnabled: !prev.inclusive.soundEnabled },
            }))
          }
          onOpenAudioSettings={() => setInclusiveOpen(true)}
          onBack={handleExitActivity}
          onGoHome={() => handleExitActivity()}
          hasNextActivity={hasNextInQueue}
          onNextActivity={handleNextInQueue}
          onSaveArtwork={handleSaveArtwork}
          onFinishActivity={handleFinishActivity}
        />
      ) : activeSpace === 'welcome' ? (
        /* INTERFACE 1: MÀN HÌNH CHÀO MỪNG */
        <WelcomeScreen
          brand={brand}
          inclusive={state.inclusive}
          onToggleSound={() =>
            setState((prev) => ({
              ...prev,
              inclusive: { ...prev.inclusive, soundEnabled: !prev.inclusive.soundEnabled },
            }))
          }
          onOpenAudioSettings={() => setInclusiveOpen(true)}
          onSelectSpace={(space) => {
            stopSpeaking();
            setActiveSpace(space);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenAbout={() => {
            stopSpeaking();
            setActiveSpace('about');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      ) : activeSpace === 'about' ? (
        /* BRAND & CREATOR ABOUT PAGE */
        <CreatorAboutView
          brand={brand}
          inclusive={state.inclusive}
          onUpdateBrand={handleUpdateBrand}
          onGoHome={() => setActiveSpace('welcome')}
          onOpenTeacherCorner={() => setActiveSpace('teacher')}
        />
      ) : activeSpace === 'child' ? (
        /* INTERFACE 2: KHÔNG GIAN BÉ CÙNG KHÁM PHÁ */
        childSessionMode === null ? (
          <SpaceAccessGate
            targetSpace="child"
            brand={brand}
            authUser={authUser}
            authLoading={authLoading}
            authorizedChildren={authorizedChildrenForChildGate}
            localPairingChildLookup={localPairingChildLookup}
            onSignInGoogle={handleSignInGoogle}
            onRedeemPairingCode={handleRedeemPairingCode}
            onEnterChildLinked={(cid) => {
              setBoundChildId(cid);
              setChildSessionMode('linked');
            }}
            onEnterChildGuest={() => {
              setBoundChildId(null);
              setChildSessionMode('guest');
            }}
            onEnterTeacherOfflineLocal={() => {}}
            onEnterFamilyLocalChild={() => {}}
            onBackWelcome={() => setActiveSpace('welcome')}
            onOpenAbout={() => setActiveSpace('about')}
          />
        ) : (
          <ChildSpaceView
            brand={brand}
            mode={childSessionMode}
            activeChild={childSpaceProfile}
            allActivities={allActivities}
            assignments={state.assignments}
            sessions={state.sessions}
            artworks={state.artworks}
            showEnglishWorld={state.teacherSettings.showEnglishWorld}
            inclusive={state.inclusive}
            onToggleSound={() =>
              setState((prev) => ({
                ...prev,
                inclusive: { ...prev.inclusive, soundEnabled: !prev.inclusive.soundEnabled },
              }))
            }
            onOpenInclusive={() => setInclusiveOpen(true)}
            onStartActivity={(act, queue, asg) =>
              handleStartActivity(act, queue, {
                presentation: false,
                assignment: asg,
                returnSpace: 'child',
              })
            }
            onDeleteArtwork={handleDeleteArtwork}
            onSpeakText={handleSpeak}
            onOpenAbout={() => setActiveSpace('about')}
            onExitSpace={() => {
              stopSpeaking();
              setChildSessionMode(null);
              setBoundChildId(null);
              setActiveSpace('welcome');
            }}
          />
        )
      ) : activeSpace === 'teacher' ? (
        /* INTERFACE 3: KHÔNG GIAN GÓC HỌC LIỆU CỦA CÔ NHUNG */
        !teacherSessionOpen && !authUser ? (
          <SpaceAccessGate
            targetSpace="teacher"
            brand={brand}
            authUser={authUser}
            authLoading={authLoading}
            authorizedChildren={[]}
            localPairingChildLookup={localPairingChildLookup}
            onSignInGoogle={handleSignInGoogle}
            onRedeemPairingCode={handleRedeemPairingCode}
            onEnterChildLinked={() => {}}
            onEnterChildGuest={() => {}}
            onEnterTeacherOfflineLocal={() => setTeacherSessionOpen(true)}
            onEnterFamilyLocalChild={() => {}}
            onBackWelcome={() => setActiveSpace('welcome')}
            onOpenAbout={() => setActiveSpace('about')}
          />
        ) : (
          <TeacherCornerView
            state={state}
            activeChild={teacherActiveChild}
            allActivities={allActivities}
            authUser={authUser}
            pendingSyncCount={pendingSyncCount}
            onSignInGoogle={() => handleSignInGoogle('teacher')}
            onSignOut={handleSignOut}
            onSelectChild={(id) => setState((prev) => ({ ...prev, activeChildId: id }))}
            onAddChild={handleAddChild}
            onUpdateChild={handleUpdateChild}
            onDeleteChild={handleDeleteChild}
            onGeneratePairingCode={handleGeneratePairingCode}
            onRevokePairingCode={handleRevokePairingCode}
            onSendAssignments={handleSendAssignments}
            onDeleteAssignment={handleDeleteAssignment}
            onUpdateFamilyNote={(cid, note) =>
              handleUpdateChild(cid, { teacherNoteForFamily: note })
            }
            onAddObservation={handleAddObservation}
            onSendMessage={handleSendTeacherMessage}
            onSaveCustomActivity={handleSaveCustomActivity}
            onDeleteCustomActivity={handleDeleteCustomActivity}
            onToggleFavorite={handleToggleFavorite}
            onUpdateTeacherSettings={(patch) =>
              setState((prev) => ({
                ...prev,
                teacherSettings: { ...prev.teacherSettings, ...patch },
              }))
            }
            onUpdateInclusive={(patch) =>
              setState((prev) => ({
                ...prev,
                inclusive: { ...prev.inclusive, ...patch },
              }))
            }
            onUpdateBrand={handleUpdateBrand}
            onResetBrand={handleResetBrand}
            onClearSampleData={() => setState(createCleanEmptyState())}
            onImportStateJson={(imported) =>
              setState({
                ...loadAppState(),
                ...imported,
                brand: imported.brand ?? {
                  ...DEFAULT_BRAND_PROFILE,
                  colors: { ...DEFAULT_BRAND_PROFILE.colors },
                },
              })
            }
            onLaunchActivity={(act, queue, pres) =>
              handleStartActivity(act, queue, {
                presentation: Boolean(pres),
                returnSpace: 'teacher',
              })
            }
            onOpenAudioSettings={() => setInclusiveOpen(true)}
            onOpenAbout={() => setActiveSpace('about')}
            onExitSpace={() => {
              stopSpeaking();
              setActiveSpace('welcome');
            }}
          />
        )
      ) : (
        /* INTERFACE 4: KHÔNG GIAN GIA ĐÌNH CÙNG BÉ */
        familyLinkedChildren.length === 0 || familyForceGate ? (
          <SpaceAccessGate
            targetSpace="family"
            brand={brand}
            authUser={authUser}
            authLoading={authLoading}
            authorizedChildren={[]}
            localPairingChildLookup={localPairingChildLookup}
            onSignInGoogle={handleSignInGoogle}
            onRedeemPairingCode={handleRedeemPairingCode}
            onEnterChildLinked={() => {}}
            onEnterChildGuest={() => {}}
            onEnterTeacherOfflineLocal={() => {}}
            onEnterFamilyLocalChild={(cid) => {
              setFamilyLinkedChildIds((prev) =>
                prev.includes(cid) ? prev : [...prev, cid]
              );
              setFamilySelectedChildId(cid);
              setFamilyForceGate(false);
            }}
            onBackWelcome={() => {
              setFamilyForceGate(false);
              setActiveSpace('welcome');
            }}
            onOpenAbout={() => setActiveSpace('about')}
          />
        ) : (
          <FamilyCornerView
            brand={brand}
            authUser={authUser}
            linkedChildren={familyLinkedChildren}
            selectedChildId={familySelectedChildId || familyLinkedChildren[0]?.id || ''}
            onSelectChild={setFamilySelectedChildId}
            allActivities={allActivities}
            assignments={state.assignments}
            sharedObservations={state.observations.filter((o) => o.sharedWithFamily)}
            messages={state.messages}
            familyLogs={state.familyLogs}
            sharedArtworks={state.artworks.filter((a) => a.sharedWithFamily !== false)}
            onStartActivityForChild={(act, asg) =>
              handleStartActivity(act, [act], {
                presentation: false,
                assignment: asg,
                returnSpace: 'family',
              })
            }
            onSendFamilyMessage={handleSendFamilyMessage}
            onLogFamilyHomeActivity={handleLogFamilyHomeActivity}
            onLinkAnotherCode={() => setFamilyForceGate(true)}
            onOpenAudioSettings={() => setInclusiveOpen(true)}
            onOpenAbout={() => setActiveSpace('about')}
            onExitSpace={() => {
              stopSpeaking();
              setFamilyForceGate(false);
              setActiveSpace('welcome');
            }}
          />
        )
      )}

      {/* Inclusive Education & SON CA VOICE Settings Drawer */}
      <InclusiveDrawer
        open={inclusiveOpen}
        settings={state.inclusive}
        onChange={(next) => setState((prev) => ({ ...prev, inclusive: next }))}
        onClose={() => setInclusiveOpen(false)}
      />

      {/* Gentle Screen-Time Wellness Reminder */}
      <ScreenTimeBanner
        open={screenTimeBannerOpen}
        minutesElapsed={minutesElapsed}
        customMascotDataUrl={brand.customMascotDataUrl}
        onSpeakReminder={() => handleSpeak(SONCA_RELAX_SPEECH, 'relax')}
        onDismiss={() => {
          setScreenTimeBannerOpen(false);
          setMinutesElapsed(0);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <FirebaseErrorBoundary>
      <AppContent />
    </FirebaseErrorBoundary>
  );
}
