import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  deleteDoc,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  ActivityItem,
  ActivitySessionRecord,
  ArtworkItem,
  AssignedActivity,
  BrandProfile,
  CaregiverLinkRecord,
  ChildProfile,
  FamilyHomeLogRecord,
  FamilyMessageRecord,
  PairingCodeRecord,
  TeacherObservation,
} from '../types/app';

const PENDING_QUEUE_KEY = 'son_ca_pending_sync_queue_v1';

export interface PendingMutation {
  id: string;
  collectionName: string;
  docId: string;
  payload: Record<string, unknown>;
  operation: 'set' | 'update' | 'delete';
  createdAt: string;
}

function loadPendingQueue(): PendingMutation[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PENDING_QUEUE_KEY);
    return raw ? (JSON.parse(raw) as PendingMutation[]) : [];
  } catch {
    return [];
  }
}

function savePendingQueue(queue: PendingMutation[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PENDING_QUEUE_KEY, JSON.stringify(queue));
  } catch {
    // Ignore quota errors
  }
}

export function enqueuePendingMutation(mutation: PendingMutation) {
  const queue = loadPendingQueue();
  const next = [...queue.filter((m) => m.id !== mutation.id), mutation];
  savePendingQueue(next);
}

export function getPendingQueueCount(): number {
  return loadPendingQueue().length;
}

function hydrateTimestamps(obj: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (
      (k === 'createdAt' ||
        k === 'updatedAt' ||
        k === 'expiresAt' ||
        k === 'startedAt' ||
        k === 'completedAt') &&
      typeof v === 'string'
    ) {
      const ms = Date.parse(v);
      out[k] = Number.isNaN(ms) ? Timestamp.now() : Timestamp.fromMillis(ms);
    } else if (v !== undefined) {
      out[k] = v;
    }
  }
  return out;
}

function isoFromTimestamp(val: unknown): string {
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp).toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export async function flushPendingMutations(user: User | null): Promise<number> {
  if (!user) return 0;
  const queue = loadPendingQueue();
  if (queue.length === 0) return 0;

  const remaining: PendingMutation[] = [];
  let flushed = 0;

  for (const item of queue) {
    try {
      const ref = doc(db, item.collectionName, item.docId);
      if (item.operation === 'delete') {
        await deleteDoc(ref);
      } else if (item.operation === 'update') {
        await updateDoc(ref, hydrateTimestamps(item.payload));
      } else {
        await setDoc(ref, hydrateTimestamps(item.payload), { merge: true });
      }
      flushed += 1;
    } catch {
      remaining.push(item);
    }
  }

  savePendingQueue(remaining);
  return flushed;
}

export async function ensureUserProfile(user: User, role: 'teacher' | 'parent'): Promise<void> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    const now = Timestamp.now();
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        email: user.email ?? '',
        displayName: user.displayName ?? (role === 'teacher' ? 'Cô giáo Sơn Ca' : 'Gia đình bé'),
        role,
        createdAt: now,
        updatedAt: now,
      });
    } else {
      await updateDoc(ref, {
        displayName: user.displayName ?? snap.data().displayName ?? '',
        updatedAt: now,
      });
    }
  } catch (err) {
    console.warn('Could not sync user profile online:', path, err);
  }
}

export async function syncChildToCloud(user: User | null, child: ChildProfile): Promise<void> {
  if (!user) return;
  const teacherUid = child.teacherUid ?? user.uid;
  const createdAt = child.createdAt ?? new Date().toISOString();
  const payload = {
    id: child.id,
    teacherUid,
    nickname: child.name,
    avatarIcon: child.avatarEmoji,
    ageGroup: child.ageGroup,
    className: child.className ?? 'Lớp Sơn Ca',
    groupName: child.groupName ?? 'Nhóm Hoa Nắng',
    preferredLevel: child.preferredLevel,
    autoAdaptLevel: child.autoAdaptLevel,
    teacherNoteForFamily: child.teacherNoteForFamily ?? '',
    archived: Boolean(child.archived),
    stars: child.garden.length,
    completedActivityIds: Array.from(new Set(child.records.map((r) => r.activityId))).slice(0, 1000),
    badges: [],
    garden: child.garden.slice(0, 300),
    createdAt,
    updatedAt: new Date().toISOString(),
  };

  try {
    await setDoc(doc(db, 'children', child.id), hydrateTimestamps(payload), { merge: true });
  } catch {
    enqueuePendingMutation({
      id: `child-${child.id}`,
      collectionName: 'children',
      docId: child.id,
      payload,
      operation: 'set',
      createdAt: new Date().toISOString(),
    });
  }
}

