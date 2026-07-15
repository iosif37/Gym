// Thin persistence layer over localStorage. All gym data lives only on this device.
import { DEFAULT_EXERCISES } from "./exercises-data.js";

const KEYS = {
  exercises: "gym.exercises",
  sessions: "gym.sessions",
  bodyweight: "gym.bodyweight",
  settings: "gym.settings",
  draft: "gym.draftSession",
};

function uid() {
  return crypto.randomUUID();
}

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// --- Exercises ---

export function getExercises() {
  let list = read(KEYS.exercises, null);
  if (!list) {
    list = DEFAULT_EXERCISES.map((e) => ({ id: uid(), custom: false, ...e }));
    write(KEYS.exercises, list);
  }
  return list;
}

export function addExercise(name, category, muscle = "") {
  const list = getExercises();
  const exercise = { id: uid(), name: name.trim(), category, muscle: muscle.trim(), custom: true };
  list.push(exercise);
  write(KEYS.exercises, list);
  return exercise;
}

export function deleteExercise(id) {
  write(KEYS.exercises, getExercises().filter((e) => e.id !== id));
}

// --- Workout sessions ---

export function getSessions() {
  return read(KEYS.sessions, []);
}

export function saveSession(session) {
  const list = getSessions();
  const idx = list.findIndex((s) => s.id === session.id);
  if (idx >= 0) list[idx] = session;
  else list.push(session);
  write(KEYS.sessions, list);
  return session;
}

export function deleteSession(id) {
  write(KEYS.sessions, getSessions().filter((s) => s.id !== id));
}

export function newSession() {
  return { id: uid(), date: new Date().toISOString(), entries: [], notes: "" };
}

// --- In-progress workout draft (survives reloads mid-workout) ---

export function getDraft() {
  return read(KEYS.draft, null);
}

export function saveDraft(session) {
  write(KEYS.draft, session);
}

export function clearDraft() {
  localStorage.removeItem(KEYS.draft);
}

// --- Bodyweight / measurements ---

export function getBodyweightLog() {
  return read(KEYS.bodyweight, []);
}

export function saveBodyweightEntry(entry) {
  const list = getBodyweightLog();
  const idx = list.findIndex((e) => e.id === entry.id);
  if (idx >= 0) list[idx] = entry;
  else list.push(entry);
  list.sort((a, b) => new Date(a.date) - new Date(b.date));
  write(KEYS.bodyweight, list);
  return entry;
}

export function deleteBodyweightEntry(id) {
  write(KEYS.bodyweight, getBodyweightLog().filter((e) => e.id !== id));
}

export function newBodyweightEntry() {
  return { id: uid(), date: new Date().toISOString(), weight: null, measurements: {} };
}

// --- Settings ---

const DEFAULT_SETTINGS = { units: "kg", theme: "system" };

export function getSettings() {
  return { ...DEFAULT_SETTINGS, ...read(KEYS.settings, {}) };
}

export function saveSettings(settings) {
  write(KEYS.settings, { ...getSettings(), ...settings });
}

// --- Backup / restore ---

export function exportData() {
  const payload = {
    exportedAt: new Date().toISOString(),
    exercises: getExercises(),
    sessions: getSessions(),
    bodyweight: getBodyweightLog(),
    settings: getSettings(),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const stamp = payload.exportedAt.slice(0, 10);
  a.href = url;
  a.download = `gym-progress-backup-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function importData(json, { mode = "replace" } = {}) {
  const data = typeof json === "string" ? JSON.parse(json) : json;
  const required = ["exercises", "sessions", "bodyweight"];
  if (!required.every((k) => Array.isArray(data[k]))) {
    throw new Error("That file doesn't look like a gym progress backup.");
  }

  if (mode === "replace") {
    write(KEYS.exercises, data.exercises);
    write(KEYS.sessions, data.sessions);
    write(KEYS.bodyweight, data.bodyweight);
    if (data.settings) write(KEYS.settings, data.settings);
    return;
  }

  // merge: keep existing + add any records with ids we don't already have
  const mergeById = (existing, incoming) => {
    const ids = new Set(existing.map((x) => x.id));
    return [...existing, ...incoming.filter((x) => !ids.has(x.id))];
  };
  write(KEYS.exercises, mergeById(getExercises(), data.exercises));
  write(KEYS.sessions, mergeById(getSessions(), data.sessions));
  write(KEYS.bodyweight, mergeById(getBodyweightLog(), data.bodyweight));
}

export function clearAllData() {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
}
