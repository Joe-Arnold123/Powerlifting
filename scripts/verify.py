"""Audit all result data without executing any JS."""
import base64, gzip, json, re, sys
from pathlib import Path
from datetime import date

def verify(root):
    folder=Path(root)
    def read(key, prefix):
        val=(folder/(key+'.js')).read_text()
        if not val.startswith(prefix):
            raise ValueError(key)
        return json.loads(val[len(prefix):])
    meta=read('meta','window.iqMeta=')
    date.fromisoformat(meta['snapshot'])
    podium=read('podiums','window.iqPodiums=')
    assert len(podium)==meta['podiums']>=1000
    assert all(len(row)==11 and row[8] in (1,2,3) and row[9]>0 for row in podium)
    total=0
    for i in range(384):
        src=(folder/f'{i}.js').read_text()
        match=re.fullmatch(r'window\.iqShard\('+str(i)+r',"([a-zA-Z0-9+/=]+)"\)',src)
        if not match: raise ValueError(f'bad shard {i}')
        rows=json.loads(gzip.decompress(base64.b64decode(match[1],validate=True)))
        assert all(len(r)==13 and r[12]>0 and r[7]>0 for r in rows),i
        total+=len(rows)
    assert total==meta['results']>=1000000
    print(meta['snapshot'],total,'results,',len(podium),'podiums, 384 shards OK')

if __name__=='__main__':
    verify(sys.argv[1] if len(sys.argv)>1 else 'dist/data')
