import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  FLAVORS,
  createBottleLabelTexture,
  createCapTexture,
  createGlassNormalTexture,
} from './textures.js';

export class BottleStage {
  constructor(canvas) {
    this.canvas = canvas;
    this.bottleGroup = new THREE.Group();
    this.bottlePivot = new THREE.Group();
    this.bottleGroup.add(this.bottlePivot);

    this.meshes = {};
    this.labelTextures = {};
    this.currentFlavor = 'nimbu';
    this.scrollProgress = 0; // 0..1 across hero + manifesto + storytelling
    this.targetMouse = { x: 0, y: 0 };
    this.smoothMouse = { x: 0, y: 0 };
    this.isLoaded = false;
    this.clock = new THREE.Clock();

    this.initRenderer();
    this.initScene();
    this.initLights();
    this.initParticles();
    this.bindEvents();
    this.animate();
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  initScene() {
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(
      34,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    this.camera.position.set(0, 0.25, 7.6);

    // Procedural HDR Studio Environment (replaces external HDR file cleanly)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    this.scene.add(this.bottleGroup);
  }

  initLights() {
    const ambient = new THREE.AmbientLight(0xf2ffe8, 0.9);
    this.scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    keyLight.position.set(4.5, 6.5, 5.5);
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7fff00, 2.2);
    rimLight.position.set(-5.0, 2.5, -3.5);
    this.scene.add(rimLight);

    const fillLight = new THREE.PointLight(0xffffff, 1.4, 20);
    fillLight.position.set(-3.2, -1.5, 4.5);
    this.scene.add(fillLight);

    const topSpot = new THREE.PointLight(0xd9ffb3, 1.8, 16);
    topSpot.position.set(1.5, 5.5, 2.5);
    this.scene.add(topSpot);
  }

  initParticles() {
    // Subtle 3D glass fizz bubbles floating near the bottle
    const count = 26;
    const bubbleGeo = new THREE.SphereGeometry(0.055, 16, 16);
    const bubbleMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.05,
      metalness: 0.0,
      transmission: 0.9,
      transparent: true,
      opacity: 0.55,
      ior: 1.33,
    });

