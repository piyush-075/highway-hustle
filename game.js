
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

export class HighwayWorld {
  constructor(container) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x91b9d0);
    this.scene.fog = new THREE.Fog(0x91b9d0, 90, 390);

    this.camera = new THREE.PerspectiveCamera(65, 1, 0.1, 900);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance"
    });

    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(this.renderer.domElement);

    this.scene.add(new THREE.HemisphereLight(0xd9edff, 0x40523b, 2.1));

    this.sun = new THREE.DirectionalLight(0xffe4bd, 3);
    this.sun.position.set(-60, 90, 45);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.camera.left = -90;
    this.sun.shadow.camera.right = 90;
    this.sun.shadow.camera.top = 90;
    this.sun.shadow.camera.bottom = -90;
    this.scene.add(this.sun);

    this.clock = new THREE.Clock();

    this.speed = 0;
    this.distance = 0;
    this.lane = 0;
    this.steerVisual = 0;
    this.vehicle = null;
    this.roadWidth = 11;

    this.createWorld();
    this.resize();
    this.resize = this.resize.bind(this);
    window.addEventListener("resize", this.resize);
  }

  createWorld() {
    this.createTerrain();
    this.createRoad();
    this.createMountains();
    this.createTrees();
    this.createRoadsideDetails();
    this.createSkyDetails();
  }

  createTerrain() {
    const geometry = new THREE.PlaneGeometry(700, 900, 50, 50);
    const material = new THREE.MeshStandardMaterial({
      color: 0x60794d,
      roughness: 1
    });

    const ground = new THREE.Mesh(geometry, material);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.5, -350);
    ground.receiveShadow = true;
    this.scene.add(ground);

    const grassMaterial = new THREE.MeshStandardMaterial({
      color: 0x344f35,
      roughness: 1
    });

    for (let i = 0; i < 90; i++) {
      const patch = new THREE.Mesh(
        new THREE.CircleGeometry(2 + Math.random() * 5, 9),
        grassMaterial
      );
      patch.rotation.x = -Math.PI / 2;
      patch.position.set(
        (Math.random() - 0.5) * 500,
        -0.43,
        -Math.random() * 700
      );
      this.scene.add(patch);
    }
  }

  createRoad() {
    const points = [];

    for (let i = 0; i <= 220; i++) {
      const z = -i * 2.7;
      const x =
        Math.sin(i * 0.035) * 17 +
        Math.sin(i * 0.012) * 9;

      points.push(new THREE.Vector3(x, 0, z));
    }

    this.roadCurve = new THREE.CatmullRomCurve3(points);
    this.roadCurve.curveType = "catmullrom";
    this.roadCurve.tension = 0.5;

    const segments = 1100;
    const vertices = [];
    const indices = [];
    const uvs = [];

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const p = this.roadCurve.getPointAt(t);
      const tangent = this.roadCurve.getTangentAt(t);

      const side = new THREE.Vector3(
        -tangent.z, 0, tangent.x
      ).normalize();

      for (const offset of [-this.roadWidth / 2, this.roadWidth / 2]) {
        const v = p.clone().addScaledVector(side, offset);
        vertices.push(v.x, v.y + 0.04, v.z);
        uvs.push(offset / this.roadWidth + 0.5, t * 40);
      }

      if (i < segments) {
        const a = i * 2;
        indices.push(a, a + 2, a + 1);
        indices.push(a + 1, a + 2, a + 3);
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    const road = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({
        color: 0x30383b,
        roughness: 0.96,
        metalness: 0
      })
    );

    road.receiveShadow = true;
    this.scene.add(road);

    this.createRoadEdges();
    this.createRoadMarkings();
  }

  createRoadEdges() {
    const material = new THREE.MeshStandardMaterial({
      color: 0xd5cbb0,
      roughness: 1
    });

    for (const offset of [-5.25, 5.25]) {
      const points = [];

      for (let i = 0; i <= 650; i++) {
        const p = this.roadCurve.getPointAt(i / 650);
        const tangent = this.roadCurve.getTangentAt(i / 650);
        const side = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

        points.push(p.clone().addScaledVector(side, offset).setY(0.1));
      }

      const line = new THREE.Mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(points),
          650,
          0.055,
          6,
          false
        ),
        material
      );

      this.scene.add(line);
    }
  }

  createRoadMarkings() {
    const white = new THREE.MeshStandardMaterial({
      color: 0xf1e6c7,
      roughness: 1
    });

    const yellow = new THREE.MeshStandardMaterial({
      color: 0xe5b64e,
      roughness: 1
    });

    for (let i = 0; i < 220; i++) {
      const t = i / 220;
      const p = this.roadCurve.getPointAt(t);
      const tangent = this.roadCurve.getTangentAt(t);

      const side = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

      const dash = new THREE.Mesh(
        new THREE.BoxGeometry(0.13, 0.035, 2.3),
        white
      );

      dash.position.copy(p);
      dash.position.y = 0.085;
      dash.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        tangent
      );
      this.scene.add(dash);

      if (i % 3 === 0) {
        for (const edge of [-1, 1]) {
          const reflector = new THREE.Mesh(
            new THREE.BoxGeometry(0.12, 0.04, 0.4),
            yellow
          );
          reflector.position.copy(p).addScaledVector(side, edge * 4.7);
          reflector.position.y = 0.09;
          this.scene.add(reflector);
        }
      }
    }
  }

  createMountains() {
    const colors = [0x667d70, 0x71877a, 0x536c62, 0x84948a];

    for (let i = 0; i < 65; i++) {
      for (const side of [-1, 1]) {
        const width = 22 + Math.random() * 30;
        const height = 35 + Math.random() * 65;

        const mountain = new THREE.Mesh(
          new THREE.ConeGeometry(1, 1, 9, 3),
          new THREE.MeshStandardMaterial({
            color: colors[Math.floor(Math.random() * colors.length)],
            roughness: 1,
            flatShading: true
          })
        );

        mountain.scale.set(width, height, width * 0.9);
        mountain.position.set(
          side * (55 + Math.random() * 85),
          height / 2 - 2,
          -i * 10 - 30
        );
        mountain.rotation.y = Math.random() * Math.PI;
        mountain.receiveShadow = true;
        this.scene.add(mountain);
      }
    }

    // Distant mountain silhouettes
    for (let i = 0; i < 28; i++) {
      const mountain = new THREE.Mesh(
        new THREE.ConeGeometry(1, 1, 7),
        new THREE.MeshStandardMaterial({
          color: 0x879da4,
          roughness: 1,
          flatShading: true
        })
      );

      mountain.scale.set(65, 90 + Math.random() * 50, 60);
      mountain.position.set(
        (Math.random() - 0.5) * 400,
        35,
        -180 - i * 24
      );
      this.scene.add(mountain);
    }
  }

  createTrees() {
    const trunkMaterial = new THREE.MeshStandardMaterial({color:0x60442c});
    const leaves = [
      new THREE.MeshStandardMaterial({color:0x244d35,roughness:1}),
      new THREE.MeshStandardMaterial({color:0x315f3c,roughness:1}),
      new THREE.MeshStandardMaterial({color:0x1b402e,roughness:1})
    ];

    const treeGeometry = new THREE.ConeGeometry(1, 3.5, 7);
    const trunkGeometry = new THREE.CylinderGeometry(.13,.2,1.5,7);

    for (let i = 0; i < 270; i++) {
      const t = Math.random() * 0.98;
      const p = this.roadCurve.getPointAt(t);
      const tangent = this.roadCurve.getTangentAt(t);
      const side = new THREE.Vector3(-tangent.z,0,tangent.x).normalize();

      const sign = Math.random() > .5 ? 1 : -1;
      const distance = 9 + Math.random() * 40;

      const position = p.clone().addScaledVector(side, sign * distance);

      const tree = new THREE.Group();
      tree.position.copy(position);

      const trunk = new THREE.Mesh(trunkGeometry,trunkMaterial);
      trunk.position.y = .75;
      trunk.castShadow = true;
      tree.add(trunk);

      const crown = new THREE.Mesh(
        treeGeometry,
        leaves[i % leaves.length]
      );
      crown.position.y = 2.8 + Math.random() * .7;
      crown.scale.setScalar(.8 + Math.random() * .7);
      crown.castShadow = true;
      tree.add(crown);

      this.scene.add(tree);
    }
  }

  createRoadsideDetails() {
    const poleMaterial = new THREE.MeshStandardMaterial({color:0x4c5557});
    const lampMaterial = new THREE.MeshStandardMaterial({
      color:0xffd995,
      emissive:0xffaa44,
      emissiveIntensity:.6
    });

    for(let i=0;i<45;i++){
      const t=i/45;
      const p=this.roadCurve.getPointAt(t);
      const tangent=this.roadCurve.getTangentAt(t);
      const side=new THREE.Vector3(-tangent.z,0,tangent.x).normalize();

      const sign=i%2===0?1:-1;
      const position=p.clone().addScaledVector(side,sign*7.5);

      const pole=new THREE.Mesh(
        new THREE.CylinderGeometry(.07,.09,2.4,8),
        poleMaterial
      );
      pole.position.copy(position);
      pole.y=0;
      pole.position.y=1.2;
      this.scene.add(pole);

      if(i%4===0){
        const board=new THREE.Mesh(
          new THREE.BoxGeometry(1.5,.65,.12),
          new THREE.MeshStandardMaterial({color:0x1e4737})
        );
        board.position.copy(position);
        board.position.y=2.2;
        this.scene.add(board);
      }

      if(i%3===0){
        const reflector=new THREE.Mesh(
          new THREE.SphereGeometry(.11,10,8),
          lampMaterial
        );
        reflector.position.copy(position);
        reflector.position.y=.65;
        this.scene.add(reflector);
      }
    }
  }

  createSkyDetails() {
    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(9,24,16),
      new THREE.MeshBasicMaterial({color:0xffe3a0})
    );
    sun.position.set(-130,100,-300);
    this.scene.add(sun);
  }

  setVehicle(vehicle) {
    this.vehicle = vehicle;
    this.vehicle.position.set(0,.12,0);
    this.scene.add(vehicle);
  }

  update(delta, controls = {}) {
    if(!this.vehicle) return;

    const throttle=controls.throttle?1:0;
    const brake=controls.brake?1:0;
    const steer=THREE.MathUtils.clamp(controls.steer||0,-1,1);

    if(throttle) this.speed+=18*delta;
    else this.speed-=4.5*delta;

    if(brake) this.speed-=30*delta;

    this.speed=THREE.MathUtils.clamp(this.speed,0,95);

    const speedFactor=.45+this.speed/95;
    this.lane+=steer*delta*4.2*speedFactor;
    this.lane=THREE.MathUtils.clamp(this.lane,-4.1,4.1);

    this.distance+=this.speed*delta*.00085;
    this.distance=Math.min(this.distance,.985);

    const point=this.roadCurve.getPointAt(this.distance);
    const tangent=this.roadCurve.getTangentAt(this.distance);
    const side=new THREE.Vector3(-tangent.z,0,tangent.x).normalize();

    const vehiclePosition=point.clone().addScaledVector(side,this.lane);
    vehiclePosition.y=.12;

    this.vehicle.position.lerp(vehiclePosition,1-Math.exp(-9*delta));

    const targetRotation=Math.atan2(tangent.x,tangent.z)+steer*.13;
    this.vehicle.rotation.y=THREE.MathUtils.lerp(
      this.vehicle.rotation.y,
      targetRotation,
      1-Math.exp(-5*delta)
    );

    this.steerVisual=THREE.MathUtils.lerp(
      this.steerVisual,
      steer,
      1-Math.exp(-7*delta)
    );

    const cameraOffset=window.innerWidth>window.innerHeight?16:19;
    const cameraPosition=point.clone()
      .addScaledVector(tangent,-cameraOffset)
      .add(new THREE.Vector3(0,window.innerWidth>window.innerHeight?7:8,0));

    this.camera.position.lerp(
      cameraPosition,
      1-Math.exp(-3.5*delta)
    );

    const target=point.clone()
      .addScaledVector(tangent,11)
      .add(new THREE.Vector3(0,1.8,0));

    this.camera.lookAt(target);
  }

  render() {
    this.renderer.render(this.scene,this.camera);
  }

  resize() {
    const width=this.container.clientWidth;
    const height=this.container.clientHeight;
    if(!width||!height) return;

    this.camera.aspect=width/height;
    this.camera.fov=width<height?72:65;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width,height);
  }

  dispose() {
    window.removeEventListener("resize",this.resize);

    this.scene.traverse(object=>{
      if(object.isMesh){
        object.geometry.dispose();
        if(Array.isArray(object.material)){
          object.material.forEach(material=>material.dispose());
        }else{
          object.material.dispose();
        }
      }
    });

    this.renderer.dispose();
  }
}
