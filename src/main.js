import * as THREE from 'three';
import './style.css';

const $ = (selector) => document.querySelector(selector);
const gameEl = $('#game');
const sceneHost = $('#scene');
const AREAS = ['Emberfield', 'Whisperwood', 'Moonlit Creek', 'Old Gear Ruins', 'Ember Summit'];
const GROUND = [0x87a968, 0x50865e, 0x608f85, 0x93876a, 0x98765c];
const QUESTS = [
  ['THE LITTLE THIEF', 'Find Nipkit in Whisperwood and earn its trust.'],
  ['THREE NOTES', "Meet Tititoe at Moonlit Creek and listen to its song."],
  ['THE SCRAP BEAST', 'Help Ferribit in the Old Gear Ruins.'],
  ['ASTRA’S BEACON', 'Find Cindercrown at Ember Summit and light the beacon.'],
  ['BEACON RESTORED', 'Astra is safe. Explore the world with your partners.'],
];
const RIDDLES = [
  { id: 'ember-heart', title: 'A SPARK IN THE GRASS', question: 'I leap through the grass with a bright ember heart. My ears twitch before my feet can keep still. Who am I?', hint: 'Your first partner is the answer.', answers: ['fizzit'] },
  { id: 'berry-thief', title: 'THE LITTLE THIEF', question: 'I slip between the trees, borrow a berry, and vanish before the moon sees me. Who am I?', hint: 'Look for the dark, kitten-like trickster in Whisperwood.', answers: ['nipkit'] },
  { id: 'river-song', title: 'THE RIVER’S SONG', question: 'I dance beside the creek and sing one tune again and again. My wings splash when I spin. Who am I?', hint: 'Find the tiny blue water bird at Moonlit Creek.', answers: ['tititoe'] },
  { id: 'scrap-heart', title: 'THE OLD MACHINE', question: 'I gather forgotten metal and pull loose scraps toward my glowing heart. Who am I?', hint: 'Search the Old Gear Ruins for the magnetic creature.', answers: ['ferribit'] },
];
const MEDALS = [
  { id: 'trail-walker', icon: '➤', title: 'Trail Walker', detail: 'Reach Whisperwood.', earned: () => state.area >= 1 },
  { id: 'first-friend', icon: '♡', title: 'First Friend', detail: 'Befriend a wild creature.', earned: () => state.discovered.length > 0 },
  { id: 'riddle-keeper', icon: '◇', title: 'Riddle Keeper', detail: 'Solve one of Astra’s riddles.', earned: () => state.riddlesSolved.length > 0 },
  { id: 'full-circle', icon: '✦', title: 'Full Circle', detail: 'Fill all six travel-team spaces.', earned: () => state.party.length >= 6 },
  { id: 'beacon-guardian', icon: '☼', title: 'Beacon Guardian', detail: 'Restore the summit beacon.', earned: () => state.questStep >= 4 },
];
const FIELD_GUIDE_ART = [
  ['Ferribit Line · Ember', 'ferribit-line-ember.webp', 'Ferribit, Ferrigon, and Ferradrax — the scrap-built evolution line.'],
  ['Ferribit Line · Cobalt', 'ferribit-line-cobalt.webp', 'An alternate color study for the magnetic metal creatures.'],
  ['Nipkit Line', 'nipkit-line.webp', 'Nipkit, Nipclaw, and Nipreign — a mischievous dark-type line.'],
  ['Fizzit Line', 'fizzit-line.webp', 'Fizzit grows into Blazzip, Voltrax, and Pyrovolt.'],
  ['Ember Ninja Line', 'ember-ninja-line.webp', 'Scampik, Ninjaskorch, and Kageblaze.'],
  ['Early Route Ninja Line', 'early-ninja-line.webp', 'Kunyuki, Shinobit, and Kagekung.'],
  ['Tititoe Line', 'tititoe-line.webp', 'Tititoe, Tititide, Tititornado, and Tititan.'],
];
const CREATURE_PROFILES = {
  Fizzit: { kind: 'ember', color: 0xe4512e, accent: 0xffc451, level: 1, size: 1 },
  Blazzip: { kind: 'ember', color: 0xef582f, accent: 0xffc451, level: 16, size: 1.15 },
  Voltrax: { kind: 'ember', color: 0xc84639, accent: 0xffd45d, level: 34, size: 1.34 },
  Pyrovolt: { kind: 'ember', color: 0x9d3940, accent: 0xffed77, level: 50, size: 1.55 },
  Nipkit: { kind: 'shadow', color: 0x484052, accent: 0xec89b7, level: 1, size: 0.86 },
  Nipclaw: { kind: 'shadow', color: 0x39314e, accent: 0xc875e8, level: 18, size: 1.08 },
  Nipreign: { kind: 'shadow', color: 0x292c42, accent: 0xc859cc, level: 36, size: 1.42 },
  Ferribit: { kind: 'metal', color: 0x9aabb6, accent: 0xffad35, level: 1, size: 0.92 },
  Ferrigon: { kind: 'metal', color: 0x778d9d, accent: 0xffb63e, level: 24, size: 1.2 },
  Ferradrax: { kind: 'metal', color: 0x536b83, accent: 0xff9a35, level: 38, size: 1.5 },
  Tititoe: { kind: 'bird', color: 0x62aee5, accent: 0xbcefff, level: 1, size: 0.88 },
  Tititide: { kind: 'bird', color: 0x438fda, accent: 0x8de7f6, level: 16, size: 1.08 },
  Tititornado: { kind: 'bird', color: 0x377bc4, accent: 0x9bf1fa, level: 32, size: 1.3 },
  Tititan: { kind: 'bird', color: 0x4b7ba8, accent: 0xc4f7ff, level: 58, size: 1.6 },
  Scampik: { kind: 'ninja', color: 0x393747, accent: 0xf36b43, level: 1, size: 0.9 },
  Ninjaskorch: { kind: 'ninja', color: 0x33283a, accent: 0xff6740, level: 18, size: 1.15 },
  Kageblaze: { kind: 'ninja', color: 0x252433, accent: 0xff7147, level: 36, size: 1.45 },
  Kunyuki: { kind: 'ninja', color: 0x39455a, accent: 0xc9e4ff, level: 5, size: 0.9 },
  Shinobit: { kind: 'ninja', color: 0x303b52, accent: 0x7cb9ee, level: 18, size: 1.17 },
  Kagekung: { kind: 'ninja', color: 0x282e45, accent: 0x92a9f6, level: 35, size: 1.48 },
};
const EVOLUTION_LINES = [
  [['Fizzit', 1], ['Blazzip', 16], ['Voltrax', 34], ['Pyrovolt', 50]],
  [['Nipkit', 1], ['Nipclaw', 18], ['Nipreign', 36]],
  [['Ferribit', 1], ['Ferrigon', 24], ['Ferradrax', 38]],
  [['Tititoe', 1], ['Tititide', 16], ['Tititornado', 32], ['Tititan', 58]],
  [['Scampik', 1], ['Ninjaskorch', 18], ['Kageblaze', 36]],
  [['Kunyuki', 5], ['Shinobit', 18], ['Kagekung', 35]],
];
const TYPE_ADVANTAGE = { Fire: ['Nature', 'Dark'], Water: ['Fire', 'Fire'], Nature: ['Water', 'Metal'], Metal: ['Dark', 'Water'], Dark: ['Nature', 'Light'], Fighting: ['Dark', 'Metal'], Light: ['Dark'], Wind: ['Nature'] };
const TYPE_RESIST = { Fire: ['Water'], Water: ['Nature'], Nature: ['Fire'], Metal: ['Fire', 'Fighting'], Dark: ['Fighting'], Fighting: ['Wind'], Wind: ['Metal'] };
const MOVE_SETS = {
  Fire: [['Spark Spit', 1, 16], ['Flame Dash', 1, 21], ['Cinder Ring', 1, 15], ['Meteor Pounce', 1, 24]],
  Water: [['Bubble Burst', 2, 15], ['Ripple Kick', 2, 20], ['Tidal Spin', 2, 17], ['Chorus Wave', 2, 24]],
  Dark: [['Shadow Sneak', 3, 14], ['Night Swipe', 3, 19], ['Mischief Feint', 3, 16], ['Umbral Pounce', 3, 23]],
  Metal: [['Gear Bash', 4, 17], ['Magnet Rush', 4, 20], ['Scrap Shield', 4, 15], ['Overclock', 4, 25]],
  Nature: [['Vine Flick', 5, 16], ['Leaf Whirl', 5, 20], ['Pollen Puff', 5, 15], ['Wild Bloom', 5, 24]],
  Fighting: [['Quick Jab', 6, 16], ['Shadow Palm', 6, 20], ['Feint Step', 6, 14], ['Hundred Fists', 6, 25]],
  Wind: [['Gust Peck', 7, 15], ['Feather Rush', 7, 20], ['Tailwind', 7, 17], ['Sky Spiral', 7, 24]],
};
const state = {
  area: 0, questStep: 0, interior: 0, party: [{ name: 'Fizzit', type: 'Fire', level: 1, hp: 23, maxHp: 23, xp: 0, status: '' }], box: [], discovered: [], riddlesSolved: [], seenHints: [], medalIds: [],
  berries: 3, tonics: 2, coins: 20, battle: null, message: 'Your journey begins in Astra. Explore the trail and meet its Embermounds.',
  player: new THREE.Vector3(0, 0, 2), player2: new THREE.Vector3(1.25, 0, 3.1), velocity: new THREE.Vector3(), velocity2: new THREE.Vector3(),
  yaw: 0, pitch: 0.42, distance: 16, firstPerson: false, running: false, walkPhase: 0, walkPhase2: 0,
  wildTravel: 0, wildCooldown: 0,
  jumpY: [0, 0], jumpV: [0, 0], crouch2: false,
  returnPosition: new THREE.Vector3(), started: false, guard: false, toastTimer: 0, messageTimer: 0, lastSave: 0,
};

