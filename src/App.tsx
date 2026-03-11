import { useState, useEffect } from 'react';

const GYM_ICON = () => (
  <svg
    width="28"
    height="28"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M6.5 6.5h11M6.5 17.5h11M3 10h3v4H3zM18 10h3v4h-3zM6.5 10v4M17.5 10v4" />
  </svg>
);

const TRASH_ICON = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v6M14 11v6" />
    <path d="M9 6V4h6v2" />
  </svg>
);

const PLUS_ICON = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
  >
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const SAVE_ICON = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
    <polyline points="17 21 17 13 7 13 7 21" />
    <polyline points="7 3 7 8 15 8" />
  </svg>
);

const BACK_ICON = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const FIRE_ICON = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C10 5 7 7 7 11c0 2.76 2.24 5 5 5s5-2.24 5-5c0-1.5-.6-2.8-1.5-3.8C14.5 8.5 13 9 12 9c1-2 1.5-5 0-7z" />
  </svg>
);

const formatDate = () => {
  const d = new Date();
  return d.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
};

const rirColor = (rir) => {
  if (rir === 0) return '#ff3b30';
  if (rir === 1) return '#ff9500';
  if (rir === 2) return '#ffcc00';
  return '#34c759';
};

const rirLabel = (rir) => {
  if (rir === 0) return 'Al fallo';
  if (rir === 1) return '1 en reserva';
  if (rir === 2) return '2 en reserva';
  return `${rir} en reserva`;
};

let nextId = Date.now();
const uid = () => ++nextId;

