
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const canvas = document.querySelector('#game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bcde5);
scene.fog = new THREE.Fog(0x9bcde5, 32, 85);

const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.1, 150);
camera.position.set(0, 8.5, 17.5);
camera.lookAt(0, 1.1, -5);

const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: !isCoarsePointer,
  powerPreference: 'high-performance'
});

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(
  Math.min(window.devicePixelRatio || 1, isCoarsePointer ? 1.25 : 1.7)
);

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

scene.add(new THREE.HemisphereLight(0xe5f6ff, 0x66733e, 2.0));

const sun = new THREE.DirectionalLight(0xffedca, 3.0);
sun.position.set(-9, 17, 8);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -25;
sun.shadow.camera.right = 25;
sun.shadow.camera.top = 25;
sun.shadow.camera.bottom = -25;
scene.add(sun);

const mat = (color, roughness = 0.85) =>
  new THREE.MeshStandardMaterial({ color, roughness });

const grassMat = mat(0x78934a);
const dirtMat = mat(0xb58b58);
const woodMat = mat(0x80502b);
const darkWoodMat = mat(0x55351f);
const skinMat = mat(0xc9875f);
const shirtMat = mat(0xd85c36);
const pantsMat = mat(0x344d70);

function box(parent, w, h, d, material, x, y, z) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    material
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function sphere(parent, r, material, x, y, z) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(r, 18, 14),
    material
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function cylinder(parent, rt, rb, h, material, x, y, z, segments = 12) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(rt, rb, h, segments),
    material
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// Ground and playing field
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(100, 100),
  grassMat
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.08;
ground.receiveShadow = true;
scene.add(ground);

const strip = new THREE.Mesh(
  new THREE.PlaneGeometry(13, 34),
  dirtMat
);
strip.rotation.x = -Math.PI / 2;
strip.position.set(0, -0.035, -3);
strip.receiveShadow = true;
scene.add(strip);

for (let z = -18; z <= 10; z += 4) {
  const mark = new THREE.Mesh(
    new THREE.BoxGeometry(12, 0.025, 0.045),
    mat(0xe7d4a6)
  );
  mark.position.set(0, 0.01, z);
  scene.add(mark);
}

// Distant hills
for (let i = 0; i < 7; i++) {
  const hill = new THREE.Mesh(
    new THREE.SphereGeometry(1, 24, 16),
    mat(i % 2 ? 0x71945d : 0x809f65)
  );
  hill.scale.set(10 + (i % 3) * 3, 3 + (i % 2), 3.5);
  hill.position.set(-28 + i * 10, 1.5, -31 - (i % 2) * 3);
  scene.add(hill);
}

// Trees
function makeTree(x, z, scale = 1) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.scale.setScalar(scale);
  scene.add(group);

  cylinder(group, 0.22, 0.34, 2.4, mat(0x68452a), 0, 1.2, 0, 8);
  sphere(group, 1.15, mat(0x477b3e), 0, 2.8, 0);
  sphere(group, 0.85, mat(0x568b43), -0.55, 3.25, 0.12);
  sphere(group, 0.85, mat(0x3e7139), 0.55, 3.25, -0.08);
}

for (let i = 0; i < 8; i++) {
  makeTree(-12 - (i % 2), -22 + i * 5, 0.8 + (i % 3) * 0.12);
  makeTree(12 + (i % 2), -22 + i * 5, 0.85);
}

// Player
const player = new THREE.Group();
player.position.set(-1.1, 0, 6.0);
scene.add(player);

sphere(player, 0.34, skinMat, 0, 2.55, 0);
sphere(player, 0.35, mat(0x30251e), 0, 2.76, -0.015)
  .scale.set(1, 0.48, 1);

cylinder(player, 0.28, 0.39, 1.05, shirtMat, 0, 1.75, 0);
cylinder(player, 0.12, 0.12, 0.22, skinMat, 0, 2.28, 0);

const leftLeg = cylinder(player, 0.13, 0.16, 0.9, pantsMat, -0.19, 0.62, 0);
const rightLeg = cylinder(player, 0.13, 0.16, 0.9, pantsMat, 0.19, 0.62, 0);

