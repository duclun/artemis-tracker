# Artemis II Tracker — Visual Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade `artemis-tracker/index.html` to a cinematic/realistic look with PBR Earth & Moon, cloud layer, atmosphere glow, improved Orion capsule, reentry plasma effect, fading trail, and star field.

**Architecture:** All changes are surgical edits to a single `index.html` file. No new files. Textures loaded from Solar System Scope CDN. Each task is independent and commits cleanly. Tasks build on each other in order — do not reorder.

**Tech Stack:** Three.js r0.164.1 (CDN), `MeshStandardMaterial` PBR, `PointsMaterial` for stars, `THREE.AdditiveBlending` for glow effects, `THREE.Clock` for reentry pulse timing.

---

## File Map

| File | Role |
|------|------|
| `artemis-tracker/index.html` | Single source of truth — all changes here |

---

## Task 1: Cleanup, Ambient Light, Pixel Ratio Cap

**Files:**
- Modify: `artemis-tracker/index.html`

- [ ] **Step 1: Remove dead code**

Find and delete these two lines:

```js
// DELETE this line (currently near moonAngle setup):
const moonPos = new THREE.Vector3(moonX, moonY, moonZ);

// CHANGE this line (near bottom of script, before animate()):
const horizonsIntervalId = setInterval(fetchLiveOrionData, 60000);
// TO:
setInterval(fetchLiveOrionData, 60000);
```

- [ ] **Step 2: Add ambient light and pixel ratio cap**

After `renderer.setSize(window.innerWidth, window.innerHeight);` add:

```js
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
```

After `scene.add(earth);` (or anywhere before `animate()`), add:

```js
const ambientLight = new THREE.AmbientLight(0x111122, 0.3);
scene.add(ambientLight);
```

- [ ] **Step 3: Visual verification**

Serve and open in browser. The dark side of Earth/Moon should now have a faint deep-blue fill instead of pure black. No console errors.

- [ ] **Step 4: Commit**

```bash
git add artemis-tracker/index.html
git commit -m "fix: ambient light, pixel ratio cap, remove dead code"
```

---

## Task 2: Star Field

**Files:**
- Modify: `artemis-tracker/index.html`

- [ ] **Step 1: Add star field geometry**

After `scene.add(ambientLight);`, add:

```js
// Star field
const starGeo = new THREE.BufferGeometry();
const starPositions = new Float32Array(8000 * 3);
for (let i = 0; i < 8000; i++) {
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  const r = 800;
  starPositions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
  starPositions[i * 3 + 1] = r * Math.cos(phi);
  starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.4, sizeAttenuation: true });
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);
```

- [ ] **Step 2: Visual verification**

Open in browser. You should see a dense star field surrounding the scene. Stars should not flicker or interfere with Earth/Moon.

- [ ] **Step 3: Commit**

```bash
git add artemis-tracker/index.html
git commit -m "feat: add 8000-point star field"
```

---

## Task 3: Earth PBR Textures

**Files:**
- Modify: `artemis-tracker/index.html`

- [ ] **Step 1: Replace Earth material**

Find the entire `earthMat` declaration (currently uses threejs.org texture URLs) and replace it:

```js
const earthMat = new THREE.MeshStandardMaterial({
  map: new THREE.TextureLoader().load('https://www.solarsystemscope.com/textures/download/2k_earth_daymap.jpg'),
  normalMap: new THREE.TextureLoader().load('https://www.solarsystemscope.com/textures/download/2k_earth_normal_map.jpg'),
  normalScale: new THREE.Vector2(2, 2),
  emissiveMap: new THREE.TextureLoader().load('https://www.solarsystemscope.com/textures/download/2k_earth_nightmap.jpg'),
  emissive: new THREE.Color(0x886644),
  emissiveIntensity: 0.5,
  roughness: 0.8,
  metalness: 0.0,
});
```

- [ ] **Step 2: Visual verification**

Open in browser. Earth should show:
- Realistic day-side landmass and ocean colors
- Terrain relief (mountains/valleys visible at grazing angles)
- Warm city light glow on the night side

If textures 404, check the solarsystemscope URL format — try `https://www.solarsystemscope.com/textures/download/full/2k_earth_daymap.jpg` as fallback.

- [ ] **Step 3: Commit**