const keyDown = new Set();
const pressed = new Set();
const touchState = { stick: new THREE.Vector2(), stickId: null, action: false, berry: false, tonic: false, jump: false, crouch: false };
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 120);
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
} catch (error) {
  console.error(error);
  $('#welcome').classList.add('dismissed');
  $('#message-text').textContent = 'This browser could not start WebGL. Try a modern browser with hardware acceleration enabled.';
  $('#message-card').classList.add('visible');
}

let scene, worldRoot, actorRoot, playerOne, playerTwo, companion, companionTail, companionEars = [], questCreature, battleCreature, waterMesh, portalMesh, returnPortalMesh;
let pointerLook = null, lastFrame = performance.now(), soundEnabled = false, audioContext;
const biomeTextureNames = ['emberfield', 'whisperwood', 'moonlit-creek', 'gear-ruins', 'summit'];
const biomeTextures = [];
let activeTextureArea = -1;
const onlineSession = { socket: null, connected: false, roomCode: '', playerId: 0, peerPresent: false, lastSent: 0, peerTarget: null, peerYaw: 0 };
const vectorForward = new THREE.Vector3();
const vectorRight = new THREE.Vector3();
const desiredCamera = new THREE.Vector3();
const lookTarget = new THREE.Vector3();

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  sceneHost.appendChild(renderer.domElement);
  setupScene();
  playerOne = makeAdventurer(0x45678f, 0xc95032);
  playerTwo = makeAdventurer(0x438271, 0x39a99b);
  playerTwo.root.visible = false;
  companion = makeCreature(state.party[0].name, state.party[0].type, actorRoot, [0, 0, 0]);
  companion.root.userData.isCompanion = true;
  actorRoot.add(playerOne.root, playerTwo.root);
  rebuildWorld();
  updateInterface();
  requestAnimationFrame(frame);
}

function setupScene() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x93c8dc);
  scene.fog = new THREE.Fog(0x93c8dc, 44, 112);
  camera.position.set(8, 8, 9);
  scene.add(new THREE.HemisphereLight(0xe4f7ff, 0x566748, 2.05));
  const sun = new THREE.DirectionalLight(0xffedcf, 3.0);
  sun.position.set(-8, 15, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -18; sun.shadow.camera.right = 18;
  sun.shadow.camera.top = 18; sun.shadow.camera.bottom = -18;
  sun.shadow.bias = -0.0004;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xb2d8ff, 0.65);
  fill.position.set(8, 5, -10);
  scene.add(fill);
  worldRoot = new THREE.Group(); worldRoot.name = 'world';
  actorRoot = new THREE.Group(); actorRoot.name = 'actors';
  scene.add(worldRoot, actorRoot);
  loadBiomeTextures();
}

function loadBiomeTextures() {
  const area = state.area;
  if (activeTextureArea === area) return;
  const previous = biomeTextures[activeTextureArea];
  previous?.map?.dispose(); previous?.bumpMap?.dispose();
  for (let i = 0; i < biomeTextures.length; i++) biomeTextures[i] = undefined;
  activeTextureArea = area;
  const loader = new THREE.TextureLoader();
  const configure = (texture, color = false) => {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1, 1);
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    if (color) texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
  };
  const name = biomeTextureNames[area];
  const pair = biomeTextures[area] = {};
  loader.load(`${import.meta.env.BASE_URL}textures/${name}-albedo.jpg`, texture => {
    configure(texture, true); pair.map = texture; applyBiomeTexture(area, pair);
  });
  loader.load(`${import.meta.env.BASE_URL}textures/${name}-bump.png`, texture => {
    configure(texture); pair.bumpMap = texture; applyBiomeTexture(area, pair);
  });
}

function applyBiomeTexture(area, pair) {
  if (activeTextureArea !== area) return;
  const floor = worldRoot?.children.find(object => object.userData.terrainArea === area);
  if (!floor) return;
  floor.material.map = pair.map ?? null;
  floor.material.bumpMap = pair.bumpMap ?? null;
  floor.material.bumpScale = 0.075;
  floor.material.needsUpdate = true;
}

function mat(color, roughness = 0.9, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, ...extra });
}
function mesh(geometry, material, parent, position, scale = [1, 1, 1], castShadow = true) {
  const object = new THREE.Mesh(geometry, material);
  object.position.set(...position); object.scale.set(...scale);
  object.castShadow = castShadow; object.receiveShadow = true;
  parent.add(object);
  return object;
}
function box(parent, position, size, color, options = {}) {
  return mesh(new THREE.BoxGeometry(...size), mat(color, options.roughness ?? 0.9, options.material ?? {}), parent, position, [1, 1, 1], options.castShadow ?? true);
}
function sphere(parent, position, size, color, material = {}) {
  return mesh(new THREE.SphereGeometry(1, 16, 12), mat(color, 0.8, material), parent, position, size);
}
function cone(parent, position, radius, height, color, segments = 7) {
  return mesh(new THREE.ConeGeometry(radius, height, segments), mat(color), parent, position);
}
function disposeGroup(group) {
  while (group.children.length) {
    const child = group.children.pop();
    child.traverse((object) => {
      if (!object.isMesh) return;
      object.geometry?.dispose();
      if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
      else object.material?.dispose();
    });
    child.removeFromParent();
  }
}

