import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from './supabase-config.js';
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, { realtime: { params: { eventsPerSecond: 20 } } });
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import './style.css';
import { setupAvatarCatalog } from './avatar-catalog.js';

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
  ['Ferribit', 'ferribit-line-ember.webp', 'Ferribit, from the scrap-built line.', 'inset(9.8% 30.8% 77.7% 58.5%)'],
  ['Ferrigon', 'ferribit-line-ember.webp', 'Ferrigon, from the scrap-built line.', 'inset(9.8% 18.3% 77.7% 70.5%)'],
  ['Ferradrax', 'ferribit-line-ember.webp', 'Ferradrax, from the scrap-built line.', 'inset(9.4% 1.8% 77.7% 83.9%)'],
  ['Nipkit', 'nipkit-line.webp', 'Nipkit, from the mischievous dark line.', 'inset(8.9% 51.8% 64.3% 25.9%)'],
  ['Nipclaw', 'nipkit-line.webp', 'Nipclaw, from the mischievous dark line.', 'inset(8.9% 27.2% 64.3% 50.4%)'],
  ['Nipreign', 'nipkit-line.webp', 'Nipreign, from the mischievous dark line.', 'inset(5.4% 1.3% 64.3% 75.4%)'],
  ['Fizzit', 'fizzit-line.webp', 'Fizzit, from the spark line.', 'inset(3.6% 36.2% 80.8% 52.7%)'],
  ['Blazzip', 'fizzit-line.webp', 'Blazzip, from the spark line.', 'inset(3.6% 23.7% 80.8% 65.2%)'],
  ['Voltrax', 'fizzit-line.webp', 'Voltrax, from the spark line.', 'inset(3.6% 4.5% 80.8% 79.5%)'],
  ['Pyrovolt', 'fizzit-line.webp', 'Pyrovolt, from the spark line.', 'inset(66.1% 57.1% 15.2% 17.9%)'],
  ['Scampik', 'ember-ninja-line.webp', 'Scampik, from the ember ninja line.', 'inset(7.8% 66.5% 71.7% 15.2%)'],
  ['Ninjaskorch', 'ember-ninja-line.webp', 'Ninjaskorch, from the ember ninja line.', 'inset(7.3% 33.9% 74.6% 47.8%)'],
  ['Kageblaze', 'ember-ninja-line.webp', 'Kageblaze, from the ember ninja line.', 'inset(7.3% 4.5% 67.8% 75.9%)'],
  ['Kunyuki', 'early-ninja-line.webp', 'Kunyuki, from the early-route ninja line.', 'inset(1.0% 62.5% 78.0% 16.1%)'],
  ['Shinobit', 'early-ninja-line.webp', 'Shinobit, from the early-route ninja line.', 'inset(1.5% 37.5% 78.0% 40.6%)'],
  ['Kagekung', 'early-ninja-line.webp', 'Kagekung, from the early-route ninja line.', 'inset(1.0% 10.7% 77.5% 64.3%)'],
  ['Tititoe', 'tititoe-line.webp', 'Tititoe, from the singing water line.', 'inset(5.4% 41.5% 76.1% 46.9%)'],
  ['Tititide', 'tititoe-line.webp', 'Tititide, from the singing water line.', 'inset(5.4% 28.6% 76.1% 59.4%)'],
  ['Tititornado', 'tititoe-line.webp', 'Tititornado, from the singing water line.', 'inset(5.4% 15.6% 76.1% 72.3%)'],
  ['Tititan', 'tititoe-line.webp', 'Tititan, from the singing water line.', 'inset(5.4% 2.2% 76.1% 85.3%)'],
  ['Ferribit Line · Cobalt', 'ferribit-line-cobalt.webp', 'An alternate color study for the magnetic metal creatures.'],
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
const touchState = { stick: new THREE.Vector2(), stickId: null, action: false, berry: false, tonic: false, jump: false, crouch: false, sprint: false };
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 120);
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance', precision: 'highp' });
} catch (error) {
  console.error(error);
  $('#welcome').classList.add('dismissed');
  $('#message-text').textContent = 'This browser could not start WebGL. Try a modern browser with hardware acceleration enabled.';
  $('#message-card').classList.add('visible');
}

let playerEditorActive = false;
let playerEditData = (()=>{try{return JSON.parse(localStorage.getItem('emberbound-player-model-edits')||'{}')}catch{return {}}})();
let scene, worldRoot, actorRoot, playerOne, playerTwo, companion, companionTail, companionEars = [], questCreature, battleCreature, waterMesh, portalMesh, returnPortalMesh;
let hemiLight, sunLight, fillLight, cloudRoot, dayNightClock = 0;
let pointerLook = null, lastFrame = performance.now(), soundEnabled = false, audioContext;
const biomeTextureNames = ['emberfield', 'whisperwood', 'moonlit-creek', 'gear-ruins', 'summit'];
const biomeTextures = [];
let activeTextureArea = -1;
let terrainBumpTexture = null;
let trainerProfile = { name: 'WAYFARER', outfit: '#e26c45', skin: '#f1c49a', hair: 'swept', gear: 'scarf',  };
const onlineSession = { channel: null, connected: false, roomCode: '', playerId: '', peerPresent: false, lastSent: 0, peerTarget: null, peerYaw: 0, joinTimeout: null };
const vectorForward = new THREE.Vector3();
const vectorRight = new THREE.Vector3();
const desiredCamera = new THREE.Vector3();
const lookTarget = new THREE.Vector3();

if (renderer) {
  const isCompactDevice = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isCompactDevice ? 1.35 : 1.85));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = true;
  renderer.useLegacyLights = false;
  renderer.info.autoReset = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.sortObjects = true;
  renderer.setClearColor(0x93c8dc, 1);
  sceneHost.appendChild(renderer.domElement);
  window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    const compact = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, compact ? 1.35 : 1.85));
    renderer.setSize(innerWidth, innerHeight);
  }, { passive: true });
  setupScene();
  playerOne = makeAdventurer(0x45678f, 0xc95032);
  playerTwo = makeAdventurer(0x438271, 0x39a99b);
  playerTwo.root.visible = false;
  companion = makeCreature(state.party[0].name, state.party[0].type, actorRoot, [0, 0, 0]);
  actorRoot.add(playerOne.root, playerTwo.root);
  rebuildWorld();
  updateInterface();
  requestAnimationFrame(frame);
}

function setupScene() {
  scene = new THREE.Scene();
  const environmentGenerator = new THREE.PMREMGenerator(renderer);
  const studioEnvironment = new RoomEnvironment();
  const environmentTarget = environmentGenerator.fromScene(studioEnvironment, 0.04);
  scene.environment = environmentTarget.texture;
  scene.environmentIntensity = 0.48;
  terrainBumpTexture = makeTerrainBumpTexture();
  studioEnvironment.dispose();
  environmentGenerator.dispose();
  scene.background = new THREE.Color(0x93c8dc);
  scene.fog = new THREE.Fog(0x93c8dc, 44, 112);
  camera.position.set(8, 8, 9);
  hemiLight = new THREE.HemisphereLight(0xe4f7ff, 0x566748, 1.75);
  scene.add(hemiLight);
  sunLight = new THREE.DirectionalLight(0xffedcf, 2.35);
  sunLight.position.set(-8, 15, 8);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(matchMedia('(max-width: 760px), (pointer: coarse)').matches ? 1024 : 2048, matchMedia('(max-width: 760px), (pointer: coarse)').matches ? 1024 : 2048);
  sunLight.shadow.camera.left = -42; sunLight.shadow.camera.right = 42;
  sunLight.shadow.camera.top = 42; sunLight.shadow.camera.bottom = -42;
  sunLight.shadow.camera.near = 0.5; sunLight.shadow.camera.far = 110;
  sunLight.shadow.normalBias = 0.035; sunLight.shadow.bias = -0.00012;
  sunLight.shadow.radius = 3;
  scene.add(sunLight);
  fillLight = new THREE.DirectionalLight(0xb2d8ff, 0.55);
  fillLight.position.set(8, 5, -10);
  scene.add(fillLight);
  cloudRoot = new THREE.Group(); cloudRoot.name = 'moving-clouds'; scene.add(cloudRoot);
  buildCloudLayer();
  worldRoot = new THREE.Group(); worldRoot.name = 'world';
  actorRoot = new THREE.Group(); actorRoot.name = 'actors';
  scene.add(worldRoot, actorRoot);
  loadBiomeTextures();
}

function buildCloudLayer() {
  const cloudMaterial = new THREE.MeshStandardMaterial({ color: 0xf7fbff, roughness: 1, transparent: true, opacity: 0.78, depthWrite: false });
  for (let i = 0; i < 7; i++) {
    const cloud = new THREE.Group();
    const x = (i % 4) * 19 - 29, y = 12 + (i % 3) * 2.2, z = -29 + Math.floor(i / 4) * 37;
    for (let p = 0; p < 4; p++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), cloudMaterial);
      puff.position.set((p - 1.5) * 1.05, Math.sin(p * 1.7) * 0.22, (p % 2) * 0.25);
      puff.scale.set(1.7 - Math.abs(p - 1.5) * 0.28, 0.48 + (p % 2) * 0.12, 0.72);
      cloud.add(puff);
    }
    cloud.position.set(x, y, z); cloud.userData.drift = 0.45 + (i % 3) * 0.18;
    cloudRoot.add(cloud);
  }
}

function updateDayNight(delta, now) {
  dayNightClock = (dayNightClock + delta / 240) % 1;
  const sunHeight = Math.sin(dayNightClock * Math.PI * 2 - Math.PI / 2);
  const daylight = THREE.MathUtils.smoothstep(sunHeight, -0.28, 0.42);
  const dusk = 1 - Math.min(1, Math.abs(sunHeight) * 2.2);
  const sky = new THREE.Color(0x101a38).lerp(new THREE.Color(0x92c9df), daylight);
  sky.lerp(new THREE.Color(0xf2a16e), dusk * 0.34);
  scene.background.copy(sky);
  scene.fog.color.copy(sky);
  hemiLight.intensity = 0.42 + daylight * 1.42;
  sunLight.intensity = 0.12 + daylight * 2.25;
  sunLight.color.setRGB(1, 0.72 + daylight * 0.2, 0.56 + daylight * 0.4);
  sunLight.position.set(Math.cos(dayNightClock * Math.PI * 2) * 24, 5 + Math.max(0, sunHeight) * 23, Math.sin(dayNightClock * Math.PI * 2) * 18);
  fillLight.intensity = 0.18 + (1 - daylight) * 0.62;
  cloudRoot.visible = !state.interior;
  cloudRoot.children.forEach(cloud => {
    cloud.position.x += cloud.userData.drift * delta;
    if (cloud.position.x > 42) cloud.position.x = -42;
    cloud.position.z += Math.sin(now * 0.00012 + cloud.position.x) * delta * 0.025;
  });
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
  // Skip bump maps on mobile: albedo alone keeps the world readable with less memory and bandwidth.
}

function applyBiomeTexture(area, pair) {
  if (activeTextureArea !== area) return;
  const floor = worldRoot?.children.find(object => object.userData.terrainArea === area);
  if (!floor) return;
  floor.material.map = pair.map ?? null;
  floor.material.bumpMap = null;
  floor.material.bumpScale = 0.075;
  floor.material.needsUpdate = true;
}

function makeTerrainBumpTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(256, 256);
  let seed = 94731;
  for (let i = 0; i < image.data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const grain = 105 + (seed / 4294967296) * 105;
    image.data[i] = image.data[i + 1] = image.data[i + 2] = grain;
    image.data[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  for (let i = 0; i < 180; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const x = (seed / 4294967296) * 256;
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const y = (seed / 4294967296) * 256;
    const radius = 1 + (seed % 8);
    ctx.fillStyle = (seed & 1) ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.2)';
    ctx.beginPath(); ctx.ellipse(x, y, radius * 1.8, radius, seed * 0.00001, 0, Math.PI * 2); ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(18, 18);
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function mat(color, roughness = 0.9, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.025, ...extra });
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

function makeAdventurer(tunicColor, hatColor, customization = trainerProfile) {
  // Rounded, expressive creature-trainer proportions: oversized head, soft forms,
  // bright adventure jacket and readable details at the game's normal camera distance.
  const root = new THREE.Group();
  const torso = new THREE.Group();
  root.add(torso);

  const skinColor = new THREE.Color(customization.skin || '#f1c49a');
  const jacketColor = new THREE.Color(customization.outfit || tunicColor);
  const pantsColor = 0x344052;
  const makeMat = (color, roughness = 0.82, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, ...extra });
  const skinMat = makeMat(skinColor);
  const jacketMat = makeMat(jacketColor);
  const trimMat = makeMat(hatColor, 0.7);
  const darkMat = makeMat(0x202331);
  const hairMat = makeMat(customization.hair === 'long' ? 0x342b3c : 0x292633);
  const whiteMat = makeMat(0xfff8e9, 0.45);
  const irisMat = makeMat(0x4b8fc5, 0.42);
  const shoeMat = makeMat(0x303342);
  const soleMat = makeMat(0xf0e8d5);
  const seamMat = makeMat(0xf6d58a, 0.65);

  function add(geometry, material, parent, position = [0, 0, 0], scale = [1, 1, 1]) {
    const object = new THREE.Mesh(geometry, material);
    object.position.set(...position);
    object.scale.set(...scale);
    object.castShadow = true;
    object.receiveShadow = true;
    parent.add(object);
    return object;
  }
  function ball(parent, position, scale, material, segments = 20) {
    return add(new THREE.SphereGeometry(1, segments, 16), material, parent, position, scale);
  }
  function capsule(parent, position, radius, length, material, rotation = [0, 0, 0]) {
    const object = add(new THREE.CapsuleGeometry(radius, length, 5, 10), material, parent, position);
    object.rotation.set(...rotation);
    return object;
  }
  function tube(parent, points, radius, material) {
    const curve = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)));
    return add(new THREE.TubeGeometry(curve, 18, radius, 8, false), material, parent);
  }

  // Rounded jacket torso with a bright zipper and pockets.
  ball(torso, [0, 1.02, 0], [0.37, 0.52, 0.29], jacketMat, 24);
  ball(torso, [0, 0.72, 0.015], [0.34, 0.23, 0.28], jacketMat, 20);
  tube(torso, [[0, 1.43, -0.255], [0, 1.13, -0.302], [0, 0.83, -0.27]], 0.012, seamMat);
  ball(torso, [-0.205, 0.98, -0.235], [0.09, 0.105, 0.025], trimMat, 14);
  ball(torso, [0.205, 0.98, -0.235], [0.09, 0.105, 0.025], trimMat, 14);
  // Backpack peeks around the shoulders.
  ball(torso, [0, 1.12, 0.285], [0.29, 0.36, 0.16], makeMat(0x73513a), 18);
  tube(torso, [[-0.25, 1.34, -0.08], [-0.31, 1.08, -0.12], [-0.25, 0.84, -0.08]], 0.035, darkMat);
  tube(torso, [[0.25, 1.34, -0.08], [0.31, 1.08, -0.12], [0.25, 0.84, -0.08]], 0.035, darkMat);

  // Big friendly head and face.
  const head = new THREE.Group();
  head.position.set(0, 1.58, 0);
  torso.add(head);
  ball(head, [0, 0, 0], [0.39, 0.43, 0.34], skinMat, 28);
  // Hair cap and chunky swept locks.
  ball(head, [0, 0.265, 0.015], [0.405, 0.23, 0.35], hairMat, 24);
  const fringe = [
    [-0.23, 0.22, -0.22, -0.12], [-0.08, 0.30, -0.25, -0.18],
    [0.09, 0.28, -0.25, -0.16], [0.24, 0.20, -0.20, -0.10]
  ];
  for (const [x, y, z, depth] of fringe) {
    const lock = ball(head, [x, y, z], [0.13, 0.16, 0.13], hairMat, 14);
    lock.rotation.z = x * -0.7;
  }
  if (customization.hair === 'spiky') {
    for (const [x, y, z, tilt] of [[-0.22,0.39,0.02,-0.35],[-0.05,0.48,0.03,-0.1],[0.13,0.43,0.02,0.3],[0.27,0.34,0.02,0.55]]) {
      const spike = add(new THREE.ConeGeometry(0.105, 0.25, 8), hairMat, head, [x,y,z]);
      spike.rotation.z = tilt;
    }
  }
  // Trainer headband with a small emblem.
  tube(head, [[-0.31,0.19,-0.19],[-0.16,0.13,-0.305],[0,0.12,-0.33],[0.16,0.13,-0.305],[0.31,0.19,-0.19]], 0.035, trimMat);
  ball(head, [0, 0.145, -0.342], [0.065, 0.055, 0.018], seamMat, 12);

  const eyes = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Group();
    eye.position.set(side * 0.145, -0.015, -0.285);
    head.add(eye);
    ball(eye, [0, 0, 0], [0.092, 0.115, 0.055], whiteMat, 18);
    ball(eye, [side * 0.012, -0.005, -0.047], [0.052, 0.069, 0.025], irisMat, 16);
    ball(eye, [side * 0.012, -0.006, -0.068], [0.026, 0.043, 0.014], darkMat, 12);
    ball(eye, [-0.012, 0.027, -0.081], [0.018, 0.021, 0.009], whiteMat, 10);
    tube(head, [[side*0.075,0.105,-0.30],[side*0.145,0.13,-0.30],[side*0.215,0.10,-0.27]], 0.018, hairMat);
    eyes.push(eye);
  }
  ball(head, [0, -0.105, -0.326], [0.035, 0.045, 0.026], makeMat(0xe9a17f), 12);
  tube(head, [[-0.065,-0.19,-0.302],[0,-0.215,-0.322],[0.065,-0.19,-0.302]], 0.012, makeMat(0x914f52));

  // Soft scarf collar.
  tube(torso, [[-0.27,1.42,-0.06],[-0.18,1.48,-0.20],[0,1.45,-0.27],[0.18,1.48,-0.20],[0.27,1.42,-0.06]], 0.065, trimMat);
  ball(torso, [0.18, 1.28, -0.27], [0.075, 0.22, 0.055], trimMat, 14);

  // Articulated arms preserve the existing walk/run animation hooks.
  const armLeft = new THREE.Group(), armRight = new THREE.Group();
  armLeft.position.set(-0.34, 1.28, 0);
  armRight.position.set(0.34, 1.28, 0);
  torso.add(armLeft, armRight);
  function buildArm(arm, side) {
    capsule(arm, [side * 0.015, -0.17, 0], 0.105, 0.20, jacketMat, [0, 0, side * -0.08]);
    const elbow = new THREE.Group();
    elbow.position.set(side * 0.02, -0.31, -0.005);
    arm.add(elbow);
    capsule(elbow, [0, -0.13, -0.015], 0.073, 0.17, skinMat);
    const hand = ball(elbow, [0, -0.285, -0.035], [0.075, 0.085, 0.07], skinMat, 14);
    return elbow;
  }
  const elbowLeft = buildArm(armLeft, -1);
  const elbowRight = buildArm(armRight, 1);

  // Short, sturdy legs and colourful trainers.
  const legLeft = new THREE.Group(), legRight = new THREE.Group();
  legLeft.position.set(-0.16, 0.70, 0);
  legRight.position.set(0.16, 0.70, 0);
  root.add(legLeft, legRight);
  function buildLeg(leg, side) {
    capsule(leg, [0, -0.17, 0], 0.105, 0.22, makeMat(pantsColor));
    const knee = new THREE.Group();
    knee.position.y = -0.34;
    leg.add(knee);
    capsule(knee, [0, -0.12, 0], 0.075, 0.16, makeMat(pantsColor));
    const foot = new THREE.Group();
    foot.position.set(0, -0.25, -0.035);
    knee.add(foot);
    ball(foot, [0, -0.015, -0.075], [0.105, 0.075, 0.17], shoeMat, 16);
    ball(foot, [0, -0.06, -0.075], [0.108, 0.025, 0.17], soleMat, 16);
    tube(foot, [[-0.07,0.015,-0.12],[0,0.035,-0.16],[0.07,0.015,-0.12]], 0.009, seamMat);
    return { knee, foot };
  }
  const lowerLeft = buildLeg(legLeft, -1);
  const lowerRight = buildLeg(legRight, 1);

  root.scale.setScalar(1.04);
  return {
    root, torso, head, eyes, armLeft, armRight, elbowLeft, elbowRight,
    legLeft, legRight, kneeLeft: lowerLeft.knee, kneeRight: lowerRight.knee,
    footLeft: lowerLeft.foot, footRight: lowerRight.foot,
    animation: { crouch: 0, landing: 0, airborne: false, blinkOffset: Math.random() * 5 }
  };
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
  const body = sphere(root, [0, kind === 'ninja' ? 0.58 : 0.52, 0], bodySize, color, { roughness: kind === 'metal' ? 0.29 : 0.62, metalness: kind === 'metal' ? 0.68 : 0.02 });
  body.material = new THREE.MeshPhysicalMaterial({ color, roughness: kind === 'metal' ? 0.29 : 0.62, metalness: kind === 'metal' ? 0.68 : 0.02, clearcoat: kind === 'metal' ? 0.42 : 0.2, clearcoatRoughness: 0.32, sheen: kind === 'metal' ? 0 : 0.28, sheenColor: new THREE.Color(accent), sheenRoughness: 0.72, envMapIntensity: 0.72 });
  const headPosition = kind === 'ninja' ? [0, 1.07, -0.13] : kind === 'bird' ? [0, 0.95, -0.28] : kind === 'shadow' ? [0, 0.88, -0.32] : [0, 0.92, -0.12];
  const headSize = kind === 'bird' ? [0.37, 0.32, 0.39] : kind === 'ninja' ? [0.34, 0.3, 0.35] : [0.35, 0.3, 0.34];
  const head = sphere(root, headPosition, headSize, kind === 'bird' ? 0xf2f4e8 : color);
  head.material = new THREE.MeshPhysicalMaterial({ color: kind === 'bird' ? 0xf2f4e8 : color, roughness: 0.58, metalness: 0.015, clearcoat: 0.24, clearcoatRoughness: 0.38, sheen: 0.3, sheenColor: new THREE.Color(accent), envMapIntensity: 0.72 });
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
  for (const side of [-1, 1]) {
    sphere(root, [side * 0.13, eyeY, eyeZ], [0.075, 0.092, 0.045], eyeColor, { emissive: kind === 'shadow' || kind === 'ninja' ? eyeColor : 0x000000, emissiveIntensity: 0.16, roughness: 0.3 });
    sphere(root, [side * 0.11, eyeY + 0.035, eyeZ - 0.038], [0.021, 0.025, 0.012], 0xffffff, { castShadow: false, roughness: 0.2 });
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
  return { root, body, ears, tail, wings, name, type, color, accent, kind, baseY, phase: name.length * 0.73 };
}

