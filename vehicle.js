
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const materials = {
  rubber: new THREE.MeshStandardMaterial({color:0x111315,roughness:0.95}),
  metal: new THREE.MeshStandardMaterial({color:0x9ba8ad,metalness:0.8,roughness:0.25}),
  glass: new THREE.MeshPhysicalMaterial({color:0x173342,metalness:0.35,roughness:0.15,transparent:true,opacity:0.92}),
  black: new THREE.MeshStandardMaterial({color:0x171b1e,roughness:0.7}),
  chrome: new THREE.MeshStandardMaterial({color:0xc4cbd0,metalness:0.9,roughness:0.2}),
  light: new THREE.MeshStandardMaterial({color:0xffe5ad,emissive:0xffc45c,emissiveIntensity:1.5}),
  tail: new THREE.MeshStandardMaterial({color:0xff2020,emissive:0x990000,emissiveIntensity:1.2})
};

function mesh(parent, geometry, material, position, rotation) {
  const object = new THREE.Mesh(geometry,material);
  object.position.set(...position);
  if(rotation) object.rotation.set(...rotation);
  object.castShadow = true;
  object.receiveShadow = true;
  parent.add(object);
  return object;
}

function wheel(parent,x,y,z,radius,width) {
  const group = new THREE.Group();
  group.position.set(x,y,z);
  parent.add(group);

  const tyre = mesh(group,new THREE.CylinderGeometry(radius,radius,width,24),materials.rubber,[0,0,0],[0,0,Math.PI/2]);
  const rim = mesh(group,new THREE.CylinderGeometry(radius*.58,radius*.58,width*1.08,20),materials.chrome,[0,0,0],[0,0,Math.PI/2]);

  mesh(group,new THREE.CylinderGeometry(radius*.23,radius*.23,width*1.12,16),materials.black,[0,0,0],[0,0,Math.PI/2]);

  return group;
}

function createSUV(color) {
  const root = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({color,metalness:.48,roughness:.32});

  mesh(root,new THREE.BoxGeometry(2.15,.85,4.1),paint,[0,.95,0]);
  mesh(root,new THREE.BoxGeometry(2.05,.22,.25),materials.black,[0,.52,-1.95]);
  mesh(root,new THREE.BoxGeometry(2.05,.22,.25),materials.black,[0,.52,1.95]);

  mesh(root,new THREE.BoxGeometry(1.85,.95,1.9),paint,[0,1.75,.15]);
  mesh(root,new THREE.BoxGeometry(1.72,.72,1.8),materials.glass,[0,1.78,-.02]);
  mesh(root,new THREE.BoxGeometry(1.9,.13,1.95),paint,[0,2.23,.15]);

  for(const x of [-1,1]){
    mesh(root,new THREE.BoxGeometry(.045,.7,1.65),materials.black,[x*.92,1.77,.12]);
    mesh(root,new THREE.BoxGeometry(.18,.13,.28),paint,[x*1.12,1.55,-.9]);
    wheel(root,x*1.08,.53,-1.3,.49,.28);
    wheel(root,x*1.08,.53,1.3,.49,.28);
  }

  for(const x of [-.72,.72]){
    mesh(root,new THREE.BoxGeometry(.43,.2,.08),materials.light,[x,.97,-2.08]);
    mesh(root,new THREE.BoxGeometry(.38,.17,.08),materials.tail,[x,.98,2.08]);
  }

  mesh(root,new THREE.BoxGeometry(1.9,.2,.16),materials.chrome,[0,.65,-2.1]);
  mesh(root,new THREE.BoxGeometry(1.9,.2,.16),materials.chrome,[0,.65,2.1]);

  // Spare wheel
  mesh(root,new THREE.CylinderGeometry(.4,.4,.19,24),materials.rubber,[0,1.05,2.12],[Math.PI/2,0,0]);
  mesh(root,new THREE.CylinderGeometry(.2,.2,.21,20),materials.chrome,[0,1.05,2.12],[Math.PI/2,0,0]);

  // Roof accessories
  for(const x of [-.7,.7]){
    mesh(root,new THREE.BoxGeometry(.08,.08,2.1),materials.black,[x,2.32,.1]);
  }

  return root;
}