function makeAdventurer(tunicColor, hatColor) {
  const root = new THREE.Group();
  const torso = new THREE.Group(); root.add(torso);
  const tunic = box(torso, [0, 0.92, 0], [0.58, 0.78, 0.38], tunicColor);
  box(torso, [0, 0.99, 0.245], [0.4, 0.48, 0.24], 0x76533d);
  box(torso, [0, 1.12, -0.205], [0.47, 0.12, 0.045], hatColor);
  const head = new THREE.Group(); head.position.set(0, 1.52, 0); torso.add(head);
  sphere(head, [0, 0, 0], [0.31, 0.34, 0.3], 0xf4c99c);
  box(head, [0, 0.08, -0.205], [0.48, 0.11, 0.07], hatColor);
  cone(head, [0, 0.33, 0.015], 0.26, 0.48, hatColor, 5);
  const eyes = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Group(); eye.position.set(side * 0.105, 0.035, -0.267); head.add(eye);
    sphere(eye, [0, 0, 0], [0.045, 0.061, 0.028], 0xfff7e8, { roughness: 0.35 });
    sphere(eye, [0, -0.005, -0.025], [0.019, 0.036, 0.014], 0x342d31, { roughness: 0.28 });
    sphere(eye, [-side * 0.006, 0.016, -0.036], [0.008, 0.012, 0.006], 0xffffff, { castShadow: false });
    eyes.push(eye);
  }
  box(head, [0, -0.14, -0.291], [0.075, 0.018, 0.014], 0x9c5a56, { castShadow: false });
  const armLeft = new THREE.Group(); armLeft.position.set(-0.34, 1.16, 0); torso.add(armLeft);
  box(armLeft, [0, -0.22, 0], [0.2, 0.48, 0.22], tunicColor);
  sphere(armLeft, [0, -0.49, -0.015], [0.13, 0.13, 0.14], 0xf4c99c);
  const armRight = new THREE.Group(); armRight.position.set(0.34, 1.16, 0); torso.add(armRight);
  box(armRight, [0, -0.22, 0], [0.2, 0.48, 0.22], tunicColor);
  sphere(armRight, [0, -0.49, -0.015], [0.13, 0.13, 0.14], 0xf4c99c);
  const legLeft = new THREE.Group(); legLeft.position.set(-0.16, 0.57, 0); root.add(legLeft);
  box(legLeft, [0, -0.13, 0], [0.22, 0.29, 0.25], 0x394251);
  const kneeLeft = new THREE.Group(); kneeLeft.position.y = -0.27; legLeft.add(kneeLeft);
  box(kneeLeft, [0, -0.11, 0], [0.19, 0.24, 0.22], 0x394251);
  const footLeft = new THREE.Group(); footLeft.position.set(0, -0.245, -0.055); kneeLeft.add(footLeft);
  box(footLeft, [0, 0, 0], [0.27, 0.13, 0.34], 0x332f34);
  const legRight = new THREE.Group(); legRight.position.set(0.16, 0.57, 0); root.add(legRight);
  box(legRight, [0, -0.13, 0], [0.22, 0.29, 0.25], 0x394251);
  const kneeRight = new THREE.Group(); kneeRight.position.y = -0.27; legRight.add(kneeRight);
  box(kneeRight, [0, -0.11, 0], [0.19, 0.24, 0.22], 0x394251);
  const footRight = new THREE.Group(); footRight.position.set(0, -0.245, -0.055); kneeRight.add(footRight);
  box(footRight, [0, 0, 0], [0.27, 0.13, 0.34], 0x332f34);
  sphere(root, [0, 0.008, 0], [0.42, 0.022, 0.32], 0x526344, { transparent: true, opacity: 0.48 });
  return { root, torso, head, eyes, tunic, armLeft, armRight, legLeft, legRight, kneeLeft, kneeRight, footLeft, footRight, animation: { crouch: 0, landing: 0, airborne: false, blinkOffset: Math.random() * 5 } };
}
function makeFizzit() {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  sphere(root, [0, 0.01, 0], [0.55, 0.022, 0.41], 0x526344, { transparent: true, opacity: 0.48 });
  sphere(body, [0, 0.54, 0.12], [0.62, 0.45, 0.79], 0xe4512e);
  sphere(body, [0, 1.02, -0.34], [0.48, 0.43, 0.44], 0xf07836);
  sphere(body, [0, 0.84, -0.7], [0.27, 0.17, 0.23], 0xffe1b5);
  for (const side of [-1, 1]) {
    const ear = new THREE.Group(); ear.position.set(side * 0.28, 1.37, -0.3); body.add(ear);
    cone(ear, [0, 0.28, 0], 0.24, 0.86, 0xdb4329, 5);
    cone(ear, [0, 0.25, -0.055], 0.12, 0.59, 0xffbf51, 5);
    companionEars.push(ear);
    sphere(body, [side * 0.19, 1.08, -0.69], [0.083, 0.115, 0.07], 0x4bc9e9, { metalness: 0.12, roughness: 0.3 });
    sphere(body, [side * 0.19, 1.08, -0.753], [0.026, 0.06, 0.018], 0x18202a);
    sphere(body, [side * 0.47, 0.87, -0.31], [0.22, 0.19, 0.18], 0xffaa4e);
    sphere(body, [side * 0.34, 0.22, 0.03], [0.16, 0.22, 0.19], 0xb94b32);
    sphere(body, [side * 0.34, 0.2, 0.49], [0.16, 0.22, 0.19], 0xb94b32);
  }
  sphere(body, [0, 0.82, -0.94], [0.055, 0.04, 0.04], 0x682e27);
  companionTail = new THREE.Group(); companionTail.position.set(0.05, 0.56, 0.78); body.add(companionTail);
  cone(companionTail, [0.12, 0.43, 0.31], 0.29, 0.9, 0xe94727, 6);
  cone(companionTail, [0.12, 0.49, 0.34], 0.16, 0.57, 0xffcf57, 6);
  return { root, body };
}

