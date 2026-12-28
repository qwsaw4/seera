# The menu page, from the same brief the print sheet reads

`pipeline/menu/menu_page.py` reads a `seera.menu/1` brief (the designer's schema, copy in
`pipeline/menu/menu-brief.schema.json`) and writes the QR page. One order, one file: the print
sheet, the page and the card all read it, and the page re-defines nothing.

    python3 pipeline/menu/menu_page.py brief.json --out menu/<slug>/
    python3 pipeline/menu/menu_page.py brief.json --check menu/<slug>/index.html

The refusals are the print side's, because they are the same refusals:

- an item with no name, or no readable price, is dropped and named in a `note:` line
- `p` as a list is a tiered section: size labels in a header row, rows carry no price; lists of
  mixed length print inline instead, because a header over rows that do not all have three prices
  would lie
- a section whose items all drop is dropped and named
- Arabic-Indic digits, `35 جنيه`, `35.00` and `35` all read as 35
- no em dash reaches the page: the build translates it to `·` and asserts none is left

`--check` reads the page back and compares headings, items and prices against the brief, which is
how mazaj is held to the generator: `PASS: 4 sections, 10 items, 10 priced rows`.

One field was added to the schema for the page side: `notes` (an array of the shop's own lines that
are not items, such as additions and their price). The designer's copy needs it too, or the two
sides drift apart at the first shop that has a note.

Still to build, in this order: the QR (encode, then decode the image back and compare) and the card,
then one real café menu end to end.
