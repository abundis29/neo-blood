// Simple WASM Text format (.wat) generator in JavaScript for the Web IDE
function wasmToWat(wasmBytes) {
  const bytes = new Uint8Array(wasmBytes);
  if (bytes[0] !== 0x00 || bytes[1] !== 0x61 || bytes[2] !== 0x73 || bytes[3] !== 0x6d) {
    return "(error: invalid wasm magic)";
  }
  
  let wat = "(module\n";
  wat += "  (memory (export \"memory\") 1)\n";
  
  let offset = 8;
  while (offset < bytes.length) {
    const sectionId = bytes[offset++];
    const [sectionLen, nextOffset] = readUleb128(bytes, offset);
    offset = nextOffset;
    const sectionEnd = offset + sectionLen;
    
    if (sectionId === 7) { // Export section
      const [count, p] = readUleb128(bytes, offset);
      offset = p;
      for (let i = 0; i < count; i++) {
        const [nameLen, q] = readUleb128(bytes, offset);
        offset = q;
        const name = new TextDecoder().decode(bytes.subarray(offset, offset + nameLen));
        offset += nameLen;
        const kind = bytes[offset++];
        const [index, r] = readUleb128(bytes, offset);
        offset = r;
        if (kind === 0) {
          wat += `  (export "${name}" (func ${index}))\n`;
        }
      }
    } else if (sectionId === 10) { // Code section
      const [count, p] = readUleb128(bytes, offset);
      offset = p;
      for (let i = 0; i < count; i++) {
        const [bodyLen, q] = readUleb128(bytes, offset);
        offset = q;
        const bodyEnd = offset + bodyLen;
        const [localCount, r] = readUleb128(bytes, offset);
        offset = r;
        
        wat += `  (func $func${i}\n`;
        for (let l = 0; l < localCount; l++) {
          const [numLocals, s] = readUleb128(bytes, offset);
          offset = s;
          const type = bytes[offset++];
          wat += `    (local ${numLocals} i32)\n`;
        }
        
        while (offset < bodyEnd - 1) {
          const op = bytes[offset++];
          if (op === 0x20) {
            const [idx, s] = readUleb128(bytes, offset);
            offset = s;
            wat += `    local.get ${idx}\n`;
          } else if (op === 0x21) {
            const [idx, s] = readUleb128(bytes, offset);
            offset = s;
            wat += `    local.set ${idx}\n`;
          } else if (op === 0x41) {
            const [val, s] = readSleb128(bytes, offset);
            offset = s;
            wat += `    i32.const ${val}\n`;
          } else if (op === 0x6a) { wat += "    i32.add\n"; }
          else if (op === 0x6b) { wat += "    i32.sub\n"; }
          else if (op === 0x6c) { wat += "    i32.mul\n"; }
          else if (op === 0x6d) { wat += "    i32.div_s\n"; }
          else if (op === 0x6f) { wat += "    i32.rem_s\n"; }
          else if (op === 0x46) { wat += "    i32.eq\n"; }
          else if (op === 0x47) { wat += "    i32.ne\n"; }
          else if (op === 0x48) { wat += "    i32.lt_s\n"; }
          else if (op === 0x4a) { wat += "    i32.gt_s\n"; }
          else if (op === 0x4c) { wat += "    i32.le_s\n"; }
          else if (op === 0x4e) { wat += "    i32.ge_s\n"; }
          else if (op === 0x0f) { wat += "    return\n"; }
          else if (op === 0x1a) { wat += "    drop\n"; }
          else if (op === 0x04) { wat += "    if\n"; }
          else if (op === 0x05) { wat += "    else\n"; }
          else if (op === 0x0b) { wat += "    end\n"; }
          else if (op === 0x02) { wat += "    block\n"; }
          else if (op === 0x03) { wat += "    loop\n"; }
          else if (op === 0x0c) {
            const [label, s] = readUleb128(bytes, offset);
            offset = s;
            wat += `    br ${label}\n`;
          } else if (op === 0x0d) {
            const [label, s] = readUleb128(bytes, offset);
            offset = s;
            wat += `    br_if ${label}\n`;
          } else if (op === 0x10) {
            const [fidx, s] = readUleb128(bytes, offset);
            offset = s;
            wat += `    call ${fidx}\n`;
          } else if (op === 0x36) {
            offset += 2;
            wat += `    i32.store\n`;
          } else if (op === 0x28) {
            offset += 2;
            wat += `    i32.load\n`;
          } else {
            wat += `    ;; op 0x${op.toString(16).padStart(2, "0")}\n`;
          }
        }
        offset = bodyEnd;
        wat += "  )\n";
      }
    } else {
      offset = sectionEnd;
    }
  }
  wat += ")\n";
  return wat;
}

function readUleb128(bytes, offset) {
  let result = 0;
  let shift = 0;
  while (true) {
    const byte = bytes[offset++];
    result |= (byte & 0x7f) << shift;
    if (!(byte & 0x80)) break;
    shift += 7;
  }
  return [result, offset];
}

function readSleb128(bytes, offset) {
  let result = 0;
  let shift = 0;
  let byte = 0;
  do {
    byte = bytes[offset++];
    result |= (byte & 0x7f) << shift;
    shift += 7;
  } while (byte & 0x80);
  if ((shift < 32) && (byte & 0x40)) {
    result |= (~0 << shift);
  }
  return [result, offset];
}
