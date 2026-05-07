/* =====================================================
   THREE.JS SCENE — setup, objects, render loop
   Exposes globals used by animations.js:
     coreGroup, cameraTarget, scene, gMat, galaxy
   ===================================================== */

const canvas = document.getElementById('three-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.setClearColor(0x000000, 0);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x02030a, 0.008);

const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 200);
camera.position.set(0, 0, 14);

/* ---------- LIGHTING ---------- */
const ambient = new THREE.AmbientLight(0x224466, 0.4);
scene.add(ambient);

const cyanLight = new THREE.PointLight(0x00e5ff, 3, 30);
cyanLight.position.set(0, 0, 5);
scene.add(cyanLight);

const violetLight = new THREE.PointLight(0xa855f7, 2, 30);
violetLight.position.set(-8, 6, 4);
scene.add(violetLight);

const magentaLight = new THREE.PointLight(0xff2d92, 1.5, 30);
magentaLight.position.set(9, -5, 3);
scene.add(magentaLight);

/* ---------- AI BRAIN / CORE ---------- */
const coreGroup = new THREE.Group();
scene.add(coreGroup);

const coreGeo = new THREE.IcosahedronGeometry(1.6, 1);
const coreMat = new THREE.MeshBasicMaterial({
  color: 0x00e5ff, wireframe: true, transparent: true, opacity: 0.85
});
const coreMesh = new THREE.Mesh(coreGeo, coreMat);
coreGroup.add(coreMesh);

const glowGeo = new THREE.SphereGeometry(1.1, 32, 32);
const glowMat = new THREE.MeshBasicMaterial({
  color: 0x4d8cff, transparent: true, opacity: 0.18,
  blending: THREE.AdditiveBlending
});
coreGroup.add(new THREE.Mesh(glowGeo, glowMat));

const shells = [];
for (let i = 0; i < 4; i++) {
  const r = 2.0 + i * 0.55;
  const g = new THREE.IcosahedronGeometry(r, 1);
  const m = new THREE.MeshBasicMaterial({
    color: i % 2 === 0 ? 0x00e5ff : 0xa855f7,
    wireframe: true, transparent: true,
    opacity: 0.22 - i * 0.04,
    blending: THREE.AdditiveBlending
  });
  const shell = new THREE.Mesh(g, m);
  shell.userData.speed = (i + 1) * 0.0018 * (i % 2 === 0 ? 1 : -1);
  shell.userData.axis  = new THREE.Vector3(
    Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5
  ).normalize();
  coreGroup.add(shell);
  shells.push(shell);
}

/* ---------- ORBITING NEURAL NODES ---------- */
const nodeGroup  = new THREE.Group();
coreGroup.add(nodeGroup);
const nodeCount = 64;
const nodes = [];
for (let i = 0; i < nodeCount; i++) {
  const r     = 3.2 + Math.random() * 2.6;
  const theta = Math.random() * Math.PI * 2;
  const phi   = Math.acos(2 * Math.random() - 1);
  const sphereGeo = new THREE.SphereGeometry(0.04 + Math.random() * 0.06, 8, 8);
  const sphereMat = new THREE.MeshBasicMaterial({
    color: Math.random() > 0.65 ? 0xff2d92 : 0x00e5ff,
    transparent: true, opacity: 0.95
  });
  const node = new THREE.Mesh(sphereGeo, sphereMat);
  node.userData = { r, theta, phi, speed: 0.0008 + Math.random() * 0.002, pulse: Math.random() * Math.PI * 2 };
  nodeGroup.add(node);
  nodes.push(node);
}

/* ---------- PARTICLE FIELD ---------- */
const particleCount = 1800;
const pGeo  = new THREE.BufferGeometry();
const pPos  = new Float32Array(particleCount * 3);
const pCol  = new Float32Array(particleCount * 3);
const pSize = new Float32Array(particleCount);
for (let i = 0; i < particleCount; i++) {
  pPos[i*3]   = (Math.random() - 0.5) * 80;
  pPos[i*3+1] = (Math.random() - 0.5) * 60;
  pPos[i*3+2] = (Math.random() - 0.5) * 80 - 10;
  const t = Math.random();
  if      (t < 0.70) { pCol[i*3]=0;    pCol[i*3+1]=0.9; pCol[i*3+2]=1.0; }
  else if (t < 0.92) { pCol[i*3]=0.66; pCol[i*3+1]=0.33; pCol[i*3+2]=0.97; }
  else               { pCol[i*3]=1.0;  pCol[i*3+1]=0.18; pCol[i*3+2]=0.57; }
  pSize[i] = Math.random() * 1.6 + 0.4;
}
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
pGeo.setAttribute('color',    new THREE.BufferAttribute(pCol, 3));
pGeo.setAttribute('aSize',    new THREE.BufferAttribute(pSize, 1));

const pMat = new THREE.PointsMaterial({
  size: 0.06, vertexColors: true,
  transparent: true, opacity: 0.85,
  blending: THREE.AdditiveBlending,
  sizeAttenuation: true, depthWrite: false
});
const particles = new THREE.Points(pGeo, pMat);
scene.add(particles);