box(player, 0.34, 0.15, 0.48, darkWoodMat, -0.19, 0.12, -0.08);
box(player, 0.34, 0.15, 0.48, darkWoodMat, 0.19, 0.12, -0.08);

const leftArm = cylinder(player, 0.105, 0.13, 0.85, skinMat, -0.39, 1.86, -0.03);
leftArm.rotation.z = -0.42;

const rightArm = cylinder(player, 0.105, 0.13, 0.9, skinMat, 0.43, 1.95, -0.12);
rightArm.rotation.z = 0.55;

// Danda
const batPivot = new THREE.Group();
batPivot.position.set(0.48, 1.85, -0.12);
player.add(batPivot);

const danda = cylinder(batPivot, 0.075, 0.095, 2.15, woodMat, 0, 0, -0.83, 10);
danda.rotation.x = Math.PI / 2;
batPivot.rotation.x = -0.25;

// Gilli
const gilli = new THREE.Group();
scene.add(gilli);

const gilliBody = cylinder(gilli, 0.085, 0.085, 0.82, mat(0x9a5d2e), 0, 0, 0, 10);
gilliBody.rotation.x = Math.PI / 2;

sphere(gilli, 0.085, mat(0x70401f), 0, 0, -0.39);
sphere(gilli, 0.085, mat(0x70401f), 0, 0, 0.39);

const startGilli = new THREE.Vector3(-0.55, 0.18, 4.55);
gilli.position.copy(startGilli);

// Moving target
const target = new THREE.Group();
scene.add(target);

box(target, 1.55, 1.45, 1.25, woodMat, 0, 0.78, 0);

for (let x of [-0.48, 0.48]) {
  box(target, 0.12, 1.5, 1.34, darkWoodMat, x, 0.78, 0);
}

for (let y of [0.25, 0.72, 1.2]) {
  box(target, 1.62, 0.09, 1.34, mat(0x9b693d), 0, y, 0);
}

const targetMark = new THREE.Mesh(
  new THREE.CircleGeometry(0.28, 24),
  mat(0xe8c16a)
);
targetMark.position.set(0, 0.85, 0.64);
targetMark.castShadow = true;
target.add(targetMark);

const targetInner = new THREE.Mesh(
  new THREE.CircleGeometry(0.12, 24),
  mat(0x9e422b)
);
targetInner.position.set(0, 0.85, 0.655);
target.add(targetInner);

const targetHomeZ = -10.5;
target.position.set(0, 0, targetHomeZ);

// Aim line
const aimLineGeometry = new THREE.BufferGeometry().setFromPoints([
  new THREE.Vector3(),
  new THREE.Vector3()
]);

const aimLine = new THREE.Line(
  aimLineGeometry,
  new THREE.LineDashedMaterial({
    color: 0xffe08a,
    dashSize: 0.35,
    gapSize: 0.22
  })
);
scene.add(aimLine);

// UI and game state
const $ = (id) => document.getElementById(id);

const aimInput = $('aim');
const powerInput = $('power');

let score = 0;
let hits = 0;
let best = Number(localStorage.getItem('gilli3dBest') || 0);

let phase = 'ready';
let velocity = new THREE.Vector3();

let elapsed = 0;
let targetKnockback = 0;
let hitRegistered = false;
let targetPatrolTime = 0;

$('best').textContent = best;

function updateAimLabels() {
  $('aim-value').textContent = `${aimInput.value}°`;
  $('power-value').textContent = `${powerInput.value}%`;

  const angle = Number(aimInput.value) * Math.PI / 180;
  const start = gilli.position.clone();

  const end = start.clone().add(
    new THREE.Vector3(
      Math.sin(angle) * 4,
      0.55,
      -Math.cos(angle) * 4
    )
  );

  aimLine.geometry.setFromPoints([start, end]);
  aimLine.computeLineDistances();
  aimLine.visible = phase === 'ready';
}

