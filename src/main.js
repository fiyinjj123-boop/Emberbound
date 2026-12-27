import * as THREE from 'three';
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
  renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'low-power' });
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
let trainerProfile = { name: 'WAYFARER', outfit: '#e26c45', skin: '#f1c49a', hair: 'swept', gear: 'scarf',  };
const onlineSession = { channel: null, connected: false, roomCode: '', playerId: '', peerPresent: false, lastSent: 0, peerTarget: null, peerYaw: 0, joinTimeout: null };
const vectorForward = new THREE.Vector3();
const vectorRight = new THREE.Vector3();
const desiredCamera = new THREE.Vector3();
const lookTarget = new THREE.Vector3();

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = false;
  renderer.shadowMap.autoUpdate = false;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  sceneHost.appendChild(renderer.domElement);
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
  scene.background = new THREE.Color(0x93c8dc);
  scene.fog = new THREE.Fog(0x93c8dc, 44, 112);
  camera.position.set(8, 8, 9);
  scene.add(new THREE.HemisphereLight(0xe4f7ff, 0x566748, 2.05));
  const sun = new THREE.DirectionalLight(0xffedcf, 3.0);
  sun.position.set(-8, 15, 8);
  sun.castShadow = false;
  sun.shadow.mapSize.set(256, 256);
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
    texture.anisotropy = Math.min(2, renderer.capabilities.getMaxAnisotropy());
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

