import * as THREE from 'three';
import './style.css';

const sceneElement = document.querySelector('#scene');
const startScreen = document.querySelector('#start-screen');
const startButton = document.querySelector('#start-button');
const pauseScreen = document.querySelector('#pause-screen');
const distanceElement = document.querySelector('#distance');
const speedElement = document.querySelector('#speed');
const statusText = document.querySelector('#status-text');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080716);
scene.fog = new THREE.FogExp2(0x080716, 0.009);

const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 500);
camera.position.set(0, 4.5, 10.5);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
sceneElement.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0x8c74dc, 0x080612, 1.35));

const moonlight = new THREE.DirectionalLight(0x9b85ff, 1.2);
moonlight.position.set(-5, 15, 5);
scene.add(moonlight);

const pinkGlow = new THREE.PointLight(0xf02c9c, 48, 65, 2);
pinkGlow.position.set(-7, 5, -12);
scene.add(pinkGlow);

const cyanGlow = new THREE.PointLight(0x15c9ff, 42, 65, 2);
cyanGlow.position.set(7, 5, -28);
scene.add(cyanGlow);

const materials = {
  road: new THREE.MeshStandardMaterial({ color: 0x11111d, roughness: 0.88, metalness: 0.12 }),
  ground: new THREE.MeshStandardMaterial({ color: 0x090816, roughness: 1 }),
  lane: new THREE.MeshBasicMaterial({ color: 0x8cecf5, transparent: true, opacity: 0.58 }),
  cyan: new THREE.MeshBasicMaterial({ color: 0x24eaff }),
  pink: new THREE.MeshBasicMaterial({ color: 0xff32bb }),
  building: [
    new THREE.MeshStandardMaterial({ color: 0x141225, roughness: 0.72, metalness: 0.3 }),
    new THREE.MeshStandardMaterial({ color: 0x191428, roughness: 0.75, metalness: 0.2 }),
    new THREE.MeshStandardMaterial({ color: 0x111929, roughness: 0.7, metalness: 0.28 }),
  ],
};

const roadWidth = 16;
const chunkLength = 90;
const chunkCount = 12;
const roadChunks = [];

function box(parent, width, height, depth, material, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function createBuilding(parent, random, side, localZ) {
  const width = 4 + random() * 5;
  const depth = 5 + random() * 8;
  const height = 13 + random() * 37;
  const x = side * (roadWidth / 2 + 5 + random() * 16);
  const y = height / 2;
  const material = materials.building[Math.floor(random() * materials.building.length)];
  box(parent, width, height, depth, material, x, y, localZ);

  const trimMaterial = random() > 0.5 ? materials.cyan : materials.pink;
  const trimX = x + side * (width / 2 + 0.035);
  box(parent, 0.07, height * 0.8, 0.08, trimMaterial, trimX, y, localZ);
  box(parent, width * 0.65, 0.08, depth + 0.12, trimMaterial, x, height * 0.82, localZ);

  const floors = Math.floor(height / 4.5);
  for (let floor = 1; floor < floors; floor += 1) {
    if (random() < 0.55) continue;
    const windowMaterial = random() > 0.5 ? materials.cyan : materials.pink;
    const windowWidth = 0.13 + random() * 0.23;
    box(
      parent,
      windowWidth,
      0.12 + random() * 0.12,
      0.055,
      windowMaterial,
      x + (random() - 0.5) * width * 0.55,
      floor * 4.2,
      localZ + depth / 2 + 0.04,
    );
  }
}

function createStreetlight(parent, side, localZ) {
  const poleX = side * (roadWidth / 2 + 1.2);
  const glowMaterial = side < 0 ? materials.pink : materials.cyan;
  const poleMaterial = new THREE.MeshStandardMaterial({
    color: 0x353048,
    metalness: 0.75,
    roughness: 0.3,
  });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.09, 5.2, 6), poleMaterial);
  pole.position.set(poleX, 2.6, localZ);
  parent.add(pole);
  box(parent, 1.4, 0.07, 0.07, poleMaterial, poleX - side * 0.65, 5.15, localZ);
  const lamp = box(parent, 0.85, 0.12, 0.24, glowMaterial, poleX - side * 1.3, 5.05, localZ);
  lamp.material = glowMaterial;
}

function createRoadChunk(index) {
  const random = seededRandom(index + 941);
  const group = new THREE.Group();
  group.position.z = -index * chunkLength;

  box(group, roadWidth, 0.25, chunkLength + 0.3, materials.road, 0, -0.14, 0);
  box(group, 140, 0.2, chunkLength + 0.3, materials.ground, 0, -0.37, 0);

  for (const side of [-1, 1]) {
    box(group, 0.12, 0.035, chunkLength, side < 0 ? materials.pink : materials.cyan, side * (roadWidth / 2 - 0.22), 0.015, 0);
  }

  for (const x of [-roadWidth / 6, roadWidth / 6]) {
    for (let z = -chunkLength / 2 + 4; z < chunkLength / 2; z += 13) {
      box(group, 0.065, 0.025, 5.5, materials.lane, x, 0.02, z);
    }
  }

  for (const side of [-1, 1]) {
    for (let building = 0; building < 4; building += 1) {
      const z = (random() - 0.5) * chunkLength;
      createBuilding(group, random, side, z);
    }

    for (let z = -chunkLength / 2 + 9; z < chunkLength / 2; z += 30) {
      createStreetlight(group, side, z);
    }
  }

  scene.add(group);
  roadChunks.push(group);
}

for (let index = 0; index < chunkCount; index += 1) {
  createRoadChunk(index);
}

function createCar() {
  const car = new THREE.Group();
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0x171728,
    metalness: 0.85,
    roughness: 0.24,
    emissive: 0x10091d,
  });
  const glassMaterial = new THREE.MeshStandardMaterial({
    color: 0x142232,
    metalness: 0.65,
    roughness: 0.18,
    emissive: 0x07121d,
  });
  const tireMaterial = new THREE.MeshStandardMaterial({ color: 0x08080d, roughness: 0.72 });

  box(car, 2.15, 0.48, 4.1, bodyMaterial, 0, 0.62, 0);
  box(car, 1.55, 0.68, 1.8, glassMaterial, 0, 1.12, -0.28);
  box(car, 2.05, 0.12, 0.58, bodyMaterial, 0, 0.87, -1.65);
  box(car, 2.1, 0.08, 0.5, materials.cyan, 0, 0.54, -2.04);
  box(car, 1.8, 0.1, 0.26, materials.pink, 0, 0.48, 2.05);

  const wheelGeometry = new THREE.CylinderGeometry(0.39, 0.39, 0.24, 12);
  for (const x of [-1.04, 1.04]) {
    for (const z of [-1.25, 1.25]) {
      const wheel = new THREE.Mesh(wheelGeometry, tireMaterial);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, 0.4, z);
      car.add(wheel);
    }
  }

  const headlightMaterial = new THREE.MeshBasicMaterial({ color: 0xbafcff });
  for (const x of [-0.72, 0.72]) {
    box(car, 0.42, 0.11, 0.08, headlightMaterial, x, 0.65, -2.08);
  }

  const tailLight = new THREE.PointLight(0xff279f, 4, 10, 2);
  tailLight.position.set(0, 0.75, 2.2);
  car.add(tailLight);

  car.position.set(0, 0.08, 0);
  scene.add(car);
  return car;
}

const car = createCar();

const headlight = new THREE.SpotLight(0xc5faff, 25, 90, Math.PI / 7, 0.5, 1.5);
headlight.position.set(0, 1.15, -1.7);
headlight.target.position.set(0, 0, -22);
car.add(headlight, headlight.target);

const keys = new Set();
const clock = new THREE.Clock();
let gameStarted = false;
let isPaused = false;
let distance = 0;
let speed = 26;
let steering = 0;
let gameTime = 0;

function startGame() {
  if (gameStarted) return;
  gameStarted = true;
  isPaused = false;
  startScreen.classList.add('is-hidden');
  pauseScreen.hidden = true;
  statusText.textContent = 'DRIVE ACTIVE';
  clock.getDelta();
}

function togglePause() {
  if (!gameStarted) return;
  isPaused = !isPaused;
  pauseScreen.hidden = !isPaused;
  statusText.textContent = isPaused ? 'PAUSED' : 'DRIVE ACTIVE';
  clock.getDelta();
}

startButton.addEventListener('click', startGame);

window.addEventListener('keydown', (event) => {
  if (['ArrowLeft', 'ArrowRight', ' ', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
    event.preventDefault();
  }

  const key = event.key.toLowerCase();
  if (key === ' ' && gameStarted) {
    togglePause();
    return;
  }
  if (key === 'enter' && !gameStarted) {
    startGame();
    return;
  }
  keys.add(key);
});

window.addEventListener('keyup', (event) => {
  keys.delete(event.key.toLowerCase());
});

window.addEventListener('blur', () => keys.clear());

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  camera.aspect = width / height;
  camera.position.y = width < 600 ? 5.3 : 4.5;
  camera.fov = width < 600 ? 68 : 62;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}

window.addEventListener('resize', resize);
resize();

const cameraLookTarget = new THREE.Vector3();
const desiredCameraPosition = new THREE.Vector3();

function update(delta) {
  if (gameStarted && !isPaused) {
    gameTime += delta;
    speed = Math.min(26 + gameTime * 0.22, 52);
    distance += speed * delta / 3.6;

    const direction = (keys.has('arrowleft') || keys.has('a') ? -1 : 0)
      + (keys.has('arrowright') || keys.has('d') ? 1 : 0);
    steering += (direction - steering) * Math.min(1, delta * 8);
    car.position.x = THREE.MathUtils.clamp(car.position.x + steering * delta * 7.2, -5.3, 5.3);
    car.rotation.z = -steering * 0.08;
    car.rotation.y = -steering * 0.04;

    for (const chunk of roadChunks) {
      chunk.position.z += speed * delta;
      if (chunk.position.z > chunkLength) {
        chunk.position.z -= chunkLength * chunkCount;
      }
    }

    pinkGlow.position.x = -7 - car.position.x * 0.2;
    cyanGlow.position.x = 7 - car.position.x * 0.2;

    distanceElement.textContent = Math.floor(distance).toString().padStart(4, '0');
    speedElement.textContent = Math.round(speed).toString().padStart(3, '0');
  } else {
    steering *= Math.max(0, 1 - delta * 6);
    car.rotation.z = -steering * 0.08;
    car.rotation.y = -steering * 0.04;
  }

  desiredCameraPosition.set(car.position.x * 0.72, camera.position.y, 10.5);
  camera.position.lerp(desiredCameraPosition, 1 - Math.exp(-delta * 3.5));
  cameraLookTarget.set(car.position.x * 0.22, 0.7, -9);
  camera.lookAt(cameraLookTarget);
}

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  update(delta);
  renderer.render(scene, camera);
}

animate();