function animateCreature(creature, now, delta, battle = false) {
  if (!creature) return;
  const phase = now * (battle ? 0.0048 : 0.0033) + creature.phase;
  const following = Boolean(creature.root.userData.isCompanion);
  const followPace = creature.root.userData.followSpeed ?? 0;
  const stride = Math.sin(now * 0.009 + creature.phase);
  const gait = following ? Math.min(1, followPace / 3.6) : 0;
  const bob = Math.sin(phase) * (battle ? 0.065 : 0.045) + gait * Math.abs(stride) * 0.025;
  creature.root.position.y = creature.baseY + bob;
  creature.root.rotation.z = Math.sin(phase * 0.7) * (creature.kind === 'bird' ? 0.025 : 0.012);
  creature.root.rotation.z -= stride * gait * 0.025;
  creature.body.scale.y = creature.body.userData.baseScaleY * (1 + Math.sin(phase * 2) * 0.035 - gait * Math.max(0, -stride) * 0.025);
  creature.tail.rotation.x = Math.sin(phase * (1.4 + gait * 2)) * (0.16 + gait * 0.1);
  creature.tail.rotation.z = Math.sin(phase * 0.9) * 0.11;
  creature.ears.forEach((ear, i) => { ear.rotation.z += Math.sin(phase * 1.3 + i) * delta * 0.24; });
  creature.wings.forEach((wing, i) => { wing.rotation.z = (i === 0 ? -1 : 1) * (0.07 + Math.sin(phase * 2.3 + i) * 0.18); });
  const targetYaw = Math.atan2(-(state.player.x - creature.root.position.x), -(state.player.z - creature.root.position.z));
  if (Math.hypot(state.player.x - creature.root.position.x, state.player.z - creature.root.position.z) < 18) {
    creature.root.rotation.y += angleDiff(targetYaw, creature.root.rotation.y) * Math.min(1, delta * (battle ? 5 : 2.2));
  }
  if (creature.root.userData.magnetArms) creature.root.userData.magnetArms.forEach((arm, i) => { arm.rotation.z = Math.sin(phase * 1.5 + i) * 0.22; });
  if (creature.root.userData.coreRing) creature.root.userData.coreRing.rotation.z = Math.sin(phase * 0.8) * 0.12;
}

function buildHouse(x,z,wallColor,roofColor,isShop) {
  const h=new THREE.Group(); h.position.set(x,0,z); worldRoot.add(h);
  const plaster=mat(wallColor,0.96), timber=mat(0x49372b,0.92), stone=mat(0x77746b,0.98);
  const roof=mat(roofColor,0.86), roofDark=mat(new THREE.Color(roofColor).multiplyScalar(0.72),0.9);
  const glass=mat(0x8fc9d5,0.2,{metalness:0.12,emissive:0x18333b,emissiveIntensity:0.12});
  // Uneven stone plinth and lime-plastered walls.
  box(h,[0,0.23,0],[2.9,0.48,2.55],stone);
  box(h,[0,1.13,0],[2.62,1.55,2.28],wallColor,{roughness:0.98});
  for(let side of [-1,1]) {
    box(h,[side*1.29,1.12,-1.16],[0.12,1.6,0.12],timber);
    box(h,[side*1.29,1.12,1.16],[0.12,1.6,0.12],timber);
  }
  box(h,[0,1.88,-1.18],[2.72,0.13,0.12],timber);
  // Pitched roof planes with individually raised clay/slate courses.
  const left=box(h,[-0.67,2.04,0],[1.76,0.17,2.72],roof); left.rotation.z=-0.47;
  const right=box(h,[0.67,2.04,0],[1.76,0.17,2.72],roof); right.rotation.z=0.47;
  for(let side of [-1,1]) for(let row=0;row<7;row++) {
    const zTile=-1.18+row*0.39;
    for(let col=0;col<3;col++) {
      const xx=side*(0.16+col*0.43);
      const tile=box(h,[xx,2.11+Math.abs(xx)*0.49,zTile],[0.39,0.045,0.34],(row+col)%3===0?roofDark:roof);
      tile.rotation.z=side*0.47;
    }
  }
  box(h,[0,2.53,0],[0.2,0.2,2.78],timber);
  // Chimney, cap and subtle smoke-darkened top.
  box(h,[-0.78,2.58,0.58],[0.42,1.02,0.48],0x806f61);
  box(h,[-0.78,3.12,0.58],[0.56,0.13,0.62],0x51483f);
  // Recessed door, threshold, handle and canopy.
  box(h,[0,0.89,-1.17],[0.62,1.15,0.11],timber);
  box(h,[0,0.88,-1.24],[0.49,1.02,0.045],0x80513a);
  sphere(h,[0.19,0.9,-1.28],[0.045,0.055,0.035],0xd5b56c,{metalness:0.65,roughness:0.3});
  box(h,[0,0.31,-1.43],[0.95,0.16,0.58],stone);
  for(const wx of [-0.86,0.86]) {
    box(h,[wx,1.35,-1.2],[0.62,0.72,0.12],timber);
    box(h,[wx,1.35,-1.27],[0.49,0.58,0.035],glass);
    box(h,[wx,1.35,-1.3],[0.045,0.62,0.035],0xe4d7bd);
    box(h,[wx,1.35,-1.3],[0.54,0.045,0.035],0xe4d7bd);
    box(h,[wx,1.74,-1.31],[0.72,0.1,0.18],0x9b7652);
    box(h,[wx,0.94,-1.31],[0.72,0.1,0.18],0x9b7652);
  }
  // Rain gutters and downpipes.
  for(const side of [-1,1]) {
    const gutter=mesh(new THREE.CylinderGeometry(0.045,0.045,2.7,8),mat(0x4d5554,0.48,{metalness:0.55}),h,[side*1.38,1.93,0]);
    gutter.rotation.x=Math.PI/2;
    mesh(new THREE.CylinderGeometry(0.035,0.035,2.1,8),mat(0x555c58,0.5,{metalness:0.55}),h,[side*1.35,1.1,-1.25]);
  }
  if(isShop) {
    box(h,[0,2.58,-1.28],[1.95,0.42,0.15],0xffd17b);
    box(h,[0,2.31,-1.4],[2.05,0.15,0.38],0x8d4938);
    for(let n=-3;n<=3;n++)box(h,[n*0.145,2.31,-1.52],[0.09,0.16,0.035],n%2?0xf5dfb2:0xb94f3e);
  }
  for(const side of [-1,1]) {
    const pot=mesh(new THREE.CylinderGeometry(0.15,0.19,0.27,12),mat(0x9c614b),h,[side*1.1,0.31,-1.48]);
    sphere(h,[side*1.1,0.58,-1.48],[0.22,0.28,0.22],0x568c52);
    for(let k=0;k<3;k++)sphere(h,[side*1.1+(k-1)*0.12,0.72,-1.48],[0.09,0.11,0.09],[0xe6a66c,0xf0d17b,0xd78da0][k]);
  }
  sphere(h,[1.38,1.72,-1.27],[0.09,0.12,0.07],0xffb94f,{emissive:0xff8e31,emissiveIntensity:0.65});
}
function buildTree(x,z,scale=1) {
  const tree=new THREE.Group(); tree.position.set(x,0,z); tree.scale.setScalar(scale); worldRoot.add(tree);
  const bark=mat(state.area===1?0x493629:0x5a402e,0.98), barkLight=mat(0x806044,0.96);
  const leafPalette=state.area===1?[0x173f32,0x245b3e,0x34784a,0x4d8c52]:[0x31583a,0x477447,0x5d8b4e,0x78a65c];
  // Slightly irregular trunk with visible taper and exposed roots.
  const trunk=mesh(new THREE.CylinderGeometry(0.19,0.34,2.55,11,4),bark,tree,[0,1.25,0]);
  trunk.rotation.z=0.025;
  for(let i=0;i<5;i++) {
    const a=i*Math.PI*2/5+0.3;
    const root=mesh(new THREE.CylinderGeometry(0.035,0.15,0.82,7),bark,tree,[Math.cos(a)*0.34,0.16,Math.sin(a)*0.34]);
    root.rotation.z=Math.cos(a)*0.78; root.rotation.x=Math.sin(a)*0.78;
  }
  // Branches extend beyond the canopy so the silhouette reads as a real tree.
  for(let i=0;i<5;i++) {
    const a=i*Math.PI*2/5+0.5, len=0.95+(i%2)*0.22;
    const branch=mesh(new THREE.CylinderGeometry(0.045,0.105,len,8),barkLight,tree,[Math.cos(a)*0.48,1.92,Math.sin(a)*0.48]);
    branch.rotation.z=-Math.cos(a)*0.72; branch.rotation.x=Math.sin(a)*0.72;
  }
  const rng=seeded(Math.round((x+50)*913+(z+50)*317+state.area*71));
  // Overlapping, irregular high-detail foliage clusters; varied scale avoids a lollipop shape.
  const leafGeometry=new THREE.IcosahedronGeometry(1,1);
  const leafMaterials=leafPalette.map(color=>mat(color,0.96));
  const leafInstances=leafMaterials.map(material=>new THREE.InstancedMesh(leafGeometry,material,6));
  const dummy=new THREE.Object3D(), counts=leafMaterials.map(()=>0);
  for(let i=0;i<leafMaterials.length;i++) { leafInstances[i].castShadow=true; leafInstances[i].receiveShadow=true; tree.add(leafInstances[i]); }
  for(let i=0;i<24;i++) {
    const a=rng()*Math.PI*2, r=Math.sqrt(rng())*1.18;
    const y=2.25+rng()*1.75, size=0.42+rng()*0.42, index=Math.floor(rng()*leafMaterials.length);
    if(counts[index]>=6) continue;
    dummy.position.set(Math.cos(a)*r,y,Math.sin(a)*r);
    dummy.scale.set(size*1.12,size*(0.82+rng()*0.34),size);
    dummy.rotation.set(rng()*0.6,rng()*Math.PI,rng()*0.5);
    dummy.updateMatrix(); leafInstances[index].setMatrixAt(counts[index]++,dummy.matrix);
  }
  leafInstances.forEach((instance,index)=>{instance.count=counts[index];instance.instanceMatrix.needsUpdate=true;});
  // A few hanging leaf tips and small twigs break up the canopy edge.
  for(let i=0;i<7;i++) {
    const a=rng()*Math.PI*2,r=0.75+rng()*0.55;
    const twig=mesh(new THREE.CylinderGeometry(0.012,0.025,0.48,5),barkLight,tree,[Math.cos(a)*r,2.3+rng()*0.5,Math.sin(a)*r]);
    twig.rotation.z=Math.cos(a)*0.7; twig.rotation.x=Math.sin(a)*0.7;
  }
  return tree;
}
function buildWildGrass(x, z, seed) {
  const rng=seeded(seed), greens=[0x477a43,0x63964b,0x7da653,0x3d704b].map(c=>mat(c,0.98));
  const flowers=[0xf1d17b,0xe9a5a0,0xe8e6cf];
  for(let i=0;i<34;i++){
    const a=rng()*Math.PI*2,r=Math.sqrt(rng())*5.4,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r,h=0.28+rng()*0.38;
    const blade=mesh(new THREE.ConeGeometry(0.075+rng()*0.055,h,5),greens[i%4],worldRoot,[px,h*0.46,pz],[1,1,1],false);
    blade.rotation.z=(rng()-0.5)*0.62;blade.rotation.x=(rng()-0.5)*0.62;
    blade.userData.wind = { baseX: blade.rotation.x, baseZ: blade.rotation.z, phase: rng() * Math.PI * 2, strength: 0.12 + rng() * 0.12 };
    if(i%8===0)sphere(worldRoot,[px,h*0.86,pz],[0.075,0.055,0.075],flowers[Math.floor(rng()*3)]);
  }
}
function buildWorldFloor() {
  const floorColor = state.interior ? (state.interior === 1 ? 0xa37c58 : 0x8f765e) : GROUND[state.area];
  const floorMaterial = mat(floorColor, 0.98);
  if (!state.interior && terrainBumpTexture) {
    floorMaterial.bumpMap = terrainBumpTexture;
    floorMaterial.bumpScale = 0.105;
  }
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
  const points=[];
  for(let i=0;i<=40;i++){const t=i/40;points.push(new THREE.Vector3(Math.sin(t*Math.PI*2.2)*3.2,-0.115,35-t*70));}
  const curve=new THREE.CatmullRomCurve3(points),verts=[],indices=[],uvs=[];
  for(let i=0;i<=80;i++){const t=i/80,p=curve.getPoint(t),tan=curve.getTangent(t),side=new THREE.Vector3(-tan.z,0,tan.x).normalize();for(const off of [-1.65,1.65]){const v=p.clone().addScaledVector(side,off);verts.push(v.x,v.y,v.z);uvs.push(0,t*12);}if(i<80){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();
  const trail=new THREE.Mesh(geo,mat(0xb69a70,1));trail.receiveShadow=true;worldRoot.add(trail);
  const rng=seeded(513+state.area*71);
  for(let i=0;i<190;i++){
    const x=rng()*70-35,z=rng()*70-35,tx=Math.sin(((35-z)/70)*Math.PI*2.2)*3.2;
    if(Math.abs(x-state.player.x)<1.1&&Math.abs(z-state.player.z)<1.1)continue;
    if(Math.abs(x-tx)<2.0)continue;
    if(state.area===0&&((Math.abs(x-5)<2.8&&Math.abs(z+5)<2.5)||(Math.abs(x+5)<2.8&&Math.abs(z+4)<2.5)))continue;
    if(state.area===1){if(i%3!==0)buildTree(x,z,0.78+rng()*0.48);else sphere(worldRoot,[x,0.12,z],[0.35,0.22,0.32],0x71836a);}
    else if(state.area===3){const rock=mesh(new THREE.IcosahedronGeometry(0.52+rng()*0.42,1),mat(0x817d70,0.98),worldRoot,[x,0.24,z]);rock.scale.set(1.2,0.8+rng()*0.5,0.95);rock.rotation.set(rng(),rng()*Math.PI,rng()*0.3);}
    else if(state.area===4){if(i%11===0)buildTree(x,z,0.72+rng()*0.36);else {const rock=mesh(new THREE.IcosahedronGeometry(0.5+rng()*0.4,1),mat(0x827e76,0.98),worldRoot,[x,0.24,z]);rock.scale.set(1.2,0.8+rng()*0.5,0.95);rock.rotation.set(rng(),rng()*Math.PI,rng()*0.3);}}
    else if(state.area===0||state.area===2){if(i%13===0)buildTree(x,z,0.68+rng()*0.35);else if(i%3===0){const rock=mesh(new THREE.IcosahedronGeometry(0.18+rng()*0.2,1),mat(state.area===2?0x7caaa0:0x92866d),worldRoot,[x,0.1,z]);rock.scale.set(1.2,0.65,0.85);}else if(i%5===0)sphere(worldRoot,[x,0.18,z],[0.28,0.22,0.3],0x527e4c);}
  }
  if(state.area>0){buildWildGrass(-16,15,181+state.area);buildWildGrass(17,3,281+state.area);buildWildGrass(-17,-20,381+state.area);}
  else{buildWildGrass(-16,15,181);buildWildGrass(17,3,281);for(const [x,z] of [[-9,-8],[9,-8],[-10,1],[10,1],[-7,8],[7,9]]){sphere(worldRoot,[x,0.35,z],[0.75,0.42,0.68],0x56834d);sphere(worldRoot,[x+0.22,0.53,z-0.08],[0.34,0.28,0.32],0x79a95a);}}
  if(state.area===2){waterMesh=mesh(new THREE.BoxGeometry(18,0.12,2.2),new THREE.MeshStandardMaterial({color:0x58b7d1,roughness:0.18,metalness:0.12,transparent:true,opacity:0.86}),worldRoot,[0,-0.035,-2],[1,1,1],false);waterMesh.userData.water=true;
    for(let i=0;i<9;i++){const ripple=mesh(new THREE.RingGeometry(0.12,0.2,24),new THREE.MeshBasicMaterial({color:0xc8f5f4,transparent:true,opacity:0.42,side:THREE.DoubleSide,depthWrite:false}),worldRoot,[-7.5+i*1.85,0.045,-2+(i%3-1)*0.48],[1,1,1],false);ripple.rotation.x=-Math.PI/2;ripple.userData.ripple={phase:i*0.71};}
    for(let i=0;i<26;i++){const x=(i/25-0.5)*19,z=-2+(i%2?1.45:-1.45);sphere(worldRoot,[x,0.08,z],[0.22,0.1,0.15],0x9caa9b);if(i%3===0)for(let j=0;j<3;j++){const reed=mesh(new THREE.ConeGeometry(0.035,0.75,5),mat(0x648b56),worldRoot,[x+(j-1)*0.09,0.42,z+0.15]);reed.rotation.z=(j-1)*0.18;}}}
  if(state.area===0){buildHouse(-5,-4,0xd0c3a6,0x667b99,false);buildHouse(5,-5,0xe4c28e,0xb64e38,true);}
  buildPortal();buildQuestMarker();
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
    mote.userData.mote = phase;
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
  const rare = !boss && !quest && Math.random() < 0.035;
  state.battle = { name, type, level: boss ? 5 : (CREATURE_PROFILES[name]?.level ?? (name === 'Nipkit' ? 1 : 2)), hp: 0, maxHp: 0, boss, quest, rare };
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
  if (rare && battleCreature?.root) {
    const aura = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.055, 8, 36), new THREE.MeshStandardMaterial({ color: 0xffdf72, emissive: 0xffb52e, emissiveIntensity: 1.7, metalness: 0.25, roughness: 0.28 }));
    aura.rotation.x = -Math.PI / 2; aura.position.y = 0.12; aura.name = 'rare-creature-aura';
    battleCreature.root.add(aura);
    const glow = new THREE.PointLight(0xffc94f, 2.2, 7); glow.position.set(0, 1.15, 0); battleCreature.root.add(glow);
  }
  state.distance = 12;
  state.message = boss ? 'Cindercrown guards the beacon. Stand together and fight!' : `${rare ? '✨ A RARE ' : 'A wild '}${name}${rare ? ' appears! Its golden aura is extraordinary. ' : ' appears! '}Weaken it, then befriend it.`;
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
  const catchChance = Math.min(0.96, 0.12 + (1 - state.battle.hp / state.battle.maxHp) * 0.9 + (state.battle.rare ? 0.08 : 0));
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
    state.message = caught.quest ? (completedStep < 3 ? `${caught.name} joined your team! Quest complete: ${questTitle}. +${reward} coins.` : `${caught.name} joins the celebration!`) : `${caught.rare ? '✨ Rare ' : ''}${caught.name} ${state.party.includes(newPartner) ? 'joined your team' : 'was sent to your reserve'}! ${caught.rare ? 'Its golden aura makes it a special find. ' : ''}Keep exploring Astra.`;
    if (caught.quest && completedStep === 0) state.message += ' You found a berry.';
    if (caught.quest && completedStep === 1) state.message += ' You found a tonic.';
    chirp(920, 0.22); updateInterface(); rebuildWorld(); showMessage(state.message, 3800); saveGame();
  } else {
    state.message = 'It broke free! Lower its HP and try to befriend it again.';
    updateInterface(); showMessage(state.message, 1800); enemyTurn();
  }
}
function victory() {
  const boss = state.battle.boss;
  const coinReward = boss ? 40 : 6 + Math.floor(state.battle.level / 2) + (state.battle.rare ? 12 : 0) + (Math.random() < 0.2 ? 4 : 0);
  state.coins += coinReward;
  const trainingMessages = awardXp(state.party[0], 8 + Math.floor(state.battle.level / 2));
  state.battle = null;
  if (boss) { state.questStep = 4; state.message = 'Victory! Astra’s beacon shines again. You saved the summit!'; chirp(1020, 0.4); }
  else state.message = `Victory! ${trainingMessages.join('. ') || `${state.party[0].name} gains experience.`} You find ${coinReward} coins${coinReward >= 10 ? ' with a bonus find' : ''}.`;
  updateInterface(); rebuildWorld(); showMessage(state.message, 4200); saveGame();
}
function retreat() {
  if (!state.battle || state.battle.boss) return;
  state.battle = null; setMessage('You retreat safely to the trail.'); rebuildWorld();
}
function useBerry() {
  if (!state.berries) return setMessage('You are out of berries. Visit the shop to buy some.');
  state.berries--; state.party[0].hp = Math.min(state.party[0].maxHp, state.party[0].hp + 12);
  updateInterface(); setMessage('A berry restores up to 12 HP.');
}
function useTonic() {
  if (state.interior === 2) return restAtHome();
  if (!state.tonics) return setMessage('You are out of tonics. Visit the shop to buy one.');
  state.tonics--; state.party[0].hp = Math.min(state.party[0].maxHp, state.party[0].hp + 24); state.party[0].status = '';
  updateInterface(); setMessage('A tonic restores up to 24 HP and clears conditions.');
}
function restAtHome() {
  if (state.interior !== 2) return useTonic();
  [...state.party, ...state.box].forEach((beast) => { beast.hp = beast.maxHp; beast.status = ''; });
  updateInterface(); setMessage('You rested at home. Your whole party is fully healed.'); chirp(660, 0.16);
}
function buy(item) {
  if (state.interior !== 1) return;
  const cost = item === 'berry' ? 5 : 12;
  if (state.coins < cost) return setMessage(`A ${item} costs ${cost} coins. You need more.`);
  state.coins -= cost;
  if (item === 'berry') state.berries++; else state.tonics++;
  updateInterface(); setMessage(`You bought a ${item} for ${cost} coins.`); chirp(780, 0.09);
}

