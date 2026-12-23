import * as THREE from 'three';
import {
  createContactShadowTexture,
  createDomeCourtTexture,
  createFootballFieldTexture,
  createParkingTexture,
  createRoofTileTexture,
  createSchoolSignTexture,
  createThaiFlagTexture,
} from './textures';

export interface AnimatedFlag {
  geometry: THREE.PlaneGeometry;
  basePositions: Float32Array;
}

export interface CruisingCar {
  group: THREE.Group;
  t: number;
  speed: number;
  direction: 1 | -1;
}

export interface CampusBuildResult {
  root: THREE.Group;
  clickableGroups: THREE.Object3D[];
  windowMaterials: THREE.MeshStandardMaterial[];
  lampBulbMaterials: THREE.MeshStandardMaterial[];
  lampGlowMeshes: THREE.Mesh[];
  domeLightMaterials: THREE.MeshStandardMaterial[];
  carLightMaterials: THREE.MeshStandardMaterial[];
  nightPointLights: Array<{ light: THREE.PointLight; maxIntensity: number }>;
  animatedFlag: AnimatedFlag;
  clouds: Array<{ group: THREE.Group; speed: number; baseX: number }>;
  cruisingCars: CruisingCar[];
  dispose: () => void;
}

function tagClickable(obj: THREE.Object3D, buildingId: string, registry: THREE.Object3D[]) {
  obj.userData.buildingId = buildingId;
  obj.traverse((child) => {
    child.userData.buildingId = buildingId;
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  registry.push(obj);
}

export function buildSamPranCampus(
  anisotropy: number,
  isSoftwareGl: boolean,
): CampusBuildResult {
  const root = new THREE.Group();
  const clickableGroups: THREE.Object3D[] = [];
  const windowMaterials: THREE.MeshStandardMaterial[] = [];
  const lampBulbMaterials: THREE.MeshStandardMaterial[] = [];
  const lampGlowMeshes: THREE.Mesh[] = [];
  const domeLightMaterials: THREE.MeshStandardMaterial[] = [];
  const carLightMaterials: THREE.MeshStandardMaterial[] = [];
  const nightPointLights: Array<{ light: THREE.PointLight; maxIntensity: number }> = [];
  const clouds: Array<{ group: THREE.Group; speed: number; baseX: number }> = [];
  const cruisingCars: CruisingCar[] = [];

  const textures: THREE.Texture[] = [];
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  // --- Shared Textures ---
  const footballTex = trackTex(createFootballFieldTexture(anisotropy));
  const domeCourtTex = trackTex(createDomeCourtTexture(anisotropy));
  const parkingTex = trackTex(createParkingTexture(anisotropy));
  const thaiFlagTex = trackTex(createThaiFlagTexture(anisotropy));
  const schoolSignTex = trackTex(createSchoolSignTexture(anisotropy));
  const contactShadowTex = trackTex(createContactShadowTexture());

  const slateRoofTex = trackTex(createRoofTileTexture('#4a5568', '#334155', '#64748b', anisotropy, 6, 2));
  const orangeRoofTex = trackTex(createRoofTileTexture('#d95d2b', '#b8421b', '#e87948', anisotropy, 6, 2));
  const yellowRoofTex = trackTex(createRoofTileTexture('#e0a92b', '#c28b16', '#f2c14e', anisotropy, 4, 3));
  const brownRoofTex = trackTex(createRoofTileTexture('#8c7a6b', '#6d5d50', '#a39181', anisotropy, 4, 2));
  const domeRoofTex = trackTex(createRoofTileTexture('#dc4a2e', '#b5361e', '#ef674c', anisotropy, 5, 3));

  // --- Shared Materials ---
  const matGround = new THREE.MeshStandardMaterial({
    color: 0x8bc359,
    roughness: 0.95,
    metalness: 0.0,
    flatShading: true,
  });
  const matLawn = new THREE.MeshStandardMaterial({
    color: 0x76b947,
    roughness: 0.92,
    metalness: 0.0,
  });
  const matRoad = new THREE.MeshStandardMaterial({
    color: 0x454d58,
    roughness: 0.88,
    metalness: 0.04,
  });
  const matRoadLine = new THREE.MeshStandardMaterial({
    color: 0xf4f6f8,
    roughness: 0.8,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const matSidewalk = new THREE.MeshStandardMaterial({
    color: 0xd8dce0,
    roughness: 0.88,
  });
  const matPlinth = new THREE.MeshStandardMaterial({
    color: 0xcbd2d9,
    roughness: 0.86,
  });
  const matWallCream = new THREE.MeshStandardMaterial({
    color: 0xf7f3ea,
    roughness: 0.82,
  });
  const matWallWarmYellow = new THREE.MeshStandardMaterial({
    color: 0xf7df8c,
    roughness: 0.8,
  });
  const matWallCoolWhite = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.78,
  });
  const matTrimDark = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.65,
    metalness: 0.15,
  });
  const matTrimWood = new THREE.MeshStandardMaterial({
    color: 0x8d5b3c,
    roughness: 0.82,
  });
  const matMetalWhite = new THREE.MeshStandardMaterial({
    color: 0xeff2f5,
    roughness: 0.42,
    metalness: 0.45,
  });
  const matMetalSilver = new THREE.MeshStandardMaterial({
    color: 0xd0d7de,
    roughness: 0.28,
    metalness: 0.82,
  });
  const matGold = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.26,
    metalness: 0.86,
  });
  const matFencePillar = new THREE.MeshStandardMaterial({
    color: 0xeae2d2,
    roughness: 0.85,
  });
  const matFenceIron = new THREE.MeshStandardMaterial({
    color: 0x374151,
    roughness: 0.48,
    metalness: 0.65,
  });

  // Glowing night-reactive window materials
  const makeWindowMat = (dayColor: number, nightEmissive: number) => {
    const m = new THREE.MeshStandardMaterial({
      color: dayColor,
      roughness: 0.22,
      metalness: 0.2,
      emissive: new THREE.Color(nightEmissive),
      emissiveIntensity: 0,
    });
    windowMaterials.push(m);
    return m;
  };
  const matWinCool = makeWindowMat(0x7fb3d5, 0xffd166);
  const matWinWarm = makeWindowMat(0x6497b1, 0xffc857);
  const matWinHall = makeWindowMat(0x88b4cc, 0xffe082);

  // Helper: pitched hipped roof via scaled 4-sided pyramid/extruded prism
  const createGableRoof = (
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    overhang = 0.6,
  ) => {
    const shape = new THREE.Shape();
    const hw = d / 2 + overhang;
    shape.moveTo(-hw, 0);
    shape.lineTo(0, h);
    shape.lineTo(hw, 0);
    shape.closePath();

    const len = w + overhang * 2;
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: len,
      bevelEnabled: false,
    });
    geo.rotateY(Math.PI / 2);
    geo.translate(-len / 2, 0, 0);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  // Helper: subtle contact shadow under major structures (above campusBase top y=0.06)
  const addShadowPlane = (parent: THREE.Group, w: number, d: number, y = 0.075) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.42,
      }),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.y = y;
    parent.add(m);
  };

  // Helper: glow disc for street lamps at night
  const lampGlowMatBase = new THREE.MeshBasicMaterial({
    map: contactShadowTex,
    color: 0xffd56b,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  // =========================================================
  // 1. EXTENDED TERRAIN & LOW-POLY PERIMETER HILLS
  // =========================================================
  const terrain = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), matGround);
  terrain.rotation.x = -Math.PI / 2;
  terrain.position.y = -0.15;
  terrain.receiveShadow = true;
  root.add(terrain);

  // Rolling low-poly hills on the distant perimeter
  const hillColors = [0x7eb653, 0x6ea649, 0x86c05e];
  const hillData: Array<[number, number, number, number, number]> = [
    [-110, -90, 38, 12, 0],
    [-40, -118, 45, 14, 1],
    [45, -115, 42, 11, 2],
    [125, -80, 44, 15, 1],
    [135, 10, 46, 13, 0],
    [120, 95, 40, 14, 2],
    [45, 122, 48, 11, 0],
    [-55, 118, 46, 13, 1],
    [-128, 70, 44, 15, 2],
    [-132, -12, 40, 12, 1],
  ];
  hillData.forEach(([x, z, r, h, cIdx]) => {
    const hill = new THREE.Mesh(
      new THREE.DodecahedronGeometry(r, 1),
      new THREE.MeshStandardMaterial({
        color: hillColors[cIdx],
        roughness: 0.96,
        flatShading: true,
      }),
    );
    hill.scale.set(1.2, h / r, 1.0);
    hill.position.set(x, -2.5, z);
    hill.receiveShadow = true;
    root.add(hill);
  });

  // Campus main flat manicured turf slab
  const campusBase = new THREE.Mesh(new THREE.BoxGeometry(92, 0.22, 110), matLawn);
  campusBase.position.set(-1, -0.05, 1);
  campusBase.receiveShadow = true;
  root.add(campusBase);

  // =========================================================
  // 2. CAMPUS ROADS, SIDEWALKS & CROSSWALKS
  // =========================================================
  const roadGroup = new THREE.Group();
  const addRoadStrip = (
    cx: number,
    cz: number,
    w: number,
    d: number,
    dashedAxis: 'x' | 'z' | 'none' = 'none',
  ) => {
    // Sidewalk border
    const curb = new THREE.Mesh(new THREE.BoxGeometry(w + 1.1, 0.14, d + 1.1), matSidewalk);
    curb.position.set(cx, 0.04, cz);
    curb.receiveShadow = true;
    roadGroup.add(curb);

    // Asphalt strip
    const asphalt = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, d), matRoad);
    asphalt.position.set(cx, 0.07, cz);
    asphalt.receiveShadow = true;
    roadGroup.add(asphalt);

    // Dashed white centerline
    if (dashedAxis === 'x') {
      const count = Math.floor(w / 4.2);
      for (let i = 0; i < count; i++) {
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.22), matRoadLine);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(cx - w / 2 + 2.1 + i * 4.2, 0.165, cz);
        roadGroup.add(dash);
      }
    } else if (dashedAxis === 'z') {
      const count = Math.floor(d / 4.2);
      for (let i = 0; i < count; i++) {
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 2.0), matRoadLine);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(cx, 0.165, cz - d / 2 + 2.1 + i * 4.2);
        roadGroup.add(dash);
      }
    }
  };

  // North Road (connects exterior main road through NE gate across the top)
  addRoadStrip(26, -35, 134, 6.2, 'x');
  // Central Vertical Road (separates West zone from Central Sports zone)
  addRoadStrip(-12, 1.5, 6.2, 74, 'z');
  // South Horizontal Road (between Flagpole Plaza / Dome and Building 2)
  addRoadStrip(16, 38.5, 58, 6.2, 'x');
  // East Perimeter Road (North-South along the right edge)
  addRoadStrip(41, 10, 6.0, 94, 'z');

  // Smooth intersection overlays (hide dashes at junctions)
  const addJunction = (cx: number, cz: number, size = 6.25) => {
    const j = new THREE.Mesh(new THREE.BoxGeometry(size, 0.164, size), matRoad);
    j.position.set(cx, 0.072, cz);
    j.receiveShadow = true;
    roadGroup.add(j);
  };
  addJunction(-12, -35);
  addJunction(41, -35);
  addJunction(-12, 38.5);
  addJunction(41, 38.5);

  // Cute zebra crosswalk near Main Gate and near Building 2 / Flagpole
  const addCrosswalk = (cx: number, cz: number, axis: 'x' | 'z') => {
    for (let i = -2; i <= 2; i++) {
      const stripe = new THREE.Mesh(
        new THREE.PlaneGeometry(axis === 'x' ? 0.45 : 2.1, axis === 'x' ? 2.1 : 0.45),
        matRoadLine,
      );
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(
        cx + (axis === 'x' ? i * 0.9 : 0),
        0.172,
        cz + (axis === 'z' ? i * 0.9 : 0),
      );
      roadGroup.add(stripe);
    }
  };
  addCrosswalk(35, -35, 'z');
  addCrosswalk(17, 38.5, 'z');
  addCrosswalk(-12, 20.5, 'x');

  root.add(roadGroup);

  // =========================================================
  // 3. CAMPUS PERIMETER WALL & MAIN GATE (NE ENTRANCE)
  // =========================================================
  const addFenceSegment = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    posts = 6,
  ) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);

    const g = new THREE.Group();
    g.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
    g.rotation.y = angle;

    // Low concrete wall
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.95, len), matFencePillar);
    wall.position.y = 0.475;
    wall.castShadow = true;
    wall.receiveShadow = true;
    g.add(wall);

    // Iron top rail
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.9, len), matFenceIron);
    rail.position.y = 1.4;
    rail.castShadow = true;
    g.add(rail);

    for (let i = 0; i <= posts; i++) {
      const pz = -len / 2 + (len * i) / posts;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.2, 0.75), matFencePillar);
      post.position.set(0, 1.1, pz);
      post.castShadow = true;
      g.add(post);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.95), matGold);
      cap.position.set(0, 2.25, pz);
      g.add(cap);
    }
    root.add(g);
  };

  // North boundary (leaving opening at NE corner for main gate)
  addFenceSegment(-46, -52, 44.5, -52, 10);
  // East boundary south of main gate
  addFenceSegment(44.5, -29.5, 44.5, 55.5, 9);
  // East boundary north of main gate
  addFenceSegment(44.5, -52, 44.5, -40.5, 2);
  // South boundary
  addFenceSegment(-46, 55.5, 44.5, 55.5, 10);
  // West boundary
  addFenceSegment(-46, -52, -46, 55.5, 11);

  // --- MAIN GATE (ประตูหน้าโรงเรียน) ---
  const gateGroup = new THREE.Group();
  gateGroup.position.set(44.5, 0, -35);

  const pillarCoords = [-4.6, 4.6];
  pillarCoords.forEach((pz) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.7, 2.1), matPlinth);
    base.position.set(0, 0.35, pz);
    gateGroup.add(base);

    const col = new THREE.Mesh(new THREE.BoxGeometry(1.5, 6.2, 1.5), matFencePillar);
    col.position.set(0, 3.6, pz);
    gateGroup.add(col);

    const band = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.45, 1.75), matGold);
    band.position.set(0, 6.7, pz);
    gateGroup.add(band);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), matGold);
    finial.position.set(0, 7.2, pz);
    gateGroup.add(finial);

    // Subtle open iron gate leaf
    const gateLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.2, 3.2), matFenceIron);
    gateLeaf.position.set(-1.7, 1.7, pz > 0 ? pz - 0.8 : pz + 0.8);
    gateLeaf.rotation.y = pz > 0 ? Math.PI * 0.46 : -Math.PI * 0.46;
    gateGroup.add(gateLeaf);
  });

  // Grand School Signboard Arch spanning across the entrance
  const archBeam = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.6, 10.6), new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.45 }));
  archBeam.position.set(0, 6.5, 0);
  gateGroup.add(archBeam);

  const archRoof = createGableRoof(10.8, 1.15, 1.9, new THREE.MeshStandardMaterial({ map: orangeRoofTex, roughness: 0.72 }), 0.35);
  archRoof.rotation.y = Math.PI / 2;
  archRoof.position.set(0, 7.8, 0);
  gateGroup.add(archRoof);

  // School name plaque facing both East (outside) & West (inside)
  const signMat = new THREE.MeshStandardMaterial({
    map: schoolSignTex,
    roughness: 0.4,
    metalness: 0.1,
    emissive: new THREE.Color(0xfff3c4),
    emissiveIntensity: 0.0,
  });
  windowMaterials.push(signMat);
  const signEast = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 2.1), signMat);
  signEast.rotation.y = Math.PI / 2;
  signEast.position.set(0.68, 6.5, 0);
  gateGroup.add(signEast);

  const signWest = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 2.1), signMat);
  signWest.rotation.y = -Math.PI / 2;
  signWest.position.set(-0.68, 6.5, 0);
  gateGroup.add(signWest);

  // Guard booth right beside gate
  const booth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.0, 2.8), matWallCream);
  booth.position.set(-3.2, 1.5, -5.8);
  gateGroup.add(booth);
  const boothWin = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, 2.95), matWinWarm);
  boothWin.position.set(-3.2, 1.85, -5.8);
  gateGroup.add(boothWin);
  const boothRoof = createGableRoof(3.6, 1.0, 3.2, new THREE.MeshStandardMaterial({ map: orangeRoofTex, roughness: 0.72 }), 0.4);
  boothRoof.position.set(-3.2, 3.0, -5.8);
  gateGroup.add(boothRoof);

  // Drop-off terracotta pavilion inside entrance (seen below north road in map!)
  const pavGroup = new THREE.Group();
  pavGroup.position.set(27, 0, -28.5);
  const pavBase = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.35, 4.6), matPlinth);
  pavBase.position.y = 0.175;
  pavGroup.add(pavBase);
  const pavWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.7, 3.6), matWallCream);
  pavWall.position.y = 1.7;
  pavGroup.add(pavWall);
  const pavRoof = createGableRoof(8.0, 1.8, 4.6, new THREE.MeshStandardMaterial({ map: orangeRoofTex, roughness: 0.74 }), 0.7);
  pavRoof.position.y = 3.05;
  pavGroup.add(pavRoof);
  root.add(pavGroup);

  // Gate point light
  const gateLight = new THREE.PointLight(0xffcf70, 0, 24, 1.5);
  gateLight.position.set(43.5, 5.5, -35);
  root.add(gateLight);
  nightPointLights.push({ light: gateLight, maxIntensity: 26 });

  tagClickable(gateGroup, 'gate', clickableGroups);
  root.add(gateGroup);

  // =========================================================
  // 4. ตึก 1 (BUILDING 1 - North long 3-story gray-roof building)
  // =========================================================
  const b1 = new THREE.Group();
  b1.position.set(13, 0, -44.5);
  addShadowPlane(b1, 46, 13);

  const b1Base = new THREE.Mesh(new THREE.BoxGeometry(42.5, 0.5, 9.6), matPlinth);
  b1Base.position.y = 0.25;
  b1.add(b1Base);

  const b1Body = new THREE.Mesh(new THREE.BoxGeometry(41.5, 8.8, 8.6), matWallCoolWhite);
  b1Body.position.y = 4.9;
  b1.add(b1Body);

  // Three horizontal corridor slab bands & railings facing the road
  for (let f = 1; f <= 3; f++) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(41.9, 0.35, 9.2), matTrimDark);
    slab.position.y = 0.5 + (f - 1) * 2.95 + 2.65;
    b1.add(slab);

    if (f < 3) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(41.2, 0.72, 0.25), matMetalWhite);
      rail.position.set(0, 0.5 + f * 2.95 + 0.36, 4.42);
      b1.add(rail);
    }

    // Glowing window bays front & back
    for (let i = -8; i <= 8; i++) {
      const wx = i * 2.25;
      const wy = 0.5 + (f - 1) * 2.95 + 1.55;
      const wf = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.35, 0.2), matWinCool);
      wf.position.set(wx, wy, 4.26);
      b1.add(wf);

      const wb = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.35, 0.2), matWinCool);
      wb.position.set(wx, wy, -4.26);
      b1.add(wb);
    }
  }

  // Vertical architectural fins
  for (let i = -9; i <= 9; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 8.9, 0.6), matWallCoolWhite);
    fin.position.set(i * 2.25 + 1.12, 4.95, 4.35);
    b1.add(fin);
  }

  // Slate gray pitched roof
  const b1Roof = createGableRoof(42.2, 3.1, 9.4, new THREE.MeshStandardMaterial({ map: slateRoofTex, roughness: 0.68 }), 0.85);
  b1Roof.position.y = 9.3;
  b1.add(b1Roof);

  // Subtle entrance steps facing South (road)
  const b1Steps = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.45, 2.2), matSidewalk);
  b1Steps.position.set(0, 0.22, 5.4);
  b1.add(b1Steps);

  const b1Light = new THREE.PointLight(0xffd27a, 0, 26, 1.5);
  b1Light.position.set(13, 6.0, -37);
  root.add(b1Light);
  nightPointLights.push({ light: b1Light, maxIntensity: 22 });

  tagClickable(b1, 'building1', clickableGroups);
  root.add(b1);

  // =========================================================
  // 5. ตึก 2 (BUILDING 2 - South long terracotta-roof building behind Flagpole)
  // =========================================================
  const b2 = new THREE.Group();
  b2.position.set(17, 0, 48);
  addShadowPlane(b2, 40, 12.5);

  const b2Base = new THREE.Mesh(new THREE.BoxGeometry(36.5, 0.55, 9.2), matPlinth);
  b2Base.position.y = 0.275;
  b2.add(b2Base);

  const b2Body = new THREE.Mesh(new THREE.BoxGeometry(35.6, 8.6, 8.2), matWallCream);
  b2Body.position.y = 4.85;
  b2.add(b2Body);

  // Floors, wooden balcony railings & warm windows
  for (let f = 1; f <= 3; f++) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(36.2, 0.3, 8.9), matTrimWood);
    slab.position.y = 0.55 + (f - 1) * 2.85 + 2.6;
    b2.add(slab);

    if (f >= 2) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(35.2, 0.72, 0.24), matTrimWood);
      rail.position.set(0, 0.55 + (f - 1) * 2.85 + 0.38, -4.25);
      b2.add(rail);
    }

    for (let i = -7; i <= 7; i++) {
      const wx = i * 2.2;
      const wy = 0.55 + (f - 1) * 2.85 + 1.5;
      const wf = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.32, 0.2), matWinWarm);
      wf.position.set(wx, wy, -4.08);
      b2.add(wf);

      const wb = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.32, 0.2), matWinWarm);
      wb.position.set(wx, wy, 4.08);
      b2.add(wb);
    }
  }

  // Central protruding front entrance gable facing North (Flagpole!)
  const b2Porch = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.6, 2.2), matWallCream);
  b2Porch.position.set(0, 2.35, -4.9);
  b2.add(b2Porch);
  const b2PorchRoof = createGableRoof(3.0, 2.0, 7.6, new THREE.MeshStandardMaterial({ map: orangeRoofTex, roughness: 0.72 }), 0.4);
  b2PorchRoof.rotation.y = Math.PI / 2;
  b2PorchRoof.position.set(0, 4.15, -4.9);
  b2.add(b2PorchRoof);

  // Main terracotta orange pitched roof
  const b2Roof = createGableRoof(36.4, 3.4, 9.0, new THREE.MeshStandardMaterial({ map: orangeRoofTex, roughness: 0.74 }), 0.9);
  b2Roof.position.y = 9.15;
  b2.add(b2Roof);

  tagClickable(b2, 'building2', clickableGroups);
  root.add(b2);

  // =========================================================
  // 6. ตึก 3 (BUILDING 3 - West golden-yellow vertical building)
  // =========================================================
  const b3 = new THREE.Group();
  b3.position.set(-21, 0, 25.5);
  addShadowPlane(b3, 14, 31);

  const b3Base = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.55, 29.0), matPlinth);
  b3Base.position.y = 0.275;
  b3.add(b3Base);

  const b3Body = new THREE.Mesh(new THREE.BoxGeometry(8.4, 8.8, 28.0), matWallWarmYellow);
  b3Body.position.y = 4.95;
  b3.add(b3Body);

  // Golden yellow pitched roof oriented N-S
  const b3Roof = createGableRoof(28.6, 3.0, 9.2, new THREE.MeshStandardMaterial({ map: yellowRoofTex, roughness: 0.7 }), 0.75);
  b3Roof.rotation.y = Math.PI / 2;
  b3Roof.position.y = 9.35;
  b3.add(b3Roof);

  for (let f = 1; f <= 3; f++) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.3, 28.4), new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.7 }));
    slab.position.y = 0.55 + (f - 1) * 2.9 + 2.65;
    b3.add(slab);

    for (let i = -5; i <= 5; i++) {
      const wz = i * 2.35;
      const wy = 0.55 + (f - 1) * 2.9 + 1.5;
      const we = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.35, 1.45), matWinWarm);
      we.position.set(4.16, wy, wz);
      b3.add(we);

      const ww = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.35, 1.45), matWinWarm);
      ww.position.set(-4.16, wy, wz);
      b3.add(ww);
    }
  }

  // Cute attached West wings matching the map
  const wing1 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 4.6, 8.2), matWallWarmYellow);
  wing1.position.set(-7.6, 2.3, -9.2);
  b3.add(wing1);
  const wing1Roof = createGableRoof(8.4, 1.8, 7.2, new THREE.MeshStandardMaterial({ map: yellowRoofTex, roughness: 0.7 }), 0.5);
  wing1Roof.rotation.y = Math.PI / 2;
  wing1Roof.position.set(-7.6, 4.6, -9.2);
  b3.add(wing1Roof);

  const wing2 = new THREE.Mesh(new THREE.BoxGeometry(6.2, 4.2, 6.2), matWallWarmYellow);
  wing2.position.set(-7.4, 2.1, 1.8);
  b3.add(wing2);
  const wing2Roof = createGableRoof(6.6, 1.6, 6.6, new THREE.MeshStandardMaterial({ map: yellowRoofTex, roughness: 0.7 }), 0.45);
  wing2Roof.position.set(-7.4, 4.2, 1.8);
  b3.add(wing2Roof);

  // Small blue entrance canopy near south-west edge of Building 3
  const b3Shed = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.0, 9.0), matWallCream);
  b3Shed.position.set(-6.4, 1.5, 9.2);
  b3.add(b3Shed);
  const b3ShedRoof = createGableRoof(9.4, 1.2, 4.6, new THREE.MeshStandardMaterial({ map: yellowRoofTex, roughness: 0.72 }), 0.35);
  b3ShedRoof.rotation.y = Math.PI / 2;
  b3ShedRoof.position.set(-6.4, 3.0, 9.2);
  b3.add(b3ShedRoof);

  tagClickable(b3, 'building3', clickableGroups);
  root.add(b3);

  // =========================================================
  // 7. สนามฟุตบอล (CENTRAL FOOTBALL FIELD)
  // =========================================================
  const fieldGroup = new THREE.Group();
  fieldGroup.position.set(17, 0, -10);

  const fieldMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(28.5, 40.5),
    new THREE.MeshStandardMaterial({
      map: footballTex,
      roughness: 0.92,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  fieldMesh.rotation.x = -Math.PI / 2;
  fieldMesh.position.y = 0.08;
  fieldMesh.receiveShadow = true;
  fieldGroup.add(fieldMesh);

  // 2 Crisp Low Poly Soccer Goals (North & South)
  const addGoal = (gz: number, facing: 1 | -1) => {
    const gg = new THREE.Group();
    gg.position.set(0, 0.08, gz);
    const postMat = matMetalWhite;
    const netMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.38,
      wireframe: true,
    });
    const gw = 5.4;
    const gh = 2.0;
    const gd = 1.3;

    const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, gh, 8), postMat);
    pL.position.set(-gw / 2, gh / 2, 0);
    const pR = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, gh, 8), postMat);
    pR.position.set(gw / 2, gh / 2, 0);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, gw + 0.2, 8), postMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, gh, 0);
    gg.add(pL, pR, bar);

    const net = new THREE.Mesh(new THREE.BoxGeometry(gw, gh, gd), netMat);
    net.position.set(0, gh / 2, (-facing * gd) / 2);
    gg.add(net);
    fieldGroup.add(gg);
  };
  addGoal(-18.2, 1);
  addGoal(18.2, -1);

  // Corner flags
  const flagCorners: Array<[number, number]> = [
    [-12.2, -18.2],
    [12.2, -18.2],
    [-12.2, 18.2],
    [12.2, 18.2],
  ];
  flagCorners.forEach(([fx, fz]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 6), matMetalWhite);
    pole.position.set(fx, 0.72, fz);
    fieldGroup.add(pole);
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.28, 0.04), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.7 }));
    cloth.position.set(fx + 0.22, 1.2, fz);
    fieldGroup.add(cloth);
  });

  // Cute soccer ball at center spot
  const ball = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.32, 0),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 }),
  );
  ball.position.set(0, 0.4, 0);
  fieldGroup.add(ball);

  tagClickable(fieldGroup, 'football', clickableGroups);
  root.add(fieldGroup);

  // =========================================================
  // 8. สแตนด์เชียร์ 4 สี (YELLOW, GREEN, BLUE, PURPLE) + อาคารรวมใจ
  // =========================================================
  const standsGroup = new THREE.Group();
  const buildCheerStand = (
    zPos: number,
    length: number,
    mainColor: number,
    darkColor: number,
  ) => {
    const sg = new THREE.Group();
    sg.position.set(-4.4, 0, zPos);

    const base = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.35, length + 0.4), matPlinth);
    base.position.y = 0.175;
    sg.add(base);

    const matMain = new THREE.MeshStandardMaterial({ color: mainColor, roughness: 0.65 });
    const matDark = new THREE.MeshStandardMaterial({ color: darkColor, roughness: 0.72 });

    // 5 stepped seating tiers facing East (toward the football field!)
    const tiers = 5;
    for (let t = 0; t < tiers; t++) {
      const th = 0.62 * (t + 1);
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.95, th, length), t % 2 === 0 ? matMain : matDark);
      step.position.set(1.9 - t * 0.92, 0.35 + th / 2, 0);
      sg.add(step);
    }

    // Slanted colorful shade canopy on top
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.25, length + 0.8), matMain);
    canopy.position.set(-0.2, 5.2, 0);
    canopy.rotation.z = -0.18;
    sg.add(canopy);

    // 4 steel support columns
    [-length / 2 + 0.35, length / 2 - 0.35].forEach((cz) => {
      const pFront = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 4.7, 6), matMetalWhite);
      pFront.position.set(1.95, 2.5, cz);
      const pBack = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 5.6, 6), matMetalWhite);
      pBack.position.set(-2.1, 2.9, cz);
      sg.add(pFront, pBack);
    });

    standsGroup.add(sg);
  };

  buildCheerStand(-24.8, 7.6, 0xfacc15, 0xeab308); // Yellow
  buildCheerStand(-15.5, 7.6, 0x22c55e, 0x16a34a); // Green
  buildCheerStand(0.8, 7.4, 0x3b82f6, 0x2563eb);   // Blue
  buildCheerStand(9.1, 6.8, 0xa855f7, 0x7e22ce);   // Purple

  tagClickable(standsGroup, 'stands', clickableGroups);
  root.add(standsGroup);

  // --- อาคารรวมใจ (Ruamjai Building between green & blue stands) ---
  const ruamjai = new THREE.Group();
  ruamjai.position.set(-4.4, 0, -7.2);
  addShadowPlane(ruamjai, 7.6, 7.0);

  const rjBase = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.45, 5.8), matPlinth);
  rjBase.position.y = 0.225;
  ruamjai.add(rjBase);

  const rjBody = new THREE.Mesh(new THREE.BoxGeometry(5.0, 3.6, 5.0), matWallCream);
  rjBody.position.y = 2.25;
  ruamjai.add(rjBody);

  const rjAccent = new THREE.Mesh(new THREE.BoxGeometry(5.15, 0.55, 5.15), new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.65 }));
  rjAccent.position.y = 3.9;
  ruamjai.add(rjAccent);

  const rjWin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.5, 3.0), matWinHall);
  rjWin.position.set(2.52, 2.2, 0);
  ruamjai.add(rjWin);

  const rjRoof = createGableRoof(5.4, 1.9, 5.4, new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.65 }), 0.55);
  rjRoof.position.y = 4.1;
  ruamjai.add(rjRoof);

  tagClickable(ruamjai, 'ruamjai', clickableGroups);
  root.add(ruamjai);

  // =========================================================
  // 9. ลานโดมหลังคาสีแดง (CURVED RED DOME COURT)
  // =========================================================
  const domeGroup = new THREE.Group();
  domeGroup.position.set(17, 0, 20.5);
  addShadowPlane(domeGroup, 33, 17);

  // Basketball court floor
  const courtSlab = new THREE.Mesh(new THREE.BoxGeometry(30, 0.28, 14.2), matPlinth);
  courtSlab.position.y = 0.14;
  domeGroup.add(courtSlab);

  const courtSurface = new THREE.Mesh(
    new THREE.PlaneGeometry(29.4, 13.8),
    new THREE.MeshStandardMaterial({
      map: domeCourtTex,
      roughness: 0.72,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  courtSurface.rotation.x = -Math.PI / 2;
  courtSurface.position.y = 0.29;
  courtSurface.receiveShadow = true;
  domeGroup.add(courtSurface);

  // Steel arched ribs & side columns
  const domeSpanZ = 14.2;
  const domeLengthX = 30.2;
  const domeRadius = domeSpanZ / 2 + 0.3;
  const columnH = 4.6;

  [-14.4, -7.2, 0, 7.2, 14.4].forEach((rx) => {
    [-domeSpanZ / 2 + 0.3, domeSpanZ / 2 - 0.3].forEach((rz) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, columnH, 8), matMetalWhite);
      col.position.set(rx, columnH / 2 + 0.2, rz);
      domeGroup.add(col);
    });

    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(domeRadius - 0.25, 0.18, 6, 20, Math.PI),
      matMetalWhite,
    );
    arch.rotation.y = Math.PI / 2;
    arch.scale.set(1.0, 0.62, 1.0);
    arch.position.set(rx, columnH + 0.05, 0);
    domeGroup.add(arch);
  });

  // Curved barrel-vault vibrant terracotta-red roof
  const domeRoofGeo = new THREE.CylinderGeometry(
    domeRadius,
    domeRadius,
    domeLengthX,
    24,
    1,
    true,
    0,
    Math.PI,
  );
  domeRoofGeo.rotateZ(Math.PI / 2);
  domeRoofGeo.scale(1.0, 0.62, 1.0);
  const domeRoof = new THREE.Mesh(
    domeRoofGeo,
    new THREE.MeshStandardMaterial({
      map: domeRoofTex,
      roughness: 0.62,
      metalness: 0.08,
      side: THREE.DoubleSide,
    }),
  );
  domeRoof.position.y = columnH + 0.18;
  domeGroup.add(domeRoof);

  // Subtle decorative ridge skylight trim along top of dome
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(domeLengthX + 0.3, 0.35, 1.0), matMetalWhite);
  ridge.position.y = columnH + domeRadius * 0.62 + 0.22;
  domeGroup.add(ridge);

  // 2 Cute Basketball Hoops inside the dome
  [-12.2, 12.2].forEach((hx) => {
    const dir = hx < 0 ? 1 : -1;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 3.0, 8), matTrimDark);
    pole.position.set(hx, 1.75, 0);
    domeGroup.add(pole);
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.15, 1.75), matWallCoolWhite);
    board.position.set(hx + dir * 0.35, 3.15, 0);
    domeGroup.add(board);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 6, 12), new THREE.MeshStandardMaterial({ color: 0xea580c }));
    rim.rotation.x = Math.PI / 2;
    rim.position.set(hx + dir * 0.68, 2.85, 0);
    domeGroup.add(rim);
  });

  // Hanging interior dome LED fixtures (glow warmly at night!)
  const domeBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    roughness: 0.2,
    emissive: new THREE.Color(0xffe082),
    emissiveIntensity: 0,
  });
  domeLightMaterials.push(domeBulbMat);
  [-9, 0, 9].forEach((lx) => {
    [-3, 3].forEach((lz) => {
      const fixture = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.22, 0.55), domeBulbMat);
      fixture.position.set(lx, 6.2, lz);
      domeGroup.add(fixture);
    });
  });

  // Dome night interior floodlight
  const domePointLight = new THREE.PointLight(0xffe4a0, 0, 34, 1.3);
  domePointLight.position.set(17, 6.2, 20.5);
  root.add(domePointLight);
  nightPointLights.push({ light: domePointLight, maxIntensity: 48 });

  tagClickable(domeGroup, 'dome', clickableGroups);
  root.add(domeGroup);

  // =========================================================
  // 10. ลานเสาธงชาติ (FLAGPOLE PLAZA directly in front of Building 2)
  // =========================================================
  const flagGroup = new THREE.Group();
  flagGroup.position.set(17, 0, 31.8);

  const plaza = new THREE.Mesh(
    new THREE.BoxGeometry(11.5, 0.24, 5.4),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8 }),
  );
  plaza.position.y = 0.12;
  flagGroup.add(plaza);

  // Tiered marble plinth
  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.35, 0.5, 8), matWallCoolWhite);
  tier1.position.y = 0.45;
  flagGroup.add(tier1);
  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.4, 0.9, 8), matWallCream);
  tier2.position.y = 1.05;
  flagGroup.add(tier2);

  // Decorative gold ring on plinth
  const plinthTrim = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.08, 6, 16), matGold);
  plinthTrim.rotation.x = Math.PI / 2;
  plinthTrim.position.y = 1.5;
  flagGroup.add(plinthTrim);

  // Tapered silver flagpole
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.22, 12.2, 10), matMetalSilver);
  pole.position.y = 7.4;
  flagGroup.add(pole);

  const poleBall = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), matGold);
  poleBall.position.y = 13.65;
  flagGroup.add(poleBall);

  // Animated waving Thai tricolor flag
  const flagGeo = new THREE.PlaneGeometry(3.6, 2.3, 12, 6);
  flagGeo.translate(1.8, 0, 0);
  const basePositions = new Float32Array(flagGeo.attributes.position.array);
  const flagMesh = new THREE.Mesh(
    flagGeo,
    new THREE.MeshStandardMaterial({
      map: thaiFlagTex,
      roughness: 0.7,
      side: THREE.DoubleSide,
    }),
  );
  flagMesh.position.set(0.08, 12.15, 0);
  flagMesh.rotation.y = 0.18;
  flagGroup.add(flagMesh);

  // Tiny flower planters flanking the flagpole plaza
  [-4.4, 4.4].forEach((px) => {
    const planter = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55, 2.8), matPlinth);
    planter.position.set(px, 0.45, 0);
    flagGroup.add(planter);
    [-0.75, 0, 0.75].forEach((fz, idx) => {
      const bush = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.5, 0),
        new THREE.MeshStandardMaterial({
          color: idx === 1 ? 0xf472b6 : 0x4ade80,
          roughness: 0.85,
          flatShading: true,
        }),
      );
      bush.position.set(px, 0.95, fz);
      flagGroup.add(bush);
    });
  });

  const flagLight = new THREE.PointLight(0xfff1c9, 0, 22, 1.5);
  flagLight.position.set(17, 4.2, 31.8);
  root.add(flagLight);
  nightPointLights.push({ light: flagLight, maxIntensity: 24 });

  tagClickable(flagGroup, 'flagpole', clickableGroups);
  root.add(flagGroup);

  // =========================================================
  // 11. หอประชุม / โรงอาหารด้านใน (AUDITORIUM & INDOOR CANTEEN)
  // =========================================================
  const aud = new THREE.Group();
  aud.position.set(-29, 0, -8);
  addShadowPlane(aud, 25, 16);

  const audBase = new THREE.Mesh(new THREE.BoxGeometry(22.5, 0.55, 12.8), matPlinth);
  audBase.position.y = 0.275;
  aud.add(audBase);

  const audBody = new THREE.Mesh(new THREE.BoxGeometry(21.4, 6.8, 11.6), matWallCream);
  audBody.position.y = 3.95;
  aud.add(audBody);

  // Tall hall windows on East & South facades
  for (let i = -3; i <= 3; i++) {
    const ws = new THREE.Mesh(new THREE.BoxGeometry(1.75, 3.2, 0.22), matWinHall);
    ws.position.set(i * 2.65, 3.7, 5.82);
    aud.add(ws);
    const wn = new THREE.Mesh(new THREE.BoxGeometry(1.75, 3.2, 0.22), matWinHall);
    wn.position.set(i * 2.65, 3.7, -5.82);
    aud.add(wn);
  }
  const we = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.2, 4.6), matWinHall);
  we.position.set(10.72, 3.7, 0);
  aud.add(we);

  // Grand front portico facing South (Parking Lot)
  const audPortico = new THREE.Mesh(new THREE.BoxGeometry(10.2, 1.0, 2.2), matWallCoolWhite);
  audPortico.position.set(0, 4.6, 6.6);
  aud.add(audPortico);
  [-4.2, -1.4, 1.4, 4.2].forEach((cx) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.28, 4.2, 8), matWallCoolWhite);
    col.position.set(cx, 2.4, 7.2);
    aud.add(col);
  });

  // Soft ivory-gray sloped roof
  const audRoof = createGableRoof(
    22.0,
    2.9,
    12.4,
    new THREE.MeshStandardMaterial({ color: 0xbcb3a4, roughness: 0.72 }),
    0.85,
  );
  audRoof.position.y = 7.35;
  aud.add(audRoof);

  tagClickable(aud, 'auditorium', clickableGroups);
  root.add(aud);

  // =========================================================
  // 12. โรงอาหารโซนนอก (OUTDOOR CANTEEN + cute courtyard pond)
  // =========================================================
  const cant = new THREE.Group();
  cant.position.set(-28, 0, -23);
  addShadowPlane(cant, 20, 11.5);

  const cantBase = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.35, 9.2), matSidewalk);
  cantBase.position.y = 0.175;
  cant.add(cantBase);

  // Corner & side columns (open-air feel!)
  for (let cx = -7.8; cx <= 7.8; cx += 5.2) {
    [-3.9, 3.9].forEach((cz) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 3.9, 8), matWallCoolWhite);
      col.position.set(cx, 2.25, cz);
      cant.add(col);
    });
  }

  // Cute rows of wooden dining tables & benches
  for (let tx = -5.5; tx <= 5.5; tx += 3.65) {
    [-1.6, 1.6].forEach((tz) => {
      const table = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 1.0), matTrimWood);
      table.position.set(tx, 0.95, tz);
      cant.add(table);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.65, 0.6), matTrimDark);
      leg.position.set(tx, 0.6, tz);
      cant.add(leg);
    });
  }

  // Soft sky-blue/light-gray pitched canteen roof
  const cantRoof = createGableRoof(
    18.0,
    2.1,
    9.6,
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.68 }),
    0.75,
  );
  cantRoof.position.y = 4.15;
  cant.add(cantRoof);

  // Subtle glowing warm interior strip underneath roof
  const cantLightStrip = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.18, 0.45), domeBulbMat);
  cantLightStrip.position.set(0, 4.05, 0);
  cant.add(cantLightStrip);

  // Charming turquoise pond / courtyard feature west of Outdoor Canteen (seen on map!)
  const pondBorder = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.35, 6.2), matPlinth);
  pondBorder.position.set(-12.6, 0.17, 1.2);
  cant.add(pondBorder);
  const pondWater = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 0.28, 5.2),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.18, metalness: 0.15 }),
  );
  pondWater.position.set(-12.6, 0.24, 1.2);
  cant.add(pondWater);

  tagClickable(cant, 'canteen', clickableGroups);
  root.add(cant);

  // =========================================================
  // 13. อาคารวงโยธวาทิตและการงาน (MUSIC & VOCATIONAL - NW corner)
  // =========================================================
  const music = new THREE.Group();
  music.position.set(-24, 0, -44);
  addShadowPlane(music, 23, 12);

  const mBase = new THREE.Mesh(new THREE.BoxGeometry(20.0, 0.45, 9.0), matPlinth);
  mBase.position.y = 0.225;
  music.add(mBase);

  const mBody = new THREE.Mesh(new THREE.BoxGeometry(19.0, 5.8, 8.2), matWallCream);
  mBody.position.y = 3.35;
  music.add(mBody);

  for (let f = 0; f < 2; f++) {
    for (let i = -3; i <= 3; i++) {
      const wf = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.35, 0.2), matWinWarm);
      wf.position.set(i * 2.4, 2.0 + f * 2.65, 4.12);
      music.add(wf);
      const wb = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.35, 0.2), matWinWarm);
      wb.position.set(i * 2.4, 2.0 + f * 2.65, -4.12);
      music.add(wb);
    }
  }

  const mRoof = createGableRoof(
    19.8,
    2.6,
    9.0,
    new THREE.MeshStandardMaterial({ map: brownRoofTex, roughness: 0.78 }),
    0.75,
  );
  mRoof.position.y = 6.25;
  music.add(mRoof);

  // Cute L-shaped orange connector building further west
  const annex = new THREE.Mesh(new THREE.BoxGeometry(8.2, 3.2, 4.2), matWallCream);
  annex.position.set(-14.2, 1.6, 4.6);
  annex.rotation.y = 0.52;
  music.add(annex);
  const annexRoof = createGableRoof(8.8, 1.4, 4.6, new THREE.MeshStandardMaterial({ map: orangeRoofTex, roughness: 0.74 }), 0.45);
  annexRoof.position.set(-14.2, 3.2, 4.6);
  annexRoof.rotation.y = 0.52;
  music.add(annexRoof);

  tagClickable(music, 'music', clickableGroups);
  root.add(music);

  // =========================================================
  // 14. ลานจอดรถ & โรงจอดรถ + CUTE LOW-POLY CARS
  // =========================================================
  const parkingGroup = new THREE.Group();

  const pLotNorth = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 10.5),
    new THREE.MeshStandardMaterial({
      map: parkingTex,
      roughness: 0.9,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  pLotNorth.rotation.x = -Math.PI / 2;
  pLotNorth.position.set(-29, 0.09, 5.2);
  pLotNorth.receiveShadow = true;
  parkingGroup.add(pLotNorth);

  // West parking paved apron beside Building 3
  const pLotWest = new THREE.Mesh(
    new THREE.BoxGeometry(17.5, 0.14, 34),
    new THREE.MeshStandardMaterial({ color: 0xb0b8c2, roughness: 0.9 }),
  );
  pLotWest.position.set(-34.5, 0.05, 27);
  pLotWest.receiveShadow = true;
  parkingGroup.add(pLotWest);

  // Covered carport shed (west side of North lot)
  const carport = new THREE.Group();
  carport.position.set(-36, 0, 7.2);
  const cpRoof = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.25, 4.6), new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.65 }));
  cpRoof.position.y = 2.65;
  carport.add(cpRoof);
  [-4.2, 0, 4.2].forEach((px) => {
    [-1.9, 1.9].forEach((pz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.6, 6), matMetalSilver);
      post.position.set(px, 1.3, pz);
      carport.add(post);
    });
  });
  parkingGroup.add(carport);

  // Long bike/car shelter along far-west edge (matching map!)
  const westShelter = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 2.4, 16),
    new THREE.MeshStandardMaterial({ map: yellowRoofTex, roughness: 0.72 }),
  );
  westShelter.position.set(-42.5, 1.2, 24);
  parkingGroup.add(westShelter);

  // Small grey storage/utility buildings at bottom-west corner
  const util1 = new THREE.Mesh(new THREE.BoxGeometry(8.5, 3.0, 5.2), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.8 }));
  util1.position.set(-35, 1.5, 48.5);
  parkingGroup.add(util1);
  const util1Roof = createGableRoof(8.8, 1.3, 5.6, new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.7 }), 0.3);
  util1Roof.position.set(-35, 3.0, 48.5);
  parkingGroup.add(util1Roof);

  // Helper: cute composite Low Poly car!
  const carHeadMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: new THREE.Color(0xfff1a8),
    emissiveIntensity: 0,
  });
  carLightMaterials.push(carHeadMat);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });
  const glassCarMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.18, metalness: 0.35 });

  const buildCar = (colorHex: number): THREE.Group => {
    const cg = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.42, metalness: 0.25 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.62, 3.55), bodyMat);
    chassis.position.y = 0.52;
    chassis.castShadow = true;
    cg.add(chassis);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.58, 1.85), bodyMat);
    cabin.position.set(0, 1.05, -0.15);
    cabin.castShadow = true;
    cg.add(cabin);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.4, 1.55), glassCarMat);
    windshield.position.set(0, 1.05, -0.15);
    cg.add(windshield);

    // 4 wheels
    [
      [-0.86, 0.3, 1.05],
      [0.86, 0.3, 1.05],
      [-0.86, 0.3, -1.05],
      [0.86, 0.3, -1.05],
    ].forEach(([wx, wy, wz]) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.26, 8), wheelMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, wy, wz);
      cg.add(wheel);
    });

    // Headlights
    [-0.55, 0.55].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.08), carHeadMat);
      hl.position.set(hx, 0.55, 1.78);
      cg.add(hl);
    });
    return cg;
  };

  // Neatly parked cars matching the map
  const parkedSpecs: Array<[number, number, number, number]> = [
    [-21, 2.2, 0, 0xef4444],
    [-24.2, 2.2, 0, 0xf8fafc],
    [-27.4, 2.2, 0, 0x3b82f6],
    [-30.6, 2.2, 0, 0x64748b],
    [-33.8, 2.2, 0, 0x334155],
    [-38, 17.5, Math.PI / 2, 0xfacc15],
    [-38, 21.0, Math.PI / 2, 0x22c55e],
    [-38, 30.2, Math.PI / 2, 0xe2e8f0],
    [-38, 33.8, Math.PI / 2, 0xdc2626],
  ];
  parkedSpecs.forEach(([x, z, rot, col]) => {
    const c = buildCar(col);
    c.position.set(x, x < -35 ? 0.12 : 0.095, z);
    c.rotation.y = rot;
    parkingGroup.add(c);
  });

  tagClickable(parkingGroup, 'parking', clickableGroups);
  root.add(parkingGroup);

  // Two gently cruising cars along the East & North boulevard for charming life
  const cruisingColors = [0xf59e0b, 0x38bdf8];
  cruisingColors.forEach((col, i) => {
    const car = buildCar(col);
    car.position.set(41, 0.16, -20 + i * 38);
    root.add(car);
    cruisingCars.push({ group: car, t: i * 0.48, speed: 0.028 + i * 0.008, direction: i === 0 ? 1 : -1 });
  });

  // =========================================================
  // 15. STREET LAMPS (ไฟถนนสว่างอบอุ่นตอนกลางคืน!)
  // =========================================================
  const lampBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff8dc,
    roughness: 0.2,
    emissive: new THREE.Color(0xffca4b),
    emissiveIntensity: 0.15,
  });
  lampBulbMaterials.push(lampBulbMat);

  const addStreetLamp = (x: number, z: number, armAngle = 0) => {
    const lg = new THREE.Group();
    lg.position.set(x, 0, z);
    lg.rotation.y = armAngle;

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.55, 6), matTrimDark);
    base.position.y = 0.275;
    lg.add(base);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 4.4, 6), matTrimDark);
    stem.position.y = 2.6;
    stem.castShadow = !isSoftwareGl;
    lg.add(stem);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.95), matTrimDark);
    arm.position.set(0, 4.82, 0.42);
    lg.add(arm);

    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.22, 6), matTrimDark);
    shade.position.set(0, 4.72, 0.85);
    lg.add(shade);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), lampBulbMat);
    bulb.position.set(0, 4.55, 0.85);
    lg.add(bulb);

    // Soft additive night pool glow on the ground beneath lamp
    const glowMat = lampGlowMatBase.clone();
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), glowMat);
    glow.rotation.x = -Math.PI / 2;
    glow.position.set(0, 0.19, 0.85);
    lg.add(glow);
    lampGlowMeshes.push(glow);

    root.add(lg);
  };

  // Along North Road
  [-32, -19, -4, 12, 27, 48, 60].forEach((lx) => addStreetLamp(lx, -31.2, Math.PI));
  // Along Central Vertical Road
  [-22, -8, 6, 20, 32].forEach((lz) => addStreetLamp(-8.2, lz, -Math.PI / 2));
  // Along South Road
  [-2, 10, 24, 34].forEach((lx) => addStreetLamp(lx, 34.8, 0));
  // Along East Road
  [-22, -6, 10, 26, 46].forEach((lz) => addStreetLamp(37.2, lz, Math.PI / 2));

  // Extra budgeted warm PointLights for cozy night ambiance
  const extraLightCoords: Array<[number, number, number, number, number]> = [
    [-12, 6.2, 5, 0xffd07a, 24],
    [-28, 5.5, -18, 0xffd07a, 22],
    [17, 6.0, -10, 0xe8f3ff, 20],
  ];
  extraLightCoords.forEach(([x, y, z, col, maxI]) => {
    const pt = new THREE.PointLight(col, 0, 32, 1.4);
    pt.position.set(x, y, z);
    root.add(pt);
    nightPointLights.push({ light: pt, maxIntensity: maxI });
  });

  // =========================================================
  // 16. CUTE LOW-POLY TREES, HEDGES & LANDSCAPING
  // =========================================================
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7c5333, roughness: 0.92, flatShading: true });
  const leafPalette = [0x4caf50, 0x5ec24f, 0x3f9d45, 0x74c64b, 0x8ad054];
  const blossomMat = new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.85, flatShading: true });

  const makeBroadleafTree = (scale = 1, blossom = false): THREE.Group => {
    const tg = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.2, 6), trunkMat);
    trunk.position.y = 1.1;
    trunk.castShadow = !isSoftwareGl;
    tg.add(trunk);

    const mat = blossom
      ? blossomMat
      : new THREE.MeshStandardMaterial({
          color: leafPalette[Math.floor(Math.random() * leafPalette.length)],
          roughness: 0.86,
          flatShading: true,
        });

    const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35, 0), mat);
    c1.position.set(0, 2.9, 0);
    c1.castShadow = !isSoftwareGl;
    tg.add(c1);

    const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), mat);
    c2.position.set(0.65, 2.45, 0.45);
    c2.castShadow = !isSoftwareGl;
    tg.add(c2);

    const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.88, 0), mat);
    c3.position.set(-0.6, 2.6, -0.35);
    c3.castShadow = !isSoftwareGl;
    tg.add(c3);

    tg.scale.setScalar(scale);
    return tg;
  };

  const makePineTree = (scale = 1): THREE.Group => {
    const tg = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 1.4, 5), trunkMat);
    trunk.position.y = 0.7;
    tg.add(trunk);

    const mat = new THREE.MeshStandardMaterial({ color: 0x2f8541, roughness: 0.88, flatShading: true });
    [
      [1.35, 2.2, 2.0],
      [1.05, 1.9, 3.1],
      [0.72, 1.6, 4.1],
    ].forEach(([r, h, y]) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), mat);
      cone.position.y = y;
      cone.castShadow = !isSoftwareGl;
      tg.add(cone);
    });

    tg.scale.setScalar(scale);
    return tg;
  };

  // Curated campus trees matching the lush map layout
  const campusTreeSpots: Array<[number, number, number, 'leaf' | 'pine' | 'pink']> = [
    // Along North lawn between field and north road
    [0, -29.8, 1.0, 'leaf'],
    [7.5, -30.2, 1.15, 'leaf'],
    [18, -30.2, 0.95, 'leaf'],
    [35, -28.5, 1.1, 'leaf'],
    [34.5, -20.5, 1.05, 'leaf'],
    // East edge of Football field & Dome
    [34.5, -8, 1.1, 'leaf'],
    [34.5, 6, 1.0, 'leaf'],
    [34.5, 18, 1.15, 'leaf'],
    [34.5, 28, 0.95, 'pine'],
    // West corners of Football field & Dome
    [-2.2, -30.2, 0.9, 'leaf'],
    [-2.5, 22.5, 1.0, 'pink'],
    [-3.5, 29.5, 0.95, 'leaf'],
    [2.8, 31.2, 0.95, 'leaf'],
    [28.5, 31.2, 0.95, 'leaf'],
    // Around Building 1 & Gate
    [-11.5, -45, 1.05, 'pine'],
    [37.5, -45, 1.15, 'leaf'],
    [40.2, -48.5, 0.95, 'pink'],
    // West zone around Canteen, Auditorium, Building 3
    [-39.5, -30, 1.0, 'leaf'],
    [-17.2, -24.5, 0.9, 'leaf'],
    [-17.2, -16.5, 0.88, 'pink'],
    [-42.2, -14, 1.1, 'leaf'],
    [-42.5, -3.5, 1.05, 'pine'],
    [-42.5, 12.5, 0.95, 'leaf'],
    [-16.2, 46.5, 1.0, 'leaf'],
    [-8, 49, 1.1, 'leaf'],
    [38.5, 48.5, 1.1, 'leaf'],
    [49.5, -41.5, 1.15, 'leaf'],
    [56.5, -41.5, 1.05, 'pink'],
    [49.5, -28.5, 1.1, 'leaf'],
    [58.5, -28.5, 1.2, 'leaf'],
  ];

  campusTreeSpots.forEach(([x, z, s, kind]) => {
    const t =
      kind === 'pine'
        ? makePineTree(s)
        : makeBroadleafTree(s, kind === 'pink');
    t.position.set(x, 0, z);
    t.rotation.y = Math.random() * Math.PI * 2;
    root.add(t);
  });

  // Outer perimeter natural forest ring so world feels boundless & warm
  const outerCount = 38;
  for (let i = 0; i < outerCount; i++) {
    const angle = (i / outerCount) * Math.PI * 2;
    const rad = 74 + (i % 4) * 14 + Math.random() * 10;
    const ox = Math.cos(angle) * rad;
    const oz = Math.sin(angle) * rad;
    // Skip main NE entrance road corridor
    if (ox > 40 && oz > -43 && oz < -27) continue;
    const t = i % 3 === 0 ? makePineTree(1.25 + Math.random() * 0.6) : makeBroadleafTree(1.2 + Math.random() * 0.55);
    t.position.set(ox, 0, oz);
    root.add(t);
  }

  // Cute decorative shrubs lining Building 3 east face & Building 2 front
  const shrubMat = new THREE.MeshStandardMaterial({ color: 0x4caf50, roughness: 0.9, flatShading: true });
  for (let sz = 14; sz <= 37; sz += 3.2) {
    const sh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 0), shrubMat);
    sh.scale.set(0.9, 0.75, 1.1);
    sh.position.set(-16.1, 0.42, sz);
    root.add(sh);
  }

  // =========================================================
  // 17. FLUFFY DRIFTING LOW-POLY CLOUDS
  // =========================================================
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.92,
    metalness: 0,
    transparent: true,
    opacity: 0.92,
    flatShading: true,
  });
  const cloudSpots: Array<[number, number, number, number, number]> = [
    [-60, 44, -55, 1.35, 1.2],
    [15, 48, -68, 1.55, 0.95],
    [68, 42, -25, 1.2, 1.4],
    [-48, 46, 35, 1.3, 1.05],
    [42, 50, 58, 1.45, 0.85],
    [5, 52, 8, 1.1, 1.3],
  ];
  cloudSpots.forEach(([x, y, z, scale, speed]) => {
    const cg = new THREE.Group();
    const p1 = new THREE.Mesh(new THREE.DodecahedronGeometry(4.2, 0), cloudMat);
    const p2 = new THREE.Mesh(new THREE.DodecahedronGeometry(3.2, 0), cloudMat);
    p2.position.set(3.8, -0.7, 0.4);
    const p3 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.8, 0), cloudMat);
    p3.position.set(-3.6, -0.8, -0.2);
    cg.add(p1, p2, p3);
    cg.position.set(x, y, z);
    cg.scale.set(scale * 1.2, scale * 0.68, scale);
    root.add(cg);
    clouds.push({ group: cg, speed, baseX: x });
  });

  // Dispose helper
  const dispose = () => {
    textures.forEach((t) => t.dispose());
    root.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.isMesh) {
        m.geometry?.dispose();
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => mat.dispose());
        } else {
          m.material?.dispose();
        }
      }
    });
  };

  return {
    root,
    clickableGroups,
    windowMaterials,
    lampBulbMaterials,
    lampGlowMeshes,
    domeLightMaterials,
    carLightMaterials,
    nightPointLights,
    animatedFlag: { geometry: flagGeo, basePositions },
    clouds,
    cruisingCars,
    dispose,
  };
}
