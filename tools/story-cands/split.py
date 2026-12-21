# Split the two characters of the researcher's slide (Group 2) into two standalone SVG strings with animated part groups.
import re, json, xml.etree.ElementTree as ET
NS='http://www.w3.org/2000/svg'; XL='http://www.w3.org/1999/xlink'
ET.register_namespace('',NS); ET.register_namespace('xlink',XL)
root=ET.parse('vec.svg').getroot()
defs=root.find(f'{{{NS}}}defs'); kids=[e for e in root if e.tag!=f'{{{NS}}}defs']
byid={e.get('id'):e for e in defs}
# part index -> animation class (indices in the non-defs child list, read from the contact sheet)
W={'hd':[10,11,18,19,20,21,22],'ar':[4,5,13,14,15,17],'ch':[6,7,8,12,16,32]}
S={'hd':[9,37,38,39,40,41,42,43,44],'fa':[30,33],'hn':[35,36],'bd':[23,24,25,26,27,28,29,31,34,45]}
def refs(el):
    out=set()
    for e in el.iter():
        for k,v in e.attrib.items():
            out|=set(re.findall(r'url\(#([^)]+)\)',v))
            if k.endswith('href') and v.startswith('#'): out.add(v[1:])
    return out
def build(spec,pfx,vb):
    order=sorted(i for v in spec.values() for i in v)
    cls={i:c for c,v in spec.items() for i in v}
    need=set(); todo=set()
    for i in order: todo|=refs(kids[i])
    while todo:
        r=todo.pop()
        if r in need or r not in byid: continue
        need.add(r); todo|=refs(byid[r])
    d=''.join(ET.tostring(byid[k],encoding='unicode') for k in byid if k in need)
    def isrect(cid):   # clipPath that is an axis-aligned box
        c=byid.get(cid)
        if c is None: return False
        k=list(c)
        if len(k)!=1: return False
        if k[0].tag.endswith('rect'): return True
        d=k[0].get('d','')
        return k[0].tag.endswith('path') and not re.search(r'[CQAcqa]',d) and len(re.findall(r'[-\d.]+',d))<=12 and len(set(re.findall(r'[-\d.]+',d)[::2]))<=2
    def dropboxes(el):
        # Box clips around a curved clip add nothing, but on an animated (composited) group Chrome draws their edge as a hairline
        curved=[e for e in el.iter() if e.get('clip-path') and not isrect(re.search(r'#([^)]+)',e.get('clip-path')).group(1))]
        if not curved: return
        for e in el.iter():
            cp=e.get('clip-path')
            if cp and isrect(re.search(r'#([^)]+)',cp).group(1)): del e.attrib['clip-path']
    for i in order:
        if cls[i] in ('hd','fa','hn','ar'): dropboxes(kids[i])
    body=''
    for i in order:   # keep the original paint order; consecutive parts of one class share a wrapper
        body+=f'<g class="g-{cls[i]}">'+ET.tostring(kids[i],encoding='unicode')+'</g>'
    s=f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" class="sc-av" viewBox="{vb}" role="img"><defs>{d}</defs><g class="sc-body">{body}</g></svg>'
    s=s.replace('maskUnits="userSpaceOnUse"','maskUnits="userSpaceOnUse" x="-144" y="-81" width="1728" height="972"')  # the default mask region follows the viewport, which is now cropped
    s=re.sub(r' xmlns(:\w+)?="[^"]*"','',s)
    s=s.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ',1)
    s=re.sub(r'id="([^"]+)"',lambda m:f'id="{pfx}{m.group(1)}"',s)
    s=re.sub(r'url\(#([^)]+)\)',lambda m:f'url(#{pfx}{m.group(1)})',s)
    s=re.sub(r'href="#([^"]+)"',lambda m:f'href="#{pfx}{m.group(1)}"',s)
    s=re.sub(r'(\d+\.\d{2})\d+',r'\1',s)   # 2 decimals is plenty at this size
    s=re.sub(r'\s+',' ',s).replace('> <','><')
    return s
out={'wichai':build(W,'sw','236 62 460 550'),'somphong':build(S,'ss','755 50 460 550')}
js='/* Candidates of item 20 (story pair): นายวิชัย (วิศวกรโยธา, arms crossed) and นายสมพงษ์ (อดีตนายก อบต., wai). Drawn by the researcher\n   (Canva slide "Group 2"); embedded raster gradients rebuilt as vector gradients by tools/story-cands/. Built file: do not edit. */\nwindow.STORY_CANDS='+json.dumps(out,ensure_ascii=False)+';\n'
open('story-cands.js','w').write(js); print({k:len(v) for k,v in out.items()}, len(js))
for k,v in out.items(): open(k+'.svg','w').write(v)
