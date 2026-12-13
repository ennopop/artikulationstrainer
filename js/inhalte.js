// Alle Trainingsinhalte. Du-Form, Alltag aus der Palettenkommissionierung.
// Keine echten Namen, keine Firmendaten (Namen in Beispielen sind erfunden).

// Stufen der Übungsbibliothek: vom Lockern über Laute und Silben bis zum freien Sprechen.
export const STUFEN = [
  { id: 'lockern', titel: 'Haltung und Lockern' },
  { id: 'atmen', titel: 'Atmung' },
  { id: 'stimme', titel: 'Stimme und Resonanz' },
  { id: 'silben', titel: 'Silben' },
  { id: 'woerter', titel: 'Wörter' },
  { id: 'saetze', titel: 'Sätze und Zungenbrecher' },
  { id: 'text', titel: 'Text' },
  { id: 'frei', titel: 'Freies Sprechen' },
];

export const UEBUNGEN = [
  // Haltung und Lockern
  { id: 'u-stand', stufe: 'lockern', titel: 'Stabiler Stand', text: 'Füße hüftbreit, Gewicht auf beiden Beinen, Knie locker. Kopf aufrecht, als zöge ein Faden am Scheitel. So stehst du auch bei jeder Ansage.' },
  { id: 'u-schultern', stufe: 'lockern', titel: 'Schultern und Nacken lösen', text: 'Schultern 5 Mal hoch zu den Ohren ziehen und fallen lassen. Dann den Kopf langsam zur rechten und zur linken Schulter neigen, je 3 Atemzüge.' },
  { id: 'u-kiefer', stufe: 'lockern', titel: 'Kiefer lockern', text: 'Unterkiefer locker hängen lassen, Mund leicht offen. Den Kiefer sanft nach links und rechts bewegen, 20 Sekunden. Nichts drücken, nichts erzwingen.' },
  { id: 'u-lippen', stufe: 'lockern', titel: 'Lippenflattern', text: 'Luft durch lockere Lippen blasen, bis sie flattern: „brrr“. Dabei einen Ton summen, erst tief, dann hoch. 20 Sekunden.' },
  { id: 'u-zunge', stufe: 'lockern', titel: 'Zunge kreisen', text: 'Mund geschlossen. Mit der Zunge außen an den Zähnen entlang kreisen, 5 Mal rechts, 5 Mal links. Dann Zunge seitlich und auf und ab bewegen.' },
  { id: 'u-kauen', stufe: 'lockern', titel: 'Kauen und summen', text: 'Mit lockerem Kiefer übertrieben kauen, als hättest du einen großen Bissen im Mund. Dabei „mmm“ summen. 20 Sekunden.' },
  // Atmung
  { id: 'u-f-atmung', stufe: 'atmen', titel: 'Ausatmen auf „f“', text: '4 Sekunden durch die Nase einatmen, der Bauch hebt sich. 8 Sekunden gleichmäßig auf „fffff“ ausatmen. 10 Mal. Schultern bleiben unten.' },
  { id: 'u-s-atmung', stufe: 'atmen', titel: 'Ausatmen auf „s“', text: 'Wie bei „f“, aber auf ein scharfes „sssss“. Versuche, das Ausatmen bis 12 Sekunden zu verlängern, ohne zu pressen.' },
  { id: 'u-bauch', stufe: 'atmen', titel: 'Bauchatmung im Liegen', text: 'Auf dem Rücken liegen, ein Buch auf dem Bauch. Beim Einatmen hebt sich das Buch, beim Ausatmen sinkt es. 2 Minuten, am besten abends.' },
  { id: 'u-zaehlen', stufe: 'atmen', titel: 'Zählen auf einem Atem', text: 'Tief einatmen, dann ruhig und deutlich zählen: „eins, zwei, drei …“. Wie weit kommst du, ohne zu hetzen? Ziel: über 20.' },
  // Stimme und Resonanz
  { id: 'u-summen', stufe: 'stimme', titel: 'Summen auf „m“', text: 'Lippen locker geschlossen, auf „mmm“ summen, bis Lippen und Nase leicht kribbeln. Erst in Sprechhöhe, dann etwas tiefer. 30 Sekunden.' },
  { id: 'u-summen-silbe', stufe: 'stimme', titel: 'Vom Summen in die Silbe', text: 'Summen und dann öffnen: „mmmma – mmmme – mmmmi – mmmmo – mmmmu“. Der Klang soll so voll bleiben wie beim Summen.' },
  { id: 'u-strohhalm', stufe: 'stimme', titel: 'Strohhalm', text: 'Einen Ton durch einen Strohhalm summen. Dann mit der Stimme langsam hoch und runter gleiten, wie eine Sirene. Zum Schluss eine kleine Melodie. Das entlastet die Stimme.' },
  // Silben
  { id: 'u-ptk', stufe: 'silben', titel: 'Harte Konsonanten', text: '„ptk“, „pep“, „tet“, „kek“ überdeutlich sprechen, je 10 Mal. Die Laute kurz und knackig, mit hörbarem Luftstoß.' },
  { id: 'u-vokale', stufe: 'silben', titel: 'Vokalreihe', text: '„ma – me – mi – mo – mu“. Beim „a“ den Mund weit öffnen, beim „i“ breit ziehen, beim „u“ die Lippen spitzen. 5 Durchgänge, dann rückwärts.' },
  { id: 'u-pataka', stufe: 'silben', titel: 'Silbenkette pa-ta-ka', text: '„pa-ta-ka, pa-ta-ka …“ erst langsam und gleichmäßig, dann schneller. Nur so schnell, wie jede Silbe noch sauber klingt.' },
  { id: 'u-badaga', stufe: 'silben', titel: 'Silbenkette ba-da-ga', text: 'Wie pa-ta-ka, aber weich: „ba-da-ga“. Danach im Wechsel: „pa-ba, ta-da, ka-ga“. Hör auf den Unterschied zwischen hart und weich.' },
  // Wörter
  { id: 'u-endungen', stufe: 'woerter', titel: 'Endungen vollständig', text: 'Mit hörbarem Ende: laden, geladen, Ladungen. Packen, gepackt, Packstücke. Prüfen, geprüft, Prüfungen. Kein „-en“ verschlucken.' },
  { id: 'u-haeufungen', stufe: 'woerter', titel: 'Konsonanten-Häufungen', text: 'Langsam und vollständig: Obstkiste, Herbststurm, Wechselschicht, Nachschubzone, Schrumpfschlauch, Strichcodescanner. Jeder Laut zählt.' },
  { id: 'u-lagerwoerter', stufe: 'woerter', titel: 'Wörter aus dem Lager', text: 'Kommissionierung, Ladungssicherung, Nachschub, Gitterbox, Wareneingang, Rampenbelegung. Erst Silbe für Silbe, dann flüssig.' },
  // Sätze und Zungenbrecher
  { id: 'u-fischers', stufe: 'saetze', titel: 'Fischers Fritz', text: 'Fischers Fritz fischt frische Fische, frische Fische fischt Fischers Fritz. Erst langsam, nur so schnell wie fehlerfrei.' },
  { id: 'u-blaukraut', stufe: 'saetze', titel: 'Blaukraut', text: 'Blaukraut bleibt Blaukraut und Brautkleid bleibt Brautkleid. Jedes „t“ am Ende hörbar.' },
  { id: 'u-zwetschgen', stufe: 'saetze', titel: 'Zwetschgenzweige', text: 'Zwischen zwei Zwetschgenzweigen zwitschern zwei Schwalben. Das „z“ scharf, das Tempo ruhig.' },
  { id: 'u-gang-acht', stufe: 'saetze', titel: 'Gang acht', text: 'Im Gang acht stapelt der Stapler acht Paletten akkurat. Achte auf „ng“ und die harten „t“.' },
  { id: 'u-kirschkerne', stufe: 'saetze', titel: 'Kirschkerne', text: 'Klitzekleine Kinder können keine kleinen Kirschkerne knacken. Die „k“ kurz und knackig.' },
  // Text
  { id: 'u-ueberdeutlich', stufe: 'text', titel: 'Überdeutliches Lesen', text: 'Einen Text laut lesen und bewusst übertreiben: jeder Konsonant, jede Endung, weite Vokale. Das ist die am besten belegte Übung für mehr Verständlichkeit.' },
  { id: 'u-betonung', stufe: 'text', titel: 'Betonung', text: 'Einen Satz fünfmal sprechen und jedes Mal ein anderes Wort betonen: „Wir fangen heute mit Gang drei an.“ Wie ändert sich die Bedeutung?' },
  { id: 'u-sinnabschnitte', stufe: 'text', titel: 'In Sinnabschnitten sprechen', text: 'Einen Text in Sinnabschnitte teilen und nach jedem Abschnitt kurz atmen. Nicht nach Zeilen sprechen, sondern nach Gedanken.' },
  { id: 'u-korken', stufe: 'text', titel: 'Korken', text: 'Einen Korken nur sanft zwischen die Vorderzähne nehmen, nicht festbeißen. Einen kurzen Text deutlich lesen, dann denselben ohne Korken und beide Aufnahmen vergleichen. Höchstens 3 bis 5 Minuten. Bei Kieferschmerz, Halskratzen oder rauer Stimme sofort aufhören.' },
  // Freies Sprechen
  { id: 'u-fuenfsatz', stufe: 'frei', titel: 'Fünfsatz', text: 'In fünf Sätzen sprechen: 1. Einstieg, 2. bis 4. drei Schritte zur Begründung, 5. Zielsatz. Zum Beispiel zu: „Warum prüfen wir jede Palette zweimal?“' },
  { id: 'u-sechzig', stufe: 'frei', titel: '60 Sekunden zu einer Frage', text: 'Eine Frage ziehen, 10 Sekunden nachdenken, 60 Sekunden frei sprechen. Das Wichtigste zuerst, dann ein Beispiel, dann ein Schlusssatz.' },
  { id: 'u-pause-statt-aeh', stufe: 'frei', titel: 'Pause statt „äh“', text: 'Frei zu einem Thema sprechen und jedes Mal, wenn ein „äh“ kommen will, stattdessen schweigen und einatmen. Die Pause wirkt sicherer als das „äh“.' },
];

