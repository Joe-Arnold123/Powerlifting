"""Create on-demand global result shards and actual UK podium rows from OPL's bulk ZIP."""
import csv, io, sys, re, json, zipfile, gzip, base64, unicodedata, collections, pathlib, tempfile
from datetime import date
from functools import lru_cache

ROOT = pathlib.Path(__file__).resolve().parents[1]
UK = {'England','UK','Scotland','Wales','Northern Ireland','United Kingdom','Great Britain','Isle of Man'}
@lru_cache(100000)
def shard(name):
    key = ''.join(c for c in unicodedata.normalize('NFD',name.lower()) if c.isalnum())[:3]
    h=0
    for c in key: h=(h*31+ord(c))%384
    return h

def dump(x):
    return json.dumps(x,ensure_ascii=False,separators=(',',':'))
def num(x):
    if not x: return 0
    v=float(x)
    return int(v) if v.is_integer() else v

def generate(zpath,dest):
    dest.mkdir(parents=True,exist_ok=True)
    counts=collections.Counter()
    podiums=[]
    total=0
    with zipfile.ZipFile(zpath) as z, tempfile.TemporaryDirectory() as t:
        csvfile,=[x for x in z.namelist() if x.endswith('.csv')]
        snapshot=re.search(r'\d{4}-\d{2}-\d{2}',csvfile)[0]
        files=[open(pathlib.Path(t)/str(i),'wb',buffering=65536) for i in range(384)]
        with io.TextIOWrapper(z.open(csvfile),encoding='utf-8-sig',newline='') as f:
            rows=csv.reader(f)
            header=next(rows)
            fields='Name Sex Event Equipment Age Division BodyweightKg WeightClassKg Best3SquatKg Best3BenchKg Best3DeadliftKg TotalKg Place Tested Federation Date MeetCountry MeetName Sanctioned'.split()
            cols=[header.index(k) for k in fields]
            for row in rows:
                name,sex,event,gear,age,div,bw,wc,s,b,d,tot,place,test,fed,day,country,meet,san=[row[i] for i in cols]
                if not name or not bw or not tot or not place.isdigit() or event not in ('SBD','S','B','D','BD') or sex not in ('M','F'): continue
                if num(tot)<=0 or num(bw)<=0: continue
                # BPU's OPL code includes the tested ABPU results.
                code='ABPU' if fed=='BPU' and test=='Yes' else fed
                data=[name,day,code,sex,gear,event,num(age),num(bw),num(s),num(b),num(d),test=='Yes',num(tot)]
                files[shard(name)].write((dump(data)+'\n').encode())
                total+=1
                if country in UK and day>='2021-01-01':
                    counts[code]+=1
                    if san!='No' and place in ('1','2','3') and wc and div:
                        podiums.append([day,code,sex,gear,event,wc,div,meet,int(place),num(tot),test=='Yes'])
        for f in files: f.close()
        if total<1000000 or len(podiums)<1000: raise ValueError('Incomplete results snapshot')
        for i,f in enumerate(files):
            lines=pathlib.Path(f.name).read_bytes().splitlines()
            buf=b'['+b','.join(sorted(lines))+b']'
            packed=base64.b64encode(gzip.compress(buf,compresslevel=5,mtime=0)).decode()
            (dest/f'{i}.js').write_text(f'window.iqShard({i},"{packed}")',encoding='utf8')
    (dest/'podiums.js').write_text('window.iqPodiums='+dump(sorted(podiums,reverse=True)),encoding='utf8')
    meta=dict(snapshot=snapshot,results=total,podiums=len(podiums),uk=counts)
    (dest/'meta.js').write_text('window.iqMeta='+dump(meta),encoding='utf8')
    print(meta,flush=True)
def build(zpath,dest):
    from verify import verify
    dest.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=dest.parent) as tmp:
        stage=pathlib.Path(tmp)/'new'
        old=pathlib.Path(tmp)/'old'
        generate(zpath,stage)
        verify(stage)
        if dest.exists(): dest.rename(old)
        try: stage.rename(dest)
        except BaseException:
            if old.exists(): old.rename(dest)
            raise

if __name__=='__main__':
    build(sys.argv[1],ROOT/'dist'/'data')
