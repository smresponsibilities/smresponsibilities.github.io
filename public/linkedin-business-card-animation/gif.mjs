// Build a global 256-colour table from both faces, reserving index zero for the background.
export function palette(images, background) {
  const sample = document.createElement('canvas');
  sample.width = 120;
  sample.height = 75;
  const ctx = sample.getContext('2d', { willReadFrequently: true });
  const bins = new Map();
  for (const image of images) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, sample.width, sample.height);
    ctx.drawImage(image, 0, 0, sample.width, sample.height);
    const { data } = ctx.getImageData(0, 0, sample.width, sample.height);
    for (let offset = 0; offset < data.length; offset += 4) {
      const r = data[offset], g = data[offset + 1], b = data[offset + 2];
      const key = (r >> 3) * 1024 + (g >> 3) * 32 + (b >> 3);
      const bin = bins.get(key) ?? [0, 0, 0, 0];
      bin[0] += r;
      bin[1] += g;
      bin[2] += b;
      bin[3]++;
      bins.set(key, bin);
    }
  }

  const colours = Array.from(bins.values(), ([r, g, b, count]) => [r / count, g / count, b / count, count]);
  const boxes = [colours];
  while (boxes.length < 255) {
    let best = -1;
    let score = -1;
    let axis = 0;
    for (const [index, box] of boxes.entries()) {
      if (box.length < 2) continue;
      const widths = [0, 1, 2].map(channel => {
        const samples = box.map(colour => colour[channel]);
        return Math.max(...samples) - Math.min(...samples);
      });
      const maxWidth = Math.max(...widths);
      const weight = box.reduce((sum, colour) => sum + colour[3], 0);
      const candidate = maxWidth * Math.sqrt(weight);
      if (candidate > score) {
        best = index;
        score = candidate;
        axis = widths.indexOf(maxWidth);
      }
    }
    if (best < 0) break;
    const box = boxes.splice(best, 1)[0].sort((a, b) => a[axis] - b[axis]);
    const total = box.reduce((sum, colour) => sum + colour[3], 0);
    let count = 0;
    let cut = 0;
    while (cut < box.length - 1 && count < total / 2) count += box[cut++][3];
    boxes.push(box.slice(0, cut), box.slice(cut));
  }

  const table = [background.match(/[0-9a-f]{2}/gi).map(value => Number.parseInt(value, 16))];
  for (const box of boxes) {
    const total = box.reduce((sum, colour) => sum + colour[3], 0);
    table.push([0, 1, 2].map(channel =>
      Math.round(box.reduce((sum, colour) => sum + colour[channel] * colour[3], 0) / total)));
  }
  while (table.length < 256) table.push(table[0]);
  return table;
}

export function quantizer(table, transparent = false) {
  const cache = new Int16Array(32768);
  cache.fill(-1);
  const [backgroundR, backgroundG, backgroundB] = table[0];
  return rgba => {
    const indexed = new Uint8Array(rgba.length / 4);
    for (let i = 0, j = 0; i < rgba.length; i += 4, j++) {
      const r = rgba[i], g = rgba[i + 1], b = rgba[i + 2];
      if (transparent ? rgba[i+3] < 128 : r === backgroundR && g === backgroundG && b === backgroundB) continue;
      const key = (r >> 3) * 1024 + (g >> 3) * 32 + (b >> 3);
      if (cache[key] < 0) {
        let best = Infinity;
        for (const [index, [red, green, blue]] of table.entries()) {
          if (transparent && index === 0) continue;
          const distance = (red - r) ** 2 + (green - g) ** 2 + (blue - b) ** 2;
          if (distance < best) {
            best = distance;
            cache[key] = index;
          }
        }
      }
      indexed[j] = cache[key];
    }
    return indexed;
  };
}

// Clear the dictionary before the LZW stream would require a tenth bit.
function lzw(indices) {
  const bytes = [];
  const dictionary = new Map();
  let bits = 0;
  let accumulator = 0;
  let next = 258;
  const write = value => {
    accumulator |= value << bits;
    bits += 9;
    while (bits >= 8) {
      bytes.push(accumulator & 255);
      accumulator >>>= 8;
      bits -= 8;
    }
  };

  write(256);
  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const value = indices[i];
    const key = prefix * 256 + value;
    const code = next < 510 ? dictionary.get(key) : undefined;
    if (code !== undefined) {
      prefix = code;
      continue;
    }
    write(prefix);
    if (next < 510) dictionary.set(key, next++);
    else {
      write(256);
      dictionary.clear();
      next = 258;
    }
    prefix = value;
  }
  write(prefix);
  write(257);
  if (bits) bytes.push(accumulator & 255);
  return Uint8Array.from(bytes);
}

export function encoder(width, height, table, transparent = false) {
  const parts = [];
  const bytes = (...values) => parts.push(Uint8Array.from(values));
  const littleEndian = value => [value & 255, value >> 8 & 255];
  const text = value => parts.push(new TextEncoder().encode(value));

  text('GIF89a');
  bytes(...littleEndian(width), ...littleEndian(height), 0xf7, 0, 0);
  parts.push(Uint8Array.from(table.flat()));
  bytes(0x21, 0xff, 11);
  text('NETSCAPE2.0');
  bytes(3, 1, 0, 0, 0);

  return {
    frame(indices, delay) {
      bytes(0x21, 0xf9, 4, transparent ? 9 : 4, ...littleEndian(delay), 0, 0);
      bytes(0x2c, 0, 0, 0, 0, ...littleEndian(width), ...littleEndian(height), 0, 8);
      const compressed = lzw(indices);
      for (let i = 0; i < compressed.length; i += 255) {
        bytes(Math.min(255, compressed.length - i));
        parts.push(compressed.subarray(i, i + 255));
      }
      bytes(0);
    },
    finish() {
      bytes(0x3b);
      return new Blob(parts, { type: 'image/gif' });
    }
  };
}
