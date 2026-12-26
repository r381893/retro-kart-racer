// Super Retro Kart 3D — True Three.js WebGL Racing Engine
(() => {
  const { ROAD_HALF_WIDTH, RACERS, AI_ROSTER, ITEMS, CUPS, TRACKS, buildTrack, sampleTrack } = window.RetroData;
  const Sprites = window.RetroSprites;
  const Audio = window.RetroAudio;

  const canvas = document.getElementById("game-canvas");
  const minimapCanvas = document.getElementById("minimap-canvas");
  const mmCtx = minimapCanvas.getContext("2d");
  const itemIconCanvas = document.getElementById("item-icon-canvas");

  // HUD & UI references
  const hud = document.getElementById("hud");
  const hudPos = document.getElementById("hud-pos");
  const hudLap = document.getElementById("hud-lap");
  const hudTime = document.getElementById("hud-time");
  const hudCoins = document.getElementById("hud-coins");
  const hudSpeed = document.getElementById("hud-speed");
  const driftFill = document.getElementById("drift-fill");
  const itemNameTag = document.getElementById("item-name-tag");
  const trackBanner = document.getElementById("track-banner");
  const countdownEl = document.getElementById("countdown-display");
  const alertBanner = document.getElementById("alert-banner");
  const popupLayer = document.getElementById("popup-layer");
  const btnAutoGas = document.getElementById("btn-auto-gas");
  const btnMute = document.getElementById("btn-mute");
  const gameShell = document.getElementById("game-shell");

  const screens = {
    title: document.getElementById("screen-title"),
    racer: document.getElementById("screen-racer"),
    track: document.getElementById("screen-track"),
    pause: document.getElementById("screen-pause"),
    results: document.getElementById("screen-results")
  };

  // Three.js Renderer, Scene & Camera
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(62, 16 / 9, 0.5, 1800);

  function resizeRenderer() {
    const rect = gameShell.getBoundingClientRect();
    const w = Math.max(320, Math.round(rect.width));
    const h = Math.max(200, Math.round(rect.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resizeRenderer);
  window.addEventListener("orientationchange", () => setTimeout(resizeRenderer, 120));
  resizeRenderer();

  // Touch & Auto-Gas state
  const isTouchDevice = (navigator.maxTouchPoints || 0) > 0 || window.matchMedia("(pointer: coarse)").matches;
  let autoGas = isTouchDevice;
  if (isTouchDevice) {
    document.body.classList.add("touch-mode");
  }
  function updateAutoGasUI() {
    btnAutoGas.classList.toggle("active", autoGas);
    btnAutoGas.title = autoGas ? "自動油門：開啟" : "自動油門：關閉";
  }
  updateAutoGasUI();

  let worldGroup = null;
  let trafficLightMats = [];
  let weatherPoints = null;
  let animatedMeshes = []; // spinning boxes, coins, boost textures

  const TOTAL_LAPS = 3;
  const GP_POINTS = [9, 6, 4, 3, 2, 1, 0, 0];

  // App state
  let mode = "gp";
  let selectedRacerIdx = 0;
  let selectedCupIdx = 0;
  let selectedTrackIdx = 0;
  let gpTrackStep = 0;
  let gpScores = {};

  let gameState = "menu"; // "menu" | "countdown" | "racing" | "paused" | "finished"
  let track = null;
  let elapsed = 0;
  let raceTime = 0;
  let countdownTimer = 0;
  let lastCountdownNum = -1;
  let alertTimer = 0;
  let camShake = 0;
  let attractS = 0;

  // Smooth camera state
  const camPosSmooth = new THREE.Vector3(0, 12, 24);
  const camLookSmooth = new THREE.Vector3(0, 2, -20);

  // Input state
  const keys = {};
  let driftKeyPrev = false;

  // Entities
  let player = null;
  let rivals = [];
  let hazards = [];

  // Reusable textures
  function makeRoadTexture(def) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const g = c.getContext("2d");

    if (def.rainbowRoad) {
      const cols = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#38bdf8", "#818cf8", "#c084fc"];
      const bandH = 512 / cols.length;
      cols.forEach((col, i) => {
        g.fillStyle = col;
        g.fillRect(0, i * bandH, 512, bandH + 2);
      });
      // Star sparkles
      g.fillStyle = "rgba(255,255,255,0.65)";
      for (let i = 0; i < 60; i++) {
        g.fillRect(Math.random() * 512, Math.random() * 512, 4, 4);
      }
      // Glowing edges
      g.fillStyle = "#ffffff";
      g.fillRect(0, 0, 18, 512);
      g.fillRect(494, 0, 18, 512);
    } else {
      g.fillStyle = def.roadColor;
      g.fillRect(0, 0, 512, 512);
      // Subtle asphalt grain
      for (let i = 0; i < 1600; i++) {
        g.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.06)";
        g.fillRect(Math.random() * 512, Math.random() * 512, 3, 6);
      }
      // Subtle dark tire tracks
      g.fillStyle = "rgba(0,0,0,0.12)";
      g.fillRect(88, 0, 74, 512);
      g.fillRect(350, 0, 74, 512);
      // Alternating rumble curbs on edges
      const curbSegs = 8;
      const sh = 512 / curbSegs;
      for (let i = 0; i < curbSegs; i++) {
        g.fillStyle = i % 2 === 0 ? def.curbA : def.curbB;
        g.fillRect(0, i * sh, 30, sh + 1);
        g.fillRect(482, i * sh, 30, sh + 1);
      }
      // Crisp white shoulder lines
      g.fillStyle = "rgba(255,255,255,0.85)";
      g.fillRect(30, 0, 8, 512);
      g.fillRect(474, 0, 8, 512);
      // Dashed lane markings
      g.fillStyle = def.laneColor;
      for (let y = 0; y < 512; y += 128) {
        g.fillRect(175, y + 18, 10, 68);
        g.fillRect(327, y + 18, 10, 68);
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    return tex;
  }

  function makeCheckerTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 64;
    const g = c.getContext("2d");
    const cols = 16, rows = 4;
    const cw = c.width / cols, ch = c.height / rows;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        g.fillStyle = (r + col) % 2 === 0 ? "#ffffff" : "#111827";
        g.fillRect(col * cw, r * ch, cw, ch);
      }
    }
    return new THREE.CanvasTexture(c);
  }

  function makeItemBoxTexture() {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const g = c.getContext("2d");
    const grad = g.createLinearGradient(0, 0, 128, 128);
    grad.addColorStop(0, "#f43f5e");
    grad.addColorStop(0.35, "#facc15");
    grad.addColorStop(0.7, "#38bdf8");
    grad.addColorStop(1, "#a855f7");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = "#ffffff";
    g.lineWidth = 10;
    g.strokeRect(5, 5, 118, 118);
    g.fillStyle = "#ffffff";
    g.font = "900 84px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("?", 64, 70);
    return new THREE.CanvasTexture(c);
  }

  function makeBoostPadTexture() {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "#0f172a";
    g.fillRect(0, 0, 128, 256);
    const cols = ["#38bdf8", "#facc15", "#f97316"];
    for (let i = 0; i < 3; i++) {
      const y = 30 + i * 76;
      g.fillStyle = cols[i];
      g.beginPath();
      g.moveTo(16, y + 52);
      g.lineTo(64, y);
      g.lineTo(112, y + 52);
      g.lineTo(112, y + 70);
      g.lineTo(64, y + 22);
      g.lineTo(16, y + 70);
      g.closePath();
      g.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  const checkerTex = makeCheckerTexture();
  const itemBoxTex = makeItemBoxTexture();
  const boostPadTex = makeBoostPadTexture();

  // Build 3D Kart Mesh (sculpted body, 4 wheels, spoiler, twin exhausts, boost flames, 3D driver, drift sparks)
  function createKart3D(opts) {
    const { id = "mario", bodyColor, accentColor, hatColor } = opts;
    const group = new THREE.Group();

    const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.35, metalness: 0.2 });
    const accentMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.45 });
    const hatMat = new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.35 });
    const darkMat = new THREE.MeshStandardMaterial({ color: "#111827", roughness: 0.85 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.2, metalness: 0.85 });
    const skinMat = new THREE.MeshStandardMaterial({ color: id === "dk" ? "#d97706" : "#fed7aa", roughness: 0.65 });

    // Lower chassis & bumpers
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.65, 4.1), bodyMat);
    chassis.position.set(0, 0.82, 0);
    chassis.castShadow = true;
    group.add(chassis);

    // Tapered front nose
    const nose = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.55, 1.35), bodyMat);
    nose.position.set(0, 0.78, -2.25);
    nose.castShadow = true;
    group.add(nose);

    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.32, 0.45), chromeMat);
    frontBumper.position.set(0, 0.55, -2.85);
    group.add(frontBumper);

    // Racing center stripe
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.68, 3.6), accentMat);
    stripe.position.set(0, 0.85, -0.35);
    group.add(stripe);

    // Rear spoiler
    const spoilerBar = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.16, 0.55), accentMat);
    spoilerBar.position.set(0, 1.72, 1.85);
    spoilerBar.castShadow = true;
    group.add(spoilerBar);
    [-0.85, 0.85].forEach((sx) => {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.65, 0.25), darkMat);
      strut.position.set(sx, 1.38, 1.82);
      group.add(strut);
    });

    // Twin chrome exhaust pipes
    const flames = [];
    const flameMat = new THREE.MeshBasicMaterial({ color: "#fb923c", transparent: true, opacity: 0.9 });
    [-0.62, 0.62].forEach((ex) => {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.95, 10), chromeMat);
      pipe.rotation.x = Math.PI / 2.4;
      pipe.position.set(ex, 1.12, 2.05);
      group.add(pipe);

      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.45, 8), flameMat);
      flame.rotation.x = Math.PI / 2;
      flame.position.set(ex, 1.05, 2.9);
      flame.visible = false;
      group.add(flame);
      flames.push(flame);
    });

    // 4 3D Wheels (front pair steerable)
    const wheelGeo = new THREE.CylinderGeometry(0.58, 0.58, 0.55, 14);
    wheelGeo.rotateZ(Math.PI / 2);
    const rimGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.58, 10);
    rimGeo.rotateZ(Math.PI / 2);

    const wheels = [];
    const frontWheelPivots = [];
    const wheelPositions = [
      [-1.42, 0.58, -1.45, true],
      [1.42, 0.58, -1.45, true],
      [-1.48, 0.64, 1.35, false],
      [1.48, 0.64, 1.35, false]
    ];
    for (const [wx, wy, wz, isFront] of wheelPositions) {
      const pivot = new THREE.Group();
      pivot.position.set(wx, wy, wz);
      const wMesh = new THREE.Mesh(wheelGeo, darkMat);
      if (!isFront) wMesh.scale.set(1.15, 1.15, 1.15);
      wMesh.castShadow = true;
      const rim = new THREE.Mesh(rimGeo, chromeMat);
      wMesh.add(rim);
      pivot.add(wMesh);
      group.add(pivot);
      wheels.push(wMesh);
      if (isFront) frontWheelPivots.push(pivot);
    }

    // 3D Driver group (leans into turns)
    const driver = new THREE.Group();
    driver.position.set(0, 1.25, 0.15);

    const torsoW = id === "dk" ? 1.45 : 1.12;
    const torso = new THREE.Mesh(new THREE.BoxGeometry(torsoW, 1.05, 0.85), accentMat);
    torso.position.y = 0.5;
    torso.castShadow = true;
    driver.add(torso);

    // Arms & white gloves gripping forward
    const gloveMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.4 });
    [-0.65, 0.65].forEach((ax) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.85), bodyMat);
      arm.position.set(ax, 0.68, -0.42);
      driver.add(arm);
      const glove = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), gloveMat);
      glove.position.set(ax * 0.82, 0.68, -0.88);
      driver.add(glove);
    });

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.58, 12, 12), skinMat);
    head.position.set(0, 1.42, 0);
    head.castShadow = true;
    driver.add(head);

    // Headgear
    if (id === "peach") {
      const hair = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.05, 10), new THREE.MeshStandardMaterial({ color: "#facc15", roughness: 0.5 }));
      hair.position.set(0, 1.25, 0.32);
      hair.rotation.x = 0.35;
      driver.add(hair);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.34, 8), new THREE.MeshStandardMaterial({ color: "#facc15", metalness: 0.6, roughness: 0.25 }));
      crown.position.set(0, 2.02, 0);
      driver.add(crown);
    } else if (id === "dk") {
      const fur = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 10), new THREE.MeshStandardMaterial({ color: "#78350f", roughness: 0.8 }));
      fur.position.set(0, 1.48, 0.06);
      driver.add(fur);
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.46, 6), new THREE.MeshStandardMaterial({ color: "#78350f" }));
      tuft.position.set(0, 2.12, 0);
      driver.add(tuft);
    } else {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), hatMat);
      cap.position.set(0, 1.48, 0);
      driver.add(cap);
      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.55), hatMat);
      brim.position.set(0, 1.56, -0.45);
      driver.add(brim);
    }

    group.add(driver);

    // 3D Drift Spark Clusters behind rear tires
    const sparkMat = new THREE.MeshBasicMaterial({ color: "#38bdf8" });
    const sparkGroup = new THREE.Group();
    [-1.45, 1.45].forEach((sx) => {
      for (let k = 0; k < 3; k++) {
        const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), sparkMat);
        sp.position.set(sx + (k - 1) * 0.22, 0.35 + k * 0.16, 1.85 + k * 0.18);
        sparkGroup.add(sp);
      }
    });
    sparkGroup.visible = false;
    group.add(sparkGroup);

    return { group, bodyMat, wheels, frontWheelPivots, driver, flames, flameMat, sparkGroup, sparkMat, baseColor: new THREE.Color(bodyColor) };
  }

  // Build 3D Roadside Prop
  function createProp3D(type) {
    const g = new THREE.Group();
    switch (type) {
      case "pipe": {
        const mat = new THREE.MeshStandardMaterial({ color: "#22c55e", roughness: 0.28, metalness: 0.15 });
        const body = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 6.5, 14), mat);
        body.position.y = 3.25;
        body.castShadow = true;
        const lip = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.55, 1.6, 14), mat);
        lip.position.y = 6.8;
        lip.castShadow = true;
        const hole = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 0.2, 12), new THREE.MeshBasicMaterial({ color: "#052e16" }));
        hole.position.y = 7.55;
        g.add(body, lip, hole);
        break;
      }
      case "tree": {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.0, 4.5, 8), new THREE.MeshStandardMaterial({ color: "#78350f", roughness: 0.9 }));
        trunk.position.y = 2.25;
        trunk.castShadow = true;
        const leaves = new THREE.Mesh(new THREE.DodecahedronGeometry(3.5, 1), new THREE.MeshStandardMaterial({ color: "#16a34a", roughness: 0.75 }));
        leaves.position.y = 6.8;
        leaves.castShadow = true;
        g.add(trunk, leaves);
        break;
      }
      case "pine": {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.85, 3, 8), new THREE.MeshStandardMaterial({ color: "#713f12" }));
        trunk.position.y = 1.5;
        g.add(trunk);
        const leafMat = new THREE.MeshStandardMaterial({ color: "#15803d", roughness: 0.8 });
        for (let i = 0; i < 3; i++) {
          const cone = new THREE.Mesh(new THREE.ConeGeometry(3.4 - i * 0.75, 4.2, 8), leafMat);
          cone.position.y = 4.2 + i * 2.4;
          cone.castShadow = true;
          g.add(cone);
        }
        break;
      }
      case "cactus": {
        const mat = new THREE.MeshStandardMaterial({ color: "#15803d", roughness: 0.8 });
        const main = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 7.5, 8), mat);
        main.position.y = 3.75;
        const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 2.5, 8), mat);
        armL.position.set(-1.3, 4.6, 0);
        const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 2.2, 8), mat);
        armR.position.set(1.3, 3.8, 0);
        g.add(main, armL, armR);
        break;
      }
      case "pyramid": {
        const pyr = new THREE.Mesh(new THREE.ConeGeometry(10, 14, 4), new THREE.MeshStandardMaterial({ color: "#eab308", roughness: 0.8 }));
        pyr.position.y = 7;
        pyr.rotation.y = Math.PI / 4;
        pyr.castShadow = true;
        g.add(pyr);
        break;
      }
      case "palm": {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.9, 9.5, 8), new THREE.MeshStandardMaterial({ color: "#a16207" }));
        trunk.position.y = 4.75;
        g.add(trunk);
        const leafMat = new THREE.MeshStandardMaterial({ color: "#16a34a", roughness: 0.7 });
        for (let i = 0; i < 5; i++) {
          const ang = (i / 5) * Math.PI * 2;
          const frond = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.25, 4.6), leafMat);
          frond.position.set(Math.sin(ang) * 2.1, 9.2, Math.cos(ang) * 2.1);
          frond.rotation.y = ang;
          frond.rotation.x = 0.35;
          g.add(frond);
        }
        break;
      }
      case "snowman": {
        const snowMat = new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.6 });
        const b1 = new THREE.Mesh(new THREE.SphereGeometry(2.2, 12, 10), snowMat);
        b1.position.y = 2.0;
        const b2 = new THREE.Mesh(new THREE.SphereGeometry(1.5, 12, 10), snowMat);
        b2.position.y = 5.0;
        const scarf = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.28, 8, 14), new THREE.MeshStandardMaterial({ color: "#ef4444" }));
        scarf.rotation.x = Math.PI / 2;
        scarf.position.y = 3.85;
        const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.4, 10), new THREE.MeshStandardMaterial({ color: "#111827" }));
        hat.position.y = 6.9;
        g.add(b1, b2, scarf, hat);
        break;
      }
      case "lantern": {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 7.5, 8), new THREE.MeshStandardMaterial({ color: "#1e293b" }));
        post.position.y = 3.75;
        const orb = new THREE.Mesh(new THREE.SphereGeometry(1.2, 10, 10), new THREE.MeshBasicMaterial({ color: "#c084fc" }));
        orb.position.y = 8.1;
        g.add(post, orb);
        break;
      }
      case "pillar": {
        const col = new THREE.Mesh(new THREE.BoxGeometry(2.6, 10, 2.6), new THREE.MeshStandardMaterial({ color: "#292524", roughness: 0.9 }));
        col.position.y = 5;
        const fire = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.2, 8), new THREE.MeshBasicMaterial({ color: "#f97316" }));
        fire.position.y = 11.4;
        g.add(col, fire);
        break;
      }
      default: {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 5, 6), new THREE.MeshStandardMaterial({ color: "#94a3b8" }));
        post.position.y = 2.5;
        const board = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.9, 0.3), new THREE.MeshStandardMaterial({ color: "#ef4444" }));
        board.position.y = 5.4;
        g.add(post, board);
      }
    }
    return g;
  }

  // Build the entire 3D Track World
  function buildTrackWorld3D(tr) {
    if (worldGroup) {
      scene.remove(worldGroup);
    }
    worldGroup = new THREE.Group();
    trafficLightMats = [];
    animatedMeshes = [];
    weatherPoints = null;

    const def = tr.def;
    scene.background = new THREE.Color(def.skyColor);
    scene.fog = new THREE.Fog(def.fogColor, 180, 960);

    // 3D Atmospheric Gradient Sky Dome
    const skyC = document.createElement("canvas");
    skyC.width = 16;
    skyC.height = 256;
    const sg = skyC.getContext("2d");
    const sGrad = sg.createLinearGradient(0, 0, 0, 256);
    sGrad.addColorStop(0, def.isNight ? "#020617" : def.skyColor);
    sGrad.addColorStop(0.46, def.fogColor);
    sGrad.addColorStop(0.55, def.isNight ? def.fogColor : "#fef9c3");
    sGrad.addColorStop(1, def.groundColor);
    sg.fillStyle = sGrad;
    sg.fillRect(0, 0, 16, 256);
    const skyTex = new THREE.CanvasTexture(skyC);
    skyTex.encoding = THREE.sRGBEncoding;
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(1200, 20, 16),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false })
    );
    worldGroup.add(skyDome);

    // Lighting
    const hemi = new THREE.HemisphereLight(def.isNight ? "#6366f1" : "#ffffff", def.groundColor, def.ambientIntensity);
    worldGroup.add(hemi);

    const sun = new THREE.DirectionalLight(def.sunColor, def.isNight ? 0.75 : 1.05);
    sun.position.set(160, 240, 120);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;
    sun.shadow.camera.near = 20;
    sun.shadow.camera.far = 900;
    const d = 320;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    worldGroup.add(sun);

    // Celestial Sun / Moon / Ringed Planet in the sky
    const celGeo = new THREE.SphereGeometry(28, 16, 16);
    const celMat = new THREE.MeshBasicMaterial({ color: def.sunColor, fog: false });
    const cel = new THREE.Mesh(celGeo, celMat);
    cel.position.set(280, 240, -520);
    worldGroup.add(cel);
    if (def.rainbowRoad) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(46, 3.2, 8, 32),
        new THREE.MeshBasicMaterial({ color: "#38bdf8", fog: false })
      );
      ring.position.copy(cel.position);
      ring.rotation.x = 1.2;
      ring.rotation.y = 0.3;
      worldGroup.add(ring);
    }

    // Ground plane (skip on Rainbow Road for floating space look!)
    if (!def.rainbowRoad) {
      const groundMat = new THREE.MeshStandardMaterial({
        color: def.groundColor,
        roughness: def.waterGround ? 0.25 : 0.92,
        metalness: def.waterGround ? 0.2 : 0.0,
        emissive: def.lavaGround ? "#7f1d1d" : "#000000",
        emissiveIntensity: def.lavaGround ? 0.85 : 0
      });
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(3400, 3400), groundMat);
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = -2.2;
      ground.receiveShadow = true;
      worldGroup.add(ground);

      // Ring of 3D distant mountains around the horizon
      const mtMat = new THREE.MeshStandardMaterial({
        color: def.isNight ? "#1e1b4b" : (def.id === 2 ? "#d97706" : (def.id === 4 ? "#cbd5e1" : "#15803d")),
        roughness: 0.9
      });
      for (let i = 0; i < 24; i++) {
        const ang = (i / 24) * Math.PI * 2;
        const dist = 620 + (i % 3) * 110;
        const h = 85 + (i % 4) * 45;
        const r = 75 + (i % 3) * 35;
        const peak = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), mtMat);
        peak.position.set(Math.cos(ang) * dist, h / 2 - 4, Math.sin(ang) * dist);
        worldGroup.add(peak);
      }

      // 3D Floating Pixel Clouds
      if (!def.isNight) {
        const cloudMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.9, fog: false });
        for (let i = 0; i < 18; i++) {
          const ang = (i / 18) * Math.PI * 2;
          const dist = 340 + (i % 3) * 150;
          const cl = new THREE.Group();
          const b1 = new THREE.Mesh(new THREE.BoxGeometry(38, 10, 18), cloudMat);
          const b2 = new THREE.Mesh(new THREE.BoxGeometry(22, 10, 14), cloudMat);
          b2.position.y = 7;
          cl.add(b1, b2);
          cl.position.set(Math.cos(ang) * dist, 120 + (i % 3) * 30, Math.sin(ang) * dist);
          cl.lookAt(0, cl.position.y, 0);
          worldGroup.add(cl);
        }
      }
    }

    // 3D Starfield / Snow / Lava Embers particle cloud
    if (def.weather !== "none") {
      const count = def.weather === "stars" ? 900 : 450;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        if (def.weather === "stars") {
          const r = 420 + Math.random() * 480;
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
          positions[i * 3 + 1] = Math.abs(r * Math.cos(phi)) + (def.rainbowRoad ? -200 : 40);
          positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
        } else {
          positions[i * 3] = (Math.random() - 0.5) * 900;
          positions[i * 3 + 1] = Math.random() * 140;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 900;
        }
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const pMat = new THREE.PointsMaterial({
        color: def.weather === "embers" ? "#fb923c" : "#ffffff",
        size: def.weather === "stars" ? 3.2 : 1.6,
        transparent: true,
        opacity: 0.85,
        fog: false
      });
      weatherPoints = new THREE.Points(pGeo, pMat);
      worldGroup.add(weatherPoints);
    }

    // Build 3D Road Ribbon Geometry along closed spline
    const N = tr.samples;
    const hw = ROAD_HALF_WIDTH;
    const posArr = [];
    const uvArr = [];
    const idxArr = [];

    for (let i = 0; i <= N; i++) {
      const f = tr.frames[i % N];
      const left = new THREE.Vector3().copy(f.pos).addScaledVector(f.right, -hw);
      const right = new THREE.Vector3().copy(f.pos).addScaledVector(f.right, hw);
      posArr.push(left.x, left.y, left.z, right.x, right.y, right.z);
      const v = (i / N) * (tr.trackLength / 26);
      uvArr.push(0, v, 1, v);
      if (i < N) {
        const a = i * 2, b = i * 2 + 1, c = (i + 1) * 2, d = (i + 1) * 2 + 1;
        idxArr.push(a, b, c, b, d, c);
      }
    }
    const roadGeo = new THREE.BufferGeometry();
    roadGeo.setAttribute("position", new THREE.Float32BufferAttribute(posArr, 3));
    roadGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uvArr, 2));
    roadGeo.setIndex(idxArr);
    roadGeo.computeVertexNormals();

    const roadTex = makeRoadTexture(def);
    const roadMat = new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: def.rainbowRoad ? 0.25 : 0.78,
      metalness: def.rainbowRoad ? 0.2 : 0.05,
      emissive: def.rainbowRoad ? "#312e81" : "#000000",
      emissiveIntensity: def.rainbowRoad ? 0.45 : 0,
      side: THREE.DoubleSide
    });
    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.receiveShadow = true;
    worldGroup.add(roadMesh);

    // 3D Solid Road Side-Walls / Viaduct Thickness beneath the track
    const wallPos = [];
    const wallIdx = [];
    const wallDepth = def.rainbowRoad ? 2.4 : 4.2;
    for (let i = 0; i <= N; i++) {
      const f = tr.frames[i % N];
      const lTop = f.pos.clone().addScaledVector(f.right, -hw);
      const lBot = lTop.clone().addScaledVector(f.up, -wallDepth);
      const rTop = f.pos.clone().addScaledVector(f.right, hw);
      const rBot = rTop.clone().addScaledVector(f.up, -wallDepth);
      wallPos.push(
        lTop.x, lTop.y, lTop.z, lBot.x, lBot.y, lBot.z,
        rTop.x, rTop.y, rTop.z, rBot.x, rBot.y, rBot.z
      );
      if (i < N) {
        const b0 = i * 4, b1 = (i + 1) * 4;
        wallIdx.push(b0, b0 + 1, b1, b0 + 1, b1 + 1, b1);
        wallIdx.push(b0 + 2, b1 + 2, b0 + 3, b0 + 3, b1 + 2, b1 + 3);
      }
    }
    const wallGeo = new THREE.BufferGeometry();
    wallGeo.setAttribute("position", new THREE.Float32BufferAttribute(wallPos, 3));
    wallGeo.setIndex(wallIdx);
    wallGeo.computeVertexNormals();
    const wallMat = new THREE.MeshStandardMaterial({
      color: def.rainbowRoad ? "#fde047" : (def.isNight ? "#1e1b4b" : "#475569"),
      roughness: 0.7,
      emissive: def.rainbowRoad ? "#a855f7" : "#000000",
      emissiveIntensity: def.rainbowRoad ? 0.5 : 0,
      side: THREE.DoubleSide
    });
    worldGroup.add(new THREE.Mesh(wallGeo, wallMat));

    // 3D Start/Finish Checkered Line & Overhead Gantry Arch with Traffic Lights
    const startF = sampleTrack(tr, 0);
    const startMat = new THREE.MeshStandardMaterial({ map: checkerTex, roughness: 0.6 });
    const startLine = new THREE.Mesh(new THREE.PlaneGeometry(hw * 1.9, 6.5), startMat);
    startLine.position.copy(startF.pos).addScaledVector(startF.up, 0.08);
    const startQuat = new THREE.Quaternion().setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(startF.right, startF.up, startF.tangent.clone().negate())
    );
    startLine.quaternion.copy(startQuat);
    startLine.rotateX(-Math.PI / 2);
    worldGroup.add(startLine);

    const gantry = new THREE.Group();
    gantry.position.copy(startF.pos);
    gantry.quaternion.copy(startQuat);
    const pillarMat = new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.35, metalness: 0.3 });
    const redMat = new THREE.MeshStandardMaterial({ color: "#ef4444", roughness: 0.4 });
    [-hw - 1.5, hw + 1.5].forEach((px) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 14, 10), pillarMat);
      p.position.set(px, 7, 0);
      p.castShadow = true;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 2.2, 10), redMat);
      band.position.set(px, 9.2, 0);
      gantry.add(p, band);
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry((hw + 2.5) * 2, 3.2, 1.4), new THREE.MeshStandardMaterial({ map: checkerTex }));
    beam.position.set(0, 13.5, 0);
    gantry.add(beam);

    // 3D Hanging Traffic Light Box
    const lightBox = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.2, 1.5), new THREE.MeshStandardMaterial({ color: "#1e293b" }));
    lightBox.position.set(0, 10.6, 0);
    gantry.add(lightBox);
    [-2.2, 0, 2.2].forEach((lx) => {
      const lMat = new THREE.MeshBasicMaterial({ color: "#334155" });
      trafficLightMats.push(lMat);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.7, 12, 12), lMat);
      bulb.position.set(lx, 10.6, 0.65);
      gantry.add(bulb);
    });
    worldGroup.add(gantry);

    // 3D Spectator Grandstand beside start line
    if (!def.rainbowRoad) {
      [-1, 1].forEach((side) => {
        const stand = new THREE.Group();
        const base = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 36), new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.6 }));
        base.position.y = 3;
        base.castShadow = true;
        const roof = new THREE.Mesh(new THREE.BoxGeometry(11.5, 1.2, 38), new THREE.MeshStandardMaterial({ color: side < 0 ? "#ef4444" : "#2563eb", roughness: 0.4 }));
        roof.position.y = 10.5;
        stand.add(base, roof);
        [-14, 0, 14].forEach((pz) => {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 5, 8), pillarMat);
          col.position.set(side * -3.8, 8, pz);
          stand.add(col);
        });
        stand.position.copy(startF.pos).addScaledVector(startF.right, side * (hw + 14)).addScaledVector(startF.tangent, -12);
        stand.quaternion.copy(startQuat);
        worldGroup.add(stand);
      });
    }

    // 3D Boost Pads on track
    const bpMat = new THREE.MeshBasicMaterial({ map: boostPadTex });
    for (const bp of tr.boostPads) {
      const f = sampleTrack(tr, bp.s);
      const pad = new THREE.Mesh(new THREE.PlaneGeometry(hw * bp.width * 1.4, bp.length), bpMat);
      pad.position.copy(f.pos).addScaledVector(f.right, bp.lat * hw).addScaledVector(f.up, 0.12);
      const q = new THREE.Quaternion().setFromRotationMatrix(
        new THREE.Matrix4().makeBasis(f.right, f.up, f.tangent.clone().negate())
      );
      pad.quaternion.copy(q);
      pad.rotateX(-Math.PI / 2);
      worldGroup.add(pad);
    }

    // 3D Spinning Item Boxes
    const boxGeo = new THREE.BoxGeometry(2.6, 2.6, 2.6);
    const boxMat = new THREE.MeshStandardMaterial({ map: itemBoxTex, roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.92 });
    for (const box of tr.itemBoxes) {
      const f = sampleTrack(tr, box.s);
      const m = new THREE.Mesh(boxGeo, boxMat);
      m.position.copy(f.pos).addScaledVector(f.right, box.lat * hw).addScaledVector(f.up, 2.2);
      m.castShadow = true;
      box.mesh = m;
      box.baseY = m.position.y;
      worldGroup.add(m);
      animatedMeshes.push({ mesh: m, kind: "box", baseY: m.position.y });
    }

    // 3D Spinning Coins
    const coinGeo = new THREE.CylinderGeometry(1.15, 1.15, 0.28, 14);
    coinGeo.rotateX(Math.PI / 2);
    const coinMat = new THREE.MeshStandardMaterial({ color: "#facc15", metalness: 0.65, roughness: 0.2, emissive: "#ca8a04", emissiveIntensity: 0.25 });
    for (const coin of tr.coins) {
      const f = sampleTrack(tr, coin.s);
      const m = new THREE.Mesh(coinGeo, coinMat);
      m.position.copy(f.pos).addScaledVector(f.right, coin.lat * hw).addScaledVector(f.up, 1.5);
      coin.mesh = m;
      worldGroup.add(m);
      animatedMeshes.push({ mesh: m, kind: "coin" });
    }

    // 3D Roadside Props & Rainbow Star Gates
    const propStep = def.rainbowRoad ? 34 : 9;
    for (let i = 10; i < N - 6; i += propStep) {
      const f = tr.frames[i];
      if (def.rainbowRoad) {
        const gate = new THREE.Mesh(
          new THREE.TorusGeometry(hw * 1.15, 0.75, 8, 24, Math.PI),
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? "#fde047" : "#38bdf8" })
        );
        gate.position.copy(f.pos);
        const q = new THREE.Quaternion().setFromRotationMatrix(
          new THREE.Matrix4().makeBasis(f.right, f.up, f.tangent.clone().negate())
        );
        gate.quaternion.copy(q);
        worldGroup.add(gate);
        continue;
      }
      const typeL = def.propTypes[(i / propStep | 0) % def.propTypes.length];
      const typeR = def.propTypes[((i / propStep | 0) + 1) % def.propTypes.length];
      const pL = createProp3D(typeL);
      pL.position.copy(f.pos).addScaledVector(f.right, -(hw + 8 + ((i * 7) % 10)));
      pL.position.y -= 1.5;
      worldGroup.add(pL);

      const pR = createProp3D(typeR);
      pR.position.copy(f.pos).addScaledVector(f.right, hw + 8 + ((i * 11) % 10));
      pR.position.y -= 1.5;
      worldGroup.add(pR);
    }

    scene.add(worldGroup);
  }

  function showScreen(name) {
    Object.entries(screens).forEach(([k, el]) => {
      el.classList.toggle("hidden", k !== name);
    });
  }

  function ordinal(n) {
    if (n === 1) return "1st";
    if (n === 2) return "2nd";
    if (n === 3) return "3rd";
    return `${n}th`;
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    const d = Math.floor((sec % 1) * 10);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${d}`;
  }

  function showAlert(text, duration = 1.6) {
    alertBanner.textContent = text;
    alertBanner.classList.remove("hidden");
    alertTimer = duration;
  }

  function spawnPopup(text, color = "#fde047") {
    const el = document.createElement("div");
    el.className = "floating-popup";
    el.textContent = text;
    el.style.color = color;
    popupLayer.appendChild(el);
    setTimeout(() => el.remove(), 920);
  }

  function clearHazards() {
    for (const h of hazards) {
      if (h.mesh && worldGroup) worldGroup.remove(h.mesh);
    }
    hazards = [];
  }

  function setupRace(trackId) {
    track = buildTrack(trackId);
    selectedTrackIdx = trackId;
    buildTrackWorld3D(track);
    clearHazards();
    raceTime = 0;
    camShake = 0;

    const racer = RACERS[selectedRacerIdx];
    const pKart3D = createKart3D(racer);
    worldGroup.add(pKart3D.group);

    player = {
      id: racer.id,
      name: racer.name,
      isPlayer: true,
      bodyColor: racer.bodyColor,
      baseMaxSpeed: racer.maxSpeed,
      accel: racer.accel,
      handling: racer.handling,
      lat: 0.35,
      s: track.trackLength - 28,
      speed: 0,
      lap: 0,
      totalProgress: -28,
      steer: 0,
      driftDir: 0,
      driftCharge: 0,
      hopTimer: 0,
      boostTimer: 0,
      starTimer: 0,
      spinTimer: 0,
      rescueTimer: 0,
      coins: 0,
      item: null,
      rouletteTimer: 0,
      rouletteIcon: null,
      finished: false,
      finishTime: 0,
      kart3D: pKart3D
    };

    rivals = AI_ROSTER.map((ai, i) => {
      const startRow = Math.floor(i / 2);
      const lane = i % 2 === 0 ? -0.45 : 0.45;
      const startS = track.trackLength - (8 + startRow * 6.5);
      const skill = 0.87 + (i / AI_ROSTER.length) * 0.14;
      const k3d = createKart3D(ai);
      worldGroup.add(k3d.group);
      return {
        id: `ai_${i}`,
        name: ai.name,
        isPlayer: false,
        bodyColor: ai.bodyColor,
        lat: lane,
        targetLat: lane,
        s: startS,
        speed: 0,
        baseMaxSpeed: 98 * skill + trackId * 1.1,
        lap: 0,
        totalProgress: startS - track.trackLength,
        spinTimer: 0,
        shrinkTimer: 0,
        laneTimer: 1 + Math.random() * 2,
        finished: false,
        finishTime: 0,
        kart3D: k3d
      };
    });

    // Snap initial camera behind player
    const f = sampleTrack(track, player.s);
    const pPos = f.pos.clone().addScaledVector(f.right, player.lat * ROAD_HALF_WIDTH);
    camPosSmooth.copy(pPos).addScaledVector(f.tangent, -15).addScaledVector(f.up, 7.2);
    camLookSmooth.copy(pPos).addScaledVector(f.tangent, 16).addScaledVector(f.up, 2.2);

    showScreen(null);
    hud.classList.remove("hidden");
    trackBanner.textContent = `${track.def.name} · ${track.def.enName}`;
    trackBanner.classList.remove("hidden");
    countdownTimer = 3.2;
    lastCountdownNum = 4;
    gameState = "countdown";
    Audio.startEngine();
    Audio.stopBgm();
  }

  function getStandings() {
    const all = [player, ...rivals];
    all.sort((a, b) => {
      if (a.finished && b.finished) return a.finishTime - b.finishTime;
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.totalProgress - a.totalProgress;
    });
    return all;
  }

  function pickRandomItem(rank) {
    let pool;
    if (rank === 1) pool = ["banana", "banana", "green_shell", "green_shell", "mushroom"];
    else if (rank <= 3) pool = ["mushroom", "green_shell", "red_shell", "banana", "red_shell"];
    else if (rank <= 6) pool = ["mushroom", "red_shell", "red_shell", "star", "mushroom"];
    else pool = ["star", "star", "lightning", "mushroom", "red_shell"];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function spawnHazard3D(type, s, lat, speed, homing = false) {
    let mesh;
    if (type === "banana") {
      mesh = new THREE.Mesh(
        new THREE.ConeGeometry(0.95, 1.8, 8),
        new THREE.MeshStandardMaterial({ color: "#facc15", roughness: 0.4 })
      );
    } else {
      mesh = new THREE.Mesh(
        new THREE.SphereGeometry(1.15, 12, 10),
        new THREE.MeshStandardMaterial({
          color: type === "green_shell" ? "#22c55e" : "#ef4444",
          roughness: 0.25,
          metalness: 0.2
        })
      );
      mesh.scale.set(1.1, 0.72, 1.1);
    }
    mesh.castShadow = true;
    worldGroup.add(mesh);
    hazards.push({ type, s, lat, speed, homing, life: type === "banana" ? 35 : 6.5, mesh });
  }

  function useItem() {
    if (!player || !player.item || player.rouletteTimer > 0 || gameState !== "racing") return;
    const itemId = player.item;
    player.item = null;
    itemNameTag.textContent = "";

    if (itemId === "mushroom") {
      player.boostTimer = Math.max(player.boostTimer, 1.45);
      camShake = Math.max(camShake, 0.28);
      Audio.sfxBoost();
      spawnPopup("🍄 BOOST!", "#fb923c");
      showAlert("🍄 蘑菇噴射加速！", 1.1);
    } else if (itemId === "banana") {
      spawnHazard3D("banana", (player.s - 6 + track.trackLength) % track.trackLength, player.lat, 0, false);
      Audio.sfxHop();
    } else if (itemId === "green_shell") {
      spawnHazard3D("green_shell", (player.s + 6) % track.trackLength, player.lat, Math.max(player.speed + 58, 155), false);
      Audio.sfxShell();
    } else if (itemId === "red_shell") {
      spawnHazard3D("red_shell", (player.s + 6) % track.trackLength, player.lat, Math.max(player.speed + 64, 165), true);
      Audio.sfxShell();
    } else if (itemId === "star") {
      player.starTimer = 6.2;
      player.boostTimer = Math.max(player.boostTimer, 1.2);
      Audio.sfxBoost();
      showAlert("⭐ 無敵星星發動！", 1.4);
    } else if (itemId === "lightning") {
      camShake = Math.max(camShake, 0.6);
      Audio.sfxLightning();
      showAlert("⚡ 閃電風暴！全體縮小！", 1.6);
      for (const ai of rivals) {
        if (!ai.finished && ai.totalProgress > player.totalProgress - 35) {
          ai.spinTimer = 1.1;
          ai.shrinkTimer = 4.8;
          ai.speed *= 0.35;
        }
      }
    }
  }

  function updateTrafficLights(num) {
    trafficLightMats.forEach((mat, idx) => {
      if (num === 0) mat.color.set("#22c55e");
      else if (num > 0 && idx < 4 - num) mat.color.set("#ef4444");
      else mat.color.set("#334155");
    });
  }

  function updateCountdown(dt) {
    countdownTimer -= dt;
    const num = Math.ceil(countdownTimer);
    if (num !== lastCountdownNum && num >= 1 && num <= 3) {
      lastCountdownNum = num;
      countdownEl.textContent = String(num);
      countdownEl.classList.remove("hidden");
      updateTrafficLights(num);
      Audio.sfxCountdown(false);
    }
    if (countdownTimer <= 0.2 && lastCountdownNum !== 0) {
      lastCountdownNum = 0;
      countdownEl.textContent = "GO!";
      updateTrafficLights(0);
      Audio.sfxCountdown(true);
      gameState = "racing";
      trackBanner.classList.add("hidden");
      Audio.startBgm(1.0);
      setTimeout(() => {
        if (countdownEl.textContent === "GO!") countdownEl.classList.add("hidden");
      }, 750);
    }
    Audio.updateEngine(0.12, false, false);
  }

  function updatePlayer(dt) {
    const p = player;
    const frame = sampleTrack(track, p.s);
    const isAccel = keys["ArrowUp"] || keys["KeyW"] || (autoGas && !(keys["ArrowDown"] || keys["KeyS"]));
    const isBrake = keys["ArrowDown"] || keys["KeyS"];
    const steerLeft = keys["ArrowLeft"] || keys["KeyA"];
    const steerRight = keys["ArrowRight"] || keys["KeyD"];
    const driftHeld = keys["Space"] || keys["ShiftLeft"] || keys["ShiftRight"];

    if (p.rescueTimer > 0) {
      p.rescueTimer -= dt;
      p.speed *= 0.9;
      p.lat += (0 - p.lat) * Math.min(1, dt * 6);
      return;
    }

    if (p.boostTimer > 0) p.boostTimer = Math.max(0, p.boostTimer - dt);
    if (p.starTimer > 0) p.starTimer = Math.max(0, p.starTimer - dt);
    if (p.spinTimer > 0) p.spinTimer = Math.max(0, p.spinTimer - dt);
    if (p.hopTimer > 0) p.hopTimer = Math.max(0, p.hopTimer - dt);

    // Item roulette
    if (p.rouletteTimer > 0) {
      p.rouletteTimer -= dt;
      if (Math.floor(p.rouletteTimer * 16) !== Math.floor((p.rouletteTimer + dt) * 16)) {
        const ids = Object.keys(ITEMS);
        p.rouletteIcon = ids[Math.floor(Math.random() * ids.length)];
        Audio.sfxItemTick();
      }
      if (p.rouletteTimer <= 0) {
        const rank = getStandings().findIndex((r) => r.isPlayer) + 1;
        p.item = pickRandomItem(rank);
        p.rouletteIcon = p.item;
        itemNameTag.textContent = ITEMS[p.item].name;
        Audio.sfxItemGet();
      }
    }

    const rawSteer = (steerRight ? 1 : 0) - (steerLeft ? 1 : 0);
    p.steer += (rawSteer - p.steer) * Math.min(1, dt * 12);

    // Hop & Drift
    if (driftHeld && !driftKeyPrev && p.speed > 40 && p.spinTimer <= 0) {
      p.hopTimer = 0.22;
      Audio.sfxHop();
      if (rawSteer !== 0) {
        p.driftDir = rawSteer;
        p.driftCharge = 0;
      }
    }
    if (driftHeld && p.driftDir !== 0 && p.speed > 36 && p.spinTimer <= 0) {
      p.driftCharge = Math.min(1.25, p.driftCharge + dt * 0.85 * p.handling);
    } else if (p.driftDir !== 0) {
      if (p.driftCharge >= 1.0) {
        p.boostTimer = Math.max(p.boostTimer, 1.15);
        camShake = Math.max(camShake, 0.25);
        spawnPopup("🔥 SUPER TURBO!", "#f97316");
        Audio.sfxBoost();
      } else if (p.driftCharge >= 0.5) {
        p.boostTimer = Math.max(p.boostTimer, 0.65);
        camShake = Math.max(camShake, 0.16);
        spawnPopup("⚡ MINI-TURBO!", "#38bdf8");
        Audio.sfxBoost();
      }
      p.driftDir = 0;
      p.driftCharge = 0;
    }
    driftKeyPrev = driftHeld;

    // Speed
    const coinBonus = 1 + Math.min(10, p.coins) * 0.015;
    let targetMax = p.baseMaxSpeed * coinBonus;
    if (p.starTimer > 0) targetMax *= 1.24;
    if (p.boostTimer > 0) targetMax *= 1.35;

    if (p.spinTimer > 0) {
      p.speed = Math.max(12, p.speed - 85 * dt);
    } else if (p.boostTimer > 0) {
      p.speed = Math.min(targetMax, p.speed + p.accel * 2.5 * dt);
    } else if (isAccel) {
      p.speed = Math.min(targetMax, p.speed + p.accel * dt);
    } else if (isBrake) {
      p.speed = Math.max(0, p.speed - p.accel * 1.9 * dt);
    } else {
      p.speed = Math.max(0, p.speed - 26 * dt);
    }

    // Off-road drag or Rainbow Road fall
    const offRoad = Math.abs(p.lat) > 1.02;
    if (offRoad) {
      if (track.def.rainbowRoad && Math.abs(p.lat) > 1.32) {
        p.rescueTimer = 0.9;
        p.speed = 0;
        p.driftDir = 0;
        p.driftCharge = 0;
        Audio.sfxSpinout();
        showAlert("☁️ 掉出彩虹賽道！緊急救援中...", 1.1);
        return;
      }
      if (p.starTimer <= 0 && p.boostTimer <= 0) {
        camShake = Math.max(camShake, 0.06);
        const offCap = p.baseMaxSpeed * track.def.offroadDrag;
        if (p.speed > offCap) p.speed -= 85 * dt;
      }
    }

    // Boost pads
    for (const bp of track.boostPads) {
      const ds = Math.abs(((p.s - bp.s + track.trackLength * 1.5) % track.trackLength) - track.trackLength * 0.5);
      if (ds < bp.length * 0.5 && Math.abs(p.lat - bp.lat) < bp.width) {
        if (p.boostTimer < 0.7) {
          Audio.sfxBoost();
          camShake = Math.max(camShake, 0.2);
          spawnPopup("⚡ SPEED PAD!", "#fde047");
        }
        p.boostTimer = Math.max(p.boostTimer, 0.95);
      }
    }

    // Lateral steering + centrifugal force
    const speedRatio = p.speed / p.baseMaxSpeed;
    const dLat = dt * 1.95 * speedRatio * p.handling * (0.65 + 0.35 * track.def.grip);
    if (p.spinTimer <= 0) {
      if (p.driftDir !== 0) {
        p.lat += (p.driftDir * 0.72 + p.steer * 0.52) * dLat * 1.15;
      } else {
        p.lat += p.steer * dLat;
      }
    }
    p.lat -= frame.curvature * speedRatio * speedRatio * (0.28 / track.def.grip) * dt;
    const maxLat = track.def.rainbowRoad ? 1.42 : 1.72;
    p.lat = Math.max(-maxLat, Math.min(maxLat, p.lat));

    // Advance along spline
    p.s += p.speed * dt;
    if (p.s >= track.trackLength) {
      p.s -= track.trackLength;
      p.lap++;
      if (p.lap > TOTAL_LAPS) {
        p.finished = true;
        p.finishTime = raceTime;
        finishRace();
      } else if (p.lap > 1) {
        Audio.sfxLap(p.lap === TOTAL_LAPS);
        if (p.lap === TOTAL_LAPS) {
          showAlert("🔥 FINAL LAP! 最後一圈！", 1.8);
          Audio.startBgm(1.16);
        }
      }
    }
    p.totalProgress = (p.lap - 1) * track.trackLength + p.s;

    // Collect Item Boxes
    for (const box of track.itemBoxes) {
      if (box.respawnTimer > 0) continue;
      const ds = Math.abs(box.s - p.s);
      if (ds < 5.5 && Math.abs(box.lat - p.lat) < 0.26) {
        box.respawnTimer = 4.0;
        if (box.mesh) box.mesh.visible = false;
        if (!p.item && p.rouletteTimer <= 0) p.rouletteTimer = 1.15;
      }
    }

    // Collect Coins
    for (const coin of track.coins) {
      if (coin.respawnTimer > 0) continue;
      const ds = Math.abs(coin.s - p.s);
      if (ds < 4.5 && Math.abs(coin.lat - p.lat) < 0.24) {
        coin.respawnTimer = 7.0;
        if (coin.mesh) coin.mesh.visible = false;
        p.coins = Math.min(99, p.coins + 1);
        spawnPopup("+1 🪙", "#fde047");
        Audio.sfxCoin();
      }
    }

    Audio.updateEngine(Math.min(1.4, speedRatio), p.boostTimer > 0 || p.starTimer > 0, false);
  }

  function updateRivals(dt) {
    for (const ai of rivals) {
      if (ai.spinTimer > 0) ai.spinTimer = Math.max(0, ai.spinTimer - dt);
      if (ai.shrinkTimer > 0) ai.shrinkTimer = Math.max(0, ai.shrinkTimer - dt);

      const diff = player.totalProgress - ai.totalProgress;
      let rubber = 1.0;
      if (diff > 90) rubber = 1.1;
      else if (diff < -110) rubber = 0.91;

      const shrinkFactor = ai.shrinkTimer > 0 ? 0.65 : 1.0;
      const targetSpeed = ai.spinTimer > 0 ? 14 : ai.baseMaxSpeed * rubber * shrinkFactor;

      if (ai.speed < targetSpeed) ai.speed = Math.min(targetSpeed, ai.speed + 48 * dt);
      else ai.speed = Math.max(targetSpeed, ai.speed - 58 * dt);

      ai.laneTimer -= dt;
      if (ai.laneTimer <= 0) {
        ai.laneTimer = 1.6 + Math.random() * 2.5;
        ai.targetLat = -0.68 + Math.random() * 1.36;
      }
      ai.lat += (ai.targetLat - ai.lat) * Math.min(1, dt * 1.6);

      ai.s += ai.speed * dt;
      if (ai.s >= track.trackLength) {
        ai.s -= track.trackLength;
        ai.lap++;
        if (ai.lap > TOTAL_LAPS && !ai.finished) {
          ai.finished = true;
          ai.finishTime = raceTime;
        }
      }
      ai.totalProgress = (ai.lap - 1) * track.trackLength + ai.s;

      // Player <-> AI bump
      const ds = Math.abs(ai.s - player.s);
      if (ds < 4.5 && Math.abs(ai.lat - player.lat) < 0.28) {
        if (player.starTimer > 0) {
          if (ai.spinTimer <= 0) {
            ai.spinTimer = 1.2;
            ai.speed *= 0.35;
            Audio.sfxSpinout();
          }
        } else {
          const pushDir = player.lat < ai.lat ? -1 : 1;
          player.lat += pushDir * 0.08;
          ai.lat -= pushDir * 0.08;
          player.speed *= 0.94;
        }
      }
    }
  }

  function updateHazards(dt) {
    for (let i = hazards.length - 1; i >= 0; i--) {
      const h = hazards[i];
      h.life -= dt;
      if (h.life <= 0) {
        if (h.mesh) worldGroup.remove(h.mesh);
        hazards.splice(i, 1);
        continue;
      }

      if (h.speed > 0) {
        h.s = (h.s + h.speed * dt) % track.trackLength;
        if (h.homing) {
          let best = null, bestDist = Infinity;
          for (const ai of rivals) {
            const dist = (ai.s - h.s + track.trackLength) % track.trackLength;
            if (dist > 0 && dist < 240 && dist < bestDist) {
              bestDist = dist;
              best = ai;
            }
          }
          if (best) h.lat += (best.lat - h.lat) * Math.min(1, dt * 7);
        }
      }

      // Sync 3D position
      const f = sampleTrack(track, h.s);
      h.mesh.position.copy(f.pos).addScaledVector(f.right, h.lat * ROAD_HALF_WIDTH).addScaledVector(f.up, 1.0);
      h.mesh.rotation.y += dt * 10;

      // Hit AI
      let hit = false;
      for (const ai of rivals) {
        const ds = Math.abs(ai.s - h.s);
        if (ds < 4.8 && Math.abs(ai.lat - h.lat) < 0.3) {
          ai.spinTimer = 1.3;
          ai.speed *= 0.3;
          Audio.sfxSpinout();
          hit = true;
          break;
        }
      }
      if (hit) {
        worldGroup.remove(h.mesh);
        hazards.splice(i, 1);
        continue;
      }

      // Hit player (banana)
      if (h.type === "banana" && h.life < 34.4) {
        const ds = Math.abs(player.s - h.s);
        if (ds < 4.2 && Math.abs(player.lat - h.lat) < 0.25) {
          if (player.starTimer <= 0) {
            player.spinTimer = 1.1;
            player.speed *= 0.45;
            camShake = Math.max(camShake, 0.35);
            Audio.sfxSpinout();
          }
          worldGroup.remove(h.mesh);
          hazards.splice(i, 1);
        }
      }
    }
  }

  function syncKart3D(racer, dt) {
    const f = sampleTrack(track, racer.s);
    const k = racer.kart3D;
    const hopY = racer.hopTimer > 0 ? Math.sin((racer.hopTimer / 0.22) * Math.PI) * 1.9 : 0;
    const rescueY = racer.rescueTimer > 0 ? (racer.rescueTimer / 0.9) * 12 : 0;

    k.group.position.copy(f.pos)
      .addScaledVector(f.right, racer.lat * ROAD_HALF_WIDTH)
      .addScaledVector(f.up, hopY + rescueY);

    const basis = new THREE.Matrix4().makeBasis(f.right, f.up, f.tangent.clone().negate());
    k.group.quaternion.setFromRotationMatrix(basis);

    // Visual drift yaw, spinout & scale
    const yaw = -(racer.steer || 0) * 0.16 - (racer.driftDir || 0) * 0.32 + (racer.spinTimer > 0 ? racer.spinTimer * 14 : 0);
    k.group.rotateY(yaw);

    const sc = racer.shrinkTimer > 0 ? 0.62 : 1.0;
    k.group.scale.set(sc, sc, sc);

    // Wheel spin & front wheel steering
    const wheelSpin = (racer.speed || 0) * dt * 0.38;
    for (const w of k.wheels) w.rotation.x -= wheelSpin;
    for (const piv of k.frontWheelPivots) piv.rotation.y = -(racer.steer || 0) * 0.42;

    // Driver lean
    k.driver.rotation.z = -(racer.steer || 0) * 0.22 - (racer.driftDir || 0) * 0.2;

    // Boost flames
    const boosting = (racer.boostTimer || 0) > 0 || (racer.starTimer || 0) > 0;
    for (const fl of k.flames) {
      fl.visible = boosting;
      if (boosting) {
        const s = 0.8 + Math.sin(elapsed * 48) * 0.25;
        fl.scale.set(1, s, 1);
      }
    }
    if (boosting) {
      k.flameMat.color.set((racer.boostTimer || 0) > 0.8 ? "#38bdf8" : "#fb923c");
    }

    // Drift sparks
    const hasSparks = (racer.driftDir || 0) !== 0 && (racer.driftCharge || 0) > 0.2;
    k.sparkGroup.visible = hasSparks;
    if (hasSparks) {
      k.sparkMat.color.set(racer.driftCharge >= 1.0 ? "#f97316" : "#38bdf8");
      k.sparkGroup.rotation.z = Math.sin(elapsed * 40) * 0.25;
    }

    // Star rainbow flash
    if ((racer.starTimer || 0) > 0) {
      k.bodyMat.color.setHSL((elapsed * 1.8) % 1, 0.95, 0.55);
      k.bodyMat.emissive.setHSL((elapsed * 1.8) % 1, 0.9, 0.35);
    } else {
      k.bodyMat.color.copy(k.baseColor);
      k.bodyMat.emissive.setHex(0x000000);
    }
  }

  function updateChaseCamera(dt) {
    const f = sampleTrack(track, player.s);
    const kartPos = f.pos.clone().addScaledVector(f.right, player.lat * ROAD_HALF_WIDTH);

    const driftSwing = (player.driftDir || 0) * 2.4;
    const desiredPos = kartPos.clone()
      .addScaledVector(f.tangent, -15.5)
      .addScaledVector(f.up, 7.0)
      .addScaledVector(f.right, driftSwing);

    const desiredLook = kartPos.clone()
      .addScaledVector(f.tangent, 18)
      .addScaledVector(f.up, 2.2);

    camPosSmooth.lerp(desiredPos, Math.min(1, dt * 8.5));
    camLookSmooth.lerp(desiredLook, Math.min(1, dt * 10));

    camera.position.copy(camPosSmooth);
    if (camShake > 0) {
      const m = camShake * 0.8;
      camera.position.x += (Math.random() - 0.5) * m;
      camera.position.y += (Math.random() - 0.5) * m;
    }
    camera.lookAt(camLookSmooth);

    const targetFov = player.boostTimer > 0 || player.starTimer > 0 ? 75 : 62;
    if (Math.abs(camera.fov - targetFov) > 0.1) {
      camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 6);
      camera.updateProjectionMatrix();
    }
  }

  function updateWorldAnimations(dt) {
    if (camShake > 0) camShake = Math.max(0, camShake - dt * 1.6);
    if (alertTimer > 0) {
      alertTimer -= dt;
      if (alertTimer <= 0) alertBanner.classList.add("hidden");
    }

    for (const box of track.itemBoxes) {
      if (box.respawnTimer > 0) {
        box.respawnTimer = Math.max(0, box.respawnTimer - dt);
        if (box.respawnTimer === 0 && box.mesh) box.mesh.visible = true;
      }
    }
    for (const coin of track.coins) {
      if (coin.respawnTimer > 0) {
        coin.respawnTimer = Math.max(0, coin.respawnTimer - dt);
        if (coin.respawnTimer === 0 && coin.mesh) coin.mesh.visible = true;
      }
    }

    for (const a of animatedMeshes) {
      if (!a.mesh.visible) continue;
      if (a.kind === "box") {
        a.mesh.rotation.y += dt * 2.2;
        a.mesh.rotation.x += dt * 1.3;
        a.mesh.position.y = a.baseY + Math.sin(elapsed * 4 + a.mesh.position.x) * 0.45;
      } else if (a.kind === "coin") {
        a.mesh.rotation.y += dt * 4.2;
      }
    }

    // Scroll neon boost pad chevrons
    boostPadTex.offset.y -= dt * 2.4;

    // Animate snow / embers
    if (weatherPoints && (track.def.weather === "snow" || track.def.weather === "embers")) {
      const posAttr = weatherPoints.geometry.attributes.position;
      const vy = track.def.weather === "embers" ? 26 * dt : -32 * dt;
      for (let i = 0; i < posAttr.count; i++) {
        let y = posAttr.getY(i) + vy;
        if (y < 0) y = 140;
        if (y > 140) y = 0;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
    }
  }

  function finishRace() {
    gameState = "finished";
    Audio.stopBgm();
    Audio.updateEngine(0, false, true);

    const standings = getStandings();
    const playerRank = standings.findIndex((r) => r.isPlayer) + 1;
    Audio.sfxFinish(playerRank <= 3);

    standings.forEach((r, idx) => {
      if (!r.finished) {
        const remaining = Math.max(10, TOTAL_LAPS * track.trackLength - r.totalProgress);
        r.finishTime = raceTime + remaining / Math.max(60, r.baseMaxSpeed);
      }
      if (mode === "gp") gpScores[r.id] = (gpScores[r.id] || 0) + (GP_POINTS[idx] || 0);
    });

    const resultsTitle = document.getElementById("results-title");
    const resultsSubtitle = document.getElementById("results-subtitle");
    const resultsTable = document.getElementById("results-table");
    const btnNext = document.getElementById("btn-results-next");

    const cup = CUPS[selectedCupIdx];
    const isGpFinal = mode === "gp" && gpTrackStep >= cup.trackIds.length - 1;

    if (isGpFinal) {
      const gpRanking = [...standings].sort((a, b) => (gpScores[b.id] || 0) - (gpScores[a.id] || 0));
      const finalRank = gpRanking.findIndex((r) => r.isPlayer) + 1;
      const medal = finalRank === 1 ? "🏆 金盃冠軍！" : finalRank === 2 ? "🥈 銀盃亞軍！" : finalRank === 3 ? "🥉 銅盃季軍！" : "完賽！";
      resultsTitle.textContent = `${cup.name} 結算 — ${medal}`;
      resultsSubtitle.textContent = `本場第 ${playerRank} 名 · 總積分第 ${finalRank} 名`;
      resultsTable.innerHTML = gpRanking.map((r, i) => `
        <div class="result-row ${r.isPlayer ? "player-row" : ""}">
          <span class="result-rank">${ordinal(i + 1)}</span>
          <span>${r.name}</span>
          <span>${formatTime(r.finishTime)}</span>
          <span>${gpScores[r.id] || 0} PTS</span>
        </div>
      `).join("");
      btnNext.textContent = selectedCupIdx === 0 ? "⭐ 挑戰星星盃 →" : "🏠 返回主選單";
    } else {
      resultsTitle.textContent = playerRank === 1 ? "🏆 FIRST PLACE! 冠軍！" : `🏁 第 ${playerRank} 名完賽！`;
      resultsSubtitle.textContent = `${track.def.name} · 成績 ${formatTime(player.finishTime)}`;
      resultsTable.innerHTML = standings.map((r, i) => `
        <div class="result-row ${r.isPlayer ? "player-row" : ""}">
          <span class="result-rank">${ordinal(i + 1)}</span>
          <span>${r.name}</span>
          <span>${formatTime(r.finishTime)}</span>
          <span>${mode === "gp" ? `+${GP_POINTS[i] || 0} (${gpScores[r.id] || 0})` : ""}</span>
        </div>
      `).join("");
      if (mode === "gp") btnNext.textContent = `下一關 (${gpTrackStep + 2}/4) →`;
      else {
        const nextId = (selectedTrackIdx + 1) % TRACKS.length;
        btnNext.textContent = `下一關：${TRACKS[nextId].name} →`;
      }
    }
    showScreen("results");
  }

  function renderMinimap() {
    const mw = minimapCanvas.width;
    const mh = minimapCanvas.height;
    mmCtx.clearRect(0, 0, mw, mh);
    const pts = track.minimapPoints;
    if (!pts || pts.length < 2) return;

    const pad = 16;
    const span = mw - pad * 2;

    mmCtx.strokeStyle = "rgba(255, 255, 255, 0.82)";
    mmCtx.lineWidth = 5;
    mmCtx.lineJoin = "round";
    mmCtx.beginPath();
    pts.forEach((p, idx) => {
      const px = pad + p.x * span;
      const py = pad + p.y * span;
      if (idx === 0) mmCtx.moveTo(px, py);
      else mmCtx.lineTo(px, py);
    });
    mmCtx.closePath();
    mmCtx.stroke();

    mmCtx.fillStyle = "#ef4444";
    mmCtx.fillRect(pad + pts[0].x * span - 4, pad + pts[0].y * span - 4, 8, 8);

    for (const ai of rivals) {
      const pct = ((ai.s % track.trackLength) + track.trackLength) % track.trackLength / track.trackLength;
      const pt = pts[Math.floor(pct * pts.length) % pts.length];
      mmCtx.fillStyle = ai.bodyColor;
      mmCtx.beginPath();
      mmCtx.arc(pad + pt.x * span, pad + pt.y * span, 3.8, 0, Math.PI * 2);
      mmCtx.fill();
    }

    if (player) {
      const pct = ((player.s % track.trackLength) + track.trackLength) % track.trackLength / track.trackLength;
      const pt = pts[Math.floor(pct * pts.length) % pts.length];
      mmCtx.fillStyle = "#fde047";
      mmCtx.beginPath();
      mmCtx.arc(pad + pt.x * span, pad + pt.y * span, 5.5, 0, Math.PI * 2);
      mmCtx.fill();
      mmCtx.strokeStyle = "#111827";
      mmCtx.lineWidth = 1.5;
      mmCtx.stroke();
    }
  }

  function updateHud() {
    if (!player) return;
    const standings = getStandings();
    const rank = standings.findIndex((r) => r.isPlayer) + 1;
    hudPos.textContent = ordinal(rank);
    hudPos.style.color = rank === 1 ? "#ffd43b" : (rank === 2 ? "#e2e8f0" : (rank === 3 ? "#fb923c" : "#38bdf8"));
    hudLap.textContent = `${Math.min(TOTAL_LAPS, Math.max(1, player.lap))} / ${TOTAL_LAPS}`;
    hudTime.textContent = formatTime(raceTime);
    hudCoins.textContent = String(player.coins).padStart(2, "0");
    hudSpeed.textContent = String(Math.round(player.speed * 1.85));
    driftFill.style.width = `${Math.min(100, Math.round((player.driftCharge / 1.0) * 100))}%`;

    const shownItem = player.rouletteTimer > 0 ? player.rouletteIcon : player.item;
    Sprites.drawHudItemIcon(itemIconCanvas, shownItem, elapsed);
    renderMinimap();
  }

  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    elapsed += dt;

    if (gameState === "menu") {
      attractS = (attractS + 48 * dt) % track.trackLength;
      const f = sampleTrack(track, attractS);
      const nextF = sampleTrack(track, attractS + 26);
      camera.position.copy(f.pos).addScaledVector(f.up, 9.5).addScaledVector(f.right, Math.sin(elapsed * 0.5) * 4);
      camera.lookAt(nextF.pos.clone().addScaledVector(nextF.up, 2.5));
      updateWorldAnimations(dt);
    } else if (gameState === "countdown") {
      updateCountdown(dt);
      updateWorldAnimations(dt);
      syncKart3D(player, dt);
      for (const ai of rivals) syncKart3D(ai, dt);
      updateChaseCamera(dt);
      updateHud();
    } else if (gameState === "racing") {
      raceTime += dt;
      updatePlayer(dt);
      updateRivals(dt);
      updateHazards(dt);
      updateWorldAnimations(dt);
      syncKart3D(player, dt);
      for (const ai of rivals) syncKart3D(ai, dt);
      updateChaseCamera(dt);
      updateHud();
    } else if (gameState === "finished") {
      updateRivals(dt);
      updateWorldAnimations(dt);
      player.s = (player.s + 52 * dt) % track.trackLength;
      syncKart3D(player, dt);
      for (const ai of rivals) syncKart3D(ai, dt);
      updateChaseCamera(dt);
    }

    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }

  // UI Builders
  function buildRacerGrid() {
    const grid = document.getElementById("racer-grid");
    grid.innerHTML = RACERS.map((r, idx) => `
      <div class="racer-card ${idx === selectedRacerIdx ? "selected" : ""}" data-idx="${idx}">
        <canvas class="racer-preview-canvas" width="96" height="84" data-ridx="${idx}"></canvas>
        <div class="racer-name">${r.name}</div>
        <div class="racer-role">${r.role}</div>
        <div class="stat-row"><span>極速</span><div class="stat-bar"><div class="stat-fill" style="width:${r.stats.speed}%;background:#ef4444"></div></div></div>
        <div class="stat-row"><span>加速</span><div class="stat-bar"><div class="stat-fill" style="width:${r.stats.accel}%;background:#facc15"></div></div></div>
        <div class="stat-row"><span>操控</span><div class="stat-bar"><div class="stat-fill" style="width:${r.stats.handle}%;background:#38bdf8"></div></div></div>
      </div>
    `).join("");

    grid.querySelectorAll(".racer-preview-canvas").forEach((c) => {
      const r = RACERS[Number(c.dataset.ridx)];
      const pctx = c.getContext("2d");
      Sprites.drawKart(pctx, 48, 76, 0.78, {
        id: r.id,
        bodyColor: r.bodyColor,
        accentColor: r.accentColor,
        hatColor: r.hatColor,
        steer: 0.25,
        time: 0.4
      });
    });

    grid.querySelectorAll(".racer-card").forEach((card) => {
      card.addEventListener("click", () => {
        selectedRacerIdx = Number(card.dataset.idx);
        buildRacerGrid();
      });
    });
  }

  function buildTrackGrid() {
    const titleEl = document.getElementById("track-select-title");
    titleEl.textContent = mode === "gp" ? "選擇大獎賽盃賽 (SELECT CUP)" : "選擇關卡賽道 (SELECT TRACK)";
    document.querySelectorAll(".cup-tab").forEach((tab) => {
      tab.classList.toggle("active", Number(tab.dataset.cup) === selectedCupIdx);
    });

    const cup = CUPS[selectedCupIdx];
    const grid = document.getElementById("track-grid");
    grid.innerHTML = cup.trackIds.map((tid, idx) => {
      const t = TRACKS[tid];
      const isSelected = mode === "gp" ? idx === 0 : tid === selectedTrackIdx;
      return `
        <div class="track-card ${isSelected ? "selected" : ""}" data-tid="${tid}">
          <div class="track-preview" style="background:${t.previewGradient}">
            <span class="track-diff">${t.difficulty}</span>
          </div>
          <div class="track-info">
            <div class="track-name">${idx + 1}. ${t.name}</div>
            <div class="track-desc">${t.desc}</div>
          </div>
        </div>
      `;
    }).join("");

    grid.querySelectorAll(".track-card").forEach((card) => {
      card.addEventListener("click", () => {
        const tid = Number(card.dataset.tid);
        if (mode === "free") {
          selectedTrackIdx = tid;
          buildTrackGrid();
        }
      });
    });
  }

  // Event listeners
  window.addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
    if ((e.code === "KeyZ" || e.code === "KeyE" || e.code === "Enter") && gameState === "racing") useItem();
    if ((e.code === "KeyP" || e.code === "Escape") && (gameState === "racing" || gameState === "paused")) togglePause();
    if (e.code === "KeyM") {
      const m = Audio.toggleMute();
      btnMute.textContent = m ? "🔇" : "🔊";
    }
  });
  window.addEventListener("keyup", (e) => { keys[e.code] = false; });

  // Multi-Touch Controls Binding for Tablets & Mobile
  function bindTouchKey(id, code) {
    const el = document.getElementById(id);
    if (!el) return;
    const press = (e) => {
      e.preventDefault();
      document.body.classList.add("touch-mode");
      el.classList.add("pressed");
      keys[code] = true;
      if (el.setPointerCapture && e.pointerId !== undefined) {
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
      }
    };
    const release = (e) => {
      e.preventDefault();
      el.classList.remove("pressed");
      keys[code] = false;
    };
    el.addEventListener("pointerdown", press);
    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);
  }

  bindTouchKey("t-left", "ArrowLeft");
  bindTouchKey("t-right", "ArrowRight");
  bindTouchKey("t-gas", "ArrowUp");
  bindTouchKey("t-brake", "ArrowDown");
  bindTouchKey("t-drift", "Space");

  const tItem = document.getElementById("t-item");
  if (tItem) {
    tItem.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      tItem.classList.add("pressed");
      useItem();
    });
    tItem.addEventListener("pointerup", () => tItem.classList.remove("pressed"));
    tItem.addEventListener("pointercancel", () => tItem.classList.remove("pressed"));
  }

  btnAutoGas.addEventListener("click", () => {
    autoGas = !autoGas;
    updateAutoGasUI();
    showAlert(autoGas ? "🟢 自動油門已開啟" : "⚪ 自動油門已關閉", 1.0);
  });

  // Unlock iOS/iPad Safari Web Audio & guarantee touch controls on first touch
  window.addEventListener("touchstart", () => {
    document.body.classList.add("touch-mode");
    if (!autoGas) {
      autoGas = true;
      updateAutoGasUI();
    }
  }, { once: true, passive: true });
  window.addEventListener("pointerdown", () => {
    if (gameState === "racing" || gameState === "countdown") Audio.startEngine();
  }, { passive: true });

  function togglePause() {
    if (gameState === "racing") {
      gameState = "paused";
      Audio.stopBgm();
      Audio.updateEngine(0, false, true);
      showScreen("pause");
    } else if (gameState === "paused") {
      gameState = "racing";
      showScreen(null);
      Audio.startBgm(player.lap === TOTAL_LAPS ? 1.16 : 1.0);
    }
  }

  function returnToMenu() {
    gameState = "menu";
    Audio.stopBgm();
    Audio.stopEngine();
    hud.classList.add("hidden");
    track = buildTrack(0);
    buildTrackWorld3D(track);
    showScreen("title");
  }

  document.getElementById("btn-mode-gp").addEventListener("click", () => { mode = "gp"; buildRacerGrid(); showScreen("racer"); });
  document.getElementById("btn-mode-free").addEventListener("click", () => { mode = "free"; buildRacerGrid(); showScreen("racer"); });
  document.getElementById("btn-racer-back").addEventListener("click", () => showScreen("title"));
  document.getElementById("btn-racer-next").addEventListener("click", () => {
    selectedTrackIdx = CUPS[selectedCupIdx].trackIds[0];
    buildTrackGrid();
    showScreen("track");
  });
  document.querySelectorAll(".cup-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      selectedCupIdx = Number(tab.dataset.cup);
      selectedTrackIdx = CUPS[selectedCupIdx].trackIds[0];
      buildTrackGrid();
    });
  });
  document.getElementById("btn-track-back").addEventListener("click", () => showScreen("racer"));
  document.getElementById("btn-start-race").addEventListener("click", () => {
    if (mode === "gp") {
      gpTrackStep = 0;
      gpScores = {};
      setupRace(CUPS[selectedCupIdx].trackIds[0]);
    } else {
      setupRace(selectedTrackIdx);
    }
  });
  btnMute.addEventListener("click", () => {
    const m = Audio.toggleMute();
    btnMute.textContent = m ? "🔇" : "🔊";
  });
  document.getElementById("btn-pause").addEventListener("click", togglePause);
  document.getElementById("btn-resume").addEventListener("click", togglePause);
  document.getElementById("btn-restart-race").addEventListener("click", () => setupRace(selectedTrackIdx));
  document.getElementById("btn-quit-menu").addEventListener("click", returnToMenu);
  document.getElementById("btn-results-menu").addEventListener("click", returnToMenu);
  document.getElementById("btn-results-retry").addEventListener("click", () => setupRace(selectedTrackIdx));
  document.getElementById("btn-results-next").addEventListener("click", () => {
    const cup = CUPS[selectedCupIdx];
    if (mode === "gp") {
      if (gpTrackStep < cup.trackIds.length - 1) {
        gpTrackStep++;
        setupRace(cup.trackIds[gpTrackStep]);
      } else if (selectedCupIdx === 0) {
        selectedCupIdx = 1;
        gpTrackStep = 0;
        gpScores = {};
        setupRace(CUPS[1].trackIds[0]);
      } else {
        returnToMenu();
      }
    } else {
      setupRace((selectedTrackIdx + 1) % TRACKS.length);
    }
  });

  // Boot 3D attract scene
  track = buildTrack(0);
  buildTrackWorld3D(track);
  buildRacerGrid();
  buildTrackGrid();
  requestAnimationFrame(loop);
})();