export async function deleteChildFromCloud(user: User | null, childId: string): Promise<void> {
  if (!user) return;
  try {
    await deleteDoc(doc(db, 'children', childId));
  } catch {
    enqueuePendingMutation({
      id: `del-child-${childId}`,
      collectionName: 'children',
      docId: childId,
      payload: {},
      operation: 'delete',
      createdAt: new Date().toISOString(),
    });
  }
}

export async function syncPairingCodeToCloud(
  user: User | null,
  record: PairingCodeRecord
): Promise<void> {
  if (!user) return;
  const payload = {
    code: record.code,
    childId: record.childId,
    childNickname: record.childNickname,
    childAvatar: record.childAvatar,
    ageGroup: record.ageGroup,
    className: record.className,
    teacherUid: user.uid,
    teacherName: record.teacherName,
    revoked: record.revoked,
    expiresAt: record.expiresAt,
    createdAt: record.createdAt,
  };
  try {
    await setDoc(doc(db, 'pairingCodes', record.code), hydrateTimestamps(payload), { merge: true });
  } catch {
    enqueuePendingMutation({
      id: `code-${record.code}`,
      collectionName: 'pairingCodes',
      docId: record.code,
      payload,
      operation: 'set',
      createdAt: new Date().toISOString(),
    });
  }
}

export async function redeemPairingCodeOnline(
  user: User,
  rawCode: string,
  relationship: string
): Promise<{
  ok: boolean;
  error?: string;
  link?: CaregiverLinkRecord;
  child?: ChildProfile;
}> {
  const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length < 6) {
    return { ok: false, error: 'Mã kết nối gồm ít nhất 6 ký tự chữ và số do cô giáo cấp.' };
  }
  try {
    const codeSnap = await getDoc(doc(db, 'pairingCodes', code));
    if (!codeSnap.exists()) {
      return { ok: false, error: 'Không tìm thấy mã kết nối này. Gia đình vui lòng kiểm tra lại với cô giáo nhé.' };
    }
    const data = codeSnap.data();
    const expiresAtIso = isoFromTimestamp(data.expiresAt);
    if (data.revoked) {
      return { ok: false, error: 'Mã kết nối này đã được cô giáo thu hồi.' };
    }
    if (Date.parse(expiresAtIso) <= Date.now()) {
      return { ok: false, error: 'Mã kết nối này đã hết hạn. Gia đình nhắn cô cấp mã mới nhé.' };
    }

    const linkId = `${user.uid}_${data.childId}`;
    const nowIso = new Date().toISOString();
    const link: CaregiverLinkRecord = {
      id: linkId,
      parentUid: user.uid,
      parentName: user.displayName ?? 'Gia đình bé',
      parentEmail: user.email ?? '',
      childId: data.childId,
      teacherUid: data.teacherUid,
      pairingCode: code,
      relationship: relationship.trim() || 'Ba / Mẹ của bé',
      revoked: false,
      createdAt: nowIso,
    };

    await setDoc(doc(db, 'caregiverLinks', linkId), hydrateTimestamps(link as unknown as Record<string, unknown>));

    const childSnap = await getDoc(doc(db, 'children', data.childId));
    let child: ChildProfile | undefined;
    if (childSnap.exists()) {
      const c = childSnap.data();
      child = {
        id: c.id,
        teacherUid: c.teacherUid,
        name: c.nickname ?? data.childNickname ?? 'Bé Yêu',
        avatarEmoji: c.avatarIcon ?? data.childAvatar ?? '🐰',
        ageGroup: c.ageGroup ?? '4-5',
        className: c.className ?? 'Lớp Sơn Ca',
        groupName: c.groupName ?? '',
        archived: Boolean(c.archived),
        preferredLevel: c.preferredLevel ?? 'kham_pha',
        autoAdaptLevel: c.autoAdaptLevel ?? true,
        teacherNoteForFamily: c.teacherNoteForFamily ?? '',
        records: [],
        garden: Array.isArray(c.garden) ? c.garden : [],
        createdAt: isoFromTimestamp(c.createdAt),
      };
    }
    return { ok: true, link, child };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      error: msg.includes('permission')
        ? 'Mã kết nối không hợp lệ hoặc đã hết hiệu lực.'
        : 'Chưa thể kết nối lúc này. Vui lòng kiểm tra kết nối mạng và thử lại.',
    };
  }
}

