"""Read-only edge checks. Pass a staging IP to override DNS while keeping TLS validation."""
import http.client
import re
import socket
import sys
import xml.etree.ElementTree as ET
from urllib.parse import urlsplit


SITE = "svodservice.ru"
APP = "surveys." + SITE
QUERY = "?utm_source=seo%20test&next=%2Fx%3Fy%3D1&tag=a&tag=b"
connections = {}
errors = []


def check(ok, *info):
    if not ok:
        errors.append(info)


def get(path, status=200, host=SITE, tls=True):
    key = host, tls
    if key not in connections:
        client = http.client.HTTPSConnection if tls else http.client.HTTPConnection
        conn = client(host, timeout=12)
        if len(sys.argv) > 1:
            conn._create_connection = lambda addr, *args: socket.create_connection(
                (sys.argv[1], addr[1]), *args
            )
        connections[key] = conn
    conn = connections[key]
    conn.request("GET", path)
    res = conn.getresponse()
    body = res.read()
    check(res.status == status, host, path, status, res.status)
    return res.headers, body


def redirect(path, target, host=SITE, tls=True):
    headers, _ = get(path + QUERY, 301, host, tls)
    check(headers.get("Location") == target + QUERY, host, path, headers.get("Location"))


urls = [e.text for e in ET.fromstring(get("/sitemap.xml")[1]).findall(".//{*}loc")]
check(bool(urls) and len(urls) == len(set(urls)), "sitemap")
for url in urls:
    path = urlsplit(url).path
    headers, body = get(path)
    check(b"<h1" in body and url.encode() in body and "noindex" not in headers.get("X-Robots-Tag", ""), path)
    redirect(path + "index.html", url)
    if path != "/":
        redirect(path.rstrip("/"), url)

nps = "/studies/nps/"
for variant in ["/studies//nps/", "//studies/nps/", "/studies/%6Eps/"]:
    redirect(variant, "https://" + SITE + nps)
for domain, tls in [(SITE, False), ("www." + SITE, False), ("www." + SITE, True)]:
    redirect(nps + "index.html", "https://" + SITE + nps, domain, tls)
check("Опрос NPS" in get(nps + QUERY)[1].decode(), "NPS heading")
for path in ["/studies/missing/", "/missing/index.html", "/Studies/NPS/"]:
    get(path, 404)
for path in ["/robots.txt", "/googleb9702c3ab55d6fb1.html", "/yandex_42938fa566c77564.html"]:
    get(path)

headers, body = get("/robots.txt", host=APP)
check(headers.get_content_type() == "text/plain" and b"User-agent: *" in body and
      b"Disallow: /api/" in body and b"Disallow: /\n" not in body, "robots")
for path in ["/sitemap.xml", "/seo-audit-page-not-found-20261219/"]:
    get(path, 404, APP)
for path in ["/", "/auth", "/auth/oauth", "/plans", "/settings", "/surveys/templates",
             "/surveys/create?mode=manual", "/survey/seo-check", "/mcp/connect", "/privacy"]:
    headers, _ = get(path, host=APP)
    check("noindex" in headers.get("X-Robots-Tag", ""), path, "noindex")
    if path == "/mcp/connect":
        check(headers.get("Referrer-Policy") == "no-referrer" and
              "no-store" in headers.get("Cache-Control", ""), path, "privacy headers")
for path in ["/legal", "/pricing"]:
    headers, body = get(path, host=APP)
    check("noindex" not in headers.get("X-Robots-Tag", ""), path, "public")
for asset in re.findall(r'(?:src|href)="(/assets/[^"]+\.(?:js|css))"', body.decode()):
    get(asset, host=APP)
get("/api/surveys", 401, APP)
get("/api/health", host=APP)
for path in ["/.well-known/oauth-authorization-server", "/.well-known/oauth-protected-resource/mcp"]:
    check(get(path, host=APP)[0].get_content_type() == "application/json", path)
for conn in connections.values():
    conn.close()
print(len(urls), "canonical pages,", len(errors), "failures")
for error in errors[:10]:
    print(*error)
sys.exit(bool(errors))