function makeCreature(name, type, parent, position) {
  const colors = { Fire: 0xeb6436, Dark: 0x735aab, Water: 0x5797d7, Metal: 0x9eabb0, Nature: 0x69ad61, Crown: 0xff9840 };
  const profile = CREATURE_PROFILES[name] ?? {};
  const color = profile.color ?? colors[type] ?? 0xd18c45;
  const accent = profile.accent ?? (type === 'Water' ? 0xa6ecf5 : 0xffcf72);
  const kind = profile.kind ?? (type === 'Water' ? 'bird' : type === 'Metal' ? 'metal' : type === 'Dark' ? 'shadow' : 'ember');
  const root = new THREE.Group(); root.position.set(...position); parent.add(root);
  root.scale.setScalar(profile.size ?? 1);
  sphere(root, [0, 0.02, 0], [0.55, 0.02, 0.4], 0x526344, { transparent: true, opacity: 0.4 });
  const bodySize = kind === 'bird' ? [0.46, 0.43, 0.58] : kind === 'ninja' ? [0.4, 0.52, 0.34] : kind === 'shadow' ? [0.58, 0.37, 0.72] : [0.52, 0.43, 0.52];
  const body = sphere(root, [0, kind === 'ninja' ? 0.58 : 0.52, 0], bodySize, color, { roughness: kind === 'metal' ? 0.35 : 0.8, metalness: kind === 'metal' ? 0.62 : 0 });
  const headPosition = kind === 'ninja' ? [0, 1.07, -0.13] : kind === 'bird' ? [0, 0.95, -0.28] : kind === 'shadow' ? [0, 0.88, -0.32] : [0, 0.92, -0.12];
  const headSize = kind === 'bird' ? [0.37, 0.32, 0.39] : kind === 'ninja' ? [0.34, 0.3, 0.35] : [0.35, 0.3, 0.34];
  sphere(root, headPosition, headSize, kind === 'bird' ? 0xf2f4e8 : color);
  if (kind === 'bird') {
    sphere(root, [0, 0.81, -0.55], [0.21, 0.19, 0.16], 0xf4f0df);
    const beak = cone(root, [0, 0.87, -0.73], 0.13, 0.24, 0xf3a447, 5); beak.rotation.x = -Math.PI / 2;
  } else if (kind === 'shadow') {
    sphere(root, [0, 0.79, -0.59], [0.23, 0.15, 0.18], 0xe6d6df);
  } else if (kind === 'ninja') {
    box(root, [0, 1.01, -0.42], [0.56, 0.14, 0.12], color === 0x39455a ? 0x252d43 : 0x201f2b);
    box(root, [0, 0.84, -0.37], [0.48, 0.09, 0.09], accent);
    box(root, [0.25, 0.85, -0.22], [0.36, 0.07, 0.075], accent).rotation.y = -0.4;
  } else {
    sphere(root, [0, 0.8, -0.43], [0.28, 0.12, 0.14], accent);
  }
  const eyeColor = kind === 'shadow' || kind === 'ninja' ? accent : 0x18202a;
  const eyeY = kind === 'ninja' ? 1.09 : 0.97;
  const eyeZ = kind === 'ninja' ? -0.437 : kind === 'bird' ? -0.58 : kind === 'shadow' ? -0.59 : -0.4;
  const eyes = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Group(); eye.position.set(side * 0.13, eyeY, eyeZ); root.add(eye);
    sphere(eye, [0, 0, 0], [0.075, 0.092, 0.045], eyeColor, { emissive: kind === 'shadow' || kind === 'ninja' ? eyeColor : 0x000000, emissiveIntensity: 0.16, roughness: 0.3 });
    sphere(eye, [-side * 0.02, 0.035, -0.038], [0.021, 0.025, 0.012], 0xffffff, { castShadow: false, roughness: 0.2 });
    eyes.push(eye);
  }
  const ears = [];
  if (kind !== 'bird') {
    for (const side of [-1, 1]) {
      const ear = cone(root, [side * 0.23, kind === 'ninja' ? 1.39 : 1.24, kind === 'ninja' ? -0.1 : -0.12], kind === 'shadow' ? 0.17 : 0.13, kind === 'shadow' ? 0.52 : 0.37, accent, 5);
      ear.rotation.z = -side * 0.12; ears.push(ear);
    }
  } else {
    const crest = cone(root, [0, 1.3, -0.24], 0.16, 0.42, accent, 5); crest.rotation.x = 0.18; ears.push(crest);
  }

  const tail = new THREE.Group(); tail.position.set(0.12, kind === 'ninja' ? 0.74 : 0.48, 0.35); root.add(tail);
  const wings = [];
  if (kind === 'bird') {
    for (const side of [-1, 1]) {
      const wing = new THREE.Group(); wing.position.set(side * 0.34, 0.68, 0.03); root.add(wing); wings.push(wing);
      sphere(wing, [side * 0.18, 0, 0], [0.34, 0.13, 0.24], color);
      for (let feather = 0; feather < 3; feather++) {
        const plume = sphere(wing, [side * (0.28 + feather * 0.07), -0.07 - feather * 0.035, -0.035], [0.19, 0.075, 0.13], accent);
        plume.rotation.z = side * -0.35;
      }
    }
    for (const side of [-1, 0, 1]) {
      const feather = cone(tail, [side * 0.16, 0.22 + (side === 0 ? 0.12 : 0), 0.26], 0.11, 0.42, accent, 5);
      feather.rotation.x = Math.PI * 0.78;
    }
    for (const side of [-1, 1]) sphere(root, [side * 0.18, 0.2, -0.02], [0.08, 0.2, 0.09], 0xe8aa58);
  } else if (kind === 'metal') {
    const ring = mesh(new THREE.TorusGeometry(0.3, 0.075, 8, 22), mat(accent, 0.34, { metalness: 0.72, emissive: 0x8a3b12, emissiveIntensity: 0.28 }), root, [0, 0.62, -0.42]);
    ring.rotation.y = 0.12;
    sphere(root, [0, 0.62, -0.5], [0.17, 0.17, 0.12], 0xffdc62, { emissive: 0xff9d27, emissiveIntensity: 0.9, roughness: 0.26 });
    const magnetArms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group(); arm.position.set(side * 0.43, 0.74, 0); root.add(arm); magnetArms.push(arm);
      box(arm, [side * 0.14, 0, 0], [0.3, 0.14, 0.18], 0x738697, { material: { metalness: 0.72, roughness: 0.3 } });
      box(arm, [side * 0.3, 0, 0], [0.14, 0.21, 0.23], side < 0 ? 0x3f99e0 : 0xe05247, { material: { metalness: 0.42, roughness: 0.3 } });
    }
    tail.add(mesh(new THREE.TorusGeometry(0.2, 0.055, 7, 16), mat(0x7d91a1, 0.32, { metalness: 0.72 }), tail, [0.16, 0.22, 0.28]));
    root.userData.magnetArms = magnetArms; root.userData.coreRing = ring;
    for (const side of [-1, 1]) sphere(root, [side * 0.28, 0.22, 0.05], [0.13, 0.18, 0.17], 0x4e6070, { metalness: 0.55 });
  } else if (kind === 'ninja') {
    box(root, [0, 0.42, -0.2], [0.62, 0.11, 0.38], 0x282733);
    for (const side of [-1, 1]) {
      const arm = sphere(root, [side * 0.43, 0.65, -0.04], [0.16, 0.34, 0.18], color); arm.rotation.z = side * -0.4;
      sphere(root, [side * 0.46, 0.28, 0.02], [0.15, 0.23, 0.16], 0x282733);
    }
    const scarf = box(tail, [0.1, 0.3, 0.28], [0.15, 0.08, 0.55], accent); scarf.rotation.x = -0.25;
    cone(tail, [-0.12, 0.44, 0.48], 0.12, 0.6, accent, 5).rotation.x = Math.PI * 0.76;
  } else {
    sphere(root, [0, 0.48, 0.36], [0.24, 0.19, 0.34], color);
    cone(tail, [0, 0.46, 0.55], 0.19, 0.62, color, 6).rotation.x = Math.PI * 0.78;
    cone(tail, [0, 0.5, 0.58], 0.12, 0.48, accent, 6).rotation.x = Math.PI * 0.78;
    for (const side of [-1, 1]) sphere(root, [side * 0.34, 0.2, 0.04], [0.13, 0.18, 0.17], color);
  }
  const baseY = position[1];
  body.userData.baseScaleY = body.scale.y;
  ears.forEach(ear => { ear.userData.baseRotationZ = ear.rotation.z; });
  return { root, body, eyes, ears, tail, wings, name, type, color, accent, kind, baseY, phase: name.length * 0.73 };
}

