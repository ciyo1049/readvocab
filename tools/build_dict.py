import csv,re,json,sys
csv.field_size_limit(10**9)
src,out=sys.argv[1],sys.argv[2]
rows={r['word']:r for r in csv.DictReader(open(src,encoding='utf-8'))}
LV={'zk':1,'gk':2,'cet4':3,'cet6':4,'ky':5,'ielts':6,'toefl':6,'gre':7}
def rank(r):
    f=int(r['frq'] or 0); b=int(r['bnc'] or 0)
    c=[x for x in (f,b) if x>0]
    return min(c) if c else 0
def keep(r):
    w=r['word']
    if not re.fullmatch(r"[a-z][a-z\-]*[a-z]|[a-z]",w): return False
    if not r['translation']: return False
    rk=rank(r)
    return (0<rk<=40000) or bool(r['tag'])
def ph(p):
    p=p.replace('ә','ə').replace("'",'ˈ').replace(':','ː').replace(',','ˌ').strip()
    return re.sub(r'^\.','ˌ',p)
def tr(t):
    lines=[l.strip() for l in t.split('\\n')]
    good=[l for l in lines if l and not l.startswith('[')]
    if not good: good=[re.sub(r'^\[[^\]]*\]\s*','',lines[0])]
    out=[]
    for l in good[:3]:
        m=re.match(r'^((?:[a-z]+\.\s*)+)(.*)$',l)
        pos,body=(m.group(1).strip()+' ',m.group(2)) if m else ('',l)
        parts=[p.strip() for p in re.split(r'[,，;；]',body) if p.strip()]
        out.append(pos+'，'.join(parts[:4]))
    return '；'.join(out)
D=[];base=set()
for w,r in rows.items():
    if keep(r):
        lv=min([LV[t] for t in r['tag'].split() if t in LV] or [0])
        D.append([w,ph(r['phonetic']),tr(r['translation']),lv,rank(r)])
        base.add(w)
F={}
for w in base:
    ex=rows[w]['exchange']
    for part in ex.split('/'):
        if ':' not in part: continue
        k,v=part.split(':',1)
        if k in 'pdi3srt' and v and v!=w and re.fullmatch(r"[a-z\-]+",v):
            F.setdefault(v,w)
# inflected entries that point to a kept base via 0:
for w,r in rows.items():
    m=re.search(r'(?:^|/)0:([a-z\-]+)',r['exchange'])
    if m and m.group(1) in base and w!=m.group(1) and re.fullmatch(r"[a-z\-]+",w):
        F.setdefault(w,m.group(1))
D.sort(key=lambda x:x[0])
js='window.DICT='+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\nwindow.FORMS='+json.dumps(F,ensure_ascii=False,separators=(',',':'))+';\n'
open(out,'w',encoding='utf-8').write(js)
print(len(D),len(F),len(js.encode())/1e6,'MB')
