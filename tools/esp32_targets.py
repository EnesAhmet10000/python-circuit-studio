"""Generate exact ESP32 board targets and revision choices from core 4.0.0."""
from pathlib import Path
import re
import json
import hashlib
import sys

def generate(path):
    text = path.read_text(encoding="utf-8")
    assert hashlib.sha256(text.encode()).hexdigest() == "7f62b00b5ff7a410ef83bc893052cab02e73c7438dbfa53da8d5e0b19a77840c"
    variants = {}
    for key, variant in re.findall(r"^([\w-]+)\.build\.variant=(.*)$",text,re.M):
        variants.setdefault(variant.strip(), []).append(key)
    for key, rev, variant in re.findall(r"^([\w-]+)\.menu\.Revision\.([\w-]+)\.build\.variant=(.*)$",text,re.M):
        variants.setdefault(variant.strip(), []).append(key + ":Revision=" + rev)
    assert len(variants)==418 and sum(map(len,variants.values()))==432
    file = Path("circuitflow/web/controllers.js")
    original = file.read_text("utf8")
    start = original.index("  const espTargets = {\n")+len("  const espTargets = {\n")
    end = original.index("  }; // end espTargets",start)
    table = "".join("    " + json.dumps(k) + ":" + json.dumps(v,separators=(',', ':')) + ",\n" for k,v in sorted(variants.items()))
    file.write_bytes((original[:start]+table+original[end:]).encode("utf8"))

if __name__ == "__main__":
    generate(Path(sys.argv[1]))
