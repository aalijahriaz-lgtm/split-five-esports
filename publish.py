from pathlib import Path
from shutil import copy
from server import build

output = Path("public")
output.mkdir(exist_ok=True)

for name, html in build().items():
    (output / name).write_text(html, encoding="utf8")

for name in ["motion.js", "style.css"]:
    copy(name, output / name)