aimInput.addEventListener('input', updateAimLabels);
powerInput.addEventListener('input', updateAimLabels);

// Hit function
function swing() {
  if (phase !== 'ready') return;

  phase = 'flying';
  hitRegistered = false;
  elapsed = 0;
  aimLine.visible = false;

  const angle = Number(aimInput.value) * Math.PI / 180;
  const power = Number(powerInput.value) / 100;

  const horizontalSpeed = 15.0 * (0.58 + power * 0.62);

  velocity.set(
    Math.sin(angle) * horizontalSpeed,
    5.25 + power * 1.0,
    -Math.cos(angle) * horizontalSpeed
  );

  batPivot.rotation.x = -1.35;

  $('message').textContent =
    'Gilli is flying! Track the moving target…';
}

$('hit').addEventListener('click', swing);

// Aim controls
function adjustAim(direction) {
  if (phase !== 'ready') return;

  aimInput.value = Math.max(
    -30,
    Math.min(30, Number(aimInput.value) + direction * 2)
  );

  updateAimLabels();
}

let aimHoldInterval = null;

function stopAimHold() {
  if (aimHoldInterval !== null) {
    clearInterval(aimHoldInterval);
    aimHoldInterval = null;
  }
}

function setupAimButton(id, direction) {
  const button = $(id);
  if (!button) return;

  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();

    if (phase !== 'ready') return;

    stopAimHold();
    adjustAim(direction);

    button.setPointerCapture(event.pointerId);

    aimHoldInterval = setInterval(() => {
      adjustAim(direction);
    }, 120);
  });

  button.addEventListener('pointerup', stopAimHold);
  button.addEventListener('pointercancel', stopAimHold);
  button.addEventListener('lostpointercapture', stopAimHold);
}

setupAimButton('aim-left', -1);
setupAimButton('aim-right', 1);

const touchHitButton = $('touch-hit');

if (touchHitButton) {
  touchHitButton.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    swing();
  });
}

window.addEventListener('blur', stopAimHold);

for (const id of ['aim-left', 'aim-right', 'touch-hit']) {
  const control = $(id);

  if (control) {
    control.addEventListener(
      'touchstart',
      (event) => event.preventDefault(),
      { passive: false }
    );
  }
}

// Keyboard controls
window.addEventListener('keydown', (event) => {
  if (event.code === 'Space') {
    event.preventDefault();
    swing();
  }

  if (event.code === 'ArrowLeft' && phase === 'ready') {
    aimInput.value = Math.max(-30, Number(aimInput.value) - 2);
    updateAimLabels();
  }

  if (event.code === 'ArrowRight' && phase === 'ready') {
    aimInput.value = Math.min(30, Number(aimInput.value) + 2);
    updateAimLabels();
  }
});

// Restart game
function resetRound() {
  phase = 'ready';
  hitRegistered = false;
  elapsed = 0;
  targetKnockback = 0;

  velocity.set(0, 0, 0);

  gilli.position.copy(startGilli);
  gilli.rotation.set(0, 0, 0);

  target.position.set(0, 0, targetHomeZ);
  target.rotation.set(0, 0, 0);

  batPivot.rotation.x = -0.25;
  aimLine.visible = true;

  $('distance').textContent = '—';

  $('message').textContent =
    'Aim ahead of the moving target, then press SPACE.';

  updateAimLabels();
}

$('restart').addEventListener('click', resetRound);

// Distance readout
const distanceStat = document.createElement('div');
distanceStat.className = 'distance-readout';
distanceStat.innerHTML =
  '<span>Shot distance</span><strong id="distance">—</strong>';

$('hits').parentElement.parentElement.appendChild(distanceStat);