function setPartyOpen(open) {
  if (open && document.pointerLockElement) document.exitPointerLock();
  $('#party-modal').hidden = !open;
  if (open) renderPartyList(); else $('#party-button').focus();
}
function syncCompanion() {
  if (!companion || companion.name === state.party[0].name) return;
  const previous = companion.root; previous.removeFromParent(); disposeGroup(previous);
  companion = makeCreature(state.party[0].name, state.party[0].type, actorRoot, [0, 0, 0]);
}
function renderPartyList() {
  const list = $('#party-list'); list.replaceChildren();
  const addMember = (creature, index, reserve = false) => {
    const card = document.createElement('article'); card.className = 'party-member';
    const name = document.createElement('b'); name.textContent = `${reserve ? 'RESERVE · ' : index === 0 ? 'LEAD · ' : ''}${creature.name}`;
    const stats = document.createElement('small'); stats.textContent = `${creature.type} · LV ${creature.level} · HP ${creature.hp}/${creature.maxHp}${creature.status ? ` · ${creature.status.toUpperCase()}` : ''}`;
    const button = document.createElement('button'); button.textContent = reserve ? 'SWAP IN' : index === 0 ? 'LEAD' : 'MAKE LEAD';
    button.disabled = (!reserve && index === 0) || (state.battle && creature.hp <= 0);
    button.addEventListener('click', () => choosePartyMember(index, reserve));
    const bar = document.createElement('div'); bar.className = 'hp-track';
    const fill = document.createElement('i'); fill.style.width = `${Math.max(0, creature.hp / creature.maxHp * 100)}%`; bar.append(fill);
    const xp = document.createElement('small'); xp.className = 'xp-line'; xp.textContent = `XP ${creature.xp || 0} / ${creature.level * 5} · ${movesFor(creature).map(move => move[0]).join(' / ')}`;
    card.append(name, stats, button, bar, xp); list.append(card);
  };
  state.party.forEach((creature, index) => addMember(creature, index));
  state.box.forEach((creature, index) => addMember(creature, index, true));
}
function choosePartyMember(index, reserve = false) {
  if (reserve) {
    if (state.battle && state.box[index].hp <= 0) return setMessage('That partner needs healing before it can battle.');
    const newcomer = state.box.splice(index, 1)[0]; state.box.push(state.party.shift()); state.party.unshift(newcomer);
  } else if (index > 0) {
    if (state.battle && state.party[index].hp <= 0) return setMessage('That partner needs healing before it can battle.');
    const [selected] = state.party.splice(index, 1); state.party.unshift(selected);
  }
  syncCompanion(); setPartyOpen(false); updateInterface(); saveGame();
  if (state.battle) enemyTurn(); else showToast(`${state.party[0].name.toUpperCase()} IS LEADING`);
}

function checkMedals() {
  for (const medal of MEDALS) {
    if (!state.medalIds.includes(medal.id) && medal.earned()) {
      state.medalIds.push(medal.id);
      if (state.started) showToast(`MEDAL EARNED · ${medal.title.toUpperCase()}`);
      saveGame();
    }
  }
  if (!$('#medal-modal').hidden) renderMedalBox();
}
function renderMedalBox() {
  const medals = $('#medal-list'), riddles = $('#riddle-list');
  if (!medals || !riddles) return;
  medals.replaceChildren(); riddles.replaceChildren();
  const earned = new Set(state.medalIds);
  $('#medal-count').textContent = `${state.medalIds.length} / ${MEDALS.length}`;
  for (const medal of MEDALS) {
    const tile = document.createElement('article'); tile.className = `medal-tile${earned.has(medal.id) ? ' is-earned' : ''}`;
    const icon = document.createElement('span'); icon.className = 'medal-icon'; icon.textContent = medal.icon;
    const title = document.createElement('b'); title.textContent = medal.title;
    const detail = document.createElement('small'); detail.textContent = earned.has(medal.id) ? medal.detail : `LOCKED · ${medal.detail}`;
    tile.append(icon, title, detail); medals.append(tile);
  }
  for (const riddle of RIDDLES) {
    const solved = state.riddlesSolved.includes(riddle.id), hinted = state.seenHints.includes(riddle.id);
    const card = document.createElement('article'); card.className = `riddle-card${solved ? ' is-solved' : ''}`;
    const title = document.createElement('h4'); title.textContent = riddle.title;
    const question = document.createElement('p'); question.textContent = riddle.question;
    const controls = document.createElement('div'); controls.className = 'riddle-controls';
    const input = document.createElement('input'); input.type = 'text'; input.placeholder = 'Your answer'; input.setAttribute('aria-label', `Answer to ${riddle.title}`); input.disabled = solved;
    const hint = document.createElement('button'); hint.type = 'button'; hint.textContent = hinted ? 'HINT SHOWN' : 'HINT'; hint.disabled = hinted || solved;
    const submit = document.createElement('button'); submit.type = 'button'; submit.textContent = solved ? 'SOLVED' : 'ANSWER'; submit.disabled = solved;
    const hintLine = document.createElement('div'); hintLine.className = 'riddle-hint'; hintLine.textContent = hinted ? `Hint: ${riddle.hint}` : '';
    const result = document.createElement('div'); result.className = 'riddle-result'; result.textContent = solved ? 'Solved! A new clue has been added to your journal.' : '';
    hint.addEventListener('click', () => { if (!state.seenHints.includes(riddle.id)) state.seenHints.push(riddle.id); hintLine.textContent = `Hint: ${riddle.hint}`; hint.textContent = 'HINT SHOWN'; hint.disabled = true; saveGame(); });
    submit.addEventListener('click', () => {
      const answer = input.value.trim().toLowerCase().replace(/[^a-z]/g, '');
      if (!answer) { result.textContent = 'Type your answer first.'; return; }
      if (!riddle.answers.includes(answer)) { result.textContent = 'Not quite. Try another answer or reveal a hint.'; return; }
      if (!state.riddlesSolved.includes(riddle.id)) state.riddlesSolved.push(riddle.id);
      saveGame(); result.textContent = 'Solved! A new clue has been added to your journal.'; updateInterface(); showMessage('Riddle solved! Your answer is recorded in the Medal Box.', 2600);
    });
    input.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); submit.click(); } });
    controls.append(input, hint, submit); card.append(title, question, controls, hintLine, result); riddles.append(card);
  }
}
function setMedalBoxOpen(open) {
  if (open && document.pointerLockElement) document.exitPointerLock();
  $('#medal-modal').hidden = !open;
  if (open) renderMedalBox(); else $('#medal-button').focus();
}

function updateInterface() {
  checkMedals();
  const lead = state.party[0];
  $('#party-name').textContent = lead.name.toUpperCase();
  $('#party-level').textContent = `${lead.type.toUpperCase()} · LV ${lead.level}`;
  $('#party-hp').textContent = `HP ${lead.hp} / ${lead.maxHp}`;
  $('#party-hp-bar').style.width = `${Math.max(0, 100 * lead.hp / lead.maxHp)}%`;
  $('#coins').textContent = `◈ ${state.coins}`;
  $('#co-op-status').textContent = onlineSession.peerPresent ? 'ONLINE PLAYER NEARBY' : onlineSession.roomCode ? `ROOM ${onlineSession.roomCode} · WAITING` : 'OFFLINE · OPEN ONLINE PLAY TO JOIN A FRIEND';
  $('#location-name').textContent = state.interior === 1 ? 'EMBERFIELD SHOP' : state.interior === 2 ? 'YOUR HOUSE' : AREAS[state.area].toUpperCase();
  $('#location-weather').textContent = ['SUNNY CLEARING', 'MISTY WOODS', 'RIVER BREEZE', 'OLD STONE RUINS', 'SUMMIT GLOW'][state.area];
  const quest = QUESTS[state.questStep];
  $('#quest-name').textContent = quest[0];
  $('#quest-objective').textContent = quest[1];
  $('#quest-progress-fill').style.width = `${Math.min(100, state.questStep / 4 * 100)}%`;
  $('#quest-count').textContent = `ASTRA JOURNAL · ${state.questStep} / 4 CHAPTERS`;
  updateMapInterface();
  const battlePanel = $('#battle-panel');
  battlePanel.hidden = !state.battle;
  if (state.battle) {
    const enemy = state.battle;
    $('#enemy-name').textContent = enemy.name.toUpperCase();
    $('#enemy-level').textContent = `${enemy.type.toUpperCase()} · LV ${enemy.level}${enemy.status ? ` · ${enemy.status.toUpperCase()}` : ''}`;
    $('#enemy-hp').textContent = `${Math.max(0, enemy.hp)} / ${enemy.maxHp}`;
    $('#enemy-hp-bar').style.width = `${Math.max(0, 100 * enemy.hp / enemy.maxHp)}%`;
    const moves = movesFor(state.party[0]);
    document.querySelectorAll('[data-action="move"]').forEach(button => {
      const index = Number(button.dataset.move), move = moves[index];
      if (button.querySelector('kbd')) button.childNodes[1].textContent = ` ${move[0].toUpperCase()} `;
      else button.textContent = move[0].toUpperCase();
    });
  }
  if (!$('#party-modal').hidden) renderPartyList();
  const mobileBattle = $('#mobile-battle-controls');
  mobileBattle.hidden = !state.battle;
  $('#mobile-controls').style.display = !state.started || state.battle ? 'none' : '';
  const building = nearbyBuilding(state.player);
  const controls = state.interior === 1 ? '1 BUY BERRY · 2 BUY TONIC · E EXIT' : state.interior === 2 ? 'R REST AND HEAL · E EXIT' : state.battle ? '1–4 MOVES · G GUARD · C BEFRIEND · TAB SWITCH · R RETREAT' : 'WASD MOVE · SPACE JUMP · SHIFT CROUCH · E EXPLORE';
  $('#controls-copy').innerHTML = controls.replaceAll(' · ', ' <b>·</b> ');
  $('#connection-pill').innerHTML = state.battle ? '<i></i> IN BATTLE' : state.interior ? '<i></i> ' + (state.interior === 1 ? 'EMBERFIELD SHOP' : 'YOUR HOUSE') : onlineSession.peerPresent ? '<i></i> ONLINE · 2 PLAYERS' : onlineSession.roomCode ? '<i></i> ONLINE · WAITING' : '<i></i> OFFLINE';
  $('#connection-pill').classList.toggle('in-battle', Boolean(state.battle));
  if (state.interior === 1) {
    document.querySelector('[data-mobile="berry"]').textContent = 'BUY BERRY';
    document.querySelector('[data-mobile="tonic"]').textContent = 'BUY TONIC';
    document.querySelector('[data-mobile="interact"]').textContent = 'EXIT';
  } else if (state.interior === 2) {
    document.querySelector('[data-mobile="berry"]').textContent = 'REST';
    document.querySelector('[data-mobile="tonic"]').textContent = 'TONIC';
    document.querySelector('[data-mobile="interact"]').textContent = 'EXIT';
  } else {
    document.querySelector('[data-mobile="berry"]').textContent = 'BERRY';
    document.querySelector('[data-mobile="tonic"]').textContent = 'TONIC';
    document.querySelector('[data-mobile="interact"]').textContent = 'ACTION';
  }
}

function updateMapInterface() {
  const quest = QUESTS[state.questStep];
  $('#map-current-location').textContent = AREAS[state.area].toUpperCase();
  $('#map-current-quest').textContent = quest[0];
  $('#map-quest-objective').textContent = quest[1];
  document.querySelectorAll('.map-zone').forEach((zone) => {
    const index = Number(zone.dataset.zone);
    zone.classList.toggle('is-current', index === state.area);
    zone.classList.toggle('is-complete', index < state.questStep);
    zone.classList.toggle('is-locked', index > state.area && index > state.questStep);
  });
  updateMapPosition();
}

function updateMapPosition() {
  const bounds = [[61, 307, 188, 142], [244, 157, 200, 151], [422, 296, 202, 143], [611, 145, 198, 147], [612, 24, 196, 129]][state.area];
  const [left, top, width, height] = bounds;
  const x = left + THREE.MathUtils.clamp((state.player.x + 35) / 70, 0.08, 0.92) * width;
  const y = top + THREE.MathUtils.clamp((35 - state.player.z) / 70, 0.08, 0.92) * height;
  $('#map-player-marker').setAttribute('transform', `translate(${x} ${y})`);
}

function setMapOpen(open) {
  if (open && document.pointerLockElement) document.exitPointerLock();
  $('#world-map').hidden = !open;
  if (open) { updateMapInterface(); $('#map-close').focus(); }
  else $('#map-button').focus();
}

// Creatures you have: your partner at first, then each one you catch.
function ownedNames() {
  return new Set([...state.party, ...state.box].map((creature) => creature.name));
}

function lockFieldGuide() {
  const owned = ownedNames();
  [...$('#guide-grid').children].forEach((entry, i) => {
    const [title, , caption] = FIELD_GUIDE_ART[i];
    const locked = !owned.has(title.split(' ')[0]);
    entry.disabled = locked;
    entry.querySelector('img').style.filter = locked ? 'brightness(0) opacity(0.5)' : '';
    entry.querySelector('b').textContent = locked ? '???' : title.toUpperCase();
    entry.querySelector('small').textContent = locked ? 'Catch it to unlock.' : caption;
  });
}

function buildFieldGuide() {
  const grid = $('#guide-grid');
  if (grid.childElementCount) return;
  FIELD_GUIDE_ART.forEach(([title, file, caption, crop]) => {
    const entry = document.createElement('button');
    entry.className = 'guide-entry'; entry.type = 'button';
    const image = document.createElement('img');
    image.src = `${import.meta.env.BASE_URL}field-guide/${file}`;
    image.alt = `${title} concept art`; image.loading = 'lazy';
    // Show just this creature from its family sheet.
    if (crop) image.style.objectViewBox = crop;
    const heading = document.createElement('b'); heading.textContent = title.toUpperCase();
    const description = document.createElement('small'); description.textContent = caption;
    entry.append(image, heading, description);
    entry.addEventListener('click', () => {
      $('#guide-viewer-title').textContent = title;
      $('#guide-viewer-image').src = image.src;
      $('#guide-viewer-image').alt = `${title}: ${caption}`;
      $('#guide-viewer-caption').textContent = caption;
      $('#guide-viewer').hidden = false;
      $('#guide-viewer-close').focus();
    });
    grid.append(entry);
  });
}

function setGuideOpen(open) {
  if (open && document.pointerLockElement) document.exitPointerLock();
  if (open) { buildFieldGuide(); lockFieldGuide(); }
  $('#guide-modal').hidden = !open;
  $('#guide-viewer').hidden = true;
  if (open) $('#guide-close').focus(); else $('#guide-button').focus();
}

