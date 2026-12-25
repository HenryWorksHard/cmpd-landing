// The free starter guides, one per program.
//
// Each guide is the opening exercises of a paid program, taken from week one
// of that program in the app: the same exercises, the same doses, the same
// coaching notes. That is the whole idea. The guide is a real start, and the
// program is what comes after it: the load, the range and the progression,
// stepped up week by week. Nothing past week one belongs in here.
//
// Written as training, not treatment, the same as program-content.ts. The
// guides do not diagnose anything and do not promise to fix anything.
//
// Keys are program ids from programs.ts, so a guide always points at the
// program it came from. `keyword` is the word people comment on Instagram to
// get it sent to them.
//
// VIDEO SLOTS. Each exercise has one, silent until the file exists:
//   /media/guide-<id>-<n>.mp4   n = 1 to 4, in the order below
// Drop a file in and it appears. Nothing to change here.
//
// Eddy reviews every word of this before it goes live.

export type GuideExercise = {
  name: string;
  /** Sets and reps, in words. */
  dose: string;
  /** Two or three cues, in the order you do them. */
  how: string[];
  /** One line on why it is in here. */
  why: string;
  /** Picture: /guides/exercises/<image>.webp, the position with the working muscle lit. */
  image: string;
  /** Where you should feel it, matching the lit muscle in the picture. */
  feel: string;
};

export type Guide = {
  /** The word to comment on Instagram. */
  keyword: string;
  /** The guide's name, e.g. "The knee starter". */
  title: string;
  /** What the follow-up emails are about, e.g. "stronger knees". */
  topic: string;
  /** The opt-in page headline. */
  headline: string;
  /** One or two sentences under the guide's heading. */
  intro: string;
  exercises: GuideExercise[];
  /** How often, and for how long, before it is time for more. */
  howOften: string;
  /** What the program does from here. The pitch, kept honest. */
  next: string;
};

// Every guide carries the same pain rule. It is the rule the programs use,
// word for word in meaning, so nothing changes when someone buys.
export const PAIN_RULE =
  'Some discomfort is fine. Up to about 4 out of 10 during a set is acceptable, as long as it settles within 24 hours and is no worse the next morning. If it is worse, drop the load or shorten the range and build back from there.';

export const STOP_RULE =
  'Stop and get it looked at if you get sharp pain, the joint gives way, or you feel numbness or pins and needles.';

const BRIDGE: GuideExercise = {
  name: 'Glute bridge',
  image: 'glute-bridge',
  feel: 'Your glutes, not your lower back.',
  dose: '3 sets of 12 to 15',
  how: [
    'Lie on your back, knees bent, feet flat and hip-width apart.',
    'Squeeze your glutes and lift your hips until there is a straight line from your knees to your shoulders.',
    'Push through your heels. You should feel it in your glutes, not your lower back.',
  ],
  why: 'Strong glutes take load off the knees and the lower back every time you stand, bend and lift.',
};

const CLAMSHELL: GuideExercise = {
  name: 'Clamshell',
  image: 'clamshell',
  feel: 'The side of your hip, under your hand.',
  dose: '3 sets of 15 each side',
  how: [
    'Lie on your side, knees bent, heels together.',
    'Keep your heels together and open your top knee like a book, without rolling your hips back.',
    'Pause at the top and lower it slowly.',
  ],
  why: 'Trains the side of the hip, which controls where your knee goes when you put weight through it.',
};

