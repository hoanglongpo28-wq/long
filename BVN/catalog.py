# Python 3 | catalog.py | Build a read-only BVN package crosswalk from the APT index
from pathlib import Path
import bz2,sys,hashlib,re,csv,json
from collections import Counter,defaultdict

root=Path(__file__).resolve().parent
index=Path(sys.argv[1]).read_bytes()
release=hashlib.sha256(index).hexdigest()
if release!="228f767cb0c71253990349a8bfa31e9e463b882e4fd855bbece33ed51b6aea46":
    raise ValueError("New index. Review package/version mapping before updating the snapshot.")
records=[]
for paragraph in re.split(r"\n\n+",bz2.decompress(index).decode("utf8").strip()):
    fields={}
    for row in paragraph.splitlines():
        if row.startswith((" ","\t")) or ": " not in row: continue
        key,val=row.split(": ",1)
        fields[key]=val.strip()
    records.append(fields)
ids={r["Package"] for r in records}
assert len(ids)==len(records)==1035
assert all(r["Filename"].endswith(".deb") for r in records)
assert sum(int(x["Size"]) for x in records)==2474833586
assert all("Source" not in r for r in records)
def load(path):return json.loads((root/path).read_text(encoding="utf-8"))
mapping=load("mapping.json")
byid=defaultdict(list)
for name,keys in mapping.items():
    pkg=load("tweaks/"+name+"/package.json")
    for key in keys:
        assert key in ids and pkg["id"] not in [p["id"] for p in byid[key]]
        byid[key].append(pkg)
assert len(byid)==94 and len(mapping)==30
assert {p["id"] for p in load("repo.json")["packages"]}=={v["id"] for group in byid.values() for v in group}
def status(x):
    section=x.get("Section","")
    if x["Package"] in byid:return "Có chức năng tương tự"
    if section in ("Apps Crack","Game Hack"):return "Không đưa vào nguồn cài"
    if re.search(r"font|theme|wallpaper|việt hoá|Laetus",section,re.I):
        return "Tài nguyên hoặc bản dịch"
    if section in ("Development","System","HookKit (Modules)","Terminal Support","Terminal_Support","Archiving"):
        return "Thành phần hệ thống hoặc thư viện"
    if section in ("Applications","Utilities","Plugin ứng dụng"):return "Ứng dụng hoặc tiện ích khác"
    return "Chưa chuyển"
def safe(val):
    return "'"+val if val.lstrip().startswith(("=","@","-","+")) else val
summary=Counter()
dest=root/"catalog.csv"
with dest.open("w",encoding="utf-8-sig",newline="") as f:
    out=csv.writer(f,lineterminator="\n")
    out.writerow(["STT","Tên BVN","Mã gói BVN","Phiên bản BVN","Kiến trúc","Nhóm","Byte","Đối chiếu","Tên trong JinSB","Mã JinSB"])
    for i,x in enumerate(records,1):
        verdict=status(x)
        summary[verdict]+=1
        matches=byid.get(x["Package"],[])
        def join(key):return " | ".join(p[key] for p in matches)
        out.writerow([i,safe(x["Name"]),safe(x["Package"]),safe(x["Version"]),safe(x["Architecture"]),safe(x.get("Section","Khác")),int(x["Size"]),verdict,join("name"),join("id")])
with dest.open(encoding="utf-8-sig") as f:
    rows=list(csv.reader(f))[1:]
    assert len(rows)==1035 and len({x[2] for x in rows})==len(rows)
    assert len([x for x in rows if x[9]])==94
    assert all(len(row)==10 and not any("://" in col for col in row) for row in rows)
print(release,summary)
