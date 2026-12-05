#!/usr/bin/env python3
"""Notes de version affichées dans l'application (fenêtre « Nouveautés »), écrites à partir des commits d'une plage git.

Seul ce qui change l'expérience de l'utilisateur est détaillé ; le reste (technique, petits réglages) tient en une seule ligne neutre.
Pour chaque commit :
  - ligne `Notes: <phrase>` dans le message (plusieurs possibles) : chaque phrase devient une ligne, telle quelle ;
  - ligne `Notes: -` : changement sans effet visible, il compte dans la ligne neutre « Optimisations et améliorations diverses. » (une fois par version) ;
  - aucune ligne `Notes:` : le sujet du commit est la phrase (il doit alors être écrit pour l'utilisateur, en français courant).
Sont ignorés : les fusions et les sujets qui commencent par merge, ci, docs, chore, mémoire, memory.

Usage : release_notes.py <plage git>   (écrit une ligne « - … » par nouveauté sur la sortie standard)
"""
import re
import subprocess
import sys

NEUTRAL = "Optimisations et améliorations diverses."
SKIP = re.compile(r"^(merge|ci|docs|chore|mémoire|memory)\b", re.I)
MAX_LINES = 40


def notes(raw: str) -> list[str]:
    items: list[str] = []
    neutral = False
    for commit in raw.split("\x1e"):
        commit = commit.strip()
        if not commit:
            continue
        lines = commit.split("\n")
        subject = lines[0].strip()
        if SKIP.match(subject):
            continue
        given = [m.group(1).strip() for m in (re.match(r"^Notes:\s*(.+?)\s*$", l) for l in lines[1:]) if m]
        for text in given or [subject]:
            if text == "-":
                neutral = True
            elif text not in items:
                items.append(text)
    if neutral and NEUTRAL not in items:
        items.append(NEUTRAL)
    return items[:MAX_LINES] or [NEUTRAL]


def main() -> None:
    rng = sys.argv[1]
    raw = subprocess.run(["git", "log", rng, "--no-merges", "--pretty=%x1e%B"], capture_output=True, text=True, check=True).stdout
    for line in notes(raw):
        print("- " + line)


if __name__ == "__main__":
    main()