// Feste Übungssätze aus dem Bauplan, erst langsam, dann flüssig.
export const UEBUNGSSAETZE = [
  { id: 's-paul', titel: 'P', text: 'Paul packt pünktlich pralle Paletten.' },
  { id: 's-tina', titel: 'T', text: 'Tina tippt die Touren tatsächlich täglich.' },
  { id: 's-kurt', titel: 'K', text: 'Kurt kontrolliert die kleinen Kisten kurz.' },
  { id: 's-sechs', titel: 'S/Sch', text: 'Sechs Stapler stehen still vor sechs schmalen Schleusen.' },
];

export const LESETEXTE = [
  { id: 'l01', titel: 'Schichtbeginn', text: 'Guten Morgen zusammen. Heute haben wir viel Volumen, vor allem für die Touren nach Norden. Die ersten Lkw stehen um sieben Uhr an der Rampe. Wir fangen mit den großen Aufträgen an und arbeiten uns dann zu den kleinen vor. Wer Fragen hat, kommt direkt zu mir.' },
  { id: 'l02', titel: 'Ladungssicherung', text: 'Eine Palette ist erst fertig, wenn sie sicher steht. Schwere Ware gehört nach unten, leichte nach oben. Die Folie wird straff gewickelt, mindestens drei Lagen am Fuß. Eine wackelige Palette kostet uns später mehr Zeit, als wir jetzt sparen.' },
  { id: 'l03', titel: 'Wege im Lager', text: 'Fußwege und Staplerwege sind getrennt, und das hat einen Grund. Ein Stapler bremst nicht wie ein Auto. Wer quer durch die Gasse läuft, bringt sich und den Fahrer in Gefahr. Wir nutzen die markierten Wege, auch wenn es zehn Meter länger dauert.' },
  { id: 'l04', titel: 'Fehler beim Kommissionieren', text: 'Jeder Fehler beim Kommissionieren landet beim Kunden. Ein falscher Artikel bedeutet eine Reklamation, eine Rücksendung und einen verärgerten Anruf. Deshalb prüfen wir die Artikelnummer, bevor wir greifen, und nicht erst danach. Das dauert zwei Sekunden und spart uns viel Ärger.' },
  { id: 'l05', titel: 'Pausenregelung', text: 'Die Pausen machen wir heute in zwei Gruppen. Gruppe eins geht um halb zehn, Gruppe zwei um zehn. So bleibt jede Rampe besetzt. Bitte seid pünktlich zurück, damit die zweite Gruppe auch pünktlich gehen kann.' },
  { id: 'l06', titel: 'Neue Kollegin', text: 'Ab heute ist eine neue Kollegin bei uns. Sie arbeitet die erste Woche zusammen mit einem erfahrenen Kollegen. Zeigt ihr, wie wir hier arbeiten, und beantwortet ihre Fragen mit Geduld. Jeder von uns hat einmal angefangen.' },
  { id: 'l07', titel: 'Scanner', text: 'Der Scanner ist unser wichtigstes Werkzeug. Wenn ein Gerät Probleme macht, legt ihr es nicht einfach zur Seite. Ihr meldet es sofort, damit wir es tauschen können. Ein defekter Scanner im Regal hilft niemandem.' },
  { id: 'l08', titel: 'Ordnung am Platz', text: 'Am Ende der Schicht ist jeder Platz aufgeräumt. Leere Paletten kommen auf den Stapel, Folienreste in den Container, Kartonagen in die Presse. Die nächste Schicht soll so anfangen können, wie wir heute anfangen wollten.' },
  { id: 'l09', titel: 'Prioritäten', text: 'Nicht alles ist gleich wichtig. Zuerst kommen die Aufträge mit der frühesten Abfahrt. Danach die Eilaufträge. Alles andere folgt der Reihe nach. Wenn ihr unsicher seid, was zuerst dran ist, fragt kurz nach, statt zu raten.' },
  { id: 'l10', titel: 'Hitze in der Halle', text: 'Heute wird es in der Halle sehr warm. Trinkt genug Wasser, auch wenn ihr keinen Durst habt. Wer sich schwindelig fühlt, setzt sich hin und sagt Bescheid. Niemand muss hier den Helden spielen. Gesundheit geht vor Leistung.' },
  { id: 'l11', titel: 'Inventur', text: 'Am Samstag machen wir Inventur. Jeder Gang wird zweimal gezählt, von zwei verschiedenen Teams. Abweichungen schreiben wir sofort auf und klären sie direkt vor Ort. Gründlich zählen ist wichtiger als schnell zählen.' },
  { id: 'l12', titel: 'Rückmeldung', text: 'Wenn euch etwas auffällt, das wir besser machen können, sagt es mir. Das gilt für Abläufe, für Werkzeuge und auch für meine Arbeit. Gute Ideen kommen oft von denen, die jeden Tag in den Gängen unterwegs sind.' },
  { id: 'l13', titel: 'Retouren', text: 'Retouren werden nicht einfach zurück ins Regal gestellt. Zuerst prüfen wir, ob die Ware unbeschädigt ist. Dann buchen wir sie ein und stellen sie auf den richtigen Platz. Eine falsch eingelagerte Retoure ist für den nächsten Kommissionierer ein Suchspiel.' },
  { id: 'l14', titel: 'Gefahrgut', text: 'Gefahrgut erkennt ihr an der orangefarbenen Kennzeichnung. Diese Paletten werden getrennt bereitgestellt und besonders sorgfältig gesichert. Im Zweifel fasst ihr nichts an und holt euch Rat. Hier gibt es kein Ungefähr.' },
  { id: 'l15', titel: 'Übergabe an die Spätschicht', text: 'Zur Übergabe gehören drei Dinge: was fertig ist, was offen ist und was Probleme gemacht hat. Schreibt es kurz auf die Tafel. Die Spätschicht soll nicht raten müssen, wo sie anfangen kann.' },
  { id: 'l16', titel: 'Brandschutz', text: 'Fluchtwege und Feuerlöscher bleiben immer frei. Auch nicht für fünf Minuten wird dort eine Palette abgestellt. Im Ernstfall zählt jede Sekunde, und dann hat niemand Zeit, erst eine Palette wegzufahren.' },
  { id: 'l17', titel: 'Leistung und Qualität', text: 'Wir wollen schnell sein, aber nicht auf Kosten der Qualität. Eine Palette, die doppelt angefasst werden muss, ist am Ende langsamer als eine, die beim ersten Mal stimmt. Sauber arbeiten ist der schnellste Weg.' },
  { id: 'l18', titel: 'Persönliche Schutzausrüstung', text: 'Sicherheitsschuhe und Warnweste sind in der Halle Pflicht, für jeden und zu jeder Zeit. Das gilt auch für kurze Wege und auch für Besucher. Wer keine Ausrüstung hat, holt sie sich, bevor er die Halle betritt.' },
  { id: 'l19', titel: 'Lob für die Woche', text: 'Diese Woche hatten wir die wenigsten Fehler seit Monaten. Das ist euer Verdienst. Ihr habt sorgfältig geprüft, euch gegenseitig geholfen und auch bei viel Druck ruhig gearbeitet. Danke dafür. Genau so machen wir weiter.' },
  { id: 'l20', titel: 'Verspätete Lieferung', text: 'Der Wareneingang von heute früh ist zwei Stunden zu spät gekommen. Deshalb verschieben sich einige Aufträge. Wir ziehen die Touren mit festen Zeitfenstern vor. Die übrigen Aufträge erledigen wir danach. Ich halte euch auf dem Laufenden.' },
  { id: 'l21', titel: 'Stapler-Check', text: 'Vor jeder Fahrt prüft ihr den Stapler: Bremsen, Hupe, Gabeln und Ladestand. Das dauert eine Minute. Fällt euch ein Mangel auf, wird das Fahrzeug abgestellt und gemeldet. Mit einem unsicheren Stapler fährt bei uns niemand.' },
  { id: 'l22', titel: 'Zusammenhalt', text: 'Wenn eine Gasse fertig ist und die andere noch voll, dann helfen wir uns. Niemand steht herum, während ein Kollege allein kämpft. Wir sind erst fertig, wenn alle fertig sind.' },
];

