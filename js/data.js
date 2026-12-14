// IRONFORGE seed data. Copied into localStorage on first run so admin CRUD can edit it.
const SEED = {
  plans: [
    {id:"basic", name:"Basic", price:29, duration:"1 month", facilities:["Main floor access","Locker room"], benefits:["Free fitness assessment","1 group class / week"], limits:["No pool & sauna","No personal training"]},
    {id:"standard", name:"Standard", price:49, duration:"1 month", facilities:["Main floor","Cardio zone","Locker room"], benefits:["4 group classes / week","Body composition scan monthly"], limits:["No personal training","No guest passes"]},
    {id:"premium", name:"Premium", price:79, duration:"3 months", facilities:["All zones","Pool & sauna","Locker room"], benefits:["2 PT sessions / month","Nutrition consult","Guest pass x2"], limits:["No VIP lounge"]},
    {id:"vip", name:"VIP", price:129, duration:"6 months", facilities:["Everything + VIP lounge","Private studio"], benefits:["8 PT sessions / month","Custom nutrition plan","24/7 access","Free merch pack"], limits:["Fair-use booking policy"]}
  ],
  programs: [
    {id:"muscle-building", name:"Muscle Building", difficulty:"Intermediate", duration:"12 weeks", desc:"Hypertrophy-focused split hitting every muscle twice weekly with progressive overload and volume tracking.", focus:"Hypertrophy", days:"5 days / week"},
    {id:"weight-loss", name:"Weight Loss", difficulty:"Beginner", duration:"8 weeks", desc:"Metabolic circuits plus steady-state cardio and a coached calorie deficit for sustainable fat loss.", focus:"Fat loss", days:"4 days / week"},
    {id:"strength", name:"Strength", difficulty:"Intermediate", duration:"10 weeks", desc:"Barbell-first programming around squat, bench, deadlift and press with periodised percentages.", focus:"Max strength", days:"4 days / week"},
    {id:"bodybuilding", name:"Bodybuilding", difficulty:"Advanced", duration:"16 weeks", desc:"Classic physique training: high-volume splits, mind-muscle focus and peak-week conditioning.", focus:"Physique", days:"6 days / week"},
    {id:"cardio", name:"Cardio Engine", difficulty:"Beginner", duration:"6 weeks", desc:"Build an aerobic base with intervals, rowing, cycling and paced runs.", focus:"Endurance", days:"3 days / week"},
    {id:"fat-burning", name:"Fat Burning", difficulty:"Intermediate", duration:"8 weeks", desc:"HIIT + strength hybrids designed to torch calories while keeping muscle.", focus:"Conditioning", days:"5 days / week"},
    {id:"beginner", name:"Beginner Foundations", difficulty:"Beginner", duration:"4 weeks", desc:"Learn the big lifts, gym etiquette and a sustainable routine with a coach beside you.", focus:"Fundamentals", days:"3 days / week"},
    {id:"advanced", name:"Advanced Performance", difficulty:"Advanced", duration:"12 weeks", desc:"Athletic power, speed and strength block periodisation for experienced lifters.", focus:"Performance", days:"5 days / week"}
  ],
  trainers: [
    {id:"t1", name:"Marcus Steel", spec:"Powerlifting & Strength", exp:12, quals:"NSCA-CSCS, IPF coach", bio:"Former national-level powerlifter who has coached 30+ lifters to competition podiums.", avail:"Mon–Fri 6:00–14:00"},
    {id:"t2", name:"Ava Cortez", spec:"Bodybuilding & Physique", exp:9, quals:"IFBB coaching cert, BSc Sport Sci", bio:"Preps athletes for stage — posing, conditioning and peak-week mastery.", avail:"Mon–Sat 9:00–17:00"},
    {id:"t3", name:"Dre Okafor", spec:"Fat Loss & Conditioning", exp:7, quals:"ACE-CPT, Precision Nutrition L1", bio:"Turns cardio-haters into engine owners with smart HIIT and habit coaching.", avail:"Tue–Sun 7:00–15:00"},
    {id:"t4", name:"Lena Volkov", spec:"Mobility & Rehab", exp:11, quals:"DPT, FRCms", bio:"Rebuilds shoulders, hips and backs so you can lift pain-free for decades.", avail:"Mon–Thu 10:00–18:00"},
    {id:"t5", name:"Sam Reyes", spec:"Beginner Foundations", exp:5, quals:"NASM-CPT", bio:"Patient, technical coach — the person who teaches your first squat.", avail:"Daily 6:00–12:00"},
    {id:"t6", name:"Yuki Tanaka", spec:"Olympic Weightlifting", exp:10, quals:"USAW L2", bio:"Snatch and clean & jerk specialist. Bar speed is a language and she is fluent.", avail:"Wed–Sun 8:00–16:00"}
  ],
  exercises: [
    {id:"e1",name:"Barbell Bench Press",group:"chest",muscle:"Pectorals",sets:"4 x 6-8",diff:"Intermediate",equip:"Barbell + bench",steps:"Retract shoulder blades, lower bar to mid-chest, drive up and slightly back."},
    {id:"e2",name:"Incline Dumbbell Press",group:"chest",muscle:"Upper chest",sets:"3 x 8-12",diff:"Beginner",equip:"Dumbbells",steps:"Set bench to 30°, press dumbbells up and slightly together, control the negative."},
    {id:"e3",name:"Cable Fly",group:"chest",muscle:"Pectorals",sets:"3 x 12-15",diff:"Beginner",equip:"Cable station",steps:"Slight forward lean, sweep handles in an arc, squeeze at midline."},
    {id:"e4",name:"Deadlift",group:"back",muscle:"Erectors, lats, glutes",sets:"4 x 3-5",diff:"Advanced",equip:"Barbell",steps:"Brace hard, push floor away, keep bar close, finish tall. Reset every rep."},
    {id:"e5",name:"Pull-Up",group:"back",muscle:"Lats",sets:"4 x 6-10",diff:"Intermediate",equip:"Bar",steps:"Dead hang, pull elbows to ribs, chin over bar, lower under control."},
    {id:"e6",name:"Barbell Row",group:"back",muscle:"Mid-back",sets:"4 x 8-10",diff:"Intermediate",equip:"Barbell",steps:"Hinge to ~45°, row to lower ribs, no torso bounce."},
    {id:"e7",name:"Overhead Press",group:"shoulders",muscle:"Deltoids",sets:"4 x 5-8",diff:"Intermediate",equip:"Barbell",steps:"Brace core, press bar overhead, finish with biceps by ears."},
    {id:"e8",name:"Lateral Raise",group:"shoulders",muscle:"Side delts",sets:"3 x 12-15",diff:"Beginner",equip:"Dumbbells",steps:"Lead with elbows, raise to shoulder height, no shrugging."},
    {id:"e9",name:"Face Pull",group:"shoulders",muscle:"Rear delts",sets:"3 x 15",diff:"Beginner",equip:"Cable + rope",steps:"Pull rope to forehead, externally rotate, pause 1s."},
    {id:"e10",name:"Barbell Curl",group:"biceps",muscle:"Biceps",sets:"3 x 8-12",diff:"Beginner",equip:"Barbell",steps:"Elbows pinned to sides, curl without swinging, full stretch at bottom."},
    {id:"e11",name:"Hammer Curl",group:"biceps",muscle:"Brachialis",sets:"3 x 10-12",diff:"Beginner",equip:"Dumbbells",steps:"Neutral grip, curl to shoulder, control down."},
    {id:"e12",name:"Cable Triceps Pushdown",group:"triceps",muscle:"Triceps",sets:"3 x 12-15",diff:"Beginner",equip:"Cable",steps:"Elbows locked at sides, extend fully, squeeze."},
    {id:"e13",name:"Skull Crusher",group:"triceps",muscle:"Triceps",sets:"3 x 10-12",diff:"Intermediate",equip:"EZ bar",steps:"Lower bar to forehead keeping elbows stacked, extend back up."},
    {id:"e14",name:"Back Squat",group:"legs",muscle:"Quads, glutes",sets:"5 x 5",diff:"Advanced",equip:"Barbell + rack",steps:"Brace, sit between hips, knees track toes, hit depth, drive up."},
    {id:"e15",name:"Romanian Deadlift",group:"legs",muscle:"Hamstrings",sets:"3 x 8-10",diff:"Intermediate",equip:"Barbell",steps:"Push hips back, bar slides down thighs, feel hamstring stretch, stand tall."},
    {id:"e16",name:"Leg Press",group:"legs",muscle:"Quads",sets:"3 x 10-12",diff:"Beginner",equip:"Leg press",steps:"Feet shoulder-width, lower to 90°, press without locking hard."},
    {id:"e17",name:"Walking Lunge",group:"legs",muscle:"Quads, glutes",sets:"3 x 20 steps",diff:"Beginner",equip:"Dumbbells",steps:"Long stride, back knee to floor, torso tall, drive through front heel."},
    {id:"e18",name:"Hanging Leg Raise",group:"abs",muscle:"Lower abs",sets:"3 x 10-15",diff:"Intermediate",equip:"Bar",steps:"Hang tall, raise legs to bar without swinging, lower slowly."},
    {id:"e19",name:"Cable Crunch",group:"abs",muscle:"Rectus abdominis",sets:"3 x 15",diff:"Beginner",equip:"Cable",steps:"Kneel, crunch ribs to hips, keep hips still."},
    {id:"e20",name:"Plank",group:"abs",muscle:"Core",sets:"3 x 45s",diff:"Beginner",equip:"Mat",steps:"Straight line ear-to-ankle, squeeze glutes, breathe."},
    {id:"e21",name:"Rowing Intervals",group:"cardio",muscle:"Full body",sets:"6 x 500m",diff:"Intermediate",equip:"Rower",steps:"Legs-hips-arms on the drive, reverse on recovery, hold 2:00/500m pace."},
    {id:"e22",name:"Assault Bike Sprints",group:"cardio",muscle:"Full body",sets:"10 x 20s on / 40s off",diff:"Advanced",equip:"Assault bike",steps:"All-out 20s efforts, easy spin recovery, keep cadence high."},
    {id:"e23",name:"Incline Treadmill Walk",group:"cardio",muscle:"Legs",sets:"30 min",diff:"Beginner",equip:"Treadmill",steps:"12% incline, 5 km/h, upright posture, no holding rails."},
    {id:"e24",name:"Jump Rope",group:"cardio",muscle:"Calves",sets:"5 x 2 min",diff:"Beginner",equip:"Rope",steps:"Wrists spin the rope, small hops, land soft."}
  ],
  classes: [
    {id:"c1",name:"Sunrise Strength",cat:"strength",trainer:"Marcus Steel",when:"Mon/Wed/Fri 07:00",dur:60,cap:16},
    {id:"c2",name:"Power Yoga Flow",cat:"yoga",trainer:"Lena Volkov",when:"Tue/Thu 18:30",dur:60,cap:20},
    {id:"c3",name:"HIIT Inferno",cat:"cardio",trainer:"Dre Okafor",when:"Tue/Thu 07:00",dur:45,cap:18},
    {id:"c4",name:"Olympic Lifting Club",cat:"strength",trainer:"Yuki Tanaka",when:"Sat 10:00",dur:90,cap:10},
    {id:"c5",name:"Spin & Burn",cat:"cardio",trainer:"Dre Okafor",when:"Mon/Wed 19:00",dur:45,cap:22},
    {id:"c6",name:"Core & Mobility",cat:"yoga",trainer:"Lena Volkov",when:"Sat 09:00",dur:45,cap:20}
  ],
  blog: [
    {id:"b1",title:"Progressive Overload: The Only Rule That Matters",cat:"Training",date:"2025-01-12",excerpt:"If your numbers never move, neither does your body. Here is how to overload safely.",body:"Progressive overload means asking slightly more of your body each week: more weight, more reps, better technique, or less rest. Pick ONE variable at a time. A simple method is double progression: choose a rep range like 6-10, add reps each session until you hit the top, then add 2.5kg and drop back to the bottom of the range. Track every session in the IRONFORGE scheduler. What gets measured gets built. Finally, overload only works on top of sleep and food — a stalled bench is often a recovery problem, not a programming problem."},
    {id:"b2",title:"Protein Myths That Refuse to Die",cat:"Nutrition",date:"2025-01-05",excerpt:"1g per pound? Anabolic windows? Kidney damage? We sort fact from gym-bro folklore.",body:"The evidence supports roughly 1.6–2.2g of protein per kg of bodyweight for lifters — more is not harmful for healthy kidneys, just unnecessary. The 'anabolic window' is far wider than supplement ads claim: total daily protein matters most, spread over 3–5 meals with 25–40g each. Use the protein calculator on this site for your personal target, then build meals around it: eggs and Greek yogurt at breakfast, chicken or tofu at lunch, fish or lean beef at dinner, and a shake when the day gets busy."},
    {id:"b3",title:"The 5AM Lifters: Why Consistency Beats Intensity",cat:"Motivation",date:"2024-12-20",excerpt:"The best program is the one you actually show up for. A field guide to not quitting in week three.",body:"Motivation is a spark; consistency is the engine. Studies of habit formation show automaticity takes 2–3 months, so design for survival: train at the same time, pack your bag the night before, and never miss twice. Lower the bar on bad days — a 20-minute session keeps the chain alive. Our member data is blunt about it: people who book sessions in the scheduler train 2x more often than people who 'play it by ear'. Book your week on Sunday night."},
    {id:"b4",title:"Squat Depth: How Low Is Low Enough?",cat:"Training",date:"2024-12-10",excerpt:"Hip crease below knee? Anatomy, mobility and what the judges actually want.",body:"In powerlifting, the standard is hip crease below the top of the knee. For general training, squat to whatever depth you can maintain with a neutral spine and control — for most people that improves with practice, not stretching. If depth is limited, check ankle mobility first: elevated heels or a wider stance often fix it instantly. Box squats are the best teacher: squat to a box slightly below parallel, stay tight, and let the box teach you where depth lives."},
    {id:"b5",title:"Eating for Size on a Real Budget",cat:"Nutrition",date:"2024-11-28",excerpt:"You do not need steak and salmon every night. Bulk-friendly foods ranked by cost per gram of protein.",body:"Ranking by cost per 20g of protein: eggs, canned tuna, chicken thighs, cottage cheese, lentils, milk, whey, then beef. Buy frozen vegetables — they are cheaper and nutritionally identical. Cook rice and proteins in batches twice a week. A 3,000 kcal day built on eggs, rice, chicken, oats, milk and peanut butter costs a fraction of the 'influencer meal plan'. Use the calorie calculator here to set your target, then hit protein first and fill the rest with foods you enjoy."},
    {id:"b6",title:"Deload Weeks: The Rest You Keep Skipping",cat:"Training",date:"2024-11-15",excerpt:"Joints ache, sleep is trash, weights feel heavy — that is not weakness, that is data.",body:"Every 4–8 weeks of hard training, take one week at ~60% of your usual load and volume. You will not lose muscle in seven days; you will lose fatigue, which is hiding the strength you already built. Signs you need one now: grip strength dropping, resting heart rate up, irritability in the gym, bar speed dying on warm-ups. Plan deloads in advance instead of waiting for the crash. Come back the next week and watch the weights fly."}
  ],
  faqs: [
    {q:"How do I join IRONFORGE?",a:"Pick a plan on the Membership page, click Subscribe, create an account and complete checkout. Your membership activates instantly in demo mode."},
    {q:"Can I cancel my membership?",a:"Yes — monthly plans can be cancelled any time from your dashboard before the next billing date. Prepaid 3/6-month plans are non-refundable but transferable."},
    {q:"What are the opening hours?",a:"Members train 5:00–23:00 every day. VIP members get 24/7 key-fob access."},
    {q:"Do you offer personal training?",a:"Yes. Browse trainers, check availability and book directly. Premium and VIP plans include monthly PT sessions."},
    {q:"Is there a joining fee?",a:"No joining fee and no lock-in contracts on monthly plans."},
    {q:"What equipment do you have?",a:"Full free-weight floor (10 platforms), plate-loaded machines, two cardio zones, a turf lane, pool, sauna and a private VIP studio."},
    {q:"Can beginners join classes?",a:"Absolutely. Every class lists its intensity and the coach scales exercises for first-timers."},
    {q:"How do payments work?",a:"This demo records payments locally in your browser. In production, Stripe handles card payments via environment-configured keys — see the README."},
    {q:"Do you have parking?",a:"Yes, 60 free spaces under the building plus bike racks at the entrance."},
    {q:"What should I bring on my first visit?",a:"Training shoes, a towel, a water bottle and ID. We provide locks, and your free assessment includes a coach walkthrough."}
  ],
  reviews: [
    {id:"r1",name:"Jonas P.",rating:5,text:"Added 40kg to my deadlift in 6 months with Marcus. The coaching here is the real deal.",status:"approved",date:"2025-01-08"},
    {id:"r2",name:"Priya S.",rating:5,text:"Cleanest gym I have used, and the 5AM crowd is wonderfully serious. HIIT Inferno is brutal in the best way.",status:"approved",date:"2024-12-30"},
    {id:"r3",name:"Tom H.",rating:4,text:"Great equipment and atmosphere. Would love more squat racks at peak hours.",status:"approved",date:"2024-12-18"},
    {id:"r4",name:"Elena M.",rating:5,text:"Lena fixed a shoulder issue two physios missed. I am benching pain-free again.",status:"approved",date:"2024-12-02"}
  ],
  nutrition: [
    {id:"n1",name:"Muscle Gain Plan",kcal:3000,protein:180,carbs:340,fat:90,meals:["Breakfast: 4 eggs, 80g oats, banana, milk","Lunch: 200g chicken, 250g rice, vegetables","Snack: Greek yogurt + whey + nuts","Dinner: 200g beef, potatoes, salad","Before bed: cottage cheese + berries"],tips:["Eat 4–5 times daily — never skip breakfast","Weigh yourself weekly; aim for +0.25–0.5kg per month","Drink 3L water minimum"]},
    {id:"n2",name:"Weight Loss Plan",kcal:1900,protein:150,carbs:150,fat:60,meals:["Breakfast: 3-egg omelette + vegetables","Lunch: 150g chicken, large salad, olive oil","Snack: protein shake + apple","Dinner: 180g fish, roasted vegetables"],tips:["Protein and vegetables first at every meal","Aim for 0.5–1% bodyweight loss per week","10k steps daily in addition to training"]},
    {id:"n3",name:"High-Protein Maintenance",kcal:2400,protein:200,carbs:220,fat:75,meals:["Breakfast: Greek yogurt bowl + granola","Lunch: turkey wrap + cottage cheese","Snack: whey + rice cakes","Dinner: salmon, quinoa, greens"],tips:["Recomp: build muscle while holding weight","Keep protein at 2g/kg bodyweight","Sleep 7–9h — recovery is a nutrient"]}
  ],
  facilities: [
    {name:"Free-Weight Floor",desc:"10 lifting platforms, competition bars, calibrated plates and 6 squat racks."},
    {name:"Cardio Zone",desc:"Rowers, assault bikes, curved treadmills and ski ergs with live pace displays."},
    {name:"Pool & Sauna",desc:"25m lap pool, contrast showers and a 90° sauna for recovery days."},
    {name:"Turf & Sled Lane",desc:"30m turf lane with sleds, ropes, yoke and plyo boxes."},
    {name:"Private Studio",desc:"VIP-only studio with full kit for coached 1-on-1 sessions."},
    {name:"Recovery Lab",desc:"Compression boots, percussion therapy and body-composition scanning."}
  ]
};