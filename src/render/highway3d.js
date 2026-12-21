import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const COLORS = [0x20ed62, 0xff365d, 0xffd629, 0x229dff, 0xff8a28];
export function createHighway(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x070914);
  scene.fog = new THREE.Fog(0x070914, 16, 58);
  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 7.5, 12.5); camera.lookAt(0, 0, -8);
  scene.add(new THREE.HemisphereLight(0x9bbcff, 0x14091d, 1.8));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-5, 10, 6); scene.add(key);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(10, 48), new THREE.MeshStandardMaterial({ color: 0x111629, roughness: 0.8, metalness: 0.15 }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, -0.08, -12); scene.add(road);
  const edgeMat = new THREE.MeshBasicMaterial({ color: 0x00baff });
  for (const x of [-5.05, 5.05]) { const edge = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, 48), edgeMat); edge.position.set(x, 0, -12); scene.add(edge); }
  for (let i = 1; i < 5; i++) { const line = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 48), new THREE.MeshBasicMaterial({ color: 0x68708b, transparent: true, opacity: 0.65 })); line.position.set(-5 + i * 2, 0.005, -12); scene.add(line); }
  const hitLine = new THREE.Mesh(new THREE.BoxGeometry(10.1, 0.09, 0.22), new THREE.MeshBasicMaterial({ color: 0xffffff })); hitLine.position.set(0, 0.08, 4.2); scene.add(hitLine);
  const glow = new THREE.PointLight(0x00aaff, 18, 18); glow.position.set(0, 2, 3); scene.add(glow);
  const noteGeometry = new THREE.CylinderGeometry(0.72, 0.72, 0.22, 6); noteGeometry.rotateX(Math.PI / 2);
  const noteMaterials = COLORS.map(color => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.55, metalness: 0.25, roughness: 0.28 }));
  const notes = []; const sustainGeometry = new THREE.BoxGeometry(0.32, 0.08, 1);
  function setChart(events) {
    for (const item of notes) { scene.remove(item.mesh); if (item.tail) scene.remove(item.tail); } notes.length = 0;
    for (const event of events) for (const lane of event.lanes) {
      const mesh = new THREE.Mesh(noteGeometry, noteMaterials[lane]); mesh.position.set(-4 + lane * 2 + 1, 0.24, 20); scene.add(mesh);
      let tail = null; if (event.duration > 0) { tail = new THREE.Mesh(sustainGeometry, new THREE.MeshBasicMaterial({ color: COLORS[lane], transparent: true, opacity: 0.8 })); scene.add(tail); }
      notes.push({ mesh, tail, lane, time: event.time, duration: event.duration || 0, hit: false });
    }
  }
  function update(songTime, approachSeconds = 3.2) {
    for (const item of notes) {
      const remaining = item.time - songTime;
      const z = 4.2 - (remaining / approachSeconds) * 24;
      item.mesh.position.z = z; item.mesh.visible = !item.hit && remaining > -0.22 && remaining < approachSeconds + 0.5;
      if (item.tail) { item.tail.position.set(item.mesh.position.x, 0.12, z - (item.duration / approachSeconds) * 12); item.tail.scale.z = Math.max(0.2, item.duration / approachSeconds * 12); item.tail.visible = item.mesh.visible; }
    }
    renderer.render(scene, camera);
  }
  function resize() { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight, false); renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); }
  window.addEventListener('resize', resize);
  function dispose() { window.removeEventListener('resize', resize); renderer.dispose(); }
  return { setChart, update, dispose, notes };
}