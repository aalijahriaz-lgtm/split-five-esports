from pathlib import Path
from html import escape
from http.server import SimpleHTTPRequestHandler, HTTPServer
import sqlite3
import webbrowser

ROOT = Path(__file__).resolve().parent


def read(name):
    return (ROOT / name).read_text(encoding="utf8")


def build():
    connection = sqlite3.connect(ROOT / "arena.db")
    connection.row_factory = sqlite3.Row

    rows = connection.execute("SELECT * FROM games ORDER BY rank").fetchall()
    connection.close()

    games = []

    for row in rows:
        game = {key: escape(str(row[key])) for key in row.keys()}
        game["width"] = round(100 * row["hours"] / rows[0]["hours"], 2)
        games.append(game)

    layout = read("layout.html")
    cards = []
    pages = {}

    for index, game in enumerate(games):
        following = games[(index + 1) % len(games)]
        cards.append(read("card.html").format(**game))

        article = read("guide.html").format(
            **game,
            next_slug=following["slug"],
            next_title=following["title"]
        )

        pages[game["slug"] + ".html"] = layout.format(
            title=game["title"],
            color=game["color"],
            content=article
        )

    pages["index.html"] = layout.format(
        title="Top five esports games",
        color="bbfa49",
        content=read("home.html").format(cards="\n".join(cards))
    )

    return pages


class Blog(SimpleHTTPRequestHandler):

    def do_GET(self):
        name = self.path.split("?")[0][1:] or "index.html"

        if name in ("style.css", "motion.js"):
            return super().do_GET()

        page = build().get(name)

        if page is None:
            return self.send_error(404)

        data = page.encode("utf8")
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_HEAD(self):
        self.send_error(405)


if __name__ == "__main__":
    import os

    os.chdir(ROOT)

    for filename, page in build().items():
        (ROOT / filename).write_text(page, encoding="utf8")

    server = HTTPServer(("127.0.0.1", 8080), Blog)

    print("Open http://127.0.0.1:8080 - Press Ctrl+C to stop")
    webbrowser.open("http://127.0.0.1:8080")
    server.serve_forever()
