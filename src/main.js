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
const state = {
  area: 0, questStep: 0, interior: 0, party: [{ name: 'Fizzit', type: 'Fire', level: 1, hp: 23, maxHp: 23, xp: 0 }],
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

let scene, worldRoot, actorRoot, playerOne, playerTwo, companion, companionTail, companionEars = [], questCreature, battleCreature, waterMesh, portalMesh;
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
  companion = makeFizzit();
  actorRoot.add(playerOne.root, playerTwo.root, companion.root);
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
  sphere(torso, [0, 1.52, 0], [0.31, 0.34, 0.3], 0xf4c99c);
  cone(torso, [0, 1.84, 0.015], 0.26, 0.48, hatColor, 5);
  box(torso, [0, 1.56, -0.267], [0.25, 0.045, 0.026], 0x322c2d, { castShadow: false });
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
  box(kneeLeft, [0, -0.245, -0.055], [0.27, 0.13, 0.34], 0x332f34);
  const legRight = new THREE.Group(); legRight.position.set(0.16, 0.57, 0); root.add(legRight);
  box(legRight, [0, -0.13, 0], [0.22, 0.29, 0.25], 0x394251);
  const kneeRight = new THREE.Group(); kneeRight.position.y = -0.27; legRight.add(kneeRight);
  box(kneeRight, [0, -0.11, 0], [0.19, 0.24, 0.22], 0x394251);
  box(kneeRight, [0, -0.245, -0.055], [0.27, 0.13, 0.34], 0x332f34);
  sphere(root, [0, 0.008, 0], [0.42, 0.022, 0.32], 0x526344, { transparent: true, opacity: 0.48 });
  return { root, torso, tunic, armLeft, armRight, legLeft, legRight, kneeLeft, kneeRight, animation: { crouch: 0, landing: 0, airborne: false } };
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
  const color = colors[type] ?? 0xd18c45;
  const root = new THREE.Group(); root.position.set(...position); parent.add(root);
  sphere(root, [0, 0.02, 0], [0.55, 0.02, 0.4], 0x526344, { transparent: true, opacity: 0.4 });
  const body = sphere(root, [0, 0.52, 0], [0.52, 0.43, 0.52], color);
  sphere(root, [0, 0.92, -0.12], [0.35, 0.3, 0.34], 0xffd26b);
  sphere(root, [-0.12, 0.97, -0.4], [0.04, 0.05, 0.03], 0x161a20);
  sphere(root, [0.12, 0.97, -0.4], [0.04, 0.05, 0.03], 0x161a20);
  const ears = [];
  for (const x of [-0.22, 0.22]) { const ear = cone(root, [x, 1.26, -0.12], 0.13, 0.37, type === 'Water' ? 0x9ce3ee : 0xffad4e, 5); ears.push(ear); }
  const tail = cone(root, [0.54, 0.48, 0.16], 0.15, 0.43, color, 6);
  return { root, body, ears, tail, name, type, color };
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
  for (let i = 0; i < 44; i++) {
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
  buildAmbientLanterns();
}

function buildPortal() {
  const portal = new THREE.Group(); portal.position.set(0, 0, -35.2); worldRoot.add(portal);
  box(portal, [-0.76, 0.72, 0], [0.18, 1.45, 0.18], 0x7e705c);
  box(portal, [0.76, 0.72, 0], [0.18, 1.45, 0.18], 0x7e705c);
  box(portal, [0, 1.45, 0], [1.7, 0.18, 0.18], 0x7e705c);
  portalMesh = sphere(portal, [0, 0.73, -0.03], [0.58, 0.66, 0.08], state.area === 4 ? 0xffd16f : 0x8dd4d1, { transparent: true, opacity: 0.48, emissive: 0x53a7aa, emissiveIntensity: 0.55 });
  portalMesh.material.side = THREE.DoubleSide;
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
  questCreature = null; battleCreature = null; waterMesh = null; portalMesh = null;
  if (state.interior) buildInterior(); else buildTerrain();
  updateInterface();
}

function seeded(seed) {
  let t = seed;
  return () => { t = (t * 1664525 + 1013904223) >>> 0; return t / 4294967296; };
}

function startEncounter(name, type, boss = false, quest = false) {
  if (state.battle) return;
  state.battle = { name, type, level: boss ? 5 : (name === 'Nipkit' ? 1 : 2), hp: 0, maxHp: 0, boss, quest };
  state.battle.maxHp = 18 + state.battle.level * 5;
  state.battle.hp = state.battle.maxHp;
  state.guard = false;
  if (questCreature) questCreature.root.visible = false;
  const forward = new THREE.Vector3(Math.sin(state.yaw), 0, -Math.cos(state.yaw));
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
  if (near(state.player, new THREE.Vector3(0, 0, -35.2), 3)) {
    if (state.area === 0) {
      state.area = 1; state.player.set(0, 0, 33); state.player2.set(1.4, 0, 34);
      setMessage('Quest: The Little Thief. Find Nipkit in Whisperwood and earn its trust.');
    } else if (state.area < 4 && state.questStep >= state.area) {
      state.area++; state.player.set(0, 0, 33); state.player2.set(1.4, 0, 34);
      if (state.area === 2) setMessage('Quest: Three Notes. Follow Tititoe’s song to Moonlit Creek.');
      else if (state.area === 3) setMessage('Quest: The Scrap Beast. Help Ferribit in the Old Gear Ruins.');
      else if (state.area === 4) setMessage('The summit gate opens. The beacon waits above!');
    } else if (state.area < 4) {
      setMessage('The trail is quiet. Find the Embermound marked with a golden spark before moving on.');
    } else {
      setMessage('The beacon shines again. Explore Astra with your partners!');
    }
    rebuildWorld(); return;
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

function attack(move, player2Turn = false) {
  if (!state.battle) return;
  const lead = state.party[0];
  const damage = Math.max(3, lead.level * 2 + (move === 0 ? 4 : 2) + Math.floor(Math.random() * 4));
  state.battle.hp -= damage; lead.xp += 3;
  state.message = `${player2Turn ? 'Player 2 helps! ' : ''}${lead.name} uses ${move === 0 ? 'Spark Spit' : 'Flare Dash'} for ${damage} damage!`;
  chirp(move === 0 ? 650 : 810, 0.13);
  updateInterface(); showMessage(state.message, 1700);
  if (state.battle.hp <= 0) { victory(); return; }
  enemyTurn();
}
function enemyTurn() {
  if (!state.battle) return;
  const lead = state.party[0];
  const base = Math.max(1, state.battle.level * 2 + Math.floor(Math.random() * 4) - (state.guard ? 4 : 0));
  lead.hp = Math.max(1, lead.hp - base);
  state.guard = false;
  state.message += ` ${state.battle.name} hits back for ${base}.`;
  updateInterface(); showMessage(state.message, 2200);
}
function guard() {
  if (!state.battle) return;
  state.guard = true; state.message = 'Both players brace for the next strike.'; enemyTurn();
}
function capture() {
  if (!state.battle || state.battle.boss) return;
  if (state.battle.hp <= state.battle.maxHp * 0.65) {
    const caught = state.battle;
    if (state.party.length < 5) state.party.push({ name: caught.name, type: caught.type, level: caught.level, hp: caught.maxHp, maxHp: caught.maxHp, xp: 0 });
    state.coins += 4;
    const completedStep = state.questStep;
    if (caught.quest) state.questStep = Math.min(4, state.questStep + 1);
    const reward = caught.quest ? ([8, 12, 15, 0][completedStep] || 0) : 0;
    state.coins += reward;
    if (caught.quest && completedStep === 0) state.berries++;
    if (caught.quest && completedStep === 1) state.tonics++;
    state.battle = null;
    const questTitle = ['THE LITTLE THIEF', 'THREE NOTES', 'THE SCRAP BEAST'][completedStep];
    state.message = caught.quest ? (completedStep < 3 ? `${caught.name} joined your team! Quest complete: ${questTitle}. +${reward} coins.` : `${caught.name} joins the celebration!`) : `${caught.name} joined your team! Keep exploring Astra.`;
    if (caught.quest && completedStep === 0) state.message += ' You found a berry.';
    if (caught.quest && completedStep === 1) state.message += ' You found a tonic.';
    chirp(920, 0.22); updateInterface(); rebuildWorld(); showMessage(state.message, 3800); saveGame();
  } else {
    state.message = 'The Embermound is still too strong to befriend. Weaken it first.';
    updateInterface(); showMessage(state.message, 1800); enemyTurn();
  }
}
function victory() {
  const boss = state.battle.boss;
  state.coins += boss ? 40 : 4;
  state.party[0].xp += 8;
  state.battle = null;
  if (boss) { state.questStep = 4; state.message = 'Victory! Astra’s beacon shines again. You saved the summit!'; chirp(1020, 0.4); }
  else state.message = 'Victory! Your partner earns XP and you find 4 coins.';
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
  state.tonics--; state.party[0].hp = Math.min(state.party[0].maxHp, state.party[0].hp + 24);
  updateInterface(); setMessage('A tonic restores up to 24 HP.');
}
function restAtHome() {
  if (state.interior !== 2) return useTonic();
  state.party.forEach((beast) => { beast.hp = beast.maxHp; });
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

function updateInterface() {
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
    $('#enemy-level').textContent = `${enemy.type.toUpperCase()} · LV ${enemy.level}`;
    $('#enemy-hp').textContent = `${Math.max(0, enemy.hp)} / ${enemy.maxHp}`;
    $('#enemy-hp-bar').style.width = `${Math.max(0, 100 * enemy.hp / enemy.maxHp)}%`;
  }
  const mobileBattle = $('#mobile-battle-controls');
  mobileBattle.hidden = !state.battle;
  $('#mobile-controls').style.display = !state.started || state.battle ? 'none' : '';
  const building = nearbyBuilding(state.player);
  const controls = state.interior === 1 ? '1 BUY BERRY · 2 BUY TONIC · E EXIT' : state.interior === 2 ? 'R REST AND HEAL · E EXIT' : state.battle ? '1 ATTACK · 2 SPECIAL · G GUARD · C BEFRIEND · R RETREAT' : 'WASD MOVE · SPACE JUMP · SHIFT CROUCH · E EXPLORE';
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

function setOnlineStatus(message) { $('#online-status').textContent = message; }
function showRoomCode() {
  $('#active-room').hidden = !onlineSession.roomCode;
  $('#active-room-code').textContent = onlineSession.roomCode || '------';
  $('#leave-room').disabled = !onlineSession.socket;
}
function applyPeerPosition(message) {
  if (!message) return;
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
  if (message.type === 'room-error') {
    setOnlineStatus(message.message || 'Could not join that room.');
    $('#host-room').disabled = false; $('#join-room').disabled = false;
    onlineSession.socket?.close(); return;
  }
  if (message.type === 'room-created') {
    onlineSession.connected = true; onlineSession.roomCode = message.room; onlineSession.playerId = message.playerId;
    setOnlineStatus('Room is ready. Share the code with your friend.'); showRoomCode(); updateInterface(); return;
  }
  if (message.type === 'room-joined') {
    onlineSession.connected = true; onlineSession.roomCode = message.room; onlineSession.playerId = message.playerId;
    onlineSession.peerPresent = true; playerTwo.root.visible = true;
    if (message.area !== state.area) { state.area = message.area; state.questStep = message.questStep || 0; rebuildWorld(); }
    if (message.peer) state.player.set(message.peer.x + 1.8, 0, message.peer.z + 1.8);
    applyPeerPosition(message.peer); setOnlineStatus('Joined! You are together in Astra.'); showRoomCode(); updateInterface(); return;
  }
  if (message.type === 'peer-joined') {
    setOnlineStatus('Your friend joined Astra. Explore together!');
    onlineSession.peerPresent = true; playerTwo.root.visible = true;
    if (message.peer) applyPeerPosition(message.peer); else updateInterface();
    return;
  }
  if (message.type === 'peer-move') { applyPeerPosition(message); return; }
  if (message.type === 'peer-left') {
    onlineSession.peerPresent = false; onlineSession.peerTarget = null; playerTwo.root.visible = false;
    setOnlineStatus('Your friend left. Share the room code to invite someone else.'); updateInterface();
  }
}
function connectOnline(mode, code = '') {
  if (onlineSession.socket) return;
  if (location.hostname.endsWith('.github.io')) {
    setOnlineStatus('This GitHub Pages launch is solo. Online rooms need a separate live game server.');
    return;
  }
  if (!state.started) startGame();
  setOnlineStatus('Connecting to the online room server…');
  $('#host-room').disabled = true; $('#join-room').disabled = true;
  const scheme = location.protocol === 'https:' ? 'wss:' : 'ws:';
  const socket = new WebSocket(`${scheme}//${location.host}/multiplayer`);
  onlineSession.socket = socket;
  socket.addEventListener('open', () => {
    onlineSession.connected = true;
    socket.send(JSON.stringify(mode === 'host' ? {
      type: 'create-room', x: state.player.x, z: state.player.z, yaw: playerOne.root.rotation.y,
      area: state.area, questStep: state.questStep,
    } : { type: 'join-room', room: code }));
  });
  socket.addEventListener('message', event => {
    try { handleOnlineMessage(JSON.parse(event.data)); }
    catch { setOnlineStatus('Could not read the room response.'); }
  });
  socket.addEventListener('error', () => setOnlineStatus('Online server is unavailable. Start the online server or publish the game server first.'));
  socket.addEventListener('close', () => {
    onlineSession.socket = null; onlineSession.connected = false; onlineSession.roomCode = '';
    onlineSession.peerPresent = false; onlineSession.peerTarget = null; onlineSession.playerId = 0;
    playerTwo.root.visible = false; showRoomCode();
    $('#host-room').disabled = false; $('#join-room').disabled = false;
    updateInterface();
  });
  showRoomCode();
}
function leaveOnlineRoom() {
  const socket = onlineSession.socket;
  if (!socket) return;
  if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ type: 'leave' }));
  socket.close();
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
  const p1Input = new THREE.Vector2((keyDown.has('d') || keyDown.has('arrowright') ? 1 : 0) - (keyDown.has('a') || keyDown.has('arrowleft') ? 1 : 0) + touchState.stick.x,
    (keyDown.has('w') || keyDown.has('arrowup') ? 1 : 0) - (keyDown.has('s') || keyDown.has('arrowdown') ? 1 : 0) - touchState.stick.y);
  if (!$('#world-map').hidden) p1Input.set(0, 0);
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
          [['Mosslet', 'Nature'], ['Puffern', 'Wind'], ['Embermound', 'Fire']],
          [['Nipkit', 'Dark'], ['Mosslet', 'Nature'], ['Fernhare', 'Nature']],
          [['Tititoe', 'Water'], ['Puffern', 'Wind'], ['Reedling', 'Water']],
          [['Ferribit', 'Metal'], ['Mosslet', 'Nature'], ['Glimmerbug', 'Light']],
          [['Cindercub', 'Fire'], ['Puffern', 'Wind'], ['Ashwing', 'Fire']],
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
  companion.root.position.copy(state.player).addScaledVector(forward, 1.3).addScaledVector(right, 0.85);
  companion.body.position.y = 0.035 + Math.sin(performance.now() * 0.004) * 0.045;
  companionTail.rotation.x = Math.sin(performance.now() * 0.005) * 0.18;
  companionTail.rotation.z = Math.sin(performance.now() * 0.004) * 0.18;
  companionEars.forEach((ear, i) => { ear.rotation.z = Math.sin(performance.now() * 0.003 + i) * 0.035; });
}

function animateAdventurer(actor, position, speed, phase, delta) {
  const playerIndex = actor === playerTwo ? 1 : 0;
  const crouching = playerIndex === 0 ? (keyDown.has('shift') || touchState.crouch) : state.crouch2;
  const jumpY = state.jumpY[playerIndex];
  const motion = actor.animation;
  const airborne = jumpY > 0.05;
  if (motion.airborne && !airborne) motion.landing = 1;
  motion.airborne = airborne;
  motion.landing = Math.max(0, motion.landing - delta * 3.8);
  motion.crouch = THREE.MathUtils.damp(motion.crouch, crouching ? 1 : 0, 10, delta);
  const crouch = motion.crouch;
  const walk = THREE.MathUtils.clamp((speed - 0.12) / 2.2, 0, 1);
  const stride = Math.sin(phase * 1.12);
  const strideLift = Math.abs(Math.sin(phase * 1.12 * 2));
  const idle = performance.now() * 0.0018;
  const jumpPose = THREE.MathUtils.clamp(jumpY * 0.8, 0, 1);
  const landing = motion.landing;
  actor.root.position.set(position.x, jumpY + walk * strideLift * 0.065 - landing * 0.07, position.z);
  actor.root.scale.set(1 + landing * 0.055, 1 - crouch * 0.22 - landing * 0.1, 1 + landing * 0.055);
  actor.torso.position.y = Math.sin(idle) * 0.012 + walk * strideLift * 0.018;
  actor.torso.rotation.x = -walk * 0.1 + crouch * 0.28 - jumpPose * 0.1 + Math.sin(idle) * 0.012;
  actor.torso.rotation.z = -stride * walk * 0.035;
  const swing = stride * walk * (speed > 3.2 ? 0.62 : 0.46);
  actor.armLeft.rotation.x = swing - crouch * 0.72 + jumpPose * 0.85 + Math.sin(idle) * 0.035;
  actor.armRight.rotation.x = -swing - crouch * 0.72 + jumpPose * 0.85 - Math.sin(idle) * 0.035;
  actor.armLeft.rotation.z = -jumpPose * 0.38 - crouch * 0.08 - stride * walk * 0.04;
  actor.armRight.rotation.z = jumpPose * 0.38 + crouch * 0.08 + stride * walk * 0.04;
  actor.legLeft.rotation.x = -swing * 0.8 + crouch * 0.25 - jumpPose * 0.25;
  actor.legRight.rotation.x = swing * 0.8 + crouch * 0.25 - jumpPose * 0.25;
  actor.kneeLeft.rotation.x = Math.max(0, Math.sin(phase * 1.12 + Math.PI)) * walk * 0.62 + crouch * 0.72 + jumpPose * 0.18;
  actor.kneeRight.rotation.x = Math.max(0, Math.sin(phase * 1.12)) * walk * 0.62 + crouch * 0.72 + jumpPose * 0.18;
}
function angleDiff(target, current) { return Math.atan2(Math.sin(target - current), Math.cos(target - current)); }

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
  if (!state.battle) updateActors(delta);
  else { animateAdventurer(playerOne, state.player, 0, state.walkPhase, delta); animateAdventurer(playerTwo, state.player2, 0, state.walkPhase2, delta); }
  if (questCreature) {
    const bob = Math.sin(now * 0.004) * 0.09;
    questCreature.root.position.y = bob;
    questCreature.body.scale.y = 0.43 + Math.sin(now * 0.003) * 0.02;
    questCreature.tail.rotation.x = Math.sin(now * 0.006) * 0.24;
    questCreature.ears.forEach((ear, i) => { ear.rotation.z = Math.sin(now * 0.004 + i) * 0.08; });
  }
  if (battleCreature) {
    battleCreature.root.position.y = 0.2 + Math.sin(now * 0.004) * 0.08;
    battleCreature.body.scale.y = 0.43 + Math.sin(now * 0.003) * 0.025;
    battleCreature.tail.rotation.x = Math.sin(now * 0.006) * 0.23;
    battleCreature.ears.forEach((ear, i) => { ear.rotation.z = Math.sin(now * 0.004 + i) * 0.07; });
  }
  worldRoot.children.forEach((object) => {
    if (object.userData.mote !== undefined) object.position.y += Math.sin(now * 0.001 + object.userData.mote) * 0.0007;
  });
  if (waterMesh) waterMesh.position.x = Math.sin(now * 0.001) * 0.06;
  if (portalMesh) { const pulse = 1 + Math.sin(now * 0.0025) * 0.08; portalMesh.scale.set(0.58 * pulse, 0.66 * pulse, 0.08); }
  updateCamera(delta);
  updateMapPosition();
  if (onlineSession.connected && onlineSession.roomCode && onlineSession.socket?.readyState === WebSocket.OPEN && now - onlineSession.lastSent > 66) {
    onlineSession.lastSent = now;
    onlineSession.socket.send(JSON.stringify({
      type: 'move', x: state.player.x, z: state.player.z, yaw: playerOne.root.rotation.y,
      area: state.area, questStep: state.questStep, jump: state.jumpY[0], crouch: keyDown.has('shift') || touchState.crouch,
    }));
  }
  renderer.render(scene, camera);
  processPressedKeys();
  if (state.started && now - state.lastSave > 15000) { saveGame(); state.lastSave = now; }
  requestAnimationFrame(frame);
}

function processPressedKeys() {
  if (!$('#world-map').hidden) {
    if (pressed.delete('m') || pressed.delete('escape')) setMapOpen(false);
    return;
  }
  if (pressed.delete('m')) { setMapOpen(true); return; }
  if (pressed.delete('e')) interact();
  if (pressed.delete(' ') && !state.battle && state.jumpY[0] === 0) state.jumpV[0] = 6.4;
  if (pressed.delete('f5')) { state.firstPerson = !state.firstPerson; playerOne.root.visible = !state.firstPerson; state.pitch = state.firstPerson ? 0 : 0.42; showToast(state.firstPerson ? 'FIRST PERSON' : 'THIRD PERSON'); }
  if (pressed.delete('f6')) { state.yaw = 0; state.pitch = 0.42; state.distance = 16; showToast('CAMERA RESET'); }
  if (pressed.delete('1')) state.battle ? attack(0) : state.interior === 1 ? buy('berry') : useBerry();
  if (pressed.delete('2')) state.battle ? attack(1) : state.interior === 1 ? buy('tonic') : useTonic();
  if (pressed.delete('g') || pressed.delete('h')) guard();
  if (pressed.delete('c') || pressed.delete('b')) capture();
  if (pressed.delete('r')) { if (state.battle) retreat(); else if (state.interior === 2) restAtHome(); }
  if (pressed.delete('y') || pressed.delete('escape')) retreat();
}

