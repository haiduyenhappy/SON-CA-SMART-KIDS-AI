import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  Heart,
  Home,
  MessageCircleHeart,
  Printer,
  Send,
  Sparkles,
} from 'lucide-react';
import type {
  ActivityItem,
  ActivitySessionRecord,
  AppState,
  ArtworkItem,
  AssessmentLevel,
  AssignedActivity,
  ChildProfile,
  DevDomain,
  DevelopmentalArea8,
  FamilyHomeLogRecord,
  FamilyMessageCategory,
  FamilyMessageRecord,
  TeacherObservation,
} from '../../types/app';
import { getWorldMeta } from '../../data/worlds';
import {
  AGE_LABELS,
  ASSESSMENT_LEVEL_META,
  DEV_AREA_8_LABELS,
  DOMAIN_LABELS,
  exportObservationsAsCsv,
  FAMILY_MESSAGE_CATEGORY_LABELS,
  mapWorldToDevArea8,
} from '../../utils/storage';

// =========================================================================
// MODULE 7: HÀNH TRÌNH CỦA TỪNG BÉ (with expandable activity timeline)
// =========================================================================
export const ChildJourneyDetailPanel: React.FC<{
  childrenList: ChildProfile[];
  selectedChildId: string;
  onSelectChild: (id: string) => void;
  assignments: AssignedActivity[];
  sessions: ActivitySessionRecord[];
  observations: TeacherObservation[];
  artworks: ArtworkItem[];
  familyLogs: FamilyHomeLogRecord[];
}> = ({
  childrenList,
  selectedChildId,
  onSelectChild,
  assignments,
  sessions,
  observations,
  artworks,
  familyLogs,
}) => {
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);

  const child = childrenList.find((c) => c.id === selectedChildId) ?? childrenList[0];
  if (!child) return null;

  const childAssignments = assignments.filter((a) => a.childId === child.id);
  const childSessions = sessions
    .filter((s) => s.childId === child.id)
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  const childObs = observations
    .filter((o) => o.childId === child.id)
    .sort((a, b) => b.date.localeCompare(a.date));
  const childArts = artworks.filter((a) => a.childId === child.id);
  const childFamilyLogs = familyLogs.filter((l) => l.childId === child.id);

  const completedCount = child.records.length;
  const selfSelectedCount = child.records.filter((r) => r.source !== 'assigned').length;
  const assignedCompletedCount = childAssignments.filter((a) => a.status === 'da_kham_pha').length;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-[28px] border border-[#DCEAE7] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-[#21635B]">
            Hành trình phát triển của từng bé
          </h2>
          <p className="text-sm font-semibold text-[#64748B]">
            Theo dõi đầy đủ hoạt động cô gửi, hoạt động bé tự chọn, số lần thử, mức độ tự lập và chia sẻ từ gia đình.
          </p>
        </div>
        <select
          value={child.id}
          onChange={(e) => onSelectChild(e.target.value)}
          className="px-4 py-2.5 rounded-2xl border-2 border-[#99D6CE] bg-white font-display font-bold text-sm text-[#21635B]"
        >
          {childrenList.map((c) => (
            <option key={c.id} value={c.id}>
              {c.avatarEmoji} {c.name} ({AGE_LABELS[c.ageGroup]})
            </option>
          ))}
        </select>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#DCEAE7] p-4">
          <p className="text-xs font-bold text-[#64748B]">Hoạt động cô đã gửi</p>
          <p className="font-display font-bold text-2xl text-[#21635B] mt-1">
            {assignedCompletedCount}/{childAssignments.length}
          </p>
          <p className="text-[11px] font-semibold text-[#16A34A]">Đã hoàn thành</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#DCEAE7] p-4">
          <p className="text-xs font-bold text-[#64748B]">Tổng lượt khám phá</p>
          <p className="font-display font-bold text-2xl text-[#0284C7] mt-1">{completedCount}</p>
          <p className="text-[11px] font-semibold text-[#64748B]">
            Bé tự chọn: {selfSelectedCount}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#DCEAE7] p-4">
          <p className="text-xs font-bold text-[#64748B]">Ghi nhận của cô</p>
          <p className="font-display font-bold text-2xl text-[#9333EA] mt-1">{childObs.length}</p>
          <p className="text-[11px] font-semibold text-[#64748B]">
            Đã chia sẻ gia đình: {childObs.filter((o) => o.sharedWithFamily).length}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#DCEAE7] p-4">
          <p className="text-xs font-bold text-[#64748B]">Sản phẩm & Gia đình</p>
          <p className="font-display font-bold text-2xl text-[#EA580C] mt-1">
            {childArts.length} / {childFamilyLogs.length}
          </p>
          <p className="text-[11px] font-semibold text-[#64748B]">Tác phẩm / Hoạt động tại nhà</p>
        </div>
      </div>

      {/* Expandable Activity Timeline */}
      <div className="bg-white rounded-[28px] border border-[#DCEAE7] p-5 space-y-4">
        <h3 className="font-display font-bold text-lg text-[#21635B] flex items-center gap-2">
          <Clock className="w-5 h-5 text-[#328A80]" />
          Chi tiết tiến trình hoạt động ({childSessions.length > 0 ? childSessions.length : child.records.length})
        </h3>
        {childSessions.length === 0 && child.records.length === 0 ? (
          <p className="text-sm font-semibold text-[#64748B]">
            Bé chưa thực hiện hoạt động nào trên hệ thống. Khi bé bắt đầu khám phá, từng mốc tiến trình sẽ hiển thị ngay tại đây.
          </p>
        ) : (
          <div className="space-y-3">
            {childSessions.map((sess) => {
              const world = getWorldMeta(sess.worldId);
              const levelMeta = ASSESSMENT_LEVEL_META[sess.independenceLevel];
              const expanded = expandedSessionId === sess.id;
              return (
                <div
                  key={sess.id}
                  className="rounded-2xl border border-[#E2E8F0] bg-[#FFFDF8] p-4 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#64748B]">
                        <span>{world.emoji} {world.shortName}</span>
                        <span>·</span>
                        <span>{sess.source === 'assigned' ? 'Cô gửi bé' : 'Bé tự chọn'}</span>
                        <span>·</span>
                        <span>{new Date(sess.startedAt).toLocaleString('vi-VN')}</span>
                      </div>
                      <p className="font-display font-bold text-base text-[#1E293B] mt-0.5">
                        {sess.activityTitle}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-3 py-1 rounded-xl border text-xs font-bold ${levelMeta.badgeClass}`}>
                        {levelMeta.emoji} {levelMeta.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => setExpandedSessionId(expanded ? null : sess.id)}
                        className="px-3 py-1.5 rounded-xl bg-[#E6F7F5] text-[#21635B] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        {expanded ? 'Thu gọn mốc' : `Xem ${sess.events.length} mốc`}
                        {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 text-xs font-semibold text-[#475569]">
                    <span>Số lần thử: <strong>{sess.attempts}</strong></span>
                    <span>Gợi ý đã dùng: <strong>{sess.hintsUsed}</strong></span>
                    <span>Thời gian: <strong>{sess.durationSec} giây</strong></span>
                    <span>
                      Trạng thái:{' '}
                      <strong>
                        {sess.status === 'completed'
                          ? 'Đã hoàn thành'
                          : sess.status === 'paused'
                          ? 'Đang tạm dừng'
                          : 'Đang khám phá'}
                      </strong>
                    </span>
                  </div>

                  {expanded && sess.events.length > 0 && (
                    <div className="border-t border-[#E2E8F0] pt-3 space-y-2">
                      {sess.events.map((ev, idx) => (
                        <div key={idx} className="flex items-start gap-2.5 text-xs font-semibold">
                          <span className="w-2 h-2 rounded-full bg-[#328A80] mt-1.5 shrink-0" />
                          <span className="text-[#64748B] shrink-0">
                            {new Date(ev.at).toLocaleTimeString('vi-VN')}
                          </span>
                          <span className="text-[#1E293B]">{ev.detail}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Also show legacy records without detailed session doc */}
            {child.records
              .filter((r) => !childSessions.some((s) => s.activityId === r.activityId && s.completedAt === r.completedAt))
              .slice(-10)
              .reverse()
              .map((rec) => {
                const world = getWorldMeta(rec.worldId);
                return (
                  <div
                    key={rec.id}
                    className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold"
                  >
                    <div>
                      <p className="font-display font-bold text-sm text-[#1E293B]">
                        {world.emoji} {rec.activityTitle}
                      </p>
                      <p className="text-[#64748B]">
                        Hoàn thành ngày {rec.completedAt.slice(0, 10)} · {rec.attempts} lần thử ·{' '}
                        {rec.usedHint ? 'Có dùng gợi ý nhẹ' : 'Tự thực hiện'}
                      </p>
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>

      {/* Teacher Observations & Family Shares side-by-side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-[28px] border border-[#DCEAE7] p-5 space-y-3">
          <h3 className="font-display font-bold text-lg text-[#21635B]">
            Nhận xét của cô ({childObs.length})
          </h3>
          {childObs.length === 0 ? (
            <p className="text-xs font-semibold text-[#64748B]">Chưa có ghi nhận nào cho bé này.</p>
          ) : (
            childObs.map((obs) => (
              <div key={obs.id} className="rounded-2xl border border-[#E2E8F0] bg-[#FFFDF8] p-3.5 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#328A80]">
                    {obs.date} · {DOMAIN_LABELS[obs.domain]}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-lg text-[11px] ${
                      obs.sharedWithFamily
                        ? 'bg-[#DCFCE7] text-[#15803D]'
                        : 'bg-[#F1F5F9] text-[#64748B]'
                    }`}
                  >
                    {obs.sharedWithFamily ? 'Đã chia sẻ gia đình' : 'Ghi chú riêng của cô'}
                  </span>
                </div>
                <p className="text-sm font-semibold text-[#1E293B]">{obs.strengths || obs.note}</p>
                {obs.practiceAreas && (
                  <p className="text-xs font-semibold text-[#475569]">
                    Gợi ý luyện thêm: {obs.practiceAreas}
                  </p>
                )}
                {obs.nextSuggestion && (
                  <p className="text-xs font-bold text-[#256F67]">
                    Hướng tiếp nối: {obs.nextSuggestion}
                  </p>
                )}
              </div>
            ))
          )}
        </div>

        <div className="bg-white rounded-[28px] border border-[#FED7AA] p-5 space-y-3">
          <h3 className="font-display font-bold text-lg text-[#9A3412] flex items-center gap-2">
            <Home className="w-5 h-5 text-[#EA580C]" />
            Chia sẻ từ gia đình ({childFamilyLogs.length})
          </h3>
          {childFamilyLogs.length === 0 ? (
            <p className="text-xs font-semibold text-[#64748B]">
              Chưa có hoạt động tại nhà nào được gia đình ghi nhận.
            </p>
          ) : (
            childFamilyLogs.map((log) => (
              <div key={log.id} className="rounded-2xl border border-[#FED7AA] bg-[#FFFBF5] p-3.5 space-y-1">
                <p className="text-xs font-bold text-[#EA580C]">
                  {log.parentName} · {log.createdAt.slice(0, 10)}
                </p>
                <p className="font-display font-bold text-sm text-[#1E293B]">{log.activityTitle}</p>
                <p className="text-xs font-semibold text-[#475569]">{log.reflectionNote}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// MODULE 8: SỰ TIẾN BỘ CỦA CÁC BÉ (8 Developmental Areas — Gentle Pedagogical Growth)
// =========================================================================
export const ChildrenProgressChartsPanel: React.FC<{
  childrenList: ChildProfile[];
  observations: TeacherObservation[];
  familyLogs: FamilyHomeLogRecord[];
}> = ({ childrenList, observations, familyLogs }) => {
  const [period, setPeriod] = useState<'today' | 'week' | 'month' | 'all'>('all');
  const [filterChildId, setFilterChildId] = useState<string>('all');

  const cutoffMs = useMemo(() => {
    const now = Date.now();
    if (period === 'today') return now - 86400_000;
    if (period === 'week') return now - 7 * 86400_000;
    if (period === 'month') return now - 30 * 86400_000;
    return 0;
  }, [period]);

  const scopedChildren = useMemo(
    () =>
      filterChildId === 'all'
        ? childrenList.filter((c) => !c.archived)
        : childrenList.filter((c) => c.id === filterChildId),
    [childrenList, filterChildId]
  );

  const areaStats = useMemo(() => {
    const areas = Object.keys(DEV_AREA_8_LABELS) as DevelopmentalArea8[];
    const counts: Record<
      DevelopmentalArea8,
      { appCount: number; independentCount: number; realWorldObs: number; familyCount: number }
    > = {} as never;
    areas.forEach((a) => {
      counts[a] = { appCount: 0, independentCount: 0, realWorldObs: 0, familyCount: 0 };
    });

    const childIds = new Set(scopedChildren.map((c) => c.id));

    scopedChildren.forEach((c) => {
      c.records.forEach((r) => {
        if (cutoffMs && Date.parse(r.completedAt) < cutoffMs) return;
        const area = mapWorldToDevArea8(r.worldId, r.domain);
        counts[area].appCount += 1;
        if (r.supportLevel === 'tu_thuc_hien') counts[area].independentCount += 1;
      });
    });

    observations.forEach((o) => {
      if (!childIds.has(o.childId)) return;
      if (cutoffMs && Date.parse(o.date) < cutoffMs) return;
      const area = mapWorldToDevArea8(1 as never, o.domain);
      counts[area].realWorldObs += 1;
    });

    familyLogs.forEach((l) => {
      if (!childIds.has(l.childId)) return;
      if (cutoffMs && Date.parse(l.createdAt) < cutoffMs) return;
      const area = mapWorldToDevArea8(l.worldId ?? 1, 'tu_duy');
      counts[area].familyCount += 1;
    });

    return areas.map((id) => ({
      id,
      meta: DEV_AREA_8_LABELS[id],
      ...counts[id],
      total: counts[id].appCount + counts[id].realWorldObs + counts[id].familyCount,
    }));
  }, [scopedChildren, observations, familyLogs, cutoffMs]);

  const maxTotal = Math.max(1, ...areaStats.map((a) => a.total));

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-[28px] border border-[#DCEAE7] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-[#21635B] flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-[#328A80]" />
            Sự tiến bộ theo 8 lĩnh vực phát triển
          </h2>
          <p className="text-sm font-semibold text-[#64748B]">
            Tách biệt rõ kết quả trên ứng dụng, quan sát thực tế của cô và chia sẻ từ gia đình. Không so sánh hay xếp thứ tự giữa các bé.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterChildId}
            onChange={(e) => setFilterChildId(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white text-xs font-bold"
          >
            <option value="all">Toàn lớp ({childrenList.filter((c) => !c.archived).length} bé)</option>
            {childrenList
              .filter((c) => !c.archived)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.avatarEmoji} {c.name}
                </option>
              ))}
          </select>

          <div className="inline-flex rounded-xl border border-[#CBD5E1] overflow-hidden bg-white">
            {(
              [
                { id: 'today', label: 'Hôm nay' },
                { id: 'week', label: 'Tuần này' },
                { id: 'month', label: 'Tháng này' },
                { id: 'all', label: 'Cả giai đoạn' },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={`px-3 py-2 text-xs font-bold cursor-pointer ${
                  period === p.id ? 'bg-[#328A80] text-white' : 'text-[#475569] hover:bg-[#F1F5F9]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 8-Area Visual Chart */}
      <div className="bg-white rounded-[28px] border border-[#DCEAE7] p-6 space-y-5">
        <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-[#475569]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#0284C7]" /> Hoạt động trên ứng dụng
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#328A80]" /> Quan sát thực tế của cô
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#F97316]" /> Gia đình cùng bé tại nhà
          </span>
        </div>

        <div className="space-y-4">
          {areaStats.map((item) => {
            const appPct = Math.round((item.appCount / maxTotal) * 100);
            const obsPct = Math.round((item.realWorldObs / maxTotal) * 100);
            const famPct = Math.round((item.familyCount / maxTotal) * 100);
            return (
              <div key={item.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm font-bold text-[#1E293B]">
                  <span className="flex items-center gap-2">
                    <span>{item.meta.emoji}</span>
                    <span>{item.meta.label}</span>
                  </span>
                  <span className="text-xs font-semibold text-[#64748B]">
                    Ứng dụng: {item.appCount} · Quan sát cô: {item.realWorldObs} · Gia đình: {item.familyCount}
                  </span>
                </div>
                <div className="h-4 w-full bg-[#F1F5F9] rounded-full overflow-hidden flex">
                  {appPct > 0 && (
                    <div
                      className="h-full bg-[#0284C7] transition-all"
                      style={{ width: `${appPct}%` }}
                    />
                  )}
                  {obsPct > 0 && (
                    <div
                      className="h-full bg-[#328A80] transition-all"
                      style={{ width: `${obsPct}%` }}
                    />
                  )}
                  {famPct > 0 && (
                    <div
                      className="h-full bg-[#F97316] transition-all"
                      style={{ width: `${famPct}%` }}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// MODULE 9: CÔ GHI NHẬN (3 Levels + Shared-With-Family Gate)
// =========================================================================
export const TeacherObservationPanel: React.FC<{
  childrenList: ChildProfile[];
  observations: TeacherObservation[];
  artworks: ArtworkItem[];
  onAddObservation: (obs: Omit<TeacherObservation, 'id'>) => void;
}> = ({ childrenList, observations, artworks, onAddObservation }) => {
  const activeChildren = childrenList.filter((c) => !c.archived);
  const [childId, setChildId] = useState(activeChildren[0]?.id ?? '');
  const [domain, setDomain] = useState<DevDomain>('kham_pha_khoa_hoc');
  const [context, setContext] = useState<'tren_man_hinh' | 'hoat_dong_thuc_te'>('hoat_dong_thuc_te');
  const [level, setLevel] = useState<AssessmentLevel>('dang_tien_bo');
  const [strengths, setStrengths] = useState('');
  const [practiceAreas, setPracticeAreas] = useState('');
  const [interestNote, setInterestNote] = useState('');
  const [cooperationNote, setCooperationNote] = useState('');
  const [persistenceNote, setPersistenceNote] = useState('');
  const [nextSuggestion, setNextSuggestion] = useState('');
  const [artworkId, setArtworkId] = useState('');
  const [sharedWithFamily, setSharedWithFamily] = useState(true);
  const [savedNotice, setSavedNotice] = useState(false);

  const childArtworks = artworks.filter((a) => a.childId === childId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!childId || !strengths.trim()) return;
    onAddObservation({
      childId,
      date: new Date().toISOString().slice(0, 10),
      domain,
      context,
      level,
      note: strengths.trim(),
      strengths: strengths.trim(),
      practiceAreas: practiceAreas.trim(),
      interestNote: interestNote.trim(),
      cooperationNote: cooperationNote.trim(),
      persistenceNote: persistenceNote.trim(),
      nextSuggestion: nextSuggestion.trim(),
      artworkId: artworkId || undefined,
      sharedWithFamily,
      createdAt: new Date().toISOString(),
    });
    setStrengths('');
    setPracticeAreas('');
    setInterestNote('');
    setCooperationNote('');
    setPersistenceNote('');
    setNextSuggestion('');
    setArtworkId('');
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-[28px] border border-[#DCEAE7] p-6">
        <h2 className="font-display font-bold text-2xl text-[#21635B]">
          Cô ghi nhận sự trưởng thành của bé
        </h2>
        <p className="text-sm font-semibold text-[#64748B] mt-1">
          Ghi nhận nhẹ nhàng theo 3 mức độ đồng hành. Chỉ những ghi nhận cô bật “Chia sẻ với gia đình” mới hiển thị bên phía ba mẹ.
        </p>
      </div>

      {savedNotice && (
        <div className="bg-[#DCFCE7] border border-[#86EFAC] rounded-2xl p-4 text-sm font-bold text-[#166534] flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5" />
          Đã lưu ghi nhận sư phạm của cô thành công!
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-[28px] border border-[#DCEAE7] p-6 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#334155] mb-1">Chọn bé</label>
            <select
              value={childId}
              onChange={(e) => setChildId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-semibold bg-white"
            >
              {activeChildren.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.avatarEmoji} {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#334155] mb-1">Lĩnh vực phát triển</label>
            <select
              value={domain}
              onChange={(e) => setDomain(e.target.value as DevDomain)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-semibold bg-white"
            >
              {(Object.keys(DOMAIN_LABELS) as DevDomain[]).map((d) => (
                <option key={d} value={d}>
                  {DOMAIN_LABELS[d]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#334155] mb-1">Ngữ cảnh quan sát</label>
            <select
              value={context}
              onChange={(e) => setContext(e.target.value as 'tren_man_hinh' | 'hoat_dong_thuc_te')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-semibold bg-white"
            >
              <option value="hoat_dong_thuc_te">Quan sát hoạt động thực tế tại lớp</option>
              <option value="tren_man_hinh">Quan sát khi bé khám phá trên ứng dụng</option>
            </select>
          </div>
        </div>

        {/* 3 Pedagogical Assessment Levels */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-[#334155]">Mức độ đồng hành của bé</label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(['can_ho_tro', 'dang_tien_bo', 'tu_thuc_hien'] as AssessmentLevel[]).map((lv) => {
              const meta = ASSESSMENT_LEVEL_META[lv];
              return (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setLevel(lv)}
                  className={`p-3.5 rounded-2xl border-2 text-left font-display font-bold text-sm transition-all cursor-pointer ${
                    level === lv
                      ? 'border-[#328A80] bg-[#ECFDF5] text-[#21635B]'
                      : 'border-[#E2E8F0] bg-white text-[#475569]'
                  }`}
                >
                  {meta.emoji} {meta.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#334155] mb-1">
              Điều bé đã làm được *
            </label>
            <textarea
              rows={3}
              required
              value={strengths}
              onChange={(e) => setStrengths(e.target.value)}
              placeholder="Ví dụ: Bé tự tin đếm đúng 5 quả táo và diễn đạt rõ ràng trước nhóm bạn..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#334155] mb-1">
              Điều bé cần luyện thêm nhẹ nhàng
            </label>
            <textarea
              rows={3}
              value={practiceAreas}
              onChange={(e) => setPracticeAreas(e.target.value)}
              placeholder="Ví dụ: Khuyến khích bé chờ đến lượt và nói trọn câu khi kể chuyện..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-semibold"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#334155] mb-1">Biểu hiện hứng thú</label>
            <input
              type="text"
              value={interestNote}
              onChange={(e) => setInterestNote(e.target.value)}
              placeholder="Hào hứng, chăm chú..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#334155] mb-1">Khả năng hợp tác</label>
            <input
              type="text"
              value={cooperationNote}
              onChange={(e) => setCooperationNote(e.target.value)}
              placeholder="Chia sẻ đồ dùng với bạn..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#334155] mb-1">Sự kiên trì</label>
            <input
              type="text"
              value={persistenceNote}
              onChange={(e) => setPersistenceNote(e.target.value)}
              placeholder="Bình tĩnh thử lại khi chưa đúng..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-semibold"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#334155] mb-1">Gợi ý hoạt động tiếp theo</label>
            <input
              type="text"
              value={nextSuggestion}
              onChange={(e) => setNextSuggestion(e.target.value)}
              placeholder="Tiếp nối bằng trò chơi phân loại hình học tại lớp và ở nhà..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#334155] mb-1">Đính kèm sản phẩm của bé (tùy chọn)</label>
            <select
              value={artworkId}
              onChange={(e) => setArtworkId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-semibold bg-white"
            >
              <option value="">Không đính kèm</option>
              {childArtworks.map((a) => (
                <option key={a.id} value={a.id}>
                  🎨 {a.title} ({a.createdAt.slice(0, 10)})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[#E2E8F0]">
          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={sharedWithFamily}
              onChange={(e) => setSharedWithFamily(e.target.checked)}
              className="w-5 h-5 accent-[#328A80] rounded"
            />
            <span className="text-sm font-bold text-[#21635B]">
              Chia sẻ ghi nhận này với gia đình bé
            </span>
          </label>
          <button
            type="submit"
            className="px-6 py-3 rounded-2xl bg-[#328A80] hover:bg-[#246E66] text-white font-display font-bold text-sm cursor-pointer"
          >
            Lưu ghi nhận của cô
          </button>
        </div>
      </form>

      {/* Recent Observations List */}
      <div className="bg-white rounded-[28px] border border-[#DCEAE7] p-5 space-y-3">
        <h3 className="font-display font-bold text-lg text-[#21635B]">
          Sổ ghi nhận gần đây ({observations.length})
        </h3>
        {observations.length === 0 ? (
          <p className="text-sm font-semibold text-[#64748B]">Chưa có ghi nhận nào.</p>
        ) : (
          observations
            .slice()
            .reverse()
            .slice(0, 20)
            .map((obs) => {
              const child = childrenList.find((c) => c.id === obs.childId);
              const lv = ASSESSMENT_LEVEL_META[obs.level ?? 'dang_tien_bo'];
              return (
                <div key={obs.id} className="rounded-2xl border border-[#E2E8F0] bg-[#FFFDF8] p-4 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display font-bold text-sm text-[#1E293B]">
                      {child ? `${child.avatarEmoji} ${child.name}` : 'Bé'} · {DOMAIN_LABELS[obs.domain]}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-lg border text-xs font-bold ${lv.badgeClass}`}>
                        {lv.emoji} {lv.shortLabel}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-lg text-xs font-bold ${
                          obs.sharedWithFamily
                            ? 'bg-[#DCFCE7] text-[#15803D]'
                            : 'bg-[#F1F5F9] text-[#64748B]'
                        }`}
                      >
                        {obs.sharedWithFamily ? 'Đã chia sẻ gia đình' : 'Riêng của cô'}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-[#334155]">{obs.strengths || obs.note}</p>
                  {obs.nextSuggestion && (
                    <p className="text-xs font-bold text-[#328A80]">Gợi ý tiếp theo: {obs.nextSuggestion}</p>
                  )}
                </div>
              );
            })
        )}
      </div>
    </div>
  );
};

// =========================================================================
// MODULE 10: KẾT NỐI GIA ĐÌNH (Two-way Private Messaging)
// =========================================================================
export const FamilyConnectionPanel: React.FC<{
  childrenList: ChildProfile[];
  messages: FamilyMessageRecord[];
  familyLogs: FamilyHomeLogRecord[];
  teacherName: string;
  onSendMessage: (payload: {
    targetChildIds: string[];
    category: FamilyMessageCategory;
    content: string;
  }) => void;
}> = ({ childrenList, messages, familyLogs, teacherName, onSendMessage }) => {
  const activeChildren = childrenList.filter((c) => !c.archived);
  const [targetMode, setTargetMode] = useState<'single' | 'all'>('single');
  const [selectedChildId, setSelectedChildId] = useState(activeChildren[0]?.id ?? '');
  const [category, setCategory] = useState<FamilyMessageCategory>('loi_nhan_yeu_thuong');
  const [content, setContent] = useState('');
  const [sentNotice, setSentNotice] = useState(false);

  const threadMessages = useMemo(() => {
    const cid = selectedChildId || activeChildren[0]?.id;
    return messages
      .filter((m) => (targetMode === 'single' ? m.childId === cid : true))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [messages, selectedChildId, activeChildren, targetMode]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    const targets =
      targetMode === 'all'
        ? activeChildren.map((c) => c.id)
        : [selectedChildId || activeChildren[0]?.id].filter(Boolean);
    if (targets.length === 0) return;

    onSendMessage({ targetChildIds: targets, category, content: content.trim() });
    setContent('');
    setSentNotice(true);
    window.setTimeout(() => setSentNotice(false), 3500);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-[28px] border border-[#DCEAE7] p-6">
        <h2 className="font-display font-bold text-2xl text-[#21635B] flex items-center gap-2">
          <MessageCircleHeart className="w-6 h-6 text-[#D6748E]" />
          Kết nối yêu thương cùng gia đình bé
        </h2>
        <p className="text-sm font-semibold text-[#64748B] mt-1">
          Trao đổi riêng tư 1–1 giữa {teacherName} và gia đình từng bé, hoặc gửi lời nhắn dịu dàng tới tất cả gia đình trong lớp.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSend}
          className="lg:col-span-5 bg-white rounded-[28px] border border-[#DCEAE7] p-5 space-y-4 h-fit"
        >
          <h3 className="font-display font-bold text-lg text-[#21635B]">Gửi lời nhắn cho gia đình</h3>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTargetMode('single')}
              className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                targetMode === 'single'
                  ? 'bg-[#328A80] text-white border-[#328A80]'
                  : 'bg-white text-[#475569] border-[#CBD5E1]'
              }`}
            >
              Gia đình 1 bé
            </button>
            <button
              type="button"
              onClick={() => setTargetMode('all')}
              className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                targetMode === 'all'
                  ? 'bg-[#328A80] text-white border-[#328A80]'
                  : 'bg-white text-[#475569] border-[#CBD5E1]'
              }`}
            >
              Cả lớp ({activeChildren.length} bé)
            </button>
          </div>

          {targetMode === 'single' && (
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1">Gia đình của bé</label>
              <select
                value={selectedChildId || activeChildren[0]?.id || ''}
                onChange={(e) => setSelectedChildId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-semibold bg-white"
              >
                {activeChildren.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.avatarEmoji} {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#334155] mb-1">Chủ đề lời nhắn</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as FamilyMessageCategory)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-semibold bg-white"
            >
              {(
                [
                  'loi_nhan_yeu_thuong',
                  'dieu_be_da_lam_duoc',
                  'goi_y_tai_nha',
                  'hoat_dong_cung_gia_dinh',
                  'loi_dong_vien',
                  'trao_doi_tien_bo',
                ] as FamilyMessageCategory[]
              ).map((cat) => (
                <option key={cat} value={cat}>
                  {FAMILY_MESSAGE_CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#334155] mb-1">Nội dung lời nhắn</label>
            <textarea
              rows={4}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Viết lời chia sẻ ấm áp, gợi ý hoạt động cùng bé tại nhà..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-semibold"
            />
          </div>

          {sentNotice && (
            <p className="text-xs font-bold text-[#15803D] bg-[#DCFCE7] px-3 py-2 rounded-xl">
              Đã gửi lời nhắn đến gia đình thành công!
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-2xl bg-[#328A80] hover:bg-[#246E66] text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Gửi tới gia đình
          </button>
        </form>

        <div className="lg:col-span-7 space-y-5">
          {/* Messages Thread */}
          <div className="bg-white rounded-[28px] border border-[#DCEAE7] p-5 space-y-3">
            <h3 className="font-display font-bold text-lg text-[#21635B]">
              Nhật ký trao đổi ({threadMessages.length})
            </h3>
            {threadMessages.length === 0 ? (
              <p className="text-sm font-semibold text-[#64748B]">Chưa có lời nhắn nào.</p>
            ) : (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {threadMessages.map((msg) => {
                  const child = childrenList.find((c) => c.id === msg.childId);
                  const isFamily = msg.senderRole === 'family';
                  return (
                    <div
                      key={msg.id}
                      className={`rounded-2xl p-4 border space-y-1.5 ${
                        isFamily
                          ? 'bg-[#FFFBF5] border-[#FED7AA]'
                          : 'bg-[#F2FBF9] border-[#BDE5DF]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                        <span className={isFamily ? 'text-[#EA580C]' : 'text-[#21635B]'}>
                          {isFamily ? '🏡 ' : '🌸 '}
                          {msg.senderName} ({child ? child.name : 'Bé'})
                        </span>
                        <span className="text-[#64748B]">
                          {FAMILY_MESSAGE_CATEGORY_LABELS[msg.category] ?? ''} ·{' '}
                          {new Date(msg.createdAt).toLocaleString('vi-VN')}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-[#1E293B] whitespace-pre-line">
                        {msg.content}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Incoming Home Activity Shares */}
          <div className="bg-white rounded-[28px] border border-[#FED7AA] p-5 space-y-3">
            <h3 className="font-display font-bold text-lg text-[#9A3412] flex items-center gap-2">
              <Heart className="w-5 h-5 text-[#EA580C]" />
              Phản hồi hoạt động cùng bé tại nhà ({familyLogs.length})
            </h3>
            {familyLogs.length === 0 ? (
              <p className="text-xs font-semibold text-[#64748B]">
                Khi ba mẹ xác nhận “Gia đình đã cùng bé thực hiện”, phản hồi sẽ hiện ngay tại đây để cô theo dõi.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {familyLogs
                  .slice()
                  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                  .map((log) => {
                    const child = childrenList.find((c) => c.id === log.childId);
                    return (
                      <div key={log.id} className="rounded-2xl bg-[#FFFBF5] border border-[#FED7AA] p-3.5 space-y-1">
                        <p className="text-xs font-bold text-[#EA580C]">
                          {child ? `${child.avatarEmoji} ${child.name}` : 'Bé'} · {log.parentName} · {log.createdAt.slice(0, 10)}
                        </p>
                        <p className="font-display font-bold text-sm text-[#1E293B]">
                          ✓ {log.activityTitle}
                        </p>
                        {log.reflectionNote && (
                          <p className="text-xs font-semibold text-[#475569]">{log.reflectionNote}</p>
                        )}
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// MODULE 12: HÀNH TRÌNH GIÁO DỤC (Evidence Dossier + CSV / Print / PDF)
// =========================================================================
export const EducationDossierPanel: React.FC<{
  state: AppState;
  allActivities: ActivityItem[];
}> = ({ state, allActivities }) => {
  const activeChildren = state.children.filter((c) => !c.archived);
  const totalRecords = activeChildren.reduce((sum, c) => sum + c.records.length, 0);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-[28px] border border-[#DCEAE7] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-[#21635B] flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-[#328A80]" />
            Tổng hợp Hành trình giáo dục
          </h2>
          <p className="text-sm font-semibold text-[#64748B] mt-1">
            Tổng hợp học liệu cô thiết kế, hoạt động đã tổ chức, ghi nhận trước – sau, tác phẩm của bé và minh chứng phối hợp cùng gia đình.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 no-print">
          <button
            type="button"
            onClick={() => exportObservationsAsCsv(state)}
            className="px-4 py-2.5 rounded-2xl bg-[#328A80] hover:bg-[#246E66] text-white font-display font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Xuất file CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2.5 rounded-2xl bg-white border-2 border-[#328A80] text-[#21635B] font-display font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            In / Lưu PDF
          </button>
        </div>
      </div>

      {/* Real-data Dossier Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Kho học liệu số', value: allActivities.length, sub: `${state.customActivities.length} bài cô tạo` },
          { label: 'Các bé tham gia', value: activeChildren.length, sub: 'Hồ sơ hiện có' },
          { label: 'Hoạt động cô gửi', value: state.assignments.length, sub: 'Đã chuẩn bị' },
          { label: 'Lượt bé khám phá', value: totalRecords, sub: 'Thực tế ghi nhận' },
          { label: 'Phiếu cô ghi nhận', value: state.observations.length, sub: 'Quan sát sư phạm' },
          { label: 'Kết nối gia đình', value: state.messages.length + state.familyLogs.length, sub: 'Lời nhắn & tại nhà' },
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-2xl border border-[#DCEAE7] p-4">
            <p className="text-[11px] font-bold text-[#64748B]">{card.label}</p>
            <p className="font-display font-bold text-2xl text-[#21635B] mt-1">{card.value}</p>
            <p className="text-[11px] font-semibold text-[#328A80]">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Printable Evidence Summary */}
      <div className="bg-white rounded-[28px] border border-[#DCEAE7] p-6 space-y-5">
        <div className="border-b border-[#E2E8F0] pb-3">
          <h3 className="font-display font-bold text-lg text-[#21635B]">
            Minh chứng tổ chức hoạt động & phối hợp gia đình
          </h3>
          <p className="text-xs font-semibold text-[#64748B]">
            {state.brand.appName} · {state.brand.authorTitleName} · {state.brand.schoolName} · {state.brand.locality}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <h4 className="font-display font-bold text-sm text-[#1E293B]">
              1. Học liệu do cô sáng tạo ({state.customActivities.length})
            </h4>
            {state.customActivities.length === 0 ? (
              <p className="text-xs font-semibold text-[#64748B]">
                Đang sử dụng bộ {allActivities.length} học liệu tương tác chuẩn mầm non.
              </p>
            ) : (
              <ul className="space-y-1 text-xs font-semibold text-[#334155]">
                {state.customActivities.slice(0, 8).map((a) => (
                  <li key={a.id}>• {a.title} ({getWorldMeta(a.worldId).shortName})</li>
                ))}
              </ul>
            )}
          </div>

          <div className="space-y-2">
            <h4 className="font-display font-bold text-sm text-[#1E293B]">
              2. Sản phẩm sáng tạo của bé ({state.artworks.length})
            </h4>
            {state.artworks.length === 0 ? (
              <p className="text-xs font-semibold text-[#64748B]">
                Chưa có tác phẩm lưu trong triển lãm.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {state.artworks.slice(0, 6).map((art) => (
                  <img
                    key={art.id}
                    src={art.dataUrl}
                    alt={art.title}
                    className="w-16 h-16 rounded-xl border border-[#CBD5E1] object-cover"
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
