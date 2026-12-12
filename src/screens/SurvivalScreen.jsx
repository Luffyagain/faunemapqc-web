import { useMemo, useState } from 'react';
import { CATEGORIES_SURVIE, LECONS_SURVIE } from '../data/survie_data';

const STORAGE_PROGRESS_KEY = '@faunemapqc:survival_progress';

function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_PROGRESS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveProgress(data) {
  try {
    window.localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(data));
  } catch {
    // Ignore si quota atteint
  }
}

export default function SurvivalScreen({ onOpenCompass }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [stageIndex, setStageIndex] = useState(0);
  const [exploreIndex, setExploreIndex] = useState(0);
  const [progress, setProgress] = useState(() => loadProgress());

  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LECONS_SURVIE.filter((lesson) => {
      if (selectedCategory !== 'all' && lesson.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const haystack = `${lesson.title} ${lesson.subtitle} ${lesson.category}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [selectedCategory, searchQuery]);

  const activeLesson = useMemo(
    () => LECONS_SURVIE.find((l) => l.id === activeLessonId) || null,
    [activeLessonId]
  );

  const completedCount = useMemo(
    () =>
      LECONS_SURVIE.filter((l) => {
        const total =
          l.mode === 'steps' ? l.stages.length : l.items.length;
        return (progress[l.id] || 0) >= total;
      }).length,
    [progress]
  );

  const markStageVisited = (lesson, idx) => {
    const total =
      lesson.mode === 'steps' ? lesson.stages.length : lesson.items.length;
    const reached = Math.min(total, idx + 1);
    setProgress((prev) => {
      if ((prev[lesson.id] || 0) >= reached) return prev;
      const next = { ...prev, [lesson.id]: reached };
      saveProgress(next);
      return next;
    });
  };

  const openLesson = (lesson) => {
    setActiveLessonId(lesson.id);
    setStageIndex(0);
    setExploreIndex(0);
    markStageVisited(lesson, 0);
  };

  const goToStage = (idx) => {
    if (!activeLesson) return;
    setStageIndex(idx);
    markStageVisited(activeLesson, idx);
  };

  const goToExploreItem = (idx) => {
    if (!activeLesson) return;
    setExploreIndex(idx);
    markStageVisited(activeLesson, idx);
  };

  // ==================== VUE DÉTAILLÉE D'UNE LEÇON ====================
  if (activeLesson) {
    const isSteps = activeLesson.mode === 'steps';
    const totalStages = isSteps
      ? activeLesson.stages.length
      : activeLesson.items.length;
    const currentStage = isSteps ? activeLesson.stages[stageIndex] : null;
    const currentExplore = !isSteps ? activeLesson.items[exploreIndex] : null;

    return (
      <div className="screen-column">
        <div className="screen-header">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <button
              type="button"
              className="back-btn"
              onClick={() => setActiveLessonId(null)}
            >
              ← Modules
            </button>
            <span
              style={{
                color: activeLesson.accent,
                fontSize: 12.5,
                fontWeight: 700,
              }}
            >
              {isSteps
                ? `Étape ${stageIndex + 1} / ${totalStages}`
                : `Fiche ${exploreIndex + 1} / ${totalStages}`}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginTop: 6,
            }}
          >
            <span style={{ fontSize: 22 }}>{activeLesson.icon}</span>
            <div>
              <div className="screen-title" style={{ fontSize: 18 }}>
                {activeLesson.title}
              </div>
              <div className="screen-subtitle" style={{ marginBottom: 0 }}>
                {activeLesson.subtitle}
              </div>
            </div>
          </div>

          {/* Barre de progression par segments */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${totalStages}, 1fr)`,
              gap: 5,
              marginTop: 10,
            }}
          >
            {Array.from({ length: totalStages }).map((_, idx) => {
              const activeIdx = isSteps ? stageIndex : exploreIndex;
              const isCurrent = idx === activeIdx;
              const isDone = idx <= activeIdx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    isSteps ? goToStage(idx) : goToExploreItem(idx)
                  }
                  style={{
                    height: 6,
                    borderRadius: 3,
                    border: 'none',
                    cursor: 'pointer',
                    background: isCurrent
                      ? activeLesson.accent
                      : isDone
                      ? '#4CAF50'
                      : '#2E2E2E',
                  }}
                  aria-label={`Étape ${idx + 1}`}
                />
              );
            })}
          </div>
        </div>

        <div className="screen-scroll">
          {isSteps && currentStage ? (
            <>
              {/* Sélecteur rapide des étapes */}
              <div className="h-scroll-row" style={{ paddingTop: 0, marginBottom: 10 }}>
                {activeLesson.stages.map((st, idx) => (
                  <button
                    key={st.title}
                    type="button"
                    className={`pill-chip ${stageIndex === idx ? 'active' : ''}`}
                    style={{ fontSize: 12, padding: '6px 11px' }}
                    onClick={() => goToStage(idx)}
                  >
                    {idx + 1}. {st.title.replace(/^\d+\.\s*/, '')}
                  </button>
                ))}
              </div>

              <div
                className="card-dark"
                style={{ borderColor: activeLesson.accent }}
              >
                <div
                  style={{
                    color: activeLesson.accent,
                    fontSize: 16.5,
                    fontWeight: 800,
                    marginBottom: 6,
                  }}
                >
                  {currentStage.title}
                </div>
                <p
                  style={{
                    color: '#E0E0E0',
                    fontSize: 13.5,
                    lineHeight: 1.45,
                    marginBottom: 12,
                  }}
                >
                  {currentStage.summary}
                </p>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 9,
                  }}
                >
                  {currentStage.steps.map((stepText, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        gap: 10,
                        background: '#161616',
                        border: '1px solid #2A2A2A',
                        borderRadius: 10,
                        padding: '10px 11px',
                      }}
                    >
                      <span
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: '50%',
                          background: activeLesson.accent,
                          color: '#121212',
                          fontSize: 12,
                          fontWeight: 800,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {idx + 1}
                      </span>
                      <span
                        style={{
                          color: '#F2F2F2',
                          fontSize: 13.5,
                          lineHeight: 1.45,
                        }}
                      >
                        {stepText}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {currentStage.tip && (
                <div
                  style={{
                    background: '#1B1F1C',
                    border: '1px solid #2E4A32',
                    borderRadius: 12,
                    padding: 13,
                    marginBottom: 12,
                  }}
                >
                  <div
                    style={{
                      color: '#81C784',
                      fontSize: 12.5,
                      fontWeight: 800,
                      marginBottom: 4,
                    }}
                  >
                    💡 Conseil terrain (forêt boréale)
                  </div>
                  <div
                    style={{
                      color: '#D7ECD9',
                      fontSize: 13,
                      lineHeight: 1.45,
                    }}
                  >
                    {currentStage.tip}
                  </div>
                </div>
              )}

              {activeLesson.openCompass && onOpenCompass && (
                <button
                  type="button"
                  className="btn-secondary"
                  style={{
                    width: '100%',
                    marginBottom: 12,
                    padding: 11,
                    borderColor: '#FFA726',
                    color: '#FFCA28',
                  }}
                  onClick={onOpenCompass}
                >
                  🧭 Ouvrir la boussole terrain maintenant
                </button>
              )}

              {/* Navigation Précédent / Suivant */}
              <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ flex: 1, padding: 11, opacity: stageIndex === 0 ? 0.45 : 1 }}
                  disabled={stageIndex === 0}
                  onClick={() => goToStage(stageIndex - 1)}
                >
                  ← Précédent
                </button>

                {stageIndex < totalStages - 1 ? (
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ flex: 1.4 }}
                    onClick={() => goToStage(stageIndex + 1)}
                  >
                    Étape suivante →
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ flex: 1.4 }}
                    onClick={() => setActiveLessonId(null)}
                  >
                    ✓ Terminer le module
                  </button>
                )}
              </div>
            </>
          ) : currentExplore ? (
            <>
              {/* Grille de sélection rapide des 6 fiches */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: 7,
                  marginBottom: 12,
                }}
              >
                {activeLesson.items.map((it, idx) => {
                  const selected = idx === exploreIndex;
                  return (
                    <button
                      key={it.name}
                      type="button"
                      onClick={() => goToExploreItem(idx)}
                      style={{
                        textAlign: 'left',
                        background: selected
                          ? it.safe
                            ? 'rgba(46, 125, 50, 0.25)'
                            : 'rgba(198, 40, 40, 0.24)'
                          : '#1E1E1E',
                        border: `1.5px solid ${
                          selected
                            ? it.safe
                              ? '#66BB6A'
                              : '#EF5350'
                            : '#2E2E2E'
                        }`,
                        borderRadius: 10,
                        padding: '9px 10px',
                        color: '#FFFFFF',
                        cursor: 'pointer',
                      }}
                    >
                      <div
                        style={{
                          fontSize: 12.5,
                          fontWeight: 700,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {it.safe ? '✅ ' : '⚠️ '}
                        {it.name}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Fiche détaillée */}
              <div
                className="card-dark"
                style={{
                  borderColor: currentExplore.safe ? '#4CAF50' : '#EF5350',
                }}
              >
                <div
                  style={{
                    display: 'inline-block',
                    padding: '4px 10px',
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 800,
                    marginBottom: 8,
                    background: currentExplore.safe
                      ? 'rgba(46, 125, 50, 0.25)'
                      : 'rgba(211, 47, 47, 0.25)',
                    color: currentExplore.safe ? '#A5D6A7' : '#FFCDD2',
                    border: `1px solid ${
                      currentExplore.safe ? '#66BB6A' : '#EF5350'
                    }`,
                  }}
                >
                  {currentExplore.status}
                </div>

                <h2
                  style={{
                    fontSize: 18,
                    fontWeight: 800,
                    marginBottom: 10,
                  }}
                >
                  {currentExplore.name}
                </h2>

                <div style={{ marginBottom: 10 }}>
                  <div
                    style={{
                      color: '#A5D6A7',
                      fontSize: 11.5,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      marginBottom: 3,
                    }}
                  >
                    Identification sur le terrain
                  </div>
                  <p style={{ color: '#E0E0E0', fontSize: 13.5, lineHeight: 1.45 }}>
                    {currentExplore.features}
                  </p>
                </div>

                <div style={{ marginBottom: 10 }}>
                  <div
                    style={{
                      color: '#81D4FA',
                      fontSize: 11.5,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      marginBottom: 3,
                    }}
                  >
                    Usage / Conduite à tenir
                  </div>
                  <p style={{ color: '#E0E0E0', fontSize: 13.5, lineHeight: 1.45 }}>
                    {currentExplore.usage}
                  </p>
                </div>

                <div
                  style={{
                    background: currentExplore.safe
                      ? 'rgba(255, 167, 38, 0.12)'
                      : 'rgba(211, 47, 47, 0.16)',
                    border: `1px solid ${
                      currentExplore.safe ? '#FFA726' : '#EF5350'
                    }`,
                    borderRadius: 10,
                    padding: 10,
                  }}
                >
                  <div
                    style={{
                      color: currentExplore.safe ? '#FFCA28' : '#FF8A80',
                      fontSize: 12,
                      fontWeight: 800,
                      marginBottom: 3,
                    }}
                  >
                    ⚠️ Point de vigilance
                  </div>
                  <div
                    style={{
                      color: '#F5F5F5',
                      fontSize: 13,
                      lineHeight: 1.4,
                    }}
                  >
                    {currentExplore.warning}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ flex: 1, padding: 11, opacity: exploreIndex === 0 ? 0.45 : 1 }}
                  disabled={exploreIndex === 0}
                  onClick={() => goToExploreItem(exploreIndex - 1)}
                >
                  ← Fiche préc.
                </button>
                {exploreIndex < totalStages - 1 ? (
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ flex: 1.4 }}
                    onClick={() => goToExploreItem(exploreIndex + 1)}
                  >
                    Fiche suivante →
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ flex: 1.4 }}
                    onClick={() => setActiveLessonId(null)}
                  >
                    ✓ Terminer l'exploration
                  </button>
                )}
              </div>
            </>
          ) : null}
        </div>
      </div>
    );
  }

  // ==================== LISTE DES 19 MODULES ====================
  return (
    <div className="screen-column">
      <div className="screen-header">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <div>
            <div className="screen-title">Guide de survie boréale</div>
            <div className="screen-subtitle" style={{ marginBottom: 8 }}>
              {LECONS_SURVIE.length} modules hors-ligne • {completedCount}/
              {LECONS_SURVIE.length} complétés
            </div>
          </div>

          {onOpenCompass && (
            <button
              type="button"
              className="edit-btn"
              style={{ padding: '7px 11px' }}
              onClick={onOpenCompass}
            >
              🧭 Boussole
            </button>
          )}
        </div>

        <div className="search-row">
          <input
            className="search-input"
            placeholder="Feu, eau, abri, hypothermie, traces, plantes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery.length > 0 && (
            <button
              type="button"
              className="clear-btn"
              onClick={() => setSearchQuery('')}
            >
              ✕
            </button>
          )}
        </div>

        <div className="h-scroll-row">
          {CATEGORIES_SURVIE.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`pill-chip ${
                selectedCategory === cat.id ? 'active' : ''
              }`}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.icon} {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="screen-scroll">
        {filteredLessons.length === 0 ? (
          <div style={{ padding: '40px 0', textAlign: 'center', color: '#9E9E9E' }}>
            Aucun module trouvé pour « {searchQuery} ».
          </div>
        ) : (
          filteredLessons.map((lesson) => {
            const total =
              lesson.mode === 'steps'
                ? lesson.stages.length
                : lesson.items.length;
            const done = Math.min(total, progress[lesson.id] || 0);
            const isComplete = done >= total;

            return (
              <button
                key={lesson.id}
                type="button"
                className="zone-row-card"
                style={{
                  alignItems: 'center',
                  gap: 12,
                  borderColor: isComplete ? '#2E7D32' : '#2E2E2E',
                }}
                onClick={() => openLesson(lesson)}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: `${lesson.accent}24`,
                    border: `1px solid ${lesson.accent}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 22,
                    flexShrink: 0,
                  }}
                >
                  {lesson.icon}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <span
                      style={{
                        color: '#FFFFFF',
                        fontSize: 15,
                        fontWeight: 700,
                      }}
                    >
                      {lesson.title}
                    </span>
                  </div>

                  <div
                    style={{
                      color: '#9E9E9E',
                      fontSize: 12,
                      marginTop: 2,
                    }}
                  >
                    {lesson.subtitle}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      marginTop: 6,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 10.5,
                        fontWeight: 700,
                        padding: '2px 7px',
                        borderRadius: 6,
                        background:
                          lesson.mode === 'steps'
                            ? 'rgba(46, 125, 50, 0.22)'
                            : 'rgba(255, 167, 38, 0.2)',
                        color:
                          lesson.mode === 'steps' ? '#A5D6A7' : '#FFCA28',
                      }}
                    >
                      {lesson.mode === 'steps' ? 'Étape par étape' : 'Exploration'}
                    </span>

                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: isComplete ? '#81C784' : '#8E8E8E',
                      }}
                    >
                      {isComplete ? '✓ Complété' : `${done}/${total}`}
                    </span>
                  </div>
                </div>

                <span
                  style={{
                    color: '#81C784',
                    fontSize: 22,
                    fontWeight: 700,
                  }}
                >
                  ›
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}