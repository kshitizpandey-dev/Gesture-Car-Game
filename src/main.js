
import './style.css';
import * as THREE from 'three';
import {
  startHandTracking,
  stopHandTracking
} from './controls/handTracking.js';

// ==========================================
// 1. SCENE AND CAMERA
// ==========================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 45, 180);

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  300
);

camera.position.set(0, 5.5, 11);

// ==========================================
// 2. RENDERER
// ==========================================

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

document.body.appendChild(renderer.domElement);

// ==========================================
// 3. LIGHTING
// ==========================================

const ambientLight = new THREE.HemisphereLight(
  0xffffff,
  0x54734a,
  2
);

scene.add(ambientLight);

const sunlight = new THREE.DirectionalLight(0xffffff, 2.5);

sunlight.position.set(-12, 22, 12);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);

scene.add(sunlight);

// ==========================================
// 4. MATERIALS
// ==========================================

const roadMaterial = new THREE.MeshStandardMaterial({
  color: 0x292d33,
  roughness: 0.95
});

const whiteMaterial = new THREE.MeshStandardMaterial({
  color: 0xffffff
});

const grassMaterial = new THREE.MeshStandardMaterial({
  color: 0x397c35
});

const redPaint = new THREE.MeshStandardMaterial({
  color: 0xe51c35,
  metalness: 0.55,
  roughness: 0.28
});

const blackPaint = new THREE.MeshStandardMaterial({
  color: 0x15191f,
  metalness: 0.35,
  roughness: 0.35
});

const glassMaterial = new THREE.MeshStandardMaterial({
  color: 0x17364b,
  metalness: 0.35,
  roughness: 0.18
});

const tireMaterial = new THREE.MeshStandardMaterial({
  color: 0x101010
});

// ==========================================
// 5. GROUND AND ROAD
// ==========================================

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(300, 300),
  grassMaterial
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.14;
ground.receiveShadow = true;

scene.add(ground);

const road = new THREE.Mesh(
  new THREE.PlaneGeometry(12, 220),
  roadMaterial
);

road.rotation.x = -Math.PI / 2;
road.position.set(0, -0.09, -75);
road.receiveShadow = true;

scene.add(road);

// Road edges

for (const x of [-5.85, 5.85]) {

  const edge = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.08, 220),
    whiteMaterial
  );

  edge.position.set(x, 0.015, -75);

  scene.add(edge);
}

// ==========================================
// 6. ROAD LANE MARKINGS
// ==========================================

const laneMarks = [];

for (const x of [-2, 2]) {

  for (let i = 0; i < 22; i++) {

    const mark = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.025, 3.5),
      whiteMaterial
    );

    mark.position.set(x, 0.025, -i * 10);

    scene.add(mark);

    laneMarks.push(mark);
  }
}

// ==========================================
// 7. PLAYER SPORTS CAR
// ==========================================

const car = new THREE.Group();

scene.add(car);

function addCarPart(
  parent,
  geometry,
  material,
  x,
  y,
  z
) {

  const mesh = new THREE.Mesh(geometry, material);

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  parent.add(mesh);

  return mesh;
}

// Main body

addCarPart(
  car,
  new THREE.BoxGeometry(1.9, 0.55, 3.7),
  redPaint,
  0, 0.75, 0
);

// Front hood

addCarPart(
  car,
  new THREE.BoxGeometry(1.8, 0.18, 1.15),
  redPaint,
  0, 1.02, -1.05
);

// Cabin

addCarPart(
  car,
  new THREE.BoxGeometry(1.5, 0.72, 1.8),
  glassMaterial,
  0, 1.34, 0.25
);

// Roof

addCarPart(
  car,
  new THREE.BoxGeometry(1.55, 0.12, 1.65),
  blackPaint,
  0, 1.72, 0.25
);

// Rear spoiler

addCarPart(
  car,
  new THREE.BoxGeometry(2.1, 0.10, 0.32),
  blackPaint,
  0, 1.34, 1.75
);

// Wheels

const wheels = [];

for (const x of [-1.02, 1.02]) {

  for (const z of [-1.2, 1.2]) {

    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(
        0.42, 0.42, 0.25, 24
      ),
      tireMaterial
    );

    wheel.rotation.z = Math.PI / 2;

    wheel.position.set(x, 0.45, z);

    wheel.castShadow = true;

    car.add(wheel);

    wheels.push(wheel);
  }
}

// Headlights

for (const x of [-0.65, 0.65]) {

  addCarPart(
    car,
    new THREE.BoxGeometry(0.42, 0.14, 0.08),
    new THREE.MeshBasicMaterial({
      color: 0xfff5c4
    }),
    x, 0.96, -1.88
  );
}

