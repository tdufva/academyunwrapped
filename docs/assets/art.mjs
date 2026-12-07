const TAU = Math.PI * 2;
const fonts = '"Arial Black", "Helvetica Neue", Arial, sans-serif';
const regular = '"Helvetica Neue", Arial, sans-serif';
const mono = 'ui-monospace, Menlo, monospace';
const ink = "#180c2b";

function easing(value) {
  return 1 - (1 - Math.min(1, Math.max(0, value))) ** 3;
}

function burst(ctx, x, y, radius, inner, count, spin, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let point = 0; point < count * 2; point++) {
    const angle = point / (count * 2) * TAU + spin;
    const distance = point % 2 ? inner : radius;
    const px = x + Math.cos(angle) * distance;
    const py = y + Math.sin(angle) * distance;
    if (point) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function star(ctx, x, y, radius, spin, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spin);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, radius * .14);
  for (let ray = 0; ray < 4; ray++) {
    const angle = ray * Math.PI / 4;
    const length = ray % 2 ? radius * .66 : radius;
    ctx.beginPath();
    ctx.moveTo(-Math.cos(angle) * length, -Math.sin(angle) * length);
    ctx.lineTo(Math.cos(angle) * length, Math.sin(angle) * length);
    ctx.stroke();
  }
  ctx.restore();
}

function dots(ctx, x, y, w, h, gap, color, size = 1.4) {
  ctx.fillStyle = color;
  for (let row = y; row < y + h; row += gap) {
    for (let col = x; col < x + w; col += gap) {
      ctx.fillRect(col, row, size, size);
    }
  }
}

function rings(ctx, x, y, radius, spin, colors) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-.43);
  ctx.lineWidth = 2.2;
  for (let loop = 0; loop < 11; loop++) {
    const phase = spin + loop * .29;
    ctx.strokeStyle = colors[loop % colors.length];
    ctx.beginPath();
    ctx.ellipse(Math.cos(phase) * 25, Math.sin(phase) * 13, radius + 5 * loop, radius * .31 + 4.9 * loop, phase * .055, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
}

function paper(ctx, x, y, width, height, angle, fill, stripe) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = ink;
  ctx.fillRect(-width / 2 + 7, -height / 2 + 8, width, height);
  ctx.fillStyle = fill;
  ctx.fillRect(-width / 2, -height / 2, width, height);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3;
  ctx.strokeRect(-width / 2, -height / 2, width, height);
  ctx.fillStyle = stripe;
  ctx.fillRect(-width / 2 + 18, -height / 2 + 22, width - 36, 11);
  for (let n = 0; n < 6; n++) ctx.fillRect(-width / 2 + 18, -height / 2 + 56 + n * 23, width - 44 - (n % 3) * 15, 2);
  ctx.restore();
}

export function drawHero(canvas, time) {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, 640, 540);
  dots(ctx, 55, 42, 525, 451, 16, "#bd87ff55", 1.5);
  ctx.save();
  ctx.translate(317, 271);
  ctx.rotate(-.15);
  ctx.fillStyle = "#2f124b";
  ctx.fillRect(-218, -178, 437, 365);
  ctx.strokeStyle = "#9762d2";
  ctx.lineWidth = 2;
  ctx.strokeRect(-218, -178, 437, 365);
  ctx.restore();

  const pulse = Math.sin(time * .92);
  paper(ctx, 298, 271, 275, 300, -.24 + pulse * .021, "#a074ff", ink);
  paper(ctx, 360, 248, 258, 298, .19 + pulse * .032, "#fa84bb", ink);
  rings(ctx, 340, 262, 166, time * .8, ["#e6f963", "#ffb9d9", "#f7e9ff", "#873ff2"]);
  burst(ctx, 336, 258, 119 + pulse * 8, 77, 12, .17 + time * .16, "#edff71");
  ctx.save();
  ctx.translate(335, 268);
  ctx.rotate(-.13);
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `900 86px ${fonts}`;
  ctx.fillText("✳", 0, 0);
  ctx.restore();
  star(ctx, 139, 113, 31, .06 - time * .19, "#edff71");
  star(ctx, 505, 86, 23, time * .16, "#fa84bb");
  star(ctx, 531, 339, 40, time * -.12, "#edff71");
  star(ctx, 121, 424, 16, time * .26, "#fa84bb");
  ctx.strokeStyle = "#f4deff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(480, 386);
  ctx.bezierCurveTo(520, 425, 552, 399, 563, 371);
  ctx.stroke();
}

