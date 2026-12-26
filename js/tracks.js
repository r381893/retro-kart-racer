// Racers, Items, Cups, and 8 Retro Tracks
window.RetroData = (() => {
  const SEGMENT_LENGTH = 200;

  const RACERS = [
    {
      id: "mario",
      name: "馬力 (RED)",
      short: "M",
      role: "全能平衡型",
      bodyColor: "#e11d48",
      accentColor: "#2563eb",
      hatColor: "#ef4444",
      maxSpeed: 12200,
      accel: 6200,
      handling: 1.02,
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
      maxSpeed: 11900,
      accel: 6900,
      handling: 1.12,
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
      maxSpeed: 11750,
      accel: 6800,
      handling: 1.22,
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
      maxSpeed: 12850,
      accel: 5400,
      handling: 0.9,
      weight: 1.3,
      stats: { speed: 98, accel: 66, handle: 70 }
    }
  ];

  // Additional AI colors so 8 racers look distinct
  const AI_ROSTER = [
    { name: "耀西 (YOSHI)", bodyColor: "#22c55e", accentColor: "#ffffff", hatColor: "#4ade80" },
    { name: "奇諾 (TOAD)", bodyColor: "#f8fafc", accentColor: "#ef4444", hatColor: "#ef4444" },
    { name: "庫巴 (KOOPA)", bodyColor: "#eab308", accentColor: "#15803d", hatColor: "#dc2626" },
    { name: "瓦利歐 (WARIO)", bodyColor: "#facc15", accentColor: "#7e22ce", hatColor: "#eab308" },
    { name: "黛西 (DAISY)", bodyColor: "#f97316", accentColor: "#facc15", hatColor: "#fb923c" },
    { name: "害羞鬼 (BOO)", bodyColor: "#e2e8f0", accentColor: "#38bdf8", hatColor: "#f1f5f9" },
    { name: "龜寶 (DRY)", bodyColor: "#64748b", accentColor: "#ef4444", hatColor: "#94a3b8" }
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
      desc: "經典綠地與紅白路緣，寬敞彎道最適合練習甩尾加速！",
      previewGradient: "linear-gradient(180deg, #38bdf8 0%, #93c5fd 48%, #22c55e 49%, #16a34a 100%)",
      skyTop: "#2563eb",
      skyBottom: "#93c5fd",
      horizonColor: "#4ade80",
      hillColor: "#16a34a",
      roadLight: "#6b7280",
      roadDark: "#5b6270",
      grassLight: "#4ade80",
      grassDark: "#22c55e",
      rumbleLight: "#ef4444",
      rumbleDark: "#f8fafc",
      laneColor: "#f8fafc",
      grip: 1.0,
      offroadDrag: 0.48,
      weather: "none",
      propTypes: ["tree", "pipe", "sign"],
      sections: [
        { len: 50, curve: 0, hill: 0 },
        { len: 70, curve: 2.2, hill: 18 },
        { len: 45, curve: 0, hill: -12 },
        { len: 80, curve: -2.6, hill: 10 },
        { len: 55, curve: 1.8, hill: -16 },
        { len: 65, curve: 3.1, hill: 22 },
        { len: 55, curve: 0, hill: -22 },
        { len: 75, curve: -2.2, hill: 0 },
        { len: 50, curve: 0, hill: 0 }
      ]
    },
    {
      id: 1,
      cup: 0,
      name: "甜甜圈湖畔",
      enName: "DONUT LAKE",
      difficulty: "★★☆☆ 簡單",
      desc: "碧藍湖畔與連續 S 型彎道，善用跳躍甩尾拉開距離！",
      previewGradient: "linear-gradient(180deg, #0284c7 0%, #7dd3fc 48%, #0ea5e9 49%, #15803d 100%)",
      skyTop: "#0369a1",
      skyBottom: "#bae6fd",
      horizonColor: "#0284c7",
      hillColor: "#15803d",
      roadLight: "#78716c",
      roadDark: "#655e5a",
      grassLight: "#34d399",
      grassDark: "#10b981",
      rumbleLight: "#facc15",
      rumbleDark: "#1e293b",
      laneColor: "#fef08a",
      grip: 0.98,
      offroadDrag: 0.45,
      weather: "none",
      propTypes: ["tree", "pine", "sign"],
      sections: [
        { len: 45, curve: 0, hill: 0 },
        { len: 65, curve: 3.2, hill: 10 },
        { len: 65, curve: -3.4, hill: -10 },
        { len: 45, curve: 0, hill: 25 },
        { len: 75, curve: 3.6, hill: -25 },
        { len: 50, curve: -2.0, hill: 14 },
        { len: 70, curve: -3.5, hill: -14 },
        { len: 65, curve: 2.5, hill: 0 },
        { len: 55, curve: 0, hill: 0 }
      ]
    },
    {
      id: 2,
      cup: 0,
      name: "起司沙漠",
      enName: "CHEESE DESERT",
      difficulty: "★★☆☆ 普通",
      desc: "金黃沙丘與金字塔，高低起伏的大斜坡，衝出沙地會大幅減速！",
      previewGradient: "linear-gradient(180deg, #f59e0b 0%, #fde68a 48%, #eab308 49%, #ca8a04 100%)",
      skyTop: "#d97706",
      skyBottom: "#fef08a",
      horizonColor: "#b45309",
      hillColor: "#d97706",
      roadLight: "#92400e",
      roadDark: "#78350f",
      grassLight: "#fcd34d",
      grassDark: "#f59e0b",
      rumbleLight: "#fffbeb",
      rumbleDark: "#b45309",
      laneColor: "#fde68a",
      grip: 0.95,
      offroadDrag: 0.38,
      weather: "none",
      propTypes: ["cactus", "pyramid", "sign"],
      sections: [
        { len: 50, curve: 0, hill: 0 },
        { len: 65, curve: -2.4, hill: 36 },
        { len: 60, curve: 2.8, hill: -36 },
        { len: 55, curve: 3.8, hill: 28 },
        { len: 60, curve: -3.6, hill: -28 },
        { len: 50, curve: 0, hill: 40 },
        { len: 75, curve: 3.0, hill: -40 },
        { len: 70, curve: -2.8, hill: 15 },
        { len: 50, curve: 0, hill: -15 }
      ]
    },
    {
      id: 3,
      cup: 0,
      name: "碧姬海灘",
      enName: "PEACH BEACH",
      difficulty: "★★☆☆ 普通",
      desc: "椰子樹與陽光海岸，高速大彎配上密集加速板，暢快狂飆！",
      previewGradient: "linear-gradient(180deg, #0ea5e9 0%, #67e8f9 48%, #38bdf8 49%, #fde047 100%)",
      skyTop: "#0284c7",
      skyBottom: "#a5f3fc",
      horizonColor: "#0ea5e9",
      hillColor: "#0284c7",
      roadLight: "#cbd5e1",
      roadDark: "#94a3b8",
      grassLight: "#fef08a",
      grassDark: "#fde047",
      rumbleLight: "#f43f5e",
      rumbleDark: "#ffffff",
      laneColor: "#0284c7",
      grip: 0.97,
      offroadDrag: 0.42,
      weather: "none",
      propTypes: ["palm", "pipe", "sign"],
      sections: [
        { len: 50, curve: 0, hill: 0 },
        { len: 85, curve: 2.5, hill: 12 },
        { len: 55, curve: -2.0, hill: -12 },
        { len: 80, curve: -3.8, hill: 22 },
        { len: 50, curve: 0, hill: -22 },
        { len: 85, curve: 3.6, hill: 18 },
        { len: 65, curve: -2.8, hill: -18 },
        { len: 65, curve: 2.2, hill: 0 },
        { len: 50, curve: 0, hill: 0 }
      ]
    },
    {
      id: 4,
      cup: 1,
      name: "香草雪山",
      enName: "VANILLA SNOW",
      difficulty: "★★★☆ 進階",
      desc: "飄雪的冰封賽道！抓地力較低更容易側滑，提早進彎甩尾是關鍵。",
      previewGradient: "linear-gradient(180deg, #1e3a8a 0%, #93c5fd 48%, #e0f2fe 49%, #bae6fd 100%)",
      skyTop: "#1e3a8a",
      skyBottom: "#bfdbfe",
      horizonColor: "#93c5fd",
      hillColor: "#60a5fa",
      roadLight: "#93c5fd",
      roadDark: "#60a5fa",
      grassLight: "#f8fafc",
      grassDark: "#e2e8f0",
      rumbleLight: "#0284c7",
      rumbleDark: "#ffffff",
      laneColor: "#ffffff",
      grip: 0.78,
      offroadDrag: 0.42,
      weather: "snow",
      propTypes: ["snowman", "pine", "sign"],
      sections: [
        { len: 50, curve: 0, hill: 0 },
        { len: 70, curve: -3.4, hill: 26 },
        { len: 60, curve: 3.6, hill: -20 },
        { len: 65, curve: -4.0, hill: 24 },
        { len: 45, curve: 0, hill: -30 },
        { len: 80, curve: 4.2, hill: 16 },
        { len: 65, curve: -3.2, hill: -16 },
        { len: 70, curve: 2.8, hill: 0 },
        { len: 50, curve: 0, hill: 0 }
      ]
    },
    {
      id: 5,
      cup: 1,
      name: "幽靈鬼屋",
      enName: "GHOST MANOR",
      difficulty: "★★★☆ 困難",
      desc: "滿月下的木板鬼屋賽道，連續急彎考驗你的控車與反應！",
      previewGradient: "linear-gradient(180deg, #0f172a 0%, #312e81 48%, #4c1d95 49%, #1e1b4b 100%)",
      skyTop: "#090d1f",
      skyBottom: "#312e81",
      horizonColor: "#1e1b4b",
      hillColor: "#312e81",
      roadLight: "#6d4c3d",
      roadDark: "#593b2e",
      grassLight: "#1e1b4b",
      grassDark: "#151238",
      rumbleLight: "#a855f7",
      rumbleDark: "#fde047",
      laneColor: "#c084fc",
      grip: 0.94,
      offroadDrag: 0.36,
      weather: "stars",
      propTypes: ["lantern", "pine", "sign"],
      sections: [
        { len: 45, curve: 0, hill: 0 },
        { len: 60, curve: 4.4, hill: 14 },
        { len: 55, curve: -4.6, hill: -14 },
        { len: 45, curve: 3.8, hill: 20 },
        { len: 60, curve: -4.5, hill: -20 },
        { len: 70, curve: 4.2, hill: 18 },
        { len: 55, curve: -3.8, hill: -18 },
        { len: 65, curve: 3.6, hill: 0 },
        { len: 45, curve: 0, hill: 0 }
      ]
    },
    {
      id: 6,
      cup: 1,
      name: "庫巴熔岩城",
      enName: "BOWSER LAVA CASTLE",
      difficulty: "★★★★ 極難",
      desc: "滾燙岩漿與黑曜石城堡，劇烈起伏加上魔鬼髮夾彎！",
      previewGradient: "linear-gradient(180deg, #18181b 0%, #7f1d1d 48%, #dc2626 49%, #f97316 100%)",
      skyTop: "#111827",
      skyBottom: "#7f1d1d",
      horizonColor: "#991b1b",
      hillColor: "#450a0a",
      roadLight: "#44403c",
      roadDark: "#292524",
      grassLight: "#ea580c",
      grassDark: "#dc2626",
      rumbleLight: "#facc15",
      rumbleDark: "#18181b",
      laneColor: "#fb923c",
      grip: 0.92,
      offroadDrag: 0.32,
      weather: "embers",
      propTypes: ["pillar", "lantern", "sign"],
      sections: [
        { len: 45, curve: 0, hill: 0 },
        { len: 65, curve: -4.5, hill: 34 },
        { len: 60, curve: 4.8, hill: -34 },
        { len: 55, curve: -4.6, hill: 38 },
        { len: 65, curve: 4.9, hill: -38 },
        { len: 50, curve: -3.5, hill: 26 },
        { len: 70, curve: 4.4, hill: -26 },
        { len: 65, curve: -4.0, hill: 0 },
        { len: 50, curve: 0, hill: 0 }
      ]
    },
    {
      id: 7,
      cup: 1,
      name: "彩虹之路",
      enName: "RAINBOW ROAD",
      difficulty: "★★★★ 傳說",
      desc: "星海之上的七彩賽道！沒有護欄，偏離賽道會掉進宇宙，全速衝刺吧！",
      previewGradient: "linear-gradient(135deg, #ef4444 0%, #facc15 25%, #22c55e 50%, #3b82f6 75%, #a855f7 100%)",
      skyTop: "#020617",
      skyBottom: "#1e1b4b",
      horizonColor: "#312e81",
      hillColor: "#1e1b4b",
      roadLight: "#38bdf8",
      roadDark: "#a855f7",
      grassLight: "#020617",
      grassDark: "#090d24",
      rumbleLight: "#fde047",
      rumbleDark: "#f472b6",
      laneColor: "#ffffff",
      rainbowRoad: true,
      grip: 0.96,
      offroadDrag: 0.5,
      weather: "stars",
      propTypes: ["stargates"],
      sections: [
        { len: 50, curve: 0, hill: 0 },
        { len: 75, curve: 4.6, hill: 42 },
        { len: 65, curve: -4.8, hill: -42 },
        { len: 70, curve: 5.0, hill: 36 },
        { len: 60, curve: -4.5, hill: -36 },
        { len: 75, curve: 4.8, hill: 44 },
        { len: 70, curve: -4.9, hill: -44 },
        { len: 65, curve: 3.6, hill: 18 },
        { len: 55, curve: 0, hill: -18 }
      ]
    }
  ];

  function easeIn(a, b, pct) {
    return a + (b - a) * pct * pct;
  }
  function easeInOut(a, b, pct) {
    return a + (b - a) * (-Math.cos(pct * Math.PI) / 2 + 0.5);
  }

  function buildTrack(trackId) {
    const def = TRACKS[trackId] || TRACKS[0];
    const segments = [];
    let currentY = 0;

    function addSegment(curve, y) {
      const n = segments.length;
      const rumbleBand = Math.floor(n / 3) % 2;
      let roadColor = rumbleBand ? def.roadLight : def.roadDark;
      if (def.rainbowRoad) {
        const rainbow = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#38bdf8", "#818cf8", "#c084fc"];
        roadColor = rainbow[Math.floor(n / 2) % rainbow.length];
      }
      segments.push({
        index: n,
        p1: { world: { y: currentY, z: n * SEGMENT_LENGTH }, camera: {}, screen: {} },
        p2: { world: { y: y, z: (n + 1) * SEGMENT_LENGTH }, camera: {}, screen: {} },
        curve,
        color: {
          road: roadColor,
          grass: rumbleBand ? def.grassLight : def.grassDark,
          rumble: rumbleBand ? def.rumbleLight : def.rumbleDark,
          lane: rumbleBand ? def.laneColor : null
        },
        props: [],
        boostPad: null
      });
      currentY = y;
    }

    for (const sec of def.sections) {
      const enter = Math.max(8, Math.floor(sec.len * 0.2));
      const hold = Math.max(8, Math.floor(sec.len * 0.6));
      const leave = Math.max(8, sec.len - enter - hold);
      const startY = currentY;
      const endY = startY + sec.hill * SEGMENT_LENGTH * 0.38;
      const total = enter + hold + leave;
      let step = 0;

      for (let i = 0; i < enter; i++, step++) {
        addSegment(easeIn(0, sec.curve, i / enter), easeInOut(startY, endY, step / total));
      }
      for (let i = 0; i < hold; i++, step++) {
        addSegment(sec.curve, easeInOut(startY, endY, step / total));
      }
      for (let i = 0; i < leave; i++, step++) {
        addSegment(easeInOut(sec.curve, 0, i / leave), easeInOut(startY, endY, step / total));
      }
    }

    // Smoothly return elevation to 0 at end of lap so loop is seamless
    const tailLen = 28;
    const startTailY = currentY;
    for (let i = 0; i < tailLen; i++) {
      addSegment(0, easeInOut(startTailY, 0, (i + 1) / tailLen));
    }

    const totalSegments = segments.length;

    // Start/finish checkered stripe
    for (let i = 0; i < 4; i++) {
      segments[i].isStartLine = true;
    }
    segments[2].props.push({ type: "start_arch", offset: 0, scale: 1.5 });

    // Place roadside props
    for (let i = 8; i < totalSegments - 6; i += 6) {
      const seg = segments[i];
      if (def.rainbowRoad) {
        if (i % 36 === 0) {
          seg.props.push({ type: "stargate", offset: 0, scale: 1.45 });
        }
        continue;
      }
      const typeL = def.propTypes[(i / 6) % def.propTypes.length | 0];
      const typeR = def.propTypes[((i / 6) + 1) % def.propTypes.length | 0];
      seg.props.push({ type: typeL, offset: -1.42 - ((i * 17) % 10) * 0.08, scale: 1.0 });
      seg.props.push({ type: typeR, offset: 1.42 + ((i * 23) % 10) * 0.08, scale: 1.0 });

      // Turn warning signs on sharp bends
      if (Math.abs(seg.curve) > 3.2 && i % 12 === 0) {
        seg.props.push({
          type: seg.curve > 0 ? "arrow_right" : "arrow_left",
          offset: seg.curve > 0 ? -1.18 : 1.18,
          scale: 0.85
        });
      }
    }

    // Place boost pads
    const boostCount = def.rainbowRoad ? 7 : 5;
    for (let b = 0; b < boostCount; b++) {
      const idx = Math.floor(((b + 0.65) / boostCount) * totalSegments);
      const lane = (b % 3 - 1) * 0.45;
      for (let k = 0; k < 4; k++) {
        segments[(idx + k) % totalSegments].boostPad = { x: lane, width: 0.34 };
      }
    }

    // Place Item Box rows (4 rows per lap)
    const itemBoxes = [];
    for (let r = 0; r < 4; r++) {
      const segIdx = Math.floor(((r + 0.45) / 4) * totalSegments);
      const z = segIdx * SEGMENT_LENGTH;
      [-0.56, 0, 0.56].forEach((laneX) => {
        itemBoxes.push({ z, x: laneX, respawnTimer: 0 });
      });
    }

    // Place Coins along curves
    const coins = [];
    for (let c = 0; c < 6; c++) {
      const baseSeg = Math.floor(((c + 0.25) / 6) * totalSegments);
      const lane = (c % 2 === 0 ? -0.38 : 0.38);
      for (let k = 0; k < 4; k++) {
        coins.push({
          z: ((baseSeg + k * 4) % totalSegments) * SEGMENT_LENGTH,
          x: lane,
          respawnTimer: 0
        });
      }
    }

    // Build normalized 2D minimap points
    const minimapPoints = buildMinimap(segments);

    return {
      def,
      segments,
      totalSegments,
      trackLength: totalSegments * SEGMENT_LENGTH,
      itemBoxes,
      coins,
      minimapPoints
    };
  }

  function buildMinimap(segments) {
    // Integrate curves into a closed 2D loop
    const raw = [];
    let x = 0, y = 0, heading = -Math.PI / 2;
    const step = 4;
    // Compute total curve to ensure clean closure
    let totalCurve = 0;
    for (let i = 0; i < segments.length; i += step) {
      totalCurve += segments[i].curve;
    }
    const targetTurns = totalCurve >= 0 ? Math.PI * 2 : -Math.PI * 2;
    const curveScale = Math.abs(totalCurve) > 1 ? targetTurns / totalCurve : 0.04;

    for (let i = 0; i < segments.length; i += step) {
      raw.push({ x, y, seg: i });
      heading += segments[i].curve * curveScale;
      x += Math.cos(heading) * 6;
      y += Math.sin(heading) * 6;
    }
    // Close residual gap smoothly
    const dx = x - raw[0].x;
    const dy = y - raw[0].y;
    for (let i = 0; i < raw.length; i++) {
      const t = i / raw.length;
      raw[i].x -= dx * t;
      raw[i].y -= dy * t;
    }
    // Normalize to 0..1
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const p of raw) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
    const span = Math.max(maxX - minX, maxY - minY, 1);
    const padX = (span - (maxX - minX)) / 2;
    const padY = (span - (maxY - minY)) / 2;
    return raw.map((p) => ({
      x: (p.x - minX + padX) / span,
      y: (p.y - minY + padY) / span,
      seg: p.seg
    }));
  }

  return {
    SEGMENT_LENGTH,
    RACERS,
    AI_ROSTER,
    ITEMS,
    CUPS,
    TRACKS,
    buildTrack
  };
})();