function makeAdventurer(tunicColor, hatColor, customization = trainerProfile) {
  const root = new THREE.Group(), torso = new THREE.Group(); root.add(torso);
  const skin=new THREE.Color(customization.skin || '#f1c49a'), pants=0x344052;
  const material=(color,roughness=0.82)=>new THREE.MeshStandardMaterial({color,roughness});
  const ink=material(customization.hair === 'long' ? 0x342b3c : 0x202331), cloth=material(0xffffff), skinMat=material(skin), accent=material(hatColor);
  cloth.color.set(customization.outfit || tunicColor);
  function mesh(geometry, mat, parent, pos=[0,0,0]) { const o=new THREE.Mesh(geometry,mat);o.position.set(...pos);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o; }
  function stroke(parent, points, radius, mat) {
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    return mesh(new THREE.TubeGeometry(curve,Math.max(8,points.length*5),radius,8,false),mat,parent);
  }
  // Hand-shaped low-poly silhouette built from custom surface meshes and inked curves.
  const bodyVerts=[[-.3,.65,-.16],[.3,.65,-.16],[-.34,1.25,-.15],[.34,1.25,-.15],[-.24,.65,.15],[.24,.65,.15],[-.27,1.25,.15],[.27,1.25,.15],[0,1.56,-.1],[0,1.56,.1]];
  const bodyGeo=new ConvexGeometry(bodyVerts.map(v=>new THREE.Vector3(...v)));
  const body=mesh(bodyGeo,cloth,torso);body.position.y=0;
  const head=new THREE.Group();head.position.set(0,1.55,0);torso.add(head);
  const facePts=[[-.24,-.19,-.18],[.24,-.19,-.18],[.27,.12,-.13],[0,.31,-.1],[-.27,.12,-.13],[0,-.22,.11]];
  mesh(new ConvexGeometry(facePts.map(p=>new THREE.Vector3(...p))),skinMat,head);
  // Hair silhouette and swept fringe are custom curved strokes.
  const hairShapes = { swept:[[-.25,.16,-.11],[-.22,.33,-.08],[-.08,.39,-.04],[.06,.32,-.1],[.2,.37,-.03],[.27,.18,-.09]], spiky:[[-.25,.12,-.11],[-.27,.39,-.08],[-.1,.28,-.1],[-.04,.46,-.04],[.08,.29,-.1],[.22,.41,-.04],[.27,.13,-.09]], long:[[-.27,.22,-.08],[-.24,.38,-.04],[-.08,.4,-.04],[.12,.35,-.08],[.26,.22,-.06],[.28,-.16,.01]] };
  stroke(head,hairShapes[customization.hair] || hairShapes.swept,.075,ink);
  stroke(head,[[-.22,.19,-.16],[-.08,.12,-.2],[.04,.21,-.19],[.14,.12,-.18],[.24,.2,-.14]],.045,accent);
  const eyes=[];
  for(const side of [-1,1]){
    const eye=new THREE.Group();eye.position.set(side*.105,.015,-.19);head.add(eye);
    mesh(new THREE.SphereGeometry(.055,12,10),material(0xfff8e8),eye);
    mesh(new THREE.SphereGeometry(.027,10,8),material(0x252b3a),eye,[0,-.005,-.04]);
    mesh(new THREE.SphereGeometry(.012,8,6),material(0xffffff),eye,[-side*.008,.02,-.06]);eyes.push(eye);
    stroke(head,[[side*.06,.105,-.2],[side*.11,.125,-.195],[side*.16,.1,-.19]],.012,ink);
  }
  stroke(head,[[-.045,-.12,-.205],[0,-.135,-.22],[.045,-.12,-.205]],.012,material(0x914f52));
  // Fitted vest seams and belt make the clothes read as tailored, not stacked primitives.
  stroke(torso,[[-.28,1.2,-.16],[-.18,1.05,-.2],[0,.88,-.22],[.18,1.05,-.2],[.28,1.2,-.16]],.018,accent);
  if (customization.gear === 'cape') stroke(torso,[[-.24,1.3,.12],[-.28,1.0,.23],[-.2,.68,.19],[0,.62,.2],[.2,.68,.19],[.28,1.0,.23],[.24,1.3,.12]],.045,material(customization.outfit || tunicColor));
  if (customization.gear === 'pack') { const pack=mesh(new THREE.BoxGeometry(.32,.42,.18),material(0x684c37),torso,[0,1.02,.22]); pack.name='field-pack'; }
  stroke(torso,[[-.23,.75,-.19],[0,.72,-.22],[.23,.75,-.19]],.026,ink);
  const armLeft=new THREE.Group(),armRight=new THREE.Group();armLeft.position.set(-.3,1.2,0);armRight.position.set(.3,1.2,0);torso.add(armLeft,armRight);
  function sleeve(arm,side){stroke(arm,[[0,0,0],[side*.035,-.2,-.015],[side*.02,-.35,-.03]],.105,cloth);const elbow=new THREE.Group();elbow.position.set(side*.02,-.34,-.03);arm.add(elbow);stroke(elbow,[[0,0,0],[0,-.17,-.035],[0,-.31,-.06]],.067,skinMat);const hand=new THREE.Group();hand.position.set(0,-.31,-.06);elbow.add(hand);stroke(hand,[[0,0,0],[side*.01,-.07,-.015],[side*.025,-.11,-.01]],.05,skinMat);return elbow;}
  const elbowLeft=sleeve(armLeft,-1),elbowRight=sleeve(armRight,1);
  const legLeft=new THREE.Group(),legRight=new THREE.Group();legLeft.position.set(-.15,.68,0);legRight.position.set(.15,.68,0);root.add(legLeft,legRight);
  function trouser(leg,side){stroke(leg,[[0,0,0],[side*.015,-.2,0],[0,-.38,0]],.095,material(pants));const knee=new THREE.Group();knee.position.y=-.37;leg.add(knee);stroke(knee,[[0,0,0],[0,-.16,-.005],[0,-.29,-.02]],.067,material(pants));const foot=new THREE.Group();foot.position.set(0,-.29,-.035);knee.add(foot);stroke(foot,[[0,0,0],[0,-.04,-.09],[0,-.045,-.16]],.075,material(0x302b32));return{knee,foot};}
  const lowerLeft=trouser(legLeft,-1),lowerRight=trouser(legRight,1);
  return{root,torso,head,eyes,armLeft,armRight,elbowLeft,elbowRight,legLeft,legRight,kneeLeft:lowerLeft.knee,kneeRight:lowerRight.knee,footLeft:lowerLeft.foot,footRight:lowerRight.foot,animation:{crouch:0,landing:0,airborne:false,blinkOffset:Math.random()*5}};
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
  sphere(house, [1.12, 1.47, -1.04], [0.1, 0.14, 0.08], 0xffb94f, { emissive: 0xff8e31, emissiveIntensity: 0.7 });
}