const themes = {
  cover: ["#6e35e4", "#e7ff60", "#ff89b8", "#fff4fb", 0],
  output: ["#f0fc65", "#2a1143", "#a874ff", "#171021", 1],
  outputList: ["#b595ff", "#210e3a", "#f0fd68", "#180c2b", 2],
  talks: ["#ff88b4", "#29133b", "#edff71", "#241032", 2],
  talksList: ["#ffbd50", "#2b1933", "#ff85b4", "#211427", 1],
  other: ["#2f1657", "#ffb3da", "#7945d7", "#fff5fb", 0],
  teaching: ["#7040e6", "#fdff9e", "#ffa0d0", "#fffaff", 1],
  supervision: ["#577bc2", "#fcfa8e", "#ffa8d7", "#fffaff", 0],
  backstage: ["#5de3bd", "#221537", "#ed9bff", "#1a1428", 0],
  service: ["#ff795c", "#361823", "#f7f072", "#281525", 2],
  meetingStats: ["#dcc6fa", "#392453", "#fa77ad", "#26153b", 1],
  admin: ["#3d1a5d", "#ffee74", "#e087f2", "#fff6ff", 2],
  funding: ["#171133", "#fdbe50", "#6248c8", "#fff5e3", 1],
  reading: ["#77e1f3", "#211336", "#ff87be", "#15112b", 0],
  coffee: ["#502047", "#ffd277", "#fa86b8", "#fff1ea", 2],
  files: ["#ff91c7", "#241036", "#ffef76", "#190f29", 1],
  seminar: ["#f3a955", "#322034", "#f3ea84", "#2a1829", 0],
  ideas: ["#e8ec86", "#2c1b42", "#fa8ac2", "#191127", 1],
  tech: ["#3ec8f4", "#1a1b50", "#ff8fc6", "#1b224d", 2],
  days: ["#2c1655", "#c5eafb", "#9d5cf0", "#fff7ff", 0],
  walk: ["#d9fb67", "#25143d", "#8e5df0", "#160f28", 2],
  knit: ["#d8b8ff", "#231536", "#f9ee79", "#20102f", 0],
  ceiling: ["#3831b2", "#fcf490", "#ffa8d0", "#fbf5fc", 1],
  films: ["#fa7458", "#2b1231", "#fdf38d", "#29162b", 2],
  buns: ["#ffb0bd", "#2d1731", "#ebd16b", "#251029", 1],
  puzzles: ["#92e8f0", "#26335a", "#f5a1d9", "#172146", 2],
  museums: ["#453bd1", "#fbf587", "#ff9ec4", "#fff3ff", 0],
  seedlings: ["#138567", "#f4fe9a", "#ffc9de", "#fbffe9", 1],
  songs: ["#ff9b67", "#331837", "#ed92f2", "#251228", 2],
};

function fit(ctx, value, maxWidth, initial, min = 15, weight = 800, family = fonts) {
  for (let size = initial; size >= min; size--) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(value).width <= maxWidth) return size;
  }
  return min;
}

function wrap(ctx, text, width, limit) {
  const lines = [];
  let buffer = "";
  for (const word of text.split(/\s+/)) {
    const candidate = buffer ? `${buffer} ${word}` : word;
    if (buffer && ctx.measureText(candidate).width > width) {
      lines.push(buffer);
      buffer = word;
    } else {
      buffer = candidate;
    }
  }
  if (buffer) lines.push(buffer);
  if (lines.length > limit) {
    let line = lines[limit - 1];
    while (line && ctx.measureText(`${line}…`).width > width) line = line.slice(0, -1);
    lines[limit - 1] = `${line}…`;
  }
  return lines.slice(0, limit);
}