function animateCreature(creature, now, delta, battle = false) {
  if (!creature) return;
  const isFollowing = Boolean(creature.root.userData.isCompanion);
  const pace = creature.root.userData.followSpeed ?? 0;
  const gait = isFollowing ? Math.min(1, pace / 3.6) : 0;
  const phase = now * (battle ? 0.0048 : 0.0033) + creature.phase;
  const step = Math.sin(now * 0.009 + creature.phase);
  const bob = Math.sin(phase) * (battle ? 0.065 : 0.045) + gait * Math.abs(step) * 0.025;
  creature.root.position.y = creature.baseY + bob;
  creature.root.rotation.z = Math.sin(phase * 0.7) * (creature.kind === 'bird' ? 0.025 : 0.012) - step * gait * 0.025;
  creature.body.scale.y = creature.body.userData.baseScaleY * (1 + Math.sin(phase * 2) * 0.035 - gait * Math.max(0, -step) * 0.025);
  const tailRate = 1.4 + gait * 2;
  creature.tail.rotation.x = Math.sin(phase * tailRate) * (0.16 + gait * 0.1);
  creature.tail.rotation.z = Math.sin(phase * 0.9) * 0.11;
  const blink = Math.pow(Math.max(0, Math.sin(now * 0.00125 + creature.phase)), 34);
  creature.eyes.forEach(eye => { eye.scale.y = 1 - blink * 0.88; });
  creature.ears.forEach((ear, i) => { ear.rotation.z = ear.userData.baseRotationZ + Math.sin(phase * 1.3 + i) * (0.035 + gait * 0.1); });
  creature.wings.forEach((wing, i) => {
    const flap = Math.sin(phase * (gait ? 4.5 : 2.3) + i) * (gait ? 0.28 : 0.18);
    wing.rotation.z = (i === 0 ? -1 : 1) * (0.07 + flap);
  });
  const targetYaw = Math.atan2(-(state.player.x - creature.root.position.x), -(state.player.z - creature.root.position.z));
  if (Math.hypot(state.player.x - creature.root.position.x, state.player.z - creature.root.position.z) < 18) {
    creature.root.rotation.y += angleDiff(targetYaw, creature.root.rotation.y) * Math.min(1, delta * (battle ? 5 : 2.2));
  }
  if (creature.root.userData.magnetArms) creature.root.userData.magnetArms.forEach((arm, i) => { arm.rotation.z = Math.sin(phase * 1.5 + i) * (0.12 + gait * 0.2); });
  if (creature.root.userData.coreRing) creature.root.userData.coreRing.rotation.z = Math.sin(phase * 0.8) * 0.12;
}
function buildHouse(x, z, wallColor, roofColor, isShop) {
  const house = new THREE.Group(); house.position.set(x, 0, z); worldRoot.add(house);
  box(house, [0, 0.82, 0], [2.35, 1.64, 1.95], wallColor);
  const roof = mesh(new THREE.ConeGeometry(1.66, 1.18, 4), mat(roofColor), house, [0, 2.05, 0]); roof.rotation.y = Math.PI / 4;
  box(house, [0, 0.42, -0.99], [0.47, 0.82, 0.09], 0x704532);
  box(house, [-0.76, 1.1, -1.0], [0.42, 0.43, 0.06], 0x78bdd0, { material: { emissive: 0x17323b, roughness: 0.4 } });
  box(house, [0.76, 1.1, -1.0], [0.42, 0.43, 0.06], 0x78bdd0, { material: { emissive: 0x17323b, roughness: 0.4 } });
  if (isShop) {
    box(house, [0, 2.55, -1.03], [1.72, 0.38, 0.15], 0xffcd6d);
    box(house, [0, 2.25, -1.06], [1.86, 0.19, 0.15], 0x914338);
    for (let n = -1; n <= 1; n++) box(house, [n * 0.35, 2.25, -1.16], [0.12, 0.2, 0.02], 0xf6d495, { castShadow: false });
  } else box(house, [0, 2.12, -1.03], [1.25, 0.13, 0.09], 0xe9dac0);
  // A small lantern makes both doors easy to find at dusk.
  const lantern = sphere(house, [1.12, 1.47, -1.04], [0.1, 0.14, 0.08], 0xffb94f, { emissive: 0xff8e31, emissiveIntensity: 0.7 });
  house.userData.lantern = lantern; house.userData.lanternPhase = x * 0.8 + z * 0.35;
}

function buildTree(x, z, scale = 1) {
  const tree = new THREE.Group(); tree.position.set(x, 0, z); tree.scale.setScalar(scale); worldRoot.add(tree);
  box(tree, [0, 0.55, 0], [0.24, 1.1, 0.24], 0x75503a);
  const canopy = new THREE.Group(); canopy.position.set(0, 0.86, 0); tree.add(canopy);
  cone(canopy, [0, 0.36, 0], 0.82, 1.15, 0x398355, 7);
  cone(canopy, [0.05, 1.02, 0.01], 0.56, 0.95, 0x69a86a, 7);
  tree.userData.canopy = canopy; tree.userData.windPhase = (x * 0.7 + z * 0.45);
  return tree;
}

function buildWildGrass(x, z, seed) {
  const rng = seeded(seed);
  const tuftMat = mat(state.area === 2 ? 0x5caa80 : state.area === 3 ? 0x90975f : 0x6b9d51);
  for (let i = 0; i < 44; i++) {
    const angle = rng() * Math.PI * 2, radius = Math.sqrt(rng()) * 5.2;
    const blade = mesh(new THREE.ConeGeometry(0.12 + rng() * 0.1, 0.42 + rng() * 0.3, 4), tuftMat, worldRoot,
      [x + Math.cos(angle) * radius, 0.2, z + Math.sin(angle) * radius], [1, 1, 1], false);
    blade.rotation.z = (rng() - 0.5) * 0.5;
    blade.rotation.x = (rng() - 0.5) * 0.5;
    blade.userData.windBlade = { baseX: blade.rotation.x, baseZ: blade.rotation.z, phase: rng() * Math.PI * 2, sway: 0.025 + rng() * 0.035 };
  }
}

function buildWorldFloor() {
  const floorColor = state.interior ? (state.interior === 1 ? 0xa37c58 : 0x8f765e) : GROUND[state.area];
  const floorMaterial = mat(floorColor);
  const floor = mesh(new THREE.BoxGeometry(state.interior ? 22 : 76, 0.8, state.interior ? 22 : 76), floorMaterial, worldRoot, [0, -0.53, 0]);
  if (!state.interior) {
    floor.userData.terrainArea = state.area;
    applyBiomeTexture(state.area, biomeTextures[state.area] ?? {});
  }
  floor.receiveShadow = true;
}

