// Crisp Procedural Retro Sprites for Karts, Items, and Scenery
window.RetroSprites = (() => {
  function drawKart(ctx, cx, bottomY, scale, opts) {
    const {
      bodyColor,
      accentColor,
      hatColor,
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

    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.38)";
    ctx.beginPath();
    ctx.ellipse(0, hopOffset * s - 2 * s, 44 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Spinout squash/flip effect
    if (spinAngle !== 0) {
      const cosA = Math.cos(spinAngle);
      ctx.scale(Math.abs(cosA) < 0.25 ? 0.25 : cosA, 1);
    }

    // Rainbow flash for Super Star
    let bColor = bodyColor;
    let hColor = hatColor;
    if (starTimer > 0) {
      const hue = (time * 540) % 360;
      bColor = `hsl(${hue}, 95%, 56%)`;
      hColor = `hsl(${(hue + 120) % 360}, 95%, 60%)`;
    }

    const tilt = steer * 7 + driftDir * 9;
    ctx.rotate((tilt * Math.PI) / 180);

    // Exhaust flames on boost
    if (boostTimer > 0) {
      const flick = 0.8 + Math.sin(time * 45) * 0.25;
      [-18, 18].forEach((ex) => {
        ctx.fillStyle = "#f97316";
        ctx.beginPath();
        ctx.moveTo(ex * s - 6 * s, -10 * s);
        ctx.lineTo(ex * s + 6 * s, -10 * s);
        ctx.lineTo(ex * s, (18 * flick) * s);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.moveTo(ex * s - 3 * s, -10 * s);
        ctx.lineTo(ex * s + 3 * s, -10 * s);
        ctx.lineTo(ex * s, (9 * flick) * s);
        ctx.closePath();
        ctx.fill();
      });
    }

    // Rear tires
    ctx.fillStyle = "#111827";
    ctx.fillRect(-42 * s, -28 * s, 16 * s, 24 * s);
    ctx.fillRect(26 * s, -28 * s, 16 * s, 24 * s);
    // Tire treads
    ctx.fillStyle = "#374151";
    const treadShift = Math.floor(time * 24) % 2 === 0 ? 0 : 4;
    ctx.fillRect(-40 * s, (-24 + treadShift) * s, 12 * s, 4 * s);
    ctx.fillRect(-40 * s, (-14 + treadShift) * s, 12 * s, 4 * s);
    ctx.fillRect(28 * s, (-24 + treadShift) * s, 12 * s, 4 * s);
    ctx.fillRect(28 * s, (-14 + treadShift) * s, 12 * s, 4 * s);

    // Exhaust pipes
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(-23 * s, -22 * s, 9 * s, 14 * s);
    ctx.fillRect(14 * s, -22 * s, 9 * s, 14 * s);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(-21 * s, -14 * s, 5 * s, 6 * s);
    ctx.fillRect(16 * s, -14 * s, 5 * s, 6 * s);

    // Chassis lower bumper
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(-30 * s, -20 * s, 60 * s, 11 * s);

    // Kart main body
    ctx.fillStyle = bColor;
    ctx.beginPath();
    ctx.roundRect(-29 * s, -36 * s, 58 * s, 22 * s, 6 * s);
    ctx.fill();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = Math.max(1, 2 * s);
    ctx.stroke();

    // Accent stripe
    ctx.fillStyle = accentColor;
    ctx.fillRect(-10 * s, -35 * s, 20 * s, 19 * s);

    // Driver torso
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.roundRect(-16 * s, -54 * s, 32 * s, 22 * s, 8 * s);
    ctx.fill();

    // Driver head
    const headShift = steer * 4 * s;
    ctx.fillStyle = "#fed7aa";
    ctx.beginPath();
    ctx.arc(headShift, -62 * s, 14 * s, 0, Math.PI * 2);
    ctx.fill();

    // Driver cap / helmet
    ctx.fillStyle = hColor;
    ctx.beginPath();
    ctx.arc(headShift, -65 * s, 15 * s, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(headShift - 16 * s, -67 * s, 32 * s, 6 * s);
    // Cap emblem
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(headShift, -70 * s, 4.5 * s, 0, Math.PI * 2);
    ctx.fill();

    // Drift sparks on rear wheels!
    if (driftDir !== 0 && driftCharge > 0.25) {
      const sparkColor = driftCharge >= 1.0 ? "#f97316" : "#38bdf8";
      const sparkCore = driftCharge >= 1.0 ? "#fef08a" : "#e0f2fe";
      [-34, 34].forEach((wx) => {
        for (let k = 0; k < 3; k++) {
          const ang = (time * 18 + k * 2.1) % (Math.PI * 2);
          const rx = wx * s + Math.cos(ang) * 11 * s;
          const ry = -6 * s - Math.abs(Math.sin(ang)) * 14 * s;
          ctx.fillStyle = k === 0 ? sparkCore : sparkColor;
          ctx.fillRect(rx - 3 * s, ry - 3 * s, 6 * s, 6 * s);
        }
      });
    }

    ctx.restore();
  }

  function drawProp(ctx, type, cx, bottomY, scale, roadW) {
    if (scale < 0.04) return;
    ctx.save();
    ctx.translate(cx, bottomY);

    switch (type) {
      case "start_arch": {
        const halfW = roadW * 1.08;
        const h = Math.max(18, roadW * 0.52);
        const pillarW = Math.max(4, roadW * 0.09);
        // Left & right pillars
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(-halfW, -h, pillarW, h);
        ctx.fillRect(halfW - pillarW, -h, pillarW, h);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(-halfW, -h * 0.65, pillarW, h * 0.18);
        ctx.fillRect(halfW - pillarW, -h * 0.65, pillarW, h * 0.18);
        // Top banner
        const bannerH = h * 0.28;
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(-halfW, -h, halfW * 2, bannerH);
        // Checkered strip
        const cols = 14;
        const cw = (halfW * 2) / cols;
        for (let i = 0; i < cols; i++) {
          ctx.fillStyle = i % 2 === 0 ? "#ffffff" : "#111827";
          ctx.fillRect(-halfW + i * cw, -h, cw + 0.5, bannerH * 0.42);
          ctx.fillStyle = i % 2 === 1 ? "#ffffff" : "#111827";
          ctx.fillRect(-halfW + i * cw, -h + bannerH * 0.42, cw + 0.5, bannerH * 0.42);
        }
        break;
      }
      case "stargate": {
        const halfW = roadW * 1.05;
        const h = Math.max(20, roadW * 0.55);
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = Math.max(2, roadW * 0.035);
        ctx.beginPath();
        ctx.arc(0, -h * 0.15, halfW, Math.PI, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = Math.max(1, roadW * 0.018);
        ctx.beginPath();
        ctx.arc(0, -h * 0.15, halfW * 0.9, Math.PI, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case "tree": {
        const s = scale;
        ctx.fillStyle = "#78350f";
        ctx.fillRect(-10 * s, -44 * s, 20 * s, 44 * s);
        ctx.fillStyle = "#15803d";
        ctx.beginPath();
        ctx.arc(0, -72 * s, 38 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#22c55e";
        ctx.beginPath();
        ctx.arc(-10 * s, -82 * s, 24 * s, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "pine": {
        const s = scale;
        ctx.fillStyle = "#713f12";
        ctx.fillRect(-8 * s, -26 * s, 16 * s, 26 * s);
        ctx.fillStyle = "#166534";
        for (let i = 0; i < 3; i++) {
          const y0 = -24 * s - i * 26 * s;
          const w = (40 - i * 8) * s;
          ctx.beginPath();
          ctx.moveTo(-w, y0);
          ctx.lineTo(w, y0);
          ctx.lineTo(0, y0 - 38 * s);
          ctx.closePath();
          ctx.fill();
        }
        break;
      }
      case "pipe": {
        const s = scale;
        ctx.fillStyle = "#16a34a";
        ctx.fillRect(-22 * s, -62 * s, 44 * s, 62 * s);
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(-27 * s, -78 * s, 54 * s, 20 * s);
        ctx.fillStyle = "#86efac";
        ctx.fillRect(-16 * s, -74 * s, 8 * s, 72 * s);
        ctx.strokeStyle = "#052e16";
        ctx.lineWidth = Math.max(1, 2 * s);
        ctx.strokeRect(-22 * s, -62 * s, 44 * s, 62 * s);
        ctx.strokeRect(-27 * s, -78 * s, 54 * s, 20 * s);
        break;
      }
      case "cactus": {
        const s = scale;
        ctx.fillStyle = "#15803d";
        ctx.fillRect(-10 * s, -82 * s, 20 * s, 82 * s);
        ctx.fillRect(-28 * s, -58 * s, 18 * s, 12 * s);
        ctx.fillRect(-28 * s, -74 * s, 10 * s, 22 * s);
        ctx.fillRect(10 * s, -48 * s, 18 * s, 12 * s);
        ctx.fillRect(18 * s, -68 * s, 10 * s, 26 * s);
        break;
      }
      case "pyramid": {
        const s = scale;
        ctx.fillStyle = "#d97706";
        ctx.beginPath();
        ctx.moveTo(-58 * s, 0);
        ctx.lineTo(58 * s, 0);
        ctx.lineTo(0, -92 * s);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath();
        ctx.moveTo(-58 * s, 0);
        ctx.lineTo(0, 0);
        ctx.lineTo(0, -92 * s);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case "palm": {
        const s = scale;
        ctx.fillStyle = "#a16207";
        ctx.fillRect(-8 * s, -88 * s, 16 * s, 88 * s);
        ctx.fillStyle = "#16a34a";
        [-1, 1].forEach((dir) => {
          ctx.beginPath();
          ctx.ellipse(dir * 26 * s, -88 * s, 28 * s, 9 * s, dir * 0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(dir * 22 * s, -98 * s, 24 * s, 8 * s, -dir * 0.25, 0, Math.PI * 2);
          ctx.fill();
        });
        break;
      }
      case "snowman": {
        const s = scale;
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        ctx.arc(0, -24 * s, 24 * s, 0, Math.PI * 2);
        ctx.arc(0, -56 * s, 17 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(-16 * s, -43 * s, 32 * s, 7 * s);
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(-14 * s, -78 * s, 28 * s, 10 * s);
        ctx.fillRect(-20 * s, -70 * s, 40 * s, 4 * s);
        break;
      }
      case "lantern": {
        const s = scale;
        ctx.fillStyle = "#334155";
        ctx.fillRect(-6 * s, -72 * s, 12 * s, 72 * s);
        ctx.fillStyle = "#c084fc";
        ctx.beginPath();
        ctx.arc(0, -78 * s, 16 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(0, -78 * s, 8 * s, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "pillar": {
        const s = scale;
        ctx.fillStyle = "#292524";
        ctx.fillRect(-18 * s, -95 * s, 36 * s, 95 * s);
        ctx.fillStyle = "#f97316";
        ctx.beginPath();
        ctx.arc(0, -104 * s, 16 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(0, -104 * s, 8 * s, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "arrow_left":
      case "arrow_right": {
        const s = scale;
        ctx.fillStyle = "#64748b";
        ctx.fillRect(-4 * s, -46 * s, 8 * s, 46 * s);
        ctx.fillStyle = "#facc15";
        ctx.fillRect(-22 * s, -74 * s, 44 * s, 30 * s);
        ctx.strokeStyle = "#111827";
        ctx.lineWidth = Math.max(1, 2 * s);
        ctx.strokeRect(-22 * s, -74 * s, 44 * s, 30 * s);
        ctx.fillStyle = "#111827";
        ctx.beginPath();
        if (type === "arrow_right") {
          ctx.moveTo(-10 * s, -66 * s);
          ctx.lineTo(12 * s, -59 * s);
          ctx.lineTo(-10 * s, -52 * s);
        } else {
          ctx.moveTo(10 * s, -66 * s);
          ctx.lineTo(-12 * s, -59 * s);
          ctx.lineTo(10 * s, -52 * s);
        }
        ctx.closePath();
        ctx.fill();
        break;
      }
      default: {
        // Retro racing sign
        const s = scale;
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(-4 * s, -44 * s, 8 * s, 44 * s);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(-20 * s, -68 * s, 40 * s, 26 * s);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(-14 * s, -61 * s, 28 * s, 12 * s);
      }
    }

    ctx.restore();
  }

  function drawItemBox(ctx, cx, bottomY, scale, time) {
    if (scale < 0.08) return;
    const size = 38 * scale;
    const hover = Math.sin(time * 5) * 8 * scale;
    ctx.save();
    ctx.translate(cx, bottomY - size * 0.7 - hover);
    ctx.rotate(Math.sin(time * 3) * 0.16);
    const hue = (time * 160) % 360;
    ctx.fillStyle = `hsla(${hue}, 90%, 58%, 0.9)`;
    ctx.fillRect(-size / 2, -size / 2, size, size);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = Math.max(1.5, 3 * scale);
    ctx.strokeRect(-size / 2, -size / 2, size, size);
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.max(8, Math.round(24 * scale))}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("?", 0, 2 * scale);
    ctx.restore();
  }

  function drawCoin(ctx, cx, bottomY, scale, time) {
    if (scale < 0.08) return;
    const r = 16 * scale;
    const spin = Math.max(0.25, Math.abs(Math.cos(time * 6)));
    ctx.save();
    ctx.translate(cx, bottomY - r * 1.4);
    ctx.scale(spin, 1);
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ca8a04";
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
    if (type === "banana") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(0, -14 * s, 16 * s, 0.15 * Math.PI, 0.85 * Math.PI, true);
      ctx.lineTo(14 * s, -4 * s);
      ctx.lineTo(-14 * s, -4 * s);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#78350f";
      ctx.fillRect(-3 * s, -30 * s, 6 * s, 7 * s);
    } else if (type === "green_shell" || type === "red_shell") {
      ctx.fillStyle = type === "green_shell" ? "#16a34a" : "#ef4444";
      ctx.beginPath();
      ctx.arc(0, -16 * s, 18 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(1.5, 3 * s);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.beginPath();
      ctx.arc(-5 * s, -21 * s, 5 * s, 0, Math.PI * 2);
      ctx.fill();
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
      ctx.fillRect(-9, 2, 18, 16);
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(0, 2, 18, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-8, -6, 4.5, 0, Math.PI * 2);
      ctx.arc(8, -6, 4.5, 0, Math.PI * 2);
      ctx.arc(0, -11, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (itemId === "banana") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(0, 4, 16, Math.PI, Math.PI * 2);
      ctx.lineTo(18, 16);
      ctx.lineTo(-18, 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#78350f";
      ctx.fillRect(-3, -15, 6, 7);
    } else if (itemId === "green_shell" || itemId === "red_shell") {
      ctx.fillStyle = itemId === "green_shell" ? "#22c55e" : "#ef4444";
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.stroke();
    } else if (itemId === "star") {
      const hue = (time * 360) % 360;
      ctx.fillStyle = `hsl(${hue}, 95%, 58%)`;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 19 : 8;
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
