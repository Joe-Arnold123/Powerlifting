"""Run a production-scale refresh in a disposable directory, including failure paths."""
import sys, pathlib, tempfile, zipfile, json
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]/'scripts'))
from index import build
from verify import verify

header=b'Name,Sex,Event,Equipment,Age,Division,BodyweightKg,WeightClassKg,Best3SquatKg,Best3BenchKg,Best3DeadliftKg,TotalKg,Place,Tested,Federation,Date,MeetCountry,MeetName,Sanctioned\n'
row=b'Test Lifter,M,SBD,Raw,25,Open,90,90,180,110,220,510,3,Yes,BPU,2026-01-01,UK,Fixture,Yes\n'
with tempfile.TemporaryDirectory() as t:
    root=pathlib.Path(t)
    dst=root/'data'
    dst.mkdir()
    (dst/'original').write_text('keep')
    path=root/'results.zip'
    def sample(content):
        with zipfile.ZipFile(path,'w',compression=zipfile.ZIP_DEFLATED) as z:
            z.writestr('openpowerlifting-2026-12-26-test.csv',content)
    for bad in [b'wrong header',header+row,b'corrupt']:
        if bad==b'corrupt':path.write_bytes(bad)
        else:sample(bad)
        try:build(path,dst)
        except (ValueError,zipfile.BadZipFile):pass
        else:raise AssertionError('bad input accepted')
        assert (dst/'original').read_text()=='keep'
    sample(header+row*1000+row.replace(b',UK,',b',USA,')*999000+row.replace(b',3,',b',DQ,'))
    build(path,dst)
    assert not (dst/'original').exists()
    meta=json.loads((dst/'meta.js').read_text().split('=',1)[1])
    assert meta['uk']=={'ABPU':1000} and meta['results']==1000000
    (dst/'0.js').write_text('corrupt')
    try:verify(dst)
    except ValueError:pass
    else:raise AssertionError('bad shard accepted')
    print('Refresh and failure tests passed')