export const THEMEN = [
  { id: 't01', titel: 'Mein Weg in die Logistik', text: 'Erzähl, wie du zu deiner Arbeit gekommen bist und was dich daran hält.' },
  { id: 't02', titel: 'Ein guter Arbeitstag', text: 'Beschreib, woran du am Abend merkst, dass ein Arbeitstag gut gelaufen ist.' },
  { id: 't03', titel: 'Sicherheit im Lager', text: 'Erklär einem neuen Kollegen die drei wichtigsten Sicherheitsregeln in der Halle.' },
  { id: 't04', titel: 'Fehlerquote senken', text: 'Was würdest du tun, um die Fehler beim Kommissionieren zu halbieren?' },
  { id: 't05', titel: 'Der beste Chef', text: 'Beschreib den besten Vorgesetzten, den du je hattest. Was hat ihn ausgemacht?' },
  { id: 't06', titel: 'Stress an der Rampe', text: 'Wie behältst du die Ruhe, wenn drei Lkw gleichzeitig warten?' },
  { id: 't07', titel: 'Neue Mitarbeiter einarbeiten', text: 'Wie sollte die erste Woche für einen neuen Kollegen aussehen?' },
  { id: 't08', titel: 'Ein Werkzeug, das ich verbessern würde', text: 'Welches Gerät oder welchen Ablauf würdest du ändern, und warum?' },
  { id: 't09', titel: 'Pünktlichkeit', text: 'Warum ist Pünktlichkeit im Schichtbetrieb so wichtig? Überzeuge jemanden, der es locker sieht.' },
  { id: 't10', titel: 'Mein Hobby', text: 'Erzähl von etwas, das du in deiner Freizeit gern machst, so dass der Zuhörer es auch ausprobieren möchte.' },
  { id: 't11', titel: 'Kritik annehmen', text: 'Erzähl von einer Rückmeldung, die dir anfangs nicht gefallen hat, dir aber geholfen hat.' },
  { id: 't12', titel: 'Teamgeist', text: 'Was macht ein Team stark? Nenne ein Beispiel aus deinem Alltag.' },
  { id: 't13', titel: 'Digitalisierung im Lager', text: 'Was hat sich durch Scanner und Software verändert? Was ist besser, was schlechter?' },
  { id: 't14', titel: 'Ein schwieriger Tag', text: 'Erzähl von einem Tag, an dem fast alles schiefging, und wie ihr ihn trotzdem geschafft habt.' },
  { id: 't15', titel: 'Motivation', text: 'Wie motivierst du dein Team, wenn die Arbeit eintönig ist?' },
  { id: 't16', titel: 'Kommunikation zwischen Schichten', text: 'Was muss bei der Übergabe zwischen Früh- und Spätschicht unbedingt gesagt werden?' },
  { id: 't17', titel: 'Gesund im Job', text: 'Wie hältst du dich bei körperlicher Arbeit fit? Gib drei Tipps.' },
  { id: 't18', titel: 'Verschiedene Sprachen im Team', text: 'Wie sorgst du dafür, dass dich alle verstehen, auch wenn Deutsch nicht ihre erste Sprache ist?' },
  { id: 't19', titel: 'Eine Entscheidung treffen', text: 'Erzähl von einer Entscheidung, die du schnell treffen musstest. Was hat dir geholfen?' },
  { id: 't20', titel: 'Was ich von meinem Team gelernt habe', text: 'Nenne etwas, das dir ein Mitarbeiter beigebracht hat.' },
  { id: 't21', titel: 'Ordnung', text: 'Warum spart Ordnung am Arbeitsplatz Zeit? Erklär es mit einem Beispiel.' },
  { id: 't22', titel: 'Mein Lieblingsort', text: 'Beschreib einen Ort, an dem du gern bist, so genau, dass man ihn vor sich sieht.' },
  { id: 't23', titel: 'Konflikte im Team', text: 'Zwei Mitarbeiter streiten sich regelmäßig. Wie gehst du vor?' },
  { id: 't24', titel: 'Wenn ich das Lager leiten würde', text: 'Was würdest du als Erstes ändern, wenn du das ganze Lager führen würdest?' },
  { id: 't25', titel: 'Lob aussprechen', text: 'Wie lobst du richtig, so dass es ankommt und nicht wie eine Floskel klingt?' },
  { id: 't26', titel: 'Ein Vorbild', text: 'Wer ist für dich ein Vorbild, und warum?' },
  { id: 't27', titel: 'Hochsaison', text: 'Wie bereitet sich ein Team auf die Wochen mit dem meisten Volumen vor?' },
  { id: 't28', titel: 'Fehler zugeben', text: 'Warum ist es für eine Führungskraft wichtig, eigene Fehler offen zuzugeben?' },
  { id: 't29', titel: 'Der perfekte Arbeitsplatz', text: 'Beschreib deinen idealen Arbeitsplatz: Menschen, Abläufe, Ausstattung.' },
  { id: 't30', titel: 'Ziele für das nächste Jahr', text: 'Was willst du beruflich im nächsten Jahr erreichen? Nenne ein konkretes Ziel.' },
  { id: 't31', titel: 'Ein Tipp für Berufsanfänger', text: 'Welchen einen Rat würdest du jemandem geben, der neu in der Logistik anfängt?' },
  { id: 't32', titel: 'Vertrauen', text: 'Wie gewinnst du das Vertrauen deines Teams, und wie verliert man es?' },
];