```bash
git add artemis-tracker/index.html
git commit -m "feat: upgrade Earth to PBR with normal map and night lights"
```

---

## Task 4: Cloud Layer and Atmosphere Glow

**Files:**
- Modify: `artemis-tracker/index.html`

- [ ] **Step 1: Add cloud sphere**

After `scene.add(earth);`, add:

```js
// Cloud layer
const cloudGeo = new THREE.SphereGeometry(earthRadius + 0.05, 64, 64);
const cloudMat = new THREE.MeshStandardMaterial({
  map: new THREE.TextureLoader().load('https://www.solarsystemscope.com/textures/download/2k_earth_clouds.jpg'),
  transparent: true,
  opacity: 0.4,
  depthWrite: false,
});
const clouds = new THREE.Mesh(cloudGeo, cloudMat);
scene.add(clouds);

// Atmosphere glow
const atmosGeo = new THREE.SphereGeometry(earthRadius * 1.05, 64, 64);
const atmosMat = new THREE.MeshBasicMaterial({
  color: 0x4488ff,
  transparent: true,
  opacity: 0.12,
  side: THREE.BackSide,
  depthWrite: false,
});
const atmosphere = new THREE.Mesh(atmosGeo, atmosMat);
scene.add(atmosphere);
```

- [ ] **Step 2: Rotate clouds in animate loop**

Inside `animate()`, alongside `earth.rotation.y += 0.0005;`, add:

```js
clouds.rotation.y += 0.00007;
```

- [ ] **Step 3: Visual verification**

Open in browser. You should see:
- Semi-transparent white cloud patterns rotating slightly slower than Earth
- A soft blue halo ring visible when viewing Earth from the side or at an angle (atmosphere)

- [ ] **Step 4: Commit**

```bash
git add artemis-tracker/index.html
git commit -m "feat: add cloud layer and atmosphere glow to Earth"
```

---

## Task 5: Moon Texture Upgrade

**Files:**
- Modify: `artemis-tracker/index.html`

- [ ] **Step 1: Replace Moon material**

Find the `moonMat` declaration and replace it:

```js
const moonMat = new THREE.MeshStandardMaterial({
  map: new THREE.TextureLoader().load('https://www.solarsystemscope.com/textures/download/2k_moon.jpg'),
  normalMap: new THREE.TextureLoader().load('https://www.solarsystemscope.com/textures/download/2k_moon_normal_map.jpg'),
  normalScale: new THREE.Vector2(1.5, 1.5),
  roughness: 0.95,
  metalness: 0,
});
```

Note: If `2k_moon_normal_map.jpg` 404s (Solar System Scope may not host it), remove the `normalMap` and `normalScale` lines — the color texture alone is a major upgrade.

- [ ] **Step 2: Visual verification**

Open in browser. Moon should show realistic crater-pocked grey surface with visible relief on lit edges.

- [ ] **Step 3: Commit**

```bash
git add artemis-tracker/index.html
git commit -m "feat: upgrade Moon to 2K texture with normal map"
```

---

## Task 6: Orion Material Tuning

**Files:**
- Modify: `artemis-tracker/index.html`

- [ ] **Step 1: Retune Command Module and Service Module materials**

Find the `cmMat` and `smMat` declarations and replace them:

```js
// Command Module — warm gold-grey metallic
const cmMat = new THREE.MeshStandardMaterial({ color: 0xd4b483, metalness: 0.5, roughness: 0.25 });

// Service Module — brushed aluminium
const smMat = new THREE.MeshStandardMaterial({ color: 0x8899aa, metalness: 0.8, roughness: 0.2 });
```

- [ ] **Step 2: Retune solar panel material**

Find the `panelMat` declaration and replace it:

```js
// Solar panels — iridescent deep blue PBR
const panelMat = new THREE.MeshStandardMaterial({ color: 0x1a3a6a, metalness: 0.8, roughness: 0.1 });
```

This `panelMat` is used for both `panelL` and the cloned `panelR`, so updating it once covers both panels.

- [ ] **Step 3: Visual verification**

Open in browser and zoom in on Orion. Solar panels should have a deep blue sheen that shifts with lighting. CM should look less toy-gold and more metallic.

- [ ] **Step 4: Commit**

```bash
git add artemis-tracker/index.html
git commit -m "feat: upgrade Orion capsule PBR materials"
```

