import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Clock,
  Eye,
  Plus,
  Search,
  Send,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import type {
  ActivityItem,
  AssignedActivity,
  ChildProfile,
  WorldId,
} from '../../types/app';
import { getWorldMeta, WORLDS } from '../../data/worlds';
import { AGE_LABELS } from '../../utils/storage';

interface TeacherAssignmentComposerProps {
  childrenList: ChildProfile[];
  allActivities: ActivityItem[];
  assignments: AssignedActivity[];
  onSendAssignments: (payload: {
    activities: ActivityItem[];
    targetScope: 'class' | 'group' | 'child';
    targetChildIds: string[];
    groupName?: string;
    topic: string;
    teacherNote: string;
    startDate: string;
    recommendedWindow: string;
  }) => void;
  onDeleteAssignment: (id: string) => void;
  onPreviewActivity: (activity: ActivityItem) => void;
}

export const TeacherAssignmentComposer: React.FC<TeacherAssignmentComposerProps> = ({
  childrenList,
  allActivities,
  assignments,
  onSendAssignments,
  onDeleteAssignment,
  onPreviewActivity,
}) => {
  const activeChildren = useMemo(
    () => childrenList.filter((c) => !c.archived),
    [childrenList]
  );

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [worldFilter, setWorldFilter] = useState<WorldId | 'all'>('all');
  const [targetScope, setTargetScope] = useState<'class' | 'group' | 'child'>('child');
  const [selectedChildId, setSelectedChildId] = useState<string>(activeChildren[0]?.id ?? '');
  const [selectedGroupName, setSelectedGroupName] = useState<string>('');
  const [topic, setTopic] = useState('Khám phá tuần mới');
  const [teacherNote, setTeacherNote] = useState(
    'Bé hãy cùng bạn Sơn Ca chạm chọn thật chậm và kể lại điều bé phát hiện nhé!'
  );
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [recommendedWindow, setRecommendedWindow] = useState('Trong tuần này');
  const [sentBanner, setSentBanner] = useState<string | null>(null);

  const groupNames = useMemo(() => {
    const set = new Set<string>();
    activeChildren.forEach((c) => {
      if (c.groupName?.trim()) set.add(c.groupName.trim());
    });
    return Array.from(set);
  }, [activeChildren]);

  const filteredActivities = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return allActivities
      .filter((a) => {
        if (worldFilter !== 'all' && a.worldId !== worldFilter) return false;
        if (!q) return true;
        return (
          a.title.toLowerCase().includes(q) ||
          a.topic.toLowerCase().includes(q) ||
          a.educationalGoal.toLowerCase().includes(q)
        );
      })
      .slice(0, 48);
  }, [allActivities, searchTerm, worldFilter]);

  const selectedActivities = useMemo(() => {
    return selectedIds
      .map((id) => allActivities.find((a) => a.id === id))
      .filter((x): x is ActivityItem => Boolean(x));
  }, [selectedIds, allActivities]);

  const togglePick = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= selectedIds.length) return;
    const copy = [...selectedIds];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, moved);
    setSelectedIds(copy);
  };

  const computeTargetChildIds = (): string[] => {
    if (targetScope === 'class') return activeChildren.map((c) => c.id);
    if (targetScope === 'group') {
      const grp = selectedGroupName || groupNames[0] || '';
      return activeChildren.filter((c) => c.groupName === grp).map((c) => c.id);
    }
    const cid = selectedChildId || activeChildren[0]?.id;
    return cid ? [cid] : [];
  };

  const handleSend = () => {
    const targets = computeTargetChildIds();
    if (selectedActivities.length === 0 || targets.length === 0) return;

    onSendAssignments({
      activities: selectedActivities,
      targetScope,
      targetChildIds: targets,
      groupName: targetScope === 'group' ? selectedGroupName || groupNames[0] : undefined,
      topic: topic.trim() || 'Hoạt động cô chuẩn bị',
      teacherNote: teacherNote.trim(),
      startDate,
      recommendedWindow: recommendedWindow.trim() || 'Trong tuần này',
    });

    setSentBanner(
      `Đã gửi ${selectedActivities.length} hoạt động đến ${targets.length} bé! Các bé sẽ thấy ngay trong mục "Cô gửi bé".`
    );
    setSelectedIds([]);
    window.setTimeout(() => setSentBanner(null), 5000);
  };

  const childMap = useMemo(() => {
    const map = new Map<string, ChildProfile>();
    childrenList.forEach((c) => map.set(c.id, c));
    return map;
  }, [childrenList]);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-[28px] border border-[#DCEAE7] p-6 space-y-2">
        <h2 className="font-display font-bold text-2xl text-[#21635B]">
          Cô chuẩn bị và gửi hoạt động cho bé
        </h2>
        <p className="text-sm font-semibold text-[#475569]">
          Chọn một hoặc nhiều hoạt động, sắp xếp thứ tự, viết lời hướng dẫn dịu dàng và gửi cho cả lớp, theo nhóm hoặc từng bé. Hoạt động sẽ xuất hiện ngay trong mục “Cô gửi bé” và “Trang gia đình”.
        </p>
      </div>

      {sentBanner && (
        <div className="bg-[#DCFCE7] border-2 border-[#86EFAC] rounded-2xl p-4 text-sm font-bold text-[#166534] flex items-center gap-2.5">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{sentBanner}</span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Activity Picker */}
        <div className="xl:col-span-7 bg-white rounded-[28px] border border-[#DCEAE7] p-5 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tìm tên hoạt động, chủ đề, mục tiêu..."
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#CBD5E1] text-sm font-semibold focus:border-[#328A80] focus:outline-none"
              />
            </div>
            <select
              value={worldFilter}
              onChange={(e) =>
                setWorldFilter(e.target.value === 'all' ? 'all' : (Number(e.target.value) as WorldId))
              }
              className="px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] text-sm font-semibold bg-white focus:border-[#328A80] focus:outline-none"
            >
              <option value="all">Tất cả 12 thế giới</option>
              {WORLDS.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.emoji} {w.name}
                </option>
              ))}
            </select>
          </div>

          <div className="max-h-[460px] overflow-y-auto space-y-2.5 pr-1">
            {filteredActivities.map((act) => {
              const picked = selectedIds.includes(act.id);
              const world = getWorldMeta(act.worldId);
              return (
                <div
                  key={act.id}
                  className={`rounded-2xl border p-3.5 flex items-center justify-between gap-3 transition-all ${
                    picked
                      ? 'border-[#328A80] bg-[#ECFDF5]'
                      : 'border-[#E2E8F0] bg-[#FFFDF8] hover:border-[#99D6CE]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold text-[#328A80]">
                      {world.emoji} {world.shortName} · {act.ageGroups.map((a) => AGE_LABELS[a]).join(', ')}
                    </p>
                    <p className="font-display font-bold text-sm text-[#1E293B] truncate">
                      {act.title}
                    </p>
                    <p className="text-xs font-semibold text-[#64748B] truncate">
                      {act.educationalGoal}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onPreviewActivity(act)}
                      className="p-2 rounded-xl bg-white border border-[#CBD5E1] text-[#334155] hover:border-[#328A80] cursor-pointer"
                      title="Xem trước hoạt động"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePick(act.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                        picked
                          ? 'bg-[#16A34A] text-white'
                          : 'bg-[#328A80] hover:bg-[#246E66] text-white'
                      }`}
                    >
                      {picked ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Đã chọn
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" /> Chọn
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Assignment Package Builder */}
        <div className="xl:col-span-5 bg-white rounded-[28px] border-2 border-[#99D6CE] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-lg text-[#21635B] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#328A80]" />
              Danh sách sắp gửi ({selectedActivities.length})
            </h3>
            {selectedActivities.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="text-xs font-bold text-[#B91C1C] hover:underline cursor-pointer"
              >
                Bỏ chọn hết
              </button>
            )}
          </div>

          {selectedActivities.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-5 text-center text-xs font-semibold text-[#64748B]">
              Cô hãy chọn ít nhất 1 hoạt động bên trái để tạo gói khám phá gửi cho bé nhé.
            </div>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {selectedActivities.map((act, idx) => (
                <div
                  key={act.id}
                  className="flex items-center justify-between gap-2 bg-[#F2FBF9] border border-[#BDE5DF] rounded-xl px-3 py-2"
                >
                  <span className="text-xs font-bold text-[#21635B] truncate">
                    {idx + 1}. {act.title}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 rounded-lg bg-white text-[#475569] disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === selectedActivities.length - 1}
                      className="p-1 rounded-lg bg-white text-[#475569] disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePick(act.id)}
                      className="p-1 rounded-lg bg-[#FEE2E2] text-[#B91C1C] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Target Audience */}
          <div className="space-y-2.5 pt-2 border-t border-[#E2E8F0]">
            <label className="text-xs font-bold text-[#334155] flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[#328A80]" />
              Gửi đến đối tượng
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'child', label: 'Từng bé' },
                  { id: 'group', label: 'Theo nhóm' },
                  { id: 'class', label: 'Cả lớp' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTargetScope(opt.id)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                    targetScope === opt.id
                      ? 'bg-[#328A80] text-white border-[#328A80]'
                      : 'bg-white text-[#475569] border-[#CBD5E1]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {targetScope === 'child' && (
              <select
                value={selectedChildId || activeChildren[0]?.id || ''}
                onChange={(e) => setSelectedChildId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-semibold bg-white"
              >
                {activeChildren.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.avatarEmoji} {c.name} ({AGE_LABELS[c.ageGroup]})
                  </option>
                ))}
              </select>
            )}

            {targetScope === 'group' && (
              <select
                value={selectedGroupName || groupNames[0] || ''}
                onChange={(e) => setSelectedGroupName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-semibold bg-white"
              >
                {groupNames.length === 0 ? (
                  <option value="">Chưa có tên nhóm — hãy thêm nhóm ở mục Các bé của cô</option>
                ) : (
                  groupNames.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))
                )}
              </select>
            )}

            {targetScope === 'class' && (
              <p className="text-xs font-semibold text-[#328A80] bg-[#F2FBF9] px-3 py-2 rounded-xl">
                Sẽ gửi tới tất cả {activeChildren.length} bé đang theo học trong lớp.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1">Chủ đề khám phá</label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#CBD5E1] text-sm font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1">Khung thời gian gợi ý</label>
              <input
                type="text"
                value={recommendedWindow}
                onChange={(e) => setRecommendedWindow(e.target.value)}
                placeholder="Trong tuần này / Cuối tuần"
                className="w-full px-3.5 py-2 rounded-xl border border-[#CBD5E1] text-sm font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#334155] mb-1">Ngày bắt đầu</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#CBD5E1] text-sm font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#334155] mb-1">
              Lời hướng dẫn dịu dàng của cô gửi bé & gia đình
            </label>
            <textarea
              rows={3}
              value={teacherNote}
              onChange={(e) => setTeacherNote(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#CBD5E1] text-sm font-semibold"
            />
          </div>

          <button
            type="button"
            disabled={selectedActivities.length === 0 || computeTargetChildIds().length === 0}
            onClick={handleSend}
            className="w-full py-3.5 px-5 rounded-2xl bg-[#328A80] hover:bg-[#246E66] disabled:opacity-50 text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Gửi hoạt động cho bé
          </button>
        </div>
      </div>

      {/* Sent Assignments Tracking Table */}
      <div className="bg-white rounded-[28px] border border-[#DCEAE7] p-5 space-y-4">
        <h3 className="font-display font-bold text-lg text-[#21635B]">
          Hoạt động cô đã gửi gần đây ({assignments.length})
        </h3>
        {assignments.length === 0 ? (
          <p className="text-sm font-semibold text-[#64748B]">
            Chưa có hoạt động nào được gửi. Cô chọn hoạt động ở phía trên rồi bấm “Gửi hoạt động cho bé” nhé.
          </p>
        ) : (
          <div className="space-y-2.5">
            {assignments.slice(0, 30).map((asg) => {
              const child = childMap.get(asg.childId);
              const world = getWorldMeta(asg.worldId);
              return (
                <div
                  key={asg.id}
                  className="rounded-2xl border border-[#E2E8F0] bg-[#FFFDF8] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                      <span className="text-[#21635B]">
                        {child ? `${child.avatarEmoji} ${child.name}` : 'Bé'}
                      </span>
                      <span className="text-[#94A3B8]">·</span>
                      <span className="text-[#0284C7]">{world.emoji} {world.shortName}</span>
                      <span className="text-[#94A3B8]">·</span>
                      <span className="text-[#64748B]">{asg.startDate}</span>
                    </div>
                    <p className="font-display font-bold text-sm text-[#1E293B]">
                      {asg.activityTitle}
                    </p>
                    {asg.teacherNote && (
                      <p className="text-xs font-semibold text-[#64748B] truncate">
                        “{asg.teacherNote}”
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`px-3 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1 ${
                        asg.status === 'da_kham_pha'
                          ? 'bg-[#DCFCE7] text-[#15803D]'
                          : asg.status === 'dang_kham_pha'
                          ? 'bg-[#FEF3C7] text-[#B45309]'
                          : 'bg-[#E0F2FE] text-[#0369A1]'
                      }`}
                    >
                      {asg.status === 'da_kham_pha' ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Đã khám phá
                        </>
                      ) : asg.status === 'dang_kham_pha' ? (
                        <>
                          <Clock className="w-3.5 h-3.5" /> Đang khám phá
                        </>
                      ) : (
                        'Chưa khám phá'
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteAssignment(asg.id)}
                      className="p-2 rounded-xl bg-[#FEE2E2] text-[#B91C1C] hover:bg-[#FECACA] cursor-pointer"
                      title="Thu hồi hoạt động đã gửi"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
