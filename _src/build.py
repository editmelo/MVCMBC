"""Builds the site's HTML pages from _src/.

Edit the shared header/footer in _src/layout.html and each page's content in
_src/pages/<name>.html, then run:  python3 _src/build.py
The finished .html files are written to the site folder (one level up).
"""
import re
from pathlib import Path

SRC = Path(__file__).resolve().parent
OUT = SRC.parent

PAGES = {
    # name: (title, description, top-level nav item to mark current)
    "index": ("Mt. Vernon Community Missionary Baptist Church | Indianapolis",
              "A beacon of light on Indianapolis's Westside since 1927. Sunday School 9 AM, Worship 10 AM at 709 North Belmont Avenue.",
              "home"),
    "our-story": ("Our Story | Mt. Vernon Community M.B. Church",
                  "From a living room on Miley Avenue in 1927 to our centennial in 2027: the history and pastors of Mount Vernon.",
                  "about"),
    "beliefs": ("What We Believe | Mt. Vernon Community M.B. Church",
                "The Mount's mission, vision, community connection, missionary mandate, Baptist beliefs and church covenant.",
                "about"),
    "ministries": ("Ministries | Mt. Vernon Community M.B. Church",
                   "Food pantry, clothing, evangelism, youth, S.W.A.T. and more: find your place to serve at Mt. Vernon.",
                   "ministries"),
    "visit": ("Plan a Visit | Mt. Vernon Community M.B. Church",
              "What to expect on Sunday at 709 North Belmont Avenue, and an online visitor card so the church family can welcome you.",
              "visit"),
    "gather": ("Events & Prayer | Mt. Vernon Community M.B. Church",
               "Weekly worship, Bible study and Zoom prayer times, upcoming dates, and the Focused Fasting guide.",
               "connect"),
    "assistance": ("Assistance Requests | Mt. Vernon Community M.B. Church",
                   "Need food, clothing, a ride or prayer? Send an assistance request and someone from Mt. Vernon will call you.",
                   "connect"),
    "give": ("Ways to Give | Mt. Vernon Community M.B. Church",
             "Give online, with Givelify, Cash App ($mtvernonindy) or Zelle, or in person at Sunday worship.",
             "give"),
}

layout = (SRC / "layout.html").read_text()

for name, (title, desc, current) in PAGES.items():
    body = (SRC / "pages" / f"{name}.html").read_text()
    # <summary> may only contain phrasing content and headings
    body = re.sub(r"(<summary>.*?)<p>(.*?)</p></summary>", r'\1<span class="sum">\2</span></summary>', body)
    html = (layout.replace("{{TITLE}}", title.replace("&", "&amp;"))
                  .replace("{{DESC}}", desc)
                  .replace("{{BODY}}", body.rstrip()))
    html = html.replace("{{CUR_home}}", ' aria-current="page"' if current == "home" else "")
    html = html.replace("{{CUR_visit}}", ' aria-current="page"' if current == "visit" else "")
    html = html.replace("{{CUR_give}}", ' aria-current="page"' if current == "give" else "")
    for key in ("about", "connect", "ministries"):
        html = html.replace("{{CURB_%s}}" % key, ' data-current="true"' if current == key else "")
    (OUT / f"{name}.html").write_text(html)
    print("built", name)