export const ANSAGEN = [
  { id: 's01', titel: 'Schichtbeginn mit hohem Volumen', text: 'Heute ist deutlich mehr zu tun als sonst. Die ersten Touren fahren früh ab. Mach eine kurze Ansage zum Schichtbeginn: Was ist heute wichtig, wer fängt wo an?' },
  { id: 's02', titel: 'Prioritäten ändern sich', text: 'Mitten in der Schicht kommt ein Eilauftrag, der in einer Stunde fertig sein muss. Zwei Mitarbeiter müssen ihre aktuelle Arbeit unterbrechen. Sag es ihnen.' },
  { id: 's03', titel: 'Fußweg missachtet', text: 'Du siehst, wie ein Mitarbeiter quer durch eine Staplergasse läuft. Es ist nichts passiert, aber knapp. Sprich ihn direkt an.' },
  { id: 's04', titel: 'Fehlerquote gestiegen', text: 'Die Fehlerquote ist diese Woche deutlich gestiegen. Sprich es bei der Teambesprechung an, ohne jemanden bloßzustellen.' },
  { id: 's05', titel: 'Diskussion beenden', text: 'Bei der Besprechung diskutieren zwei Mitarbeiter seit Minuten, wer welche Gasse übernimmt. Die Zeit läuft. Beende die Diskussion mit einer klaren Entscheidung.' },
  { id: 's06', titel: 'Gespräch mit dem Vorgesetzten', text: 'Du brauchst für die nächste Woche zwei zusätzliche Leute. Bitte deinen Vorgesetzten darum, klar und mit Begründung.' },
  { id: 's07', titel: 'Pausen werden überzogen', text: 'Mehrere Mitarbeiter kommen regelmäßig zu spät aus der Pause. Mach eine kurze, klare Ansage an das Team.' },
  { id: 's08', titel: 'Stapler mit Mangel', text: 'Ein Fahrer will mit einem Stapler fahren, dessen Hupe nicht funktioniert. Er meint, das sei nicht so schlimm. Entscheide und sag es ihm.' },
  { id: 's09', titel: 'Übergabe an die Spätschicht', text: 'Drei Touren sind noch offen, eine Rampe ist wegen eines Schadens gesperrt. Mach die Übergabe an den Schichtleiter der Spätschicht.' },
  { id: 's10', titel: 'Neuer Ablauf', text: 'Ab Montag wird jede Palette vor dem Wickeln ein zweites Mal gescannt. Einige im Team finden das überflüssig. Kündige den neuen Ablauf an.' },
  { id: 's11', titel: 'Lob vor dem Team', text: 'Ein Mitarbeiter hat einen Fehler entdeckt, der sonst beim Kunden gelandet wäre. Lob ihn kurz vor dem ganzen Team.' },
  { id: 's12', titel: 'Fluchtweg zugestellt', text: 'Vor einem Notausgang steht eine Palette. Der Verantwortliche sagt, er räume sie gleich weg. Sag ihm, was jetzt passiert.' },
  { id: 's13', titel: 'Überstunden nötig', text: 'Wegen eines verspäteten Wareneingangs müssen heute zwei Leute eine Stunde länger bleiben. Frag nicht, ob jemand Lust hat, sondern regle es fair und klar.' },
  { id: 's14', titel: 'Handy während der Arbeit', text: 'Ein Mitarbeiter schaut beim Kommissionieren immer wieder aufs Handy. Sprich ihn unter vier Augen an.' },
  { id: 's15', titel: 'Hitze-Warnung', text: 'Heute wird es in der Halle über 30 Grad. Gib dem Team zu Schichtbeginn klare Anweisungen zu Trinken und Pausen.' },
  { id: 's16', titel: 'Gerücht im Team', text: 'Im Team geht das Gerücht um, die Schicht werde gestrichen. Das stimmt nicht. Stelle es klar.' },
  { id: 's17', titel: 'Eine Bitte ablehnen', text: 'Ein Mitarbeiter möchte morgen spontan frei. Es geht nicht, weil schon zwei Kollegen fehlen. Sag ihm ab, freundlich und eindeutig.' },
  { id: 's18', titel: 'Aufgabe übertragen', text: 'Du überträgst einem erfahrenen Mitarbeiter ab heute die Verantwortung für die Retouren. Sag ihm, was genau dazugehört und bis wann du eine erste Rückmeldung willst.' },
  { id: 's19', titel: 'Kritik vom Vorgesetzten weitergeben', text: 'Der Kunde hat sich über beschädigte Paletten beschwert. Gib das an dein Team weiter, ohne die Schuld nach oben oder unten zu schieben.' },
  { id: 's20', titel: 'Unterbrechung abwehren', text: 'Während du eine Ansage machst, redet ein Mitarbeiter laut mit seinem Nachbarn. Hol dir die Aufmerksamkeit zurück, ruhig und bestimmt.' },
  { id: 's21', titel: 'Inventur ankündigen', text: 'Am Samstag ist Inventur. Jeder muss vier Stunden kommen. Kündige es an und sag, wie die Teams eingeteilt werden.' },
  { id: 's22', titel: 'Unfall ist passiert', text: 'Ein Kollege hat sich leicht an der Hand verletzt. Er wird versorgt. Sag dem Team kurz, was passiert ist und was jetzt jeder tun soll.' },
];

