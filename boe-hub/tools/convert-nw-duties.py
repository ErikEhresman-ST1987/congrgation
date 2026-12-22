"""Convert a text-based, single-page NW Scheduler Duties Person List PDF to BOE Hub JSON.
Requires pdfplumber. Reject unfamiliar layouts and count mismatches; do not guess.
Usage: python convert-nw-duties.py report.pdf output.json
"""
import argparse
import datetime as dt
import json
import re
import unicodedata
from pathlib import Path
import pdfplumber

def clean(s):
    return " ".join(s.split())

def key(s):
    return unicodedata.normalize("NFKC", clean(s)).lower()

def extract(path):
    with pdfplumber.open(path) as pdf:
        if len(pdf.pages) != 1:
            raise ValueError("Expected a single-page Duties Person List; review this layout manually.")
        p = pdf.pages[0]
        txt = p.extract_text() or ""
        if "Duties Person List" not in txt:
            raise ValueError("Expected a text-based Duties Person List report.")
        lines = sorted((e for e in p.edges if e["orientation"] == "h" and e["x1"]-e["x0"] > p.width*.65), key=lambda e:e["top"])
        if len(lines) != 3:
            raise ValueError("Unrecognized report boundaries.")
        divider, top, bottom = lines
        x0,x1=top["x0"],top["x1"]
        y0,y1=top["top"],bottom["top"]
        splits=sorted({round(e["x0"],3) for e in p.edges if e["orientation"]=="v" and x0<e["x0"]<x1 and divider["top"]<e["top"]<y0 and abs(e["bottom"]-y0)<2})
        xs=[x0,*splits,x1]
        if not 2<=len(xs)-1<=30 or any(b-a<20 for a,b in zip(xs,xs[1:])):
            raise ValueError("Unrecognized duty columns.")
        groups=[]
        for a,b in zip(xs,xs[1:]):
            header=clean(p.crop((a,divider["top"],b,y0)).extract_text() or "")
            names=[clean(n) for n in (p.crop((a,y0,b,y1)).extract_text() or "").splitlines() if clean(n)]
            footer=clean(p.crop((a,y1,b,min(y1+16,p.height))).extract_text() or "")
            if not header or not re.fullmatch(r"\d+", footer) or int(footer)!=len(names):
                raise ValueError(f"Column {len(groups)+1}: heading or printed count mismatch; review manually.")
            if len(header)>160 or any(len(n)>120 for n in names) or len({key(n) for n in names})!=len(names):
                raise ValueError(f"Column {len(groups)+1}: invalid or duplicate name.")
            groups.append({"duty":header,"people":names})
        if len({key(g["duty"]) for g in groups})!=len(groups) or not any(g["people"] for g in groups):
            raise ValueError("Empty roster or repeated duty headings; review manually.")
        m=re.search(r"Printed\s+(\d{4}/\d{1,2}/\d{1,2})",txt)
        report_date=dt.datetime.strptime(m.group(1),"%Y/%m/%d").date().isoformat() if m else None
        return {"app":"boe-hub","formatVersion":1,"kind":"nw-duties","createdAt":dt.datetime.now(dt.timezone.utc).isoformat(),"sourceReport":"Duties Person List","reportDate":report_date,"groups":groups}

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pdf",type=Path)
    parser.add_argument("output",type=Path)
    args=parser.parse_args()
    data=extract(args.pdf)
    with args.output.open("x",encoding="utf-8") as f:
        json.dump(data,f,ensure_ascii=False,indent=2)
        f.write("\n")
    print(f"Verified {len(data['groups'])} columns, {sum(len(g['people']) for g in data['groups'])} duty/person entries.")
if __name__=="__main__":
    main()