function createSupercar(color) {
  const root = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({color,metalness:.65,roughness:.22});

  mesh(root,new THREE.BoxGeometry(2,.48,4.5),paint,[0,.72,0]);
  mesh(root,new THREE.BoxGeometry(1.65,.5,1.85),materials.glass,[0,1.17,.05]);
  mesh(root,new THREE.BoxGeometry(1.7,.1,1.9),paint,[0,1.44,.05]);

  mesh(root,new THREE.BoxGeometry(2.04,.17,.18),materials.black,[0,.52,-2.25]);
  mesh(root,new THREE.BoxGeometry(2.04,.2,.2),materials.black,[0,.53,2.25]);

  for(const x of [-1.04,1.04]){
    wheel(root,x,.48,-1.45,.42,.25);
    wheel(root,x,.48,1.45,.42,.25);
  }

  for(const x of [-.72,.72]){
    mesh(root,new THREE.BoxGeometry(.42,.1,.08),materials.light,[x,.84,-2.3]);
    mesh(root,new THREE.BoxGeometry(.35,.12,.08),materials.tail,[x,.82,2.3]);
  }

  mesh(root,new THREE.BoxGeometry(1.9,.09,.42),materials.black,[0,1.02,2.15]);
  mesh(root,new THREE.BoxGeometry(1.8,.12,.08),paint,[0,.9,-2.28]);

  return root;
}

function createBullet(color) {
  const root = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({color,metalness:.65,roughness:.28});

  const frontWheel = wheel(root,0,.48,-1.05,.43,.17);
  const rearWheel = wheel(root,0,.48,1.05,.43,.17);

  mesh(root,new THREE.CylinderGeometry(.09,.09,1.1,12),materials.chrome,[0,.85,0],[Math.PI/2,0,0]);
  mesh(root,new THREE.SphereGeometry(.32,20,16),paint,[0,.95,.12]);
  mesh(root,new THREE.SphereGeometry(.24,20,16),paint,[0,.93,-.5]);

  mesh(root,new THREE.CylinderGeometry(.07,.07,.65,16),materials.chrome,[0,.86,.68],[Math.PI/2,0,0]);
  mesh(root,new THREE.BoxGeometry(.55,.08,.08),materials.chrome,[0,1.35,-.85]);

  mesh(root,new THREE.SphereGeometry(.2,18,12),materials.light,[0,1.15,-1.08]);
  mesh(root,new THREE.BoxGeometry(.48,.16,.42),materials.black,[0,.82,.8]);

  // Seat
  mesh(root,new THREE.BoxGeometry(.45,.13,.72),materials.black,[0,1.08,.63]);

  // Exhaust
  for(const x of [-.25,.25]){
    mesh(root,new THREE.CylinderGeometry(.07,.09,.85,12),materials.chrome,[x,.48,.65],[Math.PI/2,0,0]);
  }

  // Simple stylised rider
  const rider = new THREE.Group();
  root.add(rider);
  mesh(rider,new THREE.SphereGeometry(.24,18,14),materials.black,[0,1.75,.2]);
  mesh(rider,new THREE.CapsuleGeometry(.2,.55,5,10),paint,[0,1.35,.25],[.3,0,0]);
  mesh(rider,new THREE.SphereGeometry(.2,16,12),materials.glass,[0,1.8,-.01]);

  return root;
}

export function createVehicle(type="thar") {
  switch(type){
    case "bullet":
      return createBullet(0xb7b7b7);
    case "supercar":
      return createSupercar(0xc52e24);
    default:
      return createSUV(0x263f36);
  }
}
