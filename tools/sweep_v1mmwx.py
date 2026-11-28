#!/usr/bin/env python3
"""V1MMWX variant sweeper v2: password x key-derivation x cipher x layout."""
import sys, hashlib, itertools
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.primitives import padding

pkg = sys.argv[1]
data = open(pkg, 'rb').read()
assert data[:6] == b'V1MMWX'
salt = data[6:22]

passwords = sys.argv[2:]
layouts = {'head22': data[22:1024], 'head38': data[38:1024], 'head6': data[6:1024]}

def keys(pw):
    pwb = pw.encode()
    for it in (1000, 1024, 2048, 4096, 10000):
        yield f'pbkdf2-{it}', hashlib.pbkdf2_hmac('sha256', pwb, salt, it, dklen=32)
    yield 'sha256(pw+salt)', hashlib.sha256(pwb + salt).digest()
    yield 'sha256(salt+pw)', hashlib.sha256(salt + pwb).digest()
    yield 'md5x2(pw+salt)', hashlib.md5(pwb + salt).digest() + hashlib.md5(salt + pwb).digest()

def ok(pt):
    return len(pt) > 14 and pt[0] == 0xBE and pt[13] == 0xED

hits = []
for pw, (lname, enc) in itertools.product(passwords, layouts.items()):
    for kname, key in keys(pw):
        # GCM variants
        for nname, nonce in (('n=enc0', enc[:12]), ('n=zero', b'\0'*12), ('n=salt', salt[:12])):
            try:
                pt = AESGCM(key).decrypt(nonce, enc[12:], None)
                if ok(pt): hits.append((pw, lname, kname, 'GCM', nname))
            except Exception: pass
        # CBC variants
        for ivname, iv in (('iv=zero', b'\0'*16), ('iv=salt', salt), ('iv=enc0', enc[:16])):
            try:
                dec = Cipher(algorithms.AES(key), modes.CBC(iv)).decryptor()
                raw = dec.update(enc[16:]) + dec.finalize()
                if ok(raw): hits.append((pw, lname, kname, 'CBC', ivname))
                unp = padding.PKCS7(128).unpadder()
                pt = unp.update(raw) + unp.finalize()
                if ok(pt): hits.append((pw, lname, kname, 'CBC-pad', ivname))
            except Exception: pass

print('命中:', hits if hits else '无（%d 个组合已扫）' % (len(passwords)*len(layouts)*8*6))
