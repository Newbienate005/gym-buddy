// Skill guides: slow, step-by-step routes to harder calisthenics skills.
// Each guide has steps in order, and each step has a test to pass before moving on.
// Progress is saved apart from the workout plans (its own localStorage key per plan), so plan data is never touched.

// hs(): pose from a hip point and a point the torso leans toward (keeps the torso its real length).
function hs(hip, toward, h1, f1, more) {
  const dx = toward[0] - hip[0], dy = toward[1] - hip[1], d = Math.hypot(dx, dy) || 1;
  const s = [hip[0] + dx / d * BODY.torso, hip[1] + dy / d * BODY.torso];
  return Object.assign({ s, t: Math.atan2(dy, dx) * 180 / Math.PI, h1, f1 }, more || {});
}
// Upside-down poses: hands on the floor, shoulders straight above (or a little past) them.
function inv(hand, sx, sy, more) {
  return Object.assign({ s: [sx, sy], t: 90, h1: hand }, more || {});
}
Object.assign(DEMOS, {
  pike: { props: [], bend: { arm: 1, leg: -1 }, keys: [
    hs([73, 61], [124, 107], [124, 107], [60, 107]),
    hs([84, 66], [114, 93], [124, 107], [60, 107])] },
  pikeChair: { props: [["chair", 18, 52, 74, "l"]], bend: { arm: 1, leg: -1 }, keys: [
    hs([92, 52], [124, 107], [124, 107], [50, 74]),
    hs([96, 58], [118, 92], [126, 107], [50, 74])] },
  wallHold: { props: [["frame", 150]], vb: [0, -24, 200, 144], bend: { arm: 1, leg: -1 }, hold: 0, keys: [
    inv([134, 107], 136, 72.5, { f1: [143, -9] }), inv([134, 107], 136.4, 72.5, { f1: [143.5, -9] })] },
  wallNeg: { props: [["frame", 150], ["pad", 116, 140]], vb: [0, -24, 200, 144], bend: { arm: -1, leg: -1 }, keys: [
    inv([124, 107], 130, 72.5, { f1: [139, -9] }), inv([124, 107], 131, 94, { f1: [140, 12.5] })] },
  wallPartial: { props: [["frame", 150], ["box", 126, 142, 98]], vb: [0, -24, 200, 144], bend: { arm: -1, leg: -1 }, keys: [
    inv([122, 107], 130, 72.5, { f1: [139, -9] }), inv([122, 107], 131, 86, { f1: [140, 4.5] })] },
  hand: { props: [], vb: [0, -24, 200, 144], bend: { arm: 1, leg: -1 }, hold: 0, keys: [
    inv([100, 107], 100, 72.5, { t: 92, f1: [104, -9] }), inv([100, 107], 101, 72.5, { t: 88, f1: [99, -9] })] },
  toePull: { props: [["frame", 150]], vb: [0, -24, 200, 144], bend: { arm: 1, leg: -1 }, keys: [
    inv([134, 107], 136, 72.5, { f1: [143, -9] }), inv([134, 107], 134.5, 72.5, { f1: [132, -9] })] },
  kickUp: { props: [], vb: [0, -24, 200, 144], bend: { arm: 1, leg: -1 }, loop: "cycle", hold: 3, keys: [
    { s: [86, 30], t: -70, h1: [104, -2], f1: [104, 107], f2: [64, 107] },
    hs([84, 70], [112, 88], [124, 107], [104, 107], { f2: [50, 60] }),
    inv([124, 107], 124, 72.5, { t: 100, f1: [100, 10], f2: [134, -6] }),
    inv([124, 107], 124, 72.5, { t: 90, f1: [128, -9] }),
    inv([124, 107], 124, 72.5, { t: 90, f1: [126, -9] })] },
  frog: { props: [], bend: { arm: -1, leg: 1 }, keys: [
    hs([80, 84], [114, 92], [122, 107], [86, 107]),
    hs([84, 78], [118, 88], [122, 107], [88, 107])] },
  crowOne: { props: [], bend: { arm: -1, leg: 1 }, keys: [
    hs([86, 74], [118, 86], [122, 107], [88, 107], { f2: [84, 107] }),
    hs([88, 70], [120, 84], [122, 107], [88, 107], { f2: [78, 94] })] },
  crow: { props: [["pad", 136, 170]], bend: { arm: -1, leg: 1 }, hold: 1, keys: [
    hs([88, 71], [120, 84], [122, 107], [80, 93]), hs([88, 70], [120, 84], [122, 107], [80, 92])] },
  crane: { props: [["pad", 136, 170]], bend: { arm: -1, leg: 1 }, hold: 1, keys: [
    hs([92, 58], [122, 74], [118, 107], [84, 80]), hs([92, 57], [122, 73], [118, 107], [84, 79])] },
  lean: { props: [], bend: { arm: 1, leg: -1 }, keys: [pk([38, 107], 23.5, [110, 107]), pk([46, 107], 23.5, [110, 107])] },
  leanPush: { props: [], bend: { arm: 1, leg: -1 }, keys: [pk([44, 107], 23.5, [110, 107]), pk([52, 107], 8, [110, 107])] },
  tuckPl: { props: [], bend: { arm: 1, leg: 1 }, hold: 1, keys: [
    hs([92, 76], [126, 74], [118, 107], [100, 90]), hs([92, 75], [126, 73], [118, 107], [100, 89])] },
  seatLift: { props: [], bend: { arm: 1, leg: -1 }, keys: [
    hs([92, 104], [96, 70], [100, 107], [140, 106]), hs([92, 104], [96, 70], [100, 107], [138, 90])] },
  support: { props: [["chair", 84, 116, 72, "l"]], bend: { arm: -1, leg: 1 }, hold: 1, keys: [
    { s: [100, 37], t: -90, h1: [100, 72], f1: [122, 107] }, { s: [100, 36], t: -90, h1: [100, 72], f1: [122, 106] }] },
  lsitOne: { props: [["chair", 84, 116, 72, "l"]], bend: { arm: -1, leg: -1 }, hold: 0, keys: [
    { s: [100, 37], t: -90, h1: [100, 72], f1: [147, 72], f2: [122, 74] }, { s: [100, 36], t: -90, h1: [100, 72], f1: [147, 70], f2: [122, 72] }] },
  lsitFull: { props: [["chair", 84, 116, 72, "l"]], bend: { arm: -1, leg: -1 }, hold: 0, keys: [
    { s: [100, 37], t: -90, h1: [100, 72], f1: [147, 72] }, { s: [100, 36], t: -90, h1: [100, 72], f1: [147, 70] }] },
  lsitFloor: { props: [], bend: { arm: -1, leg: -1 }, hold: 0, keys: [
    { s: [100, 72], t: -90, h1: [100, 107], f1: [147, 104] }, { s: [100, 71.5], t: -90, h1: [100, 107], f1: [147, 103] }] },
  pistolLow: { props: [["box", 52, 84, 92]], bend: { arm: -1, leg: -1 }, keys: [
    { s: [104, 25], t: -90, h1: [137, 32], f1: [108, 107], f2: [124, 100] },
    { s: [96, 62], t: -55, h1: [132, 64], f1: [108, 107], f2: [136, 88] }] },
  pistolFull: { props: [], bend: { arm: -1, leg: -1 }, keys: [
    { s: [104, 25], t: -90, h1: [137, 32], f1: [108, 107], f2: [124, 100] },
    { s: [98, 68], t: -52, h1: [134, 70], f1: [108, 107], f2: [142, 98] }] },
  pushLow: { props: [["box", 112, 150, 90]], bend: { arm: 1, leg: -1 }, keys: [pk([36, 107], 37, [120, 90]), pk([36, 107], 22, [120, 90])] }
});

