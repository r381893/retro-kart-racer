// Racers, Items, Cups, and 8 True-3D Spline Tracks
window.RetroData = (() => {
  const ROAD_HALF_WIDTH = 12;

  const RACERS = [
    {
      id: "mario",
      name: "馬力 (RED)",
      short: "M",
      role: "全能平衡型",
      bodyColor: "#e11d48",
      accentColor: "#2563eb",
      hatColor: "#ef4444",
      maxSpeed: 108,
      accel: 54,
      handling: 1.04,
      weight: 1.0,
      stats: { speed: 80, accel: 80, handle: 80 }
    },
    {
      id: "luigi",
      name: "路易 (GREEN)",
      short: "L",
      role: "高加速靈活型",
      bodyColor: "#16a34a",
      accentColor: "#1d4ed8",
      hatColor: "#22c55e",
      maxSpeed: 105,
      accel: 61,
      handling: 1.14,
      weight: 0.92,
      stats: { speed: 74, accel: 92, handle: 88 }
    },
    {
      id: "peach",
      name: "碧姬 (PINK)",
      short: "P",
      role: "過彎甩尾大師",
      bodyColor: "#ec4899",
      accentColor: "#fde047",
      hatColor: "#f472b6",
      maxSpeed: 103,
      accel: 60,
      handling: 1.24,
      weight: 0.85,
      stats: { speed: 70, accel: 88, handle: 98 }
    },
    {
      id: "dk",
      name: "大金剛 (HEAVY)",
      short: "DK",
      role: "極速重裝坦克",
      bodyColor: "#92400e",
      accentColor: "#dc2626",
      hatColor: "#f59e0b",
      maxSpeed: 114,
      accel: 48,
      handling: 0.92,
      weight: 1.3,
      stats: { speed: 98, accel: 66, handle: 70 }
    }
  ];

  const AI_ROSTER = [
    { id: "yoshi", name: "耀西 (YOSHI)", bodyColor: "#22c55e", accentColor: "#ffffff", hatColor: "#4ade80" },
    { id: "toad", name: "奇諾 (TOAD)", bodyColor: "#f8fafc", accentColor: "#ef4444", hatColor: "#ef4444" },
    { id: "koopa", name: "庫巴 (KOOPA)", bodyColor: "#eab308", accentColor: "#15803d", hatColor: "#dc2626" },
    { id: "wario", name: "瓦利歐 (WARIO)", bodyColor: "#facc15", accentColor: "#7e22ce", hatColor: "#eab308" },
    { id: "daisy", name: "黛西 (DAISY)", bodyColor: "#f97316", accentColor: "#facc15", hatColor: "#fb923c" },
    { id: "boo", name: "害羞鬼 (BOO)", bodyColor: "#e2e8f0", accentColor: "#38bdf8", hatColor: "#f1f5f9" },
    { id: "dry", name: "龜寶 (DRY)", bodyColor: "#64748b", accentColor: "#ef4444", hatColor: "#94a3b8" }
  ];

  const ITEMS = {
    mushroom: { id: "mushroom", name: "加速蘑菇", color: "#ef4444" },
    banana: { id: "banana", name: "香蕉皮", color: "#facc15" },
    green_shell: { id: "green_shell", name: "綠龜殼", color: "#22c55e" },
    red_shell: { id: "red_shell", name: "追蹤紅龜殼", color: "#f43f5e" },
    star: { id: "star", name: "無敵星星", color: "#fde047" },
    lightning: { id: "lightning", name: "閃電風暴", color: "#38bdf8" }
  };

  const CUPS = [
    { id: 0, name: "蘑菇盃 (MUSHROOM CUP)", trackIds: [0, 1, 2, 3] },
    { id: 1, name: "星星盃 (STAR CUP)", trackIds: [4, 5, 6, 7] }
  ];

  const TRACKS = [
    {
      id: 0,
      cup: 0,
      name: "蘑菇草原",
      enName: "MUSHROOM PLAINS",
      difficulty: "★☆☆☆ 入門",
      desc: "陽光綠地與紅白路緣，立體緩坡與寬敞彎道最適合練習甩尾！",
      previewGradient: "linear-gradient(180deg, #38bdf8 0%, #93c5fd 48%, #22c55e 49%, #16a34a 100%)",
      skyColor: "#5eb8ff",
      fogColor: "#9ad4ff",
      groundColor: "#2ecc58",
      roadColor: "#4b5563",
      curbA: "#ef4444",
      curbB: "#ffffff",
      laneColor: "#ffffff",
      sunColor: "#fff4b8",
      ambientIntensity: 0.72,
      grip: 1.0,
      offroadDrag: 0.48,
      weather: "none",
      propTypes: ["tree", "pipe", "sign"],
      waypoints: [
        [0, 0, 0],
        [0, 0, -180],
        [95, 8, -320],
        [240, 16, -340],
        [340, 8, -220],
        [310, 0, -70],
        [210, 6, 40],
        [260, 14, 175],
        [160, 8, 280],
        [20, 0, 220],
        [0, 0, 100]
      ]
    },
    {
      id: 1,
      cup: 0,
      name: "甜甜圈湖畔",
      enName: "DONUT LAKE",
      difficulty: "★★☆☆ 簡單",
      desc: "碧藍湖面環繞的 3D 環湖賽道與 S 型彎道，享受高速貼水狂飆！",
      previewGradient: "linear-gradient(180deg, #0284c7 0%, #7dd3fc 48%, #0ea5e9 49%, #15803d 100%)",
      skyColor: "#38a3e8",
      fogColor: "#8ed6ff",
      groundColor: "#0ea5e9",
      waterGround: true,
      roadColor: "#64605c",
      curbA: "#facc15",
      curbB: "#1e293b",
      laneColor: "#fef08a",
      sunColor: "#fff7cc",
      ambientIntensity: 0.74,
      grip: 0.98,
      offroadDrag: 0.45,
      weather: "none",
      propTypes: ["pine", "tree", "sign"],
      waypoints: [
        [0, 2, 0],
        [0, 2, -170],
        [-110, 10, -290],
        [-250, 16, -240],
        [-280, 6, -90],
        [-170, 3, 20],
        [-240, 12, 160],
        [-140, 14, 290],
        [20, 6, 260],
        [60, 2, 130]
      ]
    },
    {
      id: 2,
      cup: 0,
      name: "起司沙漠",
      enName: "CHEESE DESERT",
      difficulty: "★★☆☆ 普通",
      desc: "金黃沙丘與巨型 3D 金字塔，大起伏沙坡考驗過彎節奏！",
      previewGradient: "linear-gradient(180deg, #f59e0b 0%, #fde68a 48%, #eab308 49%, #ca8a04 100%)",
      skyColor: "#f59e0b",
      fogColor: "#fde68a",
      groundColor: "#eab308",
      roadColor: "#854d0e",
      curbA: "#fffbeb",
      curbB: "#b45309",
      laneColor: "#fde68a",
      sunColor: "#fef08a",
      ambientIntensity: 0.8,
      grip: 0.95,
      offroadDrag: 0.38,
      weather: "none",
      propTypes: ["cactus", "pyramid", "sign"],
      waypoints: [
        [0, 0, 0],
        [0, 6, -180],
        [120, 24, -310],
        [280, 8, -280],
        [340, 22, -120],
        [220, 4, -20],
        [310, 18, 130],
        [210, 28, 280],
        [50, 12, 260],
        [-20, 2, 130]
      ]
    },
    {
      id: 3,
      cup: 0,
      name: "碧姬海灘",
      enName: "PEACH BEACH",
      difficulty: "★★☆☆ 普通",
      desc: "陽光海岸、椰子樹與寬闊高速彎，踩滿加速板一路衝到底！",
      previewGradient: "linear-gradient(180deg, #0ea5e9 0%, #67e8f9 48%, #38bdf8 49%, #fde047 100%)",
      skyColor: "#22b8cf",
      fogColor: "#a5f3fc",
      groundColor: "#38bdf8",
      waterGround: true,
      roadColor: "#cbd5e1",
      curbA: "#f43f5e",
      curbB: "#ffffff",
      laneColor: "#0284c7",
      sunColor: "#fff9db",
      ambientIntensity: 0.82,
      grip: 0.97,
      offroadDrag: 0.42,
      weather: "none",
      propTypes: ["palm", "pipe", "sign"],
      waypoints: [
        [0, 2, 0],
        [0, 4, -200],
        [130, 12, -350],
        [310, 6, -300],
        [350, 16, -110],
        [260, 4, 80],
        [160, 12, 250],
        [0, 4, 240],
        [-40, 2, 110]
      ]
    },
    {
      id: 4,
      cup: 1,
      name: "香草雪山",
      enName: "VANILLA SNOW",
      difficulty: "★★★☆ 進階",
      desc: "3D 飄雪冰原與雪人！路面較滑容易甩尾，提前進彎是致勝關鍵。",
      previewGradient: "linear-gradient(180deg, #1e3a8a 0%, #93c5fd 48%, #e0f2fe 49%, #bae6fd 100%)",
      skyColor: "#3b82f6",
      fogColor: "#dbeafe",
      groundColor: "#f1f5f9",
      roadColor: "#60a5fa",
      curbA: "#0284c7",
      curbB: "#ffffff",
      laneColor: "#ffffff",
      sunColor: "#e0f2fe",
      ambientIntensity: 0.85,
      grip: 0.78,
      offroadDrag: 0.42,
      weather: "snow",
      propTypes: ["snowman", "pine", "sign"],
      waypoints: [
        [0, 0, 0],
        [0, 8, -170],
        [-120, 22, -310],
        [-270, 10, -250],
        [-210, 24, -100],
        [-310, 8, 50],
        [-190, 18, 220],
        [-40, 6, 260],
        [30, 0, 130]
      ]
    },
    {
      id: 5,
      cup: 1,
      name: "幽靈鬼屋",
      enName: "GHOST MANOR",
      difficulty: "★★★☆ 困難",
      desc: "滿月夜空下的立體木橋鬼屋賽道，紫光燈籠與急轉彎道挑戰極限！",
      previewGradient: "linear-gradient(180deg, #0f172a 0%, #312e81 48%, #4c1d95 49%, #1e1b4b 100%)",
      skyColor: "#0c1026",
      fogColor: "#1e1b4b",
      groundColor: "#161336",
      roadColor: "#6d4c3d",
      curbA: "#a855f7",
      curbB: "#fde047",
      laneColor: "#c084fc",
      sunColor: "#fef08a",
      ambientIntensity: 0.55,
      isNight: true,
      grip: 0.94,
      offroadDrag: 0.36,
      weather: "stars",
      propTypes: ["lantern", "pine", "sign"],
      waypoints: [
        [0, 4, 0],
        [0, 4, -160],
        [110, 14, -270],
        [240, 6, -220],
        [180, 16, -90],
        [290, 8, 40],
        [220, 18, 190],
        [80, 10, 250],
        [-30, 6, 150]
      ]
    },
    {
      id: 6,
      cup: 1,
      name: "庫巴熔岩城",
      enName: "BOWSER LAVA CASTLE",
      difficulty: "★★★★ 極難",
      desc: "滾燙發光岩漿海與黑曜石賽道，劇烈高低起伏加上魔鬼髮夾彎！",
      previewGradient: "linear-gradient(180deg, #18181b 0%, #7f1d1d 48%, #dc2626 49%, #f97316 100%)",
      skyColor: "#1c0a0a",
      fogColor: "#5c1515",
      groundColor: "#dc2626",
      lavaGround: true,
      roadColor: "#33302e",
      curbA: "#facc15",
      curbB: "#18181b",
      laneColor: "#fb923c",
      sunColor: "#f97316",
      ambientIntensity: 0.6,
      isNight: true,
      grip: 0.92,
      offroadDrag: 0.32,
      weather: "embers",
      propTypes: ["pillar", "lantern", "sign"],
      waypoints: [
        [0, 6, 0],
        [0, 12, -170],
        [-130, 30, -300],
        [-290, 12, -260],
        [-230, 28, -90],
        [-330, 14, 70],
        [-200, 32, 240],
        [-30, 16, 260],
        [40, 8, 130]
      ]
    },
    {
      id: 7,
      cup: 1,
      name: "彩虹之路",
      enName: "RAINBOW ROAD",
      difficulty: "★★★★ 傳說",
      desc: "漂浮在 3D 宇宙星海中的七彩賽道！沒有護欄，全速衝刺飛躍星門！",
      previewGradient: "linear-gradient(135deg, #ef4444 0%, #facc15 25%, #22c55e 50%, #3b82f6 75%, #a855f7 100%)",
      skyColor: "#030712",
      fogColor: "#0c0a2a",
      groundColor: "#030712",
      rainbowRoad: true,
      roadColor: "#38bdf8",
      curbA: "#fde047",
      curbB: "#f472b6",
      laneColor: "#ffffff",
      sunColor: "#c084fc",
      ambientIntensity: 0.78,
      isNight: true,
      grip: 0.96,
      offroadDrag: 0.5,
      weather: "stars",
      propTypes: ["stargate"],
      waypoints: [
        [0, 10, 0],
        [0, 18, -190],
        [140, 42, -340],
        [320, 22, -290],
        [270, 46, -110],
        [360, 16, 80],
        [210, 38, 270],
        [40, 20, 280],
        [-40, 12, 140]
      ]
    }
  ];

  function buildTrack(trackId) {
    const def = TRACKS[trackId] || TRACKS[0];
    const pts = def.waypoints.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    const curve = new THREE.CatmullRomCurve3(pts, true, "catmullrom", 0.5);

    const SAMPLES = 420;
    const trackLength = curve.getLength();
    const frames = [];
    const worldUp = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i < SAMPLES; i++) {
      const u = i / SAMPLES;
      const pos = curve.getPointAt(u);
      const tangent = curve.getTangentAt(u).normalize();
      const right = new THREE.Vector3().crossVectors(tangent, worldUp).normalize();
      const up = new THREE.Vector3().crossVectors(right, tangent).normalize();
      frames.push({ u, pos, tangent, right, up, curvature: 0 });
    }

    // Compute signed horizontal curvature for centrifugal physics
    for (let i = 0; i < SAMPLES; i++) {
      const prev = frames[(i - 2 + SAMPLES) % SAMPLES];
      const next = frames[(i + 2) % SAMPLES];
      const dTan = new THREE.Vector3().subVectors(next.tangent, prev.tangent);
      frames[i].curvature = dTan.dot(frames[i].right) * 14;
    }

    // Place Boost Pads (5 to 7 per lap)
    const boostCount = def.rainbowRoad ? 7 : 5;
    const boostPads = [];
    for (let b = 0; b < boostCount; b++) {
      const s = ((b + 0.55) / boostCount) * trackLength;
      const lat = ((b % 3) - 1) * 0.42;
      boostPads.push({ s, lat, length: 20, width: 0.36 });
    }

    // Place Item Box rows (4 rows of 3 boxes)
    const itemBoxes = [];
    for (let r = 0; r < 4; r++) {
      const s = ((r + 0.35) / 4) * trackLength;
      [-0.55, 0, 0.55].forEach((lat) => {
        itemBoxes.push({ s, lat, respawnTimer: 0, mesh: null });
      });
    }

    // Place Coins along curves
    const coins = [];
    for (let c = 0; c < 6; c++) {
      const baseS = ((c + 0.18) / 6) * trackLength;
      const lat = c % 2 === 0 ? -0.36 : 0.36;
      for (let k = 0; k < 4; k++) {
        coins.push({
          s: (baseS + k * 14) % trackLength,
          lat,
          respawnTimer: 0,
          mesh: null
        });
      }
    }

    // Normalized 2D minimap points directly from the true 3D spline (x, z)
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const f of frames) {
      if (f.pos.x < minX) minX = f.pos.x;
      if (f.pos.x > maxX) maxX = f.pos.x;
      if (f.pos.z < minZ) minZ = f.pos.z;
      if (f.pos.z > maxZ) maxZ = f.pos.z;
    }
    const span = Math.max(maxX - minX, maxZ - minZ, 1);
    const padX = (span - (maxX - minX)) / 2;
    const padZ = (span - (maxZ - minZ)) / 2;
    const minimapPoints = frames.filter((_, i) => i % 3 === 0).map((f) => ({
      x: (f.pos.x - minX + padX) / span,
      y: (f.pos.z - minZ + padZ) / span
    }));

    return {
      def,
      curve,
      frames,
      samples: SAMPLES,
      trackLength,
      boostPads,
      itemBoxes,
      coins,
      minimapPoints
    };
  }

  function sampleTrack(track, s) {
    const wrapped = ((s % track.trackLength) + track.trackLength) % track.trackLength;
    const fIdx = (wrapped / track.trackLength) * track.samples;
    const i0 = Math.floor(fIdx) % track.samples;
    const i1 = (i0 + 1) % track.samples;
    const t = fIdx - Math.floor(fIdx);
    const a = track.frames[i0];
    const b = track.frames[i1];

    const pos = new THREE.Vector3().lerpVectors(a.pos, b.pos, t);
    const tangent = new THREE.Vector3().lerpVectors(a.tangent, b.tangent, t).normalize();
    const right = new THREE.Vector3().lerpVectors(a.right, b.right, t).normalize();
    const up = new THREE.Vector3().lerpVectors(a.up, b.up, t).normalize();
    const curvature = a.curvature + (b.curvature - a.curvature) * t;
    return { pos, tangent, right, up, curvature };
  }

  return {
    ROAD_HALF_WIDTH,
    RACERS,
    AI_ROSTER,
    ITEMS,
    CUPS,
    TRACKS,
    buildTrack,
    sampleTrack
  };
})();
