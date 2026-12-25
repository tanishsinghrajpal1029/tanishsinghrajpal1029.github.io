"""Rebuild static section pages and shared interactive content from sections.html.
Run python3 .github/build_sections.py and python3 .github/check_sections.py .
"""
from pathlib import Path
import html, json, re
from html.parser import HTMLParser

root = out = Path(__file__).resolve().parents[1]
base = 'https://tanishsinghrajpal.com'
pages = {
 'intro': ('/', 'Tanish Singh Rajpal | Quantum Information & Chemistry', ''),
 'about': ('/about/', 'About', 'Meet Tanish Singh Rajpal, a Carnegie Mellon graduate student studying how to verify the quality of quantum information.'),
 'research': ('/research/', 'Quantum networks and entanglement', 'How can a quantum network verify the pairs it delivers? Explore Tanish Singh Rajpal’s work on entanglement certification and the evidence behind it.'),
 'chemistry-research': ('/research/chemistry/', 'Quantum chemistry', 'Explore Tanish Singh Rajpal’s research on learning chemical Hamiltonians while preserving the physical symmetries of molecular systems.'),
 'security-research': ('/research/security/', 'Post-quantum network authentication', 'Tanish Singh Rajpal’s master’s thesis studies how larger post-quantum certificates affect the time needed to join enterprise Wi-Fi networks.'),
 'publications': ('/publications/', 'Publications', 'Read Tanish Singh Rajpal’s preprints, journal articles and conference papers, with study summaries and links to the original work.'),
 'projects': ('/projects/', 'Projects', 'Explore The Last Call, Willow, Cyber SimLab, Phase Hunter and Tanish Singh Rajpal’s quantum portfolio optimization project.'),
 'experience': ('/experience/', 'Experience', 'Explore Tanish Singh Rajpal’s professional and research experience in computer engineering, networking and quantum information.'),
 'recognition': ('/recognition/', 'Awards and leadership', 'Browse Tanish Singh Rajpal’s awards, leadership roles and certificates from quantum computing challenges and academic programs.'),
 'posts': ('/writing/', 'Field notes', 'Read Tanish Singh Rajpal’s field notes on quantum research, hackathons and campus visits. Browse by topic or location.'),
 'recruiters': ('/resume/', 'Résumé and CV', 'View Tanish Singh Rajpal’s résumé and academic CV for details on education, research, projects and work experience.'),
 'contact': ('/contact/', 'Contact', 'Find ways to contact Tanish Singh Rajpal about quantum research, collaboration and academic opportunities.'),
 'reach': ('/contact/message/', 'Send a message', 'Send Tanish Singh Rajpal a message about PhD research, collaboration, speaking engagements or a general inquiry.'),
 'map': ('/interactive-atom/', 'Interactive research atom', 'Explore Tanish Singh Rajpal’s research interests through an interactive atom connecting quantum information and chemistry.'),
 'carton': ('/carton-experiment/', 'The carton experiment', 'Try an interactive lesson about testing a sample of eggs and discover what sampling can tell us about entangled pairs.')
}
paths = {k:v[0] for k,v in pages.items()}
paths.update({'work':'/#work','research-atom':paths['map']+'#research-atom','entanglement-research':paths['research']})
source = (root/'.github/sections.html').read_text()

# Record exact source spans so SVG, typography and whitespace survive the build.
class Sections(HTMLParser):
    def __init__(self):
        super().__init__()
        self.starts=[0]+[m.end() for m in re.finditer('\n',source)]
        self.stack=[]
        self.parts={}
    def position(self):
        row,col=self.getpos()
        return self.starts[row-1]+col
    def handle_starttag(self,tag,attrs):
        if tag in ('section','article','div'):
            a=dict(attrs)
            key=a.get('id') if set(a.get('class','').split()) & {'view','research-card'} else None
            self.stack.append((tag,key,self.position()))
    def handle_endtag(self,tag):
        if tag in ('section','article','div'):
            opening,key,start=self.stack.pop()
            assert opening==tag, (opening,tag,start)
            if key:self.parts[key]=(start,source.index('>',self.position())+1)

parser=Sections()
parser.feed(source)
parts=parser.parts
assert set(parts)==set(pages)|{'entanglement-research'}
def link(m):
    key=m[1]
    return f'href="{paths[key]}" data-route="{key}"' if key in paths else m[0]
def links(text):
    return re.sub(r'href="(?:[.\/]*index\.html|(?:\.\./)*)?#([\w-]+)"',link,text)
