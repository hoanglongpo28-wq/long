# Python 3 | build.py | Compile local JinSB JavaScript packages
from pathlib import Path
import json
import re
import subprocess

root = Path(__file__).resolve().parent
def load(path):
    return json.loads(path.read_text(encoding="utf-8"))

def dump(path,obj):
    path.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")

def part(name):
    return (root/"modules"/(name+".js")).read_text(encoding="utf-8").rstrip()

def indent(text):
    return "\n".join(("  "+ln).rstrip() for ln in text.splitlines()).strip()

def compile_scripts():
    specs=load(root/"modules/spec.json")
    for name,spec in specs.items():
        folder=root/"tweaks"/name
        folder.mkdir(exist_ok=True)
        meta={k:spec[k] for k in ("id","name","description","prefs")}
        meta.update(version=spec.get("version","1.0.0"),section="SpringBoard")
        dump(folder/"package.json",meta)
        js=part("base")
        js=js.replace("@TITLE@",meta["name"])
        js=js.replace("@PERIOD@",str(spec.get("period",4)))
        helpers="\n".join(part(n) for n in ("lunar","motion","overlay") if spec.get(n))
        js=js.replace("// @HELPERS@",indent(helpers.replace("@KEY@",spec["id"].split("vn.long.")[1])))
        js=js.replace("// @MODULE@",indent(part(name)))
        watch=spec.get("watch",[])
        events=part("events").replace("@WATCH@",json.dumps(watch)) if watch else ""
        js=js.replace("// @EVENTS@",indent(events))
        assert not re.search(r"@[A-Z]+@",js)
        js="\n".join(s.rstrip() for s in js.splitlines())+"\n"
        (folder/"tweak.js").write_text(js,encoding="utf-8")

compile_scripts()
source = load(root/"source.json")
links = load(root/"mapping.json")
assert set(links)=={d.name for d in (root/"tweaks").iterdir() if d.is_dir()}
source["packages"] = []
ids = set()
for directory in sorted((root/"tweaks").iterdir()):
    if not directory.is_dir(): continue
    package = load(directory/"package.json")
    assert re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9._-]{0,99}", package["id"])
    assert package["id"] not in ids
    ids.add(package["id"])
    script = directory/"tweak.js"
    subprocess.run(["node", "--check", str(script)], check=True)
    package["script"] = script.read_text(encoding="utf-8")
    keys = set()
    for p in package["prefs"]:
        assert p["title"] and p["kind"] in ("slider", "switch", "note")
        if p["kind"] == "note":
            continue
        assert p["key"] not in keys
        keys.add(p["key"])
        if p["kind"] == "slider":
            assert p["min"] <= p["default"] <= p["max"]
        else:
            assert isinstance(p["default"], bool)
    source["packages"].append(package)
assert len(ids) == len(links)
(root/"repo.json").write_text(json.dumps(source, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
print(f"Built {len(ids)} standalone JinSB scripts.")
