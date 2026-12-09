import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RotateCcw, ScanLine, Sparkles } from 'lucide-react';

interface Relic3DStageProps {
  primaryHex: string;
  secondaryHex: string;
  accentColors?: [string, string, string];
  laceHex?: string;
  title: string;
  subtitle?: string;
  heightClass?: string;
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

export function Relic3DStage({
  primaryHex,
  secondaryHex,
  accentColors,
  laceHex,
  title,
  subtitle = 'Drag to orbit · Futuristic Hologram Pedestal',
  heightClass = 'aspect-[4/3]',
}: Relic3DStageProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [xrayMode, setXrayMode] = useState(false);
  const [autoSpin, setAutoSpin] = useState(true);
  const [fallbackMode, setFallbackMode] = useState(false);

  const stateRef = useRef({
    primaryHex,
    secondaryHex,
    accentColors,
    laceHex,
    xrayMode,
    autoSpin,
  });
  stateRef.current = {
    primaryHex,
    secondaryHex,
    accentColors,
    laceHex,
    xrayMode,
    autoSpin,
  };

  const dragRef = useRef({
    dragging: false,
    lastX: 0,
    lastY: 0,
    targetRotY: 0.48,
    targetRotX: 0.16,
  });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();
    let disposed = false;
    let frameId = 0;

    let renderer: THREE.WebGLRenderer | null = null;
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    let envTex: THREE.Texture | null = null;

    try {
      const rect = container.getBoundingClientRect();
      const width = Math.max(rect.width, 280);
      const height = Math.max(rect.height, 220);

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
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(0, 1.35, 5.4);
      camera.lookAt(0, 0.2, 0);

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      pmremGenerator.dispose();

      // 3-Point Futuristic Moroccan Gallery Lighting
      scene.add(new THREE.HemisphereLight(0xf5f1ea, 0x0a0a0a, 0.65));
      const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.9);
      keyLight.position.set(4, 6, 5);
      scene.add(keyLight);

      const primaryLight = new THREE.PointLight(primaryHex, 3.6, 18);
      primaryLight.position.set(-3.2, 2.2, 3.5);
      scene.add(primaryLight);

      const secondaryLight = new THREE.PointLight(secondaryHex, 2.9, 18);
      secondaryLight.position.set(3.2, -0.5, 2.8);
      scene.add(secondaryLight);

      const rootGroup = new THREE.Group();
      scene.add(rootGroup);

      // 1. Composite 8-Point Zellige Star Pedestal
      const starShape = new THREE.Shape();
      const pts = 16;
      for (let i = 0; i <= pts; i++) {
        const angle = (i / pts) * Math.PI * 2;
        const radius = i % 2 === 0 ? 1.6 : 1.08;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        if (i === 0) starShape.moveTo(x, y);
        else starShape.lineTo(x, y);
      }

      const plinthGeo = new THREE.ExtrudeGeometry(starShape, {
        depth: 0.24,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.04,
        bevelSegments: 2,
      });
      plinthGeo.rotateX(-Math.PI / 2);
      const plinthMat = new THREE.MeshStandardMaterial({
        color: 0x161616,
        roughness: 0.32,
        metalness: 0.68,
      });
      geometries.push(plinthGeo);
      materials.push(plinthMat);
      const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
      plinthMesh.position.y = -0.86;
      rootGroup.add(plinthMesh);

      // Inner Glowing Zellige Inlay Ring
      const inlayGeo = new THREE.TorusGeometry(0.98, 0.036, 16, 48);
      inlayGeo.rotateX(Math.PI / 2);
      const inlayMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(primaryHex),
        emissive: new THREE.Color(primaryHex),
        emissiveIntensity: 0.5,
        roughness: 0.18,
        metalness: 0.88,
      });
      geometries.push(inlayGeo);
      materials.push(inlayMat);
      const inlayMesh = new THREE.Mesh(inlayGeo, inlayMat);
      inlayMesh.position.y = -0.56;
      rootGroup.add(inlayMesh);

      // 2. Sculpted Sneaker Sole & Upper Composite
      const sneakerGroup = new THREE.Group();
      sneakerGroup.position.y = 0.25;
      rootGroup.add(sneakerGroup);

      const soleShape = new THREE.Shape();
      soleShape.moveTo(-1.3, -0.18);
      soleShape.lineTo(1.25, -0.18);
      soleShape.quadraticCurveTo(1.42, -0.15, 1.38, 0.05);
      soleShape.lineTo(0.45, 0.14);
      soleShape.quadraticCurveTo(-0.3, 0.22, -1.25, 0.14);
      soleShape.quadraticCurveTo(-1.38, 0.0, -1.3, -0.18);

      const soleGeo = new THREE.ExtrudeGeometry(soleShape, {
        depth: 0.72,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.04,
        bevelSegments: 3,
      });
      soleGeo.translate(0, 0, -0.36);
      const soleMat = new THREE.MeshStandardMaterial({
        color: 0xe4d6be,
        roughness: 0.55,
        metalness: 0.18,
      });
      geometries.push(soleGeo);
      materials.push(soleMat);
      const soleMesh = new THREE.Mesh(soleGeo, soleMat);
      soleMesh.position.y = -0.12;
      sneakerGroup.add(soleMesh);

      const upperShape = new THREE.Shape();
      upperShape.moveTo(-1.2, 0.08);
      upperShape.lineTo(1.25, 0.04);
      upperShape.quadraticCurveTo(1.2, 0.35, 0.55, 0.44);
      upperShape.lineTo(0.05, 0.76);
      upperShape.quadraticCurveTo(-0.22, 0.84, -0.42, 0.66);
      upperShape.lineTo(-0.78, 0.62);
      upperShape.quadraticCurveTo(-1.18, 0.58, -1.2, 0.08);

      const upperGeo = new THREE.ExtrudeGeometry(upperShape, {
        depth: 0.62,
        bevelEnabled: true,
        bevelThickness: 0.07,
        bevelSize: 0.05,
        bevelSegments: 3,
      });
      upperGeo.translate(0, 0, -0.31);
      const upperMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(accentColors?.[0] || primaryHex),
        roughness: 0.45,
        metalness: 0.22,
      });
      geometries.push(upperGeo);
      materials.push(upperMat);
      const upperMesh = new THREE.Mesh(upperGeo, upperMat);
      sneakerGroup.add(upperMesh);

      // Lateral Three-Stripes + Lace Dye Accent
      const stripeMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(laceHex || accentColors?.[1] || secondaryHex),
        emissive: new THREE.Color(laceHex || accentColors?.[1] || secondaryHex),
        emissiveIntensity: 0.2,
        roughness: 0.22,
        metalness: 0.75,
      });
      materials.push(stripeMat);

      const stripeGeo = new THREE.BoxGeometry(0.11, 0.46, 0.76);
      geometries.push(stripeGeo);
      for (let i = 0; i < 3; i++) {
        const stripe = new THREE.Mesh(stripeGeo, stripeMat);
        stripe.position.set(-0.22 + i * 0.21, 0.32, 0);
        stripe.rotation.z = -0.34;
        sneakerGroup.add(stripe);
      }

      // Heel Tab
      const heelGeo = new THREE.BoxGeometry(0.24, 0.42, 0.68);
      const heelMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(accentColors?.[2] || secondaryHex),
        roughness: 0.28,
        metalness: 0.65,
      });
      geometries.push(heelGeo);
      materials.push(heelMat);
      const heelMesh = new THREE.Mesh(heelGeo, heelMat);
      heelMesh.position.set(-1.02, 0.38, 0);
      heelMesh.rotation.z = 0.15;
      sneakerGroup.add(heelMesh);

      // 3. Futuristic Dual Counter-Rotating Gyroscope Rings
      const haloGeo = new THREE.TorusGeometry(1.88, 0.022, 12, 80);
      const haloMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(secondaryHex),
        emissive: new THREE.Color(secondaryHex),
        emissiveIntensity: 0.5,
        roughness: 0.2,
        metalness: 0.9,
      });
      geometries.push(haloGeo);
      materials.push(haloMat);
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      haloMesh.rotation.x = Math.PI * 0.38;
      rootGroup.add(haloMesh);

      const outerGyroGeo = new THREE.TorusGeometry(2.12, 0.016, 10, 80);
      const outerGyroMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(primaryHex),
        wireframe: true,
        transparent: true,
        opacity: 0.55,
      });
      geometries.push(outerGyroGeo);
      materials.push(outerGyroMat);
      const outerGyroMesh = new THREE.Mesh(outerGyroGeo, outerGyroMat);
      outerGyroMesh.rotation.y = Math.PI * 0.28;
      rootGroup.add(outerGyroMesh);

      // 4. Vertical Holographic Laser Scanner Ring
      const scanGeo = new THREE.TorusGeometry(1.48, 0.018, 12, 64);
      scanGeo.rotateX(Math.PI / 2);
      const scanMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(secondaryHex),
        transparent: true,
        opacity: 0.72,
      });
      geometries.push(scanGeo);
      materials.push(scanMat);
      const scanMesh = new THREE.Mesh(scanGeo, scanMat);
      rootGroup.add(scanMesh);

      const onResize = () => {
        if (!renderer || !container) return;
        const r = container.getBoundingClientRect();
        const w = Math.max(r.width, 280);
        const h = Math.max(r.height, 220);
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
      const targetUpper = new THREE.Color();
      const targetStripe = new THREE.Color();
      let lastTime = performance.now();

      const tick = () => {
        if (disposed || !renderer) return;
        const now = performance.now();
        const delta = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;

        const s = stateRef.current;
        targetPrimary.set(s.primaryHex);
        targetSecondary.set(s.secondaryHex);
        targetUpper.set(s.accentColors?.[0] || s.primaryHex);
        targetStripe.set(s.laceHex || s.accentColors?.[1] || s.secondaryHex);

        primaryLight.color.lerp(targetPrimary, 0.08);
        secondaryLight.color.lerp(targetSecondary, 0.08);
        inlayMat.color.lerp(targetPrimary, 0.08);
        inlayMat.emissive.lerp(targetPrimary, 0.08);
        outerGyroMat.color.lerp(targetPrimary, 0.08);
        haloMat.color.lerp(targetSecondary, 0.08);
        haloMat.emissive.lerp(targetSecondary, 0.08);
        scanMat.color.lerp(targetSecondary, 0.08);
        upperMat.color.lerp(targetUpper, 0.12);
        stripeMat.color.lerp(targetStripe, 0.12);
        stripeMat.emissive.lerp(targetStripe, 0.12);

        upperMat.wireframe = s.xrayMode;
        soleMat.wireframe = s.xrayMode;
        plinthMat.wireframe = s.xrayMode;

        if (!reducedMotion && s.autoSpin && !dragRef.current.dragging) {
          dragRef.current.targetRotY += delta * 0.48;
        }

        rootGroup.rotation.y = THREE.MathUtils.damp(
          rootGroup.rotation.y,
          dragRef.current.targetRotY,
          6,
          delta
        );
        rootGroup.rotation.x = THREE.MathUtils.damp(
          rootGroup.rotation.x,
          dragRef.current.targetRotX,
          6,
          delta
        );

        if (!reducedMotion) {
          sneakerGroup.position.y = 0.25 + Math.sin(now * 0.0022) * 0.09;
          haloMesh.rotation.z += delta * 0.42;
          outerGyroMesh.rotation.z -= delta * 0.3;
          outerGyroMesh.rotation.x += delta * 0.18;
          scanMesh.position.y = 0.15 + Math.sin(now * 0.0028) * 0.72;
          scanMat.opacity = 0.45 + Math.abs(Math.cos(now * 0.0028)) * 0.4;
        }

        renderer.render(scene, camera);
        if (!reducedMotion) {
          if (isSoftwareGl) afterDraw(tick);
          else frameId = window.requestAnimationFrame(tick);
        }
      };

      tick();

      return () => {
        disposed = true;
        window.removeEventListener('resize', onResize);
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
        geometries.forEach((g) => g.dispose());
        materials.forEach((m) => m.dispose());
        envTex?.dispose();
        if (renderer) {
          if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
          renderer.dispose();
        }
      };
    } catch {
      setFallbackMode(true);
      return undefined;
    }
  }, []);

  return (
    <div className="relative w-full">
      <div
        ref={mountRef}
        onPointerDown={(e) => {
          dragRef.current.dragging = true;
          dragRef.current.lastX = e.clientX;
          dragRef.current.lastY = e.clientY;
          (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.dragging) return;
          const dx = e.clientX - dragRef.current.lastX;
          const dy = e.clientY - dragRef.current.lastY;
          dragRef.current.lastX = e.clientX;
          dragRef.current.lastY = e.clientY;
          dragRef.current.targetRotY += dx * 0.012;
          dragRef.current.targetRotX = THREE.MathUtils.clamp(
            dragRef.current.targetRotX + dy * 0.008,
            -0.45,
            0.65
          );
        }}
        onPointerUp={(e) => {
          dragRef.current.dragging = false;
          try {
            (e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        }}
        onPointerCancel={() => {
          dragRef.current.dragging = false;
        }}
        aria-label={`Interactive 3D model of ${title}`}
        className={`w-full ${heightClass} cursor-grab active:cursor-grabbing rounded-lg overflow-hidden border border-outline-dark bg-obsidian select-none`}
      >
        {fallbackMode && (
          <div className="w-full h-full flex flex-col items-center justify-center p-unit-4 text-center">
            <span className="font-display text-headline-md uppercase text-sand">{title}</span>
            <span className="font-label text-label-sm uppercase text-muted-dark mt-unit-1">
              3D Hologram Preview
            </span>
          </div>
        )}
      </div>

      {/* Futuristic 3D Controls Row */}
      <div className="mt-unit-2 flex flex-wrap items-center justify-between gap-unit-1 px-unit-1">
        <span className="font-label text-[11px] uppercase text-muted-dark">{subtitle}</span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setXrayMode((prev) => !prev)}
            style={
              xrayMode
                ? { backgroundColor: primaryHex, borderColor: secondaryHex, color: '#FFFFFF' }
                : undefined
            }
            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-outline-dark bg-surface-dark-elevated text-on-obsidian font-label text-[10px] uppercase tracking-wider cursor-pointer transition-colors"
          >
            <ScanLine className="w-3 h-3" aria-hidden="true" />
            <span>X-Ray CAD</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoSpin((prev) => !prev)}
            style={
              autoSpin
                ? { borderColor: secondaryHex, color: secondaryHex }
                : undefined
            }
            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-outline-dark bg-surface-dark-elevated text-muted-dark font-label text-[10px] uppercase tracking-wider cursor-pointer transition-colors"
          >
            <Sparkles className="w-3 h-3" aria-hidden="true" />
            <span>{autoSpin ? 'Auto Spin' : 'Paused'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              dragRef.current.targetRotY = 0.48;
              dragRef.current.targetRotX = 0.16;
            }}
            aria-label="Reset 3D camera orbit"
            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-outline-dark bg-surface-dark-elevated text-muted-dark hover:text-on-obsidian font-label text-[10px] uppercase tracking-wider cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
}
