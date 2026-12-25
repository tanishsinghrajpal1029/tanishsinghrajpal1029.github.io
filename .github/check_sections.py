"""Check the generated Pages artifact without relying on browser JavaScript."""
import json
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from xml.etree import ElementTree

directory = Path(sys.argv[1])
origin = 'https://tanishsinghrajpal.com'

class Document(HTMLParser):
    def __init__(self, file):
        super().__init__()
        self.meta = {}
        self.canonicals = []
        self.links = []
        self.h1 = 0
        self.title = ''
        self.in_title = self.in_json = False
        self.feed(file.read_text())
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'h1':
            self.h1 += 1
        if tag == 'title' and not self.title:
            self.in_title = True
        if tag == 'meta':
            self.meta[a.get('name', a.get('property'))] = a.get('content', '')
        if tag == 'link' and a.get('rel') == 'canonical':
            self.canonicals.append(a['href'])
        if tag == 'script' and a.get('type') == 'application/ld+json':
            self.in_json = True
        if tag == 'a' and 'href' in a:
            self.links.append(a['href'])

    def handle_endtag(self, tag):
        if tag == 'title':
            self.in_title = False
        if tag == 'script':
            self.in_json = False

    def handle_data(self, text):
        if self.in_title:
            self.title += text
        if self.in_json:
            json.loads(text)

titles, descriptions, urls, linked = set(), set(), set(), set()
for loc in ElementTree.parse(directory/'sitemap.xml').findall('./{*}url/{*}loc'):
    url = loc.text
    assert url.startswith(origin+'/') and url not in urls, url
    urls.add(url)
    path = directory/urlsplit(url).path.lstrip('/')
    page = Document(path/'index.html' if path.is_dir() else path)
    assert page.h1 == 1 and page.canonicals == [url], url
    assert page.meta.get('og:url', url) == url, url
    assert 'noindex' not in page.meta.get('robots', '').lower(), url
    assert page.title and page.title not in titles, url
    titles.add(page.title)
    description = page.meta.get('description')
    assert description and description not in descriptions, url
    descriptions.add(description)
    for href in page.links:
        target = urljoin(url, href).split('#')[0].removesuffix('index.html')
        if target != url:
            linked.add(target)
assert urls and not urls-linked, urls-linked
print('Verified',len(urls),'linked pages and their metadata.')