export const LEKTIONEN = [
  { id: 'k01', titel: 'Zwerchfellatmung', text: 'Eine ruhige, tragende Stimme kommt aus dem Bauch, nicht aus der Brust. Atme so ein, dass sich der Bauch hebt und die Schultern unten bleiben. Beim Sprechen strömt die Luft gleichmäßig aus. So hast du genug Luft für ganze Sätze und klingst entspannt statt gepresst.' },
  { id: 'k02', titel: 'Endsilben sprechen', text: 'Viele verschlucken die Enden: „mach’n“ statt „machen“, „ham“ statt „haben“. Gerade die Enden tragen aber oft die Bedeutung: „gepackt“ oder „packen“, „Palette“ oder „Paletten“. Sprich jede Endsilbe hörbar aus, besonders „-en“, „-t“ und „-ung“.' },
  { id: 'k03', titel: 'Pause statt „äh“', text: 'Eine Pause wirkt nicht unsicher, sondern souverän: Zuhörer halten Sprecher, die schweigen statt „äh“ zu sagen, für kompetenter. Setze eine Pause vor der wichtigsten Aussage und eine danach. In der Pause atmest du ein.' },
  { id: 'k04', titel: 'Tempo', text: 'Unter Druck werden die meisten schneller. Ein guter Richtwert für Ansagen sind 110 bis 150 Wörter pro Minute. Langsamer wirkt ruhiger und wird in einer lauten Halle besser verstanden. Wenn du merkst, dass du hetzt: kurze Pause, einatmen, langsamer weiter.' },
  { id: 'k05', titel: 'Stimme senken: früh und am Satzende', text: 'Geht die Stimme am Ende nach oben, klingt jeder Satz wie eine Frage. Geht sie nach unten, klingt er wie eine Entscheidung. Und schon am Anfang zählt es: In Studien mit Kleingruppen wirkten Personen, deren Stimme früh im Gespräch ruhiger und tiefer wurde, einflussreicher. Setz deshalb gleich den ersten Satz ruhig und tief an.' },
  { id: 'k06', titel: 'Das Wichtigste zuerst', text: 'Fang mit der Kernaussage an, nicht mit der Vorgeschichte. Erst „Gang fünf ist bis zehn Uhr gesperrt“, dann der Grund. Wer zuhört, behält den ersten Satz am besten. Die Erklärung kommt danach, und oft reicht ein Satz.' },
  { id: 'k07', titel: 'Füllwörter erkennen', text: 'Wörter wie „äh“, „halt“, „sozusagen“ füllen die Stille, schwächen aber die Aussage. Der Trick ist nicht, sie zu unterdrücken, sondern sie durch eine Pause zu ersetzen. Zähl sie beim Anhören deiner Aufnahmen mit dem „äh“-Knopf. Meist tauchen sie am Satzanfang auf.' },
  { id: 'k08', titel: 'Ansage mit „Wer, was, bis wann“', text: 'Eine klare Anweisung beantwortet drei Fragen: Wer macht es? Was genau? Bis wann? Zum Beispiel: „Ali und Sven, ihr übernehmt die Tour nach Hamburg. Fertig bis halb zehn.“ Fehlt einer der drei Teile, fühlt sich niemand zuständig oder es wird zu spät.' },
  { id: 'k09', titel: 'Blick und Haltung', text: 'Stell dich vor einer Ansage gerade hin, beide Füße fest am Boden, die Hände ruhig. Warte, bis du die Aufmerksamkeit hast. Schau beim Sprechen die Leute an, nicht auf den Boden oder den Scanner. Ruhige Haltung wirkt stärker als eine laute Stimme.' },
  { id: 'k10', titel: 'Weichmacher erkennen', text: 'Sätze wie „Könntet ihr vielleicht mal …“ oder „Ich glaube, wir sollten eventuell …“ klingen höflich, machen aber aus einer Anweisung eine Bitte, die man ablehnen kann. Freundlich und klar geht beides: „Bitte räumt den Gang bis zehn Uhr frei.“' },
  { id: 'k11', titel: 'Der Fünfsatz', text: 'Ein klassisches Werkzeug aus dem Redetraining: Einstieg, drei Schritte zur Begründung, Zielsatz. Beispiel: „Wir prüfen ab heute jede Palette zweimal. Erstens … Zweitens … Drittens … Deshalb: zweimal prüfen, dann ans Tor.“ So bleibt jede Ansage auf Kurs.' },
  { id: 'k12', titel: 'Rückfrage anbieten', text: 'Nach einer Anweisung eine echte Rückfrage anbieten: „Was ist dafür noch unklar?“ Das ist keine Schwäche. Es zeigt, dass du Klarheit willst, und du merkst früh, ob alles angekommen ist. Wichtig: danach wirklich kurz warten.' },
  { id: 'k13', titel: 'Nicht nur hart klingen', text: 'Klar heißt nicht kalt. Je nach Lage kommt eine vorsichtigere, wärmere Sprache besser an, etwa bei Kritik oder wenn jemand überlastet ist. Die Regel: freundlich im Ton, klar in der Sache. Weichmacher streichen, Wärme behalten.' },
  { id: 'k14', titel: 'Was wirklich hilft', text: 'Am besten belegt ist bewusst überdeutliches Sprechen: In einer Studie stieg die Verständlichkeit dadurch um rund 26 Prozentpunkte. Mundgymnastik ohne Laute ist dagegen nicht nachgewiesen. Deshalb endet jedes Training im echten Sprechen.' },
  { id: 'k15', titel: 'Korkenübung richtig', text: 'Den Korken nur sanft halten, nicht festbeißen, höchstens 3 bis 5 Minuten. Danach denselben Text ohne Korken sprechen und beide Aufnahmen vergleichen. Bei Kieferschmerz, Halskratzen oder rauer Stimme abbrechen. Manche Trainer raten ganz ab, weil der Kiefer versteifen kann.' },
  { id: 'k16', titel: 'Wann zur Logopädie', text: 'Dieses Training ist für gesunde Sprecher. Wer einen bestimmten Laut dauerhaft falsch bildet, etwa ein „s“ oder „sch“, sollte das zuerst bei einer Logopädin oder einem Logopäden abklären lassen. Sonst übt man leicht ein ungünstiges Muster ein.' },
  { id: 'k17', titel: 'Zweites Ohr', text: 'Das eigene Ohr allein genügt nicht. Frag ab und zu eine Person, der du vertraust, ob sie dich besser versteht als vor ein paar Wochen. Spiel ihr ruhig deine erste und deine neueste Vergleichsaufnahme vor.' },
];

