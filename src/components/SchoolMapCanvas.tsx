import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildSamPranCampus } from '../campus/builder';
import {
  CAMPUS_BUILDINGS,
  CampusBuildingInfo,
  OVERVIEW_CAMERA,
} from '../campus/data';

export interface SchoolMapCanvasProps {
  selectedId: string | null;
  onSelectBuilding: (id: string | null) => void;
  timeOfDay: number; // 0 = bright day, 0.5 = sunset golden hour, 1 = night
  showLabels: boolean;
  resetSignal: number;
}

// Pre-allocated math helpers (zero GC inside animation loop)
const _vec3 = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _colDaySky = new THREE.Color(0x9ed8ff);
const _colSunsetSky = new THREE.Color(0xf7a072);
const _colNightSky = new THREE.Color(0x101c3a);
const _colScratch = new THREE.Color();
const _colSunDay = new THREE.Color(0xfff7e2);
const _colSunSunset = new THREE.Color(0xff9b54);
const _colMoonNight = new THREE.Color(0x9bb8e8);
const _colHemiSkyDay = new THREE.Color(0xdcf0ff);
const _colHemiSkySunset = new THREE.Color(0xffcbb0);
const _colHemiSkyNight = new THREE.Color(0x283e6e);
const _colHemiGndDay = new THREE.Color(0x7ca655);
const _colHemiGndNight = new THREE.Color(0x1b2434);

function computeSkyFactor(t: number): { sunset: number; night: number } {
  // t in [0, 1]: 0..0.38 day, 0.5 golden hour peak, 0.72..1.0 full night
  const sunset = Math.max(0, 1 - Math.abs(t - 0.52) / 0.34);
  const night = THREE.MathUtils.smoothstep(t, 0.42, 0.85);
  return { sunset, night };
}