function splitHeading(ctx, text, { width = 428, start = 52, limit = 2 } = {}) {
  for (let size = start; size >= 24; size -= 2) {
    ctx.font = `900 ${size}px ${fonts}`;
    const lines = wrap(ctx, text, width, limit);
    if (!lines.at(-1)?.endsWith("…") && lines.every(line => ctx.measureText(line).width <= width)) return { size, lines };
  }
  return { size: 24, lines: wrap(ctx, text, width, limit) };
}

function heading(ctx, text, y, color, start) {
  ctx.fillStyle = color;
  const { size, lines } = splitHeading(ctx, text, { start });
  const leading = size * .97;
  for (const [index, line] of lines.entries()) ctx.fillText(line, 54, y + index * leading, 428);
  return y + (lines.length - 1) * leading;
}

function roundRect(ctx, x, y, width, height, radius, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
}

function cover(ctx, card, elapsed, accent, secondary, text) {
  const move = Math.sin(elapsed / 1200);
  heading(ctx, card.heading, 227, text, 53);
  rings(ctx, 272, 454, 142, elapsed / 1400, [accent, secondary, "#f7e3ff"]);
  burst(ctx, 274, 449, 168 + move * 13, 135, 14, -.1 + elapsed / 16000, accent);
  ctx.save();
  ctx.translate(272, 459);
  ctx.rotate(-.115);
  ctx.font = `900 112px ${fonts}`;
  ctx.textAlign = "center";
  ctx.fillStyle = ink;
  ctx.fillText(card.value, 0, 30, 310);
  ctx.restore();
  star(ctx, 96, 593, 15, elapsed / 4500, secondary);
  star(ctx, 462, 321, 17, -elapsed / 4000, accent);
  if (card.byline) {
    ctx.fillStyle = text;
    fit(ctx, card.byline, 430, 38, 17);
    ctx.fillText(card.byline, 55, 699, 430);
  }
}

function picks(ctx, card, accent, secondary) {
  for (const [index, item] of card.entries.entries()) {
    const y = 318 + index * 202;
    ctx.save();
    ctx.translate(266, y + 85);
    ctx.rotate(index ? .027 : -.038);
    roundRect(ctx, -215, -89, 428, 175, 14, ink);
    roundRect(ctx, -222, -96, 428, 175, 14, index ? secondary : "#f9f2ec");
    ctx.fillStyle = ink;
    ctx.font = `800 15px ${mono}`;
    ctx.fillText(`0${index + 1}`, -202, -65);
    star(ctx, 173, -65, 12, index * .3, accent);
    let lines;
    let size;
    for (size = 29; size >= 20; size--) {
      ctx.font = `800 ${size}px ${regular}`;
      lines = wrap(ctx, item.title, 376, 4);
      if (!lines.at(-1)?.endsWith("…")) break;
    }
    for (const [line, value] of lines.entries()) ctx.fillText(value, -202, -30 + line * (size + 4), 376);
    ctx.restore();
  }
}

function publicationConfetti(ctx, elapsed) {
  const phase = (elapsed % 2100) / 1000;
  const colors = ["#732de8", "#f9389a", "#ff8e26", "#faf1ff"];
  ctx.save();
  ctx.globalAlpha = .26;
  burst(ctx, 271, 379, 195 + 20 * Math.sin(elapsed / 470), 141, 13, elapsed / 3800, "#ff8dc5");
  ctx.globalAlpha = .86;
  star(ctx, 86, 315, 27 + 6 * Math.sin(elapsed / 190), -elapsed / 900, colors[0]);
  star(ctx, 454, 272, 21 + 5 * Math.cos(elapsed / 240), elapsed / 950, colors[1]);
  star(ctx, 468, 486, 26 + 5 * Math.sin(elapsed / 230), elapsed / 700, colors[0]);

  for (let piece = 0; piece < 48; piece++) {
    const time = phase - (piece % 6) * .075;
    if (time < 0 || time > 1.65) continue;
    const side = piece % 2;
    const vx = (side ? 1 : -1) * (51 + (piece * 47) % 147);
    const vy = -52 - (piece * 37) % 163;
    const x = 268 + vx * time;
    const y = 405 + vy * time + 90 * time ** 2;
    ctx.save();
    ctx.globalAlpha = .88 * Math.min(1, time * 6, (1.65 - time) * 4);
    ctx.translate(x, y);
    ctx.rotate(piece + time * (side ? 6 : -6));
    ctx.fillStyle = colors[piece % colors.length];
    ctx.fillRect(-3, -6, 6 + piece % 5, 10 + piece % 8);
    ctx.restore();
  }
  ctx.restore();
}