function doBattleAction(action) {
  if (action === 'attack') attack(0);
  if (action === 'special') attack(1);
  if (action === 'guard') guard();
  if (action === 'capture') capture();
  if (action === 'run') retreat();
}

function startGame() {
  state.started = true;
  gameEl.classList.add('game-started');
  $('#welcome').classList.add('dismissed');
  if (!restoreGame()) showMessage('Your journey begins in Astra. Explore the village and look for the trail gate.', 4000);
  updateInterface();
  saveGame();
}
function saveGame() {
  try {
    localStorage.setItem('emberbound-save', JSON.stringify({ area: state.area, questStep: state.questStep, party: state.party, berries: state.berries, tonics: state.tonics, coins: state.coins }));
    $('#connection-pill').title = 'Journey autosaves in this browser';
  } catch { /* private browsing can disable local storage */ }
}
function restoreGame() {
  try {
    const saved = JSON.parse(localStorage.getItem('emberbound-save') || 'null');
    if (!saved || !Array.isArray(saved.party) || !saved.party.length) return false;
    state.area = THREE.MathUtils.clamp(Number(saved.area) || 0, 0, 4);
    state.questStep = THREE.MathUtils.clamp(Number(saved.questStep) || 0, 0, 4);
    state.party = saved.party.slice(0, 5); state.berries = saved.berries ?? 3; state.tonics = saved.tonics ?? 2; state.coins = saved.coins ?? 20;
    if (state.area) { state.player.set(0, 0, 33); state.player2.set(1.4, 0, 34); }
    rebuildWorld(); showMessage('Welcome back. Your Astra journey is saved in this browser.', 3200); return true;
  } catch { return false; }
}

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

