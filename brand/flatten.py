import sys, copy, xml.etree.ElementTree as ET
NS="http://www.w3.org/2000/svg"; XL="http://www.w3.org/1999/xlink"
ET.register_namespace("", NS); ET.register_namespace("xlink", XL)
for path in sys.argv[1:]:
    t=ET.parse(path); root=t.getroot()
    ids={}
    for el in root.iter():
        i=el.get("id")
        if i: ids[i]=el
    changed=0
    for parent in list(root.iter()):
        for child in list(parent):
            if child.tag.endswith("}use"):
                ref=child.get(f"{{{XL}}}href") or child.get("href") or ""
                ref=ref.lstrip("#")
                src=ids.get(ref)
                if src is None: continue
                g=ET.Element(f"{{{NS}}}g")
                x=float(child.get("x") or 0); y=float(child.get("y") or 0)
                tr=f"translate({x:.3f},{y:.3f})"
                if child.get("transform"): tr = child.get("transform")+" "+tr
                g.set("transform", tr)
                for sub in list(src):
                    g.append(copy.deepcopy(sub))
                parent.insert(list(parent).index(child), g)
                parent.remove(child); changed+=1
    # drop now-unused defs/symbols
    t.write(path, encoding="utf-8", xml_declaration=True)
    body=open(path,encoding="utf-8").read()
    print(path.split("/")[-1], "flattened", changed, "use left", body.count("<use"), "size", len(body))