/* ---------- DATA STREAM RINGS ---------- */
const ringGroup = new THREE.Group();
scene.add(ringGroup);
for (let i = 0; i < 3; i++) {
  const ringGeo = new THREE.TorusGeometry(5 + i * 1.2, 0.012, 8, 100);
  const ringMat = new THREE.MeshBasicMaterial({
    color: i === 0 ? 0x00e5ff : (i === 1 ? 0xa855f7 : 0x4d8cff),
    transparent: true, opacity: 0.4,
    blending: THREE.AdditiveBlending
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2 + (Math.random() - 0.5) * 0.6;
  ring.rotation.y = Math.random() * Math.PI;
  ring.userData.speed = 0.001 * (i % 2 === 0 ? 1 : -1) * (i + 1);
  ringGroup.add(ring);
}

/* ---------- NEURAL GALAXY ---------- */
const galaxyCount = 6000;
const gGeo = new THREE.BufferGeometry();
const gPos = new Float32Array(galaxyCount * 3);
const gCol = new Float32Array(galaxyCount * 3);
for (let i = 0; i < galaxyCount; i++) {
  const arm       = Math.floor(Math.random() * 3);
  const armOffset = (arm / 3) * Math.PI * 2;
  const radius    = Math.pow(Math.random(), 0.6) * 28;
  const spin      = radius * 0.18;
  const angle     = armOffset + spin + (Math.random() - 0.5) * 0.6;
  const yJitter   = (Math.random() - 0.5) * (4 - radius * 0.1);
  gPos[i*3]   = Math.cos(angle) * radius + (Math.random() - 0.5) * 1.4;
  gPos[i*3+1] = yJitter;
  gPos[i*3+2] = Math.sin(angle) * radius + (Math.random() - 0.5) * 1.4;
  const c = Math.random();
  if      (c < 0.60) { gCol[i*3]=0;  gCol[i*3+1]=.9; gCol[i*3+2]=1; }
  else if (c < 0.85) { gCol[i*3]=.6; gCol[i*3+1]=.3; gCol[i*3+2]=1; }
  else               { gCol[i*3]=1;  gCol[i*3+1]=.2; gCol[i*3+2]=.6; }
}
gGeo.setAttribute('position', new THREE.BufferAttribute(gPos, 3));
gGeo.setAttribute('color',    new THREE.BufferAttribute(gCol, 3));
const gMat = new THREE.PointsMaterial({
  size: 0.05, vertexColors: true, transparent: true, opacity: 0,
  blending: THREE.AdditiveBlending, depthWrite: false
});
const galaxy = new THREE.Points(gGeo, gMat);
galaxy.position.set(0, 0, -8);
scene.add(galaxy);

/* ---------- VOLUMETRIC FOG PLANE ---------- */
const fogPlaneGeo = new THREE.PlaneGeometry(60, 30);
const fogPlaneMat = new THREE.MeshBasicMaterial({
  color: 0x00e5ff, transparent: true, opacity: 0.05,
  blending: THREE.AdditiveBlending, depthWrite: false
});
const fogPlane = new THREE.Mesh(fogPlaneGeo, fogPlaneMat);
fogPlane.position.z = -6;
scene.add(fogPlane);

/* ---------- MOUSE PARALLAX ---------- */
let mouseX = 0, mouseY = 0;
let targetMouseX = 0, targetMouseY = 0;
window.addEventListener('mousemove', e => {
  targetMouseX = (e.clientX / innerWidth  - 0.5) * 2;
  targetMouseY = (e.clientY / innerHeight - 0.5) * 2;
});

/* Camera target — shared with animations.js via global scope */
const cameraTarget = { x: 0, y: 0, z: 14 };

/* ---------- RENDER LOOP ---------- */
const clock = new THREE.Clock();
function render() {
  const t = clock.getElapsedTime();

  mouseX += (targetMouseX - mouseX) * 0.05;
  mouseY += (targetMouseY - mouseY) * 0.05;

  coreGroup.rotation.y += 0.003;
  coreGroup.rotation.x  = Math.sin(t * 0.3) * 0.15;
  const breath = 1 + Math.sin(t * 1.4) * 0.04;
  coreMesh.scale.setScalar(breath);

  shells.forEach(s => { s.rotateOnAxis(s.userData.axis, s.userData.speed * 8); });

  nodes.forEach(n => {
    n.userData.theta += n.userData.speed;
    const r = n.userData.r;
    n.position.x = r * Math.sin(n.userData.phi) * Math.cos(n.userData.theta);
    n.position.y = r * Math.cos(n.userData.phi);
    n.position.z = r * Math.sin(n.userData.phi) * Math.sin(n.userData.theta);
    n.material.opacity = 0.6 + Math.sin(t * 2 + n.userData.pulse) * 0.4;
  });

  particles.rotation.y += 0.0004;
  pMat.opacity = 0.6 + Math.sin(t * 0.6) * 0.15;

  ringGroup.children.forEach(r => {
    r.rotation.z += r.userData.speed;
    r.rotation.x += r.userData.speed * 0.4;
  });

  galaxy.rotation.y += 0.0006;
  fogPlane.material.opacity = 0.04 + Math.sin(t * 0.3) * 0.02;

  camera.position.x += (mouseX * 0.8 - camera.position.x + cameraTarget.x) * 0.04;
  camera.position.y += (-mouseY * 0.6 - camera.position.y + cameraTarget.y) * 0.04;
  camera.position.z += (cameraTarget.z - camera.position.z) * 0.04;
  camera.lookAt(0, 0, 0);

  renderer.render(scene, camera);
  requestAnimationFrame(render);
}
render();

/* ---------- RESIZE ---------- */
window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
