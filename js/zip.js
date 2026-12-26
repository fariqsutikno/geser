// Uncompressed ZIP writer. PNGs are already compressed, so storing them is enough.
const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, byte) => {
  let remainder = byte;
  for (let bit = 0; bit < 8; bit++) remainder = remainder & 1 ? 0xedb88320 ^ (remainder >>> 1) : remainder >>> 1;
  return remainder;
});

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function packFields(fields) {
  const view = new DataView(new ArrayBuffer(fields.reduce((length, [size]) => length + size, 0)));
  let position = 0;
  for (const [size, value] of fields) {
    if (size === 2) view.setUint16(position, value, true);
    else view.setUint32(position, value, true);
    position += size;
  }
  return new Uint8Array(view.buffer);
}

// files: [{ name, bytes }]
function createZip(files) {
  const VERSION = 20;
  const DOS_DATE = 0x21; // 1 January 1980, the ZIP epoch
  const localParts = [];
  const directoryParts = [];
  let offset = 0;
  for (const { name, bytes } of files) {
    const encodedName = new TextEncoder().encode(name);
    const shared = [[2, VERSION], [2, 0], [2, 0], [2, 0], [2, DOS_DATE], [4, crc32(bytes)], [4, bytes.length], [4, bytes.length], [2, encodedName.length], [2, 0]];
    const localHeader = packFields([[4, 0x04034b50], ...shared]);
    localParts.push(localHeader, encodedName, bytes);
    directoryParts.push(packFields([[4, 0x02014b50], [2, VERSION], ...shared, [2, 0], [2, 0], [2, 0], [4, 0], [4, offset]]), encodedName);
    offset += localHeader.length + encodedName.length + bytes.length;
  }
  const directoryLength = directoryParts.reduce((length, part) => length + part.length, 0);
  const ending = packFields([[4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, directoryLength], [4, offset], [2, 0]]);
  return new Blob([...localParts, ...directoryParts, ending], { type: "application/zip" });
}