function setOnlineStatus(message) { $('#online-status').textContent = message; }
function showRoomCode() {
  $('#active-room').hidden = !onlineSession.roomCode;
  $('#active-room-code').textContent = onlineSession.roomCode || '------';
  $('#leave-room').disabled = !onlineSession.channel;
}
function applyPeerPosition(message) {
  if (!message) return;
  if (message.appearance && typeof message.appearance === 'object') {
    const next = message.appearance;
    const safe = { name: String(next.name || 'WAYFARER').slice(0,18), outfit: /^#[0-9a-f]{6}$/i.test(next.outfit) ? next.outfit : '#e26c45', skin: /^#[0-9a-f]{6}$/i.test(next.skin) ? next.skin : '#f1c49a', hair: ['swept','spiky','long'].includes(next.hair) ? next.hair : 'swept', gear: ['scarf','cape','pack'].includes(next.gear) ? next.gear : 'scarf' };
    if (JSON.stringify(playerTwo.userData.appearance || {}) !== JSON.stringify(safe)) {
      const old = playerTwo.root; const pos = old.position.clone(); old.removeFromParent(); disposeGroup(old);
      playerTwo = makeAdventurer(0x438271, 0x39a99b, safe); playerTwo.root.position.copy(pos); playerTwo.userData.appearance = safe; actorRoot.add(playerTwo.root);
    }
  }
  if (message.area !== state.area) {
    state.area = THREE.MathUtils.clamp(message.area, 0, 4);
    state.questStep = THREE.MathUtils.clamp(message.questStep ?? state.questStep, 0, 4);
    state.player.set(0, 0, 33);
    rebuildWorld();
  }
  state.questStep = Math.max(state.questStep, THREE.MathUtils.clamp(message.questStep ?? state.questStep, 0, 4));
  onlineSession.peerTarget = new THREE.Vector3(message.x, 0, message.z);
  onlineSession.peerYaw = message.yaw || 0;
  state.jumpY[1] = message.jump || 0;
  state.crouch2 = Boolean(message.crouch);
  onlineSession.peerPresent = true;
  playerTwo.root.visible = true;
  updateInterface();
}
function handleOnlineMessage(message) {
  if (message.type === 'peer-move') { applyPeerPosition(message); return; }
  if (message.type === 'peer-left') {
    onlineSession.peerPresent = false; onlineSession.peerTarget = null; playerTwo.root.visible = false;
    setOnlineStatus('Your friend left. Share the room code to invite someone else.'); updateInterface();
  }
}
function makeRoomCode() {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  return Array.from({ length: 6 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
}
function getPlayerSnapshot() {
  return { x: state.player.x, z: state.player.z, yaw: playerOne.root.rotation.y, area: state.area,
    questStep: state.questStep, jump: state.jumpY[0], crouch: keyDown.has('shift') || touchState.crouch,
    appearance: { name: trainerProfile.name, outfit: trainerProfile.outfit, skin: trainerProfile.skin, hair: trainerProfile.hair, gear: trainerProfile.gear } };
}
function resetOnlineSession() {
  clearTimeout(onlineSession.joinTimeout);
  onlineSession.channel = null; onlineSession.connected = false; onlineSession.roomCode = '';
  onlineSession.peerPresent = false; onlineSession.peerTarget = null; onlineSession.playerId = '';
  playerTwo.root.visible = false;
  $('#host-room').disabled = false; $('#join-room').disabled = false;
  showRoomCode(); updateInterface();
}
function connectOnline(mode, code = '') {
  if (onlineSession.channel) return;
  if (!state.started) startGame();
  const room = mode === 'host' ? makeRoomCode() : code;
  onlineSession.roomCode = room;
  onlineSession.playerId = (globalThis.crypto && crypto.randomUUID) ? crypto.randomUUID() : ('player-' + Date.now() + '-' + Math.random().toString(36).slice(2));
  setOnlineStatus('Connecting to Astra Network…');
  $('#host-room').disabled = true; $('#join-room').disabled = true; showRoomCode();
  const channel = supabase.channel('emberbound-room-' + room, {
    config: { broadcast: { self: false }, presence: { key: onlineSession.playerId } },
  });
  onlineSession.channel = channel;
  channel.on('broadcast', { event: 'move' }, ({ payload }) => {
    if (payload) handleOnlineMessage({ type: 'peer-move', ...payload });
  });
  channel.on('presence', { event: 'sync' }, () => {
    const peers = Object.entries(channel.presenceState())
      .filter(([key]) => key !== onlineSession.playerId).flatMap(([, entries]) => entries);
    if (peers.length) {
      const wasPresent = onlineSession.peerPresent;
      onlineSession.peerPresent = true; clearTimeout(onlineSession.joinTimeout);
      applyPeerPosition(peers[0]);
      if (!wasPresent) setOnlineStatus('Your friend is here! Explore Astra together.');
    } else if (onlineSession.peerPresent) handleOnlineMessage({ type: 'peer-left' });
  });
  channel.subscribe(async status => {
    if (status === 'SUBSCRIBED') {
      onlineSession.connected = true;
      try { await channel.track({ ...getPlayerSnapshot(), playerName: trainerProfile.name }); }
      catch (error) { console.error('Could not publish player presence:', error); }
      if (mode === 'host') setOnlineStatus('Room is ready. Share the code with your friend.');
      else {
        setOnlineStatus('Connected. Waiting for the room host…');
        onlineSession.joinTimeout = setTimeout(() => {
          if (!onlineSession.peerPresent && onlineSession.channel === channel) {
            setOnlineStatus('Room not found. Check the code and try again.'); leaveOnlineRoom();
          }
        }, 3500);
      }
      showRoomCode(); updateInterface();
    } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
      setOnlineStatus('Could not connect to Astra Network. Check your connection and Supabase project settings.');
      if (onlineSession.channel === channel) resetOnlineSession();
    }
  });
}
function leaveOnlineRoom() {
  const channel = onlineSession.channel;
  if (!channel) return;
  clearTimeout(onlineSession.joinTimeout);
  onlineSession.channel = null; onlineSession.connected = false; onlineSession.roomCode = '';
  onlineSession.peerPresent = false; onlineSession.peerTarget = null; onlineSession.playerId = '';
  playerTwo.root.visible = false;
  supabase.removeChannel(channel).catch(error => console.warn('Room cleanup failed:', error));
  setOnlineStatus('You left the room.');
  $('#host-room').disabled = false; $('#join-room').disabled = false;
  showRoomCode(); updateInterface();
}
function setMessage(message) { state.message = message; showMessage(message); updateInterface(); }
function showMessage(message, ms = 2600) {
  $('#message-text').textContent = message;
  const card = $('#message-card'); card.classList.add('visible');
  clearTimeout(state.messageTimer);
  state.messageTimer = setTimeout(() => card.classList.remove('visible'), ms);
}
function showToast(message) {
  const toast = $('#toast'); toast.textContent = message; toast.classList.add('show');
  clearTimeout(state.toastTimer); state.toastTimer = setTimeout(() => toast.classList.remove('show'), 1900);
}

function updateActors(delta) {
  const actorBoundary = state.interior ? 3.9 : 36;
  const p1Input = new THREE.Vector2((keyDown.has('d') || keyDown.has('keyd') || keyDown.has('arrowright') ? 1 : 0) - (keyDown.has('a') || keyDown.has('keya') || keyDown.has('arrowleft') ? 1 : 0) + touchState.stick.x,
    (keyDown.has('w') || keyDown.has('keyw') || keyDown.has('arrowup') ? 1 : 0) - (keyDown.has('s') || keyDown.has('keys') || keyDown.has('arrowdown') ? 1 : 0) - touchState.stick.y);
  if (!$('#world-map').hidden || !$('#guide-modal').hidden || !$('#party-modal').hidden || !$('#medal-modal').hidden) p1Input.set(0, 0);
  const applyMove = (input, position, velocity, speed, previousPosition, actor) => {
    if (input.lengthSq() > 1) input.normalize();
    const target = new THREE.Vector3();
    if (input.lengthSq() > 0.005 && !state.battle) {
      vectorForward.set(-Math.sin(state.yaw), 0, -Math.cos(state.yaw));
      vectorRight.set(Math.cos(state.yaw), 0, -Math.sin(state.yaw));
      target.addScaledVector(vectorForward, input.y).addScaledVector(vectorRight, input.x).multiplyScalar(speed);
      const desiredYaw = Math.atan2(-target.x, -target.z);
      actor.root.rotation.y += angleDiff(desiredYaw, actor.root.rotation.y) * Math.min(1, delta * 10);
    }
    velocity.lerp(target, Math.min(1, delta * (target.lengthSq() ? 9 : 7)));
    previousPosition.copy(position);
    position.addScaledVector(velocity, delta);
    position.x = THREE.MathUtils.clamp(position.x, -actorBoundary, actorBoundary);
    position.z = THREE.MathUtils.clamp(position.z, -actorBoundary, actorBoundary);
    if (!state.interior && state.area === 0) {
      const shopOverlap = Math.abs(position.x - 5) < 1.45 && Math.abs(position.z + 5) < 1.25;
      const homeOverlap = Math.abs(position.x + 5) < 1.45 && Math.abs(position.z + 4) < 1.25;
      if (shopOverlap || homeOverlap) { position.copy(previousPosition); velocity.set(0, 0, 0); }
    }
    return velocity.length();
  };
  const old1 = new THREE.Vector3();
  const sprinting = !state.battle && (keyDown.has('control') || touchState.sprint);\n  const moving1 = applyMove(p1Input, state.player, state.velocity, sprinting ? 7.2 : 4.25, old1, playerOne);
  syncCompanion();
  let moving2 = 0;
  if (onlineSession.peerPresent && onlineSession.peerTarget) {
    const previousPeerPosition = state.player2.clone();
    state.player2.lerp(onlineSession.peerTarget, 1 - Math.exp(-13 * delta));
    playerTwo.root.rotation.y += angleDiff(onlineSession.peerYaw, playerTwo.root.rotation.y) * Math.min(1, delta * 12);
    moving2 = previousPeerPosition.distanceTo(state.player2) / Math.max(delta, 0.001);
  }
  state.wildCooldown = Math.max(0, state.wildCooldown - delta);
  const inTallGrass = !state.interior && [[-16, 15], [17, 3], [-17, -20]].some(([x, z]) => near(state.player, new THREE.Vector3(x, 0, z), 5.6));
  if (inTallGrass && moving1 > 0.5 && !state.battle) {
    state.wildTravel += moving1 * delta;
    if (state.wildTravel > 4.5) {
      state.wildTravel = 0;
      if (state.wildCooldown <= 0 && Math.random() < 0.28) {
        const wilds = [
          [['Fizzit', 'Fire'], ['Scampik', 'Fire'], ['Kunyuki', 'Fighting']],
          [['Nipkit', 'Dark'], ['Nipclaw', 'Dark'], ['Nipreign', 'Dark'], ['Ninjaskorch', 'Fire'], ['Shinobit', 'Fighting']],
          [['Tititoe', 'Water'], ['Tititide', 'Water'], ['Tititornado', 'Water'], ['Tititan', 'Water']],
          [['Ferribit', 'Metal'], ['Ferrigon', 'Metal'], ['Ferradrax', 'Metal'], ['Kagekung', 'Fighting']],
          [['Blazzip', 'Fire'], ['Voltrax', 'Fire'], ['Pyrovolt', 'Fire'], ['Kageblaze', 'Fire']],
        ][state.area];
        const [name, type] = wilds[Math.floor(Math.random() * wilds.length)];
        state.wildCooldown = 12;
        startEncounter(name, type);
      }
    }
  } else if (!inTallGrass) state.wildTravel = 0;
  playerTwo.root.visible = onlineSession.peerPresent;
  state.running = moving1 > 0.18;
  state.walkPhase += moving1 * delta * 2.5;
  state.walkPhase2 += moving2 * delta * 2.5;
  animateAdventurer(playerOne, state.player, moving1, state.walkPhase, delta);
  animateAdventurer(playerTwo, state.player2, moving2, state.walkPhase2, delta);
  const forward = new THREE.Vector3(Math.sin(state.yaw), 0, -Math.cos(state.yaw));
  const right = new THREE.Vector3(Math.cos(state.yaw), 0, Math.sin(state.yaw));
  updatePals(delta, forward, right);
}

function animateAdventurer(actor, position, speed, phase, delta) {
  const playerIndex = actor === playerTwo ? 1 : 0;
  const crouching = playerIndex === 0 ? (keyDown.has('shift') || touchState.crouch) : state.crouch2;
  const jumpY = state.jumpY[playerIndex], motion = actor.animation;
  const airborne = jumpY > 0.05;
  if (motion.airborne && !airborne) motion.landing = 1;
  motion.airborne = airborne;
  motion.landing = Math.max(0, motion.landing - delta * 3.2);
  motion.crouch = THREE.MathUtils.damp(motion.crouch, crouching ? 1 : 0, 8, delta);
  const crouch = motion.crouch;
  const walk = THREE.MathUtils.clamp((speed - 0.12) / 2.2, 0, 1);
  const run = THREE.MathUtils.clamp((speed - 3.1) / 1.2, 0, 1);
  const gait = phase * (1.05 + run * 0.22), stride = Math.sin(gait);
  const stepLeft = Math.sin(gait), stepRight = Math.sin(gait + Math.PI);
  const liftLeft = Math.pow(Math.max(0, stepLeft), 1.25), liftRight = Math.pow(Math.max(0, stepRight), 1.25);
  const idle = performance.now() * 0.0018;
  const jumpPose = THREE.MathUtils.clamp(jumpY * 0.8, 0, 1), landing = motion.landing;
  const footfall = Math.abs(Math.sin(gait * 2));
  const support = 1 - Math.max(liftLeft, liftRight);
  actor.root.position.set(position.x, jumpY + walk * (footfall * 0.035 - support * 0.012) - landing * 0.055, position.z);
  actor.root.scale.set(1 + landing * 0.035, 1 - crouch * 0.13 - landing * 0.08, 1 + landing * 0.035);
  actor.root.rotation.z = -stride * walk * (0.018 + run * 0.012);
  actor.torso.position.y = Math.sin(idle) * 0.008 + walk * footfall * 0.01;
  actor.torso.rotation.x = -walk * (0.05 + run * 0.045) + crouch * 0.2 - jumpPose * 0.1;
  actor.torso.rotation.z = -stride * walk * 0.022;
  actor.head.rotation.x = jumpPose * 0.07 - crouch * 0.04 + Math.sin(idle * 0.7) * 0.018;
  actor.head.rotation.y = Math.sin(idle * 0.43 + motion.blinkOffset) * 0.045 - stride * walk * 0.02;
  const blink = Math.pow(Math.max(0, Math.sin(performance.now() * 0.0011 + motion.blinkOffset)), 42);
  actor.eyes.forEach(eye => { eye.scale.y = 1 - blink * 0.88; });
  const armSwing = stride * walk * (0.4 + run * 0.2);
  actor.armLeft.rotation.x = armSwing - crouch * 0.48 + jumpPose * 0.65;
  actor.armRight.rotation.x = -armSwing - crouch * 0.48 + jumpPose * 0.65;
  actor.armLeft.rotation.z = -jumpPose * 0.24 - crouch * 0.06 - stride * walk * 0.025;
  actor.armRight.rotation.z = jumpPose * 0.24 + crouch * 0.06 + stride * walk * 0.025;
  actor.elbowLeft.rotation.x = -0.12 + Math.max(0, -stride) * walk * 0.42 + jumpPose * 0.28;
  actor.elbowRight.rotation.x = -0.12 + Math.max(0, stride) * walk * 0.42 + jumpPose * 0.28;
  // Alternate full leg swings: lift the knee, reach the foot forward, then plant it.
  const strideReach = 0.42 + run * 0.18;
  actor.legLeft.rotation.x = stepLeft * walk * strideReach + crouch * 0.16 - jumpPose * 0.2;
  actor.legRight.rotation.x = stepRight * walk * strideReach + crouch * 0.16 - jumpPose * 0.2;
  actor.kneeLeft.rotation.x = liftLeft * walk * (0.82 + run * 0.18) + crouch * 0.55 + jumpPose * 0.2;
  actor.kneeRight.rotation.x = liftRight * walk * (0.82 + run * 0.18) + crouch * 0.55 + jumpPose * 0.2;
  actor.footLeft.rotation.x = liftLeft * walk * 0.26 - Math.max(0, -stepLeft) * walk * 0.08;
  actor.footRight.rotation.x = liftRight * walk * 0.26 - Math.max(0, -stepRight) * walk * 0.08;
}
function angleDiff(target, current) { return Math.atan2(Math.sin(target - current), Math.cos(target - current)); }

// ===== Creature personalities and voices =====
const TRAITS = {
  playful: { pitch: 1.6, rate: 1.15, speed: 4.6, lines: ['Catch me!', 'Play with me!', 'Wheee!'] },
  curious: { pitch: 1.3, rate: 1.05, speed: 3.2, lines: ['What is that?', 'I want to look!', 'Ooh, interesting!'] },
  sleepy: { pitch: 0.7, rate: 0.75, speed: 1.6, lines: ['So sleepy...', 'Nap time.', 'Five more minutes...'] },
  brave: { pitch: 0.95, rate: 1, speed: 4.4, lines: ['Follow me!', 'I will protect you!', 'Let us go!'] },
};
const PARTNER_TRAITS = { Fizzit: 'playful' };
let pals = null, lastSpoke = 0, voicesOn = false;
const palSpot = new THREE.Vector3();

// The six creature families.
const CRIES = [
  ['Fizzit', 'Blazzip', 'Voltrax', 'Pyrovolt'],
  ['Tititoe', 'Tititide', 'Tititornado', 'Tititan'],
  ['Nipkit', 'Nipclaw', 'Nipreign'],
  ['Ferribit', 'Ferrigon', 'Ferradrax'],
  ['Scampik', 'Ninjaskorch', 'Kageblaze'],
  ['Kunyuki', 'Shinobit', 'Kagekung'],
];
// Sounds: "80 CC0 creature SFX" by rubberduck (CC0), one per family.
const CRY_SOUNDS = [
  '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sGF1hJOiscBCQ1YCAHkAAJBSSjHGGGNMKaUYY4wxppRSjDHGmFNKKcYYY8w5pxRjjDHmnGOMMcYYc84xxhhjjDnnGGOMMcacc84xxhhjzjnnGGOMMeecc4wxxpgAAKACBwCAABtFNicYCSo0ZCUAEA4AABjDlHPOQSgllQohxiB0UEpKrVUIMQYhhFJSai1qzjkIIZSSUmvRc85BCKGUlFqLqoVQSiklpdZadC10UkpJqbUYo5QihJBSSq21GJ0TIYSSUmotxuacjKWk1FqMMTbnZCwlpdZijLE555xrrbUWY63NOedcaym2GGttzjmne2wx1lhrc845n1uLrcZaCwAweXAAgEqwcYaVpLPC0eBCQ1YCALkBAIxSjDHmnHPOOeecc85JpRhzzjkIIYQQQgghlEox5pxzEEIIIYQQQigZc845ByGEEEIIIYRQSumccxBCCCGEEEIIoZTSOecghBBCCCGEEEIppXPOQQghhBBCCCGEUkoIIYQQQgghhBBCCKWUUkIIIYQQQgghhBBKKaWEEEIIIYQQQgghlFJKCSGEEEIIIYQQQiillBJCCCGEEEIIJYRQSimllBBCCKGEEEIIoZRSSikhhFJKKSGEEEIppZRSQiihhBBCCCGUUkoppZQSQikhhBBCCKWUUkoppZRSQgghhBBKKaWUUkoppYRQQgghlFJKKaWUUkIoJYQSQiillFJKKaWEUEIIIYRQSimllFJKCSGEEkIIoQAAoAMHAIAAIyotxE4zrjwCRxQyTECFhqwEANICAABDrLXWWmuttdZaaw1S1lprrbXWWmuttUYpa6211lprrbXWWmuptdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lpLKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFIB2AUbDoDRE0YSUmcZVhpx4wkYIpBCQ1YCAGkBAIAxjDHmGHQQSkkppQoh5yCETkIqrcUWY4SQcxBCKCWl1mKLMXgOQgghlNJSbDHGWDwHIYQQUmotxhhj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sGF1hJOiscBCQ1YCAHkAAJBSSjHGGGNMKaUYY4wxppRSjDHGmFNKKcYYY8w5pxRjjDHmnGOMMcYYc84xxhhjjDnnGGOMMcacc84xxhhjzjnnGGOMMeecc4wxxpgAAKACBwCAABtFNicYCSo0ZCUAEA4AABjDlHPOQSgllQohxiB0UEpKrVUIMQYhhFJSai1qzjkIIZSSUmvRc85BCKGUlFqLqoVQSiklpdZadC10UkpJqbUYo5QihJBSSq21GJ0TIYSSUmotxuacjKWk1FqMMTbnZCwlpdZijLE555xrrbUWY63NOedcaym2GGttzjmne2wx1lhrc845n1uLrcZaCwAweXAAgEqwcYaVpLPC0eBCQ1YCALkBAIxSjDHmnHPOOeecc85JpRhzzjkIIYQQQgghlEox5pxzEEIIIYQQQigZc845ByGEEEIIIYRQSumccxBCCCGEEEIIoZTSOecghBBCCCGEEEIppXPOQQghhBBCCCGEUkoIIYQQQgghhBBCCKWUUkIIIYQQQgghhBBKKaWEEEIIIYQQQgghlFJKCSGEEEIIIYQQQiillBJCCCGEEEIIJYRQSimllBBCCKGEEEIIoZRSSikhhFJKKSGEEEIppZRSQiihhBBCCCGUUkoppZQSQikhhBBCCKWUUkoppZRSQgghhBBKKaWUUkoppYRQQgghlFJKKaWUUkIoJYQSQiillFJKKaWEUEIIIYRQSimllFJKCSGEEkIIoQAAoAMHAIAAIyotxE4zrjwCRxQyTECFhqwEANICAABDrLXWWmuttdZaaw1S1lprrbXWWmuttUYpa6211lprrbXWWmuptdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lpLKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFIB2AUbDoDRE0YSUmcZVhpx4wkYIpBCQ1YCAGkBAIAxjDHmGHQQSkkppQoh5yCETkIqrcUWY4SQcxBCKCWl1mKLMXgOQgghlNJSbDHGWDwHIYQQUmotxhhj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sGF1hJOiscBCQ1YCAHkAAJBSSjHGGGNMKaUYY4wxppRSjDHGmFNKKcYYY8w5pxRjjDHmnGOMMcYYc84xxhhjjDnnGGOMMcacc84xxhhjzjnnGGOMMeecc4wxxpgAAKACBwCAABtFNicYCSo0ZCUAEA4AABjDlHPOQSgllQohxiB0UEpKrVUIMQYhhFJSai1qzjkIIZSSUmvRc85BCKGUlFqLqoVQSiklpdZadC10UkpJqbUYo5QihJBSSq21GJ0TIYSSUmotxuacjKWk1FqMMTbnZCwlpdZijLE555xrrbUWY63NOedcaym2GGttzjmne2wx1lhrc845n1uLrcZaCwAweXAAgEqwcYaVpLPC0eBCQ1YCALkBAIxSjDHmnHPOOeecc85JpRhzzjkIIYQQQgghlEox5pxzEEIIIYQQQigZc845ByGEEEIIIYRQSumccxBCCCGEEEIIoZTSOecghBBCCCGEEEIppXPOQQghhBBCCCGEUkoIIYQQQgghhBBCCKWUUkIIIYQQQgghhBBKKaWEEEIIIYQQQgghlFJKCSGEEEIIIYQQQiillBJCCCGEEEIIJYRQSimllBBCCKGEEEIIoZRSSikhhFJKKSGEEEIppZRSQiihhBBCCCGUUkoppZQSQikhhBBCCKWUUkoppZRSQgghhBBKKaWUUkoppYRQQgghlFJKKaWUUkIoJYQSQiillFJKKaWEUEIIIYRQSimllFJKCSGEEkIIoQAAoAMHAIAAIyotxE4zrjwCRxQyTECFhqwEANICAABDrLXWWmuttdZaaw1S1lprrbXWWmuttUYpa6211lprrbXWWmuptdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lpLKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFIB2AUbDoDRE0YSUmcZVhpx4wkYIpBCQ1YCAGkBAIAxjDHmGHQQSkkppQoh5yCETkIqrcUWY4SQcxBCKCWl1mKLMXgOQgghlNJSbDHGWDwHIYQQUmotxhhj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sGF1hJOiscBCQ1YCAHkAAJBSSjHGGGNMKaUYY4wxppRSjDHGmFNKKcYYY8w5pxRjjDHmnGOMMcYYc84xxhhjjDnnGGOMMcacc84xxhhjzjnnGGOMMeecc4wxxpgAAKACBwCAABtFNicYCSo0ZCUAEA4AABjDlHPOQSgllQohxiB0UEpKrVUIMQYhhFJSai1qzjkIIZSSUmvRc85BCKGUlFqLqoVQSiklpdZadC10UkpJqbUYo5QihJBSSq21GJ0TIYSSUmotxuacjKWk1FqMMTbnZCwlpdZijLE555xrrbUWY63NOedcaym2GGttzjmne2wx1lhrc845n1uLrcZaCwAweXAAgEqwcYaVpLPC0eBCQ1YCALkBAIxSjDHmnHPOOeecc85JpRhzzjkIIYQQQgghlEox5pxzEEIIIYQQQigZc845ByGEEEIIIYRQSumccxBCCCGEEEIIoZTSOecghBBCCCGEEEIppXPOQQghhBBCCCGEUkoIIYQQQgghhBBCCKWUUkIIIYQQQgghhBBKKaWEEEIIIYQQQgghlFJKCSGEEEIIIYQQQiillBJCCCGEEEIIJYRQSimllBBCCKGEEEIIoZRSSikhhFJKKSGEEEIppZRSQiihhBBCCCGUUkoppZQSQikhhBBCCKWUUkoppZRSQgghhBBKKaWUUkoppYRQQgghlFJKKaWUUkIoJYQSQiillFJKKaWEUEIIIYRQSimllFJKCSGEEkIIoQAAoAMHAIAAIyotxE4zrjwCRxQyTECFhqwEANICAABDrLXWWmuttdZaaw1S1lprrbXWWmuttUYpa6211lprrbXWWmuptdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lpLKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFIB2AUbDoDRE0YSUmcZVhpx4wkYIpBCQ1YCAGkBAIAxjDHmGHQQSkkppQoh5yCETkIqrcUWY4SQcxBCKCWl1mKLMXgOQgghlNJSbDHGWDwHIYQQUmotxhhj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sGF1hJOiscBCQ1YCAHkAAJBSSjHGGGNMKaUYY4wxppRSjDHGmFNKKcYYY8w5pxRjjDHmnGOMMcYYc84xxhhjjDnnGGOMMcacc84xxhhjzjnnGGOMMeecc4wxxpgAAKACBwCAABtFNicYCSo0ZCUAEA4AABjDlHPOQSgllQohxiB0UEpKrVUIMQYhhFJSai1qzjkIIZSSUmvRc85BCKGUlFqLqoVQSiklpdZadC10UkpJqbUYo5QihJBSSq21GJ0TIYSSUmotxuacjKWk1FqMMTbnZCwlpdZijLE555xrrbUWY63NOedcaym2GGttzjmne2wx1lhrc845n1uLrcZaCwAweXAAgEqwcYaVpLPC0eBCQ1YCALkBAIxSjDHmnHPOOeecc85JpRhzzjkIIYQQQgghlEox5pxzEEIIIYQQQigZc845ByGEEEIIIYRQSumccxBCCCGEEEIIoZTSOecghBBCCCGEEEIppXPOQQghhBBCCCGEUkoIIYQQQgghhBBCCKWUUkIIIYQQQgghhBBKKaWEEEIIIYQQQgghlFJKCSGEEEIIIYQQQiillBJCCCGEEEIIJYRQSimllBBCCKGEEEIIoZRSSikhhFJKKSGEEEIppZRSQiihhBBCCCGUUkoppZQSQikhhBBCCKWUUkoppZRSQgghhBBKKaWUUkoppYRQQgghlFJKKaWUUkIoJYQSQiillFJKKaWEUEIIIYRQSimllFJKCSGEEkIIoQAAoAMHAIAAIyotxE4zrjwCRxQyTECFhqwEANICAABDrLXWWmuttdZaaw1S1lprrbXWWmuttUYpa6211lprrbXWWmuptdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lpLKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFIB2AUbDoDRE0YSUmcZVhpx4wkYIpBCQ1YCAGkBAIAxjDHmGHQQSkkppQoh5yCETkIqrcUWY4SQcxBCKCWl1mKLMXgOQgghlNJSbDHGWDwHIYQQUmotxhhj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sGF1hJOiscBCQ1YCAHkAAJBSSjHGGGNMKaUYY4wxppRSjDHGmFNKKcYYY8w5pxRjjDHmnGOMMcYYc84xxhhjjDnnGGOMMcacc84xxhhjzjnnGGOMMeecc4wxxpgAAKACBwCAABtFNicYCSo0ZCUAEA4AABjDlHPOQSgllQohxiB0UEpKrVUIMQYhhFJSai1qzjkIIZSSUmvRc85BCKGUlFqLqoVQSiklpdZadC10UkpJqbUYo5QihJBSSq21GJ0TIYSSUmotxuacjKWk1FqMMTbnZCwlpdZijLE555xrrbUWY63NOedcaym2GGttzjmne2wx1lhrc845n1uLrcZaCwAweXAAgEqwcYaVpLPC0eBCQ1YCALkBAIxSjDHmnHPOOeecc85JpRhzzjkIIYQQQgghlEox5pxzEEIIIYQQQigZc845ByGEEEIIIYRQSumccxBCCCGEEEIIoZTSOecghBBCCCGEEEIppXPOQQghhBBCCCGEUkoIIYQQQgghhBBCCKWUUkIIIYQQQgghhBBKKaWEEEIIIYQQQgghlFJKCSGEEEIIIYQQQiillBJCCCGEEEIIJYRQSimllBBCCKGEEEIIoZRSSikhhFJKKSGEEEIppZRSQiihhBBCCCGUUkoppZQSQikhhBBCCKWUUkoppZRSQgghhBBKKaWUUkoppYRQQgghlFJKKaWUUkIoJYQSQiillFJKKaWEUEIIIYRQSimllFJKCSGEEkIIoQAAoAMHAIAAIyotxE4zrjwCRxQyTECFhqwEANICAABDrLXWWmuttdZaaw1S1lprrbXWWmuttUYpa6211lprrbXWWmuptdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lpLKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFIB2AUbDoDRE0YSUmcZVhpx4wkYIpBCQ1YCAGkBAIAxjDHmGHQQSkkppQoh5yCETkIqrcUWY4SQcxBCKCWl1mKLMXgOQgghlNJSbDHGWDwHIYQQUmotxhhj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'
];
let cryContext;
const cryBuffers = [];
async function playCry(name) {
  const family = Math.max(0, CRIES.findIndex((names) => names.includes(name)));
  const stage = Math.max(0, CRIES[family].indexOf(name));
  try {
    cryContext ||= new AudioContext();
    cryContext.resume();
    cryBuffers[family] ||= cryContext.decodeAudioData(Uint8Array.from(atob(CRY_SOUNDS[family]), (c) => c.charCodeAt(0)).buffer);
    const source = cryContext.createBufferSource();
    source.buffer = await cryBuffers[family];
    source.playbackRate.value = 1.15 - stage * 0.17; // later forms sound deeper
    source.connect(cryContext.destination);
    source.start();
  } catch { /* audio unavailable */ }
}

function makePal(creature, trait, x, z) {
  const bubble = document.createElement('div');
  bubble.style.cssText = 'position:fixed;z-index:2;transform:translate(-50%,-100%);padding:5px 9px;border-radius:10px;background:#fff;color:#15232c;font:11px monospace;pointer-events:none;white-space:nowrap';
  bubble.hidden = true;
  document.body.append(bubble);
  return { creature, trait, bubble, at: new THREE.Vector3(x, 0, z), goal: new THREE.Vector3(x, 0, z), think: 0, talk: 3 + Math.random() * 8, hush: 0 };
}

function say(pal, now) {
  if (now - lastSpoke < 4000 || pal.at.distanceTo(state.player) > 12) return;
  lastSpoke = now;
  const { lines } = TRAITS[pal.trait];
  const line = lines[Math.floor(Math.random() * lines.length)];
  pal.bubble.textContent = line;
  pal.hush = 2.5;
  if (voicesOn) playCry(pal.creature.name);
}

function updatePals(delta, forward, right) {
  if (!pals) {
    pals = [makePal(companion, 'brave', state.player.x + 1, state.player.z - 1)];
    // All creatures from the seven families, spread around Emberfield.
    const families = [['Fire', 'playful'], ['Water', 'playful'], ['Dark', 'curious'], ['Metal', 'sleepy'], ['Fire', 'curious'], ['Fighting', 'curious']];
    const others = CRIES.flatMap((names, f) => names.map((name) => [name, ...families[f]]));
    others.forEach(([name, type, trait], i) => {
      const angle = i / others.length * Math.PI * 2, radius = i % 2 ? 9 : 13;
      const x = Math.cos(angle) * radius, z = Math.sin(angle) * radius;
      pals.push(makePal(makeCreature(name, type, actorRoot, [x, 0, z]), trait, x, z));
    });
    const button = document.createElement('button');
    button.textContent = '🔇 VOICES';
    button.style.cssText = 'position:fixed;right:8px;top:45%;z-index:60;padding:7px 10px;border:1px solid #fff6;border-radius:8px;background:#15232ce6;color:#fff;font:11px monospace';
    button.addEventListener('click', () => {
      voicesOn = !voicesOn;
      button.textContent = voicesOn ? '🔊 VOICES' : '🔇 VOICES';
      if (voicesOn) { lastSpoke = 0; say(pals[0], performance.now()); }
      button.blur();
    });
    document.body.append(button);
  }
  const lead = pals[0], now = performance.now();
  lead.creature = companion;
  lead.trait = PARTNER_TRAITS[state.party[0].name] || 'brave';
  const owned = ownedNames();
  pals.forEach((pal, index) => {
    const here = index === 0 || (state.area === 0 && !state.interior
      && pal.creature.name !== state.party[0].name && owned.has(pal.creature.name));
    pal.creature.root.visible = here;
    pal.hush -= delta;
    if (!here) { pal.bubble.hidden = true; return; }
    pal.think -= delta;
    if (pal.think <= 0) {
      pal.think = 3 + Math.random() * 4;
      const others = pals.filter((other) => other !== pal && other.creature.root.visible);
      if (pal.trait === 'playful') pal.friend = others[Math.floor(Math.random() * others.length)];
      else if (pal.trait === 'curious') pal.goal.set(pal.at.x + Math.random() * 14 - 7, 0, pal.at.z + Math.random() * 14 - 7);
      else if (pal.trait === 'sleepy') pal.goal.copy(Math.random() < 0.6 ? pal.at : palSpot.set(pal.at.x + Math.random() * 4 - 2, 0, pal.at.z + Math.random() * 4 - 2));
    }
    if (pal.trait === 'playful' && pal.friend) pal.goal.copy(pal.friend.at).addScalar(0.9).setY(0);
    if (pal.trait === 'brave') pal.goal.copy(state.player).addScaledVector(forward, 2.2).addScaledVector(right, 0.8);
    // The partner may wander, but comes back to you.
    if (index === 0 && (state.interior || pal.at.distanceTo(state.player) > 8)) pal.goal.copy(state.player).addScaledVector(right, 1.2);
    if (index === 0 && pal.at.distanceTo(state.player) > 16) pal.at.copy(state.player).addScaledVector(right, 1.2);
    pal.goal.x = THREE.MathUtils.clamp(pal.goal.x, -30, 30);
    pal.goal.z = THREE.MathUtils.clamp(pal.goal.z, -30, 30);
    palSpot.copy(pal.goal).sub(pal.at).setY(0);
    const distance = palSpot.length(), step = Math.min(distance, TRAITS[pal.trait].speed * delta);
    if (distance > 0.3) pal.at.addScaledVector(palSpot.normalize(), step);
    pal.creature.root.position.x = pal.at.x;
    pal.creature.root.position.z = pal.at.z;
    animateCreature(pal.creature, now, delta);
    if (distance > 0.3) pal.creature.root.rotation.y = Math.atan2(-palSpot.x, -palSpot.z);
    pal.talk -= delta;
    if (pal.talk <= 0) { pal.talk = 8 + Math.random() * 10; say(pal, now); }
    palSpot.copy(pal.at).setY(1.8).project(camera);
    pal.bubble.hidden = pal.hush <= 0 || palSpot.z > 1;
    pal.bubble.style.left = `${(palSpot.x + 1) * innerWidth / 2}px`;
    pal.bubble.style.top = `${(1 - palSpot.y) * innerHeight / 2}px`;
  });
}

function updateCamera(delta) {
  const midpoint = onlineSession.peerPresent
    ? new THREE.Vector3((state.player.x + state.player2.x) * 0.5, 0, (state.player.z + state.player2.z) * 0.5)
    : new THREE.Vector3(state.player.x, 0, state.player.z);
  if (state.firstPerson) {
    desiredCamera.set(state.player.x, 1.68, state.player.z);
    lookTarget.set(desiredCamera.x - Math.sin(state.yaw) * Math.cos(state.pitch) * 10,
      desiredCamera.y + Math.sin(state.pitch) * 10, desiredCamera.z - Math.cos(state.yaw) * Math.cos(state.pitch) * 10);
  } else {
    const horizontal = state.distance * Math.cos(state.pitch);
    if (state.battle) midpoint.add(new THREE.Vector3(Math.sin(state.yaw) * 1.8, 0, -Math.cos(state.yaw) * 1.8));
    desiredCamera.set(midpoint.x + Math.sin(state.yaw) * horizontal, 2.7 + state.distance * Math.sin(state.pitch), midpoint.z + Math.cos(state.yaw) * horizontal);
    lookTarget.set(midpoint.x, 0.65, midpoint.z);
  }
  camera.position.lerp(desiredCamera, 1 - Math.exp(-9 * delta));
  camera.lookAt(lookTarget);
}

function frame(now) {
  const delta = Math.min(0.033, Math.max(0.001, (now - lastFrame) / 1000)); lastFrame = now;
  for (let i = 0; i < 2; i++) {
    if (i === 1 && onlineSession.peerPresent) continue;
    if (state.jumpY[i] > 0 || state.jumpV[i] > 0) {
      state.jumpV[i] -= 18 * delta;
      state.jumpY[i] = Math.max(0, state.jumpY[i] + state.jumpV[i] * delta);
      if (state.jumpY[i] === 0) state.jumpV[i] = 0;
    }
  }
  if (state.battle) pals?.forEach((pal) => { pal.bubble.hidden = true; });
  if (playerEditorActive) { /* Freeze gameplay actors while the character studio is open. */ }
  else if (!state.battle) updateActors(delta);
  else { animateAdventurer(playerOne, state.player, 0, state.walkPhase, delta); animateAdventurer(playerTwo, state.player2, 0, state.walkPhase2, delta); animateCreature(companion, now, delta, true); }
  animateCreature(questCreature, now, delta);
  animateCreature(battleCreature, now, delta, true);
  updateDayNight(delta, now);
  worldRoot.children.forEach((object) => {
    if (object.userData.wind) {
      const wind = object.userData.wind, sway = Math.sin(now * 0.0017 + wind.phase) * wind.strength;
      object.rotation.x = wind.baseX + sway * 0.55;
      object.rotation.z = wind.baseZ + sway;
    }
    if (object.userData.ripple) {
      const phase = (now * 0.00034 + object.userData.ripple.phase) % 1;
      const scale = 0.45 + phase * 2.4;
      object.scale.set(scale, scale, scale);
      object.material.opacity = (1 - phase) * 0.38;
    }
    if (object.userData.mote !== undefined) {
      const drift = now * 0.001 + object.userData.mote;
      object.position.y += Math.sin(drift) * 0.0007;
      object.position.x += Math.cos(drift * 0.43) * 0.0004;
      object.material.emissiveIntensity = 0.65 + (0.5 + 0.5 * Math.sin(drift * 1.7)) * 0.45;
    }
  });
  if (waterMesh) { waterMesh.position.x = Math.sin(now * 0.001) * 0.06; waterMesh.material.color.setHSL(0.53 + Math.sin(now * 0.0004) * 0.012, 0.55, 0.57); }
  if (portalMesh) { const pulse = 1 + Math.sin(now * 0.0025) * 0.08; portalMesh.scale.set(0.78 * pulse, 1.03 * pulse, 0.11); }
  if (returnPortalMesh) { const pulse = 1 + Math.sin(now * 0.0025 + 1.2) * 0.08; returnPortalMesh.scale.set(0.78 * pulse, 1.03 * pulse, 0.11); }
  if (!playerEditorActive) updateCamera(delta);
  updateMapPosition();
  if (onlineSession.connected && onlineSession.channel && now - onlineSession.lastSent > 66) {
    onlineSession.lastSent = now;
    onlineSession.channel.send({ type: 'broadcast', event: 'move', payload: getPlayerSnapshot() });
  }
  renderer.render(scene, camera);
  processPressedKeys();
  if (state.started && now - state.lastSave > 15000) { saveGame(); state.lastSave = now; }
  requestAnimationFrame(frame);
}

function processPressedKeys() {
  if (playerEditorActive) { pressed.clear(); return; }
  if (!$('#medal-modal').hidden) { if (pressed.delete('escape')) setMedalBoxOpen(false); return; }
  if (!$('#party-modal').hidden) {
    if (pressed.delete('escape') || pressed.delete('tab')) setPartyOpen(false);
    return;
  }
  if (!$('#guide-modal').hidden) {
    if (pressed.delete('escape')) {
      if (!$('#guide-viewer').hidden) $('#guide-viewer').hidden = true;
      else setGuideOpen(false);
    }
    return;
  }
  if (!$('#world-map').hidden) {
    if (pressed.delete('m') || pressed.delete('escape')) setMapOpen(false);
    return;
  }
  if (pressed.delete('m')) { setMapOpen(true); return; }
  if (pressed.delete('tab')) { setPartyOpen(true); return; }
  if (pressed.delete('e')) interact();
  if (pressed.delete(' ') && !state.battle && state.jumpY[0] === 0) state.jumpV[0] = 6.4;
  if (pressed.delete('f5')) { state.firstPerson = !state.firstPerson; playerOne.root.visible = !state.firstPerson; state.pitch = state.firstPerson ? 0 : 0.42; showToast(state.firstPerson ? 'FIRST PERSON' : 'THIRD PERSON'); }
  if (pressed.delete('f6')) { state.yaw = 0; state.pitch = 0.42; state.distance = 16; showToast('CAMERA RESET'); }
  if (pressed.delete('1')) state.battle ? attack(0) : state.interior === 1 ? buy('berry') : useBerry();
  if (pressed.delete('2')) state.battle ? attack(1) : state.interior === 1 ? buy('tonic') : useTonic();
  if (pressed.delete('3') && state.battle) attack(2);
  if (pressed.delete('4') && state.battle) attack(3);
  if (pressed.delete('g') || pressed.delete('h')) guard();
  if (pressed.delete('c') || pressed.delete('b')) capture();
  if (pressed.delete('r')) { if (state.battle) retreat(); else if (state.interior === 2) restAtHome(); }
  if (pressed.delete('y') || pressed.delete('escape')) retreat();
}

function doBattleAction(action, moveIndex = 0) {
  if (action === 'move') attack(moveIndex);
  if (action === 'guard') guard();
  if (action === 'capture') capture();
  if (action === 'run') retreat();
  if (action === 'party') setPartyOpen(true);
}

function readTrainerCustomization() { return trainerProfile; }
function applyPlayerModelEdits(root) {
  const visit=(obj,path='0')=>{
    obj.userData.pePath=path;const edit=playerEditData[path];
    if(edit){if(Array.isArray(playerEditData.__deleted)&&playerEditData.__deleted.includes(path))obj.visible=false;if(edit.vertices&&obj.isMesh&&obj.geometry?.attributes?.position){const a=obj.geometry.attributes.position;if(edit.vertices.length===a.array.length){a.array.set(edit.vertices);a.needsUpdate=true;obj.geometry.computeVertexNormals();obj.geometry.computeBoundingBox();obj.geometry.computeBoundingSphere();}}if(edit.position)obj.position.fromArray(edit.position);if(edit.rotation)obj.rotation.set(...edit.rotation);if(edit.scale)obj.scale.fromArray(edit.scale);if(typeof edit.visible==='boolean')obj.visible=edit.visible;if(edit.color&&obj.material?.color)obj.material.color.set(edit.color);if(typeof edit.roughness==='number'&&obj.material)obj.material.roughness=edit.roughness;if(typeof edit.metalness==='number'&&obj.material)obj.material.metalness=edit.metalness;}
    obj.children.forEach((child,i)=>visit(child,path+'.'+i));
  };visit(root);
  // Rebuild user-added primitive shapes after the trainer model is recreated.
  if(Array.isArray(playerEditData.__shapes)){
    for(const item of playerEditData.__shapes){
      if(!item||!item.id||!item.type)continue;
      const geometryMap={
        Cube:()=>new THREE.BoxGeometry(1,1,1),
        Sphere:()=>new THREE.SphereGeometry(.5,32,20),
        Cylinder:()=>new THREE.CylinderGeometry(.5,.5,1,24),
        Cone:()=>new THREE.ConeGeometry(.5,1,24),
        Torus:()=>new THREE.TorusGeometry(.42,.13,12,32),
        Capsule:()=>new THREE.CapsuleGeometry(.32,.38,6,16),
        Icosahedron:()=>new THREE.IcosahedronGeometry(.55,1),
        Octahedron:()=>new THREE.OctahedronGeometry(.6,1),
        Plane:()=>new THREE.PlaneGeometry(1,1)
      };
      const makeGeometry=geometryMap[item.type];if(!makeGeometry)continue;
      const mesh=new THREE.Mesh(makeGeometry(),new THREE.MeshStandardMaterial({color:item.color||'#c47c50',roughness:.65,metalness:.05}));
      mesh.name=item.name||item.type;mesh.userData.peName=mesh.name;mesh.userData.pePath='custom-shape-'+item.id;
      const edit=playerEditData[mesh.userData.pePath]||{};
      if(edit.position)mesh.position.fromArray(edit.position);
      if(edit.rotation)mesh.rotation.set(...edit.rotation);
      if(edit.scale)mesh.scale.fromArray(edit.scale);
      if(typeof edit.visible==='boolean')mesh.visible=edit.visible;
      if(edit.color)mesh.material.color.set(edit.color);
      root.add(mesh);
    }
  }
}
function refreshTrainerPreview() {
  readTrainerCustomization();if(!playerOne)return;
  const old=playerOne.root,pos=state.player.clone();old.removeFromParent();disposeGroup(old);
  playerOne=makeAdventurer(0x45678f,0xc95032,trainerProfile);applyPlayerModelEdits(playerOne.root);playerOne.root.position.copy(pos);actorRoot.add(playerOne.root);
}


function initPlayerEditor() {
 const button=document.createElement('button');button.id='player-editor-button';button.className='online-button';button.textContent='3D PLAYER EDITOR';
 const top=$('.top-actions');if(top)top.insertBefore(button,$('#editor-button')||$('#sound-toggle'));
 const panel=document.createElement('section');panel.id='player-editor';panel.hidden=true;
 panel.innerHTML='<header class="p3-head"><div class="p3-brand"><b>◇ EMBERBOUND PLAYER STUDIO</b><small>BLENDER-STYLE MESH WORKSPACE · PLAYER.SCENE</small></div><div class="p3-actions"><span id="p3-status">LIVE PLAYER MODEL</span><button id="p3-undo">↶</button><button id="p3-redo">↷</button><button id="p3-save">SAVE</button><button id="p3-export">EXPORT GLB</button><button id="p3-close">DONE ×</button></div></header><nav class="p3-toolbar"><button data-tool="select" class="active">↖ SELECT</button><button data-tool="move">✥ MOVE</button><button data-tool="rotate">⟳ ROTATE</button><button data-tool="scale">□ SCALE</button><button id="p3-editmode">EDIT MODE</button><button data-mode="vertex" class="p3-mode">VERTEX</button><button data-mode="edge" class="p3-mode">EDGE</button><button data-mode="face" class="p3-mode">FACE</button><button id="p3-addcube">＋ CUBE</button><select id="p3-shape" title="Choose a 3D primitive" style="padding:7px;border:1px solid #4b606c;border-radius:5px;background:#263742;color:#edf2f2;font-size:9px"><option>Sphere</option><option>Cylinder</option><option>Cone</option><option>Torus</option><option>Capsule</option><option>Icosahedron</option><option>Octahedron</option><option>Plane</option></select><button id="p3-addshape">＋ ADD SHAPE</button><button id="p3-deleteobject" title="Delete selected object">⌫ DELETE</button><span>EDIT REAL MESH GEOMETRY</span><button id="p3-frame">FRAME</button></nav><div class="p3-work"><aside class="p3-side"><b>SCENE HIERARCHY</b><div id="p3-tree"></div></aside><main class="p3-view"><div class="p3-overlay">3D VIEWPORT <span id="p3-selected">PLAYER</span></div><div class="p3-help">Drag to orbit · scroll to zoom · click a part to select</div></main><aside class="p3-side p3-inspector"><div class="p3-tabs"><button class="active" data-tab="object">OBJECT</button><button data-tab="material">MATERIAL</button></div><div id="p3-properties">Select an object to inspect it.</div></aside></div><footer class="p3-foot"><span>● LIVE PLAYER MODEL</span><span id="p3-count">0 OBJECTS</span><span>LOCAL PROJECT</span></footer>';
 document.body.append(panel);
 const style=document.createElement('style');style.textContent=
 "#player-editor{position:fixed;z-index:10020;inset:8px;display:grid;grid-template-rows:58px 42px minmax(0,1fr) 28px;overflow:hidden;border:1px solid #526875;border-radius:9px;background:#111a21;color:#e5ecee;box-shadow:0 24px 100px #000c;font:11px/1.4 Inter,system-ui,sans-serif}"+
 "#player-editor[hidden]{display:none}.p3-head{display:flex;align-items:center;justify-content:space-between;padding:0 15px;background:#1c2932;border-bottom:1px solid #3b4b55}.p3-brand b,.p3-brand small{display:block;letter-spacing:.13em}.p3-brand b{font-size:11px}.p3-brand small{margin-top:3px;color:#91a6af;font-size:8px}.p3-actions{display:flex;align-items:center;gap:6px}.p3-actions span{margin-right:8px;color:#9bcba9;font-size:8px}.p3-actions button,.p3-toolbar button{padding:8px 11px;border:1px solid #4b606c;border-radius:5px;background:#263742;color:#edf2f2;font-size:9px;font-weight:700;cursor:pointer}.p3-actions #p3-close{background:#9d573e}.p3-toolbar{display:flex;align-items:center;gap:5px;padding:0 10px;background:#202e38;border-bottom:1px solid #3b4d58}.p3-toolbar .p3-mode{background:#344b56}.p3-toolbar span{flex:1;padding-left:10px;color:#9eafb6;font-size:8px}.p3-toolbar button.active,.p3-tabs button.active{background:#a75b3f;border-color:#d68b67;color:#fff}.p3-work{display:grid;grid-template-columns:220px minmax(0,1fr) 270px;min-height:0;gap:1px;background:#3c4d57}.p3-side{min-width:0;overflow:auto;padding:11px;background:#18232b}.p3-side>b{display:block;padding:3px 0 12px;border-bottom:1px solid #3a4b55;color:#d9e2e4;font-size:9px;letter-spacing:.13em}.p3-tree-row{display:block;width:100%;padding:6px 5px;border:0;border-radius:4px;background:transparent;color:#cbd6da;text-align:left;font:10px inherit;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.p3-tree-row:hover{background:#293e49}.p3-tree-row.selected{background:#3a596a;color:#fff}.p3-tree-row .ico{color:#d4aa79;margin-right:7px}.p3-view{position:relative;min-width:0;min-height:280px;overflow:hidden;background:radial-gradient(ellipse at 50% 38%,#526d77,#293f4b 58%,#172630);touch-action:none}.p3-view canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab}.p3-overlay,.p3-help{position:absolute;z-index:2;pointer-events:none;padding:7px 9px;border:1px solid #ffffff25;border-radius:4px;background:#101b22aa;color:#e2e9e9;font-size:8px;letter-spacing:.1em}.p3-overlay{top:10px;left:10px;right:10px}.p3-overlay span{float:right;color:#e2b789}.p3-help{bottom:10px;left:10px;color:#b9c8cc;letter-spacing:0}.p3-inspector{padding:0}.p3-tabs{display:flex}.p3-tabs button{flex:1;padding:11px;border:0;border-bottom:1px solid #40535d;background:#202f39;color:#9aabb2;font-size:9px;font-weight:800;cursor:pointer}.p3-props{padding:11px}.p3-sec{margin-bottom:12px;padding:10px;border:1px solid #3b4d58;border-radius:5px;background:#202e37}.p3-sec b{display:block;margin-bottom:9px;color:#e2bb8c;font-size:9px;letter-spacing:.12em}.p3-sec label{display:flex;flex-direction:column;gap:4px;margin:0 0 9px;color:#aebdc1;font-size:8px}.p3-sec input{width:100%;min-width:0;padding:6px;border:1px solid #4b606a;border-radius:4px;background:#111e26;color:#edf1f1;font:10px ui-monospace,monospace}.p3-triple{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}.p3-sec input[type=color]{height:34px;padding:2px}.p3-sec input[type=range]{padding:0;accent-color:#d28b62}.p3-foot{display:flex;align-items:center;gap:18px;padding:0 12px;background:#1b2932;color:#91a4ad;font-size:8px;letter-spacing:.1em}.p3-foot span:first-child{color:#9ed2ad}.p3-foot span:last-child{margin-left:auto}"+
 "@media(max-width:760px){#player-editor{inset:0;border-radius:0;grid-template-rows:50px 38px minmax(0,1fr) 24px}.p3-head{padding:0 6px}.p3-brand b{font-size:8px}.p3-brand small{font-size:6px}.p3-actions{gap:3px}.p3-actions span{display:none}.p3-actions button{padding:6px 5px;font-size:7px}.p3-toolbar{padding:0 4px}.p3-toolbar button{padding:6px 5px;font-size:7px}.p3-toolbar span{display:none}.p3-work{grid-template-columns:130px minmax(0,1fr) 155px}.p3-side{padding:6px}.p3-props{padding:5px}.p3-sec{padding:6px}}"+
 "@media(max-width:520px){.p3-work{grid-template-columns:85px minmax(0,1fr) 125px}.p3-tree-row{padding:5px 1px;font-size:8px}.p3-sec{padding:5px}.p3-sec input{padding:4px 1px;font-size:8px}.p3-help{font-size:6px;left:4px;bottom:4px}}";
 document.head.append(style);
 const view=panel.querySelector('.p3-view'),tree=panel.querySelector('#p3-tree'),props=panel.querySelector('#p3-properties');
 let saved=null,selected=null,tab='object',tool='select',yaw=.35,distance=7.2,drag=null,editMode=false,selectionMode='vertex',vertexOverlay=null,selectedVertices=[],undoStack=[],redoStack=[];
 const target=new THREE.Vector3(0,1.05,0),ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
 const name=o=>o.userData.peName||o.name||((o.isMesh?(o.geometry?.type||'Mesh').replace('Geometry',''):'Group'));
 function persist(o){const p=o.userData.pePath||'0',d={position:o.position.toArray(),rotation:[o.rotation.x,o.rotation.y,o.rotation.z],scale:o.scale.toArray(),visible:o.visible};if(o.isMesh&&o.geometry?.attributes?.position&&o.userData.peGeometryEdited){d.vertices=Array.from(o.geometry.attributes.position.array);}if(o.material?.color){d.color='#'+o.material.color.getHexString();d.roughness=o.material.roughness;d.metalness=o.material.metalness;}playerEditData[p]=d;}
 function snapshot(){if(!playerOne)return;const snap={};playerOne.root.traverse(o=>{if(o.isMesh&&o.userData.peGeometryEdited)snap[o.userData.pePath]=Array.from(o.geometry.attributes.position.array);});undoStack.push(snap);if(undoStack.length>30)undoStack.shift();redoStack.length=0;}function restoreSnapshot(s){if(!playerOne)return;playerOne.root.traverse(o=>{const a=s[o.userData.pePath];if(a&&o.isMesh&&o.geometry?.attributes?.position){o.geometry=o.geometry.clone();o.geometry.attributes.position.array.set(a);o.geometry.attributes.position.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere();o.userData.peGeometryEdited=true;}});refreshVertexOverlay();save();}function save(){if(playerOne)playerOne.root.traverse(persist);try{localStorage.setItem('emberbound-player-model-edits',JSON.stringify(playerEditData));panel.querySelector('#p3-status').textContent='SAVED ON THIS DEVICE';}catch{panel.querySelector('#p3-status').textContent='STORAGE FULL';}}
 function buildTree(){tree.innerHTML='';let count=0;function add(o,depth){count++;const b=document.createElement('button');b.className='p3-tree-row'+(selected===o?' selected':'');b.style.paddingLeft=(5+depth*11)+'px';b.innerHTML='<span class="ico">'+(o.isMesh?'◇':'▣')+'</span>';b.append(document.createTextNode(name(o)));b.onclick=()=>select(o);tree.append(b);o.children.forEach(c=>add(c,depth+1));}if(playerOne)add(playerOne.root,0);panel.querySelector('#p3-count').textContent=count+' OBJECTS';}
 function field(host,label,value,change,step){const l=document.createElement('label');l.textContent=label;const i=document.createElement('input');i.type='number';i.step=step||'.05';i.value=Number(value).toFixed(3);i.onchange=()=>{const n=Number(i.value);if(!Number.isFinite(n))return;change(n);persist(selected);save();};l.append(i);host.append(l);}
 function inspect(){props.innerHTML='';if(editMode){props.innerHTML='<div class="p3-props"><section class="p3-sec"><b>MESH EDIT MODE</b><p>Select vertices in the viewport. Drag to move the selected mesh points. Edge mode selects the two nearest points; face mode selects a triangle.</p><p>'+selectedVertices.length+' VERTICES SELECTED</p><button id="p3-deleteverts">DELETE SELECTED</button></section></div>';props.querySelector('#p3-deleteverts')?.addEventListener('click',()=>{if(!selected?.isMesh||!selectedVertices.length)return;snapshot();const a=selected.geometry.attributes.position;selectedVertices.forEach(i=>{a.setXYZ(i,0,0,0)});a.needsUpdate=true;selected.geometry.computeVertexNormals();refreshVertexOverlay();save();});return;}if(!selected){props.textContent='Select a player part to inspect it.';return;}const wrap=document.createElement('div');wrap.className='p3-props';if(tab==='object'){const a=document.createElement('section');a.className='p3-sec';a.innerHTML='<b>OBJECT</b>';const n=document.createElement('input');n.value=name(selected);n.onchange=()=>{selected.userData.peName=n.value.trim();buildTree();};a.append(n);wrap.append(a);const sec=document.createElement('section');sec.className='p3-sec';sec.innerHTML='<b>TRANSFORM · LOCAL</b>';[['POSITION',selected.position],['ROTATION',selected.rotation],['SCALE',selected.scale]].forEach(([title,v])=>{const h=document.createElement('b');h.textContent=title;sec.append(h);const g=document.createElement('div');g.className='p3-triple';['x','y','z'].forEach(axis=>field(g,axis.toUpperCase(),v[axis],n=>{v[axis]=n;},'.05'));sec.append(g);});wrap.append(sec);const vis=document.createElement('section');vis.className='p3-sec';vis.innerHTML='<b>VISIBILITY</b>';const toggle=document.createElement('button');toggle.textContent=selected.visible?'HIDE OBJECT':'SHOW OBJECT';toggle.onclick=()=>{selected.visible=!selected.visible;persist(selected);save();buildTree();inspect();};vis.append(toggle);wrap.append(vis);}else{const m=selected.material;if(!m?.color){props.textContent='No editable material on this object.';return;}const sec=document.createElement('section');sec.className='p3-sec';sec.innerHTML='<b>MATERIAL</b>';const l=document.createElement('label');l.textContent='BASE COLOR';const color=document.createElement('input');color.type='color';color.value='#'+m.color.getHexString();color.oninput=()=>{m.color.set(color.value);persist(selected);save();};l.append(color);sec.append(l);[['ROUGHNESS','roughness'],['METALNESS','metalness']].forEach(([label,key])=>{const x=document.createElement('label');x.textContent=label;const i=document.createElement('input');i.type='range';i.min=0;i.max=1;i.step=.01;i.value=m[key]??0;i.oninput=()=>{m[key]=Number(i.value);persist(selected);save();};x.append(i);sec.append(x);});wrap.append(sec);}props.append(wrap);}
 function clearVertexOverlay(){if(vertexOverlay){scene.remove(vertexOverlay);vertexOverlay.geometry.dispose();vertexOverlay.material.dispose();vertexOverlay=null;}}function refreshVertexOverlay(){clearVertexOverlay();selectedVertices=[];if(!editMode||!selected?.isMesh||!selected.geometry?.attributes?.position)return;const a=selected.geometry.attributes.position,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a.array.slice(),3));const m=new THREE.PointsMaterial({color:0xffc27d,size:9,sizeAttenuation:false,depthTest:false});vertexOverlay=new THREE.Points(g,m);vertexOverlay.position.copy(selected.position);vertexOverlay.quaternion.copy(selected.quaternion);vertexOverlay.scale.copy(selected.scale);vertexOverlay.renderOrder=999;scene.add(vertexOverlay);}function select(o){if(editMode&&o?.isMesh){selected=o;selected.geometry=o.geometry.clone();selected.userData.peGeometryEdited=true;}else if(!editMode)selected=o;panel.querySelector('#p3-selected').textContent=o?name(o).toUpperCase():'PLAYER';buildTree();inspect();refreshVertexOverlay();}
 function deleteSelectedObject(){if(!selected||selected===playerOne?.root||!selected.parent){panel.querySelector('#p3-status').textContent='CANNOT DELETE ROOT PLAYER';return;}const path=selected.userData.pePath;if(path){const gone=new Set(Array.isArray(playerEditData.__deleted)?playerEditData.__deleted:[]);gone.add(path);playerEditData.__deleted=[...gone];}const removed=selected;removed.parent.remove(removed);selected=null;selectedVertices=[];clearVertexOverlay();panel.querySelector('#p3-selected').textContent='NOTHING SELECTED';buildTree();inspect();save();panel.querySelector('#p3-status').textContent='OBJECT DELETED';}
 function resize(){const r=view.getBoundingClientRect();if(!panel.hidden&&r.width&&r.height){renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();}}
 function resizeBack(){const host=renderer.domElement.parentElement||sceneHost,r=host.getBoundingClientRect();renderer.setSize(Math.max(1,r.width),Math.max(1,r.height),false);camera.aspect=Math.max(1,r.width)/Math.max(1,r.height);camera.updateProjectionMatrix();}
 function open(){if(playerEditorActive||!playerOne)return;if(document.pointerLockElement)document.exitPointerLock();saved={parent:renderer.domElement.parentElement,world:worldRoot.visible,actors:actorRoot.visible,children:actorRoot.children.map(o=>[o,o.visible]),background:scene.background.clone(),fog:scene.fog?.color.clone(),camera:camera.position.clone(),quaternion:camera.quaternion.clone(),yaw:state.yaw,pitch:state.pitch,distance:state.distance,player:state.player.clone(),player2:state.player2.clone()};playerEditorActive=true;panel.hidden=false;button.classList.add('editor-active');worldRoot.visible=false;actorRoot.visible=true;actorRoot.children.forEach(o=>o.visible=o===playerOne.root);playerOne.root.position.set(0,0,0);scene.background=new THREE.Color(0x263b48);if(scene.fog)scene.fog.color.set(0x263b48);view.appendChild(renderer.domElement);yaw=.35;distance=7.2;camera.position.set(4.4,3,6.1);camera.lookAt(target);resize();select(playerOne.root);}
 function close(){if(!playerEditorActive)return;clearVertexOverlay();editMode=false;save();playerEditorActive=false;panel.hidden=true;button.classList.remove('editor-active');saved.parent?.appendChild(renderer.domElement);worldRoot.visible=saved.world;actorRoot.visible=saved.actors;saved.children.forEach(([o,v])=>{if(o.parent===actorRoot)o.visible=v;});scene.background=saved.background;if(scene.fog&&saved.fog)scene.fog.color.copy(saved.fog);state.player.copy(saved.player);state.player2.copy(saved.player2);state.yaw=saved.yaw;state.pitch=saved.pitch;state.distance=saved.distance;camera.position.copy(saved.camera);camera.quaternion.copy(saved.quaternion);playerOne.root.position.copy(state.player);resizeBack();}
 function frame(){const box=new THREE.Box3().setFromObject(playerOne.root),center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());target.copy(center);distance=Math.max(4.5,size.length()*2.3);camera.position.set(center.x+distance*.62,center.y+distance*.34,center.z+distance*.82);camera.lookAt(center);}
 async function exportModel(){try{save();const ex=new GLTFExporter();const blob=await new Promise((ok,no)=>ex.parse(playerOne.root,r=>ok(new Blob([r],{type:'model/gltf-binary'})),no,{binary:true,onlyVisible:true}));const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='emberbound-player.glb';a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);panel.querySelector('#p3-status').textContent='GLB EXPORTED';}catch(e){console.error(e);panel.querySelector('#p3-status').textContent='EXPORT FAILED';}}
 button.onclick=open;panel.querySelector('#p3-close').onclick=close;panel.querySelector('#p3-save').onclick=save;panel.querySelector('#p3-export').onclick=exportModel;panel.querySelector('#p3-frame').onclick=frame;panel.querySelector('#p3-editmode').onclick=()=>{editMode=!editMode;panel.querySelector('#p3-editmode').classList.toggle('active',editMode);panel.querySelectorAll('.p3-mode').forEach(b=>b.style.display=editMode?'inline-block':'none');tool='select';refreshVertexOverlay();inspect();panel.querySelector('#p3-status').textContent=editMode?'EDITING MESH GEOMETRY':'OBJECT MODE';};panel.querySelectorAll('.p3-mode').forEach(b=>{b.style.display='none';b.onclick=()=>{selectionMode=b.dataset.mode;panel.querySelectorAll('.p3-mode').forEach(x=>x.classList.toggle('active',x===b));};});function addPrimitive(type){
   const geometryMap={
    Cube:()=>new THREE.BoxGeometry(.7,.7,.7),Sphere:()=>new THREE.SphereGeometry(.42,32,20),
    Cylinder:()=>new THREE.CylinderGeometry(.38,.38,.8,24),Cone:()=>new THREE.ConeGeometry(.45,.9,24),
    Torus:()=>new THREE.TorusGeometry(.38,.12,12,32),Capsule:()=>new THREE.CapsuleGeometry(.28,.34,6,16),
    Icosahedron:()=>new THREE.IcosahedronGeometry(.48,1),Octahedron:()=>new THREE.OctahedronGeometry(.5,1),
    Plane:()=>new THREE.PlaneGeometry(.9,.9)
   };
   if(!geometryMap[type])return;
   const id='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
   const color='#c47c50',mesh=new THREE.Mesh(geometryMap[type](),new THREE.MeshStandardMaterial({color,roughness:.65,metalness:.05}));
   mesh.name='Added '+type;mesh.userData.peName=mesh.name;mesh.userData.pePath='custom-shape-'+id;
   mesh.position.set(selected?selected.position.x+1:0,selected?selected.position.y:1,selected?selected.position.z:0);
   playerOne.root.add(mesh);
   playerEditData.__shapes=Array.isArray(playerEditData.__shapes)?playerEditData.__shapes:[];
   playerEditData.__shapes.push({id,type,name:mesh.name,color});
   select(mesh);save();panel.querySelector('#p3-status').textContent=type.toUpperCase()+' ADDED';
  }
 panel.querySelector('#p3-addcube').onclick=()=>addPrimitive('Cube');
 panel.querySelector('#p3-addshape').onclick=()=>addPrimitive(panel.querySelector('#p3-shape').value);
 panel.querySelector('#p3-deleteobject').onclick=deleteSelectedObject;panel.querySelector('#p3-undo').onclick=()=>{if(!undoStack.length)return;const current={};playerOne.root.traverse(o=>{if(o.isMesh&&o.userData.peGeometryEdited)current[o.userData.pePath]=Array.from(o.geometry.attributes.position.array);});redoStack.push(current);restoreSnapshot(undoStack.pop());};panel.querySelector('#p3-redo').onclick=()=>{if(!redoStack.length)return;const current={};playerOne.root.traverse(o=>{if(o.isMesh&&o.userData.peGeometryEdited)current[o.userData.pePath]=Array.from(o.geometry.attributes.position.array);});undoStack.push(current);restoreSnapshot(redoStack.pop());};
 panel.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{tool=b.dataset.tool;panel.querySelectorAll('[data-tool]').forEach(x=>x.classList.toggle('active',x===b));});
 panel.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;panel.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===b));inspect();});
 view.addEventListener('pointerdown',e=>{if(!playerEditorActive||e.target!==renderer.domElement)return;drag={x:e.clientX,y:e.clientY,button:e.button,transform:tool!=='select'&&!!selected};view.setPointerCapture(e.pointerId);if(e.button===0&&tool==='select'){const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(pointer,camera);if(editMode&&selected?.isMesh){const hits=ray.intersectObject(selected,true);if(hits.length){const hit=hits[0],a=selected.geometry.attributes.position;let ids=[];if(selectionMode==='face'&&hit.face){ids=[hit.face.a,hit.face.b,hit.face.c];}else{let best=-1,dist=Infinity;for(let i=0;i<a.count;i++){const v=new THREE.Vector3().fromBufferAttribute(a,i);selected.localToWorld(v);const d=v.distanceTo(hit.point);if(d<dist){dist=d;best=i;}}if(best>=0)ids=selectionMode==='edge'?[best,Math.min(best+1,a.count-1)]:[best];}selectedVertices=ids;snapshot();const g=vertexOverlay?.geometry;if(g){const colors=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){const on=ids.includes(i),j=i*3;colors[j]=on?1:.9;colors[j+1]=on?.35:.65;colors[j+2]=on?.12:.8;}g.setAttribute('color',new THREE.BufferAttribute(colors,3));vertexOverlay.material.vertexColors=true;g.attributes.color.needsUpdate=true;}inspect();} }else{const hits=ray.intersectObject(playerOne.root,true);if(hits.length)select(hits[0].object);}}});
 view.addEventListener('pointermove',e=>{if(!drag||!playerEditorActive)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(editMode&&selected?.isMesh&&selectedVertices.length){const a=selected.geometry.attributes.position;selectedVertices.forEach(i=>{const v=new THREE.Vector3().fromBufferAttribute(a,i);v.x+=dx*.006;v.y-=dy*.006;a.setXYZ(i,v.x,v.y,v.z);});a.needsUpdate=true;selected.geometry.computeVertexNormals();selected.geometry.computeBoundingSphere();if(vertexOverlay){vertexOverlay.geometry.attributes.position.array.set(a.array);vertexOverlay.geometry.attributes.position.needsUpdate=true;}inspect();}else if(drag.transform&&selected){if(tool==='move'){selected.position.x+=dx*.01;selected.position.y-=dy*.01;}else if(tool==='rotate'){selected.rotation.y+=dx*.012;selected.rotation.x+=dy*.012;}else if(tool==='scale'){const factor=THREE.MathUtils.clamp(1-dy*.01,.85,1.15);selected.scale.multiplyScalar(factor);}persist(selected);inspect();}else{yaw+=dx*.009;camera.position.set(target.x+Math.sin(yaw)*distance*.72,target.y+distance*.32,target.z+Math.cos(yaw)*distance*.72);camera.lookAt(target);}drag.x=e.clientX;drag.y=e.clientY;});
 view.addEventListener('pointerup',()=>{if(drag?.transform||editMode)save();drag=null;});view.addEventListener('pointercancel',()=>drag=null);view.addEventListener('contextmenu',e=>e.preventDefault());
 view.addEventListener('wheel',e=>{if(!playerEditorActive)return;e.preventDefault();distance=THREE.MathUtils.clamp(distance+e.deltaY*.008,3.2,14);camera.position.set(target.x+Math.sin(yaw)*distance*.72,target.y+distance*.32,target.z+Math.cos(yaw)*distance*.72);camera.lookAt(target);},{passive:false});
 new ResizeObserver(resize).observe(view);window.addEventListener('keydown',e=>{if(!playerEditorActive)return;if(e.key==='Escape'){close();return;}if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||''))return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','PageUp','PageDown'].includes(e.key)&&selected){e.preventDefault();const step=e.shiftKey?0.5:0.1;if(e.key==='ArrowLeft')selected.position.x-=step;if(e.key==='ArrowRight')selected.position.x+=step;if(e.key==='ArrowUp')selected.position.z-=step;if(e.key==='ArrowDown')selected.position.z+=step;if(e.key==='PageUp')selected.position.y+=step;if(e.key==='PageDown')selected.position.y-=step;persist(selected);save();inspect();panel.querySelector('#p3-status').textContent='OBJECT MOVED · '+e.key.toUpperCase();return;}if((e.key==='Delete'||e.key==='Backspace')&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'')){e.preventDefault();if(editMode&&selectedVertices.length){if(selected?.isMesh){const a=selected.geometry.attributes.position;snapshot();selectedVertices.forEach(i=>a.setXYZ(i,0,0,0));a.needsUpdate=true;selected.geometry.computeVertexNormals();refreshVertexOverlay();inspect();save();}}else deleteSelectedObject();}});
}