---

## Task 7: Orion Geometry Additions

**Files:**
- Modify: `artemis-tracker/index.html`

- [ ] **Step 1: Add heat shield disc**

After `orionGroup.add(sm);`, add:

```js
// Heat shield — flat charcoal disc at base of Command Module
const heatShieldGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.04, 16);
const heatShieldMat = new THREE.MeshStandardMaterial({ color: 0x2a1a0a, metalness: 0.1, roughness: 0.95 });
const heatShield = new THREE.Mesh(heatShieldGeo, heatShieldMat);
heatShield.position.set(0, 0.22, 0);
orionGroup.add(heatShield);
```

- [ ] **Step 2: Add thruster nozzles**

After the heat shield block, add:

```js
// Thruster nozzles x4 around Service Module base
const nozzleGeo = new THREE.ConeGeometry(0.04, 0.08, 8);
const nozzleMat = new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.9, roughness: 0.15 });
[
  [0.18, -0.2, 0],
  [-0.18, -0.2, 0],
  [0, -0.2, 0.18],
  [0, -0.2, -0.18],
].forEach(([x, y, z]) => {
  const nozzle = new THREE.Mesh(nozzleGeo, nozzleMat);
  nozzle.position.set(x, y, z);
  nozzle.rotation.z = Math.PI;
  orionGroup.add(nozzle);
});
```

- [ ] **Step 3: Visual verification**

Zoom in on Orion. You should see a dark disc at the base of the cone (heat shield) and four small dark cones pointing away from the service module.

- [ ] **Step 4: Commit**

```bash
git add artemis-tracker/index.html
git commit -m "feat: add Orion heat shield and thruster nozzle geometry"
```

---

## Task 8: Reentry Plasma Effect

**Files:**
- Modify: `artemis-tracker/index.html`

- [ ] **Step 1: Add THREE.Clock and return phase from computeOrionPosition**

After the `const controls = ...` line, add:

```js
const clock = new THREE.Clock();
```

In `computeOrionPosition()`, change the final `return` statement from:

```js
return { pos, vel };
```

to:

```js
return { pos, vel, phase };
```

In `animate()`, change:

```js
const result = computeOrionPosition();
```

to:

```js
const { pos: orionPos, vel: orionVel, phase: currentPhase } = computeOrionPosition();
```

Then update all references to `result.pos` → `orionPos` in the animate loop. There are two: `orionGroup.position.copy(result.pos)` and `prevOrionPos = result.pos.clone()`. Change both.

- [ ] **Step 2: Add reentry halo mesh**

After `orionGroup.add(orionLight);`, add:

```js
// Reentry plasma halo
const reentryHaloGeo = new THREE.SphereGeometry(0.38, 16, 16);
const reentryHaloMat = new THREE.MeshBasicMaterial({
  color: 0xff6600,
  transparent: true,
  opacity: 0,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const reentryHalo = new THREE.Mesh(reentryHaloGeo, reentryHaloMat);
orionGroup.add(reentryHalo);
```

- [ ] **Step 3: Add reentry logic in animate loop**

Inside `animate()`, after the `orionGroup.position.copy(orionPos)` line, add:

```js
// Reentry plasma effect
const t = clock.getElapsedTime();
if (currentPhase === 'Reentry') {
  orionLight.color.setHex(0xff4400);
  orionLight.intensity = 3.0 + Math.sin(t * 8) * 1.5;
  reentryHaloMat.opacity = 0.35 + Math.sin(t * 8) * 0.1;
} else {
  orionLight.color.setHex(0xaaddff);
  orionLight.intensity = 1.5;
  reentryHaloMat.opacity = 0;
}
```

- [ ] **Step 4: Visual verification**

The sim cycles every ~10 minutes of real time (10 days at 3600x speed). To test reentry immediately, temporarily change `getMET()` to return a value past `MISSION.reentry`:

```js
// Temporary test: comment out after verification
// const testMET = MISSION.reentry + 1000; // use this in computeOrionPosition
```

Or just wait for the sim to reach the Reentry phase (MET > 240h in sim time). Watch for the orange pulsing glow around Orion when phase reads "Reentry" in the dashboard.

Revert any temporary test changes before committing.

- [ ] **Step 5: Commit**

