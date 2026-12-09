import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { CityCultureTheme } from '../data/catalog';

interface ZelligeWallSectionProps {
  activeCulture: CityCultureTheme;
}

type WallPatternMode = 'proximity' | 'wave' | 'starburst' | 'matrix';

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

export function ZelligeWallSection({ activeCulture }: ZelligeWallSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [patternMode, setPatternMode] = useState<WallPatternMode>('matrix');
  const [modeLabel, setModeLabel] = useState('3D WebGL Instanced Grid · Click or move cursor');

  const configRef = useRef({
    primaryHex: activeCulture.primaryHex,
    secondaryHex: activeCulture.secondaryHex,
    patternMode: 'matrix' as WallPatternMode,
  });
  configRef.current = {
    primaryHex: activeCulture.primaryHex,
    secondaryHex: activeCulture.secondaryHex,
    patternMode,
  };

  const pointerRef = useRef({
    x: 0,
    y: 0,
    active: false,
    pulseStart: -1,
    pulseOriginX: 0,
    pulseOriginY: 0,
  });

  const triggerWave = (originX = 0, originY = 0) => {
    pointerRef.current.pulseStart = performance.now();
    pointerRef.current.pulseOriginX = originX;
    pointerRef.current.pulseOriginY = originY;
  };

  useEffect(() => {
    const mount = mountRef.current;
    const section = sectionRef.current;
    if (!mount || !section) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();
    let disposed = false;
    let frameId = 0;

    const onPointerMove = (e: MouseEvent) => {
      if (reducedMotion) return;
      const r = mount.getBoundingClientRect();
      pointerRef.current.x = ((e.clientX - r.left) / Math.max(r.width, 1)) * 2 - 1;
      pointerRef.current.y = -(((e.clientY - r.top) / Math.max(r.height, 1)) * 2 - 1);
      pointerRef.current.active = true;
    };

    const onPointerClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement)?.closest('button')) return;
      const r = mount.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / Math.max(r.width, 1)) * 2 - 1;
      const ny = -(((e.clientY - r.top) / Math.max(r.height, 1)) * 2 - 1);
      triggerWave(nx * 10, ny * 5);
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    section.addEventListener('mousemove', onPointerMove);
    section.addEventListener('click', onPointerClick);
    section.addEventListener('mouseleave', onPointerLeave);

    function init2DFallback() {
      if (!mount || !section) return;
      setModeLabel('Interactive Khatam Grid · Click or move cursor');
      const canvas = document.createElement('canvas');
      canvas.className = 'w-full h-full block';
      mount.innerHTML = '';
      mount.appendChild(canvas);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const render2D = () => {
        if (disposed || !mount) return;
        const rect = mount.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.max(rect.width, 1) * dpr;
        canvas.height = Math.max(rect.height, 1) * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, rect.width, rect.height);

        const step = 68;
        const mx = pointerRef.current.active
          ? (pointerRef.current.x * 0.5 + 0.5) * rect.width
          : -999;
        const my = pointerRef.current.active
          ? (-pointerRef.current.y * 0.5 + 0.5) * rect.height
          : -999;

        for (let y = step / 2; y < rect.height + step; y += step) {
          for (let x = step / 2; x < rect.width + step; x += step) {
            const dist = Math.hypot(x - mx, y - my);
            const glow = Math.max(0, 1 - dist / 240);
            ctx.save();
            ctx.translate(x, y);
            ctx.scale(1 + glow * 0.22, 1 + glow * 0.22);
            ctx.strokeStyle =
              glow > 0.15 ? configRef.current.primaryHex : 'rgba(228, 214, 190, 0.2)';
            ctx.lineWidth = glow > 0.15 ? 1.75 : 1;
            for (let i = 0; i < 2; i++) {
              ctx.save();
              ctx.rotate((i * Math.PI) / 4);
              ctx.strokeRect(-18, -18, 36, 36);
              ctx.restore();
            }
            ctx.restore();
          }
        }
      };

      const on2DMove = () => render2D();
      section.addEventListener('mousemove', on2DMove);
      window.addEventListener('resize', render2D);
      render2D();

      return () => {
        section.removeEventListener('mousemove', on2DMove);
        window.removeEventListener('resize', render2D);
      };
    }

    let cleanup2D: (() => void) | undefined;
    let renderer: THREE.WebGLRenderer | null = null;
    let geo: THREE.ExtrudeGeometry | null = null;
    let mat: THREE.MeshStandardMaterial | null = null;
    let envTex: THREE.Texture | null = null;

    try {
      const rect = mount.getBoundingClientRect();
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
      mount.innerHTML = '';
      mount.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
      camera.position.z = 14;

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      pmremGenerator.dispose();

      scene.add(new THREE.HemisphereLight(0xf5f1ea, 0x0a0a0a, 0.6));
      const rimLight = new THREE.PointLight(activeCulture.primaryHex, 2.9, 28);
      rimLight.position.set(0, 0, 6);
      scene.add(rimLight);
      const warmLight = new THREE.DirectionalLight(activeCulture.secondaryHex, 1.15);
      warmLight.position.set(-6, 6, 8);
      scene.add(warmLight);

      const starShape = new THREE.Shape();
      const points = 16;
      for (let i = 0; i <= points; i++) {
        const angle = (i / points) * Math.PI * 2;
        const radius = i % 2 === 0 ? 0.56 : 0.34;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        if (i === 0) starShape.moveTo(x, y);
        else starShape.lineTo(x, y);
      }

      geo = new THREE.ExtrudeGeometry(starShape, {
        depth: 0.14,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.03,
        bevelSegments: 2,
      });
      mat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.22,
        metalness: 0.65,
      });

      const cols = 16;
      const rows = 8;
      const count = cols * rows;
      const mesh = new THREE.InstancedMesh(geo, mat, count);
      mesh.frustumCulled = false;
      scene.add(mesh);

      const dummy = new THREE.Object3D();
      const baseColor = new THREE.Color(0x262833);
      const primaryColor = new THREE.Color(activeCulture.primaryHex);
      const secondaryColor = new THREE.Color(activeCulture.secondaryHex);
      const targetPrimary = new THREE.Color();
      const targetSecondary = new THREE.Color();
      const tempColor = new THREE.Color();

      const updateInstances = (now: number) => {
        const cfg = configRef.current;
        targetPrimary.set(cfg.primaryHex);
        targetSecondary.set(cfg.secondaryHex);
        primaryColor.lerp(targetPrimary, 0.08);
        secondaryColor.lerp(targetSecondary, 0.08);
        rimLight.color.copy(primaryColor);
        warmLight.color.copy(secondaryColor);

        const p = pointerRef.current;
        const wx = p.x * 10;
        const wy = p.y * 5;
        rimLight.position.set(p.active ? wx : 0, p.active ? wy : 0, 5);

        // Futuristic 3D camera parallax depth
        if (!reducedMotion) {
          camera.position.x = THREE.MathUtils.lerp(
            camera.position.x,
            p.active ? p.x * 1.15 : Math.sin(now * 0.0005) * 0.55,
            0.05
          );
          camera.position.y = THREE.MathUtils.lerp(
            camera.position.y,
            p.active ? p.y * 0.65 : Math.cos(now * 0.0004) * 0.35,
            0.05
          );
          camera.lookAt(0, 0, 0);
        }

        const pulseElapsed = p.pulseStart > 0 ? (now - p.pulseStart) * 0.001 : -1;
        const pulseRadius = pulseElapsed >= 0 && pulseElapsed < 2.2 ? pulseElapsed * 8.0 : -1;

        let idx = 0;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = (c - (cols - 1) / 2) * 1.38;
            const y = (r - (rows - 1) / 2) * 1.38;
            const dist = p.active ? Math.hypot(x - wx, y - wy) : 99;
            let proximity = Math.max(0, 1 - dist / 4.4);
            let rotTwist = 0;

            if (cfg.patternMode === 'wave' && !reducedMotion) {
              const waveVal = Math.sin(now * 0.0024 - x * 0.5 + y * 0.35) * 0.5 + 0.5;
              proximity = Math.max(proximity, waveVal * 0.75);
            } else if (cfg.patternMode === 'starburst' && !reducedMotion) {
              const radial = Math.hypot(x, y);
              const burst = Math.sin(radial * 1.4 - now * 0.003) * 0.5 + 0.5;
              proximity = Math.max(proximity, burst * 0.8);
            } else if (cfg.patternMode === 'matrix' && !reducedMotion) {
              const spiral = Math.sin(Math.atan2(y, x) * 4 + now * 0.0022 - Math.hypot(x, y) * 0.65);
              const norm = spiral * 0.5 + 0.5;
              proximity = Math.max(proximity, norm * 0.85);
              rotTwist = spiral * 0.65;
            }

            if (pulseRadius >= 0) {
              const ringDist = Math.abs(
                Math.hypot(x - p.pulseOriginX, y - p.pulseOriginY) - pulseRadius
              );
              const waveBoost =
                Math.max(0, 1 - ringDist / 2.2) * Math.max(0, 1 - pulseElapsed / 2.2);
              proximity = Math.max(proximity, waveBoost);
            }

            const idleWave = reducedMotion
              ? 0
              : Math.sin(now * 0.0016 + c * 0.4 + r * 0.4) * 0.1;

            dummy.position.set(x, y, proximity * 1.4 + idleWave);
            dummy.rotation.set(
              (p.active ? (y - wy) * proximity * 0.15 : idleWave * 0.55) + rotTwist * 0.35,
              (p.active ? (wx - x) * proximity * 0.15 : idleWave * 0.55) + rotTwist * 0.4,
              proximity * 0.45 + rotTwist * 0.5 + (reducedMotion ? 0 : idleWave * 0.45)
            );
            const s = 1 + proximity * 0.35;
            dummy.scale.set(s, s, 1 + proximity * 0.72);
            dummy.updateMatrix();
            mesh.setMatrixAt(idx, dummy.matrix);

            tempColor
              .copy(baseColor)
              .lerp(proximity > 0.48 ? primaryColor : secondaryColor, proximity);
            mesh.setColorAt(idx, tempColor);
            idx++;
          }
        }
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      };

      const onResize = () => {
        if (!renderer || !mount) return;
        const r = mount.getBoundingClientRect();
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

      const tick = (t: number) => {
        if (disposed || !renderer) return;
        updateInstances(t || performance.now());
        renderer.render(scene, camera);
        if (!reducedMotion) {
          if (isSoftwareGl) {
            afterDraw(() => tick(performance.now()));
          } else {
            frameId = window.requestAnimationFrame(tick);
          }
        }
      };

      tick(performance.now());

      return () => {
        disposed = true;
        section.removeEventListener('mousemove', onPointerMove);
        section.removeEventListener('click', onPointerClick);
        section.removeEventListener('mouseleave', onPointerLeave);
        window.removeEventListener('resize', onResize);
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
        geo?.dispose();
        mat?.dispose();
        envTex?.dispose();
        if (renderer) {
          if (renderer.domElement.parentNode === mount) {
            mount.removeChild(renderer.domElement);
          }
          renderer.dispose();
        }
      };
    } catch {
      cleanup2D = init2DFallback();
      return () => {
        disposed = true;
        section.removeEventListener('mousemove', onPointerMove);
        section.removeEventListener('click', onPointerClick);
        section.removeEventListener('mouseleave', onPointerLeave);
        cleanup2D?.();
      };
    }
  }, []);

  const modes: Array<{ id: WallPatternMode; label: string }> = [
    { id: 'matrix', label: 'Hyper Matrix' },
    { id: 'proximity', label: 'Cursor Glow' },
    { id: 'wave', label: 'Medina Wave' },
    { id: 'starburst', label: 'Khatam Burst' },
  ];

  return (
    <section
      ref={sectionRef}
      id="zellige"
      style={{ backgroundColor: activeCulture.heroBgHex }}
      className="relative text-on-obsidian py-unit-16 overflow-hidden border-b border-outline-dark city-theme-transition"
    >
      <div
        ref={mountRef}
        id="zellige-3d-mount"
        aria-label="Interactive 3D Moroccan 8-point star zellige tile wall"
        className="absolute inset-0 w-full h-full cursor-crosshair"
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-unit-2 md:px-unit-4 pointer-events-none">
        <div className="max-w-2xl bg-black/80 p-unit-4 md:p-unit-6 rounded border border-white/15 pointer-events-auto">
          <span
            className="font-label text-label-lg uppercase city-theme-transition"
            style={{ color: activeCulture.secondaryHex }}
          >
            Zellige Geometry · {activeCulture.cityName}
          </span>
          <h2 className="font-display text-display-lg-mobile md:text-display-lg uppercase text-on-obsidian mt-unit-1 text-balance">
            Crafted in Morocco.
          </h2>
          <p className="font-body text-body-lg text-muted-dark mt-unit-2 text-pretty">
            Each flagship houses a kinetic Fez zellige installation. Move your mouse for 3D camera
            parallax or click anywhere to unleash a {activeCulture.cityName} khatam shockwave.
          </p>

          {/* 3D Pattern Mode Tabs */}
          <div
            className="mt-unit-3 flex flex-wrap items-center gap-unit-1"
            role="tablist"
            aria-label="3D Zellige wall kinetic mode"
          >
            {modes.map((m) => {
              const active = patternMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setPatternMode(m.id)}
                  style={
                    active
                      ? {
                          backgroundColor: activeCulture.primaryHex,
                          borderColor: activeCulture.secondaryHex,
                          color: '#FFFFFF',
                        }
                      : undefined
                  }
                  className={`px-2.5 py-1.5 min-h-[38px] rounded border font-label text-[11px] uppercase tracking-wider cursor-pointer transition-colors duration-micro ${
                    active
                      ? ''
                      : 'border-white/20 bg-black/50 text-muted-dark hover:text-on-obsidian'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>

          <div className="mt-unit-3 flex flex-wrap items-center justify-between gap-unit-2">
            <span className="font-label text-label-sm uppercase text-sand">{modeLabel}</span>
            <button
              type="button"
              onClick={() => triggerWave(0, 0)}
              style={{ borderColor: activeCulture.secondaryHex }}
              className="px-unit-2 py-unit-1 min-h-[40px] rounded border bg-black/55 text-on-obsidian font-label text-label-sm uppercase tracking-wider hover:bg-obsidian transition-colors duration-micro cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-majorelle"
            >
              Awaken khatam wave
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