car.position.set(0, 0, 4);

// ==========================================
// 8. TREES
// ==========================================

const trees = [];

function createTree(x, z) {

  const tree = new THREE.Group();

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.13, 0.2, 1.8, 8
    ),
    new THREE.MeshStandardMaterial({
      color: 0x704326
    })
  );

  trunk.position.y = 0.9;

  tree.add(trunk);

  const leaves = new THREE.Mesh(
    new THREE.ConeGeometry(1.05, 3, 8),
    new THREE.MeshStandardMaterial({
      color: 0x176b32
    })
  );

  leaves.position.y = 2.8;

  tree.add(leaves);

  tree.position.set(x, 0, z);

  scene.add(tree);

  trees.push(tree);
}

for (let i = 0; i < 24; i++) {

  createTree(-9 - Math.random() * 4, -i * 9);

  createTree(9 + Math.random() * 4, -i * 9);
}

// ==========================================
// 9. BUILDINGS
// ==========================================

const buildings = [];

for (let i = 0; i < 12; i++) {

  const height = 5 + Math.random() * 10;

  const building = new THREE.Mesh(
    new THREE.BoxGeometry(
      3 + Math.random() * 3,
      height,
      4
    ),
    new THREE.MeshStandardMaterial({
      color: new THREE.Color().setHSL(
        Math.random(),
        0.22,
        0.55
      )
    })
  );

  building.position.set(
    Math.random() > 0.5 ? -18 : 18,
    height / 2,
    -i * 17
  );

  scene.add(building);

  buildings.push(building);
}

// ==========================================
// 10. TRAFFIC SYSTEM
// ==========================================

const trafficCars = [];

const trafficColors = [
  0x2266ff,
  0xffcc00,
  0xffffff,
  0x22aa66,
  0x9900cc
];

const lanes = [-4, 0, 4];

function createTrafficCar(z, lane) {

  const traffic = new THREE.Group();

  const paint = new THREE.MeshStandardMaterial({
    color: trafficColors[
      Math.floor(Math.random() * trafficColors.length)
    ],
    metalness: 0.35,
    roughness: 0.35
  });

  // Body

  addCarPart(
    traffic,
    new THREE.BoxGeometry(1.8, 0.7, 3.4),
    paint,
    0, 0.65, 0
  );

  // Cabin

  addCarPart(
    traffic,
    new THREE.BoxGeometry(1.4, 0.65, 1.7),
    glassMaterial,
    0, 1.18, 0.1
  );

  // Wheels

  for (const x of [-0.95, 0.95]) {

    for (const wz of [-1, 1]) {

      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(
          0.34, 0.34, 0.2, 16
        ),
        tireMaterial
      );

      wheel.rotation.z = Math.PI / 2;

      wheel.position.set(x, 0.36, wz);

      traffic.add(wheel);
    }
  }

  traffic.position.set(lane, 0, z);

  scene.add(traffic);

  trafficCars.push(traffic);
}

// Create traffic

for (let i = 0; i < 7; i++) {

  createTrafficCar(
    -35 - i * 30,
    lanes[i % 3]
  );
}

// ==========================================
// 11. GAME VARIABLES
// ==========================================

const keys = {};

let speed = 0;
let targetX = 0;

let distance = 0;

let nitro = 100;

let collisionCooldown = 0;
let crashFlash = 0;

let bestScore = Number(
  localStorage.getItem('gestureBestScore') || 0
);

// ==========================================
// 12. KEYBOARD CONTROLS
// ==========================================

window.addEventListener('keydown', (event) => {

  const key = event.key.toLowerCase();

  keys[key] = true;

  if (
    [
      'arrowup',
      'arrowdown',
      'arrowleft',
      'arrowright',
      ' '
    ].includes(key)
  ) {
    event.preventDefault();
  }
});

window.addEventListener('keyup', (event) => {

  keys[event.key.toLowerCase()] = false;

});

window.addEventListener('blur', () => {

  for (const key of Object.keys(keys)) {
    keys[key] = false;
  }

});

// ==========================================
// 13. GAME DASHBOARD
// ==========================================

const dashboard = document.createElement('div');

dashboard.id = 'dashboard';