// Animation
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.035);
  targetPatrolTime += dt;

  // Target movement
  if (targetKnockback <= 0) {
    target.position.x = Math.sin(targetPatrolTime * 1.25) * 3.0;
  } else {
    target.position.z -= targetKnockback * dt;
    targetKnockback = Math.max(0, targetKnockback - 5.5 * dt);

    target.rotation.x = THREE.MathUtils.lerp(
      target.rotation.x,
      0,
      dt * 2.5
    );
  }

  // Player idle movement
  if (phase === 'ready') {
    batPivot.rotation.x =
      -0.25 + Math.sin(targetPatrolTime * 2) * 0.035;
  }

  // Gilli flying
  if (phase === 'flying') {
    elapsed += dt;

    velocity.y -= 10.5 * dt;
    gilli.position.addScaledVector(velocity, dt);

    gilli.rotation.x += dt * 5.5;
    gilli.rotation.z += dt * 3.2;

    // Collision detection
    const dx = Math.abs(gilli.position.x - target.position.x);
    const dy = Math.abs(gilli.position.y - 0.82);
    const dz = Math.abs(gilli.position.z - target.position.z);

    if (
      !hitRegistered &&
      dx < 1.0 &&
      dy < 1.12 &&
      dz < 0.95
    ) {
      hitRegistered = true;
      phase = 'done';

      hits++;
      score += 100;

      if (score > best) {
        best = score;
        localStorage.setItem('gilli3dBest', String(best));
        $('best').textContent = best;
      }

      targetKnockback = 8.5;
      target.rotation.x = -0.12;

      $('score').textContent = score;
      $('hits').textContent = hits;

      $('message').textContent =
        'PERFECT HIT! The wooden target was pushed away! +100 points';
    }

    // Landing
    if (gilli.position.y <= 0.18 && elapsed > 0.12) {
      gilli.position.y = 0.18;

      if (!hitRegistered) {
        phase = 'done';

        $('message').textContent =
          'Missed! The target kept moving. Adjust your aim and try again.';
      }

      $('distance').textContent =
        `${Math.hypot(
          gilli.position.x - startGilli.x,
          gilli.position.z - startGilli.z
        ).toFixed(1)} m`;
    }

    // Timeout
    if (elapsed > 4.5 && phase === 'flying') {
      phase = 'done';
      $('message').textContent =
        'Shot complete. Try another round!';
    }
  }

  renderer.render(scene, camera);
}

// Responsive camera and screen
function resizeGame() {
  const width = Math.max(1, window.innerWidth);
  const height = Math.max(1, window.innerHeight);

  const isPortrait = height > width;

  camera.aspect = width / height;

  camera.fov =
    isCoarsePointer && isPortrait ? 58 : 48;

  camera.position.set(
    0,
    isCoarsePointer && isPortrait ? 11.5 : 8.5,
    isCoarsePointer && isPortrait ? 24 : 17.5
  );

  camera.lookAt(0, 1.1, -5);
  camera.updateProjectionMatrix();

  renderer.setPixelRatio(
    Math.min(
      window.devicePixelRatio || 1,
      isCoarsePointer ? 1.25 : 1.7
    )
  );

  renderer.setSize(width, height);
}

window.addEventListener('resize', resizeGame);
window.addEventListener('orientationchange', resizeGame);

if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', resizeGame);
}

// Start game
updateAimLabels();
resizeGame();
animate();


  // Camera gives a slightly cinematic view of the field.
  camera.lookAt(0, 1.1, -4.7);
  renderer.render(scene, camera);
}

resetRound();
animate();
// window.addEventListener('resize', () => {
//   camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
//   renderer.setSize(innerWidth, innerHeight);
// });

function resizeGame() {
  const width = Math.max(1, window.innerWidth);
  const height = Math.max(1, window.innerHeight);
  const portrait = height > width;

  camera.aspect = width / height;
  camera.fov = portrait ? 58 : 48;

  if (portrait) {
    camera.position.set(0, 11.5, 24);
  } else {
    camera.position.set(0, 8.5, 17.5);
  }

  camera.updateProjectionMatrix();

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, isCoarsePointer ? 1.25 : 1.7)
  );

  renderer.setSize(width, height);
}

window.addEventListener('resize', resizeGame);
window.addEventListener('orientationchange', () => {
  setTimeout(resizeGame, 150);
});

if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', resizeGame);
}

resizeGame();