$('#start-button').addEventListener('click', startGame);
$('#map-button').addEventListener('click', () => setMapOpen(true));
$('#map-close').addEventListener('click', () => setMapOpen(false));
$('#world-map').addEventListener('click', (event) => { if (event.target === $('#world-map')) setMapOpen(false); });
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
document.querySelectorAll('[data-action]').forEach((button) => button.addEventListener('click', () => doBattleAction(button.dataset.action)));
document.querySelector('[data-mobile="interact"]').addEventListener('pointerdown', (event) => { event.preventDefault(); interact(); });
document.querySelector('[data-mobile="berry"]').addEventListener('pointerdown', (event) => { event.preventDefault(); if (state.interior === 1) buy('berry'); else if (state.interior === 2) restAtHome(); else useBerry(); });
document.querySelector('[data-mobile="tonic"]').addEventListener('pointerdown', (event) => { event.preventDefault(); if (state.interior === 1) buy('tonic'); else useTonic(); });
document.querySelector('[data-mobile="jump"]').addEventListener('pointerdown', (event) => { event.preventDefault(); if (!state.battle && state.jumpY[0] === 0) state.jumpV[0] = 6.4; });
const crouchButton = document.querySelector('[data-mobile="crouch"]');
crouchButton.addEventListener('pointerdown', (event) => { event.preventDefault(); touchState.crouch = true; crouchButton.setPointerCapture(event.pointerId); });
for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) crouchButton.addEventListener(eventName, () => { touchState.crouch = false; });

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'f5', 'f6', 'escape'].includes(key)) event.preventDefault();
  if (key === 'escape' && document.pointerLockElement) document.exitPointerLock();
  if (!keyDown.has(key)) pressed.add(key);
  keyDown.add(key);
});
window.addEventListener('keyup', (event) => keyDown.delete(event.key.toLowerCase()));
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

