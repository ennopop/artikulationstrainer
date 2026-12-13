# Ergebnis Spracherkennungs-Test (Aufgabe 0)

Gerät: iPhone, iOS 18.7, Safari. Testsatz: „Ähm, die Frühschicht beginnt heute, äh, in Gang drei.“

## Teil A: In Safari (13.12.2026)

| Versuch | Knopf | Erkannter Text | Aufnahme |
|---|---|---|---|
| 1 | 1 | „Die Frühschicht beginnt heute in Gang drei“ | – |
| 2 | 1 | leer, Fehler `aborted (No speech detected)` | – |
| 3 | 1 | leer, Fehler `aborted (No speech detected)` | – |
| 4 | 2 | leer, Fehler `aborted (No speech detected)` | 0 KB, nicht abspielbar |
| 5 | 2 | „Die Frühschicht beginnt heute in Gang drei“ | 125 KB, abspielbar |
| 6 | 2 | leer, Fehler `aborted (No speech detected)` | 0 KB, nicht abspielbar |
| 7 | 2 | „Die Frühschicht beginnt heute im Gang drei“ | 212 KB, abspielbar |
| 8 (nach Abspielen) | 1 | leer, Fehler `aborted (No speech detected)` | – |

**Beobachtungen**

- Nur 3 von 8 Versuchen lieferten Text. Bei den Fehlversuchen meldet Safari „Ton kommt an“, hört aber keine Sprache und bricht nach etwa 5 Sekunden ab.
- Wenn Text kam, war der Satz gut verständlich erkannt (einmal „im“ statt „in“).
- **„ähm“ und „äh“ fehlen in allen erkannten Texten.** Safari filtert Füllwörter heraus. Automatisches Füllwort-Zählen ist damit nicht möglich.
- Wenn die Erkennung keine Sprache hörte, war auch die gleichzeitige Aufnahme leer (0 KB). Erkennung und Aufnahme gleichzeitig zu betreiben ist also unzuverlässig.
- Nach dem Abspielen funktionierte die Erkennung nicht (Versuch 8).
- Audioformat in Safari: `audio/mp4; codecs=mp4a.40.2`.

## Teil B: Vom Home-Bildschirm

Noch offen.

## Bewertung

Noch offen. Sie hängt laut Plan von Teil B ab. Unabhängig davon steht schon fest: Automatisches Füllwort-Zählen geht mit der Safari-Spracherkennung nicht.