// Fester Text für die wöchentliche Vergleichsaufnahme (Ausgangstext aus dem Bauplan, Namen erfunden).
export const AUSGANGSTEXT = 'Guten Morgen zusammen. Heute haben wir drei große Touren, die bis vierzehn Uhr raus müssen. Wir fangen mit den Paletten für den Süden an, danach kommt die Nordtour. Bitte prüft jede Palette zweimal, bevor sie an das Tor geht. Wenn etwas fehlt oder beschädigt ist, sagt mir sofort Bescheid. Alex übernimmt die Kontrolle am Tor, Sam hilft in der Nachschubzone. Habt ihr dazu noch Fragen? Dann los, und achtet aufeinander.';

// Immer dieselbe Frage für die 60-Sekunden-Antwort der Vergleichsaufnahme.
export const VERGLEICHSFRAGE = 'Wie sieht für dich ein guter Schichtstart aus? Sprich 60 Sekunden frei darüber.';

// Vier-Wochen-Plan (Vorschlag aus dem Bauplan). Danach beginnt er von vorn.
export const WOCHENPLAN = [
  { nr: 1, schwerpunkt: 'Ausgangsaufnahme, Haltung, Atmung, Lockern', alltag: 'Eine Nachricht bewusst langsam sprechen' },
  { nr: 2, schwerpunkt: 'Konsonanten, Vokale, Endungen', alltag: 'Eine Ansage mit vollständigen Endungen' },
  { nr: 3, schwerpunkt: 'Zungenbrecher, Lesen, Tempo und Pausen', alltag: 'Im Meeting nach jedem Kernsatz pausieren' },
  { nr: 4, schwerpunkt: 'Freies Sprechen, Betonung, Abschlussaufnahme', alltag: 'Eine kurze Teamansprache ohne Ablesen' },
];

