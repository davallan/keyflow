export interface Lesson {
  id: string;
  phase: string;
  title: string;
  subtitle: string;
  focusKeys: string[];
  prompts: string[];
}

export const LESSONS: Lesson[] = [
  // Phase 1: Home Row Foundation
  {
    id: 'home-fj',
    phase: 'Home Row',
    title: '1. Anchors: F & J',
    subtitle: 'Feel the tactile bumps with your index fingers and use your thumb for Space',
    focusKeys: ['f', 'j'],
    prompts: [
      'fff jjj fff jjj fjf jfj',
      'ff jj fj jf ffj jjf fjj jff',
      'fjf jfj fff jjj fj jf fjf jfj',
      'fff jjj ff jj fjf jfj fjj jff fj jf',
    ],
  },
  {
    id: 'home-dk',
    phase: 'Home Row',
    title: '2. Middle: D & K',
    subtitle: 'Keep index fingers anchored on F and J while adding D and K',
    focusKeys: ['d', 'k'],
    prompts: [
      'ddd kkk ddd kkk dkd kdk',
      'df jk fd kj dfk jkd fdk kdf',
      'dfj kjd fjd kdf ddd kkk fj dk',
      'fd kj df jk fjdk kdfj dkf jfd fdk jkd',
    ],
  },
  {
    id: 'home-sl',
    phase: 'Home Row',
    title: '3. Ring: S & L',
    subtitle: 'Extend outward to your ring fingers on S and L',
    focusKeys: ['s', 'l'],
    prompts: [
      'sss lll sss lll sls lsl',
      'sdf jkl fds lkj sdl kjs',
      'sld kjf sld kjf fls jds lks',
      'lsd kjf sdl fjk lks jds fsl jdl sld kjf',
    ],
  },
  {
    id: 'home-a-semi',
    phase: 'Home Row',
    title: '4. Pinkies: A & ;',
    subtitle: 'Complete the home row with your pinkies on A and semicolon',
    focusKeys: ['a', ';'],
    prompts: [
      'aaa ;;; aaa ;;; a;a ;a;',
      'asdf jkl; fdsa ;lkj asdf jkl;',
      'a; s; d; f; j; k; l; asdf jkl;',
      'asdf jkl; asdf ;lkj fdsa jkl; a;sl dkfj',
    ],
  },
  {
    id: 'home-words',
    phase: 'Home Row',
    title: '5. Home Row Words',
    subtitle: 'Build smooth word rhythm using only the 8 core home-row keys',
    focusKeys: ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'],
    prompts: [
      'ask dad; lad fall; sad salad; all falls; a flask;',
      'a sad lad asks dad; all salads fall; a flask falls;',
      'dad asks a lad; fall salad; a lass adds a dash;',
      'all lads ask dad; a sad lass falls; flasks fall; ask all;',
    ],
  },
  {
    id: 'home-gh',
    phase: 'Home Row',
    title: '6. Reaches: G & H',
    subtitle: 'Reach inward with your index fingers for G and H, then spring back',
    focusKeys: ['g', 'h'],
    prompts: [
      'fgf jhj fgf jhj ggg hhh gfh hgf',
      'glad half dash gash lash hall shall flash',
      'a glad lad had a half glass; she had a flask;',
      'ash and oak; a half salad; glad lads dash; flash a light;',
    ],
  },
  {
    id: 'home-mastery',
    phase: 'Home Row',
    title: '7. Home Row Mastery',
    subtitle: 'Extended home-row phrases to cement finger independence',
    focusKeys: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'],
    prompts: [
      'a glad lass had a half glass; dad had a dash of salad;',
      'all lads shall dash; a flash falls; half a hall is glad;',
      'ask a glad lad; she had a flask; glass falls; hall flags;',
      'dad shall ask all lads; half a salad; glad hands flash;',
    ],
  },

  // Phase 2: Top Row
  {
    id: 'top-ei',
    phase: 'Top Row',
    title: '8. Top: E & I',
    subtitle: 'Reach up with your middle fingers from D to E and from K to I',
    focusKeys: ['e', 'i'],
    prompts: [
      'ded kik ded kik eee iii dei kie',
      'die lie side like file slide hide glide',
      'del kel fid kid sed lid ake ike',
      'she likes a safe hike; he sees a red leaf;',
    ],
  },
  {
    id: 'top-ei-words',
    phase: 'Top Row',
    title: '9. Top: E & I Words',
    subtitle: 'Longer word chains combining E and I with all home-row keys',
    focusKeys: ['e', 'i'],
    prompts: [
      'like a leaf; hide a file; slide a side dish; feel alive;',
      'she leads a lively class; he deals a fine skill; kids giggle;',
      'ideal fields lie ahead; safe sails glide; half a mile lies still;',
      'a skilled aide sees all details; she feels glad as life settles;',
    ],
  },
  {
    id: 'top-ru',
    phase: 'Top Row',
    title: '10. Top: R & U',
    subtitle: 'Reach straight up with your index fingers to R and U',
    focusKeys: ['r', 'u'],
    prompts: [
      'frf juj frf juj rrr uuu fru jur',
      'fur rug sure rule user true dusk rush',
      'four dark rugs; her red umbrella; clear blue skies;',
      'a true ruler reads four full rules; dark furs lure us here;',
    ],
  },
  {
    id: 'top-ty',
    phase: 'Top Row',
    title: '11. Top: T & Y',
    subtitle: 'Stretch your index fingers up and inward for T and Y',
    focusKeys: ['t', 'y'],
    prompts: [
      'ftf jyj ftf jyj ttt yyy fty jyt',
      'try yet stay they style dusty flight',
      'they try to stay steady; early light fills the yard;',
      'yesterday they stayed late; thirty steady steps take you far;',
    ],
  },
  {
    id: 'top-mid-index-flow',
    phase: 'Top Row',
    title: '12. Top: E, I, R, U, T & Y',
    subtitle: 'Extended fluency drills for all middle and index top-row reaches',
    focusKeys: ['e', 'i', 'r', 'u', 't', 'y'],
    prompts: [
      'true grit builds steady skill; just try thirty quiet drills daily;',
      'they see three red kites rise high; fresh air feels truly great;',
      'ready eyes guide swift fingers; little errors fade as you relax;',
      'trust the rhythm; keep your wrists light; every letter has its key;',
    ],
  },
  {
    id: 'top-wo',
    phase: 'Top Row',
    title: '13. Top: W & O',
    subtitle: 'Reach up with your ring fingers from S to W and from L to O',
    focusKeys: ['w', 'o'],
    prompts: [
      'sws lol sws lol www ooo swo low',
      'word work slow flow wool grow wood',
      'two owls follow low clouds out toward the woods;',
      'slow steady work grows solid roots; woodsmoke floats over the road;',
    ],
  },
  {
    id: 'top-qp',
    phase: 'Top Row',
    title: '14. Top: Q & P',
    subtitle: 'Reach up with your pinkies for Q and P to finish the top row',
    focusKeys: ['q', 'p'],
    prompts: [
      'aqa ;p; aqa ;p; qqq ppp aqu ;po',
      'quip quiet power paper equip apple',
      'we type our quiet report with pure joy and steady speed;',
      'please equip the quiet studio with crisp paper; proper posture helps;',
    ],
  },
  {
    id: 'top-mastery',
    phase: 'Top Row',
    title: '15. Top & Home Mastery',
    subtitle: 'Longer multi-clause sentences using the full top and home rows',
    focusKeys: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    prompts: [
      'quietly we write clear reports; people read every word with delight;',
      'our team works with steady purpose; true quality takes patient effort;',
      'your fingers glide across the keys like water flowing down a quiet creek;',
      'practice daily without rushing; solid speed follows pure accuracy every time;',
    ],
  },

  // Phase 3: Bottom Row
  {
    id: 'bottom-vbnm',
    phase: 'Bottom Row',
    title: '16. Bottom: V, B, N & M',
    subtitle: 'Curl your index fingers down to V, B, N, and M',
    focusKeys: ['v', 'b', 'n', 'm'],
    prompts: [
      'fvf fbf jnj jmj vbn mnb fvb jnm',
      'van ban man name vine bone move mind',
      'seven brave men move a fine van near the main river;',
      'nine nimble members bring warm muffins by the evening train;',
    ],
  },
  {
    id: 'bottom-vbnm-words',
    phase: 'Bottom Row',
    title: '17. Bottom: V, B, N & M Flow',
    subtitle: 'Longer phrases to build smooth index curls without wrist drift',
    focusKeys: ['v', 'b', 'n', 'm'],
    prompts: [
      'many vibrant inventions begin inside a humble notebook;',
      'seven volunteers moved boxes between the main lobby and the van;',
      'remember to return every finger home between nimble bottom-row reaches;',
      'a calm mind builds momentum; one small movement leads naturally to the next;',
    ],
  },
  {
    id: 'bottom-c-comma',
    phase: 'Bottom Row',
    title: '18. Bottom: C & Comma',
    subtitle: 'Curl your middle fingers down from D to C and from K to comma',
    focusKeys: ['c', ','],
    prompts: [
      'dcd k,k dcd k,k ccc ,,, dc, kc,',
      'calm, clear, clean, nice, classic, voice,',
      'calm focus, clean rhythm, and steady pace bring real skill,',
      'check each character, keep your pace even, and notice how clean it feels,',
    ],
  },
  {
    id: 'bottom-xz-dots',
    phase: 'Bottom Row',
    title: '19. Bottom: X, Z, . & /',
    subtitle: 'Curl your ring and pinky fingers down for X, Z, period, and slash',
    focusKeys: ['x', 'z', '.', '/'],
    prompts: [
      'sxs l.l aza ;/; x.z z/x sxl a;z',
      'box, mix, zero, zone, extra, puzzle.',
      'six zen foxes exit the calm zone. next/stop is fixed.',
      'exact focus solves the puzzle. mix/match six extra boxes near the exit.',
    ],
  },
  {
    id: 'alphabet-fluency',
    phase: 'Bottom Row',
    title: '20. Full Alphabet Fluency',
    subtitle: 'Longer lowercase sentences spanning every letter row',
    focusKeys: [],
    prompts: [
      'a quick brown fox jumps over the lazy dog near the quiet river bank.',
      'zyxwvutsrqponmlkjihgfedcba - steady fingers find every key without peeking.',
      'clear habits, calm breathing, and daily practice turn clumsy taps into effortless flow.',
      'when a tricky word appears, slow down slightly, hit each letter cleanly, and carry on.',
    ],
  },

  // Phase 4: Capitals & Punctuation
  {
    id: 'capitals-shift',
    phase: 'Capitals',
    title: '21. Shift & Capitals',
    subtitle: 'Hold the opposite-hand Shift key with your pinky for capital letters',
    focusKeys: ['Shift'],
    prompts: [
      'Aa Ss Dd Ff Jj Kk Ll Qq Ww Ee Rr Tt Yy Uu Ii Oo Pp',
      'Alice, Ben, Clara, David, Elena, Frank, Grace, and Henry met in Paris.',
      'The quick brown fox jumps over the lazy dog in New York.',
      'Monday through Friday, Sam and Nora practice typing for ten quiet minutes.',
    ],
  },
  {
    id: 'capitals-dialogue',
    phase: 'Capitals',
    title: '22. Dialogue & Questions',
    subtitle: 'Combine opposite-hand Shift with quotes, question marks, and exclamations',
    focusKeys: ['?', '!', '"', "'"],
    prompts: [
      'Wait, did Maya ask, "Are we ready?" Yes, we are!',
      '"Look at that!" Liam said. "Did you see how fast you typed that line?"',
      "It's easier when you don't rush; accuracy always wins in the long run!",
      '"Keep your eyes on the screen," Coach Lin reminded us. "Your hands know the way."',
    ],
  },

  // Phase 5: Numbers
  {
    id: 'numbers-row',
    phase: 'Numbers',
    title: '23. Number Row: 1–0',
    subtitle: 'Reach to the top number row and return to the home row after each digit',
    focusKeys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    prompts: [
      '11 22 33 44 55 66 77 88 99 00',
      '123 456 789 012 345 678 901',
      '10 29 38 47 56 65 74 83 92 01',
      '402 819 735 620 194 583 276 908',
    ],
  },
  {
    id: 'numbers-context',
    phase: 'Numbers',
    title: '24. Dates, Times & Counts',
    subtitle: 'Longer realistic sentences with embedded numbers and times',
    focusKeys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    prompts: [
      'Room 204 opens at 8:30 with 15 desks and 90 chairs.',
      'Flight 742 departs Gate 19 at 06:45 on October 28, 2026.',
      'Chapter 3 covers pages 104 to 158, while Chapter 4 starts on page 159.',
      'Between 2019 and 2025, the small library grew from 1,250 to 4,800 books.',
    ],
  },

  // Phase 6: Symbols & Flow
  {
    id: 'symbols-core',
    phase: 'Symbols',
    title: '25. Common Symbols',
    subtitle: 'Practice hyphens, parentheses, colons, hashtags, and percentages',
    focusKeys: ['-', '(', ')', ':', '#', '%'],
    prompts: [
      '50% off (#12-4) - call (555) 019-2834 today!',
      'Step 1: breathe. Step 2: aim for 95% accuracy (not haste).',
      'Item #408: blue-gray notebook (pack of 3) - $12.50 total.',
      'Note: check items #1, #2, and #3 (90% complete) before 5:00.',
    ],
  },
  {
    id: 'symbols-flow',
    phase: 'Symbols',
    title: '26. Mixed Notation Flow',
    subtitle: 'Longer real-world sentences blending prose, numbers, and symbols',
    focusKeys: ['&', '@', '$', '/', '+', '='],
    prompts: [
      'Order #892 ($45.00 + $5.50 shipping) confirmed for alex@example.com!',
      'Use Ctrl+C & Ctrl+V carefully; 2 + 2 = 4, and 100% focus = steady progress.',
      'Sprint 14 (May 1 - May 14): 24/24 tasks shipped at 99.2% test coverage.',
      'Note: clean habits beat raw speed - keep your eyes up & your wrists relaxed!',
    ],
  },
];