dashboard.innerHTML = `
  <div class="game-title">
    GESTURE <span>RACER</span>
  </div>

  <div class="speed-box">
    <div class="speed-label">SPEED</div>

    <div class="speed-value">
      <span id="speed">0</span>
      <small>KM/H</small>
    </div>
  </div>

  <div class="score-box">
    DISTANCE: <span id="distance">0</span> M
    <br>
    BEST: <span id="best">0</span> M
  </div>

  <div class="nitro-box">
    <b>NITRO BOOST</b>

    <div class="nitro-track">
      <div id="nitro-fill"></div>
    </div>

    <small>HOLD SHIFT TO BOOST</small>
  </div>

  <div class="controls-info">
    <b>KEYBOARD CONTROLS</b>
    <br>
    W / UP : Accelerate
    <br>
    S / DOWN : Brake
    <br>
    A / LEFT : Turn Left
    <br>
    D / RIGHT : Turn Right
    <br>
    SHIFT : Nitro
  </div>

  <div id="status">GAME READY</div>
`;

document.body.appendChild(dashboard);

 // ==========================================
 // WEBCAM CONTROL PANEL
 // ==========================================

const cameraPanel = document.createElement('div');

cameraPanel.id = 'camera-panel';

cameraPanel.innerHTML = `
  <video
    id="hand-video"
    autoplay
    playsinline
    muted
  ></video>

  <div id="camera-status">
    CAMERA NOT STARTED
  </div>

  <div id="gesture-status">
    NO HAND DETECTED
  </div>

  <button id="camera-start">
    START HAND CONTROL
  </button>

  <button id="camera-stop">
    STOP CAMERA
  </button>
`;

document.body.appendChild(cameraPanel);

const cameraStatus =
  document.getElementById('camera-status');

const gestureStatus =
  document.getElementById('gesture-status');

const startCameraButton =
  document.getElementById('camera-start');

const stopCameraButton =
  document.getElementById('camera-stop');

let gestureMode = false;

let gestureThrottle = false;
let gestureBrake = false;
let gestureNitro = false;

let gestureSteer = 0;

let smoothedHandX = 0.5;

startCameraButton.addEventListener('click', async () => {

  startCameraButton.disabled = true;
  cameraStatus.textContent = 'STARTING CAMERA...';

  try {

    await startHandTracking((data) => {

      if (!data.detected) {

        gestureThrottle = false;
        gestureBrake = false;
        gestureNitro = false;

        gestureStatus.textContent = 'NO HAND DETECTED';

        // Keep the previous steering position.
        return;
      }

      gestureMode = true;

      smoothedHandX =
        smoothedHandX * 0.7 + data.handX * 0.3;

      // Gesture steering
      if (smoothedHandX < 0.42) {
        gestureSteer = -1;
      } else if (smoothedHandX > 0.58) {
        gestureSteer = 1;
      } else {
        gestureSteer = 0;
      }

      gestureThrottle = data.gesture === 'ACCELERATE';
      gestureBrake = data.gesture === 'BRAKE';
      gestureNitro = data.gesture === 'NITRO';

      gestureStatus.textContent = data.gesture;

    });

    gestureMode = true;
    
    cameraStatus.textContent = 'CAMERA CONNECTED';

  } catch (error) {

    cameraStatus.textContent = 'CAMERA ERROR';

    console.error(error);

    alert(
      'Could not start webcam. Please check camera permission and try again.'
    );

    startCameraButton.disabled = false;
  }

});

stopCameraButton.addEventListener('click', () => {

  stopHandTracking();

  gestureMode = false;

  gestureThrottle = false;
  gestureBrake = false;
  gestureNitro = false;
  gestureSteer = 0;

  cameraStatus.textContent = 'CAMERA STOPPED';
  gestureStatus.textContent = 'NO HAND DETECTED';

  startCameraButton.disabled = false;

});


// HUD elements

const speedElement = document.getElementById('speed');
const distanceElement = document.getElementById('distance');
const bestElement = document.getElementById('best');
const nitroFill = document.getElementById('nitro-fill');
const statusElement = document.getElementById('status');

bestElement.textContent = bestScore;

// ==========================================
// 14. TRAFFIC RECYCLING
// ==========================================

function recycleTraffic(traffic) {

  traffic.position.z = -150 - Math.random() * 65;

  traffic.position.x =
    lanes[Math.floor(Math.random() * lanes.length)];

}

// ==========================================
// 15. GAME ANIMATION
// ==========================================

const clock = new THREE.Clock();