// Jeden Tag eine echte Situation, abends abhaken. Je Woche des Plans sieben Aufträge.
export const ALLTAGSAUFTRAEGE = [
  { id: 'a1-1', woche: 1, titel: 'Langsame Sprachnachricht', text: 'Sprich heute eine Sprachnachricht bewusst langsam, mit einer Pause nach jedem Satz.' },
  { id: 'a1-2', woche: 1, titel: 'Stand vor der Ansage', text: 'Stell dich vor der ersten Ansage heute bewusst hin: Füße fest, Schultern locker, einmal tief atmen.' },
  { id: 'a1-3', woche: 1, titel: 'Erst atmen', text: 'Atme vor jeder Antwort an deinen Vorgesetzten einmal ruhig aus, bevor du sprichst.' },
  { id: 'a1-4', woche: 1, titel: 'Telefonat im Ruhetempo', text: 'Führe ein Telefonat heute spürbar langsamer als sonst. Achte darauf, ob jemand nachfragen muss.' },
  { id: 'a1-5', woche: 1, titel: 'Ein Satz weniger', text: 'Sag bei einer Erklärung heute einen Satz weniger als sonst. Kürzer, ruhiger, klarer.' },
  { id: 'a1-6', woche: 1, titel: 'Lockere Schultern', text: 'Prüf dreimal am Tag deine Schultern. Hochgezogen? Fallen lassen und ausatmen.' },
  { id: 'a1-7', woche: 1, titel: 'Langsamer Gruß', text: 'Begrüß dein Team heute langsam und deutlich, mit Blick in die Runde.' },
  { id: 'a2-1', woche: 2, titel: 'Vollständige Endungen', text: 'Mach heute eine Ansage und sprich jede Endung vollständig: „machen“, nicht „mach’n“.' },
  { id: 'a2-2', woche: 2, titel: 'Zahlen klar', text: 'Sprich heute alle Zahlen und Uhrzeiten überdeutlich: Gangnummern, Torzeiten, Mengen.' },
  { id: 'a2-3', woche: 2, titel: 'Namen deutlich', text: 'Sprich heute jeden Namen deutlich aus, wenn du jemanden ansprichst.' },
  { id: 'a2-4', woche: 2, titel: 'Harte Konsonanten', text: 'Achte heute bei einer Anweisung auf die harten Laute: p, t, k am Wortende hörbar.' },
  { id: 'a2-5', woche: 2, titel: 'Weite Vokale', text: 'Öffne heute bei einer Ansage bewusst den Mund weiter, besonders beim „a“.' },
  { id: 'a2-6', woche: 2, titel: 'Nachfragen zählen', text: 'Zähl heute, wie oft jemand „Was?“ oder „Wie bitte?“ fragt. Weniger als sonst?' },
  { id: 'a2-7', woche: 2, titel: 'Überdeutlich in der Halle', text: 'Sprich heute eine Anweisung in der lauten Halle bewusst überdeutlich statt lauter.' },
  { id: 'a3-1', woche: 3, titel: 'Pause nach dem Kernsatz', text: 'Mach im nächsten Meeting nach jedem Kernsatz eine kurze Pause.' },
  { id: 'a3-2', woche: 3, titel: 'Pause statt „äh“', text: 'Ersetz heute bei einem Gespräch jedes „äh“, das du bemerkst, durch eine Pause.' },
  { id: 'a3-3', woche: 3, titel: 'Tempo bremsen', text: 'Wenn es heute stressig wird: Sprich bewusst langsamer, wenn alle anderen schneller werden.' },
  { id: 'a3-4', woche: 3, titel: 'Stimme senken', text: 'Lass heute bei jeder Anweisung die Stimme am Satzende nach unten gehen.' },
  { id: 'a3-5', woche: 3, titel: 'Warten auf Aufmerksamkeit', text: 'Warte vor der nächsten Ansage, bis wirklich alle zuhören. Erst dann sprechen.' },
  { id: 'a3-6', woche: 3, titel: 'Drei Sätze', text: 'Gib heute eine Anweisung in genau drei Sätzen: was, wer, bis wann. Dann Pause.' },
  { id: 'a3-7', woche: 3, titel: 'Rückfrage anbieten', text: 'Biete nach einer Anweisung heute eine echte Rückfrage an und warte kurz auf Antwort.' },
  { id: 'a4-1', woche: 4, titel: 'Teamansprache ohne Zettel', text: 'Halte heute eine kurze Teamansprache ohne Ablesen, höchstens eine Minute.' },
  { id: 'a4-2', woche: 4, titel: 'Fünfsatz', text: 'Begründe heute eine Entscheidung im Fünfsatz: Einstieg, drei Gründe, Zielsatz.' },
  { id: 'a4-3', woche: 4, titel: 'Lob mit Betonung', text: 'Lob heute jemanden konkret und betone dabei das Wichtigste: was genau gut war.' },
  { id: 'a4-4', woche: 4, titel: 'Frei erklären', text: 'Erklär heute einem Kollegen einen Ablauf frei, ohne Zettel und ohne Füllwörter.' },
  { id: 'a4-5', woche: 4, titel: 'Klar und warm', text: 'Sprich heute ein schwieriges Thema an: freundlich im Ton, klar in der Sache.' },
  { id: 'a4-6', woche: 4, titel: 'Wirkung erfragen', text: 'Frag heute eine Person, der du vertraust, ob du in letzter Zeit klarer sprichst.' },
  { id: 'a4-7', woche: 4, titel: 'Abschlussrunde', text: 'Fass am Schichtende in drei Sätzen zusammen: was gut lief, was offen ist, was morgen zuerst kommt.' },
];