function buildInterior() {
  buildWorldFloor();
  const wallColor = state.interior === 1 ? 0xe5c99c : 0xd6cab3;
  box(worldRoot, [-5.35, 1.65, 0], [0.3, 3.3, 11], wallColor);
  box(worldRoot, [5.35, 1.65, 0], [0.3, 3.3, 11], wallColor);
  box(worldRoot, [0, 1.65, 5.35], [11, 3.3, 0.3], wallColor);
  box(worldRoot, [-3.8, 1.65, -5.35], [3.4, 3.3, 0.3], wallColor);
  box(worldRoot, [3.8, 1.65, -5.35], [3.4, 3.3, 0.3], wallColor);
  if (state.interior === 1) {
    for (const x of [-3.85, 3.85]) {
      box(worldRoot, [x, 1.2, -1.7], [0.92, 2.3, 3.55], 0x704b34);
      for (let row = 0; row < 2; row++) for (let i = 0; i < 4; i++) sphere(worldRoot, [x + (i - 1.5) * 0.16, 0.76 + row * 0.8, -2.8 + i * 0.66], [0.15, 0.15, 0.15], [0xea7d44, 0x65b78a, 0x69a5d1, 0xf6c258][(i + row) % 4]);
    }
    box(worldRoot, [0, 0.6, -1.1], [3.6, 1.1, 0.85], 0x835636);
    box(worldRoot, [0, 1.18, -1.1], [3.75, 0.15, 0.92], 0xc39a64);
  } else {
    box(worldRoot, [-2.5, 0.19, 1], [3.1, 0.32, 3], 0x97646a);
    box(worldRoot, [-2.5, 0.58, 1], [2.4, 0.55, 2.3], 0xe1d0b0);
    box(worldRoot, [-2.5, 0.98, 1], [2.55, 0.17, 2.45], 0xf2e8d4);
    box(worldRoot, [3.5, 0.8, 2.5], [1.3, 1.6, 1.2], 0x765438);
    sphere(worldRoot, [4.25, 2.0, -2.5], [0.25, 0.35, 0.24], 0xffba62, { emissive: 0xff8d37, emissiveIntensity: 0.6 });
  }
}

function buildTerrain() {
  buildWorldFloor();
  // Each biome is a broad, traversable region with a winding trail to the next one.
  for (let i = 0; i < 76; i++) {
    const t = i / 75;
    const z = 35 - t * 70;
    const x = Math.sin(t * Math.PI * 2.2) * 3.2;
    box(worldRoot, [x, -0.105, z], [3.4, 0.04, 1.15], 0xd2bc91, { castShadow: false });
  }
  const rng = seeded(513 + state.area * 71);
  for (let i = 0; i < 235; i++) {
    let x = rng() * 70 - 35, z = rng() * 70 - 35;
    if (Math.abs(x - state.player.x) < 1.1 && Math.abs(z - state.player.z) < 1.1) continue;
    if (Math.abs(x - Math.sin(((35 - z) / 70) * Math.PI * 2.2) * 3.2) < 3.2) continue;
    if (state.area === 0 && ((Math.abs(x - 5) < 2 && Math.abs(z + 5) < 2) || (Math.abs(x + 5) < 2 && Math.abs(z + 4) < 2))) continue;
    if (state.area === 1) buildTree(x, z, 0.82 + rng() * 0.4);
    else if (state.area === 4) {
      cone(worldRoot, [x, 0.42, z], 0.75 + rng() * 0.4, 1.1, 0x8f8170, 5);
    } else if (state.area === 3) {
      box(worldRoot, [x, 0.32, z], [0.75 + rng(), 0.64, 0.6 + rng()], 0x817d70);
    } else if (i % 4 === 0) {
      cone(worldRoot, [x, 0.18, z], 0.28, 0.46, state.area === 2 ? 0x9ed1bd : 0xdcc176, 5);
    }
  }
  if (state.area > 0) {
    buildWildGrass(-16, 15, 181 + state.area);
    buildWildGrass(17, 3, 281 + state.area);
    buildWildGrass(-17, -20, 381 + state.area);
  } else {
    buildWildGrass(-16, 15, 181);
    buildWildGrass(17, 3, 281);
  }
  if (state.area === 2) {
    waterMesh = mesh(new THREE.BoxGeometry(18, 0.12, 2.2), new THREE.MeshStandardMaterial({ color: 0x58b7d1, roughness: 0.3, metalness: 0.05, transparent: true, opacity: 0.76 }), worldRoot, [0, -0.035, -2], [1, 1, 1], false);
    waterMesh.userData.water = true;
  }
  if (state.area === 0) {
    buildHouse(-5, -4, 0xd0c3a6, 0x667b99, false);
    buildHouse(5, -5, 0xe4c28e, 0xb64e38, true);
  }
  buildPortal();
  buildQuestMarker();
  buildAmbientLanterns();
}

function addGateSign(parent, headline, subtitle) {
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 144;
  const context = canvas.getContext('2d');
  context.fillStyle = '#10232ce8'; context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = '#f5d08b'; context.lineWidth = 7; context.strokeRect(5, 5, 502, 134);
  context.fillStyle = '#fff0cd'; context.textAlign = 'center'; context.font = 'bold 38px Georgia';
  context.fillText(headline, 256, 60, 480);
  context.fillStyle = '#a9ddd6'; context.font = 'bold 23px Arial';
  context.fillText(subtitle, 256, 105, 480);
  const texture = new THREE.CanvasTexture(canvas);
  const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false }));
  sign.position.set(0, 3.15, 0); sign.scale.set(3.6, 1.02, 1); parent.add(sign);
}
function makeGate(z, destination, returning = false) {
  const gate = new THREE.Group(); gate.position.set(0, 0, z); worldRoot.add(gate);
  const stone = returning ? 0x638e83 : 0x8e7358;
  box(gate, [-0.94, 1.13, 0], [0.24, 2.25, 0.32], stone);
  box(gate, [0.94, 1.13, 0], [0.24, 2.25, 0.32], stone);
  box(gate, [0, 2.3, 0], [2.18, 0.22, 0.34], returning ? 0x8ec7a7 : 0xd1ad70);
  const portal = sphere(gate, [0, 1.18, -0.03], [0.78, 1.03, 0.11], returning ? 0x8ed5b4 : 0x88dce7, {
    transparent: true, opacity: 0.67, emissive: returning ? 0x237d54 : 0x277e94, emissiveIntensity: 0.85, side: THREE.DoubleSide,
  });
  addGateSign(gate, destination.toUpperCase(), returning ? 'BACK · PRESS E' : 'AHEAD · PRESS E');
  return portal;
}
function buildPortal() {
  const nextLand = state.area < 4 ? AREAS[state.area + 1] : 'SUMMIT LOOKOUT';
  portalMesh = makeGate(-35.2, nextLand, false);
  returnPortalMesh = state.area > 0 ? makeGate(35.2, AREAS[state.area - 1], true) : null;
}

function buildQuestMarker() {
  const questMap = { 1: ['Nipkit', 'Dark', [-7, 0, -5]], 2: ['Tititoe', 'Water', [-7, 0, -5]], 3: ['Ferribit', 'Metal', [-7, 0, -5]] };
  if (!state.interior && questMap[state.area]) {
    const [name, type, position] = questMap[state.area];
    if ((state.area === 1 && state.questStep === 0) || (state.area === 2 && state.questStep === 1) || (state.area === 3 && state.questStep === 2)) {
      questCreature = makeCreature(name, type, worldRoot, position);
      sphere(worldRoot, [position[0], 1.65, position[2]], [0.22, 0.06, 0.22], 0xffd27a, { emissive: 0xffad42, emissiveIntensity: 0.55 });
    }
  }
  if (!state.interior && state.area === 4) {
    sphere(worldRoot, [0, 0.14, -30], [1.3, 0.12, 1], 0xd59c58, { emissive: 0x9d572d, emissiveIntensity: 0.24 });
  }
}

