import * as db from "./db.js";
import { CATEGORIES, MUSCLE_SUGGESTIONS } from "./exercises-data.js";
import { drawLineChart } from "./charts.js";

// ---------- Units ----------

const KG_PER_LB = 0.45359237;

function kgToUnit(kg, unit) {
  if (kg == null || Number.isNaN(kg)) return null;
  return unit === "lb" ? kg / KG_PER_LB : kg;
}

function unitToKg(value, unit) {
  if (value == null || Number.isNaN(value)) return null;
  return unit === "lb" ? value * KG_PER_LB : value;
}

function fmtWeight(kg, unit) {
  const v = kgToUnit(kg, unit);
  if (v == null) return "-";
  return `${Math.round(v * 10) / 10}${unit}`;
}

// ---------- Calculations ----------

function epley1RM(weightKg, reps) {
  if (!weightKg || !reps) return 0;
  return weightKg * (1 + reps / 30);
}

function sessionVolume(session) {
  return session.entries.reduce(
    (total, entry) =>
      total + entry.sets.reduce((s, set) => s + (set.weight || 0) * (set.reps || 0), 0),
    0
  );
}

function startOfWeek(date) {
  const d = new Date(date);
  const day = (d.getDay() + 6) % 7; // Monday = 0
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - day);
  return d;
}

function volumeForWeek(sessions, weekStart) {
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);
  return sessions
    .filter((s) => {
      const d = new Date(s.date);
      return d >= weekStart && d < weekEnd;
    })
    .reduce((sum, s) => sum + sessionVolume(s), 0);
}

function workoutsThisWeek(sessions) {
  const weekStart = startOfWeek(new Date());
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);
  return sessions.filter((s) => {
    const d = new Date(s.date);
    return d >= weekStart && d < weekEnd;
  }).length;
}

function currentStreakWeeks(sessions) {
  if (sessions.length === 0) return 0;
  let streak = 0;
  let cursor = startOfWeek(new Date());
  for (;;) {
    const vol = sessions.filter((s) => {
      const d = new Date(s.date);
      return d >= cursor && d < new Date(cursor.getTime() + 7 * 86400000);
    });
    if (vol.length === 0) {
      // allow current week to still be empty without breaking the streak
      if (streak === 0 && cursor.getTime() === startOfWeek(new Date()).getTime()) {
        cursor = new Date(cursor.getTime() - 7 * 86400000);
        continue;
      }
      break;
    }
    streak++;
    cursor = new Date(cursor.getTime() - 7 * 86400000);
  }
  return streak;
}

// Map of exerciseId -> { weight, reps, date, est1RM }
function computeAllPRs(sessions, exercises) {
  const prs = new Map();
  const byId = new Map(exercises.map((e) => [e.id, e]));
  for (const session of sessions) {
    for (const entry of session.entries) {
      if (!byId.has(entry.exerciseId)) continue;
      for (const set of entry.sets) {
        if (!set.weight) continue;
        const current = prs.get(entry.exerciseId);
        if (!current || set.weight > current.weight) {
          prs.set(entry.exerciseId, {
            weight: set.weight,
            reps: set.reps,
            date: session.date,
            est1RM: epley1RM(set.weight, set.reps),
          });
        }
      }
    }
  }
  return prs;
}

// ---------- DOM helpers ----------

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") node.className = v;
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) node.setAttribute(k, v);
  }
  for (const child of [].concat(children)) {
    if (child == null) continue;
    node.append(child.nodeType ? child : document.createTextNode(child));
  }
  return node;
}

