// Super Retro Kart — Pseudo-3D Road Racing Engine
(() => {
  const { SEGMENT_LENGTH, RACERS, AI_ROSTER, ITEMS, CUPS, TRACKS, buildTrack } = window.RetroData;
  const Sprites = window.RetroSprites;
  const Audio = window.RetroAudio;

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;

  const minimapCanvas = document.getElementById("minimap-canvas");
  const mmCtx = minimapCanvas.getContext("2d");
  const itemIconCanvas = document.getElementById("item-icon-canvas");

  // UI references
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
  const btnMute = document.getElementById("btn-mute");

  const screens = {
    title: document.getElementById("screen-title"),
    racer: document.getElementById("screen-racer"),
    track: document.getElementById("screen-track"),
    pause: document.getElementById("screen-pause"),
    results: document.getElementById("screen-results")
  };

  // Projection constants
  const ROAD_WIDTH = 2200;
  const CAMERA_HEIGHT = 1040;
  const BASE_CAMERA_DEPTH = 0.84;
  const DRAW_DISTANCE = 150;
  const TOTAL_LAPS = 3;
  const GP_POINTS = [9, 6, 4, 3, 2, 1, 0, 0];

  // App state
  let mode = "gp"; // "gp" | "free"
  let selectedRacerIdx = 0;
  let selectedCupIdx = 0;
  let selectedTrackIdx = 0;
  let gpTrackStep = 0;
  let gpScores = {};

  let gameState = "menu"; // "menu" | "countdown" | "racing" | "paused" | "finished"
  let track = buildTrack(0);
  let elapsed = 0;
  let raceTime = 0;
  let countdownTimer = 0;
  let lastCountdownNum = -1;
  let skyOffset = 0;
  let hillOffset = 0;
  let flashAlpha = 0;
  let alertTimer = 0;
  let camShake = 0;

  // Input state
  const keys = {};
  let driftKeyPrev = false;

  // Entities
  let player = null;
  let rivals = [];
  let hazards = []; // bananas, green_shell, red_shell
  let particles = []; // snow, embers, stars
  let fxParticles = []; // screen-space drift sparks, tire smoke, dust
  let popups = []; // floating text popups

  function spawnFx(x, y, vx, vy, color, size, life) {
    if (fxParticles.length > 140) return;
    fxParticles.push({ x, y, vx, vy, color, size, life, maxLife: life });
  }

  function spawnPopup(text, color = "#fde047") {
    popups.push({ text, color, x: W / 2, y: H - 135, vy: -55, life: 0.95, maxLife: 0.95 });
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

  function initWeather(weather) {
    particles = [];
    const count = weather === "none" ? 0 : 75;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 1.5 + Math.random() * 2.5,
        vy: weather === "embers" ? -(40 + Math.random() * 60) : (weather === "snow" ? 60 + Math.random() * 70 : 0),
        vx: weather === "snow" ? -25 + Math.random() * 50 : 0,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function setupRace(trackId) {
    track = buildTrack(trackId);
    selectedTrackIdx = trackId;
    initWeather(track.def.weather);
    hazards = [];
    fxParticles = [];
    popups = [];
    raceTime = 0;
    skyOffset = 0;
    hillOffset = 0;
    flashAlpha = 0;
    camShake = 0;

    const racer = RACERS[selectedRacerIdx];
    player = {
      id: racer.id,
      name: racer.name,
      isPlayer: true,
      bodyColor: racer.bodyColor,
      accentColor: racer.accentColor,
      hatColor: racer.hatColor,
      baseMaxSpeed: racer.maxSpeed,
      accel: racer.accel,
      handling: racer.handling,
      weight: racer.weight,
      x: 0.35,
      z: track.trackLength - 9 * SEGMENT_LENGTH,
      prevZ: track.trackLength - 9 * SEGMENT_LENGTH,
      speed: 0,
      lap: 0,
      totalProgress: -9 * SEGMENT_LENGTH,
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
      finishTime: 0
    };

    rivals = AI_ROSTER.map((ai, i) => {
      const startRow = Math.floor(i / 2);
      const lane = i % 2 === 0 ? -0.45 : 0.45;
      const startZ = track.trackLength - (2 + startRow * 2.1) * SEGMENT_LENGTH;
      // Vary AI skill smoothly
      const skill = 0.87 + (i / AI_ROSTER.length) * 0.14;
      return {
        id: `ai_${i}`,
        name: ai.name,
        isPlayer: false,
        bodyColor: ai.bodyColor,
        accentColor: ai.accentColor,
        hatColor: ai.hatColor,
        x: lane,
        targetX: lane,
        z: startZ,
        prevZ: startZ,
        speed: 0,
        baseMaxSpeed: 11200 * skill + (trackId * 130),
        lap: 0,
        totalProgress: startZ - track.trackLength,
        spinTimer: 0,
        shrinkTimer: 0,
        laneTimer: 1 + Math.random() * 2,
        finished: false,
        finishTime: 0
      };
    });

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

  function findSegment(z) {
    const len = track.totalSegments;
    const idx = ((Math.floor(z / SEGMENT_LENGTH) % len) + len) % len;
    return track.segments[idx];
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
    // Weighted Mario Kart style item distribution
    let pool;
    if (rank === 1) {
      pool = ["banana", "banana", "green_shell", "green_shell", "mushroom"];
    } else if (rank <= 3) {
      pool = ["mushroom", "green_shell", "red_shell", "banana", "red_shell"];
    } else if (rank <= 6) {
      pool = ["mushroom", "red_shell", "red_shell", "star", "mushroom"];
    } else {
      pool = ["star", "star", "lightning", "mushroom", "red_shell"];
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function useItem() {
    if (!player || !player.item || player.rouletteTimer > 0 || gameState !== "racing") return;
    const itemId = player.item;
    player.item = null;
    itemNameTag.textContent = "";

    if (itemId === "mushroom") {
      player.boostTimer = Math.max(player.boostTimer, 1.45);
      camShake = Math.max(camShake, 0.25);
      Audio.sfxBoost();
      spawnPopup("🍄 BOOST!", "#fb923c");
      showAlert("🍄 蘑菇噴射加速！", 1.1);
    } else if (itemId === "banana") {
      hazards.push({
        type: "banana",
        x: player.x,
        z: (player.z - 220 + track.trackLength) % track.trackLength,
        speed: 0,
        owner: "player",
        life: 35
      });
      Audio.sfxHop();
    } else if (itemId === "green_shell") {
      hazards.push({
        type: "green_shell",
        x: player.x,
        z: (player.z + 240) % track.trackLength,
        speed: Math.max(player.speed + 6500, 17500),
        owner: "player",
        life: 6
      });
      Audio.sfxShell();
    } else if (itemId === "red_shell") {
      hazards.push({
        type: "red_shell",
        x: player.x,
        z: (player.z + 240) % track.trackLength,
        speed: Math.max(player.speed + 7200, 18500),
        owner: "player",
        homing: true,
        life: 6.5
      });
      Audio.sfxShell();
    } else if (itemId === "star") {
      player.starTimer = 6.2;
      player.boostTimer = Math.max(player.boostTimer, 1.2);
      Audio.sfxBoost();
      showAlert("⭐ 無敵星星發動！", 1.4);
    } else if (itemId === "lightning") {
      flashAlpha = 0.9;
      camShake = Math.max(camShake, 0.55);
      Audio.sfxLightning();
      showAlert("⚡ 閃電風暴！全體縮小！", 1.6);
      for (const ai of rivals) {
        if (!ai.finished && ai.totalProgress > player.totalProgress - 1500) {
          ai.spinTimer = 1.1;
          ai.shrinkTimer = 4.8;
          ai.speed *= 0.35;
        }
      }
    }
  }

  function updateCountdown(dt) {
    countdownTimer -= dt;
    const num = Math.ceil(countdownTimer);
    if (num !== lastCountdownNum && num >= 1 && num <= 3) {
      lastCountdownNum = num;
      countdownEl.textContent = String(num);
      countdownEl.classList.remove("hidden");
      Audio.sfxCountdown(false);
    }
    if (countdownTimer <= 0.2 && lastCountdownNum !== 0) {
      lastCountdownNum = 0;
      countdownEl.textContent = "GO!";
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
    const seg = findSegment(p.z);
    const isAccel = keys["ArrowUp"] || keys["KeyW"];
    const isBrake = keys["ArrowDown"] || keys["KeyS"];
    const steerLeft = keys["ArrowLeft"] || keys["KeyA"];
    const steerRight = keys["ArrowRight"] || keys["KeyD"];
    const driftHeld = keys["Space"] || keys["ShiftLeft"] || keys["ShiftRight"];

    // Rescue animation (Rainbow Road fall)
    if (p.rescueTimer > 0) {
      p.rescueTimer -= dt;
      p.speed *= 0.9;
      p.x += (0 - p.x) * Math.min(1, dt * 6);
      return;
    }

    // Timers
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

    // Steering input
    const rawSteer = (steerRight ? 1 : 0) - (steerLeft ? 1 : 0);
    p.steer += (rawSteer - p.steer) * Math.min(1, dt * 12);

    // Hop & Drift mechanic
    if (driftHeld && !driftKeyPrev && p.speed > 4500 && p.spinTimer <= 0) {
      p.hopTimer = 0.22;
      Audio.sfxHop();
      if (rawSteer !== 0) {
        p.driftDir = rawSteer;
        p.driftCharge = 0;
      }
    }
    if (driftHeld && p.driftDir !== 0 && p.speed > 4000 && p.spinTimer <= 0) {
      p.driftCharge = Math.min(1.25, p.driftCharge + dt * 0.85 * p.handling);
    } else if (p.driftDir !== 0) {
      // Release drift -> Mini-Turbo!
      if (p.driftCharge >= 1.0) {
        p.boostTimer = Math.max(p.boostTimer, 1.15);
        camShake = Math.max(camShake, 0.22);
        spawnPopup("🔥 SUPER TURBO!", "#f97316");
        Audio.sfxBoost();
      } else if (p.driftCharge >= 0.5) {
        p.boostTimer = Math.max(p.boostTimer, 0.6);
        camShake = Math.max(camShake, 0.14);
        spawnPopup("⚡ MINI-TURBO!", "#38bdf8");
        Audio.sfxBoost();
      }
      p.driftDir = 0;
      p.driftCharge = 0;
    }
    driftKeyPrev = driftHeld;

    // Emit drift sparks & tire smoke
    if (p.driftDir !== 0 && p.speed > 4000) {
      const sparkCol = p.driftCharge >= 1.0 ? "#f97316" : (p.driftCharge >= 0.5 ? "#38bdf8" : "#cbd5e1");
      for (let side of [-48, 48]) {
        if (Math.random() < 0.75) {
          spawnFx(
            W / 2 + side,
            H - 44,
            -p.driftDir * (90 + Math.random() * 140) + (Math.random() - 0.5) * 60,
            -(40 + Math.random() * 110),
            sparkCol,
            p.driftCharge >= 0.5 ? 5 : 4,
            0.32
          );
        }
      }
    }
    if (Math.abs(p.x) > 1.02 && p.speed > 2500 && !track.def.rainbowRoad) {
      camShake = Math.max(camShake, 0.08);
      if (Math.random() < 0.65) {
        const dustCol = track.def.weather === "snow" ? "#e2e8f0" : (track.def.id === 2 ? "#fcd34d" : "#86efac");
        spawnFx(W / 2 + (Math.random() - 0.5) * 85, H - 36, (Math.random() - 0.5) * 90, -(30 + Math.random() * 60), dustCol, 7, 0.38);
      }
    }

    // Max speed calculation (coins + star + boost)
    const coinBonus = 1 + Math.min(10, p.coins) * 0.015;
    let targetMax = p.baseMaxSpeed * coinBonus;
    if (p.starTimer > 0) targetMax *= 1.24;
    if (p.boostTimer > 0) targetMax *= 1.35;

    // Acceleration / Braking
    if (p.spinTimer > 0) {
      p.speed = Math.max(1200, p.speed - 9000 * dt);
    } else if (p.boostTimer > 0) {
      p.speed = Math.min(targetMax, p.speed + p.accel * 2.5 * dt);
    } else if (isAccel) {
      p.speed = Math.min(targetMax, p.speed + p.accel * dt);
    } else if (isBrake) {
      p.speed = Math.max(0, p.speed - p.accel * 1.9 * dt);
    } else {
      p.speed = Math.max(0, p.speed - 2800 * dt);
    }

    // Off-road drag or Rainbow Road fall
    const offRoad = Math.abs(p.x) > 1.02;
    if (offRoad) {
      if (track.def.rainbowRoad && Math.abs(p.x) > 1.36) {
        p.rescueTimer = 0.9;
        p.speed = 0;
        p.driftDir = 0;
        p.driftCharge = 0;
        Audio.sfxSpinout();
        showAlert("☁️ 掉出彩虹賽道！緊急救援中...", 1.1);
        return;
      }
      if (p.starTimer <= 0 && p.boostTimer <= 0) {
        const offCap = p.baseMaxSpeed * track.def.offroadDrag;
        if (p.speed > offCap) {
          p.speed -= 9500 * dt;
        }
      }
    }

    // Boost pad check
    if (seg.boostPad && Math.abs(p.x - seg.boostPad.x) < seg.boostPad.width) {
      if (p.boostTimer < 0.7) {
        Audio.sfxBoost();
        camShake = Math.max(camShake, 0.18);
        spawnPopup("⚡ SPEED PAD!", "#fde047");
      }
      p.boostTimer = Math.max(p.boostTimer, 0.95);
    }

    // Lateral movement & centrifugal force
    const speedRatio = p.speed / p.baseMaxSpeed;
    const dx = dt * 2.15 * speedRatio * p.handling * (0.65 + 0.35 * track.def.grip);
    if (p.spinTimer <= 0) {
      if (p.driftDir !== 0) {
        // Drift steers strongly in driftDir while allowing fine adjustment
        p.x += (p.driftDir * 0.72 + p.steer * 0.52) * dx * 1.15;
      } else {
        p.x += p.steer * dx;
      }
    }
    // Curve centrifugal push
    const centrifugal = (0.34 / track.def.grip);
    p.x -= seg.curve * speedRatio * speedRatio * centrifugal * dt;

    // Clamp lateral bounds (except Rainbow Road which rescues at 1.36)
    const maxLat = track.def.rainbowRoad ? 1.45 : 1.78;
    p.x = Math.max(-maxLat, Math.min(maxLat, p.x));

    // Advance along Z & track laps
    p.prevZ = p.z;
    p.z += p.speed * dt;
    if (p.z >= track.trackLength) {
      p.z -= track.trackLength;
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
    p.totalProgress = (p.lap - 1) * track.trackLength + p.z;

    // Parallax sky & hills
    skyOffset += seg.curve * speedRatio * 18 * dt;
    hillOffset += seg.curve * speedRatio * 42 * dt;

    // Collect Item Boxes
    for (const box of track.itemBoxes) {
      if (box.respawnTimer > 0) continue;
      const dz = Math.abs(box.z - p.z);
      if (dz < 190 && Math.abs(box.x - p.x) < 0.28) {
        box.respawnTimer = 4.0;
        if (!p.item && p.rouletteTimer <= 0) {
          p.rouletteTimer = 1.15;
        }
      }
    }

    // Collect Coins
    for (const coin of track.coins) {
      if (coin.respawnTimer > 0) continue;
      const dz = Math.abs(coin.z - p.z);
      if (dz < 170 && Math.abs(coin.x - p.x) < 0.25) {
        coin.respawnTimer = 7.0;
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

      // Gentle rubber-banding relative to player
      const diff = player.totalProgress - ai.totalProgress;
      let rubber = 1.0;
      if (diff > 5000) rubber = 1.1;
      else if (diff < -6000) rubber = 0.91;

      const shrinkFactor = ai.shrinkTimer > 0 ? 0.65 : 1.0;
      const targetSpeed = ai.spinTimer > 0 ? 1500 : ai.baseMaxSpeed * rubber * shrinkFactor;

      if (ai.speed < targetSpeed) {
        ai.speed = Math.min(targetSpeed, ai.speed + 5200 * dt);
      } else {
        ai.speed = Math.max(targetSpeed, ai.speed - 6500 * dt);
      }

      // Smooth lane weaving
      ai.laneTimer -= dt;
      if (ai.laneTimer <= 0) {
        ai.laneTimer = 1.6 + Math.random() * 2.5;
        ai.targetX = -0.68 + Math.random() * 1.36;
      }
      ai.x += (ai.targetX - ai.x) * Math.min(1, dt * 1.6);

      ai.prevZ = ai.z;
      ai.z += ai.speed * dt;
      if (ai.z >= track.trackLength) {
        ai.z -= track.trackLength;
        ai.lap++;
        if (ai.lap > TOTAL_LAPS && !ai.finished) {
          ai.finished = true;
          ai.finishTime = raceTime;
        }
      }
      ai.totalProgress = (ai.lap - 1) * track.trackLength + ai.z;

      // Player <-> AI bump collision
      const dz = Math.abs(ai.z - player.z);
      if (dz < 165 && Math.abs(ai.x - player.x) < 0.28) {
        if (player.starTimer > 0) {
          if (ai.spinTimer <= 0) {
            ai.spinTimer = 1.2;
            ai.speed *= 0.35;
            Audio.sfxSpinout();
          }
        } else {
          const pushDir = player.x < ai.x ? -1 : 1;
          player.x += pushDir * 0.08;
          ai.x -= pushDir * 0.08;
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
        hazards.splice(i, 1);
        continue;
      }

      if (h.speed > 0) {
        h.z = (h.z + h.speed * dt) % track.trackLength;
        // Homing red shell tracks closest rival ahead
        if (h.homing) {
          let best = null;
          let bestDist = Infinity;
          for (const ai of rivals) {
            const dist = (ai.z - h.z + track.trackLength) % track.trackLength;
            if (dist > 0 && dist < 8000 && dist < bestDist) {
              bestDist = dist;
              best = ai;
            }
          }
          if (best) {
            h.x += (best.x - h.x) * Math.min(1, dt * 7);
          }
        }
      }

      // Check collision with AI
      let hit = false;
      for (const ai of rivals) {
        const dz = Math.abs(ai.z - h.z);
        if (dz < 170 && Math.abs(ai.x - h.x) < 0.3) {
          ai.spinTimer = 1.3;
          ai.speed *= 0.3;
          Audio.sfxSpinout();
          hit = true;
          break;
        }
      }
      if (hit) {
        hazards.splice(i, 1);
        continue;
      }

      // Check collision with player (if banana is older than 0.6s)
      if (h.type === "banana" && h.life < 34.4) {
        const dz = Math.abs(player.z - h.z);
        if (dz < 150 && Math.abs(player.x - h.x) < 0.25) {
          if (player.starTimer <= 0) {
            player.spinTimer = 1.1;
            player.speed *= 0.45;
            Audio.sfxSpinout();
          }
          hazards.splice(i, 1);
        }
      }
    }
  }

  function updateWorldTimers(dt) {
    for (const b of track.itemBoxes) {
      if (b.respawnTimer > 0) b.respawnTimer = Math.max(0, b.respawnTimer - dt);
    }
    for (const c of track.coins) {
      if (c.respawnTimer > 0) c.respawnTimer = Math.max(0, c.respawnTimer - dt);
    }
    if (flashAlpha > 0) flashAlpha = Math.max(0, flashAlpha - dt * 1.8);
    if (camShake > 0) camShake = Math.max(0, camShake - dt * 1.6);
    if (alertTimer > 0) {
      alertTimer -= dt;
      if (alertTimer <= 0) alertBanner.classList.add("hidden");
    }
    for (const pt of particles) {
      pt.x = (pt.x + pt.vx * dt + W) % W;
      pt.y = (pt.y + pt.vy * dt + H) % H;
    }
    for (let i = fxParticles.length - 1; i >= 0; i--) {
      const f = fxParticles[i];
      f.life -= dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy += 260 * dt;
      if (f.life <= 0) fxParticles.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.life -= dt;
      pop.y += pop.vy * dt;
      if (pop.life <= 0) popups.splice(i, 1);
    }
  }

  function finishRace() {
    gameState = "finished";
    Audio.stopBgm();
    Audio.updateEngine(0, false, true);

    const standings = getStandings();
    const playerRank = standings.findIndex((r) => r.isPlayer) + 1;
    Audio.sfxFinish(playerRank <= 3);

    // Estimate finish times for AI still on track
    standings.forEach((r, idx) => {
      if (!r.finished) {
        const remaining = Math.max(200, TOTAL_LAPS * track.trackLength - r.totalProgress);
        r.finishTime = raceTime + remaining / Math.max(6000, r.baseMaxSpeed);
      }
      if (mode === "gp") {
        gpScores[r.id] = (gpScores[r.id] || 0) + (GP_POINTS[idx] || 0);
      }
    });

    const resultsTitle = document.getElementById("results-title");
    const resultsSubtitle = document.getElementById("results-subtitle");
    const resultsTable = document.getElementById("results-table");
    const btnNext = document.getElementById("btn-results-next");

    const cup = CUPS[selectedCupIdx];
    const isGpFinal = mode === "gp" && gpTrackStep >= cup.trackIds.length - 1;

    if (isGpFinal) {
      // Sort by GP total points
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
      if (mode === "gp") {
        btnNext.textContent = `下一關 (${gpTrackStep + 2}/4) →`;
      } else {
        const nextId = (selectedTrackIdx + 1) % TRACKS.length;
        btnNext.textContent = `下一關：${TRACKS[nextId].name} →`;
      }
    }

    showScreen("results");
  }

  // Projection helper
  function project(p, camX, camY, camZ, camDepth) {
    p.camera.x = (p.world.x || 0) - camX;
    p.camera.y = (p.world.y || 0) - camY;
    p.camera.z = (p.world.z || 0) - camZ;
    const z = Math.max(1, p.camera.z);
    p.screen.scale = camDepth / z;
    p.screen.x = Math.round(W / 2 + (p.screen.scale * p.camera.x * W) / 2);
    p.screen.y = Math.round(H / 2 - (p.screen.scale * p.camera.y * H) / 2);
    p.screen.w = Math.round((p.screen.scale * ROAD_WIDTH * W) / 2);
  }

  function drawPoly(x1, y1, x2, y2, x3, y3, x4, y4, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.lineTo(x4, y4);
    ctx.closePath();
    ctx.fill();
  }

  function renderBackground() {
    const def = track.def;
    const horizonY = Math.round(H * 0.5);

    // Rich 3-stop sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, def.skyTop);
    skyGrad.addColorStop(0.72, def.skyBottom);
    skyGrad.addColorStop(1, def.weather === "stars" ? def.skyBottom : "#fef9c3");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, horizonY + 4);

    // Celestial bodies (Sun / Moon / Ringed Planet)
    if (def.weather === "stars") {
      ctx.fillStyle = "#ffffff";
      for (let i = 0; i < 64; i++) {
        const sx = ((i * 197 - skyOffset * 1.4) % W + W) % W;
        const sy = (i * 53) % (horizonY - 18);
        const tw = 0.4 + 0.6 * Math.sin(elapsed * 4.5 + i);
        ctx.globalAlpha = 0.3 + tw * 0.7;
        ctx.fillRect(sx, sy, i % 4 === 0 ? 3 : 2, i % 4 === 0 ? 3 : 2);
      }
      ctx.globalAlpha = 1;
      const moonX = ((W * 0.75 - skyOffset * 0.45) % W + W) % W;
      const glow = ctx.createRadialGradient(moonX, 78, 12, moonX, 78, 76);
      glow.addColorStop(0, def.rainbowRoad ? "rgba(192,132,252,0.55)" : "rgba(254,240,138,0.45)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(moonX, 78, 76, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = def.rainbowRoad ? "#c084fc" : "#fef08a";
      ctx.beginPath();
      ctx.arc(moonX, 78, 28, 0, Math.PI * 2);
      ctx.fill();
      if (def.rainbowRoad) {
        ctx.strokeStyle = "rgba(56, 189, 248, 0.75)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(moonX, 78, 48, 12, -0.22, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (!def.rainbowRoad) {
      // Glowing Sun
      const sunX = ((W * 0.78 - skyOffset * 0.35) % W + W) % W;
      const sunGlow = ctx.createRadialGradient(sunX, 74, 14, sunX, 74, 88);
      sunGlow.addColorStop(0, "rgba(254, 249, 195, 0.95)");
      sunGlow.addColorStop(0.35, "rgba(253, 224, 71, 0.42)");
      sunGlow.addColorStop(1, "rgba(253, 224, 71, 0)");
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, 74, 88, 0, Math.PI * 2);
      ctx.fill();

      // Layered retro pixel clouds with shadow underside
      for (let i = 0; i < 7; i++) {
        const cx = ((i * 195 - skyOffset * 1.9) % (W + 200) + (W + 200)) % (W + 200) - 100;
        const cy = 42 + (i % 3) * 32;
        ctx.fillStyle = "rgba(148, 163, 184, 0.35)";
        ctx.fillRect(cx + 4, cy + 12, 82, 10);
        ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
        ctx.fillRect(cx, cy, 82, 16);
        ctx.fillRect(cx + 16, cy - 12, 48, 14);
        ctx.fillRect(cx + 28, cy - 20, 24, 10);
      }
    }

    // Far parallax mountain range
    if (!def.rainbowRoad) {
      ctx.fillStyle = def.horizonColor;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      const farStep = 56;
      for (let x = -farStep; x <= W + farStep; x += farStep) {
        const wx = x + hillOffset * 1.2;
        const peak = Math.abs(Math.sin(wx * 0.0055)) * 78 + Math.cos(wx * 0.014) * 22;
        ctx.lineTo(x, horizonY - 26 - peak);
      }
      ctx.lineTo(W, horizonY);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;

      // Closer rolling hills
      ctx.fillStyle = def.hillColor;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      const step = 48;
      for (let x = -step; x <= W + step; x += step) {
        const worldX = x + hillOffset * 2.6;
        const ridge = Math.sin(worldX * 0.0085) * 34 + Math.cos(worldX * 0.019) * 16;
        ctx.lineTo(x, horizonY - 24 - ridge);
      }
      ctx.lineTo(W, horizonY);
      ctx.closePath();
      ctx.fill();

      // Subtle atmospheric horizon glow
      const haze = ctx.createLinearGradient(0, horizonY - 28, 0, horizonY + 8);
      haze.addColorStop(0, "rgba(255,255,255,0)");
      haze.addColorStop(1, def.weather === "embers" ? "rgba(239,68,68,0.28)" : "rgba(255,255,255,0.22)");
      ctx.fillStyle = haze;
      ctx.fillRect(0, horizonY - 28, W, 36);
    }

    // Ground base fill below horizon
    ctx.fillStyle = def.grassDark;
    ctx.fillRect(0, horizonY, W, H - horizonY);
  }

  function renderWorld(camZ, camX, camDepth, showPlayer) {
    ctx.save();
    if (camShake > 0) {
      const mag = camShake * 10;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }
    renderBackground();

    const baseSeg = findSegment(camZ);
    const basePercent = (camZ % SEGMENT_LENGTH) / SEGMENT_LENGTH;
    const camY = CAMERA_HEIGHT + baseSeg.p1.world.y + (baseSeg.p2.world.y - baseSeg.p1.world.y) * basePercent;

    let x = 0;
    let dx = -(baseSeg.curve * basePercent);
    let maxy = H;

    // Group dynamic entities by segment index for clean depth sorting
    const segSprites = new Map();
    const addSegSprite = (segIdx, item) => {
      if (!segSprites.has(segIdx)) segSprites.set(segIdx, []);
      segSprites.get(segIdx).push(item);
    };

    const len = track.totalSegments;
    const toSegIdx = (z) => ((Math.floor(z / SEGMENT_LENGTH) % len) + len) % len;

    for (const box of track.itemBoxes) {
      if (box.respawnTimer <= 0) addSegSprite(toSegIdx(box.z), { kind: "itemBox", x: box.x });
    }
    for (const coin of track.coins) {
      if (coin.respawnTimer <= 0) addSegSprite(toSegIdx(coin.z), { kind: "coin", x: coin.x });
    }
    for (const h of hazards) {
      addSegSprite(toSegIdx(h.z), { kind: "hazard", type: h.type, x: h.x });
    }
    if (showPlayer) {
      for (const ai of rivals) {
        addSegSprite(toSegIdx(ai.z), { kind: "kart", kart: ai, x: ai.x });
      }
    }

    const drawnSegments = [];

    for (let n = 0; n < DRAW_DISTANCE; n++) {
      const seg = track.segments[(baseSeg.index + n) % len];
      const looped = seg.index < baseSeg.index;
      const loopZ = looped ? track.trackLength : 0;

      project(seg.p1, camX * ROAD_WIDTH - x, camY, camZ - loopZ, camDepth);
      project(seg.p2, camX * ROAD_WIDTH - x - dx, camY, camZ - loopZ, camDepth);

      x += dx;
      dx += seg.curve;

      seg.clip = maxy;
      if (seg.p1.camera.z <= camDepth || seg.p2.screen.y >= seg.p1.screen.y || seg.p2.screen.y >= maxy) {
        continue;
      }

      const x1 = seg.p1.screen.x, y1 = seg.p1.screen.y, w1 = seg.p1.screen.w;
      const x2 = seg.p2.screen.x, y2 = seg.p2.screen.y, w2 = seg.p2.screen.w;

      // Grass / Space floor (exact height so it never paints over the closer segment's road!)
      if (!track.def.rainbowRoad) {
        ctx.fillStyle = seg.color.grass;
        ctx.fillRect(0, y2, W, y1 - y2);
      }

      // Rumble strips
      const r1 = w1 * 0.14;
      const r2 = w2 * 0.14;
      drawPoly(x1 - w1 - r1, y1, x1 - w1, y1, x2 - w2, y2, x2 - w2 - r2, y2, seg.color.rumble);
      drawPoly(x1 + w1, y1, x1 + w1 + r1, y1, x2 + w2 + r2, y2, x2 + w2, y2, seg.color.rumble);

      // Road surface
      drawPoly(x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, seg.color.road);

      // Subtle tire-track racing grooves + crisp outer road edge lines
      if (!track.def.rainbowRoad) {
        drawPoly(x1 - w1 * 0.72, y1, x1 - w1 * 0.42, y1, x2 - w2 * 0.42, y2, x2 - w2 * 0.72, y2, "rgba(0,0,0,0.08)");
        drawPoly(x1 + w1 * 0.42, y1, x1 + w1 * 0.72, y1, x2 + w2 * 0.72, y2, x2 + w2 * 0.42, y2, "rgba(0,0,0,0.08)");
      }
      const ew1 = w1 * 0.022, ew2 = w2 * 0.022;
      drawPoly(x1 - w1, y1, x1 - w1 + ew1, y1, x2 - w2 + ew2, y2, x2 - w2, y2, "rgba(255,255,255,0.65)");
      drawPoly(x1 + w1 - ew1, y1, x1 + w1, y1, x2 + w2, y2, x2 + w2 - ew2, y2, "rgba(255,255,255,0.65)");

      // Start/finish checkered road line
      if (seg.isStartLine) {
        const squares = 10;
        for (let sq = 0; sq < squares; sq++) {
          const t0 = -1 + (2 * sq) / squares;
          const t1 = -1 + (2 * (sq + 1)) / squares;
          const isWhite = (sq + seg.index) % 2 === 0;
          drawPoly(
            x1 + w1 * t0, y1, x1 + w1 * t1, y1,
            x2 + w2 * t1, y2, x2 + w2 * t0, y2,
            isWhite ? "#ffffff" : "#111827"
          );
        }
      } else if (seg.color.lane) {
        // Dashed lane markings
        const lw1 = w1 * 0.025;
        const lw2 = w2 * 0.025;
        [-0.33, 0.33].forEach((laneOff) => {
          drawPoly(
            x1 + w1 * laneOff - lw1, y1, x1 + w1 * laneOff + lw1, y1,
            x2 + w2 * laneOff + lw2, y2, x2 + w2 * laneOff - lw2, y2,
            seg.color.lane
          );
        });
      }

      // Animated neon chevron boost pad
      if (seg.boostPad) {
        const bp = seg.boostPad;
        const pulse = Math.floor(elapsed * 16 + seg.index) % 3;
        const padCol = pulse === 0 ? "#fef08a" : (pulse === 1 ? "#f97316" : "#38bdf8");
        const l1 = x1 + w1 * (bp.x - bp.width * 0.5);
        const r1 = x1 + w1 * (bp.x + bp.width * 0.5);
        const m1 = x1 + w1 * bp.x;
        const l2 = x2 + w2 * (bp.x - bp.width * 0.5);
        const r2 = x2 + w2 * (bp.x + bp.width * 0.5);
        const m2 = x2 + w2 * bp.x;
        drawPoly(l1, y1, r1, y1, r2, y2, l2, y2, "#0f172a");
        // Forward-pointing chevron triangle
        ctx.fillStyle = padCol;
        ctx.beginPath();
        ctx.moveTo(l1 + (r1 - l1) * 0.12, y1);
        ctx.lineTo(m2, y2);
        ctx.lineTo(r1 - (r1 - l1) * 0.12, y1);
        ctx.lineTo(m1, (y1 + y2) * 0.55);
        ctx.closePath();
        ctx.fill();
      }

      maxy = y2;
      drawnSegments.push(seg);
    }

    // Render sprites back-to-front with hill clipping
    for (let i = drawnSegments.length - 1; i >= 0; i--) {
      const seg = drawnSegments[i];
      const scale = seg.p1.screen.scale * W * 0.85;
      const sx = seg.p1.screen.x;
      const sy = seg.p1.screen.y;
      const sw = seg.p1.screen.w;

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, seg.clip);
      ctx.clip();

      // Static roadside props
      const cdNum = gameState === "countdown" ? Math.max(1, Math.min(3, lastCountdownNum)) : 0;
      for (const prop of seg.props) {
        const px = sx + prop.offset * sw;
        Sprites.drawProp(ctx, prop.type, px, sy, scale * prop.scale, sw, elapsed, cdNum);
      }

      // Dynamic entities on this segment
      const list = segSprites.get(seg.index);
      if (list) {
        for (const item of list) {
          const px = sx + item.x * sw;
          if (item.kind === "itemBox") {
            Sprites.drawItemBox(ctx, px, sy, scale * 1.15, elapsed);
          } else if (item.kind === "coin") {
            Sprites.drawCoin(ctx, px, sy, scale * 1.15, elapsed);
          } else if (item.kind === "hazard") {
            Sprites.drawHazard(ctx, item.type, px, sy, scale * 1.1);
          } else if (item.kind === "kart") {
            const ai = item.kart;
            Sprites.drawKart(ctx, px, sy, scale * 1.28, {
              bodyColor: ai.bodyColor,
              accentColor: ai.accentColor,
              hatColor: ai.hatColor,
              steer: (ai.targetX - ai.x) * 1.4,
              spinAngle: ai.spinTimer > 0 ? ai.spinTimer * 18 : 0,
              shrunk: ai.shrinkTimer > 0,
              time: elapsed
            });
          }
        }
      }

      ctx.restore();
    }

    // Draw player kart
    if (showPlayer && player) {
      const p = player;
      const bounce = p.speed > 1000 ? Math.sin(elapsed * 28) * 1.8 : 0;
      const hopOffset = p.hopTimer > 0 ? Math.sin((p.hopTimer / 0.22) * Math.PI) * 28 : 0;
      const rescueDrop = p.rescueTimer > 0 ? (p.rescueTimer / 0.9) * 120 : 0;

      Sprites.drawKart(ctx, W / 2, H - 36 + bounce - rescueDrop, 1.38, {
        id: p.id,
        bodyColor: p.bodyColor,
        accentColor: p.accentColor,
        hatColor: p.hatColor,
        steer: p.steer,
        driftDir: p.driftDir,
        driftCharge: p.driftCharge,
        spinAngle: p.spinTimer > 0 ? p.spinTimer * 18 : 0,
        starTimer: p.starTimer,
        boostTimer: p.boostTimer,
        hopOffset,
        time: elapsed
      });

      // Screen-space drift sparks & dust particles
      for (const f of fxParticles) {
        ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Floating action popups
      ctx.textAlign = "center";
      ctx.font = "900 20px sans-serif";
      for (const pop of popups) {
        ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 4;
        ctx.strokeText(pop.text, pop.x, pop.y);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
      }
      ctx.globalAlpha = 1;

      // Speed lines during boost
      if (p.boostTimer > 0 || p.starTimer > 0) {
        ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
        ctx.lineWidth = 2;
        for (let k = 0; k < 10; k++) {
          const ang = (k / 10) * Math.PI * 2 + elapsed * 2;
          const r1 = 220 + ((elapsed * 600 + k * 50) % 160);
          const r2 = r1 + 65;
          ctx.beginPath();
          ctx.moveTo(W / 2 + Math.cos(ang) * r1, H / 2 + Math.sin(ang) * r1 * 0.6);
          ctx.lineTo(W / 2 + Math.cos(ang) * r2, H / 2 + Math.sin(ang) * r2 * 0.6);
          ctx.stroke();
        }
      }
    }

    // Weather overlay (snow / lava embers)
    if (track.def.weather === "snow" || track.def.weather === "embers") {
      ctx.fillStyle = track.def.weather === "snow" ? "rgba(255,255,255,0.85)" : "rgba(251,146,60,0.85)";
      for (const pt of particles) {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Lightning screen flash
    if (flashAlpha > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  function renderMinimap() {
    const mw = minimapCanvas.width;
    const mh = minimapCanvas.height;
    mmCtx.clearRect(0, 0, mw, mh);

    const pts = track.minimapPoints;
    if (!pts || pts.length < 2) return;

    const pad = 16;
    const span = mw - pad * 2;

    // Track loop outline
    mmCtx.strokeStyle = "rgba(255, 255, 255, 0.78)";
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

    // Start marker
    mmCtx.fillStyle = "#ef4444";
    mmCtx.fillRect(pad + pts[0].x * span - 4, pad + pts[0].y * span - 4, 8, 8);

    // Draw AI dots
    for (const ai of rivals) {
      const pct = ((ai.z % track.trackLength) + track.trackLength) % track.trackLength / track.trackLength;
      const pt = pts[Math.floor(pct * pts.length) % pts.length];
      mmCtx.fillStyle = ai.bodyColor;
      mmCtx.beginPath();
      mmCtx.arc(pad + pt.x * span, pad + pt.y * span, 3.8, 0, Math.PI * 2);
      mmCtx.fill();
    }

    // Draw player dot
    if (player) {
      const pct = ((player.z % track.trackLength) + track.trackLength) % track.trackLength / track.trackLength;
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
    hudSpeed.textContent = String(Math.round(player.speed / 60));
    driftFill.style.width = `${Math.min(100, Math.round((player.driftCharge / 1.0) * 100))}%`;

    const shownItem = player.rouletteTimer > 0 ? player.rouletteIcon : player.item;
    Sprites.drawHudItemIcon(itemIconCanvas, shownItem, elapsed);
    renderMinimap();
  }

  // Attract-mode cruise on title screen
  let attractZ = 0;

  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    elapsed += dt;

    if (gameState === "menu") {
      attractZ = (attractZ + 6200 * dt) % track.trackLength;
      const seg = findSegment(attractZ);
      skyOffset += seg.curve * 12 * dt;
      hillOffset += seg.curve * 28 * dt;
      renderWorld(attractZ, Math.sin(elapsed * 0.6) * 0.35, BASE_CAMERA_DEPTH, false);
    } else if (gameState === "countdown") {
      updateCountdown(dt);
      updateWorldTimers(dt);
      const camZ = (player.z - 650 + track.trackLength) % track.trackLength;
      renderWorld(camZ, player.x, BASE_CAMERA_DEPTH, true);
      updateHud();
    } else if (gameState === "racing") {
      raceTime += dt;
      updatePlayer(dt);
      updateRivals(dt);
      updateHazards(dt);
      updateWorldTimers(dt);
      const camZ = (player.z - 650 + track.trackLength) % track.trackLength;
      const depth = player.boostTimer > 0 ? BASE_CAMERA_DEPTH * 0.92 : BASE_CAMERA_DEPTH;
      renderWorld(camZ, player.x, depth, true);
      updateHud();
    } else if (gameState === "finished") {
      updateRivals(dt);
      updateWorldTimers(dt);
      player.z = (player.z + 5500 * dt) % track.trackLength;
      const camZ = (player.z - 650 + track.trackLength) % track.trackLength;
      renderWorld(camZ, player.x * 0.95, BASE_CAMERA_DEPTH, true);
    }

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
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }
    if ((e.code === "KeyZ" || e.code === "KeyE" || e.code === "Enter") && gameState === "racing") {
      useItem();
    }
    if ((e.code === "KeyP" || e.code === "Escape") && (gameState === "racing" || gameState === "paused")) {
      togglePause();
    }
    if (e.code === "KeyM") {
      const m = Audio.toggleMute();
      btnMute.textContent = m ? "🔇" : "🔊";
    }
  });

  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
  });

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
    showScreen("title");
  }

  // Buttons
  document.getElementById("btn-mode-gp").addEventListener("click", () => {
    mode = "gp";
    buildRacerGrid();
    showScreen("racer");
  });

  document.getElementById("btn-mode-free").addEventListener("click", () => {
    mode = "free";
    buildRacerGrid();
    showScreen("racer");
  });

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
      const nextId = (selectedTrackIdx + 1) % TRACKS.length;
      setupRace(nextId);
    }
  });

  // Boot
  buildRacerGrid();
  buildTrackGrid();
  requestAnimationFrame(loop);
})();