function stats(ctx, card, lastHeading, accent, secondary, text, elapsed) {
  const [[value, units], ...other] = card.rows;
  const celebration = card.id === "output";
  const y = celebration ? Math.max(469, lastHeading + 214) : Math.max(418, lastHeading + 158);
  ctx.fillStyle = accent;
  if (celebration) {
    ctx.save();
    const rise = easing(elapsed / 730);
    const scale = .65 + .35 * rise + .13 * Math.sin(rise * Math.PI);
    ctx.translate(267, y + 20 * (1 - rise));
    ctx.scale(scale, scale);
    ctx.textAlign = "center";
    fit(ctx, value, 421, 229, 30, 900);
    ctx.fillStyle = "#a874ff";
    ctx.fillText(value, 7, 9, 423);
    ctx.fillStyle = accent;
    ctx.fillText(value, 0, 0, 423);
    ctx.restore();
  } else {
    fit(ctx, value, 435, card.style === "comparison" ? 111 : 132, 30, 900);
    ctx.fillText(value, 47, y, 440);
  }
  ctx.font = `800 26px ${regular}`;
  const lines = wrap(ctx, units, 423, 2);
  for (const [line, label] of lines.entries()) ctx.fillText(label, 54, y + 43 + line * 27, 423);

  for (const [index, [number, label]] of other.entries()) {
    const rowY = y + 114 + (lines.length - 1) * 24 + index * 54;
    ctx.globalAlpha *= .52;
    ctx.fillStyle = text;
    ctx.fillRect(54, rowY - 30, 426, 1);
    ctx.globalAlpha /= .52;
    ctx.fillStyle = accent;
    fit(ctx, number, 143, 25, 16, 850, regular);
    ctx.fillText(number, 55, rowY, 139);
    ctx.fillStyle = text;
    const labelSize = fit(ctx, label, 270, 21, 14, 700, regular);
    ctx.fillText(label, 202, rowY - (21 - labelSize) / 2, 275);
  }
  if (card.assumption) {
    ctx.fillStyle = text;
    ctx.font = `700 17px ${regular}`;
    const assumptionY = y + 157 + (lines.length - 1) * 24;
    ctx.fillText(card.assumption, 55, assumptionY, 395);
    star(ctx, 459, assumptionY + 25, 16, .32, secondary);
  }
}

function humorRows(ctx, rows, lastHeading, accent, text) {
  const start = Math.max(lastHeading + 88, 366);
  for (const [index, [answer, label]] of rows.entries()) {
    const y = start + index * 88;
    ctx.fillStyle = text;
    fit(ctx, label, 420, 20, 15, 750, regular);
    ctx.fillText(label, 54, y, 420);
    ctx.fillStyle = accent;
    const { size, lines } = splitHeading(ctx, answer, { width: 425, start: 32 });
    ctx.font = `900 ${size}px ${fonts}`;
    for (const [line, copy] of lines.entries()) ctx.fillText(copy, 54, y + 30 + line * size * .87, 425);
    if (index < rows.length - 1) {
      ctx.save();
      ctx.globalAlpha *= .36;
      ctx.fillStyle = text;
      ctx.fillRect(54, y + 66, 426, 1);
      ctx.restore();
    }
  }
}

function storySticker(ctx, message, { reveal, y, angle, color }) {
  if (!reveal) return;
  ctx.save();
  ctx.globalAlpha = reveal;
  ctx.translate(267, y + (1 - reveal) * 14);
  ctx.rotate(angle);
  roundRect(ctx, -210, -25, 430, 59, 9, ink);
  roundRect(ctx, -215, -30, 430, 59, 9, color);
  ctx.fillStyle = ink;
  ctx.font = `850 19px ${regular}`;
  const lines = wrap(ctx, message, 393, 2);
  const baseline = lines.length === 1 ? 7 : -4;
  for (const [index, line] of lines.entries()) ctx.fillText(line, -200, baseline + index * 21, 398);
  ctx.restore();
}

