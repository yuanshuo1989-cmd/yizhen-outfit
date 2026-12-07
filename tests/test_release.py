from pathlib import Path
import json
import re
import hashlib

ROOT = Path(__file__).resolve().parents[1]

def read(name, root=ROOT):
    return (root / name).read_text(encoding="utf-8")

def function_body(text, name):
    match = re.search(rf"(?:async\s+)?function\s+{re.escape(name)}\s*\([^)]*\)\s*\{{", text)
    assert match, f"missing function: {name}"
    start = match.start()
    brace = text.find("{", match.start())
    depth = 0
    quote = None
    escaped = False
    for i in range(brace, len(text)):
        ch = text[i]
        if quote:
            if escaped:
                escaped = False
            elif ch == "\\":
                escaped = True
            elif ch == quote:
                quote = None
            continue
        if ch in "'\"`":
            quote = ch
        elif ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                return text[start:i + 1]
    raise AssertionError(f"unterminated function: {name}")

version = json.loads(read("version.json"))
assert version["version"] == "2.2.1"
assert version["cacheRevision"] == "2026-12-07-v2.2.1"

html = read("index.html")
app = read("app.bundle.js")
vision = read("vision.js")
sw = read("sw.js")

for text in (html, app, vision, sw):
    assert "2.2.1" in text
assert "readonly aria-readonly=\"true\"" in html
assert "<label>主要颜色<select id=\"colorInput\"" in html
assert "addEventListener('change',syncAutoName)" in app
assert "focusCentralSubject(source)" in vision
assert "if(!profile.ios)" in vision
assert "recognitionSource=focusAnalysis.canvas" in vision
assert "MODEL_RELATIVE='./models/mobileclip2-s0/vision_model.onnx'" in vision

# Persistence and data compatibility must stay identical.
for token in ("DB_NAME='YizhenOutfitDB'", "DB_VERSION=2", "yizhen-weather-v2", "normalizeBackup"):
    assert token in app

# Fingerprints were captured from the v2.1.2 r10 source before this release.
# They keep this packaged test self-contained while proving that the iPhone
# loading chain and unrelated business features were not modified.
expected_vision = {
    "createIOSSession": "072ab17727705ae44691b8881c37986c2454faf7dda110f2255029731c1a27a9",
    "createIOSDirectSession": "95cf08d7ce80093587d571700bcf239c0808e75c72013bfeb5ff4c0c2f194d16",
    "createIOSBufferFallback": "34879615a8670e8e75ed5680addd42c309891da2c0b375eadf7c171a56424dd3",
    "loadIOSShardManifest": "3e003fa0ed5b8a6527b02557a0d4e9c9c92354a8721d74ff032a4b73e3405f9b",
    "fetchIOSShard": "7d371009afe478fce19e2ca2f6e5aa236f6346bcd253a54e787bdf88d5dfeed3",
    "tryCreateIOSShardSession": "e5d57b193d60835987742e601d77f5f4832df528cfa4338f6fa076fd1755a671",
}
expected_app = {
    "fetchWeather": "165df93750076965f23a7c3889d3112aedcd21c1b4ab9188390a2ab663ed965b",
    "cityWeather": "137de416411a3352fb35b062ae36cff15b8a53d122ddfc02132a1e792620c61b",
    "locateWeather": "30ce0088834d300a00fd04e49409b84278b87d5f2f03ce754982979d68df11f4",
    "recommendationScore": "0d1b70e19ab35b3a38a0a626d655c72da3446f341c6b5609905e4fb8a6ed55ab",
    "renderRecommendation": "4d2c6905255babecb5e5ce8c6986100176bd73a86fe7407973a58f8b61210cf2",
    "renderWardrobe": "150aa82a72b7e839a106e44534eeb29fffd37784b42bfb91b4d6e0ed92f417f0",
    "renderHistory": "58562ca2bab6e2aba38aadcad93d02e5dcf5d5f4c5f5a4554b0564ea3b814e1f",
    "normalizeBackup": "66331ca8aa2a5f71adea0c2244168423a037329fe37e19cf44fa51661559c713",
    "bindBackup": "e5f9d97bb3242762d9d60280f0994c574c2d7a9addad9327621b36eed564fc57",
}
for name, expected in expected_vision.items():
    actual = hashlib.sha256(function_body(vision, name).encode()).hexdigest()
    assert actual == expected, f"unexpected iPhone path change: {name}"
for name, expected in expected_app.items():
    actual = hashlib.sha256(function_body(app, name).encode()).hexdigest()
    assert actual == expected, f"unexpected compatibility change: {name}"

print("release-static-tests-ok")