// Führungsmodus: drei Szenen (Bauplan), jeweils mit Ablauf und wechselnden Situationen.
export const FUEHRUNG = [
  {
    id: 'schichtstart',
    titel: 'Schichtstart',
    aufgabe: 'Ziel, Reihenfolge und Zuständige in 60 Sekunden ansagen.',
    schritte: ['Ziel des Tages', 'Reihenfolge', 'Wer macht was', 'Rückfrage anbieten, dann los'],
    situationen: [
      'Viel Volumen, die erste Tour fährt um 7 Uhr. Zwei Leute fehlen.',
      'Ruhiger Tag, Zeit für Ordnung und Inventurvorbereitung.',
      'Ein Eilauftrag muss bis 10 Uhr raus, danach normale Touren.',
      'Neue Kollegin im Team, Gang fünf ist wegen Reparatur bis Mittag gesperrt.',
      'Hitze in der Halle, viele schwere Paletten auf der Südtour.',
    ],
  },
  {
    id: 'aufgabe',
    titel: 'Aufgabe verteilen',
    aufgabe: 'Was, wer, bis wann. Dann eine Rückfrage anbieten.',
    schritte: ['Was genau', 'Wer ist zuständig', 'Bis wann', 'Rückfrage: „Was ist dafür noch unklar?“'],
    situationen: [
      'Die Retouren von gestern müssen heute eingelagert werden.',
      'Die Nordtour muss vorgezogen werden, zwei Leute wechseln die Gasse.',
      'Ein erfahrener Kollege soll die Einarbeitung der Neuen übernehmen.',
      'Der Bereich vor Tor 3 muss bis zur Spätschicht aufgeräumt sein.',
      'Zwei Leute sollen eine Stunde länger bleiben, weil der Wareneingang spät kam.',
    ],
  },
  {
    id: 'kritik',
    titel: 'Kritikgespräch',
    aufgabe: 'Beobachtung, Wirkung, Erwartung, Frage an die Person.',
    schritte: ['Beobachtung: was du gesehen hast, ohne Urteil', 'Wirkung: was das auslöst', 'Erwartung: was du ab jetzt willst', 'Frage: „Wie siehst du das?“'],
    situationen: [
      'Ein Mitarbeiter kommt diese Woche zum dritten Mal zu spät aus der Pause.',
      'Eine Kollegin läuft regelmäßig durch die Staplergasse statt den Fußweg zu nutzen.',
      'Ein Mitarbeiter hat zweimal falsch kommissioniert, beide Male Reklamationen.',
      'Ein Kollege schaut beim Kommissionieren ständig aufs Handy.',
      'Ein Staplerfahrer fährt in den Gängen deutlich zu schnell.',
    ],
  },
];
