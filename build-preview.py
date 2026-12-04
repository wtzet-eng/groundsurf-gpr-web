"""Rebuild the standalone offline HTML from the reviewed template and local modules."""
from pathlib import Path
from urllib.parse import quote
root=Path(__file__).resolve().parent
s=(root/"src/processor-template.html").read_text()
for tag,filename in (("VELOCITY_ENGINE","velocity-engine.cjs"),("SURVEY_ENGINE","survey-engine.cjs"),("SUGGESTIONS","suggestions.cjs"),("ENHANCEMENT","enhancement.cjs"),("RECIPES","recipes.cjs"),("WORKSPACE","workspace.js")):
    token="@@" + tag + "@@"
    assert s.count(token)==1
    s=s.replace(token,(root/"src"/filename).read_text())
s=s.replace("@@FAVICON_DATA@@","data:image/svg+xml,"+quote((root/"favicon.svg").read_text(),safe=""))
(root/"GroundSurf-GPR.html").write_text(s)
