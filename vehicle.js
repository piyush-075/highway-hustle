
import * as THREE from
"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

export function createVehicle(type = "thar") {
  const vehicle = new THREE.Group();

  const colors = {
    thar: 0x263f36,
    bullet: 0xb7b7b7,
    supercar: 0xc52e24
  };

  const color = colors[type] || colors.thar;

  const paint = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.38,
    metalness: 0.35
  });

  const glass = new THREE.MeshStandardMaterial({
    color: 0x172b38,
    roughness: 0.18,
    metalness: 0.5
  });

  const rubber = new THREE.MeshStandardMaterial({
    color: 0x111315,
    roughness: 0.9
  });

  const metal = new THREE.MeshStandardMaterial({
    color: 0x9ba6a8,
    metalness: 0.8,
    roughness: 0.25
  });

  function part(geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    vehicle.add(mesh);
    return mesh;
  }

  if (type === "bullet") {
    // Original motorcycle-inspired prototype
    part(new THREE.CylinderGeometry(.35,.35,.12,24),
      rubber,0,.42,0).rotation.z = Math.PI / 2;

    for (const z of [-.9,.9]) {
      part(new THREE.TorusGeometry(.38,.09,10,24),
        rubber,0,.45,z).rotation.y = Math.PI / 2;
    }

    part(new THREE.BoxGeometry(.48,.42,1.05),
      paint,0,.95,0);

    part(new THREE.CylinderGeometry(.07,.07,.75,12),
      metal,0,1.05,-.2).rotation.x = Math.PI / 2;

    part(new THREE.BoxGeometry(.65,.08,.08),
      metal,0,1.45,-.3);

    part(new THREE.SphereGeometry(.17,16,12),
      0xffe5a1,0,1.05,-.85);
  } else {
    const isSupercar = type === "supercar";

    // Main chassis
    part(
      new THREE.BoxGeometry(
        isSupercar ? 2 : 2.15,
        .65,
        isSupercar ? 4.3 : 3.9
      ),
      paint,0,.85,0
    );

    // Cabin
    part(
      new THREE.BoxGeometry(
        isSupercar ? 1.65 : 1.75,
        isSupercar ? .65 : .85,
        isSupercar ? 1.8 : 1.85
      ),
      glass,0,1.55,-.15
    );

    // Roof
    part(
      new THREE.BoxGeometry(
        isSupercar ? 1.65 : 1.75,
        .12,
        isSupercar ? 1.8 : 1.85
      ),
      paint,0,1.91,-.15
    );

    // Wheels
    for (const x of [-1.08,1.08]) {
      for (const z of [-1.25,1.25]) {
        const wheel = part(
          new THREE.CylinderGeometry(.43,.43,.25,24),
          rubber,x,.48,z
        );
        wheel.rotation.z = Math.PI / 2;

        const hub = part(
          new THREE.CylinderGeometry(.19,.19,.27,20),
          metal,x,.48,z
        );
        hub.rotation.z = Math.PI / 2;
      }
    }

    // Headlights and tail lights
    for (const x of [-.72,.72]) {
      part(
        new THREE.BoxGeometry(.42,.16,.08),
        new THREE.MeshStandardMaterial({
          color:0xffe6a5,
          emissive:0x554422
        }),
        x,.93,-1.98
      );

      part(
        new THREE.BoxGeometry(.35,.15,.08),
        new THREE.MeshStandardMaterial({
          color:0xff2222,
          emissive:0x661111
        }),
        x,.94,1.98
      );
    }

    // Side mirrors
    for (const x of [-1.12,1.12]) {
      part(new THREE.BoxGeometry(.2,.12,.25),
        paint,x,1.45,-.8);
    }
  }

  return vehicle;
}
