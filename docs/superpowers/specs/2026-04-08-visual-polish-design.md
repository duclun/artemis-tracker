# Artemis II Tracker — Visual Polish Design

**Date:** 2026-04-08  
**Branch:** neo-matrix-redesign  
**Scope:** Cinematic/realistic visual upgrade to `artemis-tracker/index.html`  
**Approach:** Option A — Focused Polish (single HTML file, CDN textures)

---

## Goals

Make the tracker look cinematic and realistic — NASA-quality Earth and Moon, a credible Orion capsule, and dramatic mission effects — while staying as a single self-contained `index.html` served over Tailscale to mobile.

## Out of Scope

- GLTF model loading (no reliable CDN-hosted Orion model found; revisit in future session)
- Custom GLSL shaders (kept to built-in Three.js materials)
- Multi-file project structure
- Sim speed controls, crew panel, ground track (separate features)

---

## Section 1: Earth & Moon

### Earth PBR Upgrade

Replace current single 1024px texture with full PBR set from `https://www.solarsystemscope.com/textures/` (free, CC-licensed, CDN-friendly):

| Map | Purpose |
|-----|---------|
| `earth_daymap` (4K) | Base color |
| `earth_specularmap` | Ocean specularity — seas reflect sun, land does not |
| `earth_normalmap` | Surface relief / bumpiness |

### Cloud Layer

- Separate `SphereGeometry` at `earthRadius + 0.02`
- `MeshStandardMaterial` with cloud alpha texture, `transparent: true`, `opacity: 0.85`
- Slow independent rotation: `clouds.rotation.y += 0.00007` per frame (slower than Earth)

### Atmosphere Glow

- `SphereGeometry` at `earthRadius * 1.05`
- `MeshBasicMaterial({ color: 0x4488ff, transparent: true, opacity: 0.12, side: THREE.BackSide, depthWrite: false })`
- Additive-ish look without custom shaders — faint blue halo visible from any angle

### Moon Upgrade

- Swap threejs 1024px texture for Solar System Scope 4K lunar color map
- Add lunar normal map for crater relief
- No atmosphere sphere on Moon

---

## Section 2: Orion Model & Effects

### Geometry Upgrade (Fallback PBR Model)

Enhance the existing group (`orionGroup`) with new parts and better materials:

| Part | Change |
|------|--------|
| Heat shield | Flat `CylinderGeometry` disc at CM base, `color: 0x2a1a0a`, charcoal ablative look |
| Thruster nozzles | 4 small `ConeGeometry` around SM base, dark grey metallic |
| Solar panels | Replace flat boxes with iridescent PBR: `color: 0x1a3a6a`, `metalness: 0.8`, `roughness: 0.1` |
| Command module | Tune to `metalness: 0.5`, `roughness: 0.25` — less toy-like |
| Service module | Tune to `metalness: 0.8`, `roughness: 0.2` |

### Reentry Plasma Effect

Triggered when `phase === 'Reentry'` (MET > `MISSION.reentry * 0.95`):

- Swap `orionLight` color from `0xaaddff` to `0xff4400`, increase intensity to `3.0`
- Add a small orange additive halo: `SphereGeometry(0.35)`, `MeshBasicMaterial({ color: 0xff6600, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending })`
- Pulse intensity: `orionLight.intensity = 3.0 + Math.sin(clock.getElapsedTime() * 8) * 1.5`
- Halo and light color revert to blue outside reentry phase

### Fading Trail

Replace uniform `LineBasicMaterial` with vertex-color fade:

- Add a parallel `Float32Array colorsBuffer` (TRAIL_MAX × 3) alongside `trailPositions`
- Each frame, assign colors from `(0,0,0)` at oldest point to `(0.27, 0.67, 1.0)` at newest
- `LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.8 })`
- Oldest points fade to black (invisible against space background)

---

## Section 3: Fixes & Integration

### Ambient Light

Add `AmbientLight(0x111122, 0.3)` at scene init. Currently missing — dark side of Earth/Moon is pure black. Subtle fill simulates earthshine/starlight.

### Bloom Retune

Current: `strength: 0.8, radius: 0.4, threshold: 0.85`  
New: `strength: 0.6, radius: 0.3, threshold: 0.85`  
Reason: new emissive atmosphere and reentry glow would over-bloom at current settings, especially on mobile.

### Mobile Pixel Ratio Cap

```js
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
```
Prevents 3x pixel density on modern phones from tanking framerate.

### Star Field

- `BufferGeometry` with 8000 random points distributed on sphere of radius 800
- `PointsMaterial({ color: 0xffffff, size: 0.4, sizeAttenuation: true })`
- Added once at init, static — no per-frame updates

### Dead Code Cleanup

- Remove unused `moonPos` variable (currently line 202)
- Change `const horizonsIntervalId = setInterval(...)` to `setInterval(...)` — ID never used

---

## Implementation Order

1. Dead code cleanup + ambient light + pixel ratio cap
2. Star field
3. Earth PBR textures + cloud layer + atmosphere glow
4. Moon texture + normal map
5. Orion geometry upgrade + material tuning
6. Reentry plasma effect
7. Trail vertex-color fade
8. Bloom retune + final pass

---

## Texture Sources

All from `https://www.solarsystemscope.com/textures/` — free for personal/educational use, direct CDN links work in browser:

- Earth day: `download/full/2k_earth_daymap.jpg` (using 2K for mobile balance)
- Earth specular: `download/full/2k_earth_specular_map.jpg`
- Earth normal: `download/full/2k_earth_normal_map.jpg`
- Earth clouds: `download/full/2k_earth_clouds.jpg`
- Moon: `download/full/2k_moon.jpg`
- Moon normal: `download/full/2k_moon_normal_map.jpg` (if available, else skip)