export async function syncAssignmentToCloud(
  user: User | null,
  assignment: AssignedActivity
): Promise<void> {
  if (!user) return;
  const payload = {
    id: assignment.id,
    batchId: assignment.batchId ?? assignment.id,
    teacherUid: assignment.teacherUid ?? user.uid,
    childId: assignment.childId,
    targetScope: assignment.targetScope,
    groupName: assignment.groupName ?? '',
    activityId: assignment.activityId,
    activityTitle: assignment.activityTitle,
    worldId: String(assignment.worldId),
    topic: assignment.topic ?? '',
    teacherNote: assignment.teacherNote ?? '',
    startDate: assignment.startDate,
    recommendedWindow: assignment.recommendedWindow ?? '',
    orderIndex: assignment.orderIndex ?? 0,
    status: assignment.status,
    createdAt: assignment.createdAt,
    updatedAt: assignment.updatedAt,
  };
  try {
    await setDoc(doc(db, 'assignments', assignment.id), hydrateTimestamps(payload), { merge: true });
  } catch {
    enqueuePendingMutation({
      id: `asg-${assignment.id}`,
      collectionName: 'assignments',
      docId: assignment.id,
      payload,
      operation: 'set',
      createdAt: new Date().toISOString(),
    });
  }
}

export async function updateAssignmentStatusCloud(
  user: User | null,
  assignmentId: string,
  status: AssignedActivity['status']
): Promise<void> {
  if (!user) return;
  const payload = {
    status,
    updatedAt: new Date().toISOString(),
  };
  try {
    await updateDoc(doc(db, 'assignments', assignmentId), hydrateTimestamps(payload));
  } catch {
    enqueuePendingMutation({
      id: `asg-upd-${assignmentId}`,
      collectionName: 'assignments',
      docId: assignmentId,
      payload,
      operation: 'update',
      createdAt: new Date().toISOString(),
    });
  }
}

export async function syncSessionToCloud(
  user: User | null,
  session: ActivitySessionRecord
): Promise<void> {
  if (!user) return;
  const payload = {
    id: session.id,
    teacherUid: session.teacherUid ?? user.uid,
    childId: session.childId,
    assignmentId: session.assignmentId ?? '',
    activityId: session.activityId,
    activityTitle: session.activityTitle,
    worldId: String(session.worldId),
    domain: session.domain,
    source: session.source,
    status: session.status,
    attempts: session.attempts,
    hintsUsed: session.hintsUsed,
    independenceLevel: session.independenceLevel,
    durationSec: session.durationSec,
    events: session.events.slice(-60),
    startedAt: session.startedAt,
    ...(session.completedAt ? { completedAt: session.completedAt } : {}),
    updatedAt: session.updatedAt,
  };
  try {
    await setDoc(doc(db, 'sessions', session.id), hydrateTimestamps(payload), { merge: true });
  } catch {
    enqueuePendingMutation({
      id: `sess-${session.id}`,
      collectionName: 'sessions',
      docId: session.id,
      payload,
      operation: 'set',
      createdAt: new Date().toISOString(),
    });
  }
}

export async function syncObservationToCloud(
  user: User | null,
  obs: TeacherObservation
): Promise<void> {
  if (!user) return;
  const nowIso = new Date().toISOString();
  const payload = {
    id: obs.id,
    teacherUid: obs.teacherUid ?? user.uid,
    childId: obs.childId,
    date: obs.date,
    level: obs.level ?? 'dang_tien_bo',
    domain: obs.domain,
    context: obs.context,
    strengths: obs.strengths ?? obs.note ?? '',
    practiceAreas: obs.practiceAreas ?? '',
    interestNote: obs.interestNote ?? '',
    cooperationNote: obs.cooperationNote ?? '',
    persistenceNote: obs.persistenceNote ?? '',
    nextSuggestion: obs.nextSuggestion ?? '',
    artworkId: obs.artworkId ?? '',
    sharedWithFamily: Boolean(obs.sharedWithFamily),
    createdAt: obs.createdAt ?? nowIso,
    updatedAt: nowIso,
  };
  try {
    await setDoc(doc(db, 'observations', obs.id), hydrateTimestamps(payload), { merge: true });
  } catch {
    enqueuePendingMutation({
      id: `obs-${obs.id}`,
      collectionName: 'observations',
      docId: obs.id,
      payload,
      operation: 'set',
      createdAt: nowIso,
    });
  }
}