export function SchoolMapCanvas({
  selectedId,
  onSelectBuilding,
  timeOfDay,
  showLabels,
  resetSignal,
}: SchoolMapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Store reactive props in refs so WebGL scene mounts once & never tears down
  const timeRef = useRef(timeOfDay);
  const showLabelsRef = useRef(showLabels);
  const onSelectRef = useRef(onSelectBuilding);
  const flyGoalRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
    active: boolean;
  }>({
    pos: new THREE.Vector3(...OVERVIEW_CAMERA.pos),
    target: new THREE.Vector3(...OVERVIEW_CAMERA.target),
    active: false,
  });

  const [webglLost, setWebglLost] = useState(false);

  useEffect(() => {
    timeRef.current = timeOfDay;
  }, [timeOfDay]);

  useEffect(() => {
    showLabelsRef.current = showLabels;
  }, [showLabels]);

  useEffect(() => {
    onSelectRef.current = onSelectBuilding;
  }, [onSelectBuilding]);

  // Trigger smooth camera fly-to when selected building changes
  useEffect(() => {
    if (!selectedId) return;
    const info = CAMPUS_BUILDINGS.find((b) => b.id === selectedId);
    if (!info) return;
    flyGoalRef.current = {
      pos: new THREE.Vector3(...info.camPos),
      target: new THREE.Vector3(...info.camTarget),
      active: true,
    };
  }, [selectedId]);

  // Trigger smooth camera fly-to overview on reset
  useEffect(() => {
    if (resetSignal === 0) return;
    flyGoalRef.current = {
      pos: new THREE.Vector3(...OVERVIEW_CAMERA.pos),
      target: new THREE.Vector3(...OVERVIEW_CAMERA.target),
      active: true,
    };
  }, [resetSignal]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Detect software WebGL strictly for rendering cost (never altering scene content)
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = _colDaySky.clone();
    scene.fog = new THREE.FogExp2(0x9ed8ff, 0.0036);

    // Studio environment reflection for crisp metals & glass
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.5, 520);
    camera.position.set(...OVERVIEW_CAMERA.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minPolarAngle = 0.14;
    controls.minDistance = 16;
    controls.maxDistance = 185;
    controls.target.set(...OVERVIEW_CAMERA.target);
    controls.update();

    // Cancel automatic camera fly-to when user drags/zooms manually
    const onControlsStart = () => {
      flyGoalRef.current.active = false;
    };
    controls.addEventListener('start', onControlsStart);

    // --- 3-Point Warm/Cool Lighting Rig ---
    const hemiLight = new THREE.HemisphereLight(0xdcf0ff, 0x7ca655, 0.85);
    hemiLight.position.set(0, 80, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7e2, 1.9);
    keyLight.position.set(58, 72, 42);
    keyLight.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      keyLight.shadow.mapSize.width = 2048;
      keyLight.shadow.mapSize.height = 2048;
      keyLight.shadow.camera.near = 10;
      keyLight.shadow.camera.far = 220;
      const d = 68;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.03;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9bc7ff, 0.55);
    rimLight.position.set(-55, 36, -65);
    scene.add(rimLight);

    // --- Sky Celestial Props (Sun, Moon & Twinkling Stars) ---
    const sunDisc = new THREE.Mesh(
      new THREE.SphereGeometry(5.5, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffe484, fog: false }),
    );
    sunDisc.position.set(95, 92, -85);
    scene.add(sunDisc);

    const moonDisc = new THREE.Mesh(
      new THREE.SphereGeometry(4.4, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xf4f7ff, fog: false }),
    );
    moonDisc.position.set(-75, 80, -90);
    moonDisc.visible = false;
    scene.add(moonDisc);

    // Starfield dome (visible at night)
    const starCount = 320;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * (Math.PI * 0.44);
      const rad = 185 + Math.random() * 45;
      starPositions[i * 3] = Math.sin(phi) * Math.cos(theta) * rad;
      starPositions[i * 3 + 1] = Math.cos(phi) * rad + 18;
      starPositions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * rad;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 1.8,
      transparent: true,
      opacity: 0,
      fog: false,
      depthWrite: false,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // --- Build Sam Pran Wittaya 3D Campus ---
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const campus = buildSamPranCampus(maxAniso, isSoftwareGl);
    scene.add(campus.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // --- Raycasting click-to-focus on buildings ---
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      // Only trigger click if pointer didn't drag the camera
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(campus.clickableGroups, true);
      if (hits.length > 0) {
        const bId = hits[0].object.userData.buildingId as string | undefined;
        if (bId) {
          onSelectRef.current(bId);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Hover pointer cursor feedback (throttled)
    let lastHoverCheck = 0;
    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 80) return;
      lastHoverCheck = now;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(campus.clickableGroups, true);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    // WebGL context loss safety
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglLost(true);
    };
    const onContextRestored = () => {
      setWebglLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Responsive ResizeObserver
    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // --- Animation Loop with smooth day/night lighting & software-WebGL pacing ---
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;
    let smoothTimeOfDay = timeRef.current;

    const applyAtmosphere = (t: number) => {
      const { sunset, night } = computeSkyFactor(t);

      // Sky & Fog gradient interpolation
      _colScratch.copy(_colDaySky).lerp(_colSunsetSky, sunset * 0.85).lerp(_colNightSky, night);
      (scene.background as THREE.Color).copy(_colScratch);
      (scene.fog as THREE.FogExp2).color.copy(_colScratch);
      (scene.fog as THREE.FogExp2).density = THREE.MathUtils.lerp(0.0032, 0.0048, night);

      // Sun/Moon arc
      const arcAngle = THREE.MathUtils.lerp(0.85, -0.35, t);
      keyLight.position.set(
        Math.cos(arcAngle) * 74,
        THREE.MathUtils.lerp(72, 26, Math.min(1, sunset * 0.9 + night * 0.2)),
        48 - night * 75,
      );
      keyLight.color.copy(_colSunDay).lerp(_colSunSunset, sunset * 0.9).lerp(_colMoonNight, night);
      keyLight.intensity = THREE.MathUtils.lerp(1.95, 0.42, night) + sunset * 0.15;

      // Hemisphere warm/cool balance
      hemiLight.color.copy(_colHemiSkyDay).lerp(_colHemiSkySunset, sunset * 0.7).lerp(_colHemiSkyNight, night);
      hemiLight.groundColor.copy(_colHemiGndDay).lerp(_colHemiGndNight, night);
      hemiLight.intensity = THREE.MathUtils.lerp(0.88, 0.32, night);

      // Rim light cools down subtly at night
      rimLight.intensity = THREE.MathUtils.lerp(0.55, 0.28, night);

      // Celestial bodies & twinkling stars
      sunDisc.visible = t < 0.72;
      sunDisc.position.set(95 - t * 90, 92 - t * 82, -85);
      moonDisc.visible = t > 0.48;
      moonDisc.position.set(-72 + (1 - t) * 40, 74, -95);
      starMat.opacity = THREE.MathUtils.smoothstep(t, 0.56, 0.9) * (0.85 + 0.15 * Math.sin(elapsed * 2.2));

      // Night illumination intensity ramp (smooth glow at dusk -> full bright at night)
      const lightRamp = THREE.MathUtils.smoothstep(t, 0.38, 0.78);

      // Building windows glow warm amber
      for (let i = 0; i < campus.windowMaterials.length; i++) {
        campus.windowMaterials[i].emissiveIntensity = lightRamp * 1.45;
      }
      // Street lamp bulbs
      for (let i = 0; i < campus.lampBulbMaterials.length; i++) {
        campus.lampBulbMaterials[i].emissiveIntensity = 0.12 + lightRamp * 2.8;
      }
      // Soft ground lamp glow halos
      for (let i = 0; i < campus.lampGlowMeshes.length; i++) {
        const mat = campus.lampGlowMeshes[i].material as THREE.MeshBasicMaterial;
        mat.opacity = lightRamp * 0.48;
      }
      // Dome interior flood fixtures
      for (let i = 0; i < campus.domeLightMaterials.length; i++) {
        campus.domeLightMaterials[i].emissiveIntensity = lightRamp * 2.2;
      }
      // Car headlights
      for (let i = 0; i < campus.carLightMaterials.length; i++) {
        campus.carLightMaterials[i].emissiveIntensity = lightRamp * 2.1;
      }
      // Budgeted real PointLights
      for (let i = 0; i < campus.nightPointLights.length; i++) {
        const p = campus.nightPointLights[i];
        p.light.intensity = lightRamp * p.maxIntensity;
      }
      // Tone mapping slightly brighter exposure at night for vivid cozy clarity
      renderer.toneMappingExposure = THREE.MathUtils.lerp(1.06, 1.24, night);

      // Clouds gently dim & fade into night sky
      campus.clouds.forEach((c) => {
        c.group.visible = t < 0.88;
        c.group.traverse((child) => {
          const m = child as THREE.Mesh;
          if (m.isMesh && m.material instanceof THREE.MeshStandardMaterial) {
            m.material.opacity = THREE.MathUtils.lerp(0.9, 0.18, night);
          }
        });
      });
    };

    const updateFloatingLabels = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const visible = showLabelsRef.current;

      for (let i = 0; i < CAMPUS_BUILDINGS.length; i++) {
        const b: CampusBuildingInfo = CAMPUS_BUILDINGS[i];
        const el = labelRefs.current[b.id];
        if (!el) continue;
        if (!visible) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }
        _vec3.set(b.labelPos[0], b.labelPos[1], b.labelPos[2]);
        _vec3.project(camera);

        const inFront = _vec3.z < 1 && _vec3.z > -1;
        const sx = (_vec3.x * 0.5 + 0.5) * w;
        const sy = (-_vec3.y * 0.5 + 0.5) * h;
        const onScreen = inFront && sx > 20 && sx < w - 20 && sy > 20 && sy < h - 20;

        if (onScreen) {
          el.style.opacity = '1';
          el.style.pointerEvents = 'auto';
          el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
        } else {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
        }
      }
    };

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.08, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      // Smoothly damp time of day slider transitions
      smoothTimeOfDay = THREE.MathUtils.damp(smoothTimeOfDay, timeRef.current, 6.0, dt);
      applyAtmosphere(smoothTimeOfDay);

      // Animate waving Thai flag
      const fGeo = campus.animatedFlag.geometry;
      const base = campus.animatedFlag.basePositions;
      const posAttr = fGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const bx = base[i * 3];
        const by = base[i * 3 + 1];
        const wave = Math.sin(bx * 1.9 - elapsed * 4.5) * 0.22 * (bx / 3.6);
        posAttr.setXYZ(i, bx, by + wave * 0.25, wave);
      }
      posAttr.needsUpdate = true;

      // Drift fluffy clouds slowly across the sky
      for (let i = 0; i < campus.clouds.length; i++) {
        const c = campus.clouds[i];
        c.group.position.x = ((c.baseX + elapsed * c.speed + 120) % 240) - 120;
      }

      // Gently cruise 2 cars along East perimeter road
      for (let i = 0; i < campus.cruisingCars.length; i++) {
        const car = campus.cruisingCars[i];
        car.t = (car.t + dt * car.speed) % 1;
        const zSpan = 72;
        const zPos = car.direction === 1 ? -32 + car.t * zSpan : 40 - car.t * zSpan;
        car.group.position.set(car.direction === 1 ? 39.6 : 42.4, 0.16, zPos);
        car.group.rotation.y = car.direction === 1 ? 0 : Math.PI;
      }

      // Smooth camera fly-to preset damping
      if (flyGoalRef.current.active) {
        _targetPos.copy(flyGoalRef.current.pos);
        _targetLook.copy(flyGoalRef.current.target);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 4.8, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 4.8, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 4.8, dt);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 5.2, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 5.2, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 5.2, dt);

        if (
          camera.position.distanceTo(_targetPos) < 0.25 &&
          controls.target.distanceTo(_targetLook) < 0.2
        ) {
          flyGoalRef.current.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);
      updateFloatingLabels();

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    // Apply initial atmosphere and kick off loop
    applyAtmosphere(smoothTimeOfDay);
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      campus.dispose();
      envTex.dispose();
      starGeo.dispose();
      starMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const isDarkUi = timeOfDay > 0.56;

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Dedicated isolated WebGL mount container */}
      <div ref={containerRef} className="h-full w-full" />

      {/* Projected 3D Floating Thai Building Labels */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {CAMPUS_BUILDINGS.map((b) => {
          const isSelected = selectedId === b.id;
          return (
            <button
              key={b.id}
              ref={(el) => {
                labelRefs.current[b.id] = el;
              }}
              type="button"
              onClick={() => onSelectBuilding(b.id)}
              style={{ opacity: 0, willChange: 'transform, opacity' }}
              className={`font-display absolute left-0 top-0 flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium shadow-md transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
                isSelected
                  ? 'border-2 border-amber-400 bg-slate-900 text-amber-300 shadow-lg'
                  : isDarkUi
                    ? 'border border-slate-500/70 bg-slate-900/90 text-slate-50 hover:border-amber-300 hover:bg-slate-800'
                    : 'border border-white bg-white/95 text-slate-800 hover:border-sky-400 hover:bg-sky-50'
              }`}
            >
              <span
                className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: b.color }}
                aria-hidden="true"
              />
              <span>{b.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Fallback message only if WebGL context is lost */}
      {webglLost && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-sky-100 px-6 text-center text-slate-800">
          <p className="font-display text-lg font-semibold">กำลังกู้คืนการแสดงผล 3 มิติ...</p>
          <p className="mt-1 text-sm text-slate-600">กรุณารอสักครู่หรือลองรีเฟรชหน้าเว็บ</p>
        </div>
      )}
    </div>
  );
}
