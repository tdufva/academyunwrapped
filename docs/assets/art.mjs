const TAU = Math.PI * 2;
const pi = Math.PI;
const ease = value => 1 - (1 - Math.min(1, Math.max(0, value))) ** 3;
const fonts = '"Arial Black", "Helvetica Neue", Arial, sans-serif';
const mono = 'ui-monospace, Menlo, monospace';

function star(context, x, y, radius, color) {
  context.strokeStyle = color;
  context.lineWidth = Math.max(1, radius * .12);
  for (let ray = 0; ray < 4; ray++) {
    const angle = ray * pi / 4;
    const length = ray % 2 ? radius * .62 : radius;
    const dx = Math.cos(angle) * length;
    const dy = Math.sin(angle) * length;
    context.beginPath();
    context.moveTo(x - dx, y - dy);
    context.lineTo(x + dx, y + dy);
    context.stroke();
  }
}

function halo(context, x, y, radius, color) {
  const fade = context.createRadialGradient(x, y, 0, x, y, radius);
  fade.addColorStop(0, color);
  fade.addColorStop(1, "transparent");
  context.fillStyle = fade;
  context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function rings(context, x, y, scale, time, colors, tilt = -.51) {
  const points = [];
  const [lime, lilac, pale, shadow] = colors;
  for (let i = 0; i < 128; i++) {
    const u = i * TAU / 128;
    const spin = u + time * .15;
    for (let j = 0; j < 20; j++) {
      const v = j * TAU / 20 + i * .052;
      const twist = v + 3 * spin;
      const bulge = 65 + 14 * Math.sin(3 * spin);
      const radius = 150 + bulge * Math.cos(v);
      const rx = radius * Math.cos(u);
      const ry = radius * Math.sin(u);
      const z = bulge * Math.sin(v);
      const flat = ry * .68 - z * .7;
      const depth = ry * .72 + z * .7;
      const px = rx * Math.cos(tilt) - flat * Math.sin(tilt);
      const py = rx * Math.sin(tilt) + flat * Math.cos(tilt);
      const stripe = Math.cos(twist);
      const color = depth < -65 ? shadow : stripe > .48 ? lime : stripe > -.05 ? pale : lilac;
      const size = depth > 24 ? 2 + (depth + 80) / 115 : 1.8;
      points.push([px, py, depth, size, color]);
    }
  }

  points.sort((a, b) => a[2] - b[2]);
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  const opacity = context.globalAlpha;
  for (const [px, py, depth, size, color] of points) {
    context.globalAlpha = opacity * (depth > -65 ? .94 : .8);
    context.fillStyle = color;
    context.fillRect(px - size / 2, py - size / 2, size, size);
  }
  context.restore();
}

export function drawHero(canvas, time) {
  const context = canvas.getContext("2d");
  context.clearRect(0, 0, 600, 510);
  halo(context, 302, 260, 235, "#4a297955");
  context.fillStyle = "#66538070";
  for (let x = 43; x <= 570; x += 16) {
    for (let y = 42; y <= 460; y += 16) {
      if (Math.hypot((x - 306) / 1.1, y - 252) < 225) context.fillRect(x, y, 1, 1);
    }
  }
  context.save();
  context.translate(302, 251);
  context.rotate(-.53);
  context.lineWidth = 1;
  context.strokeStyle = "#a184c765";
  for (const [a, b] of [[256, 150], [276, 174]]) {
    context.beginPath();
    context.ellipse(0, 0, a, b, 0, 0, TAU);
    context.stroke();
  }
  context.restore();
  rings(context, 303, 252, 1.11, time, ["#ddff69", "#a57cf1", "#efe4ff", "#5a4282"]);
  star(context, 301, 251, 33 + Math.sin(time) * 2, "#ddff69");
  star(context, 461, 82, 16, "#c8a9ff");
  star(context, 126, 400, 13, "#dcfd63");
  star(context, 509, 345, 8, "#d4b8ff");
  star(context, 91, 137, 8, "#a484d9");
  context.strokeStyle = "#7e649c90";
  context.lineWidth = 1;
  for (const [x, y, dx, dy] of [[59, 64, 1, 1], [539, 64, -1, 1], [59, 441, 1, -1], [539, 441, -1, -1]]) {
    context.beginPath();
    context.moveTo(x, y + dy * 15);
    context.lineTo(x, y);
    context.lineTo(x + dx * 15, y);
    context.stroke();
  }
}

const themes = {
  cover: ["#181126", "#ddff69", "#ae8efa", "#f7eaff"],
  output: ["#231635", "#e2d3ff", "#ae8efa", "#f8f2ff"],
  talks: ["#172921", "#e6ff81", "#72ce9f", "#f6fff1"],
  other: ["#342034", "#ffb8d9", "#ec7db9", "#fff4fb"],
  teaching: ["#222040", "#d4caff", "#ab9aff", "#fbf7ff"],
  service: ["#36231e", "#ffccad", "#eb927d", "#fff4f0"],
  days: ["#1c2633", "#a7e7fa", "#75a8e7", "#effaff"],
};

function fit(context, text, maxWidth, initial, min = 15, weight = 800, family = fonts) {
  let size = initial;
  do {
    context.font = `${weight} ${size}px ${family}`;
    if (context.measureText(text).width <= maxWidth) return size;
    size -= 1;
  } while (size >= min);
  return min;
}

function lines(context, text, width, maxLines) {
  const result = [];
  let buffer = "";
  for (const word of text.split(/\s+/)) {
    const candidate = buffer ? `${buffer} ${word}` : word;
    if (buffer && context.measureText(candidate).width > width) {
      result.push(buffer);
      buffer = word;
    } else {
      buffer = candidate;
    }
  }
  if (buffer) result.push(buffer);
  if (result.length > maxLines) result[maxLines - 1] += "…";
  return result.slice(0, maxLines);
}

export function drawStory(canvas, card, elapsed, { index, length, year }) {
  const context = canvas.getContext("2d");
  const [base, accent, secondary, light] = themes[card.theme];
  context.setTransform(canvas.width / 540, 0, 0, canvas.height / 960, 0, 0);
  context.fillStyle = base;
  context.fillRect(0, 0, 540, 960);
  const cover = card.theme === "cover";
  const rise = ease(elapsed / 750);
  const ambient = elapsed / 1000;
  halo(context, 375, cover ? 372 : 350, 310, `${secondary}38`);

  context.fillStyle = `${secondary}68`;
  for (let x = 38; x <= 502; x += 15) {
    for (let y = 172; y < 808; y += 15) {
      if (Math.sin(x * 1.16 + y * .21) < .64) context.fillRect(x, y, 1, 1);
    }
  }
  context.save();
  context.globalAlpha = cover ? .92 : .27;
  rings(context, cover ? 278 : 377, cover ? 423 : 365, cover ? 1.03 : .83, ambient * 1.15,
    [accent, secondary, light, `${secondary}76`], cover ? -.51 : .46);
  context.restore();

  const fade = context.createLinearGradient(0, 446, 0, 810);
  fade.addColorStop(0, `${base}00`);
  fade.addColorStop(.82, base);
  context.fillStyle = fade;
  context.fillRect(0, 446, 540, 420);

  context.textBaseline = "alphabetic";
  context.fillStyle = accent;
  context.font = `bold 15px ${mono}`;
  context.fillText("ACADEMY UNWRAPPED", 50, 126);
  star(context, 476, 120, 12, accent);
  context.textAlign = "right";
  context.fillText(String(year), 490, 833);
  context.textAlign = "left";
  context.fillStyle = `${light}c0`;
  context.font = `bold 13px ${mono}`;
  context.fillText(`${String(index + 1).padStart(2, "0")} / ${String(length).padStart(2, "0")}`, 50, 833);
  context.fillStyle = `${accent}38`;
  context.fillRect(50, 850, 440, 2);
  context.fillStyle = accent;
  context.fillRect(50, 850, 440 * (index + rise) / length, 2);

  context.save();
  context.globalAlpha = .35 + .65 * rise;
  context.translate(0, (1 - rise) * 23);
  context.fillStyle = light;
  fit(context, card.heading, 435, cover ? 43 : 39, 18);
  context.fillText(card.heading, 49, cover ? 250 : 246);
  context.save();
  context.globalAlpha *= cover ? .97 : 1;
  context.fillStyle = accent;
  const size = fit(context, card.value, 440, cover ? 162 : 150, 21, 900);
  if (cover) {
    context.shadowColor = base;
    context.shadowBlur = 20;
  }
  context.fillText(card.value, 42, cover ? 533 : 425, 446);
  context.restore();

  if (cover) {
    context.fillStyle = light;
    fit(context, card.byline, 435, 29);
    context.fillText(card.byline, 50, 661, 435);
  } else {
    context.fillStyle = light;
    fit(context, card.units, 435, size < 60 ? 22 : 29, 15, 700);
    context.fillText(card.units, 50, 472, 435);
    for (const [row, [value, label]] of card.rows.entries()) {
      const y = 564 + row * 53;
      context.fillStyle = `${secondary}70`;
      context.fillRect(50, y - 32, 438, 1);
      context.fillStyle = accent;
      fit(context, value, 139, 25);
      context.fillText(value, 50, y, 139);
      context.fillStyle = light;
      fit(context, label, 281, 19, 13, 650, "Arial, sans-serif");
      context.fillText(label, 201, y, 286);
    }
    if (card.highlight) {
      const y = 574 + card.rows.length * 52;
      context.fillStyle = accent;
      context.font = `bold 14px ${mono}`;
      context.fillText("POIMINTA", 50, y);
      context.fillStyle = light;
      context.font = "700 24px Arial, sans-serif";
      for (const [line, text] of lines(context, card.highlight, 435, 3).entries()) {
        context.fillText(text, 50, y + 34 + line * 31, 435);
      }
    }
  }
  context.restore();
}