export async function syncMessageToCloud(
  user: User | null,
  msg: FamilyMessageRecord
): Promise<void> {
  if (!user) return;
  const payload = {
    id: msg.id,
    teacherUid: msg.teacherUid ?? user.uid,
    childId: msg.childId,
    senderRole: msg.senderRole,
    senderUid: user.uid,
    senderName: msg.senderName,
    category: msg.category,
    content: msg.content,
    relatedActivityId: msg.relatedActivityId ?? '',
    readByRecipient: msg.readByRecipient,
    createdAt: msg.createdAt,
  };
  try {
    await setDoc(doc(db, 'messages', msg.id), hydrateTimestamps(payload), { merge: true });
  } catch {
    enqueuePendingMutation({
      id: `msg-${msg.id}`,
      collectionName: 'messages',
      docId: msg.id,
      payload,
      operation: 'set',
      createdAt: new Date().toISOString(),
    });
  }
}

export async function syncFamilyLogToCloud(
  user: User | null,
  log: FamilyHomeLogRecord
): Promise<void> {
  if (!user) return;
  const payload = {
    id: log.id,
    teacherUid: log.teacherUid ?? user.uid,
    childId: log.childId,
    parentUid: user.uid,
    parentName: log.parentName,
    activityTitle: log.activityTitle,
    worldId: log.worldId ? String(log.worldId) : '',
    completedAtHome: log.completedAtHome,
    reflectionNote: log.reflectionNote,
    createdAt: log.createdAt,
  };
  try {
    await setDoc(doc(db, 'familyLogs', log.id), hydrateTimestamps(payload), { merge: true });
  } catch {
    enqueuePendingMutation({
      id: `flog-${log.id}`,
      collectionName: 'familyLogs',
      docId: log.id,
      payload,
      operation: 'set',
      createdAt: new Date().toISOString(),
    });
  }
}

export async function syncArtworkToCloud(
  user: User | null,
  art: ArtworkItem
): Promise<void> {
  if (!user) return;
  // Cap dataUrl to stay well within Firestore document size limits
  if (art.dataUrl.length > 420_000) return;
  const payload = {
    id: art.id,
    teacherUid: art.teacherUid ?? user.uid,
    childId: art.childId,
    title: art.title,
    activityId: art.activityId ?? '',
    dataUrl: art.dataUrl,
    sharedWithFamily: art.sharedWithFamily ?? true,
    createdAt: art.createdAt,
  };
  try {
    await setDoc(doc(db, 'artworks', art.id), hydrateTimestamps(payload), { merge: true });
  } catch {
    enqueuePendingMutation({
      id: `art-${art.id}`,
      collectionName: 'artworks',
      docId: art.id,
      payload,
      operation: 'set',
      createdAt: new Date().toISOString(),
    });
  }
}

