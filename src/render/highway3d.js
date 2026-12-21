import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const COLORS = [0x20ed62, 0xff365d, 0xffd629, 0x229dff, 0xff8a28];
export function createHighway(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070914);
  scene.fog = new THREE.Fog(0x070914, 18, 60);
  const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 7.2, 12.2);
  camera.lookAt(0, 0, -8);
  scene.add(new THREE.HemisphereLight(0x9bbcff, 0x14091d, 1.7));
  const key = new THREE.DirectionalLight(0xffffff, 2.1); key.position.set(-5, 10, 6); scene.add(key);
  const pink = new THREE.PointLight(0xff2c91, 18, 20); pink.position.set(-6, 4, -8); scene.add(pink);
  const blue = new THREE.PointLight(0x00aaff, 20, 22); blue.position.set(6, 4, -12); scene.add(blue);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(10, 52), new THREE.MeshStandardMaterial({ color: 0x101526, roughness: 0.82, metalness: 0.18 }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, -0.08, -13); scene.add(road);
  const edgeMat = new THREE.MeshBasicMaterial({ color: 0x00c8ff });
  for (const x of [-5.04, 5.04]) { const edge = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, 52), edgeMat); edge.position.set(x, 0, -13); scene.add(edge); }
  for (let i = 1; i < 5; i++) { const line = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 52), new THREE.MeshBasicMaterial({ color: 0x68708b, transparent: true, opacity: 0.55 })); line.position.set(-5 + i * 2, 0.005, -13); scene.add(line); }
  const HIT_Z = 0.4;
  const hitLine = new THREE.Mesh(new THREE.BoxGeometry(10.1, 0.09, 0.22), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  hitLine.position.set(0, 0.08, HIT_Z); scene.add(hitLine);
  const hitGlow = new THREE.PointLight(0x8beaff, 25, 15); hitGlow.position.set(0, 1.5, HIT_Z - 0.4); scene.add(hitGlow);
  const noteGeometry = new THREE.CylinderGeometry(0.62, 0.62, 0.22, 32);
  noteGeometry.rotateX(Math.PI / 2);
  const noteMaterials = COLORS.map(color => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.95, metalness: 0.28, roughness: 0.2 }));
  const rimGeometry = new THREE.TorusGeometry(0.52, 0.055, 8, 32);
  const rimMaterials = COLORS.map(color => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
  const baseMaterial = new THREE.MeshStandardMaterial({ color: 0x10131c, metalness: 0.85, roughness: 0.24 });
  const tailMaterials = COLORS.map(color => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.76 }));
  const notes = [];
  function setChart(events) {
    for (const item of notes) { scene.remove(item.mesh); if (item.tail) scene.remove(item.tail); }
    notes.length = 0;
    events.forEach((event, eventIndex) => event.lanes.forEach(lane => {
      const mesh = new THREE.Group();
      const base = new THREE.Mesh(noteGeometry, baseMaterial);
      base.scale.set(1.08, 1.08, 1.08);
      const face = new THREE.Mesh(noteGeometry, noteMaterials[lane]);
      face.scale.set(0.88, 0.88, 0.88);
      face.position.z = 0.035;
      const rim = new THREE.Mesh(rimGeometry, rimMaterials[lane]);
      rim.position.z = 0.145;
      mesh.add(base, face, rim);
      mesh.position.set(-4 + lane * 2, 0.24, 20); scene.add(mesh);
      let tail = null;
      if (event.duration > 0) { tail = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.075, 1), tailMaterials[lane]); scene.add(tail); }
      notes.push({ eventIndex, mesh, tail, lane, time: event.time, duration: event.duration || 0, state: 'pending' });
    }));
  }
  function setEventState(eventIndex, state) {
    for (const item of notes) if (item.eventIndex === eventIndex) {
      item.state = state;
      if (state === 'hit') { item.mesh.visible = false; if (item.tail) item.tail.visible = false; }
      if (state === 'missed') { item.mesh.material = missMaterial; }
    }
  }
  const missMaterial = new THREE.MeshStandardMaterial({ color: 0x777777, emissive: 0x222222, transparent: true, opacity: 0.55 });
  function update(songTime, approachSeconds = 3.2, speed = 1) {
    for (const item of notes) {
      if (item.state === 'hit') continue;
      const remaining = item.time - songTime;
      const z = HIT_Z - (remaining / (approachSeconds / speed)) * 24;
      item.mesh.position.z = z;
      item.mesh.visible = remaining > -0.28 && remaining < approachSeconds / speed + 0.5;
      if (item.tail) {
        const tailLength = item.duration / (approachSeconds / speed) * 24;
        item.tail.position.set(item.mesh.position.x, 0.12, z - tailLength / 2);
        item.tail.scale.z = Math.max(0.2, tailLength);
        item.tail.visible = item.mesh.visible && item.state === 'pending';
      }
    }
    renderer.render(scene, camera);
  }
  function resize() {
    const width = window.innerWidth, height = window.innerHeight;
    camera.aspect = width / height; camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
  }
  window.addEventListener('resize', resize);
  function dispose() {
    window.removeEventListener('resize', resize);
    renderer.dispose();
    road.geometry.dispose(); road.material.dispose(); noteGeometry.dispose(); rimGeometry.dispose();
    noteMaterials.forEach(m => m.dispose()); tailMaterials.forEach(m => m.dispose());
  }
  return { setChart, setEventState, update, dispose, notes };
}
