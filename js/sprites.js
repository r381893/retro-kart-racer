// High-Detail 16-bit Arcade Sprites for Karts, Drivers, Items, and Scenery
window.RetroSprites = (() => {
  function drawKart(ctx, cx, bottomY, scale, opts) {
    const {
      id = "mario",
      bodyColor = "#e11d48",
      accentColor = "#2563eb",
      hatColor = "#ef4444",
      steer = 0,
      driftDir = 0,
      driftCharge = 0,
      spinAngle = 0,
      starTimer = 0,
      boostTimer = 0,
      shrunk = false,
      hopOffset = 0,
      time = 0
    } = opts;

    const s = scale * (shrunk ? 0.62 : 1.0);
    if (s < 0.08) return;

    ctx.save();
    ctx.translate(cx, bottomY - hopOffset * s);

    // Soft layered ground shadow
    const shadowScale = Math.max(0.65, 1 - hopOffset / 90);
    ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
    ctx.beginPath();
    ctx.ellipse(0, hopOffset * s - 2 * s, 48 * s * shadowScale, 12 * s * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Super Star golden aura
    if (starTimer > 0) {
      const hue = (time * 540) % 360;
      const auraGrad = ctx.createRadialGradient(0, -34 * s, 10 * s, 0, -34 * s, 68 * s);
      auraGrad.addColorStop(0, `hsla(${hue}, 100%, 70%, 0.55)`);
      auraGrad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(0, -34 * s, 68 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    // Spinout flip
    if (spinAngle !== 0) {
      const cosA = Math.cos(spinAngle);
      ctx.scale(Math.abs(cosA) < 0.22 ? 0.22 : cosA, 1);
    }

    let bColor = bodyColor;
    let hColor = hatColor;
    let aColor = accentColor;
    if (starTimer > 0) {
      const hue = (time * 540) % 360;
      bColor = `hsl(${hue}, 95%, 56%)`;
      hColor = `hsl(${(hue + 110) % 360}, 95%, 60%)`;
      aColor = `hsl(${(hue + 220) % 360}, 95%, 58%)`;
    }

    const tilt = steer * 6.5 + driftDir * 10;
    ctx.rotate((tilt * Math.PI) / 180);

    // Twin boost flames behind exhaust pipes
    if (boostTimer > 0 || starTimer > 0) {
      const flick = 0.78 + Math.sin(time * 52) * 0.28;
      const isSuper = boostTimer > 0.8 || starTimer > 0;
      const outerCol = isSuper ? "#38bdf8" : "#f97316";
      const midCol = isSuper ? "#a855f7" : "#facc15";
      [-17, 17].forEach((ex) => {
        ctx.fillStyle = outerCol;
        ctx.beginPath();
        ctx.moveTo((ex - 7) * s, -12 * s);
        ctx.lineTo((ex + 7) * s, -12 * s);
        ctx.lineTo(ex * s, (26 * flick) * s);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = midCol;
        ctx.beginPath();
        ctx.moveTo((ex - 4.5) * s, -12 * s);
        ctx.lineTo((ex + 4.5) * s, -12 * s);
        ctx.lineTo(ex * s, (16 * flick) * s);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo((ex - 2.2) * s, -12 * s);
        ctx.lineTo((ex + 2.2) * s, -12 * s);
        ctx.lineTo(ex * s, (7 * flick) * s);
        ctx.closePath();
        ctx.fill();
      });
    }

    // Rear axle
    ctx.fillStyle = "#475569";
    ctx.fillRect(-36 * s, -18 * s, 72 * s, 6 * s);

    // Rear wide racing tires with 3D shading & treads
    const treadShift = Math.floor(time * 28) % 2 === 0 ? 0 : 4;
    [-44, 26].forEach((tx) => {
      // Tire body
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.roundRect(tx * s, -31 * s, 18 * s, 28 * s, 4 * s);
      ctx.fill();
      // Rubber highlight
      ctx.fillStyle = "#334155";
      ctx.fillRect((tx + 3) * s, -29 * s, 5 * s, 24 * s);
      // Animated treads
      ctx.fillStyle = "#1e293b";
      for (let ty = -26; ty <= -10; ty += 8) {
        ctx.fillRect((tx + 1) * s, (ty + treadShift) * s, 16 * s, 3 * s);
      }
      // Subtle rim edge
      ctx.strokeStyle = "#020617";
      ctx.lineWidth = Math.max(1, 1.5 * s);
      ctx.strokeRect(tx * s, -31 * s, 18 * s, 28 * s);
    });

    // Metallic engine block & twin chrome exhausts
    ctx.fillStyle = "#64748b";
    ctx.beginPath();
    ctx.roundRect(-22 * s, -28 * s, 44 * s, 16 * s, 3 * s);
    ctx.fill();
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(-19 * s, -26 * s, 38 * s, 4 * s);

    [-21, 11].forEach((px) => {
      const pipeGrad = ctx.createLinearGradient(px * s, 0, (px + 10) * s, 0);
      pipeGrad.addColorStop(0, "#64748b");
      pipeGrad.addColorStop(0.45, "#f1f5f9");
      pipeGrad.addColorStop(1, "#334155");
      ctx.fillStyle = pipeGrad;
      ctx.beginPath();
      ctx.roundRect(px * s, -26 * s, 10 * s, 18 * s, 3 * s);
      ctx.fill();
      // Exhaust bore
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.ellipse((px + 5) * s, -10 * s, 3.8 * s, 2.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Lower diffuser & rear bumper
    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.roundRect(-31 * s, -21 * s, 62 * s, 9 * s, 3 * s);
    ctx.fill();
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(-30 * s, -15 * s, 60 * s, 3 * s);

    // Main sculpted kart chassis with glossy gradient
    const bodyGrad = ctx.createLinearGradient(0, -42 * s, 0, -16 * s);
    bodyGrad.addColorStop(0, "#ffffff");
    bodyGrad.addColorStop(0.18, bColor);
    bodyGrad.addColorStop(0.85, bColor);
    bodyGrad.addColorStop(1, "#0f172a");
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-31 * s, -20 * s);
    ctx.lineTo(-27 * s, -39 * s);
    ctx.lineTo(27 * s, -39 * s);
    ctx.lineTo(31 * s, -20 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = Math.max(1, 2 * s);
    ctx.stroke();

    // Racing center stripe & rear number plate
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-10 * s, -38 * s, 20 * s, 17 * s);
    ctx.fillStyle = aColor;
    ctx.fillRect(-7 * s, -37 * s, 14 * s, 15 * s);
    // Tail lights
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(-26 * s, -27 * s, 7 * s, 4 * s);
    ctx.fillRect(19 * s, -27 * s, 7 * s, 4 * s);

    // Seat backrest
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.roundRect(-17 * s, -45 * s, 34 * s, 14 * s, 5 * s);
    ctx.fill();

    // Driver body (leans into turns!)
    const leanX = (steer * 4.5 + driftDir * 3.5) * s;
    const isHeavy = id === "dk";
    const torsoW = isHeavy ? 38 : 32;

    // Shoulders & jersey
    ctx.fillStyle = bColor;
    ctx.beginPath();
    ctx.roundRect(leanX - (torsoW / 2) * s, -59 * s, torsoW * s, 23 * s, 9 * s);
    ctx.fill();
    // Overalls / racing vest
    ctx.fillStyle = aColor;
    ctx.beginPath();
    ctx.roundRect(leanX - (torsoW * 0.34) * s, -56 * s, torsoW * 0.68 * s, 20 * s, 6 * s);
    ctx.fill();
    // Gloved hands on sides
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(leanX - (torsoW * 0.52) * s, -47 * s, 5.5 * s, 0, Math.PI * 2);
    ctx.arc(leanX + (torsoW * 0.52) * s, -47 * s, 5.5 * s, 0, Math.PI * 2);
    ctx.fill();

    // Driver head / hair / crown / cap
    const headX = leanX * 1.18;
    const headY = -66 * s;

    // Hair / fur base
    ctx.fillStyle = id === "peach" ? "#facc15" : (id === "dk" ? "#78350f" : "#451a03");
    ctx.beginPath();
    ctx.arc(headX, headY + 2 * s, 14.5 * s, 0, Math.PI * 2);
    ctx.fill();

    // Peach flowing hair tail
    if (id === "peach") {
      const hairWave = Math.sin(time * 16) * 3 * s;
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.moveTo(headX - 12 * s, headY + 3 * s);
      ctx.lineTo(headX + 12 * s, headY + 3 * s);
      ctx.lineTo(headX + 15 * s + hairWave, headY + 19 * s);
      ctx.lineTo(headX - 15 * s + hairWave, headY + 19 * s);
      ctx.closePath();
      ctx.fill();
    }

    // Ears
    ctx.fillStyle = id === "dk" ? "#d97706" : "#fed7aa";
    ctx.beginPath();
    ctx.arc(headX - 13.5 * s, headY + 2 * s, 4 * s, 0, Math.PI * 2);
    ctx.arc(headX + 13.5 * s, headY + 2 * s, 4 * s, 0, Math.PI * 2);
    ctx.fill();

    // Headgear (Crown for Peach, Bandana/Tuft for DK, Racing Cap for others)
    if (id === "peach") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(headX - 10 * s, headY - 9 * s);
      ctx.lineTo(headX - 12 * s, headY - 20 * s);
      ctx.lineTo(headX - 4 * s, headY - 14 * s);
      ctx.lineTo(headX, headY - 22 * s);
      ctx.lineTo(headX + 4 * s, headY - 14 * s);
      ctx.lineTo(headX + 12 * s, headY - 20 * s);
      ctx.lineTo(headX + 10 * s, headY - 9 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = Math.max(1, 1.5 * s);
      ctx.stroke();
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(headX, headY - 13 * s, 2.6 * s, 0, Math.PI * 2);
      ctx.fill();
    } else if (id === "dk") {
      ctx.fillStyle = "#78350f";
      ctx.beginPath();
      ctx.arc(headX, headY - 2 * s, 16 * s, Math.PI, Math.PI * 2);
      ctx.fill();
      // Iconic hair swirl
      ctx.beginPath();
      ctx.moveTo(headX - 5 * s, headY - 16 * s);
      ctx.lineTo(headX + 2 * s, headY - 24 * s);
      ctx.lineTo(headX + 7 * s, headY - 14 * s);
      ctx.closePath();
      ctx.fill();
      // Red tie collar
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(headX - 12 * s, headY + 12 * s, 24 * s, 5 * s);
    } else {
      // Glossy racing cap
      const capGrad = ctx.createRadialGradient(headX - 4 * s, headY - 10 * s, 2 * s, headX, headY - 4 * s, 18 * s);
      capGrad.addColorStop(0, "#ffffff");
      capGrad.addColorStop(0.28, hColor);
      capGrad.addColorStop(1, hColor);
      ctx.fillStyle = capGrad;
      ctx.beginPath();
      ctx.arc(headX, headY - 2 * s, 15.5 * s, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(headX - 16 * s, headY - 4 * s, 32 * s, 5.5 * s);
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = Math.max(1, 1.5 * s);
      ctx.stroke();
      // White emblem circle
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(headX, headY - 9 * s, 5 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = hColor;
      ctx.beginPath();
      ctx.arc(headX, headY - 9 * s, 2.2 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    // Drift sparks on rear wheels!
    if (driftDir !== 0 && driftCharge > 0.2) {
      const isOrange = driftCharge >= 1.0;
      const sparkOuter = isOrange ? "#f97316" : "#38bdf8";
      const sparkInner = isOrange ? "#fef08a" : "#e0f2fe";
      [-37, 37].forEach((wx) => {
        for (let k = 0; k < 5; k++) {
          const ang = (time * 22 + k * 1.25) % (Math.PI * 2);
          const dist = (8 + (k % 3) * 5) * s;
          const rx = wx * s + Math.cos(ang) * dist;
          const ry = -6 * s - Math.abs(Math.sin(ang)) * dist * 1.2;
          ctx.fillStyle = k % 2 === 0 ? sparkInner : sparkOuter;
          ctx.beginPath();
          ctx.arc(rx, ry, (isOrange ? 4.2 : 3.2) * s, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    ctx.restore();
  }

  function drawProp(ctx, type, cx, bottomY, scale, roadW, time = 0, countdownNum = 0) {
    if (scale < 0.04) return;
    ctx.save();
    ctx.translate(cx, bottomY);

    switch (type) {
      case "start_arch": {
        const halfW = roadW * 1.1;
        const h = Math.max(22, roadW * 0.56);
        const pillarW = Math.max(5, roadW * 0.095);

        // Pillars with metallic shading
        [-halfW, halfW - pillarW].forEach((px) => {
          const g = ctx.createLinearGradient(px, 0, px + pillarW, 0);
          g.addColorStop(0, "#cbd5e1");
          g.addColorStop(0.5, "#ffffff");
          g.addColorStop(1, "#64748b");
          ctx.fillStyle = g;
          ctx.fillRect(px, -h, pillarW, h);
          ctx.fillStyle = "#ef4444";
          ctx.fillRect(px, -h * 0.68, pillarW, h * 0.14);
          ctx.fillRect(px, -h * 0.32, pillarW, h * 0.14);
        });

        // Overhead gantry beam
        const bannerH = h * 0.28;
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(-halfW - 4, -h - 4, halfW * 2 + 8, bannerH + 8);
        ctx.fillStyle = "#ffd43b";
        ctx.fillRect(-halfW, -h - 4, halfW * 2, 4);
        ctx.fillRect(-halfW, -h + bannerH, halfW * 2, 4);

        // Checkered flag strip
        const cols = 16;
        const cw = (halfW * 2) / cols;
        for (let i = 0; i < cols; i++) {
          ctx.fillStyle = i % 2 === 0 ? "#ffffff" : "#111827";
          ctx.fillRect(-halfW + i * cw, -h, cw + 0.5, bannerH * 0.5);
          ctx.fillStyle = i % 2 === 1 ? "#ffffff" : "#111827";
          ctx.fillRect(-halfW + i * cw, -h + bannerH * 0.5, cw + 0.5, bannerH * 0.5);
        }

        // Hanging racing traffic lights (3-2-1-GO!)
        const lightBoxW = halfW * 0.42;
        const lightBoxH = bannerH * 0.65;
        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.roundRect(-lightBoxW / 2, -h + bannerH + 4, lightBoxW, lightBoxH, 6);
        ctx.fill();
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = Math.max(1, roadW * 0.008);
        ctx.stroke();

        const r = Math.max(2.5, lightBoxH * 0.28);
        [-0.28, 0, 0.28].forEach((off, idx) => {
          let col = "#334155";
          if (countdownNum === 0) col = "#22c55e";
          else if (countdownNum > 0 && idx < 4 - countdownNum) col = "#ef4444";
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(off * lightBoxW, -h + bannerH + 4 + lightBoxH / 2, r, 0, Math.PI * 2);
          ctx.fill();
        });
        break;
      }
      case "stargate": {
        const halfW = roadW * 1.08;
        const h = Math.max(20, roadW * 0.56);
        const hue = (time * 90) % 360;
        ctx.strokeStyle = `hsl(${hue}, 95%, 65%)`;
        ctx.lineWidth = Math.max(2.5, roadW * 0.042);
        ctx.beginPath();
        ctx.arc(0, -h * 0.12, halfW, Math.PI, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = Math.max(1, roadW * 0.014);
        ctx.beginPath();
        ctx.arc(0, -h * 0.12, halfW * 0.92, Math.PI, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case "tree": {
        const s = scale;
        ctx.fillStyle = "rgba(0,0,0,0.28)";
        ctx.beginPath();
        ctx.ellipse(0, 0, 32 * s, 8 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#78350f";
        ctx.fillRect(-11 * s, -48 * s, 22 * s, 48 * s);
        ctx.fillStyle = "#92400e";
        ctx.fillRect(-6 * s, -48 * s, 7 * s, 48 * s);
        ctx.fillStyle = "#14532d";
        ctx.beginPath();
        ctx.arc(0, -70 * s, 42 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#16a34a";
        ctx.beginPath();
        ctx.arc(-4 * s, -78 * s, 35 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#4ade80";
        ctx.beginPath();
        ctx.arc(-13 * s, -90 * s, 20 * s, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "pine": {
        const s = scale;
        ctx.fillStyle = "rgba(0,0,0,0.28)";
        ctx.beginPath();
        ctx.ellipse(0, 0, 34 * s, 8 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#713f12";
        ctx.fillRect(-9 * s, -28 * s, 18 * s, 28 * s);
        for (let i = 0; i < 3; i++) {
          const y0 = -24 * s - i * 28 * s;
          const w = (44 - i * 9) * s;
          ctx.fillStyle = "#14532d";
          ctx.beginPath();
          ctx.moveTo(-w, y0);
          ctx.lineTo(w, y0);
          ctx.lineTo(0, y0 - 42 * s);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#22c55e";
          ctx.beginPath();
          ctx.moveTo(-w * 0.85, y0 - 3 * s);
          ctx.lineTo(0, y0 - 3 * s);
          ctx.lineTo(0, y0 - 42 * s);
          ctx.closePath();
          ctx.fill();
        }
        break;
      }
      case "pipe": {
        const s = scale;
        ctx.fillStyle = "rgba(0,0,0,0.3)";
        ctx.beginPath();
        ctx.ellipse(0, 0, 30 * s, 8 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        const g = ctx.createLinearGradient(-26 * s, 0, 26 * s, 0);
        g.addColorStop(0, "#14532d");
        g.addColorStop(0.28, "#4ade80");
        g.addColorStop(0.55, "#22c55e");
        g.addColorStop(1, "#052e16");
        ctx.fillStyle = g;
        ctx.fillRect(-23 * s, -66 * s, 46 * s, 66 * s);
        ctx.fillRect(-29 * s, -84 * s, 58 * s, 22 * s);
        ctx.fillStyle = "rgba(255,255,255,0.45)";
        ctx.fillRect(-16 * s, -82 * s, 8 * s, 80 * s);
        ctx.strokeStyle = "#052e16";
        ctx.lineWidth = Math.max(1, 2.2 * s);
        ctx.strokeRect(-23 * s, -66 * s, 46 * s, 66 * s);
        ctx.strokeRect(-29 * s, -84 * s, 58 * s, 22 * s);
        break;
      }
      case "cactus": {
        const s = scale;
        ctx.fillStyle = "#14532d";
        ctx.beginPath();
        ctx.roundRect(-11 * s, -86 * s, 22 * s, 86 * s, 9 * s);
        ctx.fill();
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(-6 * s, -82 * s, 6 * s, 80 * s);
        ctx.fillStyle = "#15803d";
        ctx.beginPath();
        ctx.roundRect(-30 * s, -60 * s, 20 * s, 12 * s, 5 * s);
        ctx.roundRect(-30 * s, -78 * s, 11 * s, 24 * s, 5 * s);
        ctx.roundRect(10 * s, -50 * s, 20 * s, 12 * s, 5 * s);
        ctx.roundRect(19 * s, -72 * s, 11 * s, 28 * s, 5 * s);
        ctx.fill();
        break;
      }
      case "pyramid": {
        const s = scale;
        ctx.fillStyle = "#b45309";
        ctx.beginPath();
        ctx.moveTo(-66 * s, 0);
        ctx.lineTo(66 * s, 0);
        ctx.lineTo(0, -104 * s);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.moveTo(-66 * s, 0);
        ctx.lineTo(4 * s, 0);
        ctx.lineTo(0, -104 * s);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case "palm": {
        const s = scale;
        ctx.fillStyle = "#92400e";
        ctx.fillRect(-8 * s, -94 * s, 16 * s, 94 * s);
        ctx.fillStyle = "#b45309";
        for (let y = -18; y > -90; y -= 16) {
          ctx.fillRect(-9 * s, y * s, 18 * s, 5 * s);
        }
        ctx.fillStyle = "#16a34a";
        [-1, 1].forEach((dir) => {
          ctx.beginPath();
          ctx.ellipse(dir * 28 * s, -92 * s, 32 * s, 10 * s, dir * 0.38, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#4ade80";
          ctx.beginPath();
          ctx.ellipse(dir * 24 * s, -104 * s, 26 * s, 8 * s, -dir * 0.24, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#16a34a";
        });
        break;
      }
      case "snowman": {
        const s = scale;
        ctx.fillStyle = "rgba(0,0,0,0.22)";
        ctx.beginPath();
        ctx.ellipse(0, 0, 28 * s, 7 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#e2e8f0";
        ctx.beginPath();
        ctx.arc(0, -24 * s, 25 * s, 0, Math.PI * 2);
        ctx.arc(0, -58 * s, 18 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(-4 * s, -26 * s, 20 * s, 0, Math.PI * 2);
        ctx.arc(-3 * s, -60 * s, 14 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(-17 * s, -44 * s, 34 * s, 8 * s);
        ctx.fillRect(6 * s, -44 * s, 7 * s, 18 * s);
        ctx.fillStyle = "#f97316";
        ctx.beginPath();
        ctx.moveTo(0, -60 * s);
        ctx.lineTo(14 * s, -57 * s);
        ctx.lineTo(0, -54 * s);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(-14 * s, -82 * s, 28 * s, 12 * s);
        ctx.fillRect(-20 * s, -72 * s, 40 * s, 4 * s);
        break;
      }
      case "lantern": {
        const s = scale;
        const glow = ctx.createRadialGradient(0, -80 * s, 4 * s, 0, -80 * s, 42 * s);
        glow.addColorStop(0, "rgba(192, 132, 252, 0.7)");
        glow.addColorStop(1, "rgba(192, 132, 252, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, -80 * s, 42 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(-6 * s, -74 * s, 12 * s, 74 * s);
        ctx.fillStyle = "#c084fc";
        ctx.beginPath();
        ctx.arc(0, -80 * s, 16 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(0, -80 * s, 8 * s, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "pillar": {
        const s = scale;
        const flick = 0.85 + Math.sin(time * 16 + cx) * 0.2;
        const glow = ctx.createRadialGradient(0, -108 * s, 5 * s, 0, -108 * s, 48 * s * flick);
        glow.addColorStop(0, "rgba(251, 146, 60, 0.75)");
        glow.addColorStop(1, "rgba(251, 146, 60, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, -108 * s, 48 * s * flick, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#1c1917";
        ctx.fillRect(-18 * s, -98 * s, 36 * s, 98 * s);
        ctx.fillStyle = "#44403c";
        ctx.fillRect(-14 * s, -98 * s, 8 * s, 98 * s);
        ctx.fillStyle = "#f97316";
        ctx.beginPath();
        ctx.arc(0, -106 * s, 17 * s * flick, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(0, -108 * s, 9 * s * flick, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "arrow_left":
      case "arrow_right": {
        const s = scale;
        ctx.fillStyle = "#64748b";
        ctx.fillRect(-4 * s, -48 * s, 8 * s, 48 * s);
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.roundRect(-24 * s, -78 * s, 48 * s, 32 * s, 4 * s);
        ctx.fill();
        ctx.strokeStyle = "#111827";
        ctx.lineWidth = Math.max(1, 2.5 * s);
        ctx.stroke();
        ctx.fillStyle = "#111827";
        ctx.beginPath();
        if (type === "arrow_right") {
          ctx.moveTo(-11 * s, -69 * s);
          ctx.lineTo(13 * s, -62 * s);
          ctx.lineTo(-11 * s, -55 * s);
        } else {
          ctx.moveTo(11 * s, -69 * s);
          ctx.lineTo(-13 * s, -62 * s);
          ctx.lineTo(11 * s, -55 * s);
        }
        ctx.closePath();
        ctx.fill();
        break;
      }
      default: {
        const s = scale;
        ctx.fillStyle = "#64748b";
        ctx.fillRect(-5 * s, -48 * s, 10 * s, 48 * s);
        ctx.fillStyle = "#dc2626";
        ctx.beginPath();
        ctx.roundRect(-24 * s, -74 * s, 48 * s, 28 * s, 4 * s);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = Math.max(1, 2 * s);
        ctx.stroke();
        ctx.fillStyle = "#fde047";
        ctx.fillRect(-16 * s, -64 * s, 32 * s, 8 * s);
      }
    }

    ctx.restore();
  }

  function drawItemBox(ctx, cx, bottomY, scale, time) {
    if (scale < 0.08) return;
    const size = 40 * scale;
    const hover = Math.sin(time * 5.5) * 9 * scale;
    ctx.save();
    ctx.translate(cx, bottomY - size * 0.72 - hover);
    // Soft glow
    const hue = (time * 180) % 360;
    const glow = ctx.createRadialGradient(0, 0, size * 0.2, 0, 0, size * 0.95);
    glow.addColorStop(0, `hsla(${hue}, 100%, 70%, 0.55)`);
    glow.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.95, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(Math.sin(time * 3.5) * 0.18);
    ctx.fillStyle = `hsla(${hue}, 90%, 56%, 0.92)`;
    ctx.beginPath();
    ctx.roundRect(-size / 2, -size / 2, size, size, 6 * scale);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = Math.max(1.5, 3 * scale);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.max(8, Math.round(25 * scale))}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("?", 0, 2 * scale);
    ctx.restore();
  }

  function drawCoin(ctx, cx, bottomY, scale, time) {
    if (scale < 0.08) return;
    const r = 17 * scale;
    const spin = Math.max(0.24, Math.abs(Math.cos(time * 6.5)));
    ctx.save();
    ctx.translate(cx, bottomY - r * 1.45 - Math.sin(time * 4) * 3 * scale);
    ctx.scale(spin, 1);
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
    g.addColorStop(0, "#fef9c3");
    g.addColorStop(0.5, "#facc15");
    g.addColorStop(1, "#ca8a04");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#a16207";
    ctx.lineWidth = Math.max(1, 2.5 * scale);
    ctx.stroke();
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(-r * 0.18, -r * 0.5, r * 0.36, r);
    ctx.restore();
  }

  function drawHazard(ctx, type, cx, bottomY, scale) {
    if (scale < 0.07) return;
    const s = scale;
    ctx.save();
    ctx.translate(cx, bottomY);
    ctx.fillStyle = "rgba(0,0,0,0.32)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 18 * s, 5 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    if (type === "banana") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(0, -14 * s, 17 * s, 0.15 * Math.PI, 0.85 * Math.PI, true);
      ctx.lineTo(15 * s, -3 * s);
      ctx.lineTo(-15 * s, -3 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#a16207";
      ctx.lineWidth = Math.max(1, 2 * s);
      ctx.stroke();
      ctx.fillStyle = "#78350f";
      ctx.fillRect(-3 * s, -31 * s, 6 * s, 7 * s);
    } else if (type === "green_shell" || type === "red_shell") {
      const g = ctx.createRadialGradient(-6 * s, -22 * s, 2 * s, 0, -16 * s, 19 * s);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.3, type === "green_shell" ? "#22c55e" : "#ef4444");
      g.addColorStop(1, type === "green_shell" ? "#14532d" : "#7f1d1d");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -16 * s, 19 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(1.5, 3 * s);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHudItemIcon(canvas, itemId, time) {
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!itemId) return;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    ctx.save();
    ctx.translate(cx, cy);

    if (itemId === "mushroom") {
      ctx.fillStyle = "#fef3c7";
      ctx.beginPath();
      ctx.roundRect(-9, 1, 18, 17, 4);
      ctx.fill();
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(0, 2, 19, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-8, -6, 4.5, 0, Math.PI * 2);
      ctx.arc(8, -6, 4.5, 0, Math.PI * 2);
      ctx.arc(0, -12, 4.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (itemId === "banana") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(0, 4, 16, Math.PI, Math.PI * 2);
      ctx.lineTo(18, 16);
      ctx.lineTo(-18, 16);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#a16207";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#78350f";
      ctx.fillRect(-3, -15, 6, 7);
    } else if (itemId === "green_shell" || itemId === "red_shell") {
      const g = ctx.createRadialGradient(-5, -6, 2, 0, 0, 18);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.35, itemId === "green_shell" ? "#22c55e" : "#ef4444");
      g.addColorStop(1, itemId === "green_shell" ? "#14532d" : "#7f1d1d");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.stroke();
    } else if (itemId === "star") {
      const hue = (time * 360) % 360;
      ctx.fillStyle = `hsl(${hue}, 95%, 58%)`;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 20 : 8.5;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (itemId === "lightning") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(4, -20);
      ctx.lineTo(-12, 2);
      ctx.lineTo(0, 2);
      ctx.lineTo(-6, 20);
      ctx.lineTo(13, -3);
      ctx.lineTo(1, -3);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  return {
    drawKart,
    drawProp,
    drawItemBox,
    drawCoin,
    drawHazard,
    drawHudItemIcon
  };
})();
