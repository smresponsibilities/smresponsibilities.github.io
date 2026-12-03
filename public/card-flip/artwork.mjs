export function makeSample(back) {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 600;
  const context = canvas.getContext('2d');
  const accent = back ? '#90dfbc' : '#c6addd';
  context.fillStyle = back ? '#183838' : '#28253f';
  context.fillRect(0, 0, 960, 600);
  context.strokeStyle = accent;
  context.lineWidth = 2;
  context.beginPath();
  context.roundRect(28, 28, 904, 544, 28);
  context.stroke();
  context.beginPath();
  context.moveTo(70, 139);
  context.lineTo(890, 139);
  context.stroke();
  context.fillStyle = accent;
  context.font = 'bold 24px system-ui';
  context.fillText(back ? '02  /  REVERSE' : '01  /  FRONT', 70, 108);
  context.fillStyle = '#fff5e1';
  context.font = 'bold 83px system-ui';
  context.fillText(back ? 'Studio Notes' : 'Avery Park', 67, 332);
  context.font = '34px system-ui';
  context.fillText(back ? 'Tools, sketches and small experiments.' : 'Design engineer  /  Sample card', 72, 407);
  return canvas;
}

export function guessCrop(image) {
  const originalWidth = image.width;
  const originalHeight = image.height;
  const scale = Math.min(1, 360 / Math.max(originalWidth, originalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(originalWidth * scale);
  canvas.height = Math.round(originalHeight * scale);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const { width, height } = canvas;
  if (width < 30 || height < 30) return null;
  ctx.drawImage(image, 0, 0, width, height);
  const { data } = ctx.getImageData(0, 0, width, height);
  const color = (x, y) => (x + y * width) * 4;
  const distance = (a, b) => Math.max(
    Math.abs(data[a] - data[b]), Math.abs(data[a + 1] - data[b + 1]),
    Math.abs(data[a + 2] - data[b + 2]), Math.abs(data[a + 3] - data[b + 3])
  );
  const bands = [];
  let firstRow = -1;
  let lastRow = -1;
  let lefts = [];
  let rights = [];
  const minSpan = width * .52;
  const finish = () => {
    if (lefts.length >= Math.max(15, height * .12)) bands.push({ firstRow, lastRow, lefts, rights });
    firstRow = -1;
    lastRow = -1;
    lefts = [];
    rights = [];
  };
  for (let y = 1; y < height - 1; y++) {
    const a = color(0, y);
    const b = color(width - 1, y);
    let left = width;
    let right = -1;
    let count = 0;
    if (distance(a, b) < 15) {
      for (let x = 2; x < width - 2; x++) {
        const point = color(x, y);
        if (distance(point, a) <= 6 || distance(point, b) <= 6) continue;
        left = Math.min(left, x);
        right = x;
        count++;
      }
    }
    if (count < minSpan || right - left < minSpan) {
      if (lastRow !== -1 && y - lastRow > 3) finish();
      continue;
    }
    if (firstRow < 0) firstRow = y;
    lastRow = y;
    lefts.push(left);
    rights.push(right);
  }
  finish();
  bands.sort((a, b) => b.lefts.length - a.lefts.length);
  const band = bands[0];
  if (!band || (bands[1] && bands[1].lefts.length > band.lefts.length * .65)) return null;
  const percentile = (values, fraction) => values.sort((a, b) => a - b)[Math.floor((values.length - 1) * fraction)];
  const left = percentile(band.lefts, .1);
  const right = percentile(band.rights, .9);
  const bodyWidth = right - left + 1;
  const bodyHeight = band.lastRow - band.firstRow + 1;
  const aspect = bodyWidth / bodyHeight;
  const drift = Math.max(percentile(band.lefts, .9) - left, right - percentile(band.rights, .1));
  if (drift > width * .06 || aspect < .85 || aspect > 3.2 || left < 3 || right >= width - 3) return null;
  if (band.firstRow <= 2 || band.lastRow >= height - 3 || bodyHeight > height * .94) return null;
  return [Math.max(0, left - 2) / width, Math.max(0, band.firstRow - 2) / height,
    Math.max(0, width - right - 3) / width, Math.max(0, height - band.lastRow - 3) / height];
}

export function cropRect(image, [left, top, right, bottom]) {
  const { width, height } = image;
  return [left * width, top * height, (1 - left - right) * width, (1 - top - bottom) * height];
}

export function prepareFaces(sides, radius) {
  const rectangles = sides.map(({ image, crop }) => cropRect(image, crop));
  const [, , firstWidth, firstHeight] = rectangles[0];
  const ratio = firstWidth / firstHeight;
  const width = Math.round(Math.min(1080, 1080 * ratio));
  const height = Math.round(Math.min(1080, 1080 / ratio));
  return sides.map(({ image }, index) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.beginPath();
    ctx.roundRect(0, 0, width, height, Math.min(width, height) * radius / 100);
    ctx.clip();
    const rect = rectangles[index];
    const scale = Math.min(width / rect[2], height / rect[3]);
    const drawnWidth = rect[2] * scale;
    const drawnHeight = rect[3] * scale;
    ctx.fillStyle = '#181b23';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(image, ...rect, (width - drawnWidth) / 2, (height - drawnHeight) / 2, drawnWidth, drawnHeight);
    return canvas;
  });
}

export function angleAt(time, settings) {
  const half = settings.duration / 2;
  const t = time % settings.duration;
  const local = t % half;
  const hold = Math.min(settings.hold, half - .35);
  const fraction = Math.max(0, (local - hold) / (half - hold));
  const eased = fraction * fraction * (3 - 2 * fraction);
  return (settings.motion === 'spin' ? t / settings.duration * Math.PI * 2
    : Math.PI * (Math.floor(t / half) + eased)) + (settings.startingSide ? Math.PI : 0);
}

export function paint(ctx, width, height, time, frames, settings) {
  ctx.fillStyle = settings.background;
  ctx.fillRect(0, 0, width, height);
  const angle = angleAt(time, settings) * settings.direction;
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  const side = cosine < 0 ? 1 : 0;
  const face = frames[side];
  const ratio = face.width / face.height;
  const cardWidth = Math.min(width * settings.size / 100, height * .73 * ratio);
  const cardHeight = cardWidth / ratio;
  const projected = Math.abs(cosine);
  if (settings.shadow) {
    ctx.fillStyle = '#0003';
    ctx.beginPath();
    ctx.ellipse(width / 2, height / 2 + cardHeight / 2 + height * .015,
      cardWidth * (.14 + .26 * projected), height * .009, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (projected < .007) {
    ctx.fillStyle = '#88838e';
    ctx.fillRect(width / 2 - width * .0015, (height - cardHeight) / 2, width * .003, cardHeight);
    return side;
  }
  const depth = sine * (side ? -1 : 1) * settings.perspective / 100;
  const strips = 112;
  for (let i = 0; i < strips; i++) {
    const a = i / strips - .5;
    const b = (i + 1) / strips - .5;
    const leftScale = 1 / (1 - a * depth * .43);
    const rightScale = 1 / (1 - b * depth * .43);
    const scale = (leftScale + rightScale) / 2;
    const left = width / 2 + a * cardWidth * projected * leftScale;
    const right = width / 2 + b * cardWidth * projected * rightScale;
    ctx.drawImage(face, i * face.width / strips, 0, face.width / strips, face.height,
      left, (height - cardHeight * scale) / 2, right - left + .45, cardHeight * scale);
  }
  return side;
}
