// Read the index.html file
const fs = require('fs');
const path = './index.html';

let content = fs.readFileSync(path, 'utf8');

// Find the section to replace - from "// Orion - glass-morphic sphere with bloom" to "scene.add(orion);"
const orionStart = content.indexOf('// Orion - glass-morphic sphere with bloom');
const orionEnd = content.indexOf('scene.add(orion);') + 'scene.add(orion);'.length;

if (orionStart === -1 || orionEnd === -1) {
    console.error('Could not find Orion section');
    process.exit(1);
}

const beforeOrion = content.substring(0, orionStart);
const afterOrion = content.substring(orionEnd);

// New Orion group code
const newOrionCode = `    // Orion - capsule model with solar wings
    const orionGroup = new THREE.Group();

    // Command Module (cone)
    const cmGeo = new THREE.ConeGeometry(0.25, 0.5, 16);
    const cmMat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.6, roughness: 0.3 });
    const cm = new THREE.Mesh(cmGeo, cmMat);
    cm.position.set(0, 0.47, 0); // tip of cone up
    orionGroup.add(cm);

    // Service Module (cylinder below cone)
    const smGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.45, 16);
    const smMat = new THREE.MeshStandardMaterial({ color: 0x8899aa, metalness: 0.7, roughness: 0.3 });
    const sm = new THREE.Mesh(smGeo, smMat);
    sm.position.set(0, 0.0, 0);
    orionGroup.add(sm);

    // Solar panel left
    const panelGeo = new THREE.BoxGeometry(0.8, 0.04, 0.18);
    const panelMat = new THREE.MeshStandardMaterial({ color: 0x334477, metalness: 0.5, roughness: 0.4 });
    const panelL = new THREE.Mesh(panelGeo, panelMat);
    panelL.position.set(-0.55, 0.05, 0);
    orionGroup.add(panelL);

    // Solar panel right
    const panelR = panelL.clone();
    panelR.position.set(0.55, 0.05, 0);
    orionGroup.add(panelR);

    scene.add(orionGroup);`;

// Combine everything
const newContent = beforeOrion + newOrionCode + afterOrion;

// Write back to file
fs.writeFileSync(path, newContent, 'utf8');
console.log('Successfully replaced Orion sphere with capsule group');