// "pass" is the test to meet before moving on. "from" names a plan ladder step the guide builds on.
const SKILL_WRISTS = "Wrist warm-up: circle your wrists 10 times each way, then on all fours with palms flat, rock gently forward and back 10 times.";
const SKILLS = [
  { id: "hspu", name: "Handstand push-up", focus: "Shoulders and arms", sum: "A push-up upside down against a wall. You build to it from pike push-ups, so your shoulders take the load bit by bit.",
    start: "You can do 10 full push-ups and hold a plank for 30 seconds.",
    safety: ["Do the wrist warm-up first, and train on a soft floor with a folded towel where your head lowers.", "Never drop onto your head: lower slowly and push the floor away. Keep your neck in line, chin neither tucked hard nor thrown back.", "Come down at once if you feel neck pain, tingling, a headache or dizziness.", "If you have high blood pressure, an eye condition like glaucoma, or a neck injury, ask a doctor before going upside down."],
    steps: [
      { n: "Pike push-up", how: "Hands on the floor shoulder width, walk your feet in so your hips go high, like an upside-down V. Bend your elbows to lower the top of your head toward the floor just in front of your hands, then press back up.", sets: "3 sets of 6 to 12", pass: "3 sets of 12 with your head lightly touching the floor each rep", demo: "pike", tips: ["Hips stay high over your hands", "Head lands in front of your hands, making a triangle", "Elbows point back, not out to the sides"] },
      { n: "Pike push-up, feet on a chair", how: "Same move with your feet on a sturdy chair, so more of your weight is on your hands and your body is closer to upside down.", sets: "3 sets of 5 to 10", pass: "3 sets of 10", demo: "pikeChair", tips: ["Check the chair can't slide", "Walk your hands close so hips stack over shoulders", "Lower slowly, about 2 seconds"] },
      { n: "Chest-to-wall handstand hold", how: "Start in a push-up position with your feet against the wall. Walk your feet up the wall and your hands toward it until your chest faces the wall and your body is straight. Hold, then walk down the same way.", sets: "3 holds of 15 to 45 seconds", pass: "3 holds of 45 seconds with straight arms and a straight body", demo: "wallHold", tips: ["Hands about a hand's length from the wall", "Push tall through your shoulders", "Squeeze your glutes and point your toes"] },
      { n: "Wall handstand negative", how: "From the wall handstand, bend your elbows and lower your head to the folded towel over 3 to 5 seconds. Then walk your feet down to come out, rather than pressing up.", sets: "3 sets of 3 to 5", pass: "3 sets of 5, each taking 3 seconds or more", demo: "wallNeg", tips: ["Count 3 seconds on the way down", "Head lands in front of your hands", "Walk down when you're done, don't fall"] },
      { n: "Partial wall handstand push-up", how: "Put a stack of cushions or books under your head so you only lower part way. Lower to the stack and press back up. Take a cushion away each time you pass.", sets: "3 sets of 3 to 6", pass: "3 sets of 5 with the stack at its lowest", demo: "wallPartial", tips: ["Stack sits where your head lands", "Press straight back up to locked arms", "Remove one cushion at a time"] },
      { n: "Full wall handstand push-up", how: "Lower all the way to the folded towel and press back up to straight arms, with your chest to the wall.", sets: "3 sets of 2 to 8", pass: "Goal: 3 sets of 5, then build to 8", demo: "wallNeg", tips: ["Same slow lowering as the negatives", "Breathe out as you press up", "Stop the set when a rep slows right down"] }
    ]},
  { id: "lsit", name: "L-sit", focus: "Core and arms", sum: "Holding your body up on straight arms with your legs out straight in front, like the letter L. It starts from the tuck L-sit at the top of your Core hold ladder.",
    start: "You can hold a plank for 30 seconds.",
    safety: ["Use two sturdy chairs without wheels, pushed against a wall so they can't slide apart.", "Keep your shoulders pushed down, away from your ears, the whole time.", "Arms straight but not bent backwards past straight. Stop if your elbows or wrists hurt."],
    steps: [
      { n: "Seated leg lift", how: "Sit on the floor with your legs straight and your hands on the floor beside your knees. Lift one straight leg a few centimetres, hold a second, lower it. Then the other leg.", sets: "3 sets of 10 each leg", pass: "3 sets of 10 each leg with the leg fully straight", demo: "seatLift", tips: ["Sit tall, don't lean back", "Lift from the hip, keep the knee straight", "Point your toes"] },
      { n: "Support hold on two chairs", how: "Stand between the chairs with a hand on each seat. Straighten your arms and push the seats down so your shoulders drop, with your feet just touching the floor.", sets: "3 holds of 15 to 30 seconds", pass: "3 holds of 30 seconds with shoulders down", demo: "support", tips: ["Push the chairs down hard", "Shoulders away from your ears", "Arms locked straight"] },
      { n: "Tuck L-sit on two chairs", how: "From the support hold, lift your knees up toward your chest and hold. This is the top step of your Core hold ladder.", sets: "3 holds of 10 to 20 seconds", pass: "3 holds of 20 seconds", demo: "lsit", tips: ["Knees high toward your chest", "Lean very slightly forward", "Keep pushing the chairs down"] },
      { n: "One-leg L-sit", how: "From the tuck, push one leg out straight and keep the other tucked. Swap legs each set.", sets: "3 holds of 5 to 15 seconds each leg", pass: "3 holds of 15 seconds each leg", demo: "lsitOne", tips: ["Straight leg level with your hips", "Lock the knee and point the toes", "Swap legs every set"] },
      { n: "Full L-sit on chairs", how: "Both legs out straight and level with your hips. If they drop, go back to one leg for that set.", sets: "3 holds of 5 to 15 seconds", pass: "3 holds of 15 seconds", demo: "lsitFull", tips: ["Squeeze your thighs together", "Legs level, not drooping", "Breathe slowly through the hold"] },
      { n: "L-sit on the floor", how: "The same hold with your hands flat on the floor beside your hips, or on your fists. The floor is harder because there's less room to lift.", sets: "3 holds of 3 to 15 seconds", pass: "Goal: 3 holds of 10 seconds, then 20", demo: "lsitFloor", tips: ["Hands just in front of your hips", "Push the floor away", "Fists or books under hands give more room"] }
    ]},
  { id: "hand", name: "Freestanding handstand", focus: "Balance and shoulders", sum: "Balancing on your hands with no wall. The most important step is the first: learning to come down safely.",
    start: "You can hold a chest-to-wall handstand for 30 seconds (step 3 of the handstand push-up guide).",
    safety: ["Clear a space at least 2 metres around you, away from furniture and glass.", "Learn to come down sideways before you kick up into open space.", "Do the wrist warm-up first. Come down if you feel dizzy, a headache or neck pain.", "If you have high blood pressure, an eye condition like glaucoma, or a neck injury, ask a doctor before going upside down."],
    steps: [
      { n: "Learn to come down", how: "From a crouch, put your hands down and kick up a little. To come down, turn one hand out and step your feet down to the side, like half a cartwheel. Practise to both sides.", sets: "10 practice exits each side", pass: "Coming down sideways feels automatic on both sides", demo: "kickUp", tips: ["Turn one hand and step out sideways", "Practise low kicks first", "Never let yourself fall flat on your back"] },
      { n: "Chest-to-wall handstand hold", how: "Walk your feet up the wall until your chest faces it, body straight. This builds the strength and shape for balancing.", sets: "3 holds of 30 to 60 seconds", pass: "3 holds of 45 seconds", demo: "wallHold", tips: ["Hands about a hand's length from the wall", "Push tall through your shoulders", "Straight line from wrists to toes"] },
      { n: "Toe pulls off the wall", how: "In the chest-to-wall hold, press into your fingertips to lift one foot off the wall, then both. Hold the balance as long as you can, then touch back.", sets: "5 tries", pass: "Both feet off the wall for 5 seconds, 5 times", demo: "toePull", tips: ["Press with your fingertips to pull away", "Move your feet just a few centimetres", "Keep your body straight, not arched"] },
      { n: "Kick-up practice", how: "Stand facing open space with a wall behind your landing spot as a backstop. Lunge, put your hands down, and kick up softly, aiming to stop with your hips over your shoulders.", sets: "10 kick-ups", pass: "8 of 10 kick-ups stop over your hands without hitting the wall hard", demo: "kickUp", tips: ["Soft kicks beat hard ones", "Lead leg straight, push off the bent one", "Fingers grip if you tip toward your back"] },
      { n: "Short freestanding holds", how: "Kick up in open space and balance. Fingers press down when you start to tip over, the heels of your hands press when you start to fall back.", sets: "10 tries", pass: "3 holds of 10 seconds", demo: "hand", tips: ["Fingers press if you tip over", "Heels of hands press if you fall back", "Look at the floor between your hands"] },
      { n: "Long freestanding hold", how: "Keep practising freestanding holds and add a few seconds each week.", sets: "5 to 10 tries", pass: "Goal: a 30-second hold", demo: "hand", tips: ["Tight body is easier to balance", "Short, frequent practice works best", "Stop when you get tired, that's when you fall"] }
    ]},
  { id: "crow", name: "Crow pose", focus: "Balance and arms", sum: "Balancing on your hands with your knees resting on your upper arms. A good first arm balance and the start of the planche.",
    start: "You can do 10 full push-ups.",
    safety: ["Put a pillow on the floor in front of your face for when you tip forward.", "Do the wrist warm-up first and spread your fingers wide.", "Look slightly ahead, not down at your feet. Don't jump into it."],
    steps: [
      { n: "Frog squat rock", how: "Squat deep, hands flat on the floor shoulder width, elbows slightly bent. Press your knees against the outside of your upper arms and rock your weight forward into your hands, toes still down.", sets: "3 sets of 20 seconds", pass: "Rocking forward until your toes feel light, 3 sets of 20 seconds", demo: "frog", tips: ["Knees press into your upper arms", "Fingers spread wide", "Shift weight forward slowly"] },
      { n: "One foot up", how: "Lean forward a little more and lift one foot off the floor, then the other.", sets: "5 tries each foot", pass: "Each foot up for 5 seconds, 5 times", demo: "crowOne", tips: ["Lean forward more than feels natural", "Squeeze your knees into your arms", "Pillow in front of your face"] },
      { n: "Short crow holds", how: "Lean until both feet float up together, then hold.", sets: "5 tries", pass: "5 holds of 5 seconds", demo: "crow", tips: ["Both feet float, don't jump", "Look a little ahead", "Round your upper back slightly"] },
      { n: "Crow hold", how: "Build the hold time with calm breathing.", sets: "3 holds of 10 to 20 seconds", pass: "3 holds of 20 seconds", demo: "crow", tips: ["Breathe slowly", "Feet together, toes pointed", "Come down with control"] },
      { n: "Straight-arm crow", how: "Crow with your arms straight and knees resting high on your upper arms. This is the bridge to the tuck planche.", sets: "3 holds of 5 to 10 seconds", pass: "Goal: 3 holds of 10 seconds", demo: "crane", tips: ["Push the floor away to straighten arms", "Knees high on your arms", "Shoulders forward over your hands"] }
    ]},
  { id: "planche", name: "Tuck planche", focus: "Shoulders, arms and core", sum: "Holding your body level on straight arms with knees tucked and feet off the floor. A long-term skill: wrists and elbows get stronger slower than muscles, so expect months.",
    start: "You can hold crow for 20 seconds and do 15 full push-ups.",
    safety: ["Do the wrist warm-up every time. Stop at any wrist or elbow pain and go back a step.", "Arms stay straight; bending them moves the load onto your elbows.", "Train it no more than 3 times a week and keep sets short."],
    steps: [
      { n: "Planche lean", how: "Push-up position with straight arms, fingers turned slightly out. Shift your shoulders forward past your hands and hold, feet on their toes.", sets: "3 holds of 15 to 30 seconds", pass: "3 holds of 30 seconds with shoulders a few centimetres past your hands", demo: "lean", tips: ["Arms locked straight", "Shoulders forward past your hands", "Round your upper back a little"] },
      { n: "Lean push-up", how: "Push-ups with your shoulders kept forward of your hands the whole time. Hands start lower, near your waist.", sets: "3 sets of 4 to 8", pass: "3 sets of 8", demo: "leanPush", tips: ["Keep the lean the whole rep", "Elbows close to your sides", "Lower slowly"] },
      { n: "Straight-arm crow", how: "Crow with straight arms, knees resting on your upper arms (step 5 of the crow guide).", sets: "3 holds of 5 to 15 seconds", pass: "3 holds of 15 seconds", demo: "crane", tips: ["Push the floor away", "Shoulders forward", "Toes pointed"] },
      { n: "Tuck planche tries", how: "From the straight-arm crow, lift your knees off your arms and pull them to your chest, hips about level with your shoulders.", sets: "5 tries", pass: "5 holds of 3 to 5 seconds", demo: "tuckPl", tips: ["Round your back like a cat", "Knees tight to your chest", "Lean forward to balance"] },
      { n: "Tuck planche hold", how: "Build the hold. Using your fists or two stacks of books gives your wrists an easier angle.", sets: "3 holds of 5 to 10 seconds", pass: "Goal: 3 holds of 10 seconds, then 15", demo: "tuckPl", tips: ["Arms locked", "Hips level with shoulders", "Short holds with good shape"] }
    ]},
  { id: "pistol", name: "Pistol squat", focus: "Legs", sum: "A full squat on one leg with the other held out in front. The first two steps are the last two of your Squat ladder.",
    start: "You can do 3 sets of 10 Bulgarian split squats each leg.",
    safety: ["Front knee tracks over your toes, heel stays down.", "Keep a door frame or wall within reach while learning.", "Stop at any knee pain. Some burn in the thigh is normal."],
    steps: [
      { n: "Assisted pistol squat", how: "Hold a door frame and lower on one leg to sit on a chair, then stand. Use your arms as little as you can.", sets: "3 sets of 5 to 8 each leg", pass: "3 sets of 8 each leg", demo: "pistolAssist", tips: ["Hold the frame lightly", "Free leg reaches forward", "Sit down slowly"] },
      { n: "Pistol squat to a chair", how: "Lower on one leg to touch a chair and stand back up with no help.", sets: "3 sets of 5 to 8 each leg", pass: "3 sets of 8 each leg", demo: "pistol", tips: ["Arms forward for balance", "Control the way down", "Stand without rocking"] },
      { n: "Pistol squat to a lower seat", how: "Same move to something lower, like a low stool, a step or a stack of books. Go lower each time you pass.", sets: "3 sets of 4 to 6 each leg", pass: "3 sets of 6 each leg at about shin height", demo: "pistolLow", tips: ["Touch the seat, don't drop onto it", "Heel stays down", "Free leg stays off the floor"] },
      { n: "Slow pistol negative", how: "Lower all the way down on one leg over 4 seconds, sit on the floor, then stand up on both legs.", sets: "3 sets of 3 to 5 each leg", pass: "3 sets of 5 each leg, 4 seconds down", demo: "pistolFull", tips: ["Count 4 seconds down", "Reach your arms forward", "Knee in line with your toes"] },
      { n: "Full pistol squat", how: "Down and up on one leg, no support.", sets: "3 sets of 1 to 5 each leg", pass: "Goal: 3 sets of 5 each leg", demo: "pistolFull", tips: ["Arms forward as a counterweight", "Drive up through the whole foot", "Same reps on both legs"] }
    ]},
  { id: "oap", name: "One-arm push-up", focus: "Chest, arms and core", sum: "A push-up on one hand. It picks up after the archer push-up at the top of your Push-up ladder.",
    start: "You can do 3 sets of 8 archer push-ups each side.",
    safety: ["Feet wide apart for balance, hips square to the floor.", "Keep your shoulder pulled down and back, not shrugged.", "Stop at any shoulder or elbow pain and go back a step."],
    steps: [
      { n: "Archer push-up", how: "Hands wide. Lower toward one hand while the other arm stays nearly straight. This is the top step of your Push-up ladder.", sets: "3 sets of 5 to 8 each side", pass: "3 sets of 8 each side", demo: "pushArcher", tips: ["Most weight on the bending arm", "Straight arm stays on the floor", "Hips square"] },
      { n: "One-arm incline push-up on a bed edge", how: "One hand on the edge of your bed, or a sturdy chair pushed back against a wall, feet wide, other hand behind your back. Lower your chest to the edge and push up.", sets: "3 sets of 5 to 8 each side", pass: "3 sets of 8 each side", demo: "pushInc", tips: ["Feet wide apart", "Hand under your chest, not your shoulder", "Don't twist your hips"] },
      { n: "One-arm incline push-up, lower", how: "Same move with your hand on something lower, like a step or a low stool.", sets: "3 sets of 4 to 6 each side", pass: "3 sets of 6 each side", demo: "pushLow", tips: ["Lower surface means more weight on your hand", "Squeeze glutes and stomach", "Slow on the way down"] },
      { n: "One-arm negative", how: "On the floor, lower yourself on one arm over 4 seconds, then put the other hand down to push back up.", sets: "3 sets of 3 to 5 each side", pass: "3 sets of 5 each side, 4 seconds down", demo: "pushFull", tips: ["Count 4 seconds down", "Feet wide", "Chest stays square to the floor"] },
      { n: "One-arm push-up", how: "Down and up on one arm, feet wide, hips square.", sets: "3 sets of 1 to 5 each side", pass: "Goal: 3 sets of 3 each side, then 5", demo: "pushFull", tips: ["Hand under your chest", "Whole body tight", "Same reps on both sides"] }
    ]}
];
if (typeof module !== "undefined") module.exports = { SKILLS };
