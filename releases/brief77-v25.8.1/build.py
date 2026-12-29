from pathlib import Path
import html, json, re, shutil

root = Path(__file__).resolve().parent
content = root / 'content'
def load(path):
    return json.loads(path.read_text(encoding='utf8'))

def encode(data):
    return json.dumps(data, ensure_ascii=False, separators=(',', ':'))

def build(out):
    rows = {}
    for key in load(content / 'index.json'):
        if not re.fullmatch(r'(ta|tools|games)/[a-z0-9-]+', key):
            raise ValueError(key)
        row = load(content / (key + '.json'))
        slug = key.split('/')[1]
        if row['id'] != slug or slug in rows:
            raise ValueError(key)
        rows[slug] = row
    for row in rows.values():
        missing = set(row['related']) - rows.keys()
        if missing:
            raise ValueError((row['id'], missing))
    # Every published skill must have a working package, a demo and a stable link.
    import hashlib, zipfile
    site = root / 'site'
    kits = json.loads((site / 'kits.js').read_text('utf8').removeprefix('window.kits=').strip().removesuffix(';'))
    if sorted(k['id'] for k in kits) != sorted(i for i, row in rows.items() if row['kind']=='Skill'):
        raise ValueError('Skill catalog mismatch')
    for k in kits:
        name = k['name']
        if not re.fullmatch('[a-z0-9-]+',name) or rows[k['id']]['prompt'] != k['prompt']:
            raise ValueError(name)
        pack = site / 'kits' / (name+'.zip')
        if hashlib.sha256(pack.read_bytes()).hexdigest()!=k['sha']:
            raise ValueError(name+' package hash mismatch')
        if name=='brief77':
            report=k['report']
            version=k['version']
            measured=report['version']
            if not re.fullmatch(r'\d+(\.\d+)+',measured):
                raise ValueError('Brief 77 measurement version')
            if not re.fullmatch(r'\d+(\.\d+)+',version):
                raise ValueError('Brief 77 version')
            frozen=pack.with_name(f'brief77-v{version}.zip')
            baseline=pack.with_name(f'brief77-v{measured}.zip')
            receipt=load(baseline.with_name(baseline.stem+'-results.json'))
            # The published measurement remains bound to the original code and test suite.
            if version!=measured:
                with zipfile.ZipFile(baseline) as prev, zipfile.ZipFile(pack) as current:
                    docs={'brief77/SKILL.md','brief77/references/v258.md'}
                    if (sorted(prev.namelist())!=sorted(current.namelist())
                            or any(prev.read(n)!=current.read(n) for n in prev.namelist() if n not in docs)):
                        raise ValueError('Brief 77 code changed. Supply new measurement evidence.')
            historical=load(pack.with_name('brief77-v20.5-results.json'))
            trial=receipt['delivery']
            arms=trial['arms']
            if (trial['modelRequests']!=0 or [a['arm'] for a in arms]!=['old','new','new','old']
                or any(len(a['events'])!=8 or any(e['verified'] or e['state']!='assertionFailed' or e['rc']!=2 for e in a['events'][2:4])
                       or any(not e['verified'] or e['state']!='verified' or e['rc'] for e in a['events'][5:7])
                       or a['events'][-1]['rc'] or a['events'][-1]['state']!=('alreadyChecked' if a['arm']=='old' else 'verified')
                       or not any(e['state']=='assertionFailed' and e['rc']!=0 for e in a['events'])
                       or sum(e['executed'] for e in a['events'])!=a['runs']
                       or any(sum(e[key] for e in a['events'])!=a[key] for key in ('ms','size')) for a in arms)
                or [{k:a[k] for k in ('arm','ms','runs','size')} for a in arms]!=report['delivery']):
                raise ValueError('delivery evidence mismatch')
            if (frozen.read_bytes()!=pack.read_bytes() or rows[k['id']]['digest']!=k['sha']
                    or frozen.with_suffix('.zip.sha256').read_text().strip()!=k['sha']+'  '+frozen.name
                    or receipt['packageSha256']!=hashlib.sha256(baseline.read_bytes()).hexdigest() or receipt['version']!=measured
                    or historical['groups']!=report['groups'] or historical['timingNs']!=report['timingNs']
                    or any(historical['attemptedTasks'][key]!=row for key,row in report['model'].items())
                    or [{key:r[key] for key in ('sample','lines','before','after')}
                        for r in historical['offline']['samples']]!=report['samples']):
                raise ValueError('Brief 77 release or measurement mismatch')
        with zipfile.ZipFile(pack) as z:
            if z.testzip() or name+'/SKILL.md' not in z.namelist():
                raise ValueError(name+' invalid package')
        for suffix in ('.jpg','.webm'):
            if pack.with_suffix(suffix).stat().st_size<1000:
                raise ValueError(name+' missing demo')
    if out.exists():
        if out.is_symlink() or out.is_junction() or not (out / '.generated77').is_file():
            raise ValueError('Use an empty destination path')
        shutil.rmtree(out)
    shutil.copytree(root / 'site', out)
    (out / '.generated77').touch()
    (out / 'library-data.js').write_bytes(('window.lessons77='+encode(list(rows.values()))+';\n').encode())
    page = (out / 'library.html').read_text('utf8')
    for slug, row in rows.items():
        links = [{k:rows[i].get(k,'') for k in ('id','kind','title','platform','question')} for i in row['related'] if i!=slug]
        data = encode([row,*links]).replace('<',r'\u003c')
        (out / f'read-{slug}.js').write_text(f'window.single77="{slug}";window.lessons77={data};\n',encoding='utf8')
        tag = f'<script src="read-{slug}.js"></script>'
        view = page.replace('<script src="library-data.js"></script>',tag)
        if slug=='offline-context-budget':
            # The library backdrop is behind the open standalone reader.
            view = view.replace('<body class="shelfPage">','<body class="shelfPage briefGuide77">')
        view = view.replace('<script src="lookup.js"></script>','').replace('<button id="ask" disabled>问资料助教</button>','')
        view = view.replace('技术美术知识库 · 77 STUDIO',html.escape(row.get('question') or row['title'])+' · 77 STUDIO')
        view = re.sub(r'<meta name="description" [^>]*>',lambda _: '<meta name="description" content="'+html.escape(row['summary'])+'">',view)
        if tag not in view:
            raise ValueError('library template changed')
        (out / f'read-{slug}.html').write_text(view,'utf8')
    print(len(rows), 'pages')

if __name__ == '__main__':
    build(root / 'dist')