    this.bubbles3D = new THREE.Group();
    this.bubbleData = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(bubbleGeo, bubbleMat);
      const scale = 0.45 + Math.random() * 1.4;
      m.scale.setScalar(scale);
      const x = (Math.random() - 0.5) * 4.8;
      const y = (Math.random() - 0.5) * 5.2;
      const z = (Math.random() - 0.5) * 2.4 - 0.5;
      m.position.set(x, y, z);
      this.bubbles3D.add(m);
      this.bubbleData.push({
        mesh: m,
        speed: 0.25 + Math.random() * 0.45,
        wobble: Math.random() * Math.PI * 2,
        baseX: x,
      });
    }
    this.scene.add(this.bubbles3D);
  }

  async load(onProgress) {
    const loader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/draco/');
    loader.setDRACOLoader(dracoLoader);

    const glassNormal = createGlassNormalTexture();
    const capTex = createCapTexture();

    return new Promise((resolve, reject) => {
      loader.load(
        '/models/BOTELLA_VIDRIO_LOWPOLY-version-A.gltf',
        (gltf) => {
          const model = gltf.scene;

          // Center the bottle geometry cleanly around origin
          const box = new THREE.Box3().setFromObject(model);
          const center = box.getCenter(new THREE.Vector3());
          model.position.sub(center);

          model.traverse((child) => {
            if (!child.isMesh) return;
            const nodeName = child.name;
            const matName = child.material?.name || '';

            if (nodeName === 'hierro1' || nodeName === 'hierro2' || matName === 'metal') {
              child.material = new THREE.MeshStandardMaterial({
                color: 0xe2e2e2,
                metalness: 0.94,
                roughness: 0.16,
                envMapIntensity: 1.5,
              });
              this.meshes.wire = child;
            } else if (nodeName === 'tapon' || matName === 'Material.002') {
              child.material = new THREE.MeshPhysicalMaterial({
                color: 0xf4f2ea,
                roughness: 0.16,
                metalness: 0.0,
                clearcoat: 0.85,
                clearcoatRoughness: 0.1,
              });
              this.meshes.stopper = child;
            } else if (nodeName === 'sello' || matName === 'Material.003') {
              child.material = new THREE.MeshStandardMaterial({
                color: 0x7fff00,
                roughness: 0.42,
                metalness: 0.02,
              });
              this.meshes.gasket = child;
            } else if (nodeName === 'cristal' || matName === 'cristal') {
              child.material = new THREE.MeshPhysicalMaterial({
                color: 0xffffff,
                transmission: 0.92,
                opacity: 1,
                transparent: true,
                roughness: 0.08,
                metalness: 0.02,
                ior: 1.48,
                thickness: 0.7,
                attenuationColor: new THREE.Color(FLAVORS.nimbu.glassTint),
                attenuationDistance: 2.2,
                clearcoat: 1.0,
                clearcoatRoughness: 0.06,
                normalMap: glassNormal,
                normalScale: new THREE.Vector2(0.16, 0.16),
                envMapIntensity: 1.7,
              });
              child.renderOrder = 3;
              this.meshes.glass = child;
            } else if (nodeName === 'refresco' || matName === 'cristal.001') {
              child.material = new THREE.MeshPhysicalMaterial({
                color: new THREE.Color(FLAVORS.nimbu.liquidColor),
                roughness: 0.12,
                metalness: 0.0,
                transmission: 0.55,
                thickness: 1.1,
                ior: 1.35,
                transparent: true,
                opacity: 0.92,
                envMapIntensity: 1.3,
              });
              child.renderOrder = 1;
              this.meshes.liquid = child;
            } else if (nodeName === 'tapon.001' || matName === 'Material') {
              child.material = new THREE.MeshStandardMaterial({
                map: capTex,
                roughness: 0.28,
                metalness: 0.0,
              });
              this.meshes.capTop = child;
            } else if (nodeName === 'Cylinder' || matName === 'Material.001') {
              const labelTex = this.getLabelTexture('nimbu');
              child.material = new THREE.MeshStandardMaterial({
                map: labelTex,
                transparent: true,
                alphaTest: 0.05,
                roughness: 0.62,
                metalness: 0.02,
                side: THREE.DoubleSide,
              });
              child.renderOrder = 4;
              this.meshes.label = child;
            }
          });

          this.bottlePivot.add(model);
          this.bottlePivot.scale.setScalar(1.06);
          this.isLoaded = true;
          dracoLoader.dispose();
          resolve(this);
        },
        (xhr) => {
          if (onProgress && xhr.total) {
            onProgress(Math.min(100, Math.round((xhr.loaded / xhr.total) * 100)));
          }
        },
        (err) => {
          console.error('Failed to load 3D bottle GLTF:', err);
          reject(err);
        }
      );
    });
  }

  getLabelTexture(flavorKey) {
    if (!this.labelTextures[flavorKey]) {
      this.labelTextures[flavorKey] = createBottleLabelTexture(flavorKey);
    }
    return this.labelTextures[flavorKey];
  }

  setFlavor(flavorKey) {
    const flavor = FLAVORS[flavorKey];
    if (!flavor || !this.isLoaded) return;
    this.currentFlavor = flavorKey;

    if (this.meshes.liquid) {
      this.meshes.liquid.material.color.setHex(flavor.liquidColor);
    }
    if (this.meshes.glass) {
      this.meshes.glass.material.attenuationColor.setHex(flavor.glassTint);
    }
    if (this.meshes.label) {
      this.meshes.label.material.map = this.getLabelTexture(flavorKey);
      this.meshes.label.material.needsUpdate = true;
    }
  }

  /**
   * Renders studio-lit PNG snapshots of the real 3D bottle for each flavor card!
   */
  renderFlavorSnapshots(flavorKeys = ['nimbu', 'kalakhatta', 'kokum']) {
    if (!this.isLoaded) return {};
    const snapshots = {};
    const prevFlavor = this.currentFlavor;
    const prevPos = this.bottleGroup.position.clone();
    const prevRot = this.bottleGroup.rotation.clone();
    const prevScale = this.bottleGroup.scale.clone();
    const prevCamPos = this.camera.position.clone();
    const prevCamAspect = this.camera.aspect;
    const prevSize = new THREE.Vector2();
    this.renderer.getSize(prevSize);

    // Hide background bubbles for clean studio product shot
    this.bubbles3D.visible = false;

    const snapW = 600;
    const snapH = 800;
    this.renderer.setSize(snapW, snapH, false);
    this.camera.aspect = snapW / snapH;
    this.camera.position.set(0, 0.15, 6.9);
    this.camera.updateProjectionMatrix();

    for (const key of flavorKeys) {
      this.setFlavor(key);
      this.bottleGroup.position.set(0, -0.05, 0);
      this.bottleGroup.rotation.set(0.04, -0.22, -0.06);
      this.bottleGroup.scale.setScalar(1.06);
      this.renderer.render(this.scene, this.camera);
      snapshots[key] = this.canvas.toDataURL('image/png');
    }

    // Restore live scene state
    this.setFlavor(prevFlavor);
    this.bottleGroup.position.copy(prevPos);
    this.bottleGroup.rotation.copy(prevRot);
    this.bottleGroup.scale.copy(prevScale);
    this.camera.position.copy(prevCamPos);
    this.camera.aspect = prevCamAspect;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(prevSize.x, prevSize.y, false);
    this.bubbles3D.visible = true;

    return snapshots;
  }

  setScrollProgress(p) {
    this.scrollProgress = Math.max(0, Math.min(1, p));
  }

  bindEvents() {
    window.addEventListener('mousemove', (e) => {
      this.targetMouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      this.targetMouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    window.addEventListener('resize', () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const t = this.clock.getElapsedTime();
    this.smoothMouse.x += (this.targetMouse.x - this.smoothMouse.x) * 0.06;
    this.smoothMouse.y += (this.targetMouse.y - this.smoothMouse.y) * 0.06;

    if (this.isLoaded) {
      const p = this.scrollProgress;
      const isMobile = window.innerWidth < 768;
      const baseScale = isMobile ? 0.78 : 1.02;

      // Multi-stage scroll choreography mirroring La Revoltosa:
      // Stage 1 (0.00 - 0.25): Hero centered, iconic tilted float in front of typography
      // Stage 2 (0.25 - 0.55): Manifesto glide to right, full 360° label showcase
      // Stage 3 (0.55 - 0.88): Deep indigo storytelling dynamic diagonal hero spin
      // Stage 4 (0.88 - 1.00): Smooth upward exit as cream wave rises
      let targetX = 0;
      let targetY = -0.05;
      let targetZ = 0.25;
      let rotX = 0.08;
      let rotY = -0.28;
      let rotZ = -0.22;
      let scale = baseScale;

      if (p < 0.28) {
        const k = p / 0.28;
        targetX = THREE.MathUtils.lerp(0.05, isMobile ? 0 : 2.1, k);
        targetY = THREE.MathUtils.lerp(-0.28, -0.22, k);
        targetZ = THREE.MathUtils.lerp(0.15, -0.25, k);
        rotY = THREE.MathUtils.lerp(-0.28, Math.PI * 1.15, k);
        rotZ = THREE.MathUtils.lerp(-0.2, 0.14, k);
        scale = baseScale * THREE.MathUtils.lerp(0.88, 0.78, k);
      } else if (p < 0.62) {
        const k = (p - 0.28) / 0.34;
        targetX = THREE.MathUtils.lerp(isMobile ? 0 : 2.1, isMobile ? 0 : 0.75, k);
        targetY = THREE.MathUtils.lerp(-0.22, 0.02, k);
        targetZ = THREE.MathUtils.lerp(-0.25, 0.4, k);
        rotX = THREE.MathUtils.lerp(0.08, 0.2, k);
        rotY = THREE.MathUtils.lerp(Math.PI * 1.15, Math.PI * 2.75, k);
        rotZ = THREE.MathUtils.lerp(0.14, -0.26, k);
        scale = baseScale * THREE.MathUtils.lerp(0.78, 0.96, k);
      } else if (p < 0.88) {
        const k = (p - 0.62) / 0.26;
        targetX = THREE.MathUtils.lerp(isMobile ? 0 : 0.75, 0.1, k);
        targetY = THREE.MathUtils.lerp(0.02, 0.1, k);
        targetZ = THREE.MathUtils.lerp(0.4, 0.15, k);
        rotX = THREE.MathUtils.lerp(0.2, -0.08, k);
        rotY = THREE.MathUtils.lerp(Math.PI * 2.75, Math.PI * 3.85, k);
        rotZ = THREE.MathUtils.lerp(-0.26, -0.1, k);
        scale = baseScale * THREE.MathUtils.lerp(0.96, 0.88, k);
      } else {
        const k = (p - 0.88) / 0.12;
        targetX = 0;
        targetY = THREE.MathUtils.lerp(0.12, 4.8, k);
        targetZ = THREE.MathUtils.lerp(0.2, -1.2, k);
        rotY = THREE.MathUtils.lerp(Math.PI * 3.85, Math.PI * 4.4, k);
        rotZ = THREE.MathUtils.lerp(-0.12, 0.25, k);
        scale = baseScale * THREE.MathUtils.lerp(0.98, 0.72, k);
      }

      // Gentle buoyant float + mouse parallax
      const floatY = Math.sin(t * 1.35) * 0.09;
      const floatRot = Math.cos(t * 0.9) * 0.035;

      this.bottleGroup.position.x += (targetX + this.smoothMouse.x * 0.18 - this.bottleGroup.position.x) * 0.09;
      this.bottleGroup.position.y += (targetY + floatY - this.smoothMouse.y * 0.14 - this.bottleGroup.position.y) * 0.09;
      this.bottleGroup.position.z += (targetZ - this.bottleGroup.position.z) * 0.09;

      this.bottleGroup.rotation.x += (rotX + this.smoothMouse.y * 0.14 - this.bottleGroup.rotation.x) * 0.09;
      this.bottleGroup.rotation.y += (rotY + this.smoothMouse.x * 0.28 - this.bottleGroup.rotation.y) * 0.09;
      this.bottleGroup.rotation.z += (rotZ + floatRot - this.bottleGroup.rotation.z) * 0.09;

      const s = this.bottleGroup.scale.x + (scale - this.bottleGroup.scale.x) * 0.09;
      this.bottleGroup.scale.setScalar(s);
    }

    // Animate 3D fizz bubbles rising
    for (const b of this.bubbleData) {
      b.mesh.position.y += b.speed * 0.014;
      b.mesh.position.x = b.baseX + Math.sin(t * 1.2 + b.wobble) * 0.12;
      if (b.mesh.position.y > 3.2) {
        b.mesh.position.y = -3.2;
      }
    }

    this.renderer.render(this.scene, this.camera);
  }
}
