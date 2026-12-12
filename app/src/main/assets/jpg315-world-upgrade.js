(() => {
  "use strict";
  if (typeof THREE === "undefined" || typeof scene === "undefined" || typeof player === "undefined") {
    return;
  }

  const worldGroup = new THREE.Group();
  worldGroup.name = "JPG315_CITY_VILLAGE_WORLD";
  scene.add(worldGroup);

  function addPart(geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, shadow = true) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    if (shadow) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
    worldGroup.add(mesh);
    return mesh;
  }

  // 1. CITY ZONE (Left side: shops, multi-story buildings, street lamps)
  const cityColors = [0xd97706, 0x64748b, 0xb45309, 0x475569, 0xca8a04];
  const signColors = [0x0284c7, 0xeab308, 0x16a34a, 0xdc2626];
  const lampPoleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.5 });
  const lampBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfacc15,
    emissiveIntensity: 0.9
  });

  for (let i = 0; i < 10; i++) {
    const z = -15 - i * 19;
    const w = 10 + (i % 3) * 2.5;
    const h = 7 + ((i * 5) % 12);
    const d = 12;
    const x = -12.5 - w * 0.5;

    const bMat = new THREE.MeshStandardMaterial({
      color: cityColors[i % cityColors.length],
      roughness: 0.85
    });
    addPart(new THREE.BoxGeometry(w, h, d), bMat, x, h * 0.5, z);

    // Shop sign/awning facing the road
    const sMat = new THREE.MeshStandardMaterial({
      color: signColors[i % signColors.length],
      roughness: 0.5
    });
    addPart(new THREE.BoxGeometry(0.45, 1.1, d * 0.78), sMat, x + w * 0.5 + 0.2, 2.6, z, 0, 0, 0, false);

    // Street lamp every 2 blocks
    if (i % 2 === 0) {
      addPart(new THREE.CylinderGeometry(0.1, 0.14, 6.2, 7), lampPoleMat, -6.4, 3.1, z + 5, 0, 0, 0, false);
      addPart(new THREE.SphereGeometry(0.26, 7, 7), lampBulbMat, -5.6, 6.1, z + 5, 0, 0, 0, false);
    }
  }

  // 2. VILLAGE ZONE (Right side: village houses, sloped roofs, fields, trees)
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xe6d2b5, roughness: 0.9 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.85 });
  const fieldMat = new THREE.MeshStandardMaterial({ color: 0xc2a83e, roughness: 0.92 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.95 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x2f6f2b, roughness: 0.85 });

  for (let i = 0; i < 9; i++) {
    const z = -20 - i * 21;
    const hx = 14.5;
    addPart(new THREE.BoxGeometry(7.5, 4.2, 7.5), wallMat, hx, 2.1, z);
    addPart(new THREE.ConeGeometry(6.0, 2.5, 4), roofMat, hx, 5.45, z, 0, Math.PI / 4, 0);

    // Crop field behind village house
    addPart(new THREE.BoxGeometry(16, 0.16, 13), fieldMat, 27, 0.06, z + 3, 0, 0, 0, false);

    // Tree near edge
    const tx = 8.2;
    const tz = z + 8;
    addPart(new THREE.CylinderGeometry(0.28, 0.42, 2.6, 6), trunkMat, tx, 1.3, tz, 0, 0, 0, false);
    addPart(new THREE.DodecahedronGeometry(1.9, 0), canopyMat, tx, 3.4, tz, 0, 0, 0, false);
  }

  // 3. AI TRAFFIC VEHICLES on the road
  const trafficCars = [];
  const trafficPalette = [0xf59e0b, 0x10b981, 0xef4444, 0xe2e8f0, 0x6366f1];

  function createTrafficVehicle(laneX, startZ, speed, colorHex) {
    const grp = new THREE.Group();
    grp.position.set(laneX, 0, startZ);

    const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45 });
    const cabinMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.8 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.55, 2.9), bodyMat);
    body.position.y = 0.62;
    body.castShadow = true;
    grp.add(body);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.55, 1.35), cabinMat);
    cabin.position.set(0, 1.12, -0.2);
    grp.add(cabin);

    for (const wx of [-0.82, 0.82]) {
      for (const wz of [-0.95, 0.95]) {
        const wMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 10), wheelMat);
        wMesh.rotation.z = Math.PI / 2;
        wMesh.position.set(wx, 0.34, wz);
        grp.add(wMesh);
      }
    }

    worldGroup.add(grp);
    return { group: grp, laneX, baseSpeed: speed };
  }

  const initialTraffic = [
    createTrafficVehicle(-2.6, -35, 9, trafficPalette[0]),
    createTrafficVehicle(2.6, -70, 11, trafficPalette[1]),
    createTrafficVehicle(-2.6, -115, 8.5, trafficPalette[2]),
    createTrafficVehicle(2.6, -155, 10, trafficPalette[3]),
    createTrafficVehicle(-2.6, -185, 9.5, trafficPalette[4])
  ];
  trafficCars.push(...initialTraffic);

  // 4. CHECKPOINT MISSIONS (City -> Village Market -> Return)
  const missions = [
    { label: "MISSION 1: REACH VILLAGE MARKET", x: 2.5, z: -120 },
    { label: "MISSION 2: CITY TO VILLAGE CHECKPOINT", x: -2.2, z: -185 },
    { label: "MISSION 3: BACK TO CITY HIGHWAY", x: 0.0, z: -45 }
  ];
  let missionIdx = 0;

  const markerRing = new THREE.Mesh(
    new THREE.RingGeometry(2.2, 3.1, 24),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
  );
  markerRing.rotation.x = -Math.PI / 2;
  markerRing.position.set(missions[0].x, 0.06, missions[0].z);
  worldGroup.add(markerRing);

  const statusEl = document.getElementById("jpg315-status");
  let lastTime = performance.now();

  function updateWorldAndTraffic(now) {
    requestAnimationFrame(updateWorldAndTraffic);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    const px = player.position.x;
    const pz = player.position.z;

    // Move traffic along road and recycle ahead/behind player
    for (let i = 0; i < trafficCars.length; i++) {
      const t = trafficCars[i];
      t.group.position.z -= t.baseSpeed * dt;

      // Soft spacing if too close to player
      const dzPlayer = Math.abs(t.group.position.z - pz);
      const dxPlayer = Math.abs(t.group.position.x - px);
      if (dzPlayer < 5.5 && dxPlayer < 2.2) {
        t.group.position.z -= t.baseSpeed * 0.4 * dt;
      }

      if (t.group.position.z < -215) {
        t.group.position.z = pz + 35 + Math.random() * 25;
      } else if (t.group.position.z > pz + 55) {
        t.group.position.z = -180 - Math.random() * 25;
      }
    }

    // Check active mission distance
    const m = missions[missionIdx];
    const dist = Math.hypot(px - m.x, pz - m.z);
    if (statusEl) {
      statusEl.textContent = `${m.label} (${Math.round(dist)}m)`;
    }

    if (dist < 5.5) {
      missionIdx = (missionIdx + 1) % missions.length;
      const nextM = missions[missionIdx];
      markerRing.position.set(nextM.x, 0.06, nextM.z);
      if (statusEl) {
        statusEl.textContent = `COMPLETED! ${nextM.label}`;
      }
    }
  }

  requestAnimationFrame(updateWorldAndTraffic);
})();