if(renderer)initPlayerEditor();
const loadingScreen = $('#loading-screen');
if (loadingScreen) {
  const startedAt = performance.now();
  const progressBar = $('#loading-progress'), progressLabel = $('#loading-percent');
  const loadTicker = setInterval(() => {
    const progress = Math.min(92, Math.floor((performance.now() - startedAt) / 15));
    progressBar.style.width = progress + '%'; progressLabel.textContent = progress + '%';
  }, 80);
  const finishLoading = () => {
    clearInterval(loadTicker); progressBar.style.width = '100%'; progressLabel.textContent = '100%';
    setTimeout(() => {
      loadingScreen.classList.add('loaded');
      setTimeout(() => {
        loadingScreen.remove();
        // Play the story cinematic immediately after the loading screen clears.
        window.setTimeout(() => playOpeningCutscene(() => {}), 250);
      }, 650);
    }, 180);
  };
  if (document.readyState === 'complete') setTimeout(finishLoading, 350);
  else window.addEventListener('load', () => setTimeout(finishLoading, 350), { once: true });
}
function startGame() {
  readTrainerCustomization();
  if (!state.started) {
    const [name,type] = ($('#starter-choice')?.value || 'Fizzit|Fire').split('|');
    state.party[0] = { name, type, level: 1, hp: 23, maxHp: 23, xp: 0, status: '' };
    if (companion) { companion.root.removeFromParent(); companion=makeCreature(name,type,actorRoot,[state.player.x+1,0,state.player.z+1]); companion.root.userData.isCompanion=true; }
  }
  const wasStarted=state.started;
  state.started=true; gameEl.classList.add('game-started'); $('#welcome').classList.add('dismissed');
  if (!restoreGame()) showMessage('Your journey begins in Astra. Explore the village and look for the trail gate.',4000);
  else if (!wasStarted) refreshTrainerPreview();
  updateInterface(); saveGame();
}
function saveGame() {
  try {
    localStorage.setItem('emberbound-save', JSON.stringify({ area: state.area, questStep: state.questStep, party: state.party, box: state.box, discovered: state.discovered, riddlesSolved: state.riddlesSolved, seenHints: state.seenHints, medalIds: state.medalIds, berries: state.berries, tonics: state.tonics, coins: state.coins, trainerProfile }));
    $('#connection-pill').title = 'Journey autosaves in this browser';
  } catch { /* private browsing can disable local storage */ }
}
function restoreGame() {
  try {
    const saved = JSON.parse(localStorage.getItem('emberbound-save') || 'null');
    if (!saved || !Array.isArray(saved.party) || !saved.party.length) return false;
    trainerProfile = { ...trainerProfile, ...(saved.trainerProfile || {}) };
    state.area = THREE.MathUtils.clamp(Number(saved.area) || 0, 0, 4);
    state.questStep = THREE.MathUtils.clamp(Number(saved.questStep) || 0, 0, 4);
    state.party = saved.party.slice(0, 6); state.box = Array.isArray(saved.box) ? saved.box : [];
    state.discovered = Array.isArray(saved.discovered) ? saved.discovered : [];
    state.riddlesSolved = Array.isArray(saved.riddlesSolved) ? saved.riddlesSolved.filter(id => RIDDLES.some(riddle => riddle.id === id)) : [];
    state.seenHints = Array.isArray(saved.seenHints) ? saved.seenHints.filter(id => RIDDLES.some(riddle => riddle.id === id)) : [];
    state.medalIds = Array.isArray(saved.medalIds) ? saved.medalIds.filter(id => MEDALS.some(medal => medal.id === id)) : [];
    for (const creature of [...state.party, ...state.box]) { creature.status ??= ''; creature.xp ??= 0; creature.maxHp ??= 23; creature.hp ??= creature.maxHp; creature.level ??= 1; }
    if (!state.party.some(creature => creature.hp > 0)) state.party[0].hp = Math.max(1, Math.ceil(state.party[0].maxHp * 0.25));
    state.berries = saved.berries ?? 3; state.tonics = saved.tonics ?? 2; state.coins = saved.coins ?? 20;
    if (state.area) { state.player.set(0, 0, 33); state.player2.set(1.4, 0, 34); }
    rebuildWorld(); showMessage('Welcome back. Your Astra journey is saved in this browser.', 3200); return true;
  } catch { return false; }
}

setupAvatarCatalog({ getProfile: () => trainerProfile, getCoins: () => state.coins, onPurchase: (cost) => { if (state.coins < cost) return false; state.coins -= cost; updateInterface(); saveGame(); return true; }, createPreviewModel: (profile) => makeAdventurer(0x45678f,0xc95032,profile), onApply: (nextProfile) => { trainerProfile = { ...trainerProfile, ...nextProfile }; refreshTrainerPreview(); saveGame(); updateInterface(); } });

function chirp(frequency, duration) {
  if (!soundEnabled) return;
  try {
    audioContext ??= new AudioContext();
    const oscillator = audioContext.createOscillator(), gain = audioContext.createGain();
    oscillator.type = 'sine'; oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.07, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
    oscillator.connect(gain); gain.connect(audioContext.destination); oscillator.start(); oscillator.stop(audioContext.currentTime + duration);
  } catch { /* audio is optional */ }
}



let introPlaying = false;
let introAudioContext = null;
let introAudioUnlocked = false;
function unlockIntroAudio() {
  if (introAudioUnlocked) return;
  introAudioUnlocked = true;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    introAudioContext = new AudioContextClass();
    if (introAudioContext.state === 'suspended') introAudioContext.resume();
  } catch { introAudioContext = null; }
}
function introChime(frequency = 660, delay = 0) {
  if (!introAudioContext || introAudioContext.state !== 'running') return;
  const ctx = introAudioContext, now = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), gain = ctx.createGain(), filter = ctx.createBiquadFilter();
  osc.type = 'sine'; osc.frequency.setValueAtTime(frequency, now);
  osc.frequency.exponentialRampToValueAtTime(frequency * 1.5, now + .42);
  filter.type = 'lowpass'; filter.frequency.value = 2600;
  gain.gain.setValueAtTime(.0001, now); gain.gain.exponentialRampToValueAtTime(.055, now + .035);
  gain.gain.exponentialRampToValueAtTime(.0001, now + .72);
  osc.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
  osc.start(now); osc.stop(now + .75);
}
function startIntroEmbers(canvas, durationMs) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return () => {};
  let width = 0, height = 0, raf = 0, running = true;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const particles = Array.from({ length: 48 }, (_, i) => ({
    x: Math.random(), y: Math.random(), size: .7 + Math.random() * 2.1,
    speed: .12 + Math.random() * .42, drift: (Math.random() - .5) * .16,
    phase: Math.random() * Math.PI * 2, life: Math.random()
  }));
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = rect.width; height = rect.height;
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize(); window.addEventListener('resize', resize, { passive: true });
  const draw = (time) => {
    if (!running) return;
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      p.y -= p.speed * .0025;
      p.x += p.drift * .001 + Math.sin(time * .0007 + p.phase) * .00025;
      if (p.y < -.04) { p.y = 1.04; p.x = Math.random(); }
      if (p.x < -.03) p.x = 1.03; if (p.x > 1.03) p.x = -.03;
      const alpha = .25 + (Math.sin(time * .003 + p.phase) + 1) * .25;
      ctx.beginPath(); ctx.fillStyle = `rgba(255,${135 + Math.floor(p.life * 85)},${55 + Math.floor(p.life * 55)},${alpha})`;
      ctx.shadowBlur = 10; ctx.shadowColor = '#ff9a43';
      ctx.arc(p.x * width, p.y * height, p.size, 0, Math.PI * 2); ctx.fill();
    }
    raf = requestAnimationFrame(draw);
  };
  raf = requestAnimationFrame(draw);
  return () => { running = false; cancelAnimationFrame(raf); window.removeEventListener('resize', resize); ctx.clearRect(0,0,width,height); };
}
function playOpeningCutscene(onComplete) {
  const panel = $('#intro-cutscene');
  if (!panel || introPlaying) return;
  introPlaying = true;
  panel.hidden = false;
  panel.classList.remove('is-ending', 'beat-0', 'beat-1', 'beat-2', 'beat-3');
  const line = $('#intro-line'), subline = $('#intro-subline'), fill = $('#intro-progress-fill');
  const canvas = $('#intro-embers');
  const duration = 16000;
  const scenes = [
    { at: 0, title: 'Beyond the last familiar road…', copy: 'A quiet world waits beneath an ancient light.', scene: 0, chime: 520 },
    { at: 3500, title: 'Five paths. One living region.', copy: 'From Emberfield, through the whispers of Astra…', scene: 1, chime: 660 },
    { at: 10800, title: 'Every shadow has a story.', copy: 'A spark named Fizzit. A quick little thief called Nipkit.', scene: 2, chime: 780 },
    { at: 13700, title: 'Your story starts now.', copy: 'Find your partner. Explore Astra. Bring the light home.', scene: 3, chime: 990 }
  ];
  let finished = false, currentScene = -1, raf = 0;
  const startedAt = performance.now();
  const stopParticles = startIntroEmbers(canvas, duration);
  const applyScene = (scene, index) => {
    currentScene = index;
    panel.dataset.scene = String(scene.scene);
    line.textContent = scene.title; subline.textContent = scene.copy;
    line.animate([{opacity:0,transform:'translateY(16px) scale(.97)',filter:'blur(7px)'},{opacity:1,transform:'translateY(0) scale(1)',filter:'blur(0)'}],{duration:800,easing:'cubic-bezier(.2,.75,.2,1)'});
    subline.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:950,delay:100,fill:'both'});
    introChime(scene.chime);
  };
  const finish = () => {
    if (finished) return;
    finished = true; cancelAnimationFrame(raf); stopParticles();
    panel.classList.add('is-ending');
    window.setTimeout(() => {
      panel.hidden = true; panel.classList.remove('is-ending');
      delete panel.dataset.scene; introPlaying = false;
      onComplete?.();
    }, 700);
  };
  const frame = (now) => {
    if (finished) return;
    const elapsed = now - startedAt;
    let index = 0;
    for (let i = scenes.length - 1; i >= 0; i--) { if (elapsed >= scenes[i].at) { index = i; break; } }
    if (index !== currentScene) applyScene(scenes[index], index);
    if (fill) fill.style.width = Math.min(100, elapsed / duration * 100) + '%';
    if (elapsed >= duration) { finish(); return; }
    raf = requestAnimationFrame(frame);
  };
  $('#intro-skip').onclick = finish;
  raf = requestAnimationFrame(frame);
}
document.addEventListener('pointerdown', unlockIntroAudio, { once: true, passive: true });
document.addEventListener('keydown', unlockIntroAudio, { once: true });
$('#singleplayer-button').addEventListener('click', startGame);
$('#multiplayer-button').addEventListener('click', () => { $('#online-modal').hidden = false; });
$('#map-button').addEventListener('click', () => setMapOpen(true));
$('#map-close').addEventListener('click', () => setMapOpen(false));
$('#world-map').addEventListener('click', (event) => { if (event.target === $('#world-map')) setMapOpen(false); });
$('#guide-button').addEventListener('click', () => setGuideOpen(true));
$('#guide-close').addEventListener('click', () => setGuideOpen(false));
$('#guide-modal').addEventListener('click', (event) => { if (event.target === $('#guide-modal')) setGuideOpen(false); });
$('#guide-viewer-close').addEventListener('click', () => { $('#guide-viewer').hidden = true; });
$('#guide-viewer').addEventListener('click', (event) => { if (event.target === $('#guide-viewer')) $('#guide-viewer').hidden = true; });
$('#party-button').addEventListener('click', () => setPartyOpen(true));
$('#party-close').addEventListener('click', () => setPartyOpen(false));
$('#party-modal').addEventListener('click', (event) => { if (event.target === $('#party-modal')) setPartyOpen(false); });
$('#medal-button').addEventListener('click', () => setMedalBoxOpen(true));
$('#medal-close').addEventListener('click', () => setMedalBoxOpen(false));
$('#medal-modal').addEventListener('click', (event) => { if (event.target === $('#medal-modal')) setMedalBoxOpen(false); });
$('#online-button').addEventListener('click', () => { $('#online-modal').hidden = false; });
$('#online-close').addEventListener('click', () => { $('#online-modal').hidden = true; });
$('#host-room').addEventListener('click', () => connectOnline('host'));
$('#join-room').addEventListener('click', () => {
  const code = $('#room-code-input').value.trim().toUpperCase();
  if (code.length !== 6) return setOnlineStatus('Enter the six-character room code from your friend.');
  connectOnline('join', code);
});
$('#room-code-input').addEventListener('input', event => { event.target.value = event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); });
$('#leave-room').addEventListener('click', leaveOnlineRoom);
$('#copy-room').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(onlineSession.roomCode); setOnlineStatus('Room code copied. Send it to your friend.'); }
  catch { setOnlineStatus(`Share this room code: ${onlineSession.roomCode}`); }
});
$('#sound-toggle').addEventListener('click', () => {
  soundEnabled = !soundEnabled; $('#sound-toggle').textContent = soundEnabled ? '♫' : '♪';
  if (soundEnabled) chirp(780, 0.1); showToast(soundEnabled ? 'SOUND ON' : 'SOUND OFF');
});
$('#help-button').addEventListener('click', () => { $('#help-popover').hidden = !$('#help-popover').hidden; });
$('#close-help').addEventListener('click', () => { $('#help-popover').hidden = true; });
for (const id of ['skin-choice','hair-choice','gear-choice','fabric-choice']) $('#'+id)?.addEventListener('change', refreshTrainerPreview);
document.querySelectorAll('.outfit-swatch').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.outfit-swatch').forEach(swatch => swatch.classList.toggle('selected', swatch === button));
  refreshTrainerPreview();
}));
document.querySelectorAll('[data-action]').forEach((button) => button.addEventListener('click', () => doBattleAction(button.dataset.action, Number(button.dataset.move || 0))));
document.querySelector('[data-mobile="interact"]').addEventListener('pointerdown', (event) => { event.preventDefault(); interact(); });
document.querySelector('[data-mobile="berry"]').addEventListener('pointerdown', (event) => { event.preventDefault(); if (state.interior === 1) buy('berry'); else if (state.interior === 2) restAtHome(); else useBerry(); });
document.querySelector('[data-mobile="tonic"]').addEventListener('pointerdown', (event) => { event.preventDefault(); if (state.interior === 1) buy('tonic'); else useTonic(); });
document.querySelector('[data-mobile="jump"]').addEventListener('pointerdown', (event) => { event.preventDefault(); if (!state.battle && state.jumpY[0] === 0) state.jumpV[0] = 6.4; });
const crouchButton = document.querySelector('[data-mobile="crouch"]');
crouchButton.addEventListener('pointerdown', (event) => { event.preventDefault(); touchState.crouch = true; crouchButton.setPointerCapture(event.pointerId); });
for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) crouchButton.addEventListener(eventName, () => { touchState.crouch = false; });
const sprintButton = document.querySelector('[data-mobile="sprint"]');
if(sprintButton){
  const stopSprint=()=>{touchState.sprint=false;sprintButton.classList.remove('pressed');};
  sprintButton.addEventListener('pointerdown',event=>{event.preventDefault();event.stopPropagation();touchState.sprint=true;sprintButton.classList.add('pressed');try{sprintButton.setPointerCapture(event.pointerId);}catch{}});
  for(const eventName of ['pointerup','pointercancel','lostpointercapture'])sprintButton.addEventListener(eventName,stopSprint);
  window.addEventListener('blur',stopSprint);
}

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const code = event.code.toLowerCase();
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'f5', 'f6', 'escape', 'tab'].includes(key)) event.preventDefault();
  if (key === 'escape' && document.pointerLockElement) document.exitPointerLock();
  if (!keyDown.has(key)) pressed.add(key);
  keyDown.add(key);
  // Use physical key codes as a fallback for browsers/layouts that report unusual key values.
  if (['keyw', 'keya', 'keys', 'keyd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(code)) keyDown.add(code);
});
// Guard browser-level keyboard shortcuts while the game is active. Leave text fields and editor inputs alone.
window.addEventListener('keydown', event => {
  if (!state.started || playerEditorActive) return;
  if (['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName) || document.activeElement?.isContentEditable) return;
  const browserShortcut = event.ctrlKey || event.metaKey ||
    (event.altKey && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) ||
    ['F5','F6'].includes(event.key);
  if (browserShortcut && event.cancelable) event.preventDefault();
}, true);
// Capture movement keys before UI elements or embedded controls can consume them.
const movementCodes = new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
window.addEventListener('keydown', event => {
  if (!movementCodes.has(event.code)) return;
  if (['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)) return;
  event.preventDefault();
  keyDown.add(event.key.toLowerCase());
  keyDown.add(event.code.toLowerCase());
}, true);
window.addEventListener('keyup', event => {
  if (!movementCodes.has(event.code)) return;
  keyDown.delete(event.key.toLowerCase());
  keyDown.delete(event.code.toLowerCase());
}, true);

window.addEventListener('keyup', (event) => {
  keyDown.delete(event.key.toLowerCase());
  keyDown.delete(event.code.toLowerCase());
});
window.addEventListener('blur', () => keyDown.clear());

renderer?.domElement.addEventListener('contextmenu', (event) => event.preventDefault());
renderer?.domElement.addEventListener('pointerdown', (event) => {
  // The player studio uses free mouse movement; never start game pointer-lock controls inside it.
  if (playerEditorActive) { event.preventDefault(); return; }
  if (event.button === 2) {
    event.preventDefault();
    if (document.pointerLockElement === renderer.domElement) return;
    const beginDragFallback = () => {
      pointerLook = { id: event.pointerId, x: event.clientX, y: event.clientY };
      renderer.domElement.setPointerCapture(event.pointerId);
    };
    try {
      const request = renderer.domElement.requestPointerLock?.();
      if (!request) beginDragFallback();
      else request.catch?.(beginDragFallback);
    } catch { beginDragFallback(); }
  }
});
// Mouse: click to hide and lock the cursor. Touch: drag to look around.
if (renderer) renderer.domElement.style.touchAction = 'none';
renderer?.domElement.addEventListener('pointerdown', (event) => {
  if (playerEditorActive) { event.preventDefault(); return; }
  if (event.button !== 0 || pointerLook || document.pointerLockElement === renderer.domElement) return;
  const beginDrag = () => {
    pointerLook = { id: event.pointerId, x: event.clientX, y: event.clientY };
    try { renderer.domElement.setPointerCapture(event.pointerId); } catch {}
  };
  if (event.pointerType !== 'mouse') return beginDrag();
  try {
    const request = renderer.domElement.requestPointerLock?.();
    if (!request) beginDrag();
    else request.catch?.(beginDrag);
  } catch { beginDrag(); }
});
renderer?.domElement.addEventListener('pointermove', (event) => {
  if (document.pointerLockElement === renderer.domElement) {
    state.yaw = Math.atan2(Math.sin(state.yaw - event.movementX * 0.006), Math.cos(state.yaw - event.movementX * 0.006));
    state.pitch = THREE.MathUtils.clamp(state.pitch - event.movementY * 0.004, 0.06, 1.12);
    return;
  }
  if (!pointerLook || event.pointerId !== pointerLook.id) return;
  state.yaw = Math.atan2(Math.sin(state.yaw - (event.clientX - pointerLook.x) * 0.006), Math.cos(state.yaw - (event.clientX - pointerLook.x) * 0.006));
  state.pitch = THREE.MathUtils.clamp(state.pitch - (event.clientY - pointerLook.y) * 0.004, 0.06, 1.12);
  pointerLook = { id: event.pointerId, x: event.clientX, y: event.clientY };
});
document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === renderer?.domElement;
  gameEl.classList.toggle('pointer-locked', locked);
  pointerLook = null;
  if (locked) showToast('MOUSE LOCKED · ESC TO RELEASE');
});
renderer?.domElement.addEventListener('pointerup', (event) => { if (pointerLook?.id === event.pointerId) pointerLook = null; });
renderer?.domElement.addEventListener('pointercancel', () => { pointerLook = null; });
renderer?.domElement.addEventListener('lostpointercapture', () => { pointerLook = null; });
renderer?.domElement.addEventListener('wheel', (event) => { if (!state.firstPerson) state.distance = THREE.MathUtils.clamp(state.distance + event.deltaY * 0.012, 7, 34); }, { passive: true });

const stick = $('#virtual-stick');
const knob = $('#stick-knob');

// Enable the on-screen controls on touch-first devices. The stylesheet
// intentionally scopes the joystick to this class, so it must be applied.
function updateTouchMode() {
  const touchMode = (navigator.maxTouchPoints || 0) > 0 ||
    window.matchMedia('(pointer: coarse)').matches ||
    window.matchMedia('(max-width: 760px)').matches;
  gameEl.classList.toggle('touch-device', touchMode);
}
updateTouchMode();
window.addEventListener('resize', updateTouchMode);
window.addEventListener('orientationchange', updateTouchMode);
let activeStickPointer = null;

stick.style.touchAction = 'none';
stick.style.userSelect = 'none';
stick.style.webkitUserSelect = 'none';

function setStickFromPoint(clientX, clientY) {
  const rect = stick.getBoundingClientRect();
  if (rect.width < 1 || rect.height < 1) return;
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const radius = Math.max(1, Math.min(rect.width, rect.height) * 0.36);
  let dx = clientX - centerX;
  let dy = clientY - centerY;
  const distance = Math.hypot(dx, dy);
  if (distance > radius) {
    const ratio = radius / distance;
    dx *= ratio;
    dy *= ratio;
  }
  touchState.stick.set(dx / radius, dy / radius);
  knob.style.transform = `translate(${dx}px, ${dy}px)`;
}

function releaseStick() {
  activeStickPointer = null;
  touchState.stick.set(0, 0);
  knob.style.transform = 'translate(0, 0)';
}

// Capture the joystick gesture on the joystick itself. Pointer capture keeps
// movement events flowing even when the finger leaves the circular pad.
function beginStick(event) {
  if (activeStickPointer !== null || state.battle || !state.started) return;
  event.preventDefault();
  event.stopPropagation();
  activeStickPointer = event.pointerId;
  try { stick.setPointerCapture(event.pointerId); } catch {}
  setStickFromPoint(event.clientX, event.clientY);
}
function moveStick(event) {
  if (event.pointerId !== activeStickPointer) return;
  event.preventDefault();
  setStickFromPoint(event.clientX, event.clientY);
}
function endStick(event) {
  if (event.pointerId !== activeStickPointer) return;
  releaseStick();
}
stick.addEventListener('pointerdown', beginStick, { passive: false });
stick.addEventListener('pointermove', moveStick, { passive: false });
stick.addEventListener('pointerup', endStick);
stick.addEventListener('pointercancel', endStick);
stick.addEventListener('lostpointercapture', endStick);

// Fallback for older Android WebViews that do not dispatch Pointer Events.
let activeTouchId = null;
stick.addEventListener('touchstart', event => {
  if (activeTouchId !== null || activeStickPointer !== null || state.battle || !state.started) return;
  const touch = event.changedTouches[0];
  if (!touch) return;
  event.preventDefault();
  activeTouchId = touch.identifier;
  activeStickPointer = -touch.identifier - 1;
  setStickFromPoint(touch.clientX, touch.clientY);
}, { passive: false });
stick.addEventListener('touchmove', event => {
  if (activeTouchId === null) return;
  const touch = [...event.changedTouches].find(t => t.identifier === activeTouchId);
  if (!touch) return;
  event.preventDefault();
  setStickFromPoint(touch.clientX, touch.clientY);
}, { passive: false });
function endStickTouch(event) {
  if (activeTouchId === null) return;
  if ([...event.changedTouches].some(t => t.identifier === activeTouchId)) {
    activeTouchId = null;
    releaseStick();
  }
}
stick.addEventListener('touchend', endStickTouch);
stick.addEventListener('touchcancel', endStickTouch);
window.addEventListener('blur', releaseStick);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    keyDown.clear();
    releaseStick();
  }
});
window.addEventListener('resize', () => {
  if (!renderer) return;
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.2)); renderer.setSize(innerWidth, innerHeight);
});

