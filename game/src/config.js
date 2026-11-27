// Pardon Run — tuning and world data. One place holds every number the
// designers tune: legs, speeds, the farmer's temper and the spawn tables.
export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const GROUND_Y = 596;
export const GRAVITY = 2600;
export const TOTAL_DISTANCE_M = 3000;
export const LEG_LENGTH_M = 600;

// The five legs of Giblet's escape, farmyard at dawn to wild woods at night.
// Each leg has its own sky, ground, scenery flavour and obstacle mix.
export const LEGS = [
  {
    name: '1 · FARMYARD AT DAWN',
    short: 'Farmyard',
    skyTop: '#f7b267', skyMid: '#f4845f', skyBot: '#e76f51',
    ground: '#8a5a2b', grass: '#7fb069',
    hint: 'The farmer is awake. Run, Giblet, run!',
    obstacles: ['fence', 'haybale', 'puddle', 'rake'],
    powerups: ['corn', 'feather'],
  },
  {
    name: '2 · CORNFIELD AT MORNING',
    short: 'Cornfield',
    skyTop: '#aee1f9', skyMid: '#dff3e3', skyBot: '#f9e29c',
    ground: '#7a4a21', grass: '#c9a227',
    hint: 'Tall corn hides you — and the dog. Watch the stalks!',
    obstacles: ['fence', 'pumpkin', 'dog', 'puddle'],
    powerups: ['corn', 'corn', 'sauce'],
  },
  {
    name: '3 · BARN & HAYLOFT',
    short: 'Barn',
    skyTop: '#e07a5f', skyMid: '#f2cc8f', skyBot: '#81b29a',
    ground: '#6b4226', grass: '#d9a441',
    hint: 'Haystacks! Press H to hide when the farmer is close.',
    obstacles: ['haybale', 'trap', 'rake', 'fence'],
    powerups: ['corn', 'haystack', 'feather'],
  },
  {
    name: '4 · KITCHEN GARDEN AT DUSK',
    short: 'Kitchen Garden',
    skyTop: '#5d4a8a', skyMid: '#c96f4a', skyBot: '#f4a261',
    ground: '#4e3421', grass: '#588157',
    hint: 'The oven glows. The carving knife swings. Time your jumps!',
    obstacles: ['oven', 'knife', 'pumpkin', 'puddle'],
    powerups: ['corn', 'decoy', 'sauce'],
  },
  {
    name: '5 · WILD WOODS AT NIGHT',
    short: 'Wild Woods',
    skyTop: '#0f2027', skyMid: '#203a43', skyBot: '#2c5364',
    ground: '#2d2a26', grass: '#386641',
    hint: 'Freedom is 600m away. The farmer will not give up easily!',
    obstacles: ['fence', 'trap', 'dog', 'oven', 'knife'],
    powerups: ['corn', 'feather', 'decoy', 'sauce'],
  },
];

// Obstacle catalogue: how each one hurts, how it is dodged, how wide it is.
export const OBSTACLES = {
  fence:    { w: 46,  h: 74,  dodge: 'jump',  label: 'Fence',        score: 40 },
  haybale:  { w: 84,  h: 78,  dodge: 'jump',  label: 'Hay bale',     score: 40 },
  pumpkin:  { w: 62,  h: 58,  dodge: 'jump',  label: 'Pumpkin',      score: 40 },
  oven:     { w: 96,  h: 104, dodge: 'jump',  label: 'Hot oven',     score: 80 },
  puddle:   { w: 110, h: 22,  dodge: 'slide', label: 'Gravy puddle', score: 40 },
  rake:     { w: 70,  h: 30,  dodge: 'jump',  label: 'Rake',         score: 50 },
  trap:     { w: 64,  h: 26,  dodge: 'jump',  label: 'Snap trap',    score: 60 },
  knife:    { w: 40,  h: 150, dodge: 'time',  label: 'Carving knife',score: 90 },
  dog:      { w: 88,  h: 64,  dodge: 'jump',  label: 'Farm dog',     score: 70 },
};

// Power-up catalogue: what each one does for a fleeing turkey.
export const POWERUPS = {
  corn:     { label: 'Golden corn',  points: 150, gap: 4,  color: '#ffd60a' },
  feather:  { label: 'Feather shield', points: 100, gap: 2, color: '#caf0f8' },
  sauce:    { label: 'Hot sauce dash', points: 100, gap: 6, color: '#ff4d00' },
  decoy:    { label: 'Decoy turkey', points: 200, gap: 22, color: '#e0aaff' },
  haystack: { label: 'Haystack hide', points: 200, gap: 16, color: '#dda15e' },
};

export const TUNING = {
  baseSpeed: 340,          // px/s at the start of leg 1
  speedPerLeg: 42,         // extra px/s each leg
  speedPerMetre: 0.045,    // the run keeps getting faster inside a leg
  jumpVelocity: -980,
  doubleJumpVelocity: -820,
  slideTime: 0.55,         // seconds a slide lasts
  dashTime: 0.45,          // seconds a dash lasts
  dashSpeed: 620,          // px/s while dashing
  dashStaminaCost: 34,
  staminaRegen: 16,        // per second
  hideTime: 2.6,           // seconds hidden in a haystack
  sauceTime: 3.0,          // seconds of hot-sauce invincibility
  decoyTime: 4.0,          // seconds the farmer chases the decoy
  farmerStartGap: 58,      // gap meter 0..100, 0 means caught
  farmerDrift: 0.55,       // gap lost per second just for dawdling
  farmerHitLoss: 15,       // gap lost when an obstacle hits
  farmerStumbleLoss: 9,    // gap lost when tripping (slide over a jump obstacle)
  nearMissGain: 4,
  cornGap: 4,
  maxHearts: 3,
  spawnGapMin: 300,        // px between spawns, shrinking as legs progress
  spawnGapMax: 560,
  cornScore: 150,
  nearMissScore: 50,
  legBonus: 500,
  distanceScorePerM: 10,
};
