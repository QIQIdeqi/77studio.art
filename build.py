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
        tag = f'<script>window.single77="{slug}";window.lessons77={data}</script>'
        view = page.replace('<script src="library-data.js"></script>',tag)
        view = view.replace('<script src="lookup.js"></script>','').replace('<button id="ask" disabled>问资料助教</button>','')
        view = view.replace('技术美术知识库 · 77 STUDIO',html.escape(row.get('question') or row['title'])+' · 77 STUDIO')
        view = re.sub(r'<meta name="description" [^>]*>',lambda _: '<meta name="description" content="'+html.escape(row['summary'])+'">',view)
        if tag not in view:
            raise ValueError('library template changed')
        (out / f'read-{slug}.html').write_text(view,'utf8')
    print(len(rows), 'pages')

if __name__ == '__main__':
    build(root / 'dist')