// ===== Unity-style Emberbound scene editor =====
function initEditor() {
  const KEY='emberbound-editor-scene-v1', root=new THREE.Group(); root.name='Editor Objects'; scene.add(root);
  let objects=[],selected=null,asset='Tree',tool='select',editing=false,drag=null,nextId=1,history=[];
  const ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),point=new THREE.Vector3();
  const grid=new THREE.GridHelper(76,76,0xb5d2c5,0x67847a);grid.position.y=.015;grid.material.transparent=true;grid.material.opacity=.3;grid.visible=false;scene.add(grid);
  const boxHelper=new THREE.BoxHelper(new THREE.Object3D(),0xffc66d);boxHelper.visible=false;scene.add(boxHelper);
  const mat=(c,r)=>new THREE.MeshStandardMaterial({color:c,roughness:r??.8,metalness:.04});
  function piece(g,geo,color,pos,rough){const m=new THREE.Mesh(geo,mat(color,rough));m.position.set(pos[0],pos[1],pos[2]);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
  const build={
    Tree:g=>{piece(g,new THREE.CylinderGeometry(.18,.3,1.5,9),0x725039,[0,.75,0]);piece(g,new THREE.IcosahedronGeometry(.95,2),0x39764a,[0,1.9,0]);piece(g,new THREE.IcosahedronGeometry(.7,1),0x548c50,[.48,2.25,.12]);piece(g,new THREE.IcosahedronGeometry(.58,1),0x6a9b58,[-.42,2.35,-.08]);},
    Bush:g=>{for(let i=0;i<5;i++){const a=i*Math.PI*2/5;piece(g,new THREE.IcosahedronGeometry(.48,1),i%2?0x477c49:0x659452,[Math.cos(a)*.34,.45,Math.sin(a)*.34]);}},
    Flower:g=>{piece(g,new THREE.CylinderGeometry(.035,.045,.65,7),0x477d45,[0,.32,0]);for(let i=0;i<6;i++){const a=i*Math.PI/3;piece(g,new THREE.SphereGeometry(.15,12,9),0xe7a6b4,[Math.cos(a)*.19,.67,Math.sin(a)*.19]);}piece(g,new THREE.SphereGeometry(.1,12,9),0xffd66e,[0,.69,0]);},
    House:g=>{piece(g,new THREE.BoxGeometry(2.6,1.8,2.2),0xd9c49d,[0,.9,0]);const roof=new THREE.ConeGeometry(1.95,1.15,4);roof.rotateY(Math.PI/4);piece(g,roof,0x9f5140,[0,2.28,0]);piece(g,new THREE.BoxGeometry(.48,.9,.08),0x654633,[0,.48,-1.15]);},
    Fence:g=>{for(const x of [-.7,0,.7])piece(g,new THREE.BoxGeometry(.13,.9,.13),0x896343,[x,.45,0]);piece(g,new THREE.BoxGeometry(1.65,.14,.14),0xb18456,[0,.68,0]);piece(g,new THREE.BoxGeometry(1.65,.14,.14),0xb18456,[0,.34,0]);},
    Lamp:g=>{piece(g,new THREE.CylinderGeometry(.07,.12,1.8,9),0x38444a,[0,.9,0]);piece(g,new THREE.BoxGeometry(.42,.08,.42),0x38444a,[0,1.85,0]);piece(g,new THREE.SphereGeometry(.2,16,12),0xffd36b,[0,2.1,0],.3);},
    Rock:g=>{const m=piece(g,new THREE.IcosahedronGeometry(.62,2),0x89939a,[0,.42,0]);m.scale.set(1.2,.78,.95);},
    Crystal:g=>{const m=piece(g,new THREE.OctahedronGeometry(.68,1),0x65c8d1,[0,.72,0],.28);m.material.metalness=.2;},
    Ruin:g=>{piece(g,new THREE.BoxGeometry(.35,2.6,.38),0x827b70,[-.7,1.3,0]);piece(g,new THREE.BoxGeometry(.35,2.2,.38),0x9a8f7d,[.7,1.1,0]);piece(g,new THREE.BoxGeometry(1.9,.35,.5),0xb0a18b,[0,2.45,0]);}
  };
  const panel=document.createElement('section');panel.id='ember-editor';panel.className='ember-editor';panel.hidden=true;
  panel.innerHTML=[
    '<header class="ee-top"><div class="ee-brand"><span class="ee-mark">◆</span><div><b>EMBERBOUND EDITOR</b><small>ASTRA SCENE WORKSPACE</small></div></div><div class="ee-top-actions"><span class="ee-status" id="ee-status">LOCAL SCENE</span><button data-cmd="save">SAVE</button><button data-cmd="export">EXPORT</button><button data-cmd="close" class="ee-close">EXIT EDITOR ×</button></div></header>',
    '<div class="ee-toolbar"><div class="ee-tool-group"><button data-tool="select" class="active">↖ SELECT</button><button data-tool="move">✥ MOVE</button><button data-tool="rotate">⟳ ROTATE</button><button data-tool="scale">⤢ SCALE</button></div><span class="ee-toolbar-hint">Select an object · Click the scene to place assets · Drag to transform</span><button data-cmd="undo">↶ UNDO</button></div>',
    '<div class="ee-workspace"><aside class="ee-panel ee-assets"><div class="ee-panel-head">PROJECT <small>ASSETS</small></div><div class="ee-asset-group"><b>NATURE</b><div class="ee-asset-grid" id="ee-nature"></div></div><div class="ee-asset-group"><b>BUILDINGS</b><div class="ee-asset-grid" id="ee-buildings"></div></div><div class="ee-asset-group"><b>TERRAIN & PROPS</b><div class="ee-asset-grid" id="ee-props"></div></div><p class="ee-note">Choose an asset, then click the scene to place it.</p></aside>',
    '<main class="ee-viewport"><div class="ee-viewport-label"><span>SCENE</span><b id="ee-area">EMBERFIELD</b><span class="ee-live">● LIVE WORLD</span></div><div class="ee-crosshair">+</div><div class="ee-scene-overlay">FULL 3D SCENE · EDITING LIVE WORLD</div><div class="ee-viewport-help">Scene changes appear in your game world</div></main>',
    '<aside class="ee-panel ee-right"><section class="ee-hierarchy"><div class="ee-panel-head">HIERARCHY <button data-cmd="new">＋</button></div><div id="ee-hierarchy-list" class="ee-hierarchy-list"></div></section><section class="ee-inspector"><div class="ee-panel-head">INSPECTOR</div><div id="ee-inspector-content" class="ee-inspector-content"><div class="ee-empty">Select an object to inspect its components and transform.</div></div></section></aside></div>',
    '<input type="file" id="ee-import-file" accept="application/json,.json" hidden><footer class="ee-footer"><span>EMBERBOUND · WORLD BUILDER</span><span>Autosaves locally on this device</span><button data-cmd="import">IMPORT</button><button data-cmd="clear">CLEAR CUSTOM OBJECTS</button></footer>'
  ].join('');
  document.body.append(panel);
  const top=document.querySelector('.top-actions'),open=document.createElement('button');open.id='editor-button';open.className='online-button';open.textContent='EDITOR';open.title='Open Emberbound world editor';if(top)top.insertBefore(open,document.querySelector('#sound-toggle'));
  const $=s=>panel.querySelector(s),status=t=>$('#ee-status').textContent=t;
  const viewport=$('.ee-viewport');
  const sceneResize=new ResizeObserver(()=>{
    if(!editing)return;
    const r=viewport.getBoundingClientRect();
    renderer.setSize(Math.max(1,r.width),Math.max(1,r.height),false);
    camera.aspect=Math.max(1,r.width)/Math.max(1,r.height);
    camera.updateProjectionMatrix();
  });
  sceneResize.observe(viewport);
  function resizeGameScene(){
    const host=renderer.domElement.parentElement===viewport?viewport:sceneHost;
    const r=host.getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(1,r.height);
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  function syncAreaObjects(){objects.forEach(o=>{o.group.visible=o.area===state.area;});}

  function snapshot(){return JSON.stringify(objects.map(o=>({id:o.id,name:o.name,kind:o.kind,area:o.area,x:o.group.position.x,y:o.group.position.y,z:o.group.position.z,rx:o.group.rotation.x,ry:o.group.rotation.y,rz:o.group.rotation.z,sx:o.group.scale.x,sy:o.group.scale.y,sz:o.group.scale.z})));}
  function save(){try{localStorage.setItem(KEY,snapshot());status('SAVED · LOCAL');}catch{status('SAVE FAILED');}}
  function remember(){history.push(snapshot());if(history.length>40)history.shift();}
  function dispose(o){root.remove(o.group);o.group.traverse(c=>{c.geometry?.dispose();if(c.material){if(Array.isArray(c.material))c.material.forEach(m=>m.dispose());else c.material.dispose();}});}
  function make(d){const g=new THREE.Group();g.name=d.name;g.position.set(d.x,d.y,d.z);g.rotation.set(d.rx||0,d.ry||0,d.rz||0);g.scale.set(d.sx||1,d.sy||1,d.sz||1);build[d.kind](g);g.traverse(c=>{if(c.isMesh){c.castShadow=true;c.receiveShadow=true;}});root.add(g);return{id:d.id,name:d.name,kind:d.kind,area:d.area,group:g};}
  function select(o){selected=o;hierarchy();inspector();if(o){boxHelper.setFromObject(o.group);boxHelper.visible=true;}else boxHelper.visible=false;}
  function hierarchy(){const host=$('#ee-hierarchy-list');host.innerHTML='<div class="ee-scene-root">▾  '+(AREAS[state.area]||'ASTRA')+'</div>';const current=objects.filter(o=>o.area===state.area);if(!current.length){host.innerHTML+='<p class="ee-hierarchy-empty">No custom objects here yet.</p>';return;}current.forEach(o=>{const b=document.createElement('button');b.className='ee-object-row'+(o===selected?' selected':'');b.innerHTML='<span>◇</span><span></span><small>●</small>';b.children[1].textContent=o.name;b.onclick=()=>select(o);host.append(b);});}
  function field(host,label,get,set,step){const wrap=document.createElement('label');wrap.className='ee-field';const cap=document.createElement('span');cap.textContent=label;const input=document.createElement('input');input.type='number';input.step=step||'.1';input.value=Number(get()).toFixed(2);input.onchange=()=>{if(!selected)return;remember();set(Number(input.value));boxHelper.setFromObject(selected.group);save();};wrap.append(cap,input);host.append(wrap);}
  function inspector(){const host=$('#ee-inspector-content');host.innerHTML='';if(!selected){host.innerHTML='<div class="ee-empty">Select an object to inspect its components and transform.</div>';return;}const name=document.createElement('input');name.className='ee-object-name';name.value=selected.name;name.onchange=()=>{selected.name=name.value.trim()||selected.kind;selected.group.name=selected.name;hierarchy();save();};const type=document.createElement('div');type.className='ee-component-title';type.textContent='◇  '+selected.kind.toUpperCase()+' COMPONENT';const comp=document.createElement('div');comp.className='ee-component';comp.innerHTML='<b>TRANSFORM</b>';const grid=document.createElement('div');grid.className='ee-transform-grid';[['X',()=>selected.group.position.x,v=>selected.group.position.x=v],['Y',()=>selected.group.position.y,v=>selected.group.position.y=v],['Z',()=>selected.group.position.z,v=>selected.group.position.z=v],['RX',()=>THREE.MathUtils.radToDeg(selected.group.rotation.x),v=>selected.group.rotation.x=THREE.MathUtils.degToRad(v)],['RY',()=>THREE.MathUtils.radToDeg(selected.group.rotation.y),v=>selected.group.rotation.y=THREE.MathUtils.degToRad(v)],['RZ',()=>THREE.MathUtils.radToDeg(selected.group.rotation.z),v=>selected.group.rotation.z=THREE.MathUtils.degToRad(v)],['SX',()=>selected.group.scale.x,v=>selected.group.scale.x=v],['SY',()=>selected.group.scale.y,v=>selected.group.scale.y=v],['SZ',()=>selected.group.scale.z,v=>selected.group.scale.z=v]].forEach(a=>field(grid,a[0],a[1],a[2],a[0][0]==='R'?'1':'.1'));comp.append(grid);const actions=document.createElement('div');actions.className='ee-object-actions';const duplicate=document.createElement('button');duplicate.textContent='DUPLICATE';duplicate.onclick=()=>{remember();const d={id:String(nextId++),name:selected.name+' Copy',kind:selected.kind,area:selected.area,x:selected.group.position.x+1,y:selected.group.position.y,z:selected.group.position.z+1,ry:selected.group.rotation.y,sx:selected.group.scale.x,sy:selected.group.scale.y,sz:selected.group.scale.z};const o=make(d);objects.push(o);select(o);save();};const del=document.createElement('button');del.textContent='DELETE';del.onclick=()=>{remember();const old=selected;objects=objects.filter(o=>o!==old);dispose(old);select(null);save();};actions.append(duplicate,del);host.append(name,type,comp,actions);}
  function load(raw){let data;try{data=JSON.parse(raw);}catch{return false;}if(!Array.isArray(data))return false;objects.forEach(dispose);objects=[];selected=null;for(const d of data){if(!d||!build[d.kind]||![d.x,d.y,d.z].every(Number.isFinite))continue;objects.push(make({id:String(d.id||nextId++),name:String(d.name||d.kind),kind:d.kind,area:Number.isInteger(d.area)?d.area:state.area,x:d.x,y:d.y,z:d.z,rx:d.rx||0,ry:d.ry||0,rz:d.rz||0,sx:d.sx||1,sy:d.sy||1,sz:d.sz||1}));}hierarchy();inspector();boxHelper.visible=false;save();return true;}
  function setTool(t){tool=t;panel.querySelectorAll('[data-tool]').forEach(b=>b.classList.toggle('active',b.dataset.tool===t));}
  function setEditing(v){
    editing=v;panel.hidden=!v;grid.visible=v&&!state.interior;
    open.classList.toggle('editor-active',v);
    if(v&&document.pointerLockElement)document.exitPointerLock();
    if(v){viewport.appendChild(renderer.domElement);$('#ee-area').textContent=AREAS[state.area]||'ASTRA';hierarchy();inspector();syncAreaObjects();resizeGameScene();}
    else{drag=null;boxHelper.visible=false;sceneHost.appendChild(renderer.domElement);resizeGameScene();}
  }
  function worldPoint(x,y){const r=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2),camera);return ray.ray.intersectPlane(plane,point)?point.clone():null;}
  function add(kind,p){if(objects.length>500)return;remember();const d={id:String(nextId++),name:kind+' '+nextId,kind,area:state.area,x:Math.round(p.x*2)/2,y:0,z:Math.round(p.z*2)/2};const o=make(d);objects.push(o);select(o);save();}
  function exportScene(){save();const url=URL.createObjectURL(new Blob([snapshot()],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='emberbound-astra-scene.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  function undo(){if(!history.length)return;load(history.pop());status('UNDO COMPLETE');}
  function removeSelected(){if(!selected)return;remember();const old=selected;objects=objects.filter(o=>o!==old);dispose(old);select(null);save();}
  const groups={ 'ee-nature':['Tree','Bush','Flower'],'ee-buildings':['House','Fence','Lamp'],'ee-props':['Rock','Crystal','Ruin']};
  Object.entries(groups).forEach(([id,names])=>names.forEach(n=>{const b=document.createElement('button');b.type='button';b.dataset.asset=n;b.innerHTML='<i>◇</i>'+n;b.onclick=()=>{asset=n;panel.querySelectorAll('[data-asset]').forEach(x=>x.classList.toggle('active',x===b));setTool('place');};panel.querySelector('#'+id).append(b);}));
  panel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tool){setTool(b.dataset.tool);return;}switch(b.dataset.cmd){case'close':setEditing(false);break;case'save':save();showToast('SCENE SAVED ON THIS DEVICE');break;case'export':exportScene();break;case'undo':undo();break;case'new':setTool('place');break;case'import':$('#ee-import-file').click();break;case'clear':if(confirm('Delete all custom objects in every Astra area?')){remember();objects.forEach(dispose);objects=[];select(null);save();}break;}});
  $('#ee-import-file').onchange=async e=>{const f=e.target.files?.[0];if(f){if(!load(await f.text()))alert('Invalid Emberbound scene file.');e.target.value='';}};
  open.onclick=()=>setEditing(true);
  const saved=(()=>{try{return localStorage.getItem(KEY);}catch{return null;}})();if(saved)load(saved);
  else{try{const legacy=JSON.parse(localStorage.getItem('emberbound-map')||'null');if(Array.isArray(legacy))load(JSON.stringify(legacy.map((o,i)=>({id:String(i+1),name:o.k,kind:o.k,area:o.a,x:o.x,y:0,z:o.z,ry:o.r||0}))));}catch{}}
  function down(e){if(!editing||e.target!==renderer.domElement)return;e.preventDefault();e.stopImmediatePropagation();const p=worldPoint(e.clientX,e.clientY);if(!p)return;if(tool==='place'){add(asset,p);return;}if(tool==='select'){ray.setFromCamera(new THREE.Vector2((e.clientX-renderer.domElement.getBoundingClientRect().left)/renderer.domElement.clientWidth*2-1,1-(e.clientY-renderer.domElement.getBoundingClientRect().top)/renderer.domElement.clientHeight*2),camera);const meshes=[];objects.filter(o=>o.area===state.area).forEach(o=>o.group.traverse(c=>{if(c.isMesh)meshes.push(c);}));const hit=ray.intersectObjects(meshes,false)[0];let found=null;if(hit){for(let n=hit.object;n;n=n.parent){found=objects.find(o=>o.group===n);if(found)break;}}select(found);return;}if(selected&&selected.area===state.area){remember();drag={id:e.pointerId,x:e.clientX,origin:p,px:selected.group.position.x,pz:selected.group.position.z};}}
  function move(e){if(!editing||!drag||drag.id!==e.pointerId)return;const p=worldPoint(e.clientX,e.clientY);if(!p)return;if(tool==='move'){selected.group.position.x=drag.px+p.x-drag.origin.x;selected.group.position.z=drag.pz+p.z-drag.origin.z;}else if(tool==='rotate'){selected.group.rotation.y+=(e.clientX-drag.x)*.012;drag.x=e.clientX;}else if(tool==='scale'){const s=THREE.MathUtils.clamp(selected.group.scale.x+(e.clientX-drag.x)*.01,.2,6);selected.group.scale.setScalar(s);drag.x=e.clientX;}boxHelper.setFromObject(selected.group);inspector();}
  function up(e){if(drag&&drag.id===e.pointerId){drag=null;save();}}
  window.addEventListener('pointerdown',down,true);window.addEventListener('pointermove',move,true);window.addEventListener('pointerup',up,true);window.addEventListener('pointercancel',up,true);
  window.addEventListener('keydown',e=>{if(!editing)return;if(e.key==='Escape')setEditing(false);if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();save();}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo();}if(e.key==='Delete')removeSelected();});
  setInterval(()=>{syncAreaObjects();root.visible=!state.interior;if(!editing)return;grid.visible=!state.interior;boxHelper.visible=Boolean(selected&&!state.interior);$('#ee-area').textContent=AREAS[state.area]||'ASTRA';},40);
}
if(renderer)initEditor();
