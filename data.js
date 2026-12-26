// Exercise ladders and the 4-day routine. Each ladder runs from easiest to hardest step.
// unit: "reps" or "secs". range: target per set; a step can set its own range.
const LADDERS = [
  { id: "push", name: "Push-up ladder", focus: "Chest", unit: "reps", range: [8, 15], steps: [
    { n: "Incline push-up on a table", cue: "Hands on the edge of a sturdy table, body straight from head to heels. Lower your chest to the edge, then push back up." },
    { n: "Full push-up", cue: "Hands under your shoulders, squeeze your glutes and lower until your chest nearly touches the floor." },
    { n: "Decline push-up", cue: "Feet on a chair or the bed, hands on the floor. Keep your hips in line with your shoulders." },
    { n: "Archer push-up", cue: "Hands wide. Lower toward one hand while the other arm stays nearly straight. Count each side as one rep." }
  ]},
  { id: "dip", name: "Dip ladder", focus: "Triceps", unit: "reps", range: [8, 15], steps: [
    { n: "Bench dip on a chair, knees bent", cue: "Hands on a sturdy chair behind you, feet flat. Lower until your elbows reach about a right angle, then press up." },
    { n: "Bench dip, legs straight", cue: "Same as before with your legs out straight, heels on the floor." },
    { n: "Diamond push-up", cue: "Hands close together under your chest, thumbs and index fingers touching. Elbows stay near your sides." },
    { n: "Dip between two chairs", cue: "Two sturdy chairs side by side, a hand on each seat, feet off the floor. Only go as deep as your shoulders feel fine." }
  ]},
  { id: "row", name: "Row ladder", focus: "Back", unit: "reps", range: [8, 15], steps: [
    { n: "Table row, knees bent", cue: "Lie under a sturdy table, grip the edge, feet flat. Pull your chest up to the edge, then lower slowly." },
    { n: "Table row, legs straight", cue: "Same row with your legs out straight, heels on the floor, body in one line." },
    { n: "Feet-up table row", cue: "Heels on a chair so your body is level with the table. Pull and squeeze your shoulder blades." },
    { n: "One-arm table row", cue: "One hand on the edge, the other on your chest. Keep your hips level. Count each side as one rep." }
  ]},
  { id: "curl", name: "Curl ladder", focus: "Biceps", unit: "reps", range: [8, 15], steps: [
    { n: "Palms-up table row", cue: "A table row with your palms facing you. Pull with your arms and keep your elbows in." },
    { n: "Towel curl", cue: "Stand on the middle of a towel and hold both ends. Curl up while your foot pushes down against you. Take 3 seconds up and 3 down." },
    { n: "Slow palms-up row, legs straight", cue: "Palms-up table row with straight legs. Take 3 seconds to lower each rep." }
  ]},
  { id: "squat", name: "Squat ladder", focus: "Legs", unit: "reps", range: [10, 20], steps: [
    { n: "Bodyweight squat", cue: "Feet shoulder width, sit back and down until your thighs are about level with the floor, chest up." },
    { n: "Split squat", cue: "One foot forward, one back. Lower your back knee toward the floor. Do all reps on one leg, then the other, and log one leg." },
    { n: "Bulgarian split squat", cue: "Back foot up on a chair or bed. Lower until your front thigh is about level. Log one leg." },
    { n: "Assisted pistol squat", cue: "Hold a door frame and lower on one leg to sit on a chair, then stand. Use your arms as little as you can. Log one leg.", range: [5, 12] },
    { n: "Pistol squat to a chair", cue: "One-leg squat down to a chair and back up with no help. Log one leg.", range: [5, 12] }
  ]},
  { id: "absr", name: "Leg raise ladder", focus: "Abs", unit: "reps", range: [8, 15], steps: [
    { n: "Dead bug", cue: "On your back, arms up, knees bent over your hips. Lower the opposite arm and leg slowly, keeping your lower back on the floor. Count each side." },
    { n: "Lying leg raise, knees bent", cue: "On your back, hands by your sides. Lift your bent knees toward your chest and lower slowly." },
    { n: "Lying leg raise, legs straight", cue: "Same move with straight legs. Lower only as far as your lower back stays down." }
  ]},
  { id: "absh", name: "Core hold ladder", focus: "Abs", unit: "secs", range: [20, 45], steps: [
    { n: "Plank", cue: "Forearms on the floor, body straight, squeeze your glutes and stomach. Stop when your hips sag." },
    { n: "Hollow hold, knees tucked", cue: "On your back, lower back pressed down, shoulders and tucked knees off the floor." },
    { n: "Hollow hold, legs straight", cue: "Same hold with straight legs and arms overhead, like a banana." },
    { n: "Tuck L-sit on two chairs", cue: "Hands on two sturdy chairs, press up and lift your tucked knees off the floor.", range: [10, 25] }
  ]},
  { id: "burpee", name: "Burpee ladder", focus: "Full body", unit: "reps", range: [6, 12], steps: [
    { n: "Step-back burpee", cue: "Squat, put your hands down, step your feet back to a plank, step in and stand." },
    { n: "Burpee", cue: "Squat, jump your feet back, jump them in and jump up." },
    { n: "Burpee with push-up", cue: "A burpee with one push-up at the bottom." }
  ]}
];

const DAYS = [
  { id: "d1", name: "Day 1", title: "Chest and triceps", plan: [["push", 4], ["dip", 3]] },
  { id: "d2", name: "Day 2", title: "Legs and abs", plan: [["squat", 4], ["absr", 3], ["absh", 3]] },
  { id: "d3", name: "Day 3", title: "Back and biceps", plan: [["row", 4], ["curl", 3]] },
  { id: "d4", name: "Day 4", title: "Full body and abs", plan: [["burpee", 3], ["push", 3], ["row", 3], ["squat", 3], ["absh", 2]] }
];

const FEELS = [
  { id: "easy", label: "Easy" },
  { id: "good", label: "Good" },
  { id: "hard", label: "Hard" },
  { id: "hurt", label: "Hurt" }
];
