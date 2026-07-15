// Default exercise library. Users can add their own on top of this.
export const DEFAULT_EXERCISES = [
  // Push
  { name: "Bench Press", category: "Push" },
  { name: "Incline Bench Press", category: "Push" },
  { name: "Overhead Press", category: "Push" },
  { name: "Dumbbell Shoulder Press", category: "Push" },
  { name: "Dips", category: "Push" },
  { name: "Push-Up", category: "Push" },
  { name: "Triceps Pushdown", category: "Push" },
  { name: "Lateral Raise", category: "Push" },

  // Pull
  { name: "Deadlift", category: "Pull" },
  { name: "Barbell Row", category: "Pull" },
  { name: "Pull-Up", category: "Pull" },
  { name: "Chin-Up", category: "Pull" },
  { name: "Lat Pulldown", category: "Pull" },
  { name: "Seated Cable Row", category: "Pull" },
  { name: "Bicep Curl", category: "Pull" },
  { name: "Face Pull", category: "Pull" },

  // Legs
  { name: "Squat", category: "Legs" },
  { name: "Front Squat", category: "Legs" },
  { name: "Leg Press", category: "Legs" },
  { name: "Romanian Deadlift", category: "Legs" },
  { name: "Lunge", category: "Legs" },
  { name: "Leg Extension", category: "Legs" },
  { name: "Leg Curl", category: "Legs" },
  { name: "Calf Raise", category: "Legs" },

  // Core
  { name: "Plank", category: "Core" },
  { name: "Hanging Leg Raise", category: "Core" },
  { name: "Cable Crunch", category: "Core" },
  { name: "Ab Wheel Rollout", category: "Core" },

  // Cardio
  { name: "Treadmill Run", category: "Cardio" },
  { name: "Rowing Machine", category: "Cardio" },
  { name: "Cycling", category: "Cardio" },
];

export const CATEGORIES = ["Push", "Pull", "Legs", "Core", "Cardio", "Other"];
