
import * as THREE from
"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

export class HighwayWorld {
  constructor(container) {
    this.container = container;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x9ab9ce);
    this.scene.fog = new THREE.Fog(0x9ab9ce, 45, 180);

    this.camera = new THREE.PerspectiveCamera(
      65,
      innerWidth / innerHeight,
      0.1,
      500
    );

    this.renderer = new THREE.WebGLRenderer({
      antialias: true
    });

    this.renderer.setSize(innerWidth, innerHeight);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    this.renderer.shadowMap.enabled = true;

    container.appendChild(this.renderer.domElement);

    this.scene.add(new THREE.HemisphereLight(
      0xe5f3ff, 0x45533c, 2
    ));

    const sunlight = new THREE.DirectionalLight(
      0xffe3ba, 2.5
    );

    sunlight.position.set(-30, 50, 25);
    sunlight.castShadow = true;
    this.scene.add(sunlight);

    this.createTerrain();
    this.createRoad();
    this.createMountains();
    this.createTrees();

    this.clock = new THREE.Clock();

    this.camera.position.set(0, 5, 12);
    this.camera.lookAt(0, 1, -10);

    this.animate();
  }

  createTerrain() {
    const geometry = new THREE.PlaneGeometry(400, 400);
    const material = new THREE.MeshStandardMaterial({
      color: 0x536d48,
      roughness: 1
    });

    const ground = new THREE.Mesh(geometry, material);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.2;
    ground.receiveShadow = true;

    this.scene.add(ground);
  }

  createRoad() {
    const points = [];

    for (let i = 0; i <= 100; i++) {
      points.push(new THREE.Vector3(
        Math.sin(i * 0.07) * 9,
        0,
        -i * 3
      ));
    }

    this.roadCurve = new THREE.CatmullRomCurve3(points);

    const vertices = [];
    const indices = [];
    const segments = 400;

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const point = this.roadCurve.getPoint(t);
      const tangent = this.roadCurve.getTangent(t);

      const side = new THREE.Vector3(
        -tangent.z, 0, tangent.x
      ).normalize();

      for (const offset of [-5, 5]) {
        const v = point.clone().addScaledVector(side, offset);
        vertices.push(v.x, v.y, v.z);
      }

      if (i < segments) {
        const a = i * 2;
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(vertices, 3)
    );
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    const road = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({
        color: 0x303438,
        roughness: 0.95
      })
    );

    road.receiveShadow = true;
    this.scene.add(road);
  }

  createMountains() {
    for (let i = 0; i < 35; i++) {
      for (const side of [-1, 1]) {
        const mountain = new THREE.Mesh(
          new THREE.ConeGeometry(1, 1, 8),
          new THREE.MeshStandardMaterial({
            color: 0x607766,
            roughness: 1
          })
        );

        mountain.scale.set(
          15 + Math.random() * 12,
          22 + Math.random() * 18,
          15
        );

        mountain.position.set(
          side * (27 + Math.random() * 25),
          mountain.scale.y / 2,
          -i * 10
        );

        this.scene.add(mountain);
      }
    }
  }

  createTrees() {
    for (let i = 0; i < 100; i++) {
      const side = Math.random() > 0.5 ? 1 : -1;

      const x = side * (11 + Math.random() * 20);
      const z = -Math.random() * 280;

      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.2, 1.4, 7),
        new THREE.MeshStandardMaterial({ color: 0x60452e })
      );

      trunk.position.set(x, 0.7, z);
      this.scene.add(trunk);

      const leaves = new THREE.Mesh(
        new THREE.ConeGeometry(1.1, 2.6, 7),
        new THREE.MeshStandardMaterial({ color: 0x245438 })
      );

      leaves.position.set(x, 2.3, z);
      this.scene.add(leaves);
    }
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    this.renderer.render(this.scene, this.camera);
  }
}