function toast(message) {
  const host = $("#toast");
  const item = el("div", { class: "toast-item" }, message);
  host.append(item);
  requestAnimationFrame(() => item.classList.add("show"));
  setTimeout(() => {
    item.classList.remove("show");
    setTimeout(() => item.remove(), 250);
  }, 2600);
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatDateShort(iso) {
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

// ---------- App state ----------

let draftSession = db.getDraft();
let logTab = "new";
let progressExerciseId = null;
let progressMetric = "max";
let importMode = "replace";

// ---------- Navigation ----------

function showView(name) {
  $$(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${name}`));
  $$("#bottom-nav button").forEach((b) => b.classList.toggle("active", b.dataset.view === name));
  render(name);
}

function render(name) {
  if (name === "home") renderHome();
  else if (name === "log") renderLog();
  else if (name === "progress") renderProgress();
  else if (name === "body") renderBody();
  else if (name === "settings") renderSettings();
}

// ---------- Home ----------

function renderHome() {
  const sessions = db.getSessions();
  const exercises = db.getExercises();
  const units = db.getSettings().units;

  $("#home-stat-week").textContent = workoutsThisWeek(sessions);
  $("#home-stat-streak").textContent = currentStreakWeeks(sessions);

  const thisWeek = volumeForWeek(sessions, startOfWeek(new Date()));
  const lastWeekStart = new Date(startOfWeek(new Date()).getTime() - 7 * 86400000);
  const lastWeek = volumeForWeek(sessions, lastWeekStart);
  let volText = "-";
  if (lastWeek > 0) {
    const pct = Math.round(((thisWeek - lastWeek) / lastWeek) * 100);
    volText = `${pct >= 0 ? "+" : ""}${pct}%`;
  } else if (thisWeek > 0) {
    volText = "new";
  }
  $("#home-stat-volume-change").textContent = volText;

  const prs = computeAllPRs(sessions, exercises);
  const byId = new Map(exercises.map((e) => [e.id, e]));
  const recent = [...prs.entries()]
    .filter(([, pr]) => Date.now() - new Date(pr.date).getTime() < 14 * 86400000)
    .sort((a, b) => new Date(b[1].date) - new Date(a[1].date))
    .slice(0, 5);

  const list = $("#home-recent-prs");
  list.innerHTML = "";
  if (recent.length === 0) {
    list.append(el("p", { class: "muted" }, "No PRs in the last 2 weeks yet. Get lifting!"));
  } else {
    for (const [exerciseId, pr] of recent) {
      const name = byId.get(exerciseId)?.name ?? "Unknown exercise";
      list.append(
        el("div", { class: "pr-row" }, [
          el("span", { class: "pr-name" }, name),
          el("span", { class: "pr-value" }, `${fmtWeight(pr.weight, units)} x ${pr.reps}`),
          el("span", { class: "pr-date" }, formatDateShort(pr.date)),
        ])
      );
    }
  }
}

// ---------- Log: new workout + history ----------

function renderLog() {
  $$("#log-tabs button").forEach((b) => b.classList.toggle("active", b.dataset.logTab === logTab));
  $("#log-new").classList.toggle("active", logTab === "new");
  $("#log-history").classList.toggle("active", logTab === "history");
  if (logTab === "new") renderLogNew();
  else renderLogHistory();
}

function ensureDraft() {
  if (!draftSession) {
    draftSession = db.newSession();
    db.saveDraft(draftSession);
  }
  return draftSession;
}

function renderLogNew() {
  const units = db.getSettings().units;
  const exercises = db.getExercises();
  const byId = new Map(exercises.map((e) => [e.id, e]));
  const container = $("#draft-exercises");
  container.innerHTML = "";

  if (!draftSession) {
    $("#draft-empty").style.display = "";
    $("#draft-date").closest(".field").style.display = "none";
    $("#btn-finish-workout").disabled = true;
    $("#btn-cancel-workout").disabled = true;
    return;
  }

  $("#draft-empty").style.display = "none";
  $("#draft-date").closest(".field").style.display = "";
  $("#btn-finish-workout").disabled = false;
  $("#btn-cancel-workout").disabled = false;

  const dateInput = $("#draft-date");
  dateInput.value = new Date(draftSession.date).toISOString().slice(0, 16);

  for (const entry of draftSession.entries) {
    const exercise = byId.get(entry.exerciseId);
    const card = el("div", { class: "exercise-card" });
    card.append(
      el("div", { class: "exercise-card-header" }, [
        el("div", {}, [
          el("strong", {}, exercise?.name ?? "Unknown"),
          exercise?.muscle ? el("div", { class: "muscle-tag" }, exercise.muscle) : null,
        ]),
        el("button", {
          class: "icon-btn",
          "aria-label": "Remove exercise",
          onclick: () => {
            draftSession.entries = draftSession.entries.filter((e) => e !== entry);
            db.saveDraft(draftSession);
            renderLogNew();
          },
        }, "✕"),
      ])
    );

    const table = el("div", { class: "sets-table" });
    table.append(
      el("div", { class: "sets-row sets-head" }, [
        el("span", {}, "Set"),
        el("span", {}, `Weight (${units})`),
        el("span", {}, "Reps"),
        el("span", {}, ""),
      ])
    );
    entry.sets.forEach((set, i) => {
      const weightInput = el("input", {
        type: "number",
        inputmode: "decimal",
        min: "0",
        step: "0.5",
        value: set.weight != null ? kgToUnit(set.weight, units) : "",
        onchange: (e) => {
          set.weight = e.target.value === "" ? null : unitToKg(Number(e.target.value), units);
          db.saveDraft(draftSession);
        },
      });
      const repsInput = el("input", {
        type: "number",
        inputmode: "numeric",
        min: "0",
        step: "1",
        value: set.reps ?? "",
        onchange: (e) => {
          set.reps = e.target.value === "" ? null : Number(e.target.value);
          db.saveDraft(draftSession);
        },
      });
      table.append(
        el("div", { class: "sets-row" }, [
          el("span", {}, String(i + 1)),
          weightInput,
          repsInput,
          el("button", {
            class: "icon-btn",
            "aria-label": "Remove set",
            onclick: () => {
              entry.sets.splice(i, 1);
              db.saveDraft(draftSession);
              renderLogNew();
            },
          }, "✕"),
        ])
      );
    });
    card.append(table);
    card.append(
      el("button", {
        class: "btn-secondary btn-small",
        onclick: () => {
          const last = entry.sets[entry.sets.length - 1];
          entry.sets.push({ weight: last?.weight ?? null, reps: last?.reps ?? null });
          db.saveDraft(draftSession);
          renderLogNew();
        },
      }, "+ Add Set")
    );
    container.append(card);
  }
}

function renderLogHistory() {
  const sessions = [...db.getSessions()].sort((a, b) => new Date(b.date) - new Date(a.date));
  const exercises = db.getExercises();
  const byId = new Map(exercises.map((e) => [e.id, e]));
  const units = db.getSettings().units;
  const list = $("#log-history-list");
  list.innerHTML = "";

  if (sessions.length === 0) {
    list.append(el("p", { class: "muted" }, "No workouts logged yet."));
    return;
  }

  for (const session of sessions) {
    const names = session.entries.map((e) => byId.get(e.exerciseId)?.name ?? "?").join(", ");
    const item = el("div", { class: "history-item" }, [
      el("div", { class: "history-item-main" }, [
        el("strong", {}, formatDate(session.date)),
        el("span", { class: "muted" }, names || "No exercises"),
        el("span", { class: "muted" }, `Volume: ${fmtWeight(sessionVolume(session), units)}`),
      ]),
      el("div", { class: "history-item-actions" }, [
        el("button", {
          class: "btn-secondary btn-small",
          onclick: () => {
            draftSession = JSON.parse(JSON.stringify(session));
            db.saveDraft(draftSession);
            logTab = "new";
            renderLog();
          },
        }, "Edit"),
        el("button", {
          class: "btn-danger btn-small",
          onclick: () => {
            if (confirm("Delete this workout? This can't be undone.")) {
              db.deleteSession(session.id);
              renderLogHistory();
            }
          },
        }, "Delete"),
      ]),
    ]);
    list.append(item);
  }
}

function openExercisePicker() {
  const dialog = $("#exercise-picker");
  renderExercisePickerList("");
  $("#exercise-search").value = "";
  dialog.showModal();
  $("#exercise-search").focus();
}

function renderExercisePickerList(query) {
  const exercises = db.getExercises();
  const q = query.trim().toLowerCase();
  const filtered = q ? exercises.filter((e) => e.name.toLowerCase().includes(q)) : exercises;
  const grouped = new Map();
  for (const ex of filtered) {
    if (!grouped.has(ex.category)) grouped.set(ex.category, []);
    grouped.get(ex.category).push(ex);
  }

  const list = $("#exercise-list");
  list.innerHTML = "";
  if (filtered.length === 0) {
    list.append(el("p", { class: "muted" }, "No matches. Add it as a custom exercise below."));
  }
  for (const [category, items] of grouped) {
    list.append(el("h4", { class: "exercise-group-label" }, category));
    for (const ex of items) {
      list.append(
        el("button", {
          class: "exercise-option",
          onclick: () => {
            ensureDraft();
            draftSession.entries.push({ exerciseId: ex.id, sets: [{ weight: null, reps: null }] });
            db.saveDraft(draftSession);
            $("#exercise-picker").close();
            renderLogNew();
          },
        }, [
          el("span", { class: "exercise-option-name" }, ex.name),
          ex.muscle ? el("span", { class: "exercise-option-muscle" }, ex.muscle) : null,
        ])
      );
    }
  }
}

// ---------- Progress ----------

function renderProgress() {
  const exercises = db.getExercises();
  const sessions = db.getSessions();
  const units = db.getSettings().units;

  const exercisesWithData = new Set();
  for (const s of sessions) for (const e of s.entries) exercisesWithData.add(e.exerciseId);
  const options = exercises
    .filter((e) => exercisesWithData.has(e.id))
    .sort((a, b) => a.name.localeCompare(b.name));

  const select = $("#progress-exercise-select");
  const prevValue = progressExerciseId;
  select.innerHTML = "";
  if (options.length === 0) {
    select.append(el("option", { value: "" }, "No logged exercises yet"));
  } else {
    for (const ex of options) {
      const label = ex.muscle ? `${ex.name} (${ex.muscle})` : ex.name;
      select.append(el("option", { value: ex.id }, label));
    }
  }
  progressExerciseId = options.some((e) => e.id === prevValue) ? prevValue : options[0]?.id ?? null;
  select.value = progressExerciseId ?? "";

  $$("#progress-metric-tabs button").forEach((b) =>
    b.classList.toggle("active", b.dataset.metric === progressMetric)
  );

  drawProgressChart();
  renderPRList();
}

function drawProgressChart() {
  const canvas = $("#progress-chart");
  if (!progressExerciseId) {
    drawLineChart(canvas, [], { emptyText: "Log this exercise to see progress" });
    return;
  }
  const units = db.getSettings().units;
  const sessions = [...db.getSessions()].sort((a, b) => new Date(a.date) - new Date(b.date));
  const points = [];
  for (const session of sessions) {
    for (const entry of session.entries) {
      if (entry.exerciseId !== progressExerciseId) continue;
      const validSets = entry.sets.filter((s) => s.weight != null && s.reps != null);
      if (validSets.length === 0) continue;
      let y;
      if (progressMetric === "max") {
        y = kgToUnit(Math.max(...validSets.map((s) => s.weight)), units);
      } else if (progressMetric === "1rm") {
        y = kgToUnit(Math.max(...validSets.map((s) => epley1RM(s.weight, s.reps))), units);
      } else {
        y = kgToUnit(validSets.reduce((sum, s) => sum + s.weight * s.reps, 0), units);
      }
      points.push({ x: new Date(session.date).getTime(), y });
    }
  }
  const color = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#4ade80";
  drawLineChart(canvas, [{ label: "value", color, points }], {
    formatX: (t) => formatDateShort(new Date(t).toISOString()),
    formatY: (v) => String(Math.round(v)),
  });
}

function renderPRList() {
  const exercises = db.getExercises();
  const sessions = db.getSessions();
  const units = db.getSettings().units;
  const prs = computeAllPRs(sessions, exercises);
  const byId = new Map(exercises.map((e) => [e.id, e]));

  const list = $("#pr-list");
  list.innerHTML = "";
  const sorted = [...prs.entries()].sort((a, b) =>
    (byId.get(a[0])?.name ?? "").localeCompare(byId.get(b[0])?.name ?? "")
  );
  if (sorted.length === 0) {
    list.append(el("p", { class: "muted" }, "No personal records yet."));
    return;
  }
  for (const [exerciseId, pr] of sorted) {
    list.append(
      el("div", { class: "pr-row" }, [
        el("span", { class: "pr-name" }, byId.get(exerciseId)?.name ?? "?"),
        el("span", { class: "pr-value" }, `${fmtWeight(pr.weight, units)} x ${pr.reps}`),
        el("span", { class: "pr-date muted" }, `e1RM ${fmtWeight(pr.est1RM, units)}`),
      ])
    );
  }
}

// ---------- Body ----------

function renderBody() {
  const units = db.getSettings().units;
  const log = [...db.getBodyweightLog()].sort((a, b) => new Date(a.date) - new Date(b.date));

  $("#bw-date").value = new Date().toISOString().slice(0, 10);

  const color = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#4ade80";
  const points = log.filter((e) => e.weight != null).map((e) => ({
    x: new Date(e.date).getTime(),
    y: kgToUnit(e.weight, units),
  }));
  drawLineChart($("#bodyweight-chart"), [{ label: "weight", color, points }], {
    formatX: (t) => formatDateShort(new Date(t).toISOString()),
    formatY: (v) => String(Math.round(v)),
    emptyText: "Log your bodyweight to see a trend",
  });

  const history = $("#bodyweight-history");
  history.innerHTML = "";
  if (log.length === 0) {
    history.append(el("p", { class: "muted" }, "No entries yet."));
    return;
  }
  for (const entry of [...log].reverse()) {
    history.append(
      el("div", { class: "history-item" }, [
        el("div", { class: "history-item-main" }, [
          el("strong", {}, formatDate(entry.date)),
          el("span", { class: "muted" }, entry.weight != null ? fmtWeight(entry.weight, units) : "-"),
        ]),
        el("div", { class: "history-item-actions" }, [
          el("button", {
            class: "btn-danger btn-small",
            onclick: () => {
              if (confirm("Delete this entry?")) {
                db.deleteBodyweightEntry(entry.id);
                renderBody();
              }
            },
          }, "Delete"),
        ]),
      ])
    );
  }
}

function submitBodyweightForm(formEvent) {
  formEvent.preventDefault();
  const units = db.getSettings().units;
  const date = $("#bw-date").value;
  const weightVal = $("#bw-weight").value;
  if (!date || weightVal === "") {
    toast("Enter a date and weight.");
    return;
  }
  const entry = db.newBodyweightEntry();
  entry.date = new Date(date).toISOString();
  entry.weight = unitToKg(Number(weightVal), units);
  entry.measurements = {};
  for (const key of ["waist", "chest", "arms", "thighs", "hips"]) {
    const v = $(`#bw-${key}`).value;
    if (v !== "") entry.measurements[key] = Number(v);
  }
  db.saveBodyweightEntry(entry);
  $("#bodyweight-form").reset();
  toast("Bodyweight logged.");
  renderBody();
}

// ---------- Settings ----------

function renderSettings() {
  const settings = db.getSettings();
  $$("#unit-toggle button").forEach((b) => b.classList.toggle("active", b.dataset.unit === settings.units));
  $$("#theme-toggle button").forEach((b) => b.classList.toggle("active", b.dataset.themeChoice === settings.theme));
}

function applyTheme() {
  const { theme } = db.getSettings();
  const root = document.documentElement;
  if (theme === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", theme);
}

// ---------- Wiring ----------

function wireNav() {
  $$("#bottom-nav button").forEach((btn) => {
    btn.addEventListener("click", () => showView(btn.dataset.view));
  });
}

function wireHome() {
  $("#btn-start-workout").addEventListener("click", () => {
    ensureDraft();
    logTab = "new";
    showView("log");
  });
  $("#btn-log-bodyweight").addEventListener("click", () => showView("body"));
}

function wireLog() {
  $$("#log-tabs button").forEach((btn) => {
    btn.addEventListener("click", () => {
      logTab = btn.dataset.logTab;
      renderLog();
    });
  });
  $("#btn-add-exercise").addEventListener("click", openExercisePicker);
  $("#exercise-search").addEventListener("input", (e) => renderExercisePickerList(e.target.value));
  $("#btn-close-picker").addEventListener("click", () => $("#exercise-picker").close());

  $("#btn-open-add-exercise").addEventListener("click", () => {
    $("#exercise-picker").close();
    $("#new-exercise-name").value = "";
    $("#add-exercise-dialog").showModal();
  });
  $("#add-exercise-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#new-exercise-name").value.trim();
    const category = $("#new-exercise-category").value;
    const muscle = $("#new-exercise-muscle").value;
    if (!name) return;
    const exercise = db.addExercise(name, category, muscle);
    ensureDraft();
    draftSession.entries.push({ exerciseId: exercise.id, sets: [{ weight: null, reps: null }] });
    db.saveDraft(draftSession);
    $("#add-exercise-dialog").close();
    renderLogNew();
  });
  $("#btn-cancel-add-exercise").addEventListener("click", () => $("#add-exercise-dialog").close());

  $("#draft-date").addEventListener("change", (e) => {
    if (!draftSession) return;
    draftSession.date = new Date(e.target.value).toISOString();
    db.saveDraft(draftSession);
  });

  $("#btn-finish-workout").addEventListener("click", () => {
    if (!draftSession || draftSession.entries.length === 0) {
      toast("Add at least one exercise first.");
      return;
    }
    const prevPRs = computeAllPRs(db.getSessions(), db.getExercises());
    db.saveSession(draftSession);
    const newPRs = computeAllPRs(db.getSessions(), db.getExercises());
    const hitNewPR = draftSession.entries.some((entry) => {
      const before = prevPRs.get(entry.exerciseId);
      const after = newPRs.get(entry.exerciseId);
      return after && (!before || after.weight > before.weight) && after.date === draftSession.date;
    });
    db.clearDraft();
    draftSession = null;
    toast(hitNewPR ? "Workout saved — new PR! 🎉" : "Workout saved.");
    logTab = "history";
    renderLog();
  });

  $("#btn-cancel-workout").addEventListener("click", () => {
    if (confirm("Discard this workout?")) {
      db.clearDraft();
      draftSession = null;
      renderLogNew();
    }
  });
}

function wireProgress() {
  $("#progress-exercise-select").addEventListener("change", (e) => {
    progressExerciseId = e.target.value || null;
    drawProgressChart();
  });
  $$("#progress-metric-tabs button").forEach((btn) => {
    btn.addEventListener("click", () => {
      progressMetric = btn.dataset.metric;
      $$("#progress-metric-tabs button").forEach((b) => b.classList.toggle("active", b === btn));
      drawProgressChart();
    });
  });
  window.addEventListener("resize", () => {
    if ($("#view-progress").classList.contains("active")) drawProgressChart();
  });
}

function wireBody() {
  $("#bodyweight-form").addEventListener("submit", submitBodyweightForm);
  window.addEventListener("resize", () => {
    if ($("#view-body").classList.contains("active")) renderBody();
  });
}

function wireSettings() {
  $$("#unit-toggle button").forEach((btn) => {
    btn.addEventListener("click", () => {
      db.saveSettings({ units: btn.dataset.unit });
      renderSettings();
    });
  });
  $$("#theme-toggle button").forEach((btn) => {
    btn.addEventListener("click", () => {
      db.saveSettings({ theme: btn.dataset.themeChoice });
      applyTheme();
      renderSettings();
    });
  });
  $("#btn-export").addEventListener("click", () => {
    db.exportData();
    toast("Backup downloaded.");
  });
  $("#btn-import-replace").addEventListener("click", () => {
    importMode = "replace";
    $("#import-file").click();
  });
  $("#btn-import-merge").addEventListener("click", () => {
    importMode = "merge";
    $("#import-file").click();
  });
  $("#import-file").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      if (importMode === "replace" && !confirm("Replace ALL current data with this backup?")) return;
      db.importData(text, { mode: importMode });
      toast("Data imported.");
      showView("home");
    } catch (err) {
      alert(`Import failed: ${err.message}`);
    } finally {
      e.target.value = "";
    }
  });
  $("#btn-clear-data").addEventListener("click", () => {
    if (confirm("Delete ALL workouts, bodyweight entries, and custom exercises? This can't be undone.")) {
      db.clearAllData();
      draftSession = null;
      toast("All data cleared.");
      showView("home");
    }
  });
}

function populateCategorySelect() {
  const select = $("#new-exercise-category");
  for (const c of CATEGORIES) select.append(el("option", { value: c }, c));
  const datalist = $("#muscle-suggestions");
  for (const m of MUSCLE_SUGGESTIONS) datalist.append(el("option", { value: m }));
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
}

function init() {
  applyTheme();
  populateCategorySelect();
  wireNav();
  wireHome();
  wireLog();
  wireProgress();
  wireBody();
  wireSettings();
  registerServiceWorker();
  showView("home");
}

document.addEventListener("DOMContentLoaded", init);
