
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

export class HighwayWorld {
  constructor(container) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x91b5cc);
    this.scene.fog = new THREE.Fog(0x91b5cc, 55, 260);

    this.camera = new THREE.PerspectiveCamera(
      65,
      container.clientWidth / container.clientHeight,
      0.1,
      600
    );

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance"
    });

    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    container.appendChild(this.renderer.domElement);

    this.scene.add(
      new THREE.HemisphereLight(0xe5f3ff, 0x45533c, 2)
    );

    const sunlight = new THREE.DirectionalLight(0xffe3ba, 2.5);
    sunlight.position.set(-30, 50, 25);
    sunlight.castShadow = true;
    sunlight.shadow.mapSize.set(1024, 1024);
    this.scene.add(sunlight);

    this.createTerrain();
    this.createRoad();
    this.createMountains();
    this.createTrees();

    this.vehicle = null;
    this.distance = 0;
    this.lane = 0;
    this.speed = 0;
    this.roadLength = this.roadCurve.getLength();

    this.camera.position.set(0, 6, 17);
    this.camera.lookAt(0, 1, -10);

    this.resize = this.resize.bind(this);
    window.addEventListener("resize", this.resize);
  }

  createTerrain() {
    const geometry = new THREE.PlaneGeometry(500, 600);

    const material = new THREE.MeshStandardMaterial({
      color: 0x536d48,
      roughness: 1
    });

    const ground = new THREE.Mesh(geometry, material);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.3, -140);
    ground.receiveShadow = true;

    this.scene.add(ground);
  }

  createRoad() {
    const points = [];

    for (let i = 0; i <= 150; i++) {
      points.push(
        new THREE.Vector3(
          Math.sin(i * 0.055) * 10,
          0,
          -i * 2.2
        )
      );
    }

    this.roadCurve = new THREE.CatmullRomCurve3(points);

    const vertices = [];
    const indices = [];
    const segments = 500;

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const point = this.roadCurve.getPointAt(t);
      const tangent = this.roadCurve.getTangentAt(t);

      const side = new THREE.Vector3(
        -tangent.z, 0, tangent.x
      ).normalize();

      for (const offset of [-5, 5]) {
        const v = point.clone().addScaledVector(side, offset);
        vertices.push(v.x, v.y + 0.02, v.z);
      }

      if (i < segments) {
        const a = i * 2;
        indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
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

    this.createRoadMarkings();
  }

  createRoadMarkings() {
    const material = new THREE.MeshStandardMaterial({
      color: 0xf4e6b7,
      roughness: 1
    });

    for (let i = 0; i < 90; i++) {
      const t = i / 90;
      const point = this.roadCurve.getPointAt(t);
      const tangent = this.roadCurve.getTangentAt(t);
      const side = new THREE.Vector3(
        -tangent.z, 0, tangent.x
      ).normalize();

      const dash = new THREE.Mesh(
        new THREE.BoxGeometry(0.13, 0.035, 1.8),
        material
      );

      dash.position.copy(point).add(new THREE.Vector3(0, 0.06, 0));
      dash.position.z += 0;
      dash.rotation.y = Math.atan2(tangent.x, tangent.z);
      this.scene.add(dash);
    }
  }

  createMountains() {
    for (let i = 0; i < 38; i++) {
      for (const side of [-1, 1]) {
        const height = 25 + Math.random() * 25;
        const mountain = new THREE.Mesh(
          new THREE.ConeGeometry(1, 1, 8),
          new THREE.MeshStandardMaterial({
            color: side === 1 ? 0x607766 : 0x536b62,
            roughness: 1
          })
        );

        mountain.scale.set(
          17 + Math.random() * 14,
          height,
          17
        );

        mountain.position.set(
          side * (30 + Math.random() * 28),
          height / 2 - 1,
          -i * 9 - 15
        );

        mountain.receiveShadow = true;
        this.scene.add(mountain);
      }
    }
  }

  createTrees() {
    const trunkMaterial = new THREE.MeshStandardMaterial({
      color: 0x60452e
    });

    const leafMaterials = [
      new THREE.MeshStandardMaterial({ color: 0x245438 }),
      new THREE.MeshStandardMaterial({ color: 0x315f3e }),
      new THREE.MeshStandardMaterial({ color: 0x1d4732 })
    ];

    for (let i = 0; i < 150; i++) {
      const side = Math.random() > 0.5 ? 1 : -1;
      const x = side * (12 + Math.random() * 24);
      const z = -Math.random() * 320;

      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.2, 1.5, 7),
        trunkMaterial
      );

      trunk.position.set(x, 0.75, z);
      this.scene.add(trunk);

      const leaves = new THREE.Mesh(
        new THREE.ConeGeometry(1.2, 3, 7),
        leafMaterials[i % leafMaterials.length]
      );

      leaves.position.set(x, 2.5, z);
      this.scene.add(leaves);
    }
  }

  setVehicle(vehicle) {
    this.vehicle = vehicle;
    this.scene.add(vehicle);
  }

  update(delta, controls = {}) {
    if (!this.vehicle) return;

    const throttle = controls.throttle ? 1 : 0;
    const brake = controls.brake ? 1 : 0;
    const steer = controls.steer || 0;

    const maxSpeed = 42;

    if (throttle) {
      this.speed += 13 * delta;
    } else {
      this.speed -= 3.5 * delta;
    }

    if (brake) {
      this.speed -= 25 * delta;
    }

    this.speed = THREE.MathUtils.clamp(
      this.speed, 0, maxSpeed
    );

    this.lane += steer * delta * (1.5 + this.speed * 0.025);
    this.lane = THREE.MathUtils.clamp(this.lane, -3.3, 3.3);

    this.distance += this.speed * delta * 0.045;
    this.distance = Math.min(this.distance, 0.985);

    const point = this.roadCurve.getPointAt(this.distance);
    const tangent = this.roadCurve.getTangentAt(this.distance);

    const side = new THREE.Vector3(
      -tangent.z, 0, tangent.x
    ).normalize();

    const vehiclePosition = point.clone().addScaledVector(
      side, this.lane
    );

    vehiclePosition.y += 0.1;

    this.vehicle.position.copy(vehiclePosition);
    this.vehicle.rotation.y = Math.atan2(
      tangent.x, tangent.z
    ) + steer * 0.12;

    const cameraPosition = point.clone()
      .addScaledVector(tangent, -13)
      .add(new THREE.Vector3(0, 6, 0));

    this.camera.position.lerp(cameraPosition, 1 - Math.exp(-4 * delta));

    const lookTarget = point.clone()
      .addScaledVector(tangent, 9)
      .add(new THREE.Vector3(0, 1.5, 0));

    this.camera.lookAt(lookTarget);
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  resize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    if (!width || !height) return;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  dispose() {
    window.removeEventListener("resize", this.resize);
    this.renderer.dispose();
  }
}
