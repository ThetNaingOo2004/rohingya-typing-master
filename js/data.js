/* Shared Hanifi Rohingya data, phonetic keymap, touch-typing finger zones,
 * lessons, ranks, and achievements. Works both via file:// and https://.
 */
(function (global) {
  const CHAR_LIST = [
    // Consonants (29)
    { cp: 0x10D00, name: 'Letter A (Carrier)', short: 'A', key: 'A', group: 'Consonant' },
    { cp: 0x10D01, name: 'Ba', short: 'Ba', key: 'b', group: 'Consonant' },
    { cp: 0x10D02, name: 'Pa', short: 'Pa', key: 'p', group: 'Consonant' },
    { cp: 0x10D03, name: 'Ta', short: 'Ta', key: 't', group: 'Consonant' },
    { cp: 0x10D04, name: 'Tta', short: 'Tta', key: 'T', group: 'Consonant' },
    { cp: 0x10D05, name: 'Ja', short: 'Ja', key: 'j', group: 'Consonant' },
    { cp: 0x10D06, name: 'Ca', short: 'Ca', key: 'c', group: 'Consonant' },
    { cp: 0x10D07, name: 'Ha', short: 'Ha', key: 'h', group: 'Consonant' },
    { cp: 0x10D08, name: 'Kha', short: 'Kha', key: 'x', group: 'Consonant' },
    { cp: 0x10D09, name: 'Fa', short: 'Fa', key: 'f', group: 'Consonant' },
    { cp: 0x10D0A, name: 'Da', short: 'Da', key: 'd', group: 'Consonant' },
    { cp: 0x10D0B, name: 'Dda', short: 'Dda', key: 'D', group: 'Consonant' },
    { cp: 0x10D0C, name: 'Ra', short: 'Ra', key: 'r', group: 'Consonant' },
    { cp: 0x10D0D, name: 'Rra', short: 'Rra', key: 'R', group: 'Consonant' },
    { cp: 0x10D0E, name: 'Za', short: 'Za', key: 'z', group: 'Consonant' },
    { cp: 0x10D0F, name: 'Sa', short: 'Sa', key: 's', group: 'Consonant' },
    { cp: 0x10D10, name: 'Sha', short: 'Sha', key: 'S', group: 'Consonant' },
    { cp: 0x10D11, name: 'Ka', short: 'Ka', key: 'k', group: 'Consonant' },
    { cp: 0x10D12, name: 'Ga', short: 'Ga', key: 'g', group: 'Consonant' },
    { cp: 0x10D13, name: 'La', short: 'La', key: 'l', group: 'Consonant' },
    { cp: 0x10D14, name: 'Ma', short: 'Ma', key: 'm', group: 'Consonant' },
    { cp: 0x10D15, name: 'Na', short: 'Na', key: 'n', group: 'Consonant' },
    { cp: 0x10D16, name: 'Wa', short: 'Wa', key: 'w', group: 'Consonant' },
    { cp: 0x10D17, name: 'Kinna Wa', short: 'K.Wa', key: 'W', group: 'Consonant' },
    { cp: 0x10D18, name: 'Ya', short: 'Ya', key: 'y', group: 'Consonant' },
    { cp: 0x10D19, name: 'Kinna Ya', short: 'K.Ya', key: 'Y', group: 'Consonant' },
    { cp: 0x10D1A, name: 'Nga', short: 'Nga', key: 'q', group: 'Consonant' },
    { cp: 0x10D1B, name: 'Nya', short: 'Nya', key: 'Q', group: 'Consonant' },
    { cp: 0x10D1C, name: 'Va (rare)', short: 'Va', key: 'v', group: 'Consonant' },
    // Vowels (5)
    { cp: 0x10D1D, name: 'Vowel A', short: 'a', key: 'a', group: 'Vowel' },
    { cp: 0x10D1E, name: 'Vowel I', short: 'i', key: 'i', group: 'Vowel' },
    { cp: 0x10D1F, name: 'Vowel U', short: 'u', key: 'u', group: 'Vowel' },
    { cp: 0x10D20, name: 'Vowel E', short: 'e', key: 'e', group: 'Vowel' },
    { cp: 0x10D21, name: 'Vowel O', short: 'o', key: 'o', group: 'Vowel' },
    // Marks & Tone Signs (6)
    { cp: 0x10D22, name: 'Sakin (Vowel Stop)', short: 'Sakin', key: 'X', group: 'Mark', combining: false },
    { cp: 0x10D23, name: 'Na Khonna (Nasal)', short: 'Nasal', key: 'N', group: 'Mark', combining: false },
    { cp: 0x10D24, name: 'Harbahay (High Tone)', short: 'High', key: 'H', group: 'Mark', combining: true },
    { cp: 0x10D25, name: 'Tahala (Falling Tone)', short: 'Fall', key: 'F', group: 'Mark', combining: true },
    { cp: 0x10D26, name: 'Tana (Rising Tone)', short: 'Rise', key: 'G', group: 'Mark', combining: true },
    { cp: 0x10D27, name: 'Tassi (Gemination)', short: 'Double', key: 'Z', group: 'Mark', combining: true },
    // Digits (10)
    { cp: 0x10D30, name: 'Digit 0', short: '0', key: '0', group: 'Digit' },
    { cp: 0x10D31, name: 'Digit 1', short: '1', key: '1', group: 'Digit' },
    { cp: 0x10D32, name: 'Digit 2', short: '2', key: '2', group: 'Digit' },
    { cp: 0x10D33, name: 'Digit 3', short: '3', key: '3', group: 'Digit' },
    { cp: 0x10D34, name: 'Digit 4', short: '4', key: '4', group: 'Digit' },
    { cp: 0x10D35, name: 'Digit 5', short: '5', key: '5', group: 'Digit' },
    { cp: 0x10D36, name: 'Digit 6', short: '6', key: '6', group: 'Digit' },
    { cp: 0x10D37, name: 'Digit 7', short: '7', key: '7', group: 'Digit' },
    { cp: 0x10D38, name: 'Digit 8', short: '8', key: '8', group: 'Digit' },
    { cp: 0x10D39, name: 'Digit 9', short: '9', key: '9', group: 'Digit' },
    // Punctuation
    { cp: 0x060C, name: 'Arabic Comma', short: ',', key: ',', group: 'Punct' },
    { cp: 0x061B, name: 'Arabic Semicolon', short: ';', key: ';', group: 'Punct' },
    { cp: 0x061F, name: 'Arabic Question Mark', short: '?', key: '?', group: 'Punct' },
    { cp: 0x002E, name: 'Period', short: '.', key: '.', group: 'Punct' },
    { cp: 0x0020, name: 'Space', short: 'Space', key: 'SPACE', group: 'Space' },
  ];

  const CHAR_BY_CP = {};
  const COMBINING = new Set();
  CHAR_LIST.forEach((c) => {
    CHAR_BY_CP[c.cp] = c;
    if (c.combining) COMBINING.add(c.cp);
  });

  // Physical key -> Unicode code point (matches index.html & rohingya_phonetic.kmn)
  const KEY_MAP = {
    '1': 0x10D31, '2': 0x10D32, '3': 0x10D33, '4': 0x10D34, '5': 0x10D35,
    '6': 0x10D36, '7': 0x10D37, '8': 0x10D38, '9': 0x10D39, '0': 0x10D30,
    'q': 0x10D1A, 'w': 0x10D16, 'e': 0x10D20, 'r': 0x10D0C, 't': 0x10D03,
    'y': 0x10D18, 'u': 0x10D1F, 'i': 0x10D1E, 'o': 0x10D21, 'p': 0x10D02,
    'a': 0x10D1D, 's': 0x10D0F, 'd': 0x10D0A, 'f': 0x10D09, 'g': 0x10D12,
    'h': 0x10D07, 'j': 0x10D05, 'k': 0x10D11, 'l': 0x10D13,
    'z': 0x10D0E, 'x': 0x10D08, 'c': 0x10D06, 'v': 0x10D1C, 'b': 0x10D01,
    'n': 0x10D15, 'm': 0x10D14,
    // Shifted characters
    'Q': 0x10D1B, 'W': 0x10D17, 'R': 0x10D0D, 'T': 0x10D04,
    'Y': 0x10D19, 'A': 0x10D00, 'S': 0x10D10, 'D': 0x10D0B,
    'F': 0x10D25, 'G': 0x10D26, 'H': 0x10D24,
    'Z': 0x10D27, 'X': 0x10D22, 'N': 0x10D23,
    // Punctuation
    ',': 0x060C, ';': 0x061B, '?': 0x061F, '.': 0x002E,
  };

  // Alternate physical keys that also yield a character
  const ALT_KEY_MAP = { K: 0x10D08 };

  // Reverse map (code point -> preferred single key char, unshifted first)
  const REVERSE_MAP = {};
  Object.entries(KEY_MAP).forEach(([k, cp]) => {
    if (REVERSE_MAP[cp] === undefined) REVERSE_MAP[cp] = k;
  });

  // Base physical key ID (lowercase keycap shown on the ANSI board)
  function baseKeyId(key) {
    if (!key) return null;
    if (key === 'SPACE') return 'SPACE';
    if (key === '?') return '/';
    return key.toLowerCase();
  }

  function needsShift(key) {
    return key === '?' || (key && key.length === 1 && key >= 'A' && key <= 'Z');
  }

  // 10-Finger Mavis Beacon Touch Typing Zones
  const FINGERS = {
    L_PINKY:  { id: 'L_PINKY',  hand: 'L', label: 'Left Pinky',   color: '#ef4444', soft: 'rgba(239, 68, 68, 0.14)',  homeKey: 'a' },
    L_RING:   { id: 'L_RING',   hand: 'L', label: 'Left Ring',    color: '#f59e0b', soft: 'rgba(245, 158, 11, 0.15)', homeKey: 's' },
    L_MIDDLE: { id: 'L_MIDDLE', hand: 'L', label: 'Left Middle',  color: '#10b981', soft: 'rgba(16, 185, 129, 0.14)', homeKey: 'd' },
    L_INDEX:  { id: 'L_INDEX',  hand: 'L', label: 'Left Index',   color: '#0ea5e9', soft: 'rgba(14, 165, 233, 0.15)', homeKey: 'f' },
    L_THUMB:  { id: 'L_THUMB',  hand: 'L', label: 'Left Thumb',   color: '#14b8a6', soft: 'rgba(20, 184, 166, 0.14)', homeKey: 'SPACE' },
    R_THUMB:  { id: 'R_THUMB',  hand: 'R', label: 'Right Thumb',  color: '#14b8a6', soft: 'rgba(20, 184, 166, 0.14)', homeKey: 'SPACE' },
    R_INDEX:  { id: 'R_INDEX',  hand: 'R', label: 'Right Index',  color: '#6366f1', soft: 'rgba(99, 102, 241, 0.15)', homeKey: 'j' },
    R_MIDDLE: { id: 'R_MIDDLE', hand: 'R', label: 'Right Middle', color: '#8b5cf6', soft: 'rgba(139, 92, 246, 0.15)', homeKey: 'k' },
    R_RING:   { id: 'R_RING',   hand: 'R', label: 'Right Ring',   color: '#ec4899', soft: 'rgba(236, 72, 153, 0.14)', homeKey: 'l' },
    R_PINKY:  { id: 'R_PINKY',  hand: 'R', label: 'Right Pinky',  color: '#f97316', soft: 'rgba(249, 115, 22, 0.15)', homeKey: ';' },
  };

  // Base keycap id -> finger id
  const KEY_FINGER = {
    '`': 'L_PINKY', '1': 'L_PINKY', 'q': 'L_PINKY', 'a': 'L_PINKY', 'z': 'L_PINKY',
    'TAB': 'L_PINKY', 'CAPS': 'L_PINKY', 'SHIFT_L': 'L_PINKY',
    '2': 'L_RING', 'w': 'L_RING', 's': 'L_RING', 'x': 'L_RING',
    '3': 'L_MIDDLE', 'e': 'L_MIDDLE', 'd': 'L_MIDDLE', 'c': 'L_MIDDLE',
    '4': 'L_INDEX', '5': 'L_INDEX', 'r': 'L_INDEX', 't': 'L_INDEX',
    'f': 'L_INDEX', 'g': 'L_INDEX', 'v': 'L_INDEX', 'b': 'L_INDEX',
    'SPACE': 'R_THUMB',
    '6': 'R_INDEX', '7': 'R_INDEX', 'y': 'R_INDEX', 'u': 'R_INDEX',
    'h': 'R_INDEX', 'j': 'R_INDEX', 'n': 'R_INDEX', 'm': 'R_INDEX',
    '8': 'R_MIDDLE', 'i': 'R_MIDDLE', 'k': 'R_MIDDLE', ',': 'R_MIDDLE',
    '9': 'R_RING', 'o': 'R_RING', 'l': 'R_RING', '.': 'R_RING',
    '0': 'R_PINKY', '-': 'R_PINKY', '=': 'R_PINKY', 'p': 'R_PINKY',
    '[': 'R_PINKY', ']': 'R_PINKY', '\\': 'R_PINKY', ';': 'R_PINKY',
    "'": 'R_PINKY', '/': 'R_PINKY', 'BACK': 'R_PINKY', 'ENTER': 'R_PINKY',
    'SHIFT_R': 'R_PINKY',
  };

  // Classic ANSI Keyboard Rows (inspired by the classic Rohingya Keyboard layout)
  const ANSI_ROWS = [
    [
      { id: '`', label: '`', type: 'sym' },
      { id: '1', label: '1' }, { id: '2', label: '2' }, { id: '3', label: '3' },
      { id: '4', label: '4' }, { id: '5', label: '5' }, { id: '6', label: '6' },
      { id: '7', label: '7' }, { id: '8', label: '8' }, { id: '9', label: '9' },
      { id: '0', label: '0' },
      { id: '-', label: '-', type: 'sym' },
      { id: '=', label: '=', type: 'sym' },
      { id: 'BACK', label: '⌫', type: 'special', flex: 1.9 },
    ],
    [
      { id: 'TAB', label: 'Tab', type: 'special', flex: 1.4 },
      { id: 'q', label: 'Q' }, { id: 'w', label: 'W' }, { id: 'e', label: 'E' },
      { id: 'r', label: 'R' }, { id: 't', label: 'T' }, { id: 'y', label: 'Y' },
      { id: 'u', label: 'U' }, { id: 'i', label: 'I' }, { id: 'o', label: 'O' },
      { id: 'p', label: 'P' },
      { id: '[', label: '[', type: 'sym' },
      { id: ']', label: ']', type: 'sym' },
      { id: '\\', label: '\\', type: 'sym', flex: 1.3 },
    ],
    [
      { id: 'CAPS', label: '⌂', type: 'special', flex: 1.75, title: 'Home Row Indicator (Caps Lock)' },
      { id: 'a', label: 'A', home: true }, { id: 's', label: 'S', home: true },
      { id: 'd', label: 'D', home: true }, { id: 'f', label: 'F', home: true, bump: true },
      { id: 'g', label: 'G' }, { id: 'h', label: 'H' },
      { id: 'j', label: 'J', home: true, bump: true }, { id: 'k', label: 'K', home: true },
      { id: 'l', label: 'L', home: true }, { id: ';', label: ';', home: true },
      { id: "'", label: "'", type: 'sym' },
      { id: 'ENTER', label: '↵', type: 'special', flex: 2.0 },
    ],
    [
      { id: 'SHIFT_L', label: '⇧', type: 'special', flex: 2.25, title: 'Left Shift' },
      { id: 'z', label: 'Z' }, { id: 'x', label: 'X' }, { id: 'c', label: 'C' },
      { id: 'v', label: 'V' }, { id: 'b', label: 'B' }, { id: 'n', label: 'N' },
      { id: 'm', label: 'M' }, { id: ',', label: ',' }, { id: '.', label: '.' },
      { id: '/', label: '/', shiftChar: '؟' },
      { id: 'SHIFT_R', label: '⇧', type: 'special', flex: 2.45, title: 'Right Shift' },
    ],
    [
      { id: 'CTRL_L', label: 'Ctrl + Alt', type: 'special', flex: 2.1, disabled: true },
      { id: 'SPACE', label: '𐴌𐴟𐴇𐴥𐴝𐴚𐴒𐴙𐴝  ·  Space', type: 'space', flex: 7.4 },
      { id: 'CTRL_R', label: 'Ctrl + Alt', type: 'special', flex: 2.1, disabled: true },
    ],
  ];

  // 10-Lesson Structured Campaign
  const LESSONS = [
    {
      id: 'home-core',
      num: 1,
      tier: 'Foundations',
      title: 'Home Row Keys',
      desc: 'Build muscle memory on A S D F · J K L ;',
      xp: 60,
      text: '𐴝𐴏𐴊𐴉 𐴅𐴑𐴓؛ 𐴝𐴏𐴊𐴉 𐴅𐴑𐴓؛ 𐴉𐴝𐴊𐴏 𐴓𐴑𐴅 𐴊𐴝𐴏𐴝 𐴑𐴝𐴓𐴝',
    },
    {
      id: 'vowels',
      num: 2,
      tier: 'Foundations',
      title: 'Carrier & Vowels',
      desc: 'Master the 5 vowels and vowel carrier 𐴀',
      xp: 75,
      text: '𐴀 𐴝 𐴞 𐴟 𐴠 𐴡 𐴀𐴝 𐴀𐴞 𐴀𐴟 𐴀𐴠 𐴀𐴡 𐴀𐴝𐴞 𐴀𐴟𐴡',
    },
    {
      id: 'home-full',
      num: 3,
      tier: 'Foundations',
      title: 'Full Home Row Reach',
      desc: 'Add inner index keys G and H',
      xp: 80,
      text: '𐴒𐴝𐴇𐴝 𐴉𐴒𐴇𐴅 𐴏𐴝𐴒𐴝 𐴊𐴝𐴇𐴝 𐴑𐴝𐴇𐴝 𐴓𐴝𐴒𐴝 𐴇𐴝𐴅𐴝',
    },
    {
      id: 'top-row',
      num: 4,
      tier: 'Alphabet',
      title: 'Top Row Sprint',
      desc: 'Reach cleanly up to Q W E R T Y U I O P',
      xp: 90,
      text: '𐴚𐴖𐴠𐴌𐴃 𐴘𐴟𐴞𐴡𐴂 𐴃𐴡𐴌 𐴂𐴡𐴌 𐴖𐴡𐴌 𐴌𐴞𐴂 𐴘𐴟𐴌 𐴚𐴝',
    },
    {
      id: 'bottom-row',
      num: 5,
      tier: 'Alphabet',
      title: 'Bottom Row Flow',
      desc: 'Master Z X C V B N M and commas',
      xp: 95,
      text: '𐴎𐴈𐴆𐴜𐴁𐴕𐴔، 𐴁𐴝𐴕𐴝، 𐴔𐴝𐴕𐴝، 𐴎𐴝𐴕𐴝، 𐴈𐴝𐴕𐴝.',
    },
    {
      id: 'shift-letters',
      num: 6,
      tier: 'Intermediate',
      title: 'Opposite-Hand Shift',
      desc: 'Retroflex & Kinna letters with proper Shift',
      xp: 120,
      text: '𐴄𐴝 𐴋𐴝 𐴍𐴝 𐴐𐴝 𐴗𐴝 𐴙𐴝 𐴛𐴝 𐴀𐴄𐴝 𐴀𐴋𐴝 𐴀𐴐𐴝',
    },
    {
      id: 'tones',
      num: 7,
      tier: 'Intermediate',
      title: 'Tones, Sakin & Nasal',
      desc: 'Harbahay, Tahala, Tana, Tassi, Sakin, Na Khonna',
      xp: 130,
      text: '𐴀𐴝𐴢 𐴀𐴝𐴣 𐴀𐴝𐴤 𐴀𐴝𐴥 𐴀𐴝𐴦 𐴀𐴝𐴧 𐴇𐴥𐴝 𐴔𐴦𐴝 𐴌𐴧𐴝 𐴕𐴣𐴝',
    },
    {
      id: 'digits',
      num: 8,
      tier: 'Intermediate',
      title: 'Digits & RTL Punctuation',
      desc: 'Hanifi numbers 0–9 with comma, semicolon & ?',
      xp: 120,
      text: '𐴱𐴲𐴳 𐴴𐴵𐴶 𐴷𐴸𐴹𐴰، 𐴱𐴰𐴰؛ 𐴲𐴵؟ 𐴳𐴴. 𐴲𐴰𐴲𐴶.',
    },
    {
      id: 'real-words',
      num: 9,
      tier: 'Mastery',
      title: 'Core Rohingya Words',
      desc: 'Build fluency typing real Hanifi Rohingya words',
      xp: 150,
      text: '𐴌𐴟𐴇𐴥𐴝𐴚𐴒𐴙𐴝 𐴀𐴝𐴏𐴝𐴓𐴝𐴔 𐴀𐴝𐴌𐴝𐴑𐴝𐴕 𐴑𐴞𐴁𐴡𐴌𐴋 𐴌𐴟𐴇𐴥𐴝𐴚𐴒𐴙𐴝 𐴀𐴝𐴌𐴝𐴑𐴝𐴕',
    },
    {
      id: 'grand-master',
      num: 10,
      tier: 'Mastery',
      title: 'Grand Master Challenge',
      desc: 'Words, tones, digits & punctuation combined!',
      xp: 220,
      text: '𐴀𐴝𐴏𐴝𐴓𐴝𐴔، 𐴌𐴟𐴇𐴥𐴝𐴚𐴒𐴙𐴝 𐴑𐴞𐴁𐴡𐴌𐴋 𐴱𐴲𐴳؛ 𐴀𐴝𐴌𐴝𐴑𐴝𐴕 𐴌𐴟𐴇𐴥𐴝𐴚𐴒𐴙𐴝 𐴄𐴝 𐴋𐴝 𐴐𐴝؟ 𐴀𐴝𐴢 𐴀𐴝𐴣 𐴀𐴝𐴥.',
    },
  ];

  // Speed Race passages
  const RACE_TEXTS = [
    '𐴌𐴟𐴇𐴥𐴝𐴚𐴒𐴙𐴝 𐴀𐴝𐴏𐴝𐴓𐴝𐴔 𐴀𐴝𐴌𐴝𐴑𐴝𐴕 𐴑𐴞𐴁𐴡𐴌𐴋 𐴀𐴝𐴌𐴝𐴑𐴝𐴕 𐴌𐴟𐴇𐴥𐴝𐴚𐴒𐴙𐴝 𐴀𐴝𐴏𐴝𐴓𐴝𐴔 𐴑𐴞𐴁𐴡𐴌𐴋',
    '𐴀𐴝𐴏𐴝𐴓𐴝𐴔 𐴌𐴟𐴇𐴥𐴝𐴚𐴒𐴙𐴝 𐴱𐴲𐴳 𐴀𐴝𐴌𐴝𐴑𐴝𐴕 𐴑𐴞𐴁𐴡𐴌𐴋 𐴴𐴵𐴶 𐴀𐴝𐴏𐴝𐴓𐴝𐴔 𐴌𐴟𐴇𐴥𐴝𐴚𐴒𐴙𐴝 𐴷𐴸𐴹𐴰',
    '𐴁𐴝𐴂𐴝 𐴃𐴝𐴊𐴝 𐴏𐴝𐴑𐴝 𐴒𐴝𐴓𐴝 𐴔𐴝𐴕𐴝 𐴌𐴟𐴇𐴥𐴝𐴚𐴒𐴙𐴝 𐴀𐴝𐴌𐴝𐴑𐴝𐴕 𐴇𐴝𐴅𐴝 𐴑𐴞𐴁𐴡𐴌𐴋 𐴀𐴝𐴏𐴝𐴓𐴝𐴔',
  ];

  // Glyph Rain Wave pools (single characters)
  const RAIN_WAVES = [
    { name: 'Vowels',       cps: [0x10D00, 0x10D1D, 0x10D1E, 0x10D1F, 0x10D20, 0x10D21] },
    { name: 'Home Row',     cps: [0x10D1D, 0x10D0F, 0x10D0A, 0x10D09, 0x10D12, 0x10D07, 0x10D05, 0x10D11, 0x10D13] },
    { name: 'Top & Bottom', cps: [0x10D1A, 0x10D16, 0x10D0C, 0x10D03, 0x10D18, 0x10D02, 0x10D0E, 0x10D08, 0x10D06, 0x10D01, 0x10D15, 0x10D14] },
    { name: 'Numbers',      cps: [0x10D30, 0x10D31, 0x10D32, 0x10D33, 0x10D34, 0x10D35, 0x10D36, 0x10D37, 0x10D38, 0x10D39] },
    { name: 'Shift Letters',cps: [0x10D00, 0x10D04, 0x10D0B, 0x10D0D, 0x10D10, 0x10D17, 0x10D19, 0x10D1B] },
    { name: 'Full Storm',   cps: CHAR_LIST.filter((c) => c.cp >= 0x10D00 && c.cp <= 0x10D39 && !COMBINING.has(c.cp)).map((c) => c.cp) },
  ];

  // Ranks by total XP
  const RANKS = [
    { minXp: 0,    name: 'Novice',       icon: '🌱' },
    { minXp: 150,  name: 'Apprentice',   icon: '📘' },
    { minXp: 400,  name: 'Scribe',       icon: '✒️' },
    { minXp: 750,  name: 'Calligrapher', icon: '🎨' },
    { minXp: 1200, name: 'Wordsmith',    icon: '📜' },
    { minXp: 1800, name: 'Speedster',    icon: '⚡' },
    { minXp: 2600, name: 'Master',       icon: '👑' },
    { minXp: 3600, name: 'Grandmaster',  icon: '🏆' },
  ];

  const ACHIEVEMENTS = [
    { id: 'first_key',   icon: '✨', title: 'First Spark',      desc: 'Type your first correct keystroke' },
    { id: 'first_done',  icon: '🎯', title: 'Lesson One',       desc: 'Complete any guided lesson' },
    { id: 'flawless',    icon: '💎', title: 'Flawless Flow',    desc: 'Finish a lesson with 100% accuracy' },
    { id: 'combo_20',    icon: '🔥', title: 'On Fire',          desc: 'Reach a 20-key combo streak' },
    { id: 'combo_50',    icon: '☄️', title: 'Unstoppable',      desc: 'Reach a 50-key combo streak' },
    { id: 'speed_25',    icon: '🚀', title: 'Fast Fingers',     desc: 'Hit 25+ WPM in a lesson or race' },
    { id: 'speed_40',    icon: '⚡', title: 'Lightning Hands',  desc: 'Hit 40+ WPM in a lesson or race' },
    { id: 'tone_master', icon: '🎵', title: 'Tone Master',      desc: 'Complete the Tones & Marks lesson' },
    { id: 'rain_wave_3', icon: '🌧️', title: 'Storm Breaker',    desc: 'Reach Wave 3 in Glyph Rain' },
    { id: 'rain_500',    icon: '🛡️', title: 'Sky Guardian',     desc: 'Score 500+ points in Glyph Rain' },
    { id: 'race_win',    icon: '🏁', title: 'First Place',      desc: 'Beat a Pace Ghost in Speed Race' },
    { id: 'all_lessons', icon: '👑', title: 'Hanifi Champion',  desc: 'Complete all 10 campaign lessons' },
  ];

  function getRank(xp) {
    let idx = 0;
    for (let i = 0; i < RANKS.length; i++) {
      if (xp >= RANKS[i].minXp) idx = i;
    }
    const cur = RANKS[idx];
    const next = RANKS[idx + 1] || null;
    const pct = next ? Math.min(100, Math.round(((xp - cur.minXp) / (next.minXp - cur.minXp)) * 100)) : 100;
    return { level: idx + 1, name: cur.name, icon: cur.icon, nextXp: next ? next.minXp : cur.minXp, pct };
  }

  function hex(cp) {
    return 'U+' + cp.toString(16).toUpperCase();
  }

  function displayChar(cp) {
    const ch = String.fromCodePoint(cp);
    return COMBINING.has(cp) ? '◌' + ch : ch;
  }

  // Computes exact typing instruction (key, shift side, finger ids) for a Unicode char
  function getInstruction(ch) {
    if (!ch) return null;
    const cp = ch.codePointAt(0);
    const info = CHAR_BY_CP[cp] || { name: hex(cp), short: hex(cp), cp };
    const key = cp === 0x20 ? 'SPACE' : (REVERSE_MAP[cp] || null);
    if (!key) {
      return { ch, cp, name: info.name, hex: hex(cp), display: displayChar(cp), key: null, baseId: null, shift: false, shiftKeyId: null, primaryFinger: null, shiftFinger: null };
    }
    const baseId = baseKeyId(key);
    const shift = needsShift(key);
    const primaryFingerId = KEY_FINGER[baseId] || 'R_INDEX';
    const primaryFinger = FINGERS[primaryFingerId];
    // Opposite-hand Shift rule (Mavis Beacon standard!)
    let shiftKeyId = null;
    let shiftFinger = null;
    if (shift) {
      if (primaryFinger.hand === 'L') {
        shiftKeyId = 'SHIFT_R';
        shiftFinger = FINGERS.R_PINKY;
      } else {
        shiftKeyId = 'SHIFT_L';
        shiftFinger = FINGERS.L_PINKY;
      }
    }
    return {
      ch,
      cp,
      name: info.name,
      hex: hex(cp),
      display: cp === 0x20 ? '␣' : displayChar(cp),
      key,
      baseId,
      shift,
      shiftKeyId,
      primaryFinger,
      shiftFinger,
    };
  }

  global.RHG_DATA = {
    CHAR_LIST,
    CHAR_BY_CP,
    COMBINING,
    KEY_MAP,
    ALT_KEY_MAP,
    REVERSE_MAP,
    FINGERS,
    KEY_FINGER,
    ANSI_ROWS,
    LESSONS,
    RACE_TEXTS,
    RAIN_WAVES,
    RANKS,
    ACHIEVEMENTS,
    baseKeyId,
    needsShift,
    getRank,
    getInstruction,
    displayChar,
    hex,
  };
})(window);
