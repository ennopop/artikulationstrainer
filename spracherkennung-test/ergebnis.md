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
- Bei den Fehlversuchen wurde laut Enrico sofort gesprochen. Bei 4 und 6 hat er selbst auf Stopp gedrückt (nach ca. 4 bis 5 Sekunden); die Aufnahme war trotzdem leer.
- Nach dem Abspielen funktionierte die Erkennung nicht (Versuch 8).
- Audioformat in Safari: `audio/mp4; codecs=mp4a.40.2`.

## Teil B: Vom Home-Bildschirm (13.12.2026)

| Versuch | Knopf | Erkannter Text | Aufnahme |
|---|---|---|---|
| 1 | 1 | „Die Frühschicht beginnt heute in Gang drei“ | – |
| 2 | 1 | leer, Fehler `aborted (No speech detected)` | – |
| 3 | 1 | „Die Frühschicht beginnt heute im Gang drei“ | – |
| 4 | 2 | leer, Fehler `aborted (No speech detected)` | 0 KB, nicht abspielbar |
| 5 | 2 | leer, Fehler `aborted (No speech detected)` | 0 KB, nicht abspielbar |
| 6 | 2 | leer, Fehler `aborted (No speech detected)` | 0 KB, nicht abspielbar |

**Beobachtungen**

- Nur Erkennung: 2 von 3 Versuchen lieferten Text, gut verständlich.
- Erkennung und Aufnahme gleichzeitig: 0 von 3. Kein Text, jede Aufnahme leer.
- Der Test „nach dem Abspielen erneut erkennen“ war nicht möglich, weil es nichts abzuspielen gab.
- „ähm“ und „äh“ fehlen auch hier.

## Bewertung: **nicht tauglich**

Die Bedingung im Plan war: vom Home-Bildschirm 3 von 3 Versuchen mit Text, der Satz verständlich erkannt, Aufnehmen und Abspielen gehen weiter. Erfüllt waren nur 2 von 3 mit Text, und Aufnehmen und Abspielen gingen zusammen mit der Erkennung gar nicht.

- Füllwörter: Safari entfernt „ähm“ und „äh“. **Automatisches Füllwort-Zählen ist nicht möglich.**
- Version 1 bleibt wie geplant: ohne Spracherkennung.
- Offen und wichtig für Aufgabe 4: Ob die **Aufnahme allein** (ohne Erkennung) vom Home-Bildschirm zuverlässig funktioniert, hat dieser Test nicht geprüft.
