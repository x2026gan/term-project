// Fictional data for the GymBro student prototype. A real product would
// replace this file with authenticated accounts and live gym card-scan data.
const STARTUP = {
  name: "GymBro",
  tagline: "Train on your terms.",
  pitch: "A live gym pulse that helps you pick the right time to train and stay connected with your people."
};

const GYMS = [
  { id: "downtown", name: "GymBro Downtown", occupancy: 64, capacity: 180, label: "Comfortably busy", bestTime: "2:00–4:00 PM", currentVibe: "Balanced strength and cardio", peakVibe: "Heavy strength sessions", waitDetail: "Lower strength-floor wait" },
  { id: "northside", name: "GymBro Northside", occupancy: 38, capacity: 140, label: "Pretty quiet", bestTime: "5:30–7:00 AM", currentVibe: "Quiet solo sessions", peakVibe: "Cardio and classes", waitDetail: "Short waits across all areas" },
  { id: "harbour", name: "GymBro Harbour", occupancy: 112, capacity: 160, label: "Getting busy", bestTime: "8:00–10:00 PM", currentVibe: "Cardio and class energy", peakVibe: "Cardio and classes", waitDetail: "Best cardio and studio access" }
];

const FRIENDS = [
  { id: 1, name: "Alex Morgan", initials: "AM", color: "coral", status: "At the gym", detail: "Downtown · Strength floor", active: true },
  { id: 2, name: "Taylor Reed", initials: "TR", color: "lavender", status: "At the gym", detail: "Downtown · Cardio", active: true },
  { id: 3, name: "Sam Chen", initials: "SC", color: "mint", status: "At the gym", detail: "Downtown · Studio 2", active: true },
  { id: 4, name: "Morgan Lee", initials: "ML", color: "peach", status: "Last seen yesterday", detail: "Downtown · 6:42 PM", active: false },
  { id: 5, name: "Casey Patel", initials: "CP", color: "sky", status: "Last seen Tuesday", detail: "Northside · 7:15 AM", active: false }
];

const DIRECT_MESSAGES = {
  1: [
    { from: "friend", text: "I’m on the strength floor. Want to meet by the benches?", time: "2:18 PM" },
    { from: "you", text: "Sounds good — I’ll be there in ten.", time: "2:20 PM" }
  ],
  2: [
    { from: "friend", text: "The class starts in twenty minutes.", time: "Yesterday" }
  ],
  3: [
    { from: "friend", text: "Mobility flow was great today.", time: "Yesterday" }
  ]
};

const WORKOUTS = [
  { id: 1, name: "Upper body strength", type: "Strength", duration: 52, date: "2026-11-13" },
  { id: 2, name: "Morning run", type: "Cardio", duration: 34, date: "2026-11-11" }
];

const CALORIE_ENTRIES = [];
const DAILY_CALORIE_GOAL = 2000;

const MARKETPLACE_LISTINGS = [
  { id: 1, title: "Adjustable dumbbell set", category: "Strength", condition: "Like new", price: 85, seller: "Alex Morgan", location: "Downtown", color: "coral", initials: "AM" },
  { id: 2, title: "Foldable exercise bike", category: "Cardio", condition: "Good", price: 120, seller: "Taylor Reed", location: "Northside", color: "lavender", initials: "TR" },
  { id: 3, title: "Cork yoga mat", category: "Accessories", condition: "Gently used", price: 25, seller: "Sam Chen", location: "Downtown", color: "mint", initials: "SC" },
  { id: 4, title: "Olympic barbell", category: "Strength", condition: "Good", price: 95, seller: "Morgan Lee", location: "Harbour", color: "peach", initials: "ML" },
  { id: 5, title: "Foam roller bundle", category: "Recovery", condition: "Like new", price: 30, seller: "Casey Patel", location: "Northside", color: "sky", initials: "CP" },
  { id: 6, title: "Resistance band kit", category: "Accessories", condition: "New", price: 18, seller: "Jamie Davis", location: "Downtown", color: "coral", initials: "JD" }
];

const FRIEND_WORKOUTS = [
  { friendId: 1, workouts: 4, minutes: 188, lastWorkout: "Lower body strength", lastType: "Strength" },
  { friendId: 2, workouts: 3, minutes: 142, lastWorkout: "Interval run", lastType: "Cardio" },
  { friendId: 3, workouts: 5, minutes: 236, lastWorkout: "Mobility flow", lastType: "Mobility" }
];
