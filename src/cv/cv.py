"""Helper functions for CV conversion.

python typst library

Install the typst compiler (0.15.1, the version the committed PDF is built with):
https://github.com/typst/typst/releases

Every font the CV uses is in src/cv/typst/fonts/ (Source Sans Pro, Source Sans 3,
Roboto and Font Awesome), and the build ignores the system fonts, so the PDF does
not depend on the fonts installed on the machine that builds it.

Build the PDF CV from src/cv/typst/ (cv_conf.typ, lang.toml and Koenig.png are
in that folder). The default build is the unsigned one the website serves:
cd src/cv/typst && typst compile --ignore-system-fonts --font-path fonts cv.typ ../../../public/assets/cv/Koenig_CV.pdf

A signed copy adds the handwritten signature images/koenig_signature.png,
which is gitignored and must be copied into src/cv/typst/images/ locally:
cd src/cv/typst && typst compile --ignore-system-fonts --font-path fonts --input signature=true cv.typ

typst compile cv/cv.typ cv_html/cv.html --features html

"""
from pathlib import Path


if __name__ == "__main__":
    import typst
    cv_typst: Path = Path(__file__).parent / "results/cv/cv.typ"
    cv_html: Path = Path(__file__).parent / "results/cv_html/cv.html"


    typst.compile(str(cv_typst), format="html", output=str(cv_html))