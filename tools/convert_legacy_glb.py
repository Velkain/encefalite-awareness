#!/usr/bin/env python3
"""Convert a legacy Sketchfab GLB using KHR_materials_pbrSpecularGlossiness
into a modern glTF 2.0 metallic/roughness material while preserving geometry,
embedded base-color texture and normal texture.

No third-party dependencies are required.
"""
from __future__ import annotations

import argparse
import json
import struct
from pathlib import Path

JSON_CHUNK = 0x4E4F534A
BIN_CHUNK = 0x004E4942


def pad4(data: bytes, fill: bytes) -> bytes:
    remainder = len(data) % 4
    if not remainder:
        return data
    return data + fill * (4 - remainder)


def convert(src: Path, dst: Path) -> None:
    raw = src.read_bytes()
    if len(raw) < 20:
        raise ValueError('Arquivo GLB inválido ou incompleto.')

    magic, version, total_length = struct.unpack_from('<III', raw, 0)
    if magic != 0x46546C67 or version != 2 or total_length != len(raw):
        raise ValueError('Esperado GLB glTF 2.0 válido.')

    offset = 12
    json_chunk = None
    bin_chunk = b''
    while offset < len(raw):
        chunk_length, chunk_type = struct.unpack_from('<II', raw, offset)
        offset += 8
        chunk = raw[offset:offset + chunk_length]
        offset += chunk_length
        if chunk_type == JSON_CHUNK:
            json_chunk = chunk
        elif chunk_type == BIN_CHUNK:
            bin_chunk = chunk

    if json_chunk is None:
        raise ValueError('GLB sem chunk JSON.')

    doc = json.loads(json_chunk.decode('utf-8').rstrip(' \t\r\n\0'))
    converted = 0

    for material in doc.get('materials', []):
        extensions = material.get('extensions') or {}
        legacy = extensions.pop('KHR_materials_pbrSpecularGlossiness', None)
        if legacy is None:
            continue

        pbr = material.setdefault('pbrMetallicRoughness', {})
        diffuse_factor = legacy.get('diffuseFactor', [1.0, 1.0, 1.0, 1.0])
        pbr['baseColorFactor'] = diffuse_factor
        if 'diffuseTexture' in legacy:
            pbr['baseColorTexture'] = legacy['diffuseTexture']

        # Cérebro/tecido não é metálico. O mapa spec/gloss antigo fica sem uso;
        # a textura difusa e o normal map são preservados integralmente.
        pbr['metallicFactor'] = 0.0
        pbr['roughnessFactor'] = 0.58

        if extensions:
            material['extensions'] = extensions
        else:
            material.pop('extensions', None)
        converted += 1

    for key in ('extensionsUsed', 'extensionsRequired'):
        values = [v for v in doc.get(key, []) if v != 'KHR_materials_pbrSpecularGlossiness']
        if values:
            doc[key] = values
        else:
            doc.pop(key, None)

    asset = doc.setdefault('asset', {})
    extras = asset.setdefault('extras', {})
    extras['webConversion'] = {
        'from': 'KHR_materials_pbrSpecularGlossiness',
        'to': 'pbrMetallicRoughness',
        'materialsConverted': converted,
        'geometryChanged': False,
        'baseColorTextureChanged': False,
        'normalTextureChanged': False,
        'note': 'Conversão de compatibilidade para Three.js moderno.'
    }

    encoded_json = json.dumps(doc, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
    encoded_json = pad4(encoded_json, b' ')
    bin_chunk = pad4(bin_chunk, b'\0')

    chunks = [struct.pack('<II', len(encoded_json), JSON_CHUNK) + encoded_json]
    if bin_chunk:
        chunks.append(struct.pack('<II', len(bin_chunk), BIN_CHUNK) + bin_chunk)
    body = b''.join(chunks)
    header = struct.pack('<III', 0x46546C67, 2, 12 + len(body))
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_bytes(header + body)
    print(f'Convertidos {converted} material(is): {src} -> {dst}')


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument('src', type=Path)
    parser.add_argument('dst', type=Path)
    args = parser.parse_args()
    convert(args.src, args.dst)


if __name__ == '__main__':
    main()
