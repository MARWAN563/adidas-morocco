import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface Hero3DCanvasProps {
  primaryHex: string;
  secondaryHex: string;
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function Hero3DCanvas({ primaryHex, secondaryHex }: Hero3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const colorsRef = useRef({ primaryHex, secondaryHex });
  colorsRef.current = { primaryHex, secondaryHex };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();
    if (window.innerWidth < 640) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let frameId = 0;
    let disposed = false;

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    let envTexture: THREE.Texture | null = null;

    try {
      const rect = container.getBoundingClientRect();
      const width = Math.max(rect.width, 1);
      const height = Math.max(rect.height, 1);

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.2;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 100);
      camera.position.set(0, 0.35, 10.8);

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTexture;
      pmremGenerator.dispose();

      // Futuristic architectural perspective horizon grid
      const grid = new THREE.GridHelper(28, 28, primaryHex, secondaryHex);
      grid.position.y = -3.4;
      const gridMaterials = Array.isArray(grid.material) ? grid.material : [grid.material];
      gridMaterials.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.22;
        materials.push(m);
      });
      geometries.push(grid.geometry);
      scene.add(grid);

      const group = new THREE.Group();
      scene.add(group);

      // 1. Wireframe Moorish Arch Torus
      const archGeo = new THREE.TorusGeometry(3.45, 0.055, 16, 72, Math.PI * 1.28);
      const archMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(primaryHex),
        emissive: new THREE.Color(primaryHex),
        emissiveIntensity: 0.45,
        wireframe: true,
        roughness: 0.3,
        metalness: 0.5,
      });
      geometries.push(archGeo);
      materials.push(archMat);
      const archMesh = new THREE.Mesh(archGeo, archMat);
      archMesh.rotation.z = -Math.PI * 0.14;
      group.add(archMesh);

      // 2. Dual Counter-Rotating Gyroscopic Orbital Rings
      const gyroGeo1 = new THREE.TorusGeometry(4.15, 0.024, 12, 96);
      const gyroMat1 = new THREE.MeshBasicMaterial({
        color: new THREE.Color(secondaryHex),
        transparent: true,
        opacity: 0.42,
      });
      geometries.push(gyroGeo1);
      materials.push(gyroMat1);
      const gyroRing1 = new THREE.Mesh(gyroGeo1, gyroMat1);
      gyroRing1.rotation.x = Math.PI * 0.36;
      group.add(gyroRing1);

      const gyroGeo2 = new THREE.TorusGeometry(2.75, 0.022, 12, 72);
      const gyroMat2 = new THREE.MeshBasicMaterial({
        color: new THREE.Color(primaryHex),
        wireframe: true,
        transparent: true,
        opacity: 0.48,
      });
      geometries.push(gyroGeo2);
      materials.push(gyroMat2);
      const gyroRing2 = new THREE.Mesh(gyroGeo2, gyroMat2);
      gyroRing2.rotation.y = Math.PI * 0.25;
      group.add(gyroRing2);

      // 3. Extruded 8-Point Khatam Star Medallion
      const khatamShape = new THREE.Shape();
      const pts = 16;
      for (let i = 0; i <= pts; i++) {
        const angle = (i / pts) * Math.PI * 2;
        const radius = i % 2 === 0 ? 1.2 : 0.72;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        if (i === 0) khatamShape.moveTo(x, y);
        else khatamShape.lineTo(x, y);
      }
      const khatamGeo = new THREE.ExtrudeGeometry(khatamShape, {
        depth: 0.12,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.03,
        bevelSegments: 2,
      });
      const khatamMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(primaryHex),
        emissive: new THREE.Color(primaryHex),
        emissiveIntensity: 0.25,
        roughness: 0.22,
        metalness: 0.78,
        wireframe: true,
      });
      geometries.push(khatamGeo);
      materials.push(khatamMat);
      const khatamMesh = new THREE.Mesh(khatamGeo, khatamMat);
      khatamMesh.position.set(3.45, 1.4, -1.2);
      group.add(khatamMesh);

      // 4. Futuristic Architectural Spire Pillars (floating wireframe towers)
      const spireGeos = [
        new THREE.CylinderGeometry(0.14, 0.22, 2.2, 6),
        new THREE.CylinderGeometry(0.1, 0.18, 2.9, 6),
        new THREE.CylinderGeometry(0.14, 0.22, 1.85, 6),
      ];
      const spireMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(secondaryHex),
        emissive: new THREE.Color(secondaryHex),
        emissiveIntensity: 0.25,
        wireframe: true,
        transparent: true,
        opacity: 0.55,
      });
      materials.push(spireMat);
      const spires: THREE.Mesh[] = [];
      spireGeos.forEach((sg, idx) => {
        geometries.push(sg);
        const spire = new THREE.Mesh(sg, spireMat);
        spire.position.set(-4.6 + idx * 0.65, -1.5 + idx * 0.25, -1.1 + idx * 0.4);
        group.add(spire);
        spires.push(spire);
      });

      // 5. Three-Stripe Kinetic 3D Monoliths
      const stripeGeo0 = new THREE.BoxGeometry(0.18, 1.05, 0.18);
      const stripeGeo1 = new THREE.BoxGeometry(0.18, 1.4, 0.18);
      const stripeGeo2 = new THREE.BoxGeometry(0.18, 1.75, 0.18);
      const stripeMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(secondaryHex),
        emissive: new THREE.Color(secondaryHex),
        emissiveIntensity: 0.18,
        roughness: 0.25,
        metalness: 0.72,
      });
      geometries.push(stripeGeo0, stripeGeo1, stripeGeo2);
      materials.push(stripeMat);

      const stripeGeos = [stripeGeo0, stripeGeo1, stripeGeo2];
      const monoliths: THREE.Mesh[] = [];
      for (let i = -1; i <= 1; i++) {
        const bar = new THREE.Mesh(stripeGeos[i + 1], stripeMat);
        bar.position.set(i * 0.42 - 3.6, -1.35 + i * 0.18, 0.65);
        bar.rotation.z = -0.32;
        group.add(bar);
        monoliths.push(bar);
      }

      // 6. Luminous Additive Zellige Data Dust Particles
      const particleCount = 140;
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        const angle = (i / particleCount) * Math.PI * 2;
        const r = 2.4 + (i % 9) * 0.52;
        positions[i * 3] = Math.cos(angle) * r;
        positions[i * 3 + 1] = ((i % 11) - 5) * 0.62;
        positions[i * 3 + 2] = Math.sin(angle) * r * 0.65 - 1.2;
      }
      const particleGeo = new THREE.BufferGeometry();
      particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const particleMat = new THREE.PointsMaterial({
        color: new THREE.Color(secondaryHex),
        size: 0.085,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      geometries.push(particleGeo);
      materials.push(particleMat);
      const particles = new THREE.Points(particleGeo, particleMat);
      group.add(particles);

      const primaryLight = new THREE.PointLight(primaryHex, 2.8, 28);
      primaryLight.position.set(4, 3, 6);
      scene.add(primaryLight);

      const warmLight = new THREE.PointLight(secondaryHex, 2.1, 24);
      warmLight.position.set(-5, -2, 5);
      scene.add(warmLight);

      scene.add(new THREE.HemisphereLight(primaryHex, 0x0a0a0a, 0.5));

      let scrollProgress = 0;
      const onScroll = () => {
        const parent = container.parentElement;
        const heroH = Math.max(parent?.offsetHeight || 800, 1);
        scrollProgress = Math.min(1, Math.max(0, window.scrollY / heroH));
      };
      window.addEventListener('scroll', onScroll, { passive: true });

      const onResize = () => {
        if (!renderer) return;
        const r = container.getBoundingClientRect();
        const w = Math.max(r.width, 1);
        const h = Math.max(r.height, 1);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', onResize);

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      const afterDraw = (cb: () => void) => {
        if (!renderer || disposed) return;
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (typeof gl.fenceSync === 'function') {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (disposed) return;
            const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
            if (state === gl.UNSIGNALED) {
              frameId = window.setTimeout(poll, 5);
            } else {
              if (sync) gl.deleteSync(sync);
              frameId = window.setTimeout(cb, 80);
            }
          };
          frameId = window.setTimeout(poll, 5);
        } else {
          frameId = window.setTimeout(cb, 80);
        }
      };

      const targetPrimary = new THREE.Color();
      const targetSecondary = new THREE.Color();
      const startTime = performance.now();

      const tick = () => {
        if (disposed || !renderer) return;
        const elapsed = performance.now() - startTime;

        targetPrimary.set(colorsRef.current.primaryHex);
        targetSecondary.set(colorsRef.current.secondaryHex);

        archMat.color.lerp(targetPrimary, 0.08);
        archMat.emissive.lerp(targetPrimary, 0.08);
        gyroMat2.color.lerp(targetPrimary, 0.08);
        khatamMat.color.lerp(targetPrimary, 0.08);
        khatamMat.emissive.lerp(targetPrimary, 0.08);
        primaryLight.color.lerp(targetPrimary, 0.08);

        stripeMat.color.lerp(targetSecondary, 0.08);
        stripeMat.emissive.lerp(targetSecondary, 0.08);
        gyroMat1.color.lerp(targetSecondary, 0.08);
        spireMat.color.lerp(targetSecondary, 0.08);
        spireMat.emissive.lerp(targetSecondary, 0.08);
        particleMat.color.lerp(targetSecondary, 0.08);
        warmLight.color.lerp(targetSecondary, 0.08);

        if (!reducedMotion) {
          group.rotation.y = scrollProgress * Math.PI + Math.sin(elapsed * 0.00045) * 0.24;
          group.rotation.x = Math.cos(elapsed * 0.0003) * 0.09;
          gyroRing1.rotation.z = elapsed * 0.00042;
          gyroRing2.rotation.x = elapsed * 0.00035;
          khatamMesh.rotation.z = elapsed * 0.00045;
          khatamMesh.rotation.y = Math.sin(elapsed * 0.0006) * 0.55;
          particles.rotation.y = elapsed * 0.00024;
          particles.rotation.x = Math.sin(elapsed * 0.0003) * 0.12;
          spires.forEach((sp, idx) => {
            sp.rotation.y = elapsed * 0.0005 * (idx % 2 === 0 ? 1 : -1);
          });
          monoliths.forEach((bar, idx) => {
            bar.position.y =
              -1.35 + (idx - 1) * 0.18 + Math.sin(elapsed * 0.0018 + idx * 0.7) * 0.14;
          });
        }

        renderer.render(scene, camera);
        if (!reducedMotion) {
          if (isSoftwareGl) {
            afterDraw(tick);
          } else {
            frameId = window.requestAnimationFrame(tick);
          }
        }
      };

      tick();

      return () => {
        disposed = true;
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
        geometries.forEach((g) => g.dispose());
        materials.forEach((m) => m.dispose());
        envTexture?.dispose();
        if (renderer) {
          if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
          renderer.dispose();
        }
      };
    } catch {
      return undefined;
    }
  }, []);

  return (
    <div
      ref={mountRef}
      id="hero-3d-canvas"
      className="pointer-events-none absolute inset-0 opacity-85"
      aria-hidden="true"
    />
  );
}