export async function syncCustomMaterialToCloud(
  user: User | null,
  activity: ActivityItem
): Promise<void> {
  if (!user) return;
  const nowIso = new Date().toISOString();
  const payload = {
    id: activity.id,
    teacherUid: user.uid,
    title: activity.title,
    worldId: String(activity.worldId),
    ageGroup: activity.ageGroups[0] ?? '4-5',
    activityDataJson: JSON.stringify(activity),
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  try {
    await setDoc(doc(db, 'materials', activity.id), hydrateTimestamps(payload), { merge: true });
  } catch {
    enqueuePendingMutation({
      id: `mat-${activity.id}`,
      collectionName: 'materials',
      docId: activity.id,
      payload,
      operation: 'set',
      createdAt: nowIso,
    });
  }
}

export async function syncBrandToCloud(
  user: User | null,
  brand: BrandProfile
): Promise<void> {
  if (!user) return;
  const configJson = JSON.stringify(brand);
  if (configJson.length > 340_000) return;
  const payload = {
    teacherUid: user.uid,
    configJson,
    updatedAt: new Date().toISOString(),
  };
  try {
    await setDoc(doc(db, 'brandConfigs', user.uid), hydrateTimestamps(payload), { merge: true });
  } catch {
    // Soft fallback to localStorage
  }
}

export interface TeacherCloudCallbacks {
  onChildren: (items: ChildProfile[]) => void;
  onAssignments: (items: AssignedActivity[]) => void;
  onSessions: (items: ActivitySessionRecord[]) => void;
  onObservations: (items: TeacherObservation[]) => void;
  onMessages: (items: FamilyMessageRecord[]) => void;
  onFamilyLogs: (items: FamilyHomeLogRecord[]) => void;
  onPairingCodes: (items: PairingCodeRecord[]) => void;
  onCaregiverLinks: (items: CaregiverLinkRecord[]) => void;
  onArtworks: (items: ArtworkItem[]) => void;
}

export function subscribeTeacherCloudData(
  user: User,
  cb: TeacherCloudCallbacks
): () => void {
  const unsubs: (() => void)[] = [];

  const qChildren = query(
    collection(db, 'children'),
    where('teacherUid', '==', user.uid),
    limit(100)
  );
  unsubs.push(
    onSnapshot(
      qChildren,
      (snap) => {
        const list: ChildProfile[] = snap.docs.map((d) => {
          const c = d.data();
          return {
            id: c.id ?? d.id,
            teacherUid: c.teacherUid,
            name: c.nickname ?? 'Bé Yêu',
            avatarEmoji: c.avatarIcon ?? '🐰',
            ageGroup: c.ageGroup ?? '4-5',
            className: c.className ?? 'Lớp Sơn Ca',
            groupName: c.groupName ?? '',
            archived: Boolean(c.archived),
            preferredLevel: c.preferredLevel ?? 'kham_pha',
            autoAdaptLevel: c.autoAdaptLevel ?? true,
            teacherNoteForFamily: c.teacherNoteForFamily ?? '',
            records: [],
            garden: Array.isArray(c.garden) ? c.garden : [],
            createdAt: isoFromTimestamp(c.createdAt),
            isSample: false,
          };
        });
        cb.onChildren(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'children')
    )
  );

  const qAsg = query(
    collection(db, 'assignments'),
    where('teacherUid', '==', user.uid),
    limit(200)
  );
  unsubs.push(
    onSnapshot(
      qAsg,
      (snap) => {
        const list: AssignedActivity[] = snap.docs.map((d) => {
          const a = d.data();
          return {
            id: a.id ?? d.id,
            batchId: a.batchId,
            teacherUid: a.teacherUid,
            childId: a.childId,
            targetScope: a.targetScope ?? 'child',
            groupName: a.groupName ?? '',
            activityId: a.activityId,
            activityTitle: a.activityTitle,
            worldId: Number(a.worldId) as AssignedActivity['worldId'],
            topic: a.topic ?? '',
            teacherNote: a.teacherNote ?? '',
            startDate: a.startDate ?? '',
            recommendedWindow: a.recommendedWindow ?? '',
            orderIndex: a.orderIndex ?? 0,
            status: a.status ?? 'chua_kham_pha',
            createdAt: isoFromTimestamp(a.createdAt),
            updatedAt: isoFromTimestamp(a.updatedAt),
          };
        });
        cb.onAssignments(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'assignments')
    )
  );

  const qSess = query(
    collection(db, 'sessions'),
    where('teacherUid', '==', user.uid),
    limit(200)
  );
  unsubs.push(
    onSnapshot(
      qSess,
      (snap) => {
        const list: ActivitySessionRecord[] = snap.docs.map((d) => {
          const s = d.data();
          return {
            id: s.id ?? d.id,
            teacherUid: s.teacherUid,
            childId: s.childId,
            assignmentId: s.assignmentId || undefined,
            activityId: s.activityId,
            activityTitle: s.activityTitle ?? '',
            worldId: Number(s.worldId) as ActivitySessionRecord['worldId'],
            domain: s.domain ?? 'tu_duy',
            source: s.source ?? 'self_selected',
            status: s.status ?? 'completed',
            attempts: s.attempts ?? 1,
            hintsUsed: s.hintsUsed ?? 0,
            independenceLevel: s.independenceLevel ?? 'dang_tien_bo',
            durationSec: s.durationSec ?? 0,
            events: Array.isArray(s.events) ? s.events : [],
            startedAt: isoFromTimestamp(s.startedAt),
            completedAt: s.completedAt ? isoFromTimestamp(s.completedAt) : undefined,
            updatedAt: isoFromTimestamp(s.updatedAt),
          };
        });
        cb.onSessions(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'sessions')
    )
  );

  const qObs = query(
    collection(db, 'observations'),
    where('teacherUid', '==', user.uid),
    limit(200)
  );
  unsubs.push(
    onSnapshot(
      qObs,
      (snap) => {
        const list: TeacherObservation[] = snap.docs.map((d) => {
          const o = d.data();
          return {
            id: o.id ?? d.id,
            teacherUid: o.teacherUid,
            childId: o.childId,
            date: o.date ?? isoFromTimestamp(o.createdAt).slice(0, 10),
            domain: o.domain ?? 'tu_duy',
            context: o.context ?? 'hoat_dong_thuc_te',
            level: o.level ?? 'dang_tien_bo',
            note: o.strengths ?? '',
            strengths: o.strengths ?? '',
            practiceAreas: o.practiceAreas ?? '',
            interestNote: o.interestNote ?? '',
            cooperationNote: o.cooperationNote ?? '',
            persistenceNote: o.persistenceNote ?? '',
            nextSuggestion: o.nextSuggestion ?? '',
            artworkId: o.artworkId || undefined,
            sharedWithFamily: Boolean(o.sharedWithFamily),
            createdAt: isoFromTimestamp(o.createdAt),
          };
        });
        cb.onObservations(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'observations')
    )
  );

  const qMsgs = query(
    collection(db, 'messages'),
    where('teacherUid', '==', user.uid),
    limit(200)
  );
  unsubs.push(
    onSnapshot(
      qMsgs,
      (snap) => {
        const list: FamilyMessageRecord[] = snap.docs.map((d) => {
          const m = d.data();
          return {
            id: m.id ?? d.id,
            teacherUid: m.teacherUid,
            childId: m.childId,
            senderRole: m.senderRole ?? 'teacher',
            senderUid: m.senderUid,
            senderName: m.senderName ?? '',
            category: m.category ?? 'loi_nhan_yeu_thuong',
            content: m.content ?? '',
            relatedActivityId: m.relatedActivityId || undefined,
            readByRecipient: Boolean(m.readByRecipient),
            createdAt: isoFromTimestamp(m.createdAt),
          };
        });
        cb.onMessages(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'messages')
    )
  );

  const qLogs = query(
    collection(db, 'familyLogs'),
    where('teacherUid', '==', user.uid),
    limit(200)
  );
  unsubs.push(
    onSnapshot(
      qLogs,
      (snap) => {
        const list: FamilyHomeLogRecord[] = snap.docs.map((d) => {
          const l = d.data();
          return {
            id: l.id ?? d.id,
            teacherUid: l.teacherUid,
            childId: l.childId,
            parentUid: l.parentUid,
            parentName: l.parentName ?? 'Gia đình bé',
            activityTitle: l.activityTitle ?? '',
            worldId: l.worldId ? (Number(l.worldId) as FamilyHomeLogRecord['worldId']) : undefined,
            completedAtHome: Boolean(l.completedAtHome),
            reflectionNote: l.reflectionNote ?? '',
            createdAt: isoFromTimestamp(l.createdAt),
          };
        });
        cb.onFamilyLogs(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'familyLogs')
    )
  );

  const qCodes = query(
    collection(db, 'pairingCodes'),
    where('teacherUid', '==', user.uid),
    limit(100)
  );
  unsubs.push(
    onSnapshot(
      qCodes,
      (snap) => {
        const list: PairingCodeRecord[] = snap.docs.map((d) => {
          const c = d.data();
          return {
            code: c.code ?? d.id,
            childId: c.childId,
            childNickname: c.childNickname ?? '',
            childAvatar: c.childAvatar ?? '🐰',
            ageGroup: c.ageGroup ?? '4-5',
            className: c.className ?? '',
            teacherUid: c.teacherUid,
            teacherName: c.teacherName ?? '',
            revoked: Boolean(c.revoked),
            expiresAt: isoFromTimestamp(c.expiresAt),
            createdAt: isoFromTimestamp(c.createdAt),
          };
        });
        cb.onPairingCodes(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'pairingCodes')
    )
  );

  const qLinks = query(
    collection(db, 'caregiverLinks'),
    where('teacherUid', '==', user.uid),
    limit(100)
  );
  unsubs.push(
    onSnapshot(
      qLinks,
      (snap) => {
        const list: CaregiverLinkRecord[] = snap.docs.map((d) => {
          const l = d.data();
          return {
            id: l.id ?? d.id,
            parentUid: l.parentUid,
            parentName: l.parentName ?? 'Gia đình',
            parentEmail: l.parentEmail ?? '',
            childId: l.childId,
            teacherUid: l.teacherUid,
            pairingCode: l.pairingCode ?? '',
            relationship: l.relationship ?? 'Phụ huynh',
            revoked: Boolean(l.revoked),
            createdAt: isoFromTimestamp(l.createdAt),
          };
        });
        cb.onCaregiverLinks(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'caregiverLinks')
    )
  );

  const qArts = query(
    collection(db, 'artworks'),
    where('teacherUid', '==', user.uid),
    limit(80)
  );
  unsubs.push(
    onSnapshot(
      qArts,
      (snap) => {
        const list: ArtworkItem[] = snap.docs.map((d) => {
          const a = d.data();
          return {
            id: a.id ?? d.id,
            teacherUid: a.teacherUid,
            childId: a.childId,
            title: a.title ?? 'Tác phẩm của bé',
            activityId: a.activityId || undefined,
            dataUrl: a.dataUrl ?? '',
            sharedWithFamily: Boolean(a.sharedWithFamily),
            createdAt: isoFromTimestamp(a.createdAt),
          };
        });
        cb.onArtworks(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'artworks')
    )
  );

  return () => unsubs.forEach((fn) => fn());
}

export async function fetchCaregiverLinkedData(user: User): Promise<{
  links: CaregiverLinkRecord[];
  children: ChildProfile[];
  assignments: AssignedActivity[];
  sessions: ActivitySessionRecord[];
  observations: TeacherObservation[];
  messages: FamilyMessageRecord[];
  familyLogs: FamilyHomeLogRecord[];
  artworks: ArtworkItem[];
}> {
  const linksSnap = await getDocs(
    query(collection(db, 'caregiverLinks'), where('parentUid', '==', user.uid), limit(20))
  );
  const links: CaregiverLinkRecord[] = linksSnap.docs
    .map((d) => {
      const l = d.data();
      return {
        id: l.id ?? d.id,
        parentUid: l.parentUid,
        parentName: l.parentName ?? 'Gia đình',
        parentEmail: l.parentEmail ?? '',
        childId: l.childId,
        teacherUid: l.teacherUid,
        pairingCode: l.pairingCode ?? '',
        relationship: l.relationship ?? 'Phụ huynh',
        revoked: Boolean(l.revoked),
        createdAt: isoFromTimestamp(l.createdAt),
      };
    })
    .filter((l) => !l.revoked);

  const children: ChildProfile[] = [];
  const assignments: AssignedActivity[] = [];
  const sessions: ActivitySessionRecord[] = [];
  const observations: TeacherObservation[] = [];
  const messages: FamilyMessageRecord[] = [];
  const familyLogs: FamilyHomeLogRecord[] = [];
  const artworks: ArtworkItem[] = [];

  for (const link of links) {
    try {
      const childSnap = await getDoc(doc(db, 'children', link.childId));
      if (childSnap.exists()) {
        const c = childSnap.data();
        children.push({
          id: c.id ?? childSnap.id,
          teacherUid: c.teacherUid,
          name: c.nickname ?? 'Bé Yêu',
          avatarEmoji: c.avatarIcon ?? '🐰',
          ageGroup: c.ageGroup ?? '4-5',
          className: c.className ?? 'Lớp Sơn Ca',
          groupName: c.groupName ?? '',
          archived: Boolean(c.archived),
          preferredLevel: c.preferredLevel ?? 'kham_pha',
          autoAdaptLevel: c.autoAdaptLevel ?? true,
          teacherNoteForFamily: c.teacherNoteForFamily ?? '',
          records: [],
          garden: Array.isArray(c.garden) ? c.garden : [],
          createdAt: isoFromTimestamp(c.createdAt),
          isSample: false,
        });
      }

      const [asgSnap, sessSnap, obsSnap, msgSnap, logSnap, artSnap] = await Promise.all([
        getDocs(query(collection(db, 'assignments'), where('childId', '==', link.childId), limit(100))),
        getDocs(query(collection(db, 'sessions'), where('childId', '==', link.childId), limit(100))),
        getDocs(
          query(
            collection(db, 'observations'),
            where('childId', '==', link.childId),
            where('sharedWithFamily', '==', true),
            limit(100)
          )
        ),
        getDocs(query(collection(db, 'messages'), where('childId', '==', link.childId), limit(100))),
        getDocs(query(collection(db, 'familyLogs'), where('childId', '==', link.childId), limit(100))),
        getDocs(
          query(
            collection(db, 'artworks'),
            where('childId', '==', link.childId),
            where('sharedWithFamily', '==', true),
            limit(50)
          )
        ),
      ]);

      asgSnap.docs.forEach((d) => {
        const a = d.data();
        assignments.push({
          id: a.id ?? d.id,
          batchId: a.batchId,
          teacherUid: a.teacherUid,
          childId: a.childId,
          targetScope: a.targetScope ?? 'child',
          groupName: a.groupName ?? '',
          activityId: a.activityId,
          activityTitle: a.activityTitle,
          worldId: Number(a.worldId) as AssignedActivity['worldId'],
          topic: a.topic ?? '',
          teacherNote: a.teacherNote ?? '',
          startDate: a.startDate ?? '',
          recommendedWindow: a.recommendedWindow ?? '',
          orderIndex: a.orderIndex ?? 0,
          status: a.status ?? 'chua_kham_pha',
          createdAt: isoFromTimestamp(a.createdAt),
          updatedAt: isoFromTimestamp(a.updatedAt),
        });
      });

      sessSnap.docs.forEach((d) => {
        const s = d.data();
        sessions.push({
          id: s.id ?? d.id,
          teacherUid: s.teacherUid,
          childId: s.childId,
          assignmentId: s.assignmentId || undefined,
          activityId: s.activityId,
          activityTitle: s.activityTitle ?? '',
          worldId: Number(s.worldId) as ActivitySessionRecord['worldId'],
          domain: s.domain ?? 'tu_duy',
          source: s.source ?? 'self_selected',
          status: s.status ?? 'completed',
          attempts: s.attempts ?? 1,
          hintsUsed: s.hintsUsed ?? 0,
          independenceLevel: s.independenceLevel ?? 'dang_tien_bo',
          durationSec: s.durationSec ?? 0,
          events: Array.isArray(s.events) ? s.events : [],
          startedAt: isoFromTimestamp(s.startedAt),
          completedAt: s.completedAt ? isoFromTimestamp(s.completedAt) : undefined,
          updatedAt: isoFromTimestamp(s.updatedAt),
        });
      });

      obsSnap.docs.forEach((d) => {
        const o = d.data();
        observations.push({
          id: o.id ?? d.id,
          teacherUid: o.teacherUid,
          childId: o.childId,
          date: o.date ?? isoFromTimestamp(o.createdAt).slice(0, 10),
          domain: o.domain ?? 'tu_duy',
          context: o.context ?? 'hoat_dong_thuc_te',
          level: o.level ?? 'dang_tien_bo',
          note: o.strengths ?? '',
          strengths: o.strengths ?? '',
          practiceAreas: o.practiceAreas ?? '',
          interestNote: o.interestNote ?? '',
          cooperationNote: o.cooperationNote ?? '',
          persistenceNote: o.persistenceNote ?? '',
          nextSuggestion: o.nextSuggestion ?? '',
          artworkId: o.artworkId || undefined,
          sharedWithFamily: true,
          createdAt: isoFromTimestamp(o.createdAt),
        });
      });

      msgSnap.docs.forEach((d) => {
        const m = d.data();
        messages.push({
          id: m.id ?? d.id,
          teacherUid: m.teacherUid,
          childId: m.childId,
          senderRole: m.senderRole ?? 'teacher',
          senderUid: m.senderUid,
          senderName: m.senderName ?? '',
          category: m.category ?? 'loi_nhan_yeu_thuong',
          content: m.content ?? '',
          relatedActivityId: m.relatedActivityId || undefined,
          readByRecipient: Boolean(m.readByRecipient),
          createdAt: isoFromTimestamp(m.createdAt),
        });
      });

      logSnap.docs.forEach((d) => {
        const l = d.data();
        familyLogs.push({
          id: l.id ?? d.id,
          teacherUid: l.teacherUid,
          childId: l.childId,
          parentUid: l.parentUid,
          parentName: l.parentName ?? 'Gia đình',
          activityTitle: l.activityTitle ?? '',
          worldId: l.worldId ? (Number(l.worldId) as FamilyHomeLogRecord['worldId']) : undefined,
          completedAtHome: Boolean(l.completedAtHome),
          reflectionNote: l.reflectionNote ?? '',
          createdAt: isoFromTimestamp(l.createdAt),
        });
      });

      artSnap.docs.forEach((d) => {
        const a = d.data();
        artworks.push({
          id: a.id ?? d.id,
          teacherUid: a.teacherUid,
          childId: a.childId,
          title: a.title ?? 'Tác phẩm của bé',
          activityId: a.activityId || undefined,
          dataUrl: a.dataUrl ?? '',
          sharedWithFamily: true,
          createdAt: isoFromTimestamp(a.createdAt),
        });
      });
    } catch (err) {
      console.warn('Error fetching linked child data:', link.childId, err);
    }
  }

  return { links, children, assignments, sessions, observations, messages, familyLogs, artworks };
}