def asset(m):
    attr,value=m.groups()
    if attr=='srcset':
        return 'srcset="'+', '.join('/'+x.strip().lstrip('/') for x in value.split(','))+'"'
    return attr+'="'+('/' if re.match(r'[\w-]',value) and not re.match(r'[\w-]+:',value) else '')+value+'"'

cards={'entanglement-research','chemistry-research','security-research'}
support={}
def render(key):
    path,title,desc=pages[key]
    view='research' if key in cards else key
    topic=key if key in cards else 'entanglement-research'
    text=source
    spans=[]
    for name,(a,b) in parts.items():
        if name in cards and view!='research':continue
        if name in cards and name==topic:continue
        if name==view:continue
        # Keep the supporting DOM available for Ask, galleries and interactive scenes.
        block=source[a:b]
        if ' hidden' not in block.split('>',1)[0]:block=block.replace('>',' hidden>',1)
        if name=='intro':block=block.replace('<h1>','<div class="inactive-name">').replace('</h1>','</div>')
        support[name]=re.sub(r'\b(href|src|srcset|data-full)="([^"]+)"',asset,links(block))
        spans.append((a,b,f'<template data-support="{name}"></template>'))
    for a,b,block in sorted(spans,reverse=True):
        text=text[:a]+block+text[b:]
    opening=source[parts[view][0]:].split('>',1)[0]+'>'
    text=text.replace(opening,opening.replace(' hidden',''))
    if key!='intro':
        title+=' | Tanish Singh Rajpal'
        text=text.replace('class="page landing"','class="page"')
        a=text.index(opening.replace(' hidden',''))
        if key=='carton':
            text=text.replace('<div id="lesson"></div>','<div id="lesson"><h1>How many eggs would you crack?</h1></div>')
        else:
            text=text[:a]+text[a:].replace('<h2','<h1 data-heading',1).replace('</h2>','</h1>',1)
        text=re.sub('<title>.*?</title>', '<title>'+html.escape(title)+'</title>',text,count=1)
        for tag,value in [('description',desc),('og:title',title),('twitter:title',title),('og:description',desc),('twitter:description',desc),('og:url',base+path)]:
            text=re.sub(r'(<meta (?:name|property)="'+tag+r'" content=")[^"]*"',lambda m:m[1]+html.escape(value)+'"',text)
        text=text.replace('rel="canonical" href="'+base+'/"','rel="canonical" href="'+base+path+'"')
    def schema(m):
        obj=json.loads(m[1])
        kind=obj.get('@type')
        if kind=='ProfilePage' and key!='intro':
            types={'about':'ProfilePage','posts':'CollectionPage','publications':'CollectionPage','contact':'ContactPage','reach':'ContactPage'}
            obj={'@context':'https://schema.org','@type':types.get(key,'WebPage'),
                 'name':title,'url':base+path,'description':desc,
                 ('mainEntity' if key=='about' else 'author'):{'@id':base+'/#tanish'}}
        if kind=='Event' and key!='recognition':return ''
        if '@graph' in obj and key!='publications':return ''
        return '<script type="application/ld+json">'+json.dumps(obj,ensure_ascii=False)+'</script>'
    text=re.sub(r'<script type="application/ld\+json">(.*?)</script>',schema,text,flags=re.S)
    text=re.sub(r'\b(href|src|srcset|data-full)="([^"]+)"',asset,links(text))
    text=text.replace('/index.html" data-route=', '/" data-route=')
    text=re.sub(r'href="(/Posts/Post[\w-]+/)index.html"',r'href="\1"',text)
    text=text.replace('<body ',f'<body data-section="{key}" ',1)
    text=text.replace('<script defer src="/controls.js','<script defer src="/assets/section-support.js"></script><script defer src="/controls.js')
    dest=out/path.strip('/')/'index.html'
    dest.parent.mkdir(exist_ok=True,parents=True)
    dest.write_text(text)

for key in pages:render(key)

(out/'assets/section-support.js').write_text('window.sectionSupport='+json.dumps(support,ensure_ascii=False)+';')

# Invalidate cached copies from the hash-only site without touching external assets.
for file in [out/path.strip('/')/'index.html' for path,_,_ in pages.values()]:
    def version(m):
        return m[0]+('&amp;' if '?' in m[0] else '?')+'sections=1'
    file.write_text(re.sub(r'(?:href|src)="(?!https?:)[^"]+?\.(?:css|js)(?:\?[^"]*)?(?=")',version,file.read_text()))