```bash
git add artemis-tracker/index.html
git commit -m "feat: add reentry plasma effect with pulsing orange glow"
```

---

## Task 9: Fading Trail with Vertex Colors

**Files:**
- Modify: `artemis-tracker/index.html`

- [ ] **Step 1: Add color buffer to trail geometry**

Find the trail setup block (starting with `const TRAIL_MAX = 300;`) and replace the entire block up to `scene.add(trailLine);`:

```js
const TRAIL_MAX = 300;
const trailPoints = [];
const trailGeo = new THREE.BufferGeometry();
const trailPositions = new Float32Array(TRAIL_MAX * 3);
const trailColors = new Float32Array(TRAIL_MAX * 3);
trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
trailGeo.setAttribute('color', new THREE.BufferAttribute(trailColors, 3));
trailGeo.setDrawRange(0, 0);

const trailMat = new THREE.LineBasicMaterial({
  vertexColors: true,
  transparent: true,
  opacity: 0.9,
});
const trailLine = new THREE.Line(trailGeo, trailMat);
scene.add(trailLine);
```

- [ ] **Step 2: Update trail color buffer each frame**

Inside the trail update block (where positions are written), replace the position-only loop with one that also writes colors:

```js
const pts = trailPoints;
const count = pts.length;
for (let i = 0; i < count; i++) {
  trailPositions[i * 3]     = pts[i].x;
  trailPositions[i * 3 + 1] = pts[i].y;
  trailPositions[i * 3 + 2] = pts[i].z;
  const fade = count > 1 ? i / (count - 1) : 1; // 0=oldest, 1=newest
  trailColors[i * 3]     = fade * 0.27;
  trailColors[i * 3 + 1] = fade * 0.67;
  trailColors[i * 3 + 2] = fade * 1.0;
}
trailGeo.attributes.position.needsUpdate = true;
trailGeo.attributes.color.needsUpdate = true;
trailGeo.setDrawRange(0, count);
```

- [ ] **Step 3: Visual verification**

Open in browser. The trail behind Orion should graduate from invisible (oldest end) to bright blue (current position). No uniform flat-opacity line.

- [ ] **Step 4: Commit**

```bash
git add artemis-tracker/index.html
git commit -m "feat: trail vertex-color fade from transparent to blue"
```

---

## Task 10: Bloom Retune and Final Pass

**Files:**
- Modify: `artemis-tracker/index.html`

- [ ] **Step 1: Retune bloom**

Find the `UnrealBloomPass` constructor call and change the parameters:

```js
// FROM:
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.8, 0.4, 0.85);
// TO:
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.6, 0.3, 0.85);
```

- [ ] **Step 2: Final visual check**

Open on desktop and phone (via Tailscale). Verify:
- [ ] Stars visible surrounding the scene
- [ ] Earth has realistic colors, terrain relief, city lights on dark side
- [ ] Cloud layer rotates slowly, slightly offset from Earth
- [ ] Blue atmosphere halo visible at Earth's edge
- [ ] Moon has crater detail
- [ ] Orion has iridescent solar panels, heat shield disc, and thruster nozzles
- [ ] Trail fades from transparent to blue
- [ ] Bloom is not over-saturating the atmosphere glow
- [ ] Framerate on phone is acceptable (>30fps)

- [ ] **Step 3: Commit**

```bash
git add artemis-tracker/index.html
git commit -m "feat: retune bloom for new emissive materials"
```

---

## Texture URL Reference

All from Solar System Scope (free, CC-licensed):

| Texture | URL |
|---------|-----|
| Earth day | `https://www.solarsystemscope.com/textures/download/2k_earth_daymap.jpg` |
| Earth normal | `https://www.solarsystemscope.com/textures/download/2k_earth_normal_map.jpg` |
| Earth night | `https://www.solarsystemscope.com/textures/download/2k_earth_nightmap.jpg` |
| Earth clouds | `https://www.solarsystemscope.com/textures/download/2k_earth_clouds.jpg` |
| Moon | `https://www.solarsystemscope.com/textures/download/2k_moon.jpg` |
| Moon normal | `https://www.solarsystemscope.com/textures/download/2k_moon_normal_map.jpg` |

**Fallback if any URL 404s:** Try adding `/full/` before the filename:  
`https://www.solarsystemscope.com/textures/download/full/2k_earth_daymap.jpg`
