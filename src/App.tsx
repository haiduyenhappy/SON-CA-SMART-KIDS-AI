/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Accessibility,
  BookOpen,
  Compass,
  Flower2,
  HeartHandshake,
  Info,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  ActivityItem,
  ActivityPlaylist,
  AgeGroup,
  AppState,
  BrandProfile,
  DifficultyLevel,
  GardenRewardKind,
  TeacherObservation,
  WorldId,
} from './types/app';
import { BUILT_IN_ACTIVITIES } from './data';
import { DEFAULT_BRAND_PROFILE } from './config/brand';
import {
  computeSupportLevel,
  createCleanEmptyState,
  loadAppState,
  pickNextGardenReward,
  saveAppState,
} from './utils/storage';
import { speakText, stopSpeaking, type SpeechTone } from './utils/audio';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { AdultGateModal } from './components/AdultGateModal';
import { InclusiveDrawer } from './components/InclusiveDrawer';
import { ScreenTimeBanner } from './components/ScreenTimeBanner';
import { SonCaLogo } from './components/SonCaLogo';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ActivityPlayer } from './components/games/ActivityPlayer';
import { HomeView } from './views/HomeView';
import { WorldsHubView } from './views/WorldsHubView';
import { GrowthGardenView } from './views/GrowthGardenView';
import { TeacherCornerView } from './views/TeacherCornerView';
import { FamilyCornerView } from './views/FamilyCornerView';
import { CreatorAboutView } from './views/CreatorAboutView';

