"""Télécharge les polices Google utilisées par le site et les héberge dans fonts/.

À relancer après avoir ajouté une icône Material Symbols (liste ICONES ci-dessous) :
    python outils/polices.py
Écrit fonts/*.woff2, css/fonts.css (Archivo + icônes) et css/pixel.css (Silkscreen, chargé par les jeux).
"""
import pathlib
import re
import urllib.request

RACINE = pathlib.Path(__file__).resolve().parent.parent
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"

ICONES = ("ac_unit,arrow_back,arrow_downward,arrow_forward,arrow_upward,brush,check,close,code,content_copy,"
          "dark_mode,delete,deployed_code,download,emoji_events,expand_less,expand_more,ink_eraser,light_mode,"
          "lock,movie,nightlight,north_east,pan_tool,pause,play_arrow,skull,undo")

FEUILLES = {
    "fonts.css": [
        ("archivo", "family=Archivo:wdth,wght@62..100,400..900&display=swap"),
        ("icones", "family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,300..500,0,0"
                   f"&icon_names={ICONES}&display=block"),
    ],
    "pixel.css": [("silkscreen", "family=Silkscreen:wght@400;700&display=swap")],
}
SOUS_ENSEMBLES = {"latin", "latin-ext"}  # le site est en français et en anglais


def lire(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()


def main() -> None:
    (RACINE / "fonts").mkdir(exist_ok=True)
    for feuille, familles in FEUILLES.items():
        sortie = [f"/* Généré par outils/polices.py, ne pas modifier à la main. */\n"]
        for nom, requete in familles:
            css = lire(f"https://fonts.googleapis.com/css2?{requete}").decode()
            for bloc in re.findall(r"(?:/\* ([\w-]+) \*/\s*)?(@font-face \{.*?\})", css, re.S):
                sous_ensemble, regle = bloc
                if sous_ensemble and sous_ensemble not in SOUS_ENSEMBLES:
                    continue
                poids = re.search(r"font-weight: (\d+)", regle).group(1)
                fichier = f"{nom}-{poids}-{sous_ensemble or 'all'}.woff2"
                url = re.search(r"url\((.*?)\)", regle).group(1)
                (RACINE / "fonts" / fichier).write_bytes(lire(url))
                sortie.append(re.sub(r"url\(.*?\)", f"url(../fonts/{fichier})", regle) + "\n")
        (RACINE / "css" / feuille).write_text("".join(sortie), encoding="utf-8")
        print("écrit", feuille)


if __name__ == "__main__":
    main()