function buildTree(x, z, scale = 1) {
  const tree = new THREE.Group(); tree.position.set(x, 0, z); tree.scale.setScalar(scale); worldRoot.add(tree);
  const trunk = box(tree, [0, 0.55, 0], [0.24, 1.1, 0.24], 0x75503a);
  cone(tree, [0, 1.22, 0], 0.82, 1.45, 0x398355, 7);
  cone(tree, [0.05, 1.95, 0.01], 0.56, 1.2, 0x69a86a, 7);
  return tree;
}

function buildWildGrass(x, z, seed) {
  const rng = seeded(seed);
  const tuftMat = mat(state.area === 2 ? 0x5caa80 : state.area === 3 ? 0x90975f : 0x6b9d51);
  for (let i = 0; i < 16; i++) {
    const angle = rng() * Math.PI * 2, radius = Math.sqrt(rng()) * 5.2;
    const blade = mesh(new THREE.ConeGeometry(0.12 + rng() * 0.1, 0.42 + rng() * 0.3, 4), tuftMat, worldRoot,
      [x + Math.cos(angle) * radius, 0.2, z + Math.sin(angle) * radius], [1, 1, 1], false);
    blade.rotation.z = (rng() - 0.5) * 0.5;
    blade.rotation.x = (rng() - 0.5) * 0.5;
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
  // Ambient particle lanterns disabled to reduce mobile GPU load.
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
    state.message = caught.quest ? (completedStep < 3 ? `${caught.name} joined your team! Quest complete: ${questTitle}. +${reward} coins.` : `${caught.name} joins the celebration!`) : `${caught.name} ${state.party.includes(newPartner) ? 'joined your team' : 'was sent to your reserve'}! Keep exploring Astra.`;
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
  const coinReward = boss ? 40 : 6 + Math.floor(state.battle.level / 2) + (Math.random() < 0.2 ? 4 : 0);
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

function buildFieldGuide() {
  const grid = $('#guide-grid');
  if (grid.childElementCount) return;
  FIELD_GUIDE_ART.forEach(([title, file, caption]) => {
    const entry = document.createElement('button');
    entry.className = 'guide-entry'; entry.type = 'button';
    const image = document.createElement('img');
    image.src = `${import.meta.env.BASE_URL}field-guide/${file}`;
    image.alt = `${title} concept art`; image.loading = 'lazy';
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
  if (open) buildFieldGuide();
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
  const moving1 = applyMove(p1Input, state.player, state.velocity, 4.25, old1, playerOne);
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
          [['Mosslet', 'Nature'], ['Puffern', 'Wind'], ['Embermound', 'Fire'], ['Scampik', 'Fire'], ['Kunyuki', 'Fighting']],
          [['Nipkit', 'Dark'], ['Nipclaw', 'Dark'], ['Nipreign', 'Dark'], ['Mosslet', 'Nature'], ['Fernhare', 'Nature'], ['Ninjaskorch', 'Fire'], ['Shinobit', 'Fighting']],
          [['Tititoe', 'Water'], ['Tititide', 'Water'], ['Tititornado', 'Water'], ['Tititan', 'Water'], ['Puffern', 'Wind'], ['Reedling', 'Water']],
          [['Ferribit', 'Metal'], ['Ferrigon', 'Metal'], ['Ferradrax', 'Metal'], ['Kagekung', 'Fighting'], ['Mosslet', 'Nature'], ['Glimmerbug', 'Light']],
          [['Cindercub', 'Fire'], ['Puffern', 'Wind'], ['Ashwing', 'Fire'], ['Blazzip', 'Fire'], ['Voltrax', 'Fire'], ['Pyrovolt', 'Fire'], ['Kageblaze', 'Fire']],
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
  const { lines, pitch, rate } = TRAITS[pal.trait];
  const line = lines[Math.floor(Math.random() * lines.length)];
  pal.bubble.textContent = line;
  pal.hush = 2.5;
  if (voicesOn && window.speechSynthesis) {
    const voice = new SpeechSynthesisUtterance(line);
    voice.pitch = pitch; voice.rate = rate;
    speechSynthesis.speak(voice);
  }
}

function updatePals(delta, forward, right) {
  if (!pals) {
    pals = [makePal(companion, 'brave', state.player.x + 1, state.player.z - 1)];
    for (const [name, type, trait, x, z] of [['Mosslet', 'Nature', 'playful', -4, 1], ['Puffern', 'Wind', 'curious', 4, -1], ['Embermound', 'Fire', 'sleepy', -3, -6]]) {
      pals.push(makePal(makeCreature(name, type, actorRoot, [x, 0, z]), trait, x, z));
    }
    const button = document.createElement('button');
    button.textContent = '🔇 VOICES';
    button.style.cssText = 'position:fixed;right:8px;top:45%;z-index:60;padding:7px 10px;border:1px solid #fff6;border-radius:8px;background:#15232ce6;color:#fff;font:11px monospace';
    button.addEventListener('click', () => {
      voicesOn = !voicesOn;
      button.textContent = voicesOn ? '🔊 VOICES' : '🔇 VOICES';
      if (voicesOn) { lastSpoke = 0; say(pals[0], performance.now()); } else window.speechSynthesis?.cancel();
      button.blur();
    });
    document.body.append(button);
  }
  const lead = pals[0], now = performance.now();
  lead.creature = companion;
  lead.trait = PARTNER_TRAITS[state.party[0].name] || 'brave';
  pals.forEach((pal, index) => {
    const here = index === 0 || (state.area === 0 && !state.interior);
    pal.creature.root.visible = here;
    pal.hush -= delta;
    if (!here) { pal.bubble.hidden = true; return; }
    pal.think -= delta;
    if (pal.think <= 0) {
      pal.think = 3 + Math.random() * 4;
      const others = pals.filter((other) => other !== pal);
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
  camera.position.lerp(desiredCamera, 1 - Math.exp(-7 * delta));
  camera.lookAt(lookTarget);
}

function frame(now) {
  const delta = Math.min(0.045, Math.max(0.001, (now - lastFrame) / 1000)); lastFrame = now;
  for (let i = 0; i < 2; i++) {
    if (i === 1 && onlineSession.peerPresent) continue;
    if (state.jumpY[i] > 0 || state.jumpV[i] > 0) {
      state.jumpV[i] -= 18 * delta;
      state.jumpY[i] = Math.max(0, state.jumpY[i] + state.jumpV[i] * delta);
      if (state.jumpY[i] === 0) state.jumpV[i] = 0;
    }
  }
  if (state.battle) pals?.forEach((pal) => { pal.bubble.hidden = true; });
  if (!state.battle) updateActors(delta);
  else { animateAdventurer(playerOne, state.player, 0, state.walkPhase, delta); animateAdventurer(playerTwo, state.player2, 0, state.walkPhase2, delta); animateCreature(companion, now, delta, true); }
  animateCreature(questCreature, now, delta);
  animateCreature(battleCreature, now, delta, true);
  worldRoot.children.forEach((object) => {
    if (object.userData.mote !== undefined) {
      const drift = now * 0.001 + object.userData.mote;
      object.position.y += Math.sin(drift) * 0.0007;
      object.position.x += Math.cos(drift * 0.43) * 0.0004;
      object.material.emissiveIntensity = 0.65 + (0.5 + 0.5 * Math.sin(drift * 1.7)) * 0.45;
    }
  });
  if (waterMesh) waterMesh.position.x = Math.sin(now * 0.001) * 0.06;
  if (portalMesh) { const pulse = 1 + Math.sin(now * 0.0025) * 0.08; portalMesh.scale.set(0.78 * pulse, 1.03 * pulse, 0.11); }
  if (returnPortalMesh) { const pulse = 1 + Math.sin(now * 0.0025 + 1.2) * 0.08; returnPortalMesh.scale.set(0.78 * pulse, 1.03 * pulse, 0.11); }
  updateCamera(delta);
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
function refreshTrainerPreview() {
  readTrainerCustomization();
  if (!playerOne) return;
  const old=playerOne.root, pos=state.player.clone(); old.removeFromParent(); disposeGroup(old);
  playerOne=makeAdventurer(0x45678f,0xc95032,trainerProfile); playerOne.root.position.copy(pos); actorRoot.add(playerOne.root);
}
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
    setTimeout(() => { loadingScreen.classList.add('loaded'); setTimeout(() => loadingScreen.remove(), 650); }, 180);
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


$('#singleplayer-button').addEventListener('click', () => startGame());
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

// ===== Editor mode =====
function initEditor() {
const KEY = 'emberbound-map';
const mat = (color) => new THREE.MeshLambertMaterial({ color });
const part = (group, geometry, color, y, x = 0, z = 0) => {
  const mesh = new THREE.Mesh(geometry, mat(color));
  mesh.position.set(x, y, z);
  group.add(mesh);
};
const KINDS = {
  Tree: (g) => { part(g, new THREE.CylinderGeometry(.2, .3, 1.2, 6), 0x7a5236, .6); part(g, new THREE.ConeGeometry(1, 2.2, 7), 0x3f7d4a, 2.1); },
  Rock: (g) => part(g, new THREE.DodecahedronGeometry(.6), 0x8a8f96, .35),
  House: (g) => { part(g, new THREE.BoxGeometry(2, 1.4, 1.8), 0xd8bd91, .7); const roof = new THREE.ConeGeometry(1.7, 1, 4); roof.rotateY(Math.PI / 4); part(g, roof, 0xc95032, 1.9); },
  Fence: (g) => { for (const x of [-.6, .6]) part(g, new THREE.BoxGeometry(.18, .9, .18), 0x8b6240, .45, x); part(g, new THREE.BoxGeometry(1.5, .15, .1), 0xa9784d, .65); },
  Flower: (g) => { part(g, new THREE.CylinderGeometry(.04, .04, .4), 0x3f7d4a, .2); part(g, new THREE.IcosahedronGeometry(.18), 0xf2789f, .45); },
  Lamp: (g) => { part(g, new THREE.CylinderGeometry(.07, .1, 1.8, 6), 0x2c3a44, .9); part(g, new THREE.IcosahedronGeometry(.25), 0xffd36b, 1.9); },
};

  const canvas = renderer.domElement;
  const root = new THREE.Group();
  scene.add(root);
  let items = [], editing = false, tool = 'Tree', turn = 0, shown = '', down = null;

  const valid = (list) => Array.isArray(list) ? list.filter((i) => i && KINDS[i.k] && Number.isFinite(i.x) && Number.isFinite(i.z)) : [];
  const stored = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {} };

  function draw() {
    for (const object of [...root.children]) {
      object.traverse((m) => { m.geometry?.dispose(); m.material?.dispose(); });
      root.remove(object);
    }
    for (const item of items) {
      if (item.a !== state.area) continue;
      const g = new THREE.Group();
      KINDS[item.k](g);
      g.position.set(item.x, 0, item.z);
      g.rotation.y = item.r || 0;
      g.userData.item = item;
      root.add(g);
    }
  }

  const saved = stored();
  if (saved) { try { items = valid(JSON.parse(saved)); } catch {} draw(); }
  else fetch(`${import.meta.env.BASE_URL}map.json`).then((r) => r.ok ? r.json() : []).then((list) => { items = valid(list); draw(); }).catch(() => {});

  // Redraw on area change; hide inside buildings.
  setInterval(() => {
    root.visible = !state.interior;
    if (shown !== String(state.area)) { shown = String(state.area); draw(); }
  }, 200);

  const panel = document.createElement('div');
  panel.style.cssText = 'position:fixed;left:8px;top:42%;z-index:60;display:flex;flex-direction:column;gap:4px;max-height:50%;overflow:auto';
  const button = (label, action) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.style.cssText = 'padding:7px 10px;border:1px solid #fff6;border-radius:8px;background:#15232ce6;color:#fff;font:11px monospace';
    b.addEventListener('click', () => { action(); b.blur(); });
    panel.append(b);
    return b;
  };
  const tools = [];
  const toggle = button('✎ EDITOR', () => {
    editing = !editing;
    down = null;
    if (editing && document.pointerLockElement) document.exitPointerLock();
    toggle.textContent = editing ? '✓ DONE' : '✎ EDITOR';
    tools.forEach((b) => { b.hidden = !editing; });
  });
  const pick = (name) => { tool = name; tools.forEach((b) => { b.style.background = b.textContent === name ? '#c65b3f' : '#15232ce6'; }); };
  for (const name of [...Object.keys(KINDS), 'Erase']) tools.push(button(name, () => pick(name)));
  tools.push(button('Rotate', () => { turn = (turn + Math.PI / 4) % (Math.PI * 2); }));
  tools.push(button('Export', () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(items)], { type: 'application/json' }));
    link.download = 'map.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }));
  tools.forEach((b) => { b.hidden = true; });
  pick(tool);
  document.body.append(panel);

  const ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
  function apply(x, y) {
    if (state.interior || state.battle) return;
    const box = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2((x - box.left) / box.width * 2 - 1, 1 - (y - box.top) / box.height * 2), camera);
    if (!ray.ray.intersectPlane(ground, hit) || Math.abs(hit.x) > 36 || Math.abs(hit.z) > 36) return;
    if (tool === 'Erase') {
      let best = -1, distance = 1.8;
      items.forEach((item, i) => {
        const d = Math.hypot(item.x - hit.x, item.z - hit.z);
        if (item.a === state.area && d < distance) { best = i; distance = d; }
      });
      if (best < 0) return;
      items.splice(best, 1);
    } else {
      items.push({ k: tool, a: state.area, x: Math.round(hit.x * 2) / 2, z: Math.round(hit.z * 2) / 2, r: turn });
    }
    save();
    draw();
  }

  // While editing: tap places, drag turns the camera. Capture phase blocks mouse lock.
  window.addEventListener('pointerdown', (e) => {
    if (!editing || e.target !== canvas) return;
    e.stopImmediatePropagation();
    if (!down) down = { id: e.pointerId, x: e.clientX, y: e.clientY, last: e.clientX, moved: false, button: e.button };
  }, true);
  window.addEventListener('pointermove', (e) => {
    if (!down || e.pointerId !== down.id) return;
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10) down.moved = true;
    if (down.moved) state.yaw -= (e.clientX - down.last) * 0.006;
    down.last = e.clientX;
  });
  window.addEventListener('pointerup', (e) => {
    if (!down || e.pointerId !== down.id) return;
    if (!down.moved && down.button === 0) apply(e.clientX, e.clientY);
    down = null;
  });
  window.addEventListener('pointercancel', () => { down = null; });
}

if (renderer) initEditor();
