import { deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const outDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../appPackage");

function crc32(buffer) {
  let crc = ~0;
  for (const byte of buffer) {
    crc ^= byte;
    for (let i = 0; i < 8; i += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return ~crc >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])));
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function png(size, paint) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    const row = y * (size * 4 + 1);
    raw[row] = 0;
    for (let x = 0; x < size; x += 1) {
      const [r, g, b, a] = paint(x, y, size);
      const i = row + 1 + x * 4;
      raw[i] = r;
      raw[i + 1] = g;
      raw[i + 2] = b;
      raw[i + 3] = a;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function colorIcon(x, y, size) {
  const inset = Math.floor(size * 0.18);
  const inSquare = x >= inset && x < size - inset && y >= inset && y < size - inset;
  if (inSquare) return [232, 241, 248, 255];
  return [13, 37, 58, 255];
}

function outlineIcon(x, y, size) {
  const inset = Math.floor(size * 0.18);
  const border = Math.max(1, Math.floor(size * 0.08));
  const inSquare = x >= inset && x < size - inset && y >= inset && y < size - inset;
  const onBorder =
    inSquare &&
    (x < inset + border || x >= size - inset - border || y < inset + border || y >= size - inset - border);
  return onBorder ? [255, 255, 255, 255] : [0, 0, 0, 0];
}

writeFileSync(path.join(outDir, "color.png"), png(192, colorIcon));
writeFileSync(path.join(outDir, "outline.png"), png(32, outlineIcon));
console.log("Wrote color.png and outline.png");