const stick = $('#virtual-stick'), knob = $('#stick-knob');
stick.addEventListener('pointerdown', (event) => { event.preventDefault(); touchState.stickId = event.pointerId; stick.setPointerCapture(event.pointerId); moveStick(event); });
stick.addEventListener('pointermove', (event) => { if (event.pointerId === touchState.stickId) moveStick(event); });
stick.addEventListener('pointerup', releaseStick);
stick.addEventListener('pointercancel', releaseStick);
function moveStick(event) {
  const rect = stick.getBoundingClientRect();
  const dx = event.clientX - (rect.left + rect.width / 2), dy = event.clientY - (rect.top + rect.height / 2);
  const radius = rect.width * 0.37, length = Math.hypot(dx, dy), scale = length > radius ? radius / length : 1;
  touchState.stick.set(dx * scale / radius, dy * scale / radius);
  knob.style.transform = `translate(${dx * scale}px, ${dy * scale}px)`;
}
function releaseStick(event) {
  if (event.pointerId !== touchState.stickId) return;
  touchState.stickId = null; touchState.stick.set(0, 0); knob.style.transform = '';
}

gameEl.classList.toggle('touch-device', navigator.maxTouchPoints > 0 || matchMedia('(pointer: coarse)').matches);
window.addEventListener('resize', () => {
  if (!renderer) return;
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); renderer.setSize(innerWidth, innerHeight);
});

