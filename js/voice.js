// Indaun's recorded voice lines.
// To add a clip: put the file in assets/voice/ and list its id in VOICE_READY.
// Anything not listed simply stays silent, so the game works with zero, some or all clips.

export const VOICE_READY = [
  'pewpew', 'inyaaa', 'inya', 'kape', 'personalan', 'sapul', 'tulog', 'pogi', 'pokus',
  'aray', 'araymaikli', 'ubos', 'approved', 'bantay', 'babayaga', 'raah'
];

// Exact on-screen Tagalog line -> clip id (assets/voice/<id>.mp3)
export const VOICE_BY_LINE = {
  "PEW PEW!": 'pewpew',
  "Inyaaaa... trabaho na naman.": 'inyaaa',
  "Inyaaaa... kailangan ko muna ng matapang na kape.": 'kape',
  "Walang personalan, trabaho lang.": 'personalan',
  "SAPUL SA NOO, PRE!": 'sapul',
  "TULOG KA MUNA! Gun-Fu style!": 'tulog',
  "Haha, POGI!": 'pogi',
  "Inyaaaa!": 'inya',
  "ARAY!": 'araymaikli',
  "RAAAH!": 'raah',
  "INDAUN APPROVED!! WALANG MAKAKAPIGIL!": 'approved',
  "Upgrade! Indaun Approved!": 'approved',
  "POKUS MODE! Walang kukurap!": 'pokus',
  "Aray! Bagong hoodie pa naman 'to!": 'aray',
  "UBOS KAYO!! Indaun Approved!": 'ubos',
  "Good boy, Bantay! +Pokus!": 'bantay',
  "BABA YAGA NG MAYNILA!!": 'babayaga'
};

export const voiceUrl = (id) => `assets/voice/${id}.mp3`;
export const hasVoice = (line) => VOICE_READY.includes(VOICE_BY_LINE[line]);