export const GUIDES: Record<string, Guide> = {
  knee: {
    keyword: 'KNEE',
    title: 'The knee starter',
    topic: 'stronger knees',
    headline: 'Four exercises to start building stronger knees',
    intro:
      'These are the first exercises from Knee Strength. Enough to get the knee working again, not so much that it complains.',
    exercises: [
      {
        name: 'Wall sit',
        image: 'wall-sit',
        feel: 'The front of your thighs.',
        dose: '4 holds of 30 seconds',
        how: [
          'Back flat on the wall, feet about a step out in front of you.',
          'Slide down to whatever knee angle is comfortable. Deeper is not the goal yet.',
          'This should ease the knee, not provoke it. If it bites, come up higher.',
        ],
        why: 'A hold works the quads without moving the joint, the gentlest way to start loading a knee.',
      },
      {
        name: 'Terminal knee extension with a band',
        image: 'terminal-knee-extension',
        feel: 'The front of your thigh, just above the knee.',
        dose: '3 sets of 15',
        how: [
          'Loop a band behind your knee and anchor it in front of you at knee height.',
          'Start with the knee slightly bent, then straighten it hard against the band.',
          'The work is in the last few degrees. Squeeze your quad at the top for a second.',
        ],
        why: 'Fully straightening the knee is often the first thing to go. This trains exactly that.',
      },
      {
        name: 'Leg extension',
        image: 'leg-extension',
        feel: 'The front of your thighs.',
        dose: '3 sets of 15, light',
        how: [
          'Pick a weight you could do about 3 more reps with at the end of each set.',
          'Use only the range that feels fine. Partial range counts.',
          'Take 3 seconds to lower every rep.',
        ],
        why: 'Loads the quads on their own, so the rest of you cannot help them out.',
      },
      CLAMSHELL,
    ],
    howOften:
      'Twice a week, with at least two days between, for two weeks. Rest about a minute between sets.',
    next:
      'These four are the start of week one, not the whole thing. In two weeks they will feel easy, and that is where most people either stop or guess. Knee Strength takes it from there: depth coming back on a schedule, hamstrings and calves trained properly, and single-leg work added as control holds, every session laid out in the CMPD app.',
  },

  shoulder: {
    keyword: 'SHOULDER',
    title: 'The shoulder starter',
    topic: 'stronger shoulders',
    headline: 'Four exercises to start building stronger shoulders',
    intro:
      'These are the first exercises from Shoulder Strength. They work the small muscles that hold the joint together, before any pressing comes back.',
    exercises: [
      {
        name: 'Wall external rotation hold',
        image: 'wall-external-rotation-hold',
        feel: 'The back of your shoulder.',
        dose: '4 holds of 30 seconds, at about 70% effort',
        how: [
          'Stand side-on to a wall, elbow bent to 90 degrees and tucked into your side.',
          'Press the back of your wrist into the wall, as if turning your forearm outwards. Nothing moves.',
          'About 70% effort. It should ease the shoulder, not stir it up.',
        ],
        why: 'Works the rotator cuff with no movement at all, the gentlest way to start a shoulder working again.',
      },
      {
        name: 'Side-lying external rotation',
        image: 'side-lying-external-rotation',
        feel: 'The back of your shoulder.',
        dose: '3 sets of 12 to 15, very light',
        how: [
          'Lie on your side, top elbow tucked into your ribs and bent to 90 degrees. A rolled towel under the elbow helps.',
          'Rotate your forearm up, keeping the elbow pinned. Small range.',
          'Very light dumbbell. Finish each set with about 3 reps left in you.',
        ],
        why: 'The cuff keeps the ball centred in the socket. Here it gets trained on purpose rather than hoped for.',
      },
      {
        name: 'Scapula push-up',
        image: 'scapula-push-up',
        feel: 'Under your armpit, along the side of your ribs.',
        dose: '3 sets of 12',
        how: [
          'Start in a push-up position, or on your knees.',
          'Keep your elbows locked. Let your chest sink between your shoulder blades, then push the floor away.',
          'Only the shoulder blades move.',
        ],
        why: 'Trains the muscle that holds your shoulder blade against your ribs, the base every press sits on.',
      },
      {
        name: 'Wall slide',
        image: 'wall-slide',
        feel: 'Around your shoulder blades and the backs of your shoulders.',
        dose: '3 sets of 10',
        how: [
          'Stand with your back to a wall, forearms and the backs of your hands against it.',
          'Slide your arms up, keeping contact with the wall.',
          'Stop where your lower back wants to arch or your hands want to leave the wall. That is your range for now.',
        ],
        why: 'Gets the arm overhead with the shoulder blade doing its job, rather than your lower back covering for it.',
      },
    ],
    howOften:
      'Twice a week, with at least two days between, for two weeks. Rest about a minute between sets.',
    next:
      'These four are the start of week one, not the whole thing. Once the cuff and shoulder blade are doing their job, the shoulder is ready for load, and that is where guessing goes wrong. Shoulder Strength takes it from there: pressing rebuilt in order from supported angles to free weights, pulling matched to pressing, and cuff work every session, all laid out in the CMPD app.',
  },

  'lower-back': {
    keyword: 'BACK',
    title: 'The lower back starter',
    topic: 'a stronger lower back',
    headline: 'Four exercises to start building a stronger lower back',
    intro:
      'These are the first exercises from Lower Back Strength. They build the endurance that lets your trunk hold still under load, which is what a back needs before any heavy lifting.',
    exercises: [
      {
        name: 'Curl-up',
        image: 'curl-up',
        feel: 'Your stomach muscles, not your neck.',
        dose: '3 sets of 8, holding each for 5 seconds',
        how: [
          'Lie on your back with one knee bent and one leg straight, hands under the small of your back.',
          'Brace lightly, then lift your head and shoulders just off the floor. Keep your neck still.',
          'Hold for 5 seconds. Swap the bent knee halfway through each set.',
        ],
        why: 'Builds trunk endurance without bending your lower back over and over, the way a sit-up does.',
      },
      {
        name: 'Bird dog',
        image: 'bird-dog',
        feel: 'Along your spine and in the glute of the leg you lift.',
        dose: '3 sets of 8 each side, holding each for 5 seconds',
        how: [
          'On your hands and knees, back flat.',
          'Reach one arm forward and the opposite leg back. Long, not high.',
          'Hold for 5 seconds with your hips level, then swap.',
        ],
        why: 'Teaches your back to stay still while your arms and legs move, which is most of what it does all day.',
      },
      {
        name: 'Side plank',
        image: 'side-plank',
        feel: 'The side of your waist, on the bottom side.',
        dose: '3 holds of 20 seconds each side',
        how: [
          'On your side, elbow under your shoulder, body in one straight line.',
          'Lift your hips and hold.',
          'Do it from your knees if the full version is too much.',
        ],
        why: 'The sides of your trunk get trained least and matter most when you carry or lift with one hand.',
      },
      BRIDGE,
    ],
    howOften:
      'Twice a week, with at least two days between, for two weeks. Rest about a minute between sets.',
    next:
      'These four are the start of week one, not the whole thing. A back gets strong by handling load, and these are what make it ready for that. Lower Back Strength takes it from there: bracing under load, hinging from the floor up, and carries progressed week by week, every session laid out in the CMPD app.',
  },

  hip: {
    keyword: 'HIP',
    title: 'The hip starter',
    topic: 'stronger hips',
    headline: 'Four exercises to start building stronger hips',
    intro:
      'These are the first exercises from Hip & Glute Strength. They start with a hold and build to movement, in the order the side of the hip responds best to.',
    exercises: [
      {
        name: 'Wall press',
        image: 'wall-press',
        feel: 'The side of the hip you stand on.',
        dose: '4 holds of 30 seconds, at about 70% effort',
        how: [
          'Stand side-on to a wall, about a foot away.',
          'Lift the knee nearest the wall to hip height and press the outside of it into the wall. Nothing moves.',
          'About 70% effort. It should settle the hip, not stir it up. Swap sides each hold.',
        ],
        why: 'A hold gets the side of the hip working with no movement, the gentlest way to start.',
      },
      {
        name: 'Side-lying hip raise',
        image: 'side-lying-hip-raise',
        feel: 'The side of your top hip.',
        dose: '3 sets of 12 each side',
        how: [
          'Lie on your side, bottom knee bent, top leg straight.',
          'Lift the top leg, leading with your heel.',
          'Do not roll your hips back. Lower it slowly.',
        ],
        why: 'Works the side of the hip through range, the next step after the hold.',
      },
      CLAMSHELL,
      BRIDGE,
    ],
    howOften:
      'Twice a week, with at least two days between, for two weeks. Rest about a minute between sets.',
    next:
      'These four are the start of week one, not the whole thing. Hips respond to load through range, and these get them ready for it. Hip & Glute Strength takes it from there: loaded hinging, single-leg strength and deep positions rebuilt under load, every session laid out in the CMPD app.',
  },

  neck: {
    keyword: 'NECK',
    title: 'The neck starter',
    topic: 'a stronger neck and upper back',
    headline: 'Four exercises for a stronger neck and upper back',
    intro:
      'These are the first exercises from Neck & Upper Back Strength. Gentle, direct work for the muscles that hold your head and shoulder blades where they belong.',
    exercises: [
      {
        name: 'Chin nod',
        image: 'chin-nod',
        feel: 'Deep at the front of your neck. Light, never a strain.',
        dose: '3 sets of 10, holding each for 5 seconds',
        how: [
          'Lie on your back, knees bent, head resting on the floor.',
          'Gently nod, as if saying yes to a small question. The back of your neck lengthens.',
          'Hold for 5 seconds. Keep your jaw relaxed.',
        ],
        why: 'Trains the deep muscles at the front of the neck, which hold your head up and are usually the weakest link.',
      },
      {
        name: 'Band pull-apart',
        image: 'band-pull-apart',
        feel: 'Between your shoulder blades.',
        dose: '3 sets of 15',
        how: [
          'Hold a light band at shoulder height, arms straight, hands shoulder-width apart.',
          'Pull the band apart until it reaches your chest, squeezing your shoulder blades together.',
          'Control it back. Keep your shoulders down, away from your ears.',
        ],
        why: 'Works the upper back, the part a desk day asks nothing of.',
      },
      {
        name: 'Y raise, lying face down',
        image: 'y-raise',
        feel: 'Below and between your shoulder blades.',
        dose: '3 sets of 12',
        how: [
          'Lie face down, arms overhead in a Y shape, thumbs up.',
          'Lift your arms off the floor by drawing your shoulder blades down and back.',
          'A small lift and a slow lower. No weight needed yet.',
        ],
        why: 'Trains the lower part of the shoulder blade muscles, which pull your shoulders back down from your ears.',
      },
      {
        name: 'Wall angel',
        image: 'wall-angel',
        feel: 'Your upper back and the backs of your shoulders.',
        dose: '3 sets of 10',
        how: [
          'Back against a wall, feet a little out from it, arms against the wall in a goalpost shape.',
          'Slide your arms up and down, keeping your lower back flat on the wall.',
          'Only go as high as your back stays flat.',
        ],
        why: 'Puts the neck, shoulder blades and upper back to work together, the way they have to all day.',
      },
    ],
    howOften:
      'Twice a week, with at least two days between, for two weeks. Rest about a minute between sets.',
    next:
      'These four are the start of week one, not the whole thing. Most people feel a difference quickly, and then stop before it lasts. Neck & Upper Back Strength takes it from there: direct neck work loaded gently, rowing at the volume it actually takes, and the shoulder work that supports it, every session laid out in the CMPD app.',
  },

  return: {
    keyword: 'RETURN',
    title: 'The comeback starter',
    topic: 'getting back into training',
    headline: 'Four exercises to start your comeback the right way',
    intro:
      'These are the first exercises from Return to Training. They will feel too easy. That is the point: your strength comes back faster than your tendons and joints adapt, and that gap is where comebacks go wrong.',
    exercises: [
      {
        name: 'Goblet squat',
        image: 'goblet-squat',
        feel: 'The front of your thighs and your glutes.',
        dose: '3 sets of 10, very light',
        how: [
          'Hold a light dumbbell at your chest, feet a little wider than your hips.',
          'Sit down between your heels as deep as is comfortable, chest up.',
          'Finish each set with about 4 reps left in you. This is about the pattern, not effort.',
        ],
        why: 'Grooves the squat before it carries real weight again.',
      },
      {
        name: 'Romanian deadlift',
        image: 'romanian-deadlift',
        feel: 'The backs of your thighs and your glutes.',
        dose: '3 sets of 10, light',
        how: [
          'Hold light dumbbells in front of your thighs, knees soft.',
          'Push your hips back and slide the weights down your legs until you feel your hamstrings.',
          'Keep your back flat. Stand up by driving your hips forward.',
        ],
        why: 'Own the hinge before you load it. This is where most comebacks come unstuck.',
      },
      {
        name: 'Dead bug',
        image: 'dead-bug',
        feel: 'Your stomach muscles, with your lower back staying flat.',
        dose: '3 sets of 8 each side',
        how: [
          'On your back, arms up, hips and knees bent to 90 degrees.',
          'Lower one arm and the opposite leg towards the floor without your lower back lifting.',
          'Bring them back and swap. Slowly.',
        ],
        why: 'Trunk control with your arms and legs moving, the base for everything else.',
      },
      {
        name: 'Farmers walk',
        image: 'farmers-walk',
        feel: 'Your grip, the tops of your shoulders and your trunk.',
        dose: '3 walks of 30 seconds',
        how: [
          'Pick up a dumbbell in each hand, a weight you could carry for longer.',
          'Walk tall, shoulders down, short steps.',
          'Set them down with a flat back.',
        ],
        why: 'Works your whole body at once, builds grip, and is hard to do badly.',
      },
    ],
    howOften:
      'Twice a week, with at least two days between, for two weeks. Rest about a minute between sets.',
    next:
      'These four are the start of week one, not the whole thing. The hard part of a comeback is not starting, it is pacing the next twelve weeks so you are still going in week ten. Return to Training does that for you: full body from day one, with load and volume stepping up on a schedule rather than on how good you feel that morning, every session laid out in the CMPD app.',
  },
};

export const guideFor = (id: string): Guide | null => GUIDES[id] ?? null;
