// Two plans share the app: Nathan's 4-day calisthenics split and a 3-day toning plan.
// Each plan has its own exercise ladders, days, colours and saved data (its own localStorage key),
// so switching never mixes workouts. Each ladder runs from easiest to hardest step.
// unit: "reps" or "secs". range: target per set; a step can set its own range.
// was: the old name of a step that replaced a table move at the same place, so older history keeps its real name.
const PROGRAMS = {
  gym: {
    id: "gym", name: "Calisthenics", sub: "4 days a week", key: "gymbuddy.v1", rest: 90, restOptions: [60, 90, 120, 180], perWeek: 4,
    theme: "#e8431b", confetti: ["#e8431b", "#ffb199", "#ffd23f", "#17120f", "#ffffff"], weighIns: true,
    blurb: "Build muscle with push-ups, dips, door rows and squats on a 4-day split.",
    weekNote: "Train two days, rest a day, train two more, then rest two. For example Monday, Tuesday, Thursday and Friday.",
    warmup: "Warm up for 5 minutes: arm circles, easy squats, a few incline push-ups.",
    food: "To grow, eat a bit more than you burn and get protein at each meal.",
    equip: ["No pull-up bar or table needed", "Back and biceps run on towel rows on a closed door, plus towel curls. Tie a big knot in the middle of a thick towel, put the knot on the far side of a door that opens away from you, and close it so both ends hang on your side. When you get a bar or train at a park with one, pull-ups and chin-ups can join these ladders in a later version."],
    ladders: [
      { id: "push", name: "Push-up ladder", focus: "Chest", unit: "reps", range: [8, 15], steps: [
        { n: "Incline push-up on a bed edge", was: "Incline push-up on a table", cue: "Hands on the edge of your bed, or a sturdy chair pushed back against a wall, body straight from head to heels. Lower your chest to the edge, then push back up.", demo: "pushInc", tips: ["Body straight from head to heels", "Elbows angled back, not flared out", "A chair must sit against a wall so it can't slide"] },
        { n: "Full push-up", cue: "Hands under your shoulders, squeeze your glutes and lower until your chest nearly touches the floor.", demo: "pushFull", tips: ["Squeeze glutes so hips don't sag", "Elbows about 45° from your body", "Lower until chest is a fist from the floor"] },
        { n: "Decline push-up", cue: "Feet on a chair or the bed, hands on the floor. Keep your hips in line with your shoulders.", demo: "pushDec", tips: ["Keep hips level with shoulders", "Look slightly ahead, not at your feet", "Lower slowly, about 2 seconds"] },
        { n: "Archer push-up", cue: "Hands wide. Lower toward one hand while the other arm stays nearly straight. Count each side as one rep.", demo: "pushArcher", tips: ["Shift your weight to the bending arm", "Keep the straight arm on the floor", "Hips stay square to the floor"] }
      ]},
      { id: "dip", name: "Dip ladder", focus: "Triceps", unit: "reps", range: [8, 15], steps: [
        { n: "Bench dip on a chair, knees bent", cue: "Hands on a sturdy chair behind you, feet flat. Lower until your elbows reach about a right angle, then press up.", demo: "benchDip", tips: ["Keep your back close to the chair", "Stop when elbows reach a right angle", "Shoulders down, away from your ears"] },
        { n: "Bench dip, legs straight", cue: "Same as before with your legs out straight, heels on the floor.", demo: "benchDipStraight", tips: ["Heels on the floor, legs straight", "Elbows point back, not out", "Press up through your palms"] },
        { n: "Diamond push-up", cue: "Hands close together under your chest, thumbs and index fingers touching. Elbows stay near your sides.", demo: "pushDiamond", tips: ["Hands under your chest, touching", "Elbows brush your sides", "Body stays in one straight line"] },
        { n: "Dip between two chairs", cue: "Two sturdy chairs side by side, a hand on each seat, feet off the floor. Only go as deep as your shoulders feel fine.", demo: "chairDip", tips: ["Check both chairs can't tip or slide", "Lean slightly forward", "Only go as deep as feels fine"] }
      ]},
      { id: "row", name: "Row ladder", focus: "Back", unit: "reps", range: [8, 15], steps: [
        { n: "Towel door row", was: "Table row, knees bent", cue: "Hold both ends of the towel shut in the door, feet a small step from it. Lean back to straight arms, then pull your chest up to your hands and lower slowly.", demo: "doorRow", tips: ["Test the towel with a hard lean first", "Squeeze shoulder blades at the top", "Lower slowly to straight arms"] },
        { n: "Towel door row, feet close", was: "Table row, legs straight", cue: "Walk your feet right up to the bottom of the door so you lean back further. Body straight, pull your chest to your hands.", demo: "doorRowLow", tips: ["Body straight from heels to head", "Feet close makes it harder", "Don't let hips drop"] },
        { n: "Slow towel door row, feet close", was: "Feet-up table row", cue: "The feet-close door row taking 3 seconds to lower and a 1-second squeeze at the top.", demo: "doorRowLow", tips: ["3 seconds down", "Pause a second at the top", "Keep your body in one line"] },
        { n: "One-arm towel door row", was: "One-arm table row", cue: "Both towel ends in one hand, the other hand on your chest, feet wide. Keep your shoulders square to the door. Count each side as one rep.", demo: "doorRowOne", tips: ["Free hand on your chest", "Don't twist toward the door", "Same reps on both sides"] }
      ]},
      { id: "curl", name: "Curl ladder", focus: "Biceps", unit: "reps", range: [8, 15], steps: [
        { n: "Palms-up towel door row", was: "Palms-up table row", cue: "The towel door row with your palms facing up and elbows tucked in. Pull with your arms and lower slowly.", demo: "doorRow", tips: ["Palms face up", "Elbows stay close to your body", "Lower slowly, 2 to 3 seconds"] },
        { n: "Towel curl", cue: "Stand on the middle of a towel and hold both ends. Curl up while your foot pushes down against you. Take 3 seconds up and 3 down.", demo: "towelCurl", tips: ["Upper arms stay still at your sides", "Push down with your foot to add load", "3 seconds up, 3 seconds down"] },
        { n: "Towel door curl", was: "Slow palms-up row, legs straight", cue: "Lean back on the towel with straight arms, palms up. Keep your elbows pointing at the door and bend only at the elbows to curl yourself up to your hands. Take 3 seconds to lower.", demo: "doorCurl", tips: ["Elbows stay up and still", "Move only at the elbows", "Take 3 seconds to lower"] }
      ]},
      { id: "squat", name: "Squat ladder", focus: "Legs", unit: "reps", range: [10, 20], steps: [
        { n: "Bodyweight squat", cue: "Feet shoulder width, sit back and down until your thighs are about level with the floor, chest up.", demo: "squat", tips: ["Knees track over your toes", "Heels stay down", "Chest up, sit back like into a chair"] },
        { n: "Split squat", cue: "One foot forward, one back. Lower your back knee toward the floor. Do all reps on one leg, then the other, and log one leg.", demo: "splitSquat", tips: ["Front knee over the middle of your foot", "Back knee lowers straight down", "Torso stays upright"] },
        { n: "Bulgarian split squat", cue: "Back foot up on a chair or bed. Lower until your front thigh is about level. Log one leg.", demo: "bulgarian", tips: ["Back foot on a stable chair or bed", "Most weight on the front leg", "Lower until front thigh is about level"] },
        { n: "Assisted pistol squat", cue: "Hold a door frame and lower on one leg to sit on a chair, then stand. Use your arms as little as you can. Log one leg.", range: [5, 12], demo: "pistolAssist", tips: ["Hold a door frame lightly", "Free leg reaches forward", "Sit down slowly onto the chair"] },
        { n: "Pistol squat to a chair", cue: "One-leg squat down to a chair and back up with no help. Log one leg.", range: [5, 12], demo: "pistol", tips: ["Arms forward for balance", "Control the way down", "Stand without rocking"] }
      ]},
      { id: "absr", name: "Leg raise ladder", focus: "Abs", unit: "reps", range: [8, 15], steps: [
        { n: "Dead bug", cue: "On your back, arms up, knees bent over your hips. Lower the opposite arm and leg slowly, keeping your lower back on the floor. Count each side.", demo: "deadBug", tips: ["Lower back stays pressed down", "Move opposite arm and leg slowly", "Breathe out as you reach"] },
        { n: "Lying leg raise, knees bent", cue: "On your back, hands by your sides. Lift your bent knees toward your chest and lower slowly.", demo: "legRaiseBent", tips: ["Lower back stays down", "Lift with your stomach, not momentum", "Lower slowly"] },
        { n: "Lying leg raise, legs straight", cue: "Same move with straight legs. Lower only as far as your lower back stays down.", demo: "legRaiseStraight", tips: ["Stop before your lower back lifts", "Legs together and straight", "Lower in 2 to 3 seconds"] }
      ]},
      { id: "absh", name: "Core hold ladder", focus: "Abs", unit: "secs", range: [20, 45], steps: [
        { n: "Plank", cue: "Forearms on the floor, body straight, squeeze your glutes and stomach. Stop when your hips sag.", demo: "plank", tips: ["Elbows under your shoulders", "Squeeze glutes and stomach", "Stop when your hips sag"] },
        { n: "Hollow hold, knees tucked", cue: "On your back, lower back pressed down, shoulders and tucked knees off the floor.", demo: "hollowTuck", tips: ["Lower back pressed into the floor", "Shoulders off the floor", "Breathe slowly through the hold"] },
        { n: "Hollow hold, legs straight", cue: "Same hold with straight legs and arms overhead, like a banana.", demo: "hollow", tips: ["Lower back stays down", "Arms by your ears", "Bend knees if your back lifts"] },
        { n: "Tuck L-sit on two chairs", cue: "Hands on two sturdy chairs, press up and lift your tucked knees off the floor.", range: [10, 25], demo: "lsit", tips: ["Check both chairs are stable", "Push the chairs down, shoulders low", "Knees up toward your chest"] }
      ]},
      { id: "obl", name: "Side plank ladder", focus: "Obliques", unit: "secs", range: [20, 40], steps: [
        { n: "Side plank on your knees", cue: "Lie on your side, elbow under your shoulder, knees bent behind you. Lift your hips so your body is straight from knees to head. Hold one side, then the other, and log one side.", demo: "sidePlankKnee", tips: ["Elbow right under your shoulder", "Push your hips forward, not back", "Same time on both sides"] },
        { n: "Side plank", cue: "On your side with legs straight and feet stacked, elbow under your shoulder. Lift your hips into one straight line. Log one side.", range: [20, 45], demo: "sidePlank", tips: ["Feet stacked or one in front of the other", "Hips up, no sagging", "Stop when your hips drop"] },
        { n: "Side plank, top leg lifted", cue: "A side plank with your top leg lifted a little and held. Keep your hips high. Log one side.", range: [15, 30], demo: "sidePlankLeg", tips: ["Lift the top leg only a little", "Hips stay high and still", "Same time on both sides"] }
      ]},
      { id: "burpee", name: "Burpee ladder", focus: "Full body", unit: "reps", range: [6, 12], steps: [
        { n: "Step-back burpee", cue: "Squat, put your hands down, step your feet back to a plank, step in and stand.", demo: "burpeeStep", tips: ["Step back one foot at a time", "Body straight in the plank", "Stand all the way up"] },
        { n: "Burpee", cue: "Squat, jump your feet back, jump them in and jump up.", demo: "burpee", tips: ["Land softly with bent knees", "Keep the plank straight", "Breathe at the top"] },
        { n: "Burpee with push-up", cue: "A burpee with one push-up at the bottom.", demo: "burpeePush", tips: ["Full push-up at the bottom", "Jump the feet in under your hips", "Steady pace over speed"] }
      ]}
    ],
    days: [
      { id: "d1", name: "Day 1", title: "Chest and triceps", plan: [["push", 4], ["dip", 3]] },
      { id: "d2", name: "Day 2", title: "Legs and abs", plan: [["squat", 4], ["absr", 3], ["absh", 3], ["obl", 3]] },
      { id: "d3", name: "Day 3", title: "Back and biceps", plan: [["row", 4], ["curl", 3]] },
      { id: "d4", name: "Day 4", title: "Full body and abs", plan: [["burpee", 3], ["push", 3], ["row", 3], ["squat", 3], ["absh", 2], ["obl", 2]] }
    ]
  },
  tone: {
    id: "tone", name: "Toning", sub: "3 days a week", key: "tonebuddy.v1", rest: 60, restOptions: [45, 60, 90, 120], perWeek: 3,
    theme: "#c2185b", confetti: ["#c2185b", "#f8a5c2", "#ffd23f", "#7c4dff", "#ffffff"], weighIns: false,
    blurb: "Tone glutes, legs, arms, back and core at a steady pace, with no weight-loss targets.",
    weekNote: "Train three days a week with a rest day between, for example Monday, Wednesday and Friday. About 35 to 45 minutes each, warm-up included.",
    warmup: "Warm up for 5 minutes: march on the spot, arm circles, easy squats and a few glute bridges.",
    food: "Eat regular meals with some protein in each, and don't skip meals to tone faster: your muscles need the food to get stronger.",
    equip: ["No gym or table needed", "Everything runs on your bodyweight, a wall, a bed, a chair, a door and a thick towel. For back and arm rows, tie a big knot in the middle of the towel, put the knot on the far side of a door that opens away from you, and close it so both ends hang on your side. Moving up a ladder makes each move harder, so your muscles keep getting stronger without weights."],
    ladders: [
      { id: "glute", name: "Glute bridge ladder", focus: "Glutes", unit: "reps", range: [12, 20], steps: [
        { n: "Glute bridge", cue: "On your back, knees bent, feet flat and hip width apart. Squeeze your glutes and lift your hips until your body is straight from knees to shoulders, hold a second, then lower slowly.", demo: "bridge", tips: ["Push through your heels", "Squeeze your glutes at the top", "Ribs down, don't arch your lower back"] },
        { n: "Single-leg glute bridge", cue: "Same bridge with one leg lifted straight. Keep your hips level. Do all reps on one leg, then the other, and log one leg.", range: [8, 15], demo: "bridgeSingle", tips: ["Hips stay level, no tilting", "Push through the heel on the floor", "Same reps on both legs"] },
        { n: "Hip thrust, back on a sofa", cue: "Upper back against the edge of a sofa or a sturdy chair pushed against a wall, feet flat. Lower your hips, then drive them up until your body is level.", demo: "hipThrust", tips: ["Check the seat can't slide", "Chin tucked, eyes forward", "Shins upright at the top"] },
        { n: "Single-leg hip thrust", cue: "The hip thrust on one leg, other leg lifted. Log one leg.", range: [8, 15], demo: "hipThrustSingle", tips: ["Keep your hips level", "Slow on the way down", "Same reps on both legs"] }
      ]},
      { id: "legs", name: "Squat and lunge ladder", focus: "Legs", unit: "reps", range: [10, 15], steps: [
        { n: "Chair squat", cue: "Stand in front of a sturdy chair, feet shoulder width. Sit back until you just touch the seat, then stand up without rocking.", demo: "chairSquat", tips: ["Touch the seat lightly, don't flop", "Knees track over your toes", "Stand tall and squeeze glutes"] },
        { n: "Bodyweight squat", cue: "Feet shoulder width, sit back and down until your thighs are about level with the floor, chest up.", range: [12, 20], demo: "squat", tips: ["Knees track over your toes", "Heels stay down", "Chest up, sit back like into a chair"] },
        { n: "Split squat", cue: "One foot forward, one back. Lower your back knee toward the floor. Do all reps on one leg, then the other, and log one leg.", demo: "splitSquat", tips: ["Front knee over the middle of your foot", "Back knee lowers straight down", "Torso stays upright"] },
        { n: "Bulgarian split squat", cue: "Back foot up on a chair or bed. Lower until your front thigh is about level. Log one leg.", range: [8, 12], demo: "bulgarian", tips: ["Back foot on a stable chair or bed", "Most weight on the front leg", "Lower until front thigh is about level"] },
        { n: "Slow Bulgarian split squat", cue: "The Bulgarian split squat taking 3 seconds to lower and a 1-second pause at the bottom. Log one leg.", range: [8, 12], demo: "bulgarian", tips: ["3 seconds down", "Pause a second at the bottom", "Drive up through the front heel"] }
      ]},
      { id: "push", name: "Push-up ladder", focus: "Chest and shoulders", unit: "reps", range: [8, 15], steps: [
        { n: "Wall push-up", cue: "Hands on the wall at shoulder height, feet a step back, body straight. Bend your elbows to bring your chest to the wall, then push back.", range: [10, 15], demo: "wallPush", tips: ["Body straight from head to heels", "Elbows angled back, not out", "Feet further back makes it harder"] },
        { n: "Incline push-up on a bed edge", was: "Incline push-up on a table", cue: "Hands on the edge of your bed, or a sturdy chair pushed back against a wall, body straight from head to heels. Lower your chest to the edge, then push back up.", demo: "pushInc", tips: ["Body straight from head to heels", "Elbows angled back, not flared out", "A chair must sit against a wall so it can't slide"] },
        { n: "Knee push-up", cue: "Hands under your shoulders, knees on the floor, body straight from knees to head. Lower your chest toward the floor and push up.", demo: "kneePush", tips: ["Hips in line, no sagging", "Use a folded towel under your knees", "Lower slowly, about 2 seconds"] },
        { n: "Full push-up", cue: "Hands under your shoulders, squeeze your glutes and lower until your chest nearly touches the floor.", range: [5, 12], demo: "pushFull", tips: ["Squeeze glutes so hips don't sag", "Elbows about 45° from your body", "Lower until chest is a fist from the floor"] }
      ]},
      { id: "back", name: "Back ladder", focus: "Back and posture", unit: "reps", range: [8, 15], steps: [
        { n: "Back extension on the floor", cue: "Lie face down, arms by your sides. Lift your chest a little off the floor, squeeze your shoulder blades together, hold a second and lower.", range: [10, 15], demo: "backExt", tips: ["Look at the floor, neck long", "Small lift, no strain in your lower back", "Squeeze shoulder blades together"] },
        { n: "Towel door row", was: "Table row, knees bent", cue: "Hold both ends of the towel shut in the door, feet a small step from it. Lean back to straight arms, then pull your chest up to your hands and lower slowly.", demo: "doorRow", tips: ["Test the towel with a hard lean first", "Squeeze shoulder blades at the top", "Lower slowly to straight arms"] },
        { n: "Towel door row, feet close", was: "Table row, legs straight", cue: "Walk your feet right up to the bottom of the door so you lean back further. Body straight, pull your chest to your hands.", demo: "doorRowLow", tips: ["Body straight from heels to head", "Feet close makes it harder", "Don't let hips drop"] },
        { n: "Slow towel door row, feet close", was: "Feet-up table row", cue: "The feet-close door row taking 3 seconds to lower and a 1-second squeeze at the top.", demo: "doorRowLow", tips: ["3 seconds down", "Pause a second at the top", "Keep your body in one line"] }
      ]},
      { id: "tri", name: "Dip ladder", focus: "Back of the arms", unit: "reps", range: [8, 15], steps: [
        { n: "Bench dip on a chair, knees bent", cue: "Hands on a sturdy chair behind you, feet flat. Lower until your elbows reach about a right angle, then press up.", demo: "benchDip", tips: ["Keep your back close to the chair", "Stop when elbows reach a right angle", "Shoulders down, away from your ears"] },
        { n: "Bench dip, legs straight", cue: "Same as before with your legs out straight, heels on the floor.", demo: "benchDipStraight", tips: ["Heels on the floor, legs straight", "Elbows point back, not out", "Press up through your palms"] },
        { n: "Slow bench dip, legs straight", cue: "Legs-straight bench dip taking 3 seconds to lower each rep.", demo: "benchDipStraight", tips: ["3 seconds down", "Stop at a right angle", "Press up smoothly"] }
      ]},
      { id: "bi", name: "Curl ladder", focus: "Front of the arms", unit: "reps", range: [8, 15], steps: [
        { n: "Towel curl", cue: "Stand on the middle of a towel and hold both ends. Curl up while your foot pushes down against you. Take 3 seconds up and 3 down.", demo: "towelCurl", tips: ["Upper arms stay still at your sides", "Push down with your foot to add load", "3 seconds up, 3 seconds down"] },
        { n: "Palms-up towel door row", was: "Palms-up table row", cue: "The towel door row with your palms facing up and elbows tucked in. Pull with your arms and lower slowly.", demo: "doorRow", tips: ["Palms face up", "Elbows stay close to your body", "Lower slowly, 2 to 3 seconds"] },
        { n: "Towel door curl", was: "Slow palms-up row, legs straight", cue: "Lean back on the towel with straight arms, palms up. Keep your elbows pointing at the door and bend only at the elbows to curl yourself up to your hands. Take 3 seconds to lower.", demo: "doorCurl", tips: ["Elbows stay up and still", "Move only at the elbows", "Take 3 seconds to lower"] }
      ]},
      { id: "absr", name: "Leg raise ladder", focus: "Abs", unit: "reps", range: [8, 15], steps: [
        { n: "Dead bug", cue: "On your back, arms up, knees bent over your hips. Lower the opposite arm and leg slowly, keeping your lower back on the floor. Count each side.", demo: "deadBug", tips: ["Lower back stays pressed down", "Move opposite arm and leg slowly", "Breathe out as you reach"] },
        { n: "Lying leg raise, knees bent", cue: "On your back, hands by your sides. Lift your bent knees toward your chest and lower slowly.", demo: "legRaiseBent", tips: ["Lower back stays down", "Lift with your stomach, not momentum", "Lower slowly"] },
        { n: "Lying leg raise, legs straight", cue: "Same move with straight legs. Lower only as far as your lower back stays down.", demo: "legRaiseStraight", tips: ["Stop before your lower back lifts", "Legs together and straight", "Lower in 2 to 3 seconds"] }
      ]},
      { id: "obl", name: "Side plank ladder", focus: "Obliques", unit: "secs", range: [20, 40], steps: [
        { n: "Side plank on your knees", cue: "Lie on your side, elbow under your shoulder, knees bent behind you. Lift your hips so your body is straight from knees to head. Hold one side, then the other, and log one side.", demo: "sidePlankKnee", tips: ["Elbow right under your shoulder", "Push your hips forward, not back", "Same time on both sides"] },
        { n: "Side plank", cue: "On your side with legs straight and feet stacked, elbow under your shoulder. Lift your hips into one straight line. Log one side.", range: [20, 45], demo: "sidePlank", tips: ["Feet stacked or one in front of the other", "Hips up, no sagging", "Stop when your hips drop"] },
        { n: "Side plank, top leg lifted", cue: "A side plank with your top leg lifted a little and held. Keep your hips high. Log one side.", range: [15, 30], demo: "sidePlankLeg", tips: ["Lift the top leg only a little", "Hips stay high and still", "Same time on both sides"] }
      ]},
      { id: "core", name: "Plank ladder", focus: "Core", unit: "secs", range: [20, 40], steps: [
        { n: "Knee plank", cue: "Forearms and knees on the floor, body straight from knees to head. Squeeze your stomach and glutes. Stop when your hips sag.", demo: "kneePlank", tips: ["Elbows under your shoulders", "Hips in line with your back", "Breathe slowly"] },
        { n: "Plank", cue: "Forearms on the floor, body straight, squeeze your glutes and stomach. Stop when your hips sag.", range: [20, 45], demo: "plank", tips: ["Elbows under your shoulders", "Squeeze glutes and stomach", "Stop when your hips sag"] },
        { n: "Hollow hold, knees tucked", cue: "On your back, lower back pressed down, shoulders and tucked knees off the floor.", demo: "hollowTuck", tips: ["Lower back pressed into the floor", "Shoulders off the floor", "Breathe slowly through the hold"] },
        { n: "Hollow hold, legs straight", cue: "Same hold with straight legs and arms overhead, like a banana.", demo: "hollow", tips: ["Lower back stays down", "Arms by your ears", "Bend knees if your back lifts"] }
      ]}
    ],
    days: [
      { id: "d1", name: "Day 1", title: "Glutes and legs", plan: [["glute", 4], ["legs", 3], ["absr", 3], ["obl", 2]] },
      { id: "d2", name: "Day 2", title: "Upper body and arms", plan: [["push", 3], ["back", 3], ["tri", 2], ["bi", 2], ["core", 3]] },
      { id: "d3", name: "Day 3", title: "Full body", plan: [["legs", 3], ["glute", 3], ["push", 2], ["back", 2], ["core", 2]] }
    ]
  }
};

const FEELS = [
  { id: "easy", label: "Easy" },
  { id: "good", label: "Good" },
  { id: "hard", label: "Hard" },
  { id: "hurt", label: "Hurt" }
];
