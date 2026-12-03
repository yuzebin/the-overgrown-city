#!/usr/bin/env python3
"""Unpack WeChat .wxapkg packages. Usage: unwxapkg.py <pkg> <outdir>"""
import sys, struct, os

def unpack(path, outdir):
    data = open(path, 'rb').read()
    # XOR 0x66 only applies to the first 1024 bytes; index may extend beyond
    head = bytearray(b ^ 0x66 for b in bytearray(data[:1024])) + bytearray(data[1024:])
    if not (head[0] == 0xBE and head[13] == 0xED):
        head = bytearray(data)
        if not (head[0] == 0xBE and head[13] == 0xED):
            return f"SKIP {path}: magic mismatch"
    idx_len, body_len = struct.unpack('>II', bytes(head[5:13]))
    file_count = struct.unpack('>I', bytes(head[14:18]))[0]
    pos = 18
    files = []
    for _ in range(file_count):
        name_len = struct.unpack('>I', bytes(head[pos:pos+4]))[0]; pos += 4
        name = bytes(head[pos:pos+name_len]).decode('utf-8', 'replace'); pos += name_len
        off, size = struct.unpack('>II', bytes(head[pos:pos+8])); pos += 8
        files.append((name, off, size))
    os.makedirs(outdir, exist_ok=True)
    for name, off, size in files:
        dest = os.path.join(outdir, name.lstrip('/'))
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        with open(dest, 'wb') as f:
            f.write(data[off:off+size])
    return f"OK {os.path.basename(path)}: {file_count} files"

if __name__ == '__main__':
    print(unpack(sys.argv[1], sys.argv[2]))