function buildAmbientLanterns() {
  for (let i = 0; i < 12; i++) {
    const phase = i * 2.1;
    const mote = sphere(worldRoot, [Math.sin(phase) * (3 + i % 3), 1 + (i % 4) * 0.48, Math.cos(phase * 0.7) * 3.4], [0.045, 0.045, 0.045], state.area === 2 ? 0xa5e9ee : 0xffcb71, { emissive: state.area === 2 ? 0x54cde4 : 0xffa438, emissiveIntensity: 0.9 });
    mote.userData.mote = { phase, base: mote.position.clone() };
  }
}

function rebuildWorld() {
  disposeGroup(worldRoot);
  worldRoot = new THREE.Group(); worldRoot.name = 'world'; scene.add(worldRoot);
  if (!state.interior) loadBiomeTextures();
  const skyColors = [0x9bd1e5, 0x8abfa4, 0x83c4d5, 0x9f9e80, 0xf4a66b];
  scene.background.setHex(skyColors[state.area]);
  scene.fog.color.setHex(skyColors[state.area]);
  scene.fog.near = 23; scene.fog.far = state.area === 1 ? 35 : 49;
  questCreature = null; battleCreature = null; waterMesh = null; portalMesh = null; returnPortalMesh = null;
  if (state.interior) buildInterior(); else buildTerrain();
  updateInterface();
}

function seeded(seed) {
  let t = seed;
  return () => { t = (t * 1664525 + 1013904223) >>> 0; return t / 4294967296; };
}

function startEncounter(name, type, boss = false, quest = false) {
  if (state.battle) return;
  state.battle = { name, type, level: boss ? 5 : (CREATURE_PROFILES[name]?.level ?? (name === 'Nipkit' ? 1 : 2)), hp: 0, maxHp: 0, boss, quest };
  state.battle.maxHp = 18 + state.battle.level * 5;
  state.battle.hp = state.battle.maxHp;
  state.guard = false;
  if (questCreature) questCreature.root.visible = false;
  const forward = new THREE.Vector3(-Math.sin(state.yaw), 0, -Math.cos(state.yaw));
  const foeSpot = state.player.clone().addScaledVector(forward, 4.0);
  const allySpot = state.player.clone().addScaledVector(forward, 1.3);
  const battleGround = mesh(new THREE.CylinderGeometry(1.15, 1.3, 0.18, 12), mat(boss ? 0x755344 : 0x64816e), worldRoot, [foeSpot.x, 0.02, foeSpot.z]);
  battleGround.scale.set(1.2, 1, 1);
  const foePlatform = mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.16, 12), mat(boss ? 0xa65a3f : 0x93604c), worldRoot, [foeSpot.x, 0.11, foeSpot.z]);
  foePlatform.scale.set(1.25, 1, 0.9);
  mesh(new THREE.CylinderGeometry(0.72, 0.82, 0.12, 12), mat(0x3e8091), worldRoot, [allySpot.x, 0.08, allySpot.z], [1.2, 1, 0.8]);
  battleCreature = makeCreature(name, type, worldRoot, [foeSpot.x, 0.2, foeSpot.z - 0.12]);
  state.distance = 12;
  state.message = boss ? 'Cindercrown guards the beacon. Stand together and fight!' : `A wild ${name} appears! Weaken it, then befriend it.`;
  chirp(530, 0.12);
  updateInterface(); showMessage(state.message, 3600);
}

function interact() {
  if (state.battle) return;
  if (state.interior) {
    state.interior = 0;
    state.player.copy(state.returnPosition);
    state.player2.copy(state.returnPosition).add(new THREE.Vector3(1.3, 0, 0.8));
    rebuildWorld(); setMessage('You step outside into Emberfield.'); return;
  }
  if (state.area === 0) {
    const building = nearbyBuilding(state.player);
    if (building) {
      state.interior = building;
      state.returnPosition.copy(state.player);
      state.player.set(0, 0, -3.35); state.player2.set(1.2, 0, -2.5);
      rebuildWorld();
      setMessage(building === 1 ? 'Welcome! Use the shop buttons to stock up, or E to leave.' : 'You are home. Rest to heal your whole team, or E to leave.');
      return;
    }
  }
  if (state.area === 1 && state.questStep === 0 && near(state.player, new THREE.Vector3(-7, 0, -5), 2.5)) {
    startEncounter('Nipkit', 'Dark', false, true); return;
  }
  if (state.area === 2 && state.questStep === 1 && near(state.player, new THREE.Vector3(-7, 0, -5), 2.5)) {
    startEncounter('Tititoe', 'Water', false, true); return;
  }
  if (state.area === 3 && state.questStep === 2 && near(state.player, new THREE.Vector3(-7, 0, -5), 2.5)) {
    startEncounter('Ferribit', 'Metal', false, true); return;
  }
  if (state.area === 4 && state.questStep === 3 && near(state.player, new THREE.Vector3(0, 0, -30), 3)) {
    startEncounter('Cindercrown', 'Crown', true, true); return;
  }
  if (near(state.player, new THREE.Vector3(0, 0, -35.2), 3.3)) {
    if (state.area === 4) {
      setMessage('You have reached the Summit Lookout. The return gate is behind you.');
      return;
    }
    if (state.area > 0 && state.questStep < state.area) {
      setMessage('The gate is sealed by the trail ward. Complete this land’s quest to open the next path.');
      return;
    }
    const previousArea = state.area;
    state.area++;
    state.player.set(0, 0, 31.2); state.player2.set(1.4, 0, 32.2);
    rebuildWorld();
    const arrivals = [
      'Quest: The Little Thief. Find Nipkit in Whisperwood and earn its trust.',
      'Quest: Three Notes. Follow Tititoe’s song to Moonlit Creek.',
      'Quest: The Scrap Beast. Help Ferribit in the Old Gear Ruins.',
      'The summit gate opens. The beacon waits above!',
    ];
    setMessage(arrivals[previousArea] || ('Welcome to ' + AREAS[state.area] + '.'));
    return;
  }
  if (state.area > 0 && near(state.player, new THREE.Vector3(0, 0, 35.2), 3.3)) {
    const previousLand = AREAS[state.area - 1];
    state.area--;
    state.player.set(0, 0, -31.2); state.player2.set(1.4, 0, -30.2);
    rebuildWorld();
    setMessage('You returned to ' + previousLand + '. The forward gate is at the far end of the trail.');
    return;
  }
  if (state.area === 0) setMessage('Explore the village. The red roof is the shop; the blue roof is your house.');
  else if (state.area < 4) setMessage('Look for the glowing Embermound and press E to begin its encounter.');
  else setMessage('The summit beacon is just ahead. Press E when you reach it.');
}