type AppRoute = 'home' | 'explore' | 'garden' | 'teacher' | 'family' | 'about';

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [showWelcome, setShowWelcome] = useState(true);
  const [route, setRoute] = useState<AppRoute>('home');
  const [selectedWorldId, setSelectedWorldId] = useState<WorldId | null>(null);

  // Active playable activity & queue
  const [playingActivity, setPlayingActivity] = useState<ActivityItem | null>(null);
  const [playQueue, setPlayQueue] = useState<ActivityItem[]>([]);
  const [presentationMode, setPresentationMode] = useState(false);

  // Modals & adult gate
  const [inclusiveOpen, setInclusiveOpen] = useState(false);
  const [adultUnlocked, setAdultUnlocked] = useState(false);
  const [pendingAdultRoute, setPendingAdultRoute] = useState<'teacher' | 'family' | null>(null);

  // Screen-time wellness reminder
  const [minutesElapsed, setMinutesElapsed] = useState(0);
  const [screenTimeBannerOpen, setScreenTimeBannerOpen] = useState(false);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const brand = state.brand ?? DEFAULT_BRAND_PROFILE;

  // Keep document title & brand CSS custom properties synchronized across the whole app
  useEffect(() => {
    document.title = `${brand.appName} – ${brand.appVietnameseTitle}`;
    const root = document.documentElement;
    root.style.setProperty('--sonca-primary', brand.colors.primary);
    root.style.setProperty('--sonca-gold', brand.colors.gold);
    root.style.setProperty('--sonca-cream', brand.colors.cream);
    root.style.setProperty('--sonca-pink', brand.colors.pink);
    root.style.setProperty('--sonca-purple', brand.colors.purple);
  }, [brand.appName, brand.appVietnameseTitle, brand.colors]);

  const activeChild = useMemo(() => {
    return state.children.find((c) => c.id === state.activeChildId) ?? state.children[0];
  }, [state.children, state.activeChildId]);

  const allActivities = useMemo(
    () => [...state.customActivities, ...BUILT_IN_ACTIVITIES],
    [state.customActivities]
  );

  // Gentle screen-time monitor (active when child is exploring or playing)
  useEffect(() => {
    if (showWelcome) return;
    const isChildZone =
      route === 'home' || route === 'explore' || route === 'garden' || Boolean(playingActivity);
    if (!isChildZone || screenTimeBannerOpen) return;

    const timer = window.setInterval(() => {
      setMinutesElapsed((prev) => {
        const next = prev + 1;
        if (next >= state.teacherSettings.screenTimeReminderMinutes) {
          setScreenTimeBannerOpen(true);
          speakText(
            'Bé ơi, chúng mình cùng rời màn hình, vận động và khám phá thế giới xung quanh nhé!',
            {
              enabled: state.inclusive.soundEnabled,
              rate: state.inclusive.speechRate,
            }
          );
        }
        return next;
      });
    }, 60_000);

    return () => window.clearInterval(timer);
  }, [
    showWelcome,
    route,
    playingActivity,
    screenTimeBannerOpen,
    state.teacherSettings.screenTimeReminderMinutes,
    state.inclusive.soundEnabled,
    state.inclusive.speechRate,
  ]);

  const handleSpeak = useCallback(
    (text: string, tone: SpeechTone = 'instruction', customAudioDataUrl?: string) => {
      speakText(text, {
        enabled: state.inclusive.soundEnabled,
        rate: state.inclusive.speechRate,
        tone,
        customAudioDataUrl,
      });
    },
    [state.inclusive.soundEnabled, state.inclusive.speechRate]
  );

  // Immediately stop any active speech whenever sound is muted
  useEffect(() => {
    if (!state.inclusive.soundEnabled) {
      stopSpeaking();
    }
  }, [state.inclusive.soundEnabled]);

  const requestAdultRoute = (target: 'teacher' | 'family') => {
    stopSpeaking();
    setPlayingActivity(null);
    setPresentationMode(false);
    if (adultUnlocked) {
      setRoute(target);
    } else {
      setPendingAdultRoute(target);
    }
  };

  const navigateChildRoute = (target: 'home' | 'explore' | 'garden' | 'about') => {
    stopSpeaking();
    setPlayingActivity(null);
    setPresentationMode(false);
    if (target === 'home') {
      setSelectedWorldId(null);
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateBrand = (patch: Partial<BrandProfile>) => {
    setState((prev) => ({
      ...prev,
      brand: {
        ...prev.brand,
        ...patch,
        colors: {
          ...prev.brand.colors,
          ...(patch.colors ?? {}),
        },
      },
    }));
  };

  const handleResetBrand = () => {
    setState((prev) => ({
      ...prev,
      brand: { ...DEFAULT_BRAND_PROFILE, colors: { ...DEFAULT_BRAND_PROFILE.colors } },
    }));
  };

  const handleStartActivity = (
    activity: ActivityItem,
    queue?: ActivityItem[],
    presentation = false
  ) => {
    setPlayQueue(queue && queue.length > 0 ? queue : [activity]);
    setPlayingActivity(activity);
    setPresentationMode(presentation);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinishActivity = (stats: { attempts: number; usedHint: boolean }): GardenRewardKind => {
    const act = playingActivity;
    const rewardKind = pickNextGardenReward(activeChild.garden.length);
    if (!act) return rewardKind;

    const nowIso = new Date().toISOString();
    const gardenCount = activeChild.garden.length;
    const xPercent = 14 + ((gardenCount * 19) % 74);
    const isSkyReward = rewardKind === 'buom' || rewardKind === 'nang';
    const yPercent = isSkyReward
      ? 22 + ((gardenCount * 11) % 24)
      : 54 + ((gardenCount * 13) % 26);

    setState((prev) => ({
      ...prev,
      children: prev.children.map((child) => {
        if (child.id !== prev.activeChildId) return child;
        return {
          ...child,
          records: [
            ...child.records,
            {
              id: `rec-${Date.now()}`,
              activityId: act.id,
              activityTitle: act.title,
              worldId: act.worldId,
              domain: act.domain,
              completedAt: nowIso,
              attempts: stats.attempts,
              usedHint: stats.usedHint,
              supportLevel: computeSupportLevel(stats.attempts, stats.usedHint),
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
      }),
    }));

    return rewardKind;
  };

  const handleSaveArtwork = (title: string, dataUrl: string) => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      artworks: [
        {
          id: `art-${Date.now()}`,
          title,
          dataUrl,
          createdAt: nowIso,
          childId: prev.activeChildId,
        },
        ...prev.artworks,
      ],
    }));
  };

  const handleDeleteArtwork = (id: string) => {
    setState((prev) => ({
      ...prev,
      artworks: prev.artworks.filter((a) => a.id !== id),
    }));
  };

  const handleChangeAgeGroup = (age: AgeGroup) => {
    setState((prev) => ({
      ...prev,
      children: prev.children.map((c) =>
        c.id === prev.activeChildId ? { ...c, ageGroup: age } : c
      ),
    }));
  };

  const handleAddChild = (name: string, avatarEmoji: string, ageGroup: AgeGroup) => {
    const id = `be-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      activeChildId: id,
      children: [
        ...prev.children,
        {
          id,
          name,
          avatarEmoji,
          ageGroup,
          preferredLevel: ageGroup === '3-4' ? 'lam_quen' : ageGroup === '4-5' ? 'kham_pha' : 'thu_suc',
          autoAdaptLevel: true,
          records: [],
          garden: [],
          teacherNoteForFamily: `Chào mừng bé đến với ${brand.appName}! Gia đình cùng bé khám phá thật vui mỗi ngày nhé!`,
          isSample: false,
        },
      ],
    }));
  };

  const handleUpdateChildAdaptive = (
    childId: string,
    autoAdaptLevel: boolean,
    preferredLevel: DifficultyLevel
  ) => {
    setState((prev) => ({
      ...prev,
      children: prev.children.map((c) =>
        c.id === childId ? { ...c, autoAdaptLevel, preferredLevel } : c
      ),
    }));
  };

  const handleUpdateFamilyNote = (childId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      children: prev.children.map((c) =>
        c.id === childId ? { ...c, teacherNoteForFamily: note } : c
      ),
    }));
  };

  const handleAddObservation = (obs: Omit<TeacherObservation, 'id'>) => {
    setState((prev) => ({
      ...prev,
      observations: [...prev.observations, { ...obs, id: `obs-${Date.now()}` }],
    }));
  };

  const handleSaveCustomActivity = (activity: ActivityItem) => {
    setState((prev) => ({
      ...prev,
      customActivities: [activity, ...prev.customActivities],
    }));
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

  const handleSavePlaylist = (pl: Omit<ActivityPlaylist, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      playlists: [
        {
          ...pl,
          id: `pl-${Date.now()}`,
          createdAt: new Date().toISOString(),
        },
        ...prev.playlists,
      ],
    }));
  };

  const handleDeletePlaylist = (id: string) => {
    setState((prev) => ({
      ...prev,
      playlists: prev.playlists.filter((p) => p.id !== id),
    }));
  };

  // Next activity inside active playQueue
  const currentQueueIndex = playingActivity
    ? playQueue.findIndex((a) => a.id === playingActivity.id)
    : -1;
  const hasNextInQueue = currentQueueIndex >= 0 && currentQueueIndex < playQueue.length - 1;

  const handleNextInQueue = () => {
    if (hasNextInQueue) {
      setPlayingActivity(playQueue[currentQueueIndex + 1]);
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

      {/* Magical Village Welcome Screen */}
      {showWelcome ? (
        <WelcomeScreen
          brand={brand}
          inclusive={state.inclusive}
          onStartExplore={() => {
            setShowWelcome(false);
            setRoute('home');
          }}
          onSkip={() => {
            setShowWelcome(false);
            setRoute('home');
          }}
        />
      ) : (
        <>
          {/* Clean Single-Row 3-Zone Top Bar (hidden during focused child gameplay) */}
          {!playingActivity && (
            <header className="sticky top-0 z-30 bg-[#FFFDF8]/92 backdrop-blur-md border-b border-[#328A80]/20 shadow-[0_6px_20px_-10px_rgba(50,138,128,0.18)] no-print">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
                {/* Zone 1: Official SON CA SMART KIDS AI Logo + Wordmark */}
                <button
                  type="button"
                  onClick={() => navigateChildRoute('home')}
                  className="inline-flex items-center gap-2.5 text-left cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <SonCaLogo size="sm" customLogoDataUrl={brand.customLogoDataUrl} />
                  <span className="flex flex-col leading-none">
                    <span className="font-display font-bold text-base sm:text-lg text-[#21635B] whitespace-nowrap">
                      {brand.appName}
                    </span>
                    <span className="hidden sm:inline text-[11px] font-bold text-[#B47412] mt-0.5 whitespace-nowrap">
                      {brand.appVietnameseTitle}
                    </span>
                  </span>
                </button>

                {/* Zone 2: Clean Single-Line Navigation Links */}
                <nav aria-label="Điều hướng chính" className="hidden lg:flex items-center gap-4">
                  {(
                    [
                      { id: 'explore', label: 'Khám phá', icon: Compass, adult: false },
                      { id: 'garden', label: 'Vườn của bé', icon: Flower2, adult: false },
                      { id: 'teacher', label: 'Góc cô Nhung', icon: BookOpen, adult: true },
                      { id: 'family', label: 'Gia đình', icon: HeartHandshake, adult: true },
                      { id: 'about', label: 'Giới thiệu', icon: Info, adult: false },
                    ] as const
                  ).map((nav) => {
                    const Icon = nav.icon;
                    const active = route === nav.id;
                    return (
                      <button
                        key={nav.id}
                        type="button"
                        onClick={() =>
                          nav.adult ? requestAdultRoute(nav.id) : navigateChildRoute(nav.id)
                        }
                        className={`min-h-[42px] inline-flex items-center gap-1.5 px-2 py-1.5 font-display font-bold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 border-b-2 ${
                          active
                            ? 'text-[#328A80] border-[#328A80]'
                            : 'text-[#475569] border-transparent hover:text-[#21635B] hover:border-[#F5C76B]'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        {nav.label}
                      </button>
                    );
                  })}
                </nav>

                {/* Zone 3: Sound & Inclusive Settings Controls */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        inclusive: { ...prev.inclusive, soundEnabled: !prev.inclusive.soundEnabled },
                      }))
                    }
                    className="toy-btn-soft w-11 h-11 rounded-2xl flex items-center justify-center cursor-pointer"
                    aria-label={state.inclusive.soundEnabled ? 'Tắt giọng đọc' : 'Bật giọng đọc'}
                    title={state.inclusive.soundEnabled ? 'Đang bật giọng đọc' : 'Đang tắt giọng đọc'}
                  >
                    {state.inclusive.soundEnabled ? (
                      <Volume2 className="w-5 h-5 text-[#328A80]" />
                    ) : (
                      <VolumeX className="w-5 h-5 text-[#94A3B8]" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setInclusiveOpen(true)}
                    className="toy-btn-primary min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-white font-display font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Accessibility className="w-4 h-4 shrink-0" />
                    <span>Tùy chỉnh</span>
                  </button>
                </div>
              </div>

              {/* Mobile / Tablet Quick Nav Row */}
              <div className="flex lg:hidden items-center justify-around border-t border-[#EFE7D8] px-2 py-1.5 gap-1">
                {(
                  [
                    { id: 'explore', label: 'Khám phá', icon: Compass, adult: false },
                    { id: 'garden', label: 'Vườn bé', icon: Flower2, adult: false },
                    { id: 'teacher', label: 'Góc cô', icon: BookOpen, adult: true },
                    { id: 'family', label: 'Gia đình', icon: HeartHandshake, adult: true },
                    { id: 'about', label: 'Giới thiệu', icon: Info, adult: false },
                  ] as const
                ).map((nav) => {
                  const Icon = nav.icon;
                  const active = route === nav.id;
                  return (
                    <button
                      key={nav.id}
                      type="button"
                      onClick={() =>
                        nav.adult ? requestAdultRoute(nav.id) : navigateChildRoute(nav.id)
                      }
                      className={`flex-1 min-h-[40px] inline-flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap cursor-pointer ${
                        active ? 'bg-[#EAF7F5] text-[#21635B]' : 'text-[#475569]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      {nav.label}
                    </button>
                  );
                })}
              </div>
            </header>
          )}

          {/* Main Content Stage */}
          <main className="relative z-10 pb-10">
            {playingActivity ? (
              <ActivityPlayer
                activity={playingActivity}
                brand={brand}
                inclusive={state.inclusive}
                presentationMode={presentationMode}
                onToggleSound={() =>
                  setState((prev) => ({
                    ...prev,
                    inclusive: { ...prev.inclusive, soundEnabled: !prev.inclusive.soundEnabled },
                  }))
                }
                onBack={() => {
                  stopSpeaking();
                  setPlayingActivity(null);
                  setPresentationMode(false);
                }}
                onGoHome={() => navigateChildRoute('home')}
                hasNextActivity={hasNextInQueue}
                onNextActivity={handleNextInQueue}
                onSaveArtwork={handleSaveArtwork}
                onFinishActivity={handleFinishActivity}
              />
            ) : route === 'home' ? (
              <HomeView
                brand={brand}
                activeChild={activeChild}
                childrenList={state.children}
                allActivities={allActivities}
                showEnglishWorld={state.teacherSettings.showEnglishWorld}
                inclusive={state.inclusive}
                totalActivitiesCount={allActivities.length}
                onSelectChild={(id) => setState((prev) => ({ ...prev, activeChildId: id }))}
                onChangeAgeGroup={handleChangeAgeGroup}
                onSpeakGreeting={() =>
                  handleSpeak(brand.greetingSpeech, 'greeting', brand.teacherGreetingAudioUrl)
                }
                onSpeakText={handleSpeak}
                onOpenWorld={(worldId) => {
                  stopSpeaking();
                  setSelectedWorldId(worldId);
                  setRoute('explore');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onEnterExplore={() => navigateChildRoute('explore')}
                onEnterGarden={() => navigateChildRoute('garden')}
                onEnterTeacher={() => requestAdultRoute('teacher')}
                onEnterFamily={() => requestAdultRoute('family')}
                onEnterAbout={() => navigateChildRoute('about')}
                onReplayWelcome={() => {
                  stopSpeaking();
                  setShowWelcome(true);
                }}
              />
            ) : route === 'explore' ? (
              <WorldsHubView
                activeChild={activeChild}
                allActivities={allActivities}
                showEnglishWorld={state.teacherSettings.showEnglishWorld}
                selectedWorldId={selectedWorldId}
                inclusive={state.inclusive}
                onSelectWorld={(id) => {
                  setSelectedWorldId(id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onStartActivity={(act, queue) => handleStartActivity(act, queue, false)}
                onSpeakText={handleSpeak}
              />
            ) : route === 'garden' ? (
              <GrowthGardenView
                activeChild={activeChild}
                artworks={state.artworks}
                inclusive={state.inclusive}
                onGoExplore={() => navigateChildRoute('explore')}
                onDeleteArtwork={handleDeleteArtwork}
                onSpeakText={handleSpeak}
              />
            ) : route === 'about' ? (
              <CreatorAboutView
                brand={brand}
                inclusive={state.inclusive}
                onUpdateBrand={handleUpdateBrand}
                onGoHome={() => navigateChildRoute('home')}
                onOpenTeacherCorner={() => requestAdultRoute('teacher')}
              />
            ) : route === 'teacher' ? (
              <TeacherCornerView
                state={state}
                activeChild={activeChild}
                allActivities={allActivities}
                onSelectChild={(id) => setState((prev) => ({ ...prev, activeChildId: id }))}
                onAddChild={handleAddChild}
                onUpdateChildAdaptive={handleUpdateChildAdaptive}
                onUpdateFamilyNote={handleUpdateFamilyNote}
                onAddObservation={handleAddObservation}
                onSaveCustomActivity={handleSaveCustomActivity}
                onDeleteCustomActivity={handleDeleteCustomActivity}
                onToggleFavorite={handleToggleFavorite}
                onSavePlaylist={handleSavePlaylist}
                onDeletePlaylist={handleDeletePlaylist}
                onUpdateTeacherSettings={(patch) =>
                  setState((prev) => ({
                    ...prev,
                    teacherSettings: { ...prev.teacherSettings, ...patch },
                  }))
                }
                onUpdateBrand={handleUpdateBrand}
                onResetBrand={handleResetBrand}
                onClearSampleData={() => setState(createCleanEmptyState())}
                onImportStateJson={(imported) =>
                  setState({
                    ...imported,
                    brand: imported.brand ?? {
                      ...DEFAULT_BRAND_PROFILE,
                      colors: { ...DEFAULT_BRAND_PROFILE.colors },
                    },
                  })
                }
                onLaunchActivity={(act, queue, pres) => handleStartActivity(act, queue, Boolean(pres))}
                onOpenAbout={() => navigateChildRoute('about')}
                onOpenFamily={() => setRoute('family')}
                onGoHome={() => {
                  setAdultUnlocked(false);
                  navigateChildRoute('home');
                }}
              />
            ) : (
              <FamilyCornerView
                brand={brand}
                activeChild={activeChild}
                allActivities={allActivities}
                onStartActivity={(act) => handleStartActivity(act, [act], false)}
                onOpenAbout={() => navigateChildRoute('about')}
                onGoHome={() => {
                  setAdultUnlocked(false);
                  navigateChildRoute('home');
                }}
              />
            )}
          </main>
        </>
      )}

      {/* Adult Gate Modal for Teacher & Family Zones */}
      <AdultGateModal
        open={pendingAdultRoute !== null}
        targetName={
          pendingAdultRoute === 'teacher' ? brand.teacherCornerName : 'Gia đình cùng bé'
        }
        onSuccess={() => {
          const next = pendingAdultRoute;
          setPendingAdultRoute(null);
          setAdultUnlocked(true);
          if (next) setRoute(next);
        }}
        onClose={() => setPendingAdultRoute(null)}
      />

      {/* Inclusive Education Settings Drawer */}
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
        onSpeakReminder={() =>
          handleSpeak(
            'Bé ơi, chúng mình cùng rời màn hình, vận động và khám phá thế giới xung quanh nhé!'
          )
        }
        onDismiss={() => {
          setScreenTimeBannerOpen(false);
          setMinutesElapsed(0);
        }}
      />
    </div>
  );
}