export default function GymTracker() {
  const [screen, setScreen] = useState('home'); // home | workout | history
  const [workouts, setWorkouts] = useState([]);
  const [current, setCurrent] = useState(null);
  const [newExName, setNewExName] = useState('');
  const [showExForm, setShowExForm] = useState(false);
  const [setForm, setSetForm] = useState({});
  const [expandedEx, setExpandedEx] = useState(null);
  const [flash, setFlash] = useState(null);

  const showFlash = (msg) => {
    setFlash(msg);
    setTimeout(() => setFlash(null), 1800);
  };

  const startWorkout = () => {
    const w = {
      id: uid(),
      date: new Date().toISOString(),
      dateLabel: formatDate(),
      exercises: [],
    };
    setCurrent(w);
    setScreen('workout');
  };

  const addExercise = () => {
    if (!newExName.trim()) return;
    const ex = { id: uid(), name: newExName.trim(), sets: [] };
    setCurrent((prev) => ({ ...prev, exercises: [...prev.exercises, ex] }));
    setNewExName('');
    setShowExForm(false);
    setExpandedEx(ex.id);
  };

  const deleteExercise = (exId) => {
    setCurrent((prev) => ({
      ...prev,
      exercises: prev.exercises.filter((e) => e.id !== exId),
    }));
    if (expandedEx === exId) setExpandedEx(null);
  };

  const initSetForm = (exId) => {
    setSetForm((prev) => ({
      ...prev,
      [exId]: { peso: '', reps: '', rir: '2' },
    }));
  };

  const addSet = (exId) => {
    const f = setForm[exId] || {};
    if (!f.peso || !f.reps) return;
    const newSet = {
      id: uid(),
      peso: parseFloat(f.peso),
      reps: parseInt(f.reps),
      rir: parseInt(f.rir ?? 2),
    };
    setCurrent((prev) => ({
      ...prev,
      exercises: prev.exercises.map((e) =>
        e.id === exId ? { ...e, sets: [...e.sets, newSet] } : e
      ),
    }));
    setSetForm((prev) => ({
      ...prev,
      [exId]: { peso: f.peso, reps: f.reps, rir: f.rir },
    }));
    showFlash('Serie registrada ✓');
  };

  const deleteSet = (exId, setId) => {
    setCurrent((prev) => ({
      ...prev,
      exercises: prev.exercises.map((e) =>
        e.id === exId ? { ...e, sets: e.sets.filter((s) => s.id !== setId) } : e
      ),
    }));
  };

  const finishWorkout = () => {
    if (!current || current.exercises.length === 0) {
      showFlash('Agrega al menos un ejercicio');
      return;
    }
    setWorkouts((prev) => [current, ...prev]);
    setCurrent(null);
    setScreen('home');
    showFlash('¡Entrenamiento guardado! 💪');
  };

  const totalSets = (w) => w.exercises.reduce((a, e) => a + e.sets.length, 0);
  const totalVol = (w) =>
    w.exercises.reduce(
      (a, e) => a + e.sets.reduce((b, s) => b + s.peso * s.reps, 0),
      0
    );

  // ---- STYLES ----
  const S = {
    app: {
      fontFamily: "'Barlow Condensed', 'Arial Narrow', sans-serif",
      background: '#0d0d0d',
      minHeight: '100vh',
      color: '#f0ece4',
      maxWidth: 430,
      margin: '0 auto',
      position: 'relative',
      overflowX: 'hidden',
    },
    header: {
      background: '#111',
      borderBottom: '2px solid #e8ff00',
      padding: '14px 18px 12px',
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      position: 'sticky',
      top: 0,
      zIndex: 10,
    },
    headerTitle: {
      fontSize: 22,
      fontWeight: 800,
      letterSpacing: 2,
      textTransform: 'uppercase',
      color: '#e8ff00',
      flex: 1,
    },
    body: { padding: '18px 16px 100px' },
    dateLabel: {
      fontSize: 13,
      color: '#888',
      textTransform: 'capitalize',
      letterSpacing: 1,
      marginBottom: 20,
    },
    bigBtn: {
      width: '100%',
      background: '#e8ff00',
      color: '#0d0d0d',
      border: 'none',
      borderRadius: 4,
      padding: '16px 0',
      fontSize: 18,
      fontWeight: 900,
      letterSpacing: 3,
      textTransform: 'uppercase',
      cursor: 'pointer',
      marginBottom: 12,
    },
    outlineBtn: {
      width: '100%',
      background: 'transparent',
      color: '#e8ff00',
      border: '2px solid #e8ff00',
      borderRadius: 4,
      padding: '14px 0',
      fontSize: 16,
      fontWeight: 700,
      letterSpacing: 2,
      textTransform: 'uppercase',
      cursor: 'pointer',
      marginBottom: 12,
    },
    card: {
      background: '#181818',
      border: '1px solid #2a2a2a',
      borderRadius: 6,
      marginBottom: 12,
      overflow: 'hidden',
    },
    cardHeader: {
      display: 'flex',
      alignItems: 'center',
      padding: '12px 14px',
      cursor: 'pointer',
      borderBottom: '1px solid #2a2a2a',
    },
    exName: {
      fontSize: 17,
      fontWeight: 800,
      letterSpacing: 1,
      textTransform: 'uppercase',
      flex: 1,
    },
    setRow: {
      display: 'flex',
      alignItems: 'center',
      padding: '8px 14px',
      borderBottom: '1px solid #1e1e1e',
      gap: 8,
    },
    setNum: {
      fontSize: 13,
      color: '#555',
      width: 22,
      fontWeight: 700,
    },
    setPill: {
      background: '#222',
      borderRadius: 3,
      padding: '4px 10px',
      fontSize: 14,
      fontWeight: 700,
      letterSpacing: 1,
    },
    rirBadge: (rir) => ({
      borderRadius: 3,
      padding: '4px 8px',
      fontSize: 12,
      fontWeight: 800,
      letterSpacing: 1,
      background: rirColor(rir) + '22',
      color: rirColor(rir),
      border: `1px solid ${rirColor(rir)}55`,
      marginLeft: 'auto',
    }),
    addSetArea: { padding: '12px 14px', background: '#141414' },
    inputRow: { display: 'flex', gap: 8, marginBottom: 10 },
    input: {
      flex: 1,
      background: '#222',
      border: '1px solid #333',
      borderRadius: 4,
      color: '#f0ece4',
      padding: '10px 12px',
      fontSize: 16,
      fontFamily: "'Barlow Condensed', sans-serif",
      fontWeight: 600,
      outline: 'none',
      width: '100%',
    },
    label: {
      fontSize: 11,
      color: '#666',
      letterSpacing: 1,
      textTransform: 'uppercase',
      marginBottom: 4,
    },
    rirSelect: {
      flex: 1,
      background: '#222',
      border: '1px solid #333',
      borderRadius: 4,
      color: '#f0ece4',
      padding: '10px 12px',
      fontSize: 15,
      fontFamily: "'Barlow Condensed', sans-serif",
      fontWeight: 600,
      outline: 'none',
    },
    addSetBtn: {
      background: '#e8ff00',
      color: '#0d0d0d',
      border: 'none',
      borderRadius: 4,
      padding: '10px 18px',
      fontSize: 15,
      fontWeight: 900,
      letterSpacing: 2,
      textTransform: 'uppercase',
      cursor: 'pointer',
      width: '100%',
    },
    flash: {
      position: 'fixed',
      bottom: 80,
      left: '50%',
      transform: 'translateX(-50%)',
      background: '#e8ff00',
      color: '#0d0d0d',
      padding: '10px 24px',
      borderRadius: 30,
      fontWeight: 800,
      fontSize: 14,
      letterSpacing: 1,
      zIndex: 100,
      whiteSpace: 'nowrap',
      boxShadow: '0 4px 24px #e8ff0066',
    },
    histCard: {
      background: '#181818',
      border: '1px solid #2a2a2a',
      borderRadius: 6,
      padding: '14px 16px',
      marginBottom: 12,
    },
    statRow: {
      display: 'flex',
      gap: 10,
      marginTop: 10,
    },
    stat: {
      background: '#111',
      border: '1px solid #2a2a2a',
      borderRadius: 4,
      padding: '8px 12px',
      flex: 1,
      textAlign: 'center',
    },
    statVal: {
      fontSize: 20,
      fontWeight: 900,
      color: '#e8ff00',
      letterSpacing: 1,
    },
    statLbl: {
      fontSize: 10,
      color: '#666',
      textTransform: 'uppercase',
      letterSpacing: 1,
    },
    bottomBar: {
      position: 'fixed',
      bottom: 0,
      left: '50%',
      transform: 'translateX(-50%)',
      width: '100%',
      maxWidth: 430,
      background: '#111',
      borderTop: '2px solid #2a2a2a',
      display: 'flex',
      zIndex: 20,
    },
    tabBtn: (active) => ({
      flex: 1,
      background: 'none',
      border: 'none',
      color: active ? '#e8ff00' : '#555',
      padding: '14px 0 10px',
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: 2,
      textTransform: 'uppercase',
      cursor: 'pointer',
      borderTop: active ? '2px solid #e8ff00' : '2px solid transparent',
      marginTop: -2,
    }),
  };

  // ---- HOME ----
  const HomeScreen = () => (
    <div>
      <div style={S.dateLabel}>{formatDate()}</div>
      <button style={S.bigBtn} onClick={startWorkout}>
        + Nuevo Entrenamiento
      </button>
      {workouts.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <div
            style={{
              fontSize: 11,
              color: '#555',
              letterSpacing: 2,
              textTransform: 'uppercase',
              marginBottom: 12,
            }}
          >
            Último entrenamiento
          </div>
          {[workouts[0]].map((w) => (
            <div key={w.id} style={S.histCard}>
              <div
                style={{
                  fontSize: 13,
                  color: '#888',
                  marginBottom: 6,
                  textTransform: 'capitalize',
                }}
              >
                {w.dateLabel}
              </div>
              <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: 1 }}>
                {w.exercises.map((e) => e.name).join(' · ')}
              </div>
              <div style={S.statRow}>
                <div style={S.stat}>
                  <div style={S.statVal}>{w.exercises.length}</div>
                  <div style={S.statLbl}>Ejercicios</div>
                </div>
                <div style={S.stat}>
                  <div style={S.statVal}>{totalSets(w)}</div>
                  <div style={S.statLbl}>Series</div>
                </div>
                <div style={S.stat}>
                  <div style={S.statVal}>
                    {(totalVol(w) / 1000).toFixed(1)}t
                  </div>
                  <div style={S.statLbl}>Volumen</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {workouts.length === 0 && (
        <div style={{ textAlign: 'center', marginTop: 60, color: '#333' }}>
          <div style={{ fontSize: 48 }}>🏋️</div>
          <div
            style={{
              fontSize: 14,
              letterSpacing: 2,
              textTransform: 'uppercase',
              marginTop: 12,
            }}
          >
            Sin entrenamientos aún
          </div>
        </div>
      )}
    </div>
  );

  // ---- WORKOUT ----
  const WorkoutScreen = () => (
    <div>
      <div style={S.dateLabel}>{current?.dateLabel}</div>
      {current?.exercises.map((ex) => {
        const isOpen = expandedEx === ex.id;
        const f = setForm[ex.id] || {};
        return (
          <div key={ex.id} style={S.card}>
            <div
              style={S.cardHeader}
              onClick={() => {
                setExpandedEx(isOpen ? null : ex.id);
                if (!isOpen && !setForm[ex.id]) initSetForm(ex.id);
              }}
            >
              <span style={S.exName}>{ex.name}</span>
              <span style={{ fontSize: 12, color: '#555', marginRight: 10 }}>
                {ex.sets.length} series
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteExercise(ex.id);
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#444',
                  padding: 4,
                }}
              >
                <TRASH_ICON />
              </button>
              <span style={{ color: '#555', marginLeft: 4 }}>
                {isOpen ? '▲' : '▼'}
              </span>
            </div>

            {ex.sets.map((s, i) => (
              <div key={s.id} style={S.setRow}>
                <span style={S.setNum}>{i + 1}</span>
                <span style={S.setPill}>{s.peso} kg</span>
                <span style={S.setPill}>{s.reps} reps</span>
                <span style={S.rirBadge(s.rir)}>{rirLabel(s.rir)}</span>
                <button
                  onClick={() => deleteSet(ex.id, s.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#444',
                    padding: 4,
                    marginLeft: 4,
                  }}
                >
                  <TRASH_ICON />
                </button>
              </div>
            ))}

            {isOpen && (
              <div style={S.addSetArea}>
                <div style={S.inputRow}>
                  <div style={{ flex: 1 }}>
                    <div style={S.label}>Peso (kg)</div>
                    <input
                      style={S.input}
                      type="number"
                      placeholder="0"
                      inputMode="decimal"
                      value={f.peso || ''}
                      onChange={(e) =>
                        setSetForm((prev) => ({
                          ...prev,
                          [ex.id]: { ...prev[ex.id], peso: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={S.label}>Repeticiones</div>
                    <input
                      style={S.input}
                      type="number"
                      placeholder="0"
                      inputMode="numeric"
                      value={f.reps || ''}
                      onChange={(e) =>
                        setSetForm((prev) => ({
                          ...prev,
                          [ex.id]: { ...prev[ex.id], reps: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>
                <div style={{ marginBottom: 10 }}>
                  <div style={S.label}>Repeticiones en Reserva (RIR)</div>
                  <select
                    style={S.rirSelect}
                    value={f.rir ?? '2'}
                    onChange={(e) =>
                      setSetForm((prev) => ({
                        ...prev,
                        [ex.id]: { ...prev[ex.id], rir: e.target.value },
                      }))
                    }
                  >
                    <option value="0">0 — Al fallo 🔴</option>
                    <option value="1">1 — Casi al fallo 🟠</option>
                    <option value="2">2 — Esfuerzo alto 🟡</option>
                    <option value="3">3 — Moderado 🟢</option>
                    <option value="4">4 — Cómodo</option>
                    <option value="5">5 — Fácil</option>
                  </select>
                </div>
                <button style={S.addSetBtn} onClick={() => addSet(ex.id)}>
                  + Agregar Serie
                </button>
              </div>
            )}
          </div>
        );
      })}

      {showExForm ? (
        <div style={{ ...S.card, padding: '14px' }}>
          <div style={S.label}>Nombre del ejercicio</div>
          <input
            style={{ ...S.input, marginBottom: 10 }}
            placeholder="Ej: Press banca, Sentadilla..."
            value={newExName}
            onChange={(e) => setNewExName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addExercise()}
            autoFocus
          />
          <div style={{ display: 'flex', gap: 8 }}>
            <button style={{ ...S.addSetBtn, flex: 1 }} onClick={addExercise}>
              Agregar
            </button>
            <button
              onClick={() => {
                setShowExForm(false);
                setNewExName('');
              }}
              style={{
                ...S.addSetBtn,
                flex: 1,
                background: '#2a2a2a',
                color: '#888',
              }}
            >
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <button style={S.outlineBtn} onClick={() => setShowExForm(true)}>
          + Agregar Ejercicio
        </button>
      )}

      <button
        style={{
          ...S.bigBtn,
          marginTop: 8,
          background: current?.exercises?.length > 0 ? '#e8ff00' : '#2a2a2a',
          color: current?.exercises?.length > 0 ? '#0d0d0d' : '#555',
        }}
        onClick={finishWorkout}
      >
        <SAVE_ICON /> &nbsp;Guardar Entrenamiento
      </button>
    </div>
  );

  // ---- HISTORY ----
  const HistoryScreen = () => (
    <div>
      {workouts.length === 0 ? (
        <div style={{ textAlign: 'center', marginTop: 60, color: '#333' }}>
          <div style={{ fontSize: 48 }}>📋</div>
          <div
            style={{
              fontSize: 14,
              letterSpacing: 2,
              textTransform: 'uppercase',
              marginTop: 12,
            }}
          >
            Sin historial aún
          </div>
        </div>
      ) : (
        workouts.map((w) => (
          <div key={w.id} style={S.histCard}>
            <div
              style={{
                fontSize: 12,
                color: '#666',
                marginBottom: 6,
                textTransform: 'capitalize',
                letterSpacing: 1,
              }}
            >
              {w.dateLabel}
            </div>
            <div style={{ marginBottom: 10 }}>
              {w.exercises.map((ex) => (
                <div key={ex.id} style={{ marginBottom: 8 }}>
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 800,
                      letterSpacing: 1,
                      textTransform: 'uppercase',
                      color: '#e8ff00',
                      marginBottom: 4,
                    }}
                  >
                    {ex.name}
                  </div>
                  {ex.sets.map((s, i) => (
                    <div
                      key={s.id}
                      style={{
                        ...S.setRow,
                        padding: '5px 0',
                        borderBottom: 'none',
                      }}
                    >
                      <span style={{ ...S.setNum, fontSize: 11 }}>{i + 1}</span>
                      <span style={{ ...S.setPill, fontSize: 13 }}>
                        {s.peso} kg
                      </span>
                      <span style={{ ...S.setPill, fontSize: 13 }}>
                        {s.reps} reps
                      </span>
                      <span style={{ ...S.rirBadge(s.rir), fontSize: 11 }}>
                        {rirLabel(s.rir)}
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <div style={S.statRow}>
              <div style={S.stat}>
                <div style={S.statVal}>{w.exercises.length}</div>
                <div style={S.statLbl}>Ejercicios</div>
              </div>
              <div style={S.stat}>
                <div style={S.statVal}>{totalSets(w)}</div>
                <div style={S.statLbl}>Series</div>
              </div>
              <div style={S.stat}>
                <div style={S.statVal}>{totalVol(w).toLocaleString()}</div>
                <div style={S.statLbl}>Vol. kg</div>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );

  const title =
    screen === 'home'
      ? 'GYM LOG'
      : screen === 'workout'
      ? 'Entrenamiento'
      : 'Historial';

  return (
    <div style={S.app}>
      <link
        href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;800;900&display=swap"
        rel="stylesheet"
      />

      <div style={S.header}>
        {screen === 'workout' && (
          <button
            onClick={() => setScreen('home')}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#e8ff00',
              padding: 0,
              display: 'flex',
            }}
          >
            <BACK_ICON />
          </button>
        )}
        <GYM_ICON />
        <span style={S.headerTitle}>{title}</span>
        {screen === 'workout' && current && (
          <span style={{ fontSize: 12, color: '#555', letterSpacing: 1 }}>
            {current.exercises.reduce((a, e) => a + e.sets.length, 0)} series
          </span>
        )}
      </div>

      <div style={S.body}>
        {screen === 'home' && <HomeScreen />}
        {screen === 'workout' && <WorkoutScreen />}
        {screen === 'history' && <HistoryScreen />}
      </div>

      {flash && <div style={S.flash}>{flash}</div>}

      {screen !== 'workout' && (
        <div style={S.bottomBar}>
          <button
            style={S.tabBtn(screen === 'home')}
            onClick={() => setScreen('home')}
          >
            <div style={{ fontSize: 18, marginBottom: 2 }}>🏠</div>Inicio
          </button>
          <button
            style={S.tabBtn(screen === 'history')}
            onClick={() => setScreen('history')}
          >
            <div style={{ fontSize: 18, marginBottom: 2 }}>📋</div>Historial
          </button>
        </div>
      )}
    </div>
  );
}