function animate() {

  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

 
  // ========================================
  // GESTURE + KEYBOARD ACCELERATION
  // ========================================

  const accelerate =
    gestureMode
      ? gestureThrottle
      : (keys['w'] || keys['arrowup']);

  const brake =
    gestureMode
      ? gestureBrake
      : (keys['s'] || keys['arrowdown']);

  const nitroActive =
    gestureMode
      ? gestureNitro && nitro > 0 && speed > 0
      : keys['shift'] && nitro > 0 && speed > 0;

  if (accelerate) {
    speed += 48 * delta;
  } else {
    speed -= 10 * delta;
  }

  if (brake) {
    speed -= 95 * delta;
  }

  if (nitroActive) {
    speed += 95 * delta;
    nitro -= 28 * delta;
  } else {
    nitro += 9 * delta;
  }

  nitro = THREE.MathUtils.clamp(nitro, 0, 100);

  speed = THREE.MathUtils.clamp(
    speed,
    0,
    nitroActive ? 220 : 180
  );

 
  // ========================================
  // GESTURE + KEYBOARD STEERING
  // ========================================

  if (gestureMode) {

    targetX += gestureSteer * 5.5 * delta;

  } else {

    if (keys['a'] || keys['arrowleft']) {
      targetX -= 5.5 * delta;
    }

    if (keys['d'] || keys['arrowright']) {
      targetX += 5.5 * delta;
    }

  }

  targetX = THREE.MathUtils.clamp(
    targetX,
    -4.5,
    4.5
  );

  car.position.x = THREE.MathUtils.lerp(
    car.position.x,
    targetX,
    Math.min(1, 9 * delta)
  );

  // WHEEL ROTATION

  wheels.forEach(wheel => {

    wheel.rotation.x += speed * delta * 0.012;

  });

  // ROAD MOVEMENT

  const movement = speed * delta * 0.12;

  laneMarks.forEach(mark => {

    mark.position.z += movement;

    if (mark.position.z > 12) {
      mark.position.z -= 220;
    }

  });

  // TREE MOVEMENT

  trees.forEach(tree => {

    tree.position.z += movement;

    if (tree.position.z > 18) {
      tree.position.z -= 216;
    }

  });

  // BUILDING MOVEMENT

  buildings.forEach(building => {

    building.position.z += movement;

    if (building.position.z > 18) {
      building.position.z -= 204;
    }

  });

  // ========================================
  // TRAFFIC MOVEMENT
  // ========================================

  trafficCars.forEach(traffic => {

    traffic.position.z += movement * 0.9;

    // COLLISION DETECTION

    const closeEnoughZ =
      Math.abs(
        traffic.position.z - car.position.z
      ) < 2.65;

    const closeEnoughX =
      Math.abs(
        traffic.position.x - car.position.x
      ) < 1.65;

    if (
      collisionCooldown <= 0 &&
      closeEnoughZ &&
      closeEnoughX &&
      speed > 8
    ) {

      speed = 0;

      collisionCooldown = 1.4;

      crashFlash = 0.35;

      statusElement.textContent =
        'CRASH! WATCH THE ROAD';

      recycleTraffic(traffic);

    }

    // RECYCLE TRAFFIC

    if (traffic.position.z > 14) {

      recycleTraffic(traffic);

    }

  });

  collisionCooldown = Math.max(
    0,
    collisionCooldown - delta
  );

  crashFlash = Math.max(
    0,
    crashFlash - delta
  );

  // ========================================
  // DISTANCE AND BEST SCORE
  // ========================================

  distance += speed * delta * 0.15;

  const score = Math.floor(distance);

  if (score > bestScore) {

    bestScore = score;

    localStorage.setItem(
      'gestureBestScore',
      String(bestScore)
    );

  }

  // ========================================
  // CAMERA FOLLOW
  // ========================================

  camera.position.x = THREE.MathUtils.lerp(
    camera.position.x,
    car.position.x * 0.32,
    4 * delta
  );

  camera.lookAt(
    car.position.x * 0.25,
    1,
    -7
  );

  // ========================================
  // UPDATE DASHBOARD
  // ========================================

  speedElement.textContent = Math.round(speed);

  distanceElement.textContent = score;

  bestElement.textContent = bestScore;

  nitroFill.style.width = nitro + '%';

  nitroFill.style.background = nitroActive
    ? 'linear-gradient(90deg, #ff8c00, #fff000)'
    : 'linear-gradient(90deg, #007bff, #00eaff)';

  if (crashFlash <= 0) {

    statusElement.textContent =
      nitroActive
        ? 'NITRO ACTIVE'
        : speed > 1
          ? 'RACING...'
          : 'GAME READY';

  }

  renderer.render(scene, camera);

}

// START GAME

animate();

// ==========================================
// 16. WINDOW RESIZE
// ==========================================

window.addEventListener('resize', () => {

  camera.aspect =
    window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );

});
