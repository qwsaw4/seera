# Fonts in this directory

87 woff2 files, 2.0 MB, covering 14 families. They were fetched from the Google
Fonts CSS API by `get_fonts.py` in this directory, and `fonts.css` maps them to the
`@font-face` rules the generators load. The files are subsetted web fonts served by
that API, not the original TTFs.

Every one of the 14 families is published by Google Fonts under the **SIL Open Font
License 1.1**. Checked against `google/fonts` (`ofl/<family>/OFL.txt`) on 28 December
2026, one family at a time, not from memory.

| Family | Files | Copyright line | Reserved Font Name |
| --- | --- | --- | --- |
| IBM Plex Sans Arabic | 20 | © 2017 IBM Corp. | **"Plex"** |
| Tajawal | 10 | 2018 Boutros International | none |
| Almarai | 8 | 2019 The Almarai Project Authors | none |
| Inter | 7 | 2020 The Inter Project Authors | none |
| Manrope | 6 | 2018 The Manrope Project Authors | none |
| Amiri | 6 | 2010-2022 The Amiri Project Authors | none |
| Oswald | 5 | 2016 The Oswald Project Authors | none |
| Cormorant Garamond | 5 | 2015 the Cormorant Project Authors | none |
| Readex Pro | 4 | 2018 The Readex Pro Project Authors | **"RevReading Lexend"** |
| Playfair Display | 4 | 2017 The Playfair Display Project Authors | **"Playfair Display"** |
| El Messiri | 4 | 2015 The El Messiri Project Authors | none |
| Cairo | 3 | 2009 The Cairo Project Authors | none |
| Archivo | 3 | 2020 The Archivo Project Authors | none |
| Bebas Neue | 2 | © 2010 by Dharma Type | none |

## What the three Reserved Font Names mean

A Reserved Font Name restricts one thing: what a **modified** version of the font may
be called. It does not restrict use, embedding or redistribution of the unmodified
font, which is what happens here. If someone edits one of these three families and
ships it, they have to rename it: IBM Plex Sans Arabic cannot stay "Plex", Readex Pro
cannot stay "RevReading Lexend", and Playfair Display cannot stay "Playfair Display".
The other eleven carry no such restriction.

## The licence text

The full OFL 1.1 text is not vendored in this directory; it is the same standard
licence for all 14, one copy per family at
`https://github.com/google/fonts/tree/main/ofl/<family>/OFL.txt`. If this repository
is ever published anywhere the fonts are served from, the licence text should travel
with them.

## Dependencies of the archive, not of the site

Two things the generators need that are not in this repository:

- `portfolio.py` and the other render scripts need a **Chrome binary** on the machine.
- `get_fonts.py` needs **network access and curl** to re-fetch the families from the
  CSS API.

Nothing on the published site reads this directory. These are the dependencies of
regenerating the images, and they belong in writing rather than in someone's head.
