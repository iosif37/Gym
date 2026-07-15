// Default exercise library. Users can add their own on top of this.
// `muscle` is the primary muscle each exercise trains (shown in the UI, not used for logic).
export const DEFAULT_EXERCISES = [
  // --- Push: chest ---
  { name: "Bench Press", category: "Push", muscle: "Chest" },
  { name: "Incline Bench Press", category: "Push", muscle: "Chest (Upper)" },
  { name: "Decline Bench Press", category: "Push", muscle: "Chest (Lower)" },
  { name: "Dumbbell Bench Press", category: "Push", muscle: "Chest" },
  { name: "Incline Dumbbell Press", category: "Push", muscle: "Chest (Upper)" },
  { name: "Dumbbell Chest Fly", category: "Push", muscle: "Chest" },
  { name: "Cable Chest Fly", category: "Push", muscle: "Chest" },
  { name: "Pec Deck", category: "Push", muscle: "Chest" },
  { name: "Push-Up", category: "Push", muscle: "Chest" },
  { name: "Weighted Push-Up", category: "Push", muscle: "Chest" },

  // --- Push: shoulders ---
  { name: "Overhead Press", category: "Push", muscle: "Shoulders" },
  { name: "Seated Dumbbell Shoulder Press", category: "Push", muscle: "Shoulders" },
  { name: "Arnold Press", category: "Push", muscle: "Shoulders" },
  { name: "Lateral Raise", category: "Push", muscle: "Shoulders (Side Delts)" },
  { name: "Cable Lateral Raise", category: "Push", muscle: "Shoulders (Side Delts)" },
  { name: "Front Raise", category: "Push", muscle: "Shoulders (Front Delts)" },
  { name: "Rear Delt Fly", category: "Push", muscle: "Shoulders (Rear Delts)" },

  // --- Push: triceps ---
  { name: "Dips", category: "Push", muscle: "Triceps / Chest" },
  { name: "Weighted Dips", category: "Push", muscle: "Triceps / Chest" },
  { name: "Triceps Pushdown", category: "Push", muscle: "Triceps" },
  { name: "Overhead Triceps Extension", category: "Push", muscle: "Triceps" },
  { name: "Skull Crushers", category: "Push", muscle: "Triceps" },
  { name: "Close-Grip Bench Press", category: "Push", muscle: "Triceps" },
  { name: "Triceps Kickback", category: "Push", muscle: "Triceps" },
  { name: "Diamond Push-Up", category: "Push", muscle: "Triceps" },

  // --- Pull: back ---
  { name: "Deadlift", category: "Pull", muscle: "Back / Posterior Chain" },
  { name: "Barbell Row", category: "Pull", muscle: "Back (Lats/Mid-Back)" },
  { name: "Pendlay Row", category: "Pull", muscle: "Back (Lats/Mid-Back)" },
  { name: "Single-Arm Dumbbell Row", category: "Pull", muscle: "Back (Lats)" },
  { name: "T-Bar Row", category: "Pull", muscle: "Back (Mid-Back)" },
  { name: "Seated Cable Row", category: "Pull", muscle: "Back (Mid-Back)" },
  { name: "Chest-Supported Row", category: "Pull", muscle: "Back (Mid-Back)" },
  { name: "Pull-Up", category: "Pull", muscle: "Back (Lats)" },
  { name: "Weighted Pull-Up", category: "Pull", muscle: "Back (Lats)" },
  { name: "Assisted / Supported Pull-Up", category: "Pull", muscle: "Back (Lats)" },
  { name: "Chin-Up", category: "Pull", muscle: "Back (Lats) / Biceps" },
  { name: "Weighted Chin-Up", category: "Pull", muscle: "Back (Lats) / Biceps" },
  { name: "Lat Pulldown", category: "Pull", muscle: "Back (Lats)" },
  { name: "Close-Grip Lat Pulldown", category: "Pull", muscle: "Back (Lats)" },
  { name: "Straight-Arm Pulldown", category: "Pull", muscle: "Back (Lats)" },
  { name: "Face Pull", category: "Pull", muscle: "Rear Delts / Upper Back" },
  { name: "Shrugs", category: "Pull", muscle: "Traps" },

  // --- Pull: biceps ---
  { name: "Barbell Bicep Curl", category: "Pull", muscle: "Biceps" },
  { name: "Dumbbell Bicep Curl", category: "Pull", muscle: "Biceps" },
  { name: "Hammer Curl", category: "Pull", muscle: "Biceps / Forearms" },
  { name: "Preacher Curl", category: "Pull", muscle: "Biceps" },
  { name: "Concentration Curl", category: "Pull", muscle: "Biceps" },
  { name: "Cable Curl", category: "Pull", muscle: "Biceps" },
  { name: "Incline Dumbbell Curl", category: "Pull", muscle: "Biceps" },

  // --- Legs ---
  { name: "Squat", category: "Legs", muscle: "Quads / Glutes" },
  { name: "Front Squat", category: "Legs", muscle: "Quads" },
  { name: "Goblet Squat", category: "Legs", muscle: "Quads" },
  { name: "Bulgarian Split Squat", category: "Legs", muscle: "Quads / Glutes" },
  { name: "Hack Squat", category: "Legs", muscle: "Quads" },
  { name: "Leg Press", category: "Legs", muscle: "Quads / Glutes" },
  { name: "Romanian Deadlift", category: "Legs", muscle: "Hamstrings / Glutes" },
  { name: "Stiff-Leg Deadlift", category: "Legs", muscle: "Hamstrings" },
  { name: "Lunge", category: "Legs", muscle: "Quads / Glutes" },
  { name: "Walking Lunge", category: "Legs", muscle: "Quads / Glutes" },
  { name: "Leg Extension", category: "Legs", muscle: "Quads" },
  { name: "Leg Curl", category: "Legs", muscle: "Hamstrings" },
  { name: "Hip Thrust", category: "Legs", muscle: "Glutes" },
  { name: "Glute Bridge", category: "Legs", muscle: "Glutes" },
  { name: "Standing Calf Raise", category: "Legs", muscle: "Calves" },
  { name: "Seated Calf Raise", category: "Legs", muscle: "Calves" },

  // --- Core ---
  { name: "Plank", category: "Core", muscle: "Core" },
  { name: "Side Plank", category: "Core", muscle: "Obliques" },
  { name: "Hanging Leg Raise", category: "Core", muscle: "Core (Lower Abs)" },
  { name: "Cable Crunch", category: "Core", muscle: "Abs" },
  { name: "Ab Wheel Rollout", category: "Core", muscle: "Core" },
  { name: "Russian Twist", category: "Core", muscle: "Obliques" },
  { name: "Sit-Up", category: "Core", muscle: "Abs" },
  { name: "Bicycle Crunch", category: "Core", muscle: "Abs / Obliques" },

  // --- Cardio ---
  { name: "Treadmill Run", category: "Cardio", muscle: "Cardio" },
  { name: "Rowing Machine", category: "Cardio", muscle: "Cardio / Full Body" },
  { name: "Cycling", category: "Cardio", muscle: "Cardio" },
  { name: "Stair Climber", category: "Cardio", muscle: "Cardio" },
  { name: "Jump Rope", category: "Cardio", muscle: "Cardio" },
];

export const CATEGORIES = ["Push", "Pull", "Legs", "Core", "Cardio", "Other"];

// Suggestions offered (via <datalist>) when adding a custom exercise — free text either way.
export const MUSCLE_SUGGESTIONS = [
  "Chest",
  "Shoulders",
  "Triceps",
  "Back",
  "Lats",
  "Traps",
  "Biceps",
  "Forearms",
  "Quads",
  "Hamstrings",
  "Glutes",
  "Calves",
  "Abs",
  "Obliques",
  "Core",
  "Full Body",
  "Cardio",
];