export function drawStory(canvas, card, elapsed, { index, length, year }) {
  const ctx = canvas.getContext("2d");
  const [base, accent, secondary, text, ornament] = themes[card.theme];
  ctx.setTransform(canvas.width / 540, 0, 0, canvas.height / 960, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 540, 960);
  ctx.fillStyle = ink;
  ctx.fillRect(0, 0, 540, 88);
  ctx.fillRect(0, 866, 540, 94);
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  ctx.save();
  ctx.globalAlpha = .25;
  dots(ctx, 34, 178, 475, 618, 12, accent);
  if (ornament === 0) rings(ctx, 460, 362, 100, elapsed / 2600, [secondary, accent]);
  if (ornament === 1) burst(ctx, 489, 329, 125, 75, 12, elapsed / 8600, secondary);
  if (ornament === 2) {
    ctx.translate(467, 406);
    ctx.rotate(-.45 + Math.sin(elapsed / 1350) * .09);
    ctx.strokeStyle = secondary;
    ctx.lineWidth = 6;
    for (let i = 0; i < 6; i++) ctx.strokeRect(-24 + i * 10, -122 + i * 8, 181, 275);
  }
  ctx.restore();
  if (card.id === "output") publicationConfetti(ctx, elapsed);

  ctx.fillStyle = text;
  ctx.font = `bold 15px ${mono}`;
  ctx.fillText("ACADEMY UNWRAPPED", 54, 133);
  ctx.textAlign = "right";
  ctx.fillText(card.language.toUpperCase(), 484, 133);
  ctx.textAlign = "left";
  ctx.fillRect(53, 153, 432, 2);

  const rise = easing(elapsed / 560);
  ctx.save();
  ctx.globalAlpha = .3 + .7 * rise;
  ctx.translate(0, (1 - rise) * 25);
  if (card.style === "cover") {
    cover(ctx, card, elapsed, accent, secondary, text);
  } else {
    const lastHeading = heading(ctx, card.heading, 235, text, card.style === "comparison" ? 44 : 53);
    if (card.style === "picks") picks(ctx, card, accent, secondary);
    else if (card.style === "humor") humorRows(ctx, card.rows, lastHeading, accent, text);
    else if (card.style === "level") {
      const { size, lines } = splitHeading(ctx, card.value, { start: 86, width: 424, limit: 3 });
      const top = Math.max(lastHeading + 119, 457 - (lines.length - 1) * size * .39);
      ctx.font = `900 ${size}px ${fonts}`;
      for (const [index, line] of lines.entries()) {
        const y = top + index * size * .96;
        ctx.fillStyle = secondary;
        ctx.fillText(line, 59, y + 5, 424);
        ctx.fillStyle = accent;
        ctx.fillText(line, 54, y, 424);
      }
    } else stats(ctx, card, lastHeading, accent, secondary, text, elapsed);
  }
  ctx.restore();

  if (card.aside) {
    storySticker(ctx, card.aside, { reveal: easing((elapsed - 570) / 490), y: 680, angle: -.045, color: "#e8c6ff" });
  }
  if (card.kicker) {
    storySticker(ctx, card.kicker, {
      reveal: easing((elapsed - 300) / 490), y: 774, angle: index % 2 === 0 ? -.024 : .026, color: "#f7ef93",
    });
  }
  ctx.fillStyle = text;
  ctx.font = `bold 14px ${mono}`;
  ctx.fillText(`${String(index + 1).padStart(2, "0")} / ${String(length).padStart(2, "0")}`, 54, 828);
  ctx.textAlign = "right";
  ctx.fillText(String(year), 483, 828);
  ctx.textAlign = "left";
  ctx.globalAlpha = .35;
  ctx.fillRect(54, 844, 430, 2);
  ctx.globalAlpha = 1;
  ctx.fillStyle = accent;
  ctx.fillRect(54, 844, 430 * (index + rise) / length, 2);
}
