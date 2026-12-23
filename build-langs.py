#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Sinh ba bản ngôn ngữ của trang web từ một bản gốc duy nhất.

    src/index.html      ->  /index.html      (tiếng Việt)  +  /en/index.html   +  /de/index.html
    src/journey.html    ->  /journey.html                  +  /en/journey.html +  /de/journey.html

Vì sao phải làm vậy: trước đây cả ba thứ tiếng nằm chung một tệp, nên Google
đọc được cả ba cùng lúc và hiển thị ra chuỗi chữ dính liền nhau
("Kỹ sư nuôi trồng thủy sảnAquaculture engineerAquakulturingenieur"), và cũng
không thể gửi riêng một đường dẫn tiếng Đức cho người đọc tiếng Đức. Mỗi bản
sinh ra ở đây chỉ còn đúng một thứ tiếng trong mã nguồn.

Sửa nội dung thì sửa trong src/ rồi chạy lại:   python3 build-langs.py
Kiểm tra xem bản sinh có còn khớp bản gốc không: python3 build-langs.py --check
"""
import hashlib
import io
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, "src")
SITE = "https://khoingodinh.id.vn"

# thư mục đích rỗng nghĩa là gốc; htmllang là thứ ghi vào <html lang="...">
LANGS = {
    "vi": {"dir": "", "htmllang": "vi", "locale": "vi_VN"},
    "en": {"dir": "en", "htmllang": "en", "locale": "en_GB"},
    # tiếng Đức ở đây là tiếng Đức chuẩn Thụy Sĩ: viết ss thay cho ß
    "de": {"dir": "de", "htmllang": "de-CH", "locale": "de_CH"},
}
ORDER = ["vi", "en", "de"]

PAGES = {"index.html": "", "journey.html": "journey.html"}

HEAD = {
    ("index.html", "vi"): (
        "Ngô Đình Khôi — Kỹ sư nuôi trồng thủy sản",
        "Ngô Đình Khôi — kỹ sư nuôi trồng thủy sản: hệ tuần hoàn (RAS), chất lượng nước "
        "và sức khỏe tôm. Một năm vận hành RAS tại Greenfish AG, Thụy Sĩ."),
    ("index.html", "en"): (
        "Ngô Đình Khôi — Aquaculture Engineer",
        "Ngô Đình Khôi — aquaculture engineer working on recirculating aquaculture systems "
        "(RAS), water quality and shrimp health. One year running RAS at Greenfish AG, Switzerland."),
    ("index.html", "de"): (
        "Ngô Đình Khôi — Aquakulturingenieur",
        "Ngô Đình Khôi — Aquakulturingenieur für Kreislaufanlagen (RAS), Wasserqualität "
        "und Garnelengesundheit. Ein Jahr RAS-Betrieb bei Greenfish AG, Schweiz."),
    ("journey.html", "vi"): (
        "Hành trình — Ngô Đình Khôi",
        "Mười hai quốc gia châu Âu bằng tàu hỏa và máy bay, hai lễ tốt nghiệp ở Đại học "
        "Cần Thơ, chạy bộ, âm nhạc và những vì sao."),
    ("journey.html", "en"): (
        "The Journey — Ngô Đình Khôi",
        "Twelve European countries by train and plane, two graduations at Can Tho University, "
        "late evening runs, music and a sky full of stars."),
    ("journey.html", "de"): (
        "Die Reise — Ngô Đình Khôi",
        "Zwölf europäische Länder mit Zug und Flugzeug, zwei Abschlussfeiern an der Universität "
        "Can Tho, abendliche Läufe, Musik und ein Himmel voller Sterne."),
}

STAMP = ("<!-- TỆP NÀY DO MÁY SINH RA từ src/{src} — đừng sửa ở đây.\n"
         "     Sửa trong src/ rồi chạy: python3 build-langs.py\n"
         "     nguồn: {digest} -->\n")


# ---------------------------------------------------------------- cắt ngôn ngữ

def _find_close(html, pos, tag):
    """Trả về vị trí ngay sau thẻ đóng khớp với thẻ mở, đếm cả thẻ lồng cùng tên."""
    depth = 1
    pat = re.compile(r"<(/?)%s\b" % tag)
    while depth:
        m = pat.search(html, pos)
        if not m:
            raise ValueError("không tìm được thẻ đóng </%s>" % tag)
        depth += -1 if m.group(1) else 1
        pos = html.index(">", m.end()) + 1
    return pos


def keep_only(html, keep):
    """Giữ lại các phần tử data-l của đúng một ngôn ngữ, xóa hẳn hai ngôn ngữ kia."""
    out, i = [], 0
    opener = re.compile(r'<(span|i|tspan)\b[^>]*\sdata-l="([^"]+)"[^>]*>')
    while True:
        m = opener.search(html, i)
        if not m:
            out.append(html[i:])
            break
        out.append(html[i:m.start()])
        end = _find_close(html, m.end(), m.group(1))
        if m.group(2) == keep:
            out.append(html[m.start():end])
        i = end
    html = "".join(out)
    # khổ thơ chỉ có bản dịch en/de; ở bản tiếng Việt thẻ bọc còn lại rỗng
    html = re.sub(r'\n\s*<p class="verse-gloss">\s*</p>', "", html)
    return html


# ---------------------------------------------------------------- alt của ảnh

def alt_table():
    """Lấy bảng dịch alt ngay trong site.js, khỏi phải chép ra hai nơi."""
    js = io.open(os.path.join(ROOT, "assets", "site.js"), encoding="utf-8").read()
    i = js.index("var ALT = {")
    raw = js[js.index("{", i):js.index("\n  };", i) + 4].rstrip().rstrip(";")
    return json.loads(raw)


def bake_alt(html, lang, table):
    """Ghi sẵn alt đúng ngôn ngữ vào mã nguồn, thay vì chờ JavaScript đổi lúc chạy."""
    if lang == "vi":
        return html
    k = 0 if lang == "en" else 1

    def sub(m):
        v = table.get(m.group(1))
        return 'alt="%s"' % v[k].replace('"', "&quot;") if v else m.group(0)

    return re.sub(r'alt="([^"]*)"', sub, html)


# ---------------------------------------------------------------- đường dẫn

def reroot(html):
    """Trong thư mục con, mọi đường dẫn tới tài nguyên dùng chung phải lùi một bậc.

    Dùng ../ chứ không dùng / tính từ gốc tên miền, để sáu tệp này chạy đúng cả khi
    cả site nằm trong một thư mục con — chẳng hạn bản xem trước trước khi đăng.
    Hai tệp index.html và journey.html giữ nguyên, để /en/journey.html trỏ sang
    /en/index.html chứ không nhảy về bản tiếng Việt."""
    def fix(val):
        if re.match(r"^(https?:|//|/|#|mailto:|tel:|data:)", val) or not val:
            return val
        if re.match(r"^(index|journey)\.html(#.*)?$", val):
            return val
        return "../" + val

    def sub(m):
        return '%s="%s"' % (m.group(1), fix(m.group(2)))

    html = re.sub(r'\b(src|href|data-full)="([^"]*)"', sub, html)

    # srcset nhận nhiều ảnh cách nhau bằng dấu phẩy, mỗi ảnh có thể kèm 1x/2x hay 800w
    def subset(m):
        out = []
        for part in m.group(1).split(","):
            bits = part.strip().split(None, 1)
            if not bits:
                continue
            out.append(" ".join([fix(bits[0])] + bits[1:]))
        return 'srcset="%s"' % ", ".join(out)

    return re.sub(r'srcset="([^"]*)"', subset, html)


# ---------------------------------------------------------------- phần đầu trang

def lang_links(page, lang):
    """Ba chữ VI/EN/DE là liên kết. Đường dẫn viết tương đối, vì lý do nêu ở reroot()."""
    here = LANGS[lang]["dir"]
    bits = []
    for code in ORDER:
        d = LANGS[code]["dir"]
        target = (d + "/" if d else "") + (page or "index.html")
        href = target if not here else ("../" + target)
        cur = ' aria-current="page"' if code == lang else ""
        bits.append('<a href="%s" hreflang="%s" lang="%s"%s>%s</a>'
                    % (href, LANGS[code]["htmllang"], LANGS[code]["htmllang"], cur, code.upper()))
    return ('<div class="lang" role="group" aria-label="Language / Ngôn ngữ / Sprache">\n        '
            + "\n        ".join(bits) + "\n      </div>")


def alternates(page):
    rows = ['<link rel="alternate" hreflang="%s" href="%s">'
            % (LANGS[c]["htmllang"],
               SITE + "/" + (LANGS[c]["dir"] + "/" if LANGS[c]["dir"] else "") + page)
            for c in ORDER]
    rows.append('<link rel="alternate" hreflang="x-default" href="%s">' % (SITE + "/en/" + page))
    return "\n".join(rows)


def rewrite_head(html, src, lang, page):
    title, desc = HEAD[(src, lang)]
    url = SITE + "/" + (LANGS[lang]["dir"] + "/" if LANGS[lang]["dir"] else "") + page

    def one(pat, new):
        nonlocal html
        got, n = re.subn(pat, lambda m: new, html, count=1)
        if not n:
            raise ValueError("không thay được: %s (%s/%s)" % (pat, src, lang))
        html = got

    one(r"<title>.*?</title>", "<title>%s</title>" % title)
    one(r'<meta name="description" content="[^"]*">',
        '<meta name="description" content="%s">' % desc)
    one(r'<meta property="og:title" content="[^"]*">',
        '<meta property="og:title" content="%s">' % title)
    one(r'<meta property="og:description" content="[^"]*">',
        '<meta property="og:description" content="%s">' % desc)
    one(r'<meta property="og:url" content="[^"]*">',
        '<meta property="og:url" content="%s">' % url)
    one(r'<meta property="og:locale" content="[^"]*">',
        '<meta property="og:locale" content="%s">' % LANGS[lang]["locale"])
    one(r'<link rel="canonical" href="[^"]*">',
        '<link rel="canonical" href="%s">\n%s' % (url, alternates(page)))

    # các bản dịch khác của og:locale do thẻ hreflang ở trên lo rồi
    html = re.sub(r'\s*<meta property="og:locale:alternate" content="[^"]*">', "", html)

    # <html>: giữ nguyên class nếu có
    def htmltag(m):
        cls = re.search(r'\sclass="[^"]*"', m.group(0))
        return '<html lang="%s" data-ui="%s" data-single="%s"%s>' % (
            LANGS[lang]["htmllang"], lang, lang, cls.group(0) if cls else "")

    html = re.sub(r"<html[^>]*>", htmltag, html, count=1)
    return html


# ---------------------------------------------------------------- dựng

def build_one(src, lang, table):
    raw = io.open(os.path.join(SRC, src), encoding="utf-8").read()
    digest = hashlib.sha256(raw.encode("utf-8")).hexdigest()[:16]
    page = PAGES[src]
    html = keep_only(raw, lang)
    html = bake_alt(html, lang, table)
    html = rewrite_head(html, src, lang, page)
    # lùi đường dẫn trước, chèn liên kết ngôn ngữ sau: các liên kết ấy đã tự tính
    # đúng bậc rồi, cho qua reroot một lần nữa là thành ../../
    if LANGS[lang]["dir"]:
        html = reroot(html)
    html = html.replace(lang_switcher_src(raw), lang_links(page, lang))
    return STAMP.format(src=src, digest=digest) + html


def lang_switcher_src(raw):
    m = re.search(r'<div class="lang"[^>]*>.*?</div>', raw, re.S)
    if not m:
        raise ValueError("không thấy khối chọn ngôn ngữ")
    return m.group(0)


def main():
    check = "--check" in sys.argv
    table = alt_table()
    stale = []
    for src in PAGES:
        for lang in ORDER:
            d = LANGS[lang]["dir"]
            out = os.path.join(ROOT, d, src) if d else os.path.join(ROOT, src)
            text = build_one(src, lang, table)
            old = io.open(out, encoding="utf-8").read() if os.path.exists(out) else None
            if check:
                if old != text:
                    stale.append(os.path.relpath(out, ROOT))
                continue
            if old != text:
                if d:
                    os.makedirs(os.path.join(ROOT, d), exist_ok=True)
                io.open(out, "w", encoding="utf-8").write(text)
                print("  viết  %s (%d KB)" % (os.path.relpath(out, ROOT), len(text) // 1024))
            else:
                print("  giữ   %s" % os.path.relpath(out, ROOT))
    if check:
        if stale:
            print("LỆCH BẢN GỐC: " + ", ".join(stale))
            return 1
        print("sáu bản đều khớp src/")
    return 0


if __name__ == "__main__":
    sys.exit(main())