function nearbyBuilding(position) {
  if (state.area !== 0 || state.interior) return 0;
  if (Math.hypot(position.x - 5, position.z + 5.95) < 2.25) return 1;
  if (Math.hypot(position.x + 5, position.z + 4.95) < 2.25) return 2;
  return 0;
}
function near(a, b, distance) { return Math.hypot(a.x - b.x, a.z - b.z) < distance; }

function movesFor(creature) { return MOVE_SETS[creature.type] ?? MOVE_SETS.Fire; }
function awardXp(creature, amount) {
  creature.xp = (creature.xp || 0) + amount;
  const messages = [];
  while (creature.level < 100 && creature.xp >= creature.level * 5) {
    creature.xp -= creature.level * 5;
    creature.level++;
    creature.maxHp += 4; creature.hp = Math.min(creature.maxHp, creature.hp + 4);
    messages.push(`${creature.name} reached Lv. ${creature.level}`);
    const line = EVOLUTION_LINES.find(entries => entries.some(([name]) => name === creature.name));
    const current = line?.findIndex(([name]) => name === creature.name) ?? -1;
    const next = line?.[current + 1];
    if (next && creature.level >= next[1]) {
      const oldName = creature.name; creature.name = next[0];
      creature.type = CREATURE_PROFILES[creature.name]?.kind === 'metal' ? 'Metal' : CREATURE_PROFILES[creature.name]?.kind === 'bird' ? 'Water' : CREATURE_PROFILES[creature.name]?.kind === 'shadow' ? 'Dark' : CREATURE_PROFILES[creature.name]?.kind === 'ninja' ? (['Kunyuki','Shinobit','Kagekung'].includes(creature.name) ? 'Fighting' : 'Fire') : 'Fire';
      if (creature === state.party[0]) syncCompanion();
      messages.push(`${oldName} evolved into ${creature.name}!`);
    }
  }
  return messages;
}
function typeMultiplier(moveType, targetType) {
  if (TYPE_ADVANTAGE[moveType]?.includes(targetType)) return 1.6;
  if (TYPE_RESIST[moveType]?.includes(targetType)) return 0.65;
  return 1;
}
function attack(moveIndex, player2Turn = false) {
  if (!state.battle) return;
  const lead = state.party[0];
  if (!lead || lead.hp <= 0) return setMessage('Choose a healthy partner in your PARTY.');
  const move = movesFor(lead)[moveIndex] ?? movesFor(lead)[0];
  const [moveName, moveType, power] = move;
  let multiplier = typeMultiplier(moveType, state.battle.type);
  if (moveType === lead.type) multiplier *= 1.2;
  const critical = Math.random() < 0.08 ? 1.5 : 1;
  const damage = Math.max(1, Math.floor((power + lead.level * 0.8 + Math.random() * 5) * multiplier * critical));
  state.battle.hp -= damage;
  const xpMessages = awardXp(lead, 3 + Math.floor(state.battle.level / 3));
  const effectiveness = multiplier >= 1.6 ? ' It is super effective!' : multiplier <= 0.65 ? ' The foe resists the move.' : '';
  state.message = `${player2Turn ? 'Player 2 helps! ' : ''}${lead.name} uses ${moveName} for ${damage} damage.${critical > 1 ? ' Critical hit!' : ''}${effectiveness} ${xpMessages.join('. ')}`.trim();
  if (Math.random() < 0.16 && !state.battle.status) { state.battle.status = moveType === 'Fire' ? 'scorched' : moveType === 'Dark' ? 'shaken' : moveType === 'Water' ? 'soaked' : ''; if (state.battle.status) state.message += ` The foe is ${state.battle.status}!`; }
  chirp(620 + moveIndex * 90, 0.13);
  updateInterface(); showMessage(state.message, 2100);
  if (state.battle.hp <= 0) { victory(); return; }
  enemyTurn();
}
function enemyTurn() {
  if (!state.battle) return;
  let lead = state.party[0];
  if (!lead) return;
  if (lead.status === 'scorched') { lead.hp = Math.max(0, lead.hp - Math.max(1, Math.floor(lead.maxHp * 0.04))); state.message += ` ${lead.name} takes scorch damage.`; }
  if (lead.hp === 0) {
    const next = state.party.findIndex((creature, index) => index > 0 && creature.hp > 0);
    if (next >= 0) { const [switching] = state.party.splice(next, 1); state.party.unshift(switching); lead = switching; syncCompanion(); state.message += ` ${switching.name} steps in!`; }
    else { state.message += ' Your team needs a rest at home.'; state.battle = null; state.coins = Math.max(0, state.coins - 5); state.party.forEach(creature => { creature.hp = Math.max(1, Math.ceil(creature.maxHp * 0.25)); }); rebuildWorld(); updateInterface(); showMessage(state.message, 2400); return; }
  }
  const base = Math.max(1, Math.floor(state.battle.level * 1.5 + Math.random() * 5 + (lead.status === 'shaken' ? 2 : 0)) - (state.guard ? 5 : 0));
  lead.hp = Math.max(0, lead.hp - base);
  state.guard = false;
  state.message += ` ${state.battle.name} hits back for ${base}.`;
  if (Math.random() < 0.08 && !lead.status) { lead.status = state.battle.type === 'Fire' ? 'scorched' : 'shaken'; state.message += ` ${lead.name} is ${lead.status}!`; }
  if (lead.hp === 0) {
    const next = state.party.findIndex((creature, index) => index > 0 && creature.hp > 0);
    if (next >= 0) { const [switching] = state.party.splice(next, 1); state.party.unshift(switching); syncCompanion(); state.message += ` ${switching.name} steps in!`; }
    else { state.message += ' Your team needs a rest at home.'; state.battle = null; state.coins = Math.max(0, state.coins - 5); state.party.forEach(creature => { creature.hp = Math.max(1, Math.ceil(creature.maxHp * 0.25)); }); rebuildWorld(); }
  }
  if (state.battle?.status === 'scorched' || state.battle?.status === 'shaken') { state.battle.hp -= Math.max(1, Math.floor(state.battle.maxHp * 0.04)); state.message += ' The foe suffers from its condition.'; if (state.battle.hp <= 0) return victory(); }
  updateInterface(); showMessage(state.message, 2200);
}
function guard() {
  if (!state.battle) return;
  state.guard = true; state.message = 'Both players brace for the next strike.'; enemyTurn();
}
function capture() {
  if (!state.battle || state.battle.boss) return;
  const catchChance = Math.min(0.9, 0.12 + (1 - state.battle.hp / state.battle.maxHp) * 0.9);
  if (Math.random() < catchChance) {
    const caught = state.battle;
    const newPartner = { name: caught.name, type: caught.type, level: caught.level, hp: caught.maxHp, maxHp: caught.maxHp, xp: 0, status: '' };
    if (!state.discovered.includes(caught.name)) state.discovered.push(caught.name);
    if (state.party.length < 6) state.party.push(newPartner); else state.box.push(newPartner);
    state.coins += 4;
    const completedStep = state.questStep;
    if (caught.quest) state.questStep = Math.min(4, state.questStep + 1);
    const reward = caught.quest ? ([8, 12, 15, 0][completedStep] || 0) : 0;
    state.coins += reward;
    if (caught.quest && completedStep === 0) state.berries++;
    if (caught.quest && completedStep === 1) state.tonics++;
    state.battle = null;
    const questTitle = ['THE LITTLE THIEF', 'THREE NOTES', 'THE SCRAP BEAST'][completedStep];
    state.message = caught