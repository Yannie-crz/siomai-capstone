#!/usr/bin/env python3
# fetch a PlantUML diagram from plantuml.com by encoding the .puml source
import sys, zlib, urllib.request, os

def encode6bit(b):
    if b < 10:
        return chr(48 + b)
    b -= 10
    if b < 26:
        return chr(65 + b)
    b -= 26
    if b < 26:
        return chr(97 + b)
    b -= 26
    if b == 0:
        return '-'
    if b == 1:
        return '_'
    return '?'

def append3bytes(b1, b2, b3):
    c1 = b1 >> 2
    c2 = ((b1 & 0x3) << 4) | (b2 >> 4)
    c3 = ((b2 & 0xF) << 2) | (b3 >> 6)
    c4 = b3 & 0x3F
    return encode6bit(c1) + encode6bit(c2) + encode6bit(c3) + encode6bit(c4)

def plantuml_encode(text):
    data = text.encode('utf-8')
    compressor = zlib.compressobj(level=9, wbits=-15)
    compressed = compressor.compress(data) + compressor.flush()
    out = []
    for i in range(0, len(compressed), 3):
        b1 = compressed[i]
        b2 = compressed[i+1] if i+1 < len(compressed) else 0
        b3 = compressed[i+2] if i+2 < len(compressed) else 0
        out.append(append3bytes(b1, b2, b3))
    return ''.join(out)

def fetch_png_from_plantuml(encoded, outpath):
    url = 'https://www.plantuml.com/plantuml/png/' + encoded
    print('Fetching:', url)
    try:
        with urllib.request.urlopen(url) as resp:
            if resp.status != 200:
                print('HTTP', resp.status)
                return False
            data = resp.read()
            with open(outpath, 'wb') as f:
                f.write(data)
        print('Saved PNG to', outpath)
        return True
    except Exception as e:
        print('Error fetching:', e)
        return False

def fetch_png_via_kroki(text, outpath):
    # Kroki accepts raw PlantUML text via POST and returns image bytes
    url = 'https://kroki.io/plantuml/png'
    print('Attempting Kroki render via:', url)
    try:
        req = urllib.request.Request(url, data=text.encode('utf-8'), headers={'Content-Type':'text/plain'}, method='POST')
        with urllib.request.urlopen(req) as resp:
            if resp.status != 200:
                print('Kroki HTTP', resp.status)
                return False
            data = resp.read()
            with open(outpath, 'wb') as f:
                f.write(data)
        print('Saved PNG to', outpath, '(via Kroki)')
        return True
    except Exception as e:
        print('Kroki render error:', e)
        return False

def main():
    if len(sys.argv) < 3:
        print('Usage: render_plantuml_fetch.py <input.puml> <output.png>')
        sys.exit(2)
    inp = sys.argv[1]
    out = sys.argv[2]
    if not os.path.exists(inp):
        print('Input not found:', inp)
        sys.exit(2)
    with open(inp, 'r', encoding='utf-8') as f:
        txt = f.read()
    encoded = plantuml_encode(txt)
    ok = fetch_png_from_plantuml(encoded, out)
    if not ok:
        # fallback to Kroki POST if plantuml.com is blocked or returns an error
        ok2 = fetch_png_via_kroki(txt, out)
        if not ok2:
            print('Both PlantUML and Kroki render attempts failed')
            sys.exit(1)

if __name__ == '__main__':
    main()
