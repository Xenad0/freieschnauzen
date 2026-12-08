# Launch-Checkliste

## Vor der Veröffentlichung

- Alle Fakten zu Qualifikationen, Erfahrung, Trainingsgebiet, Preisen, Zusatzleistungen, Erreichbarkeit und Zahlungsmitteln mit Mona abgleichen.
- Bestätigen, ob die Adresse Bottigenstrasse 391 öffentlich erscheinen soll. Falls an der Geschäftsadresse keine Kundschaft empfangen wird, im Google-Unternehmensprofil die Adresse ausblenden und das tatsächliche Einzugsgebiet eintragen.
- Coaching-Ausbildung mit aktuellem Namen und Ausbildungsstand ergänzen. Sitzungsdauer und mögliche Anzahl der Gespräche nur nennen, wenn Mona diese bestätigt. Coaching klar von Hundetraining, Beratung und Psychotherapie abgrenzen.
- Die Aufbewahrungsdauer der technischen Zugriffsdaten mit Hoststar klären (Anfrage siehe unten) und in der Datenschutzerklärung ergänzen; danach den Entwurfshinweis oben in `datenschutz.html` entfernen. Hosting-Anbieter und Serverstandort Schweiz sind bereits hinterlegt. Playfair Display wird lokal aus `assets/fonts/` geladen, es besteht keine Verbindung mehr zu Google Fonts.
- Aktuelle 5-Sterne-Zahl und Bewertungssumme nicht wieder einblenden, bevor beides mit dem echten Google-Profil abgeglichen ist. Keine eigenen Bewertungs-Sterne oder `aggregateRating`-Daten auszeichnen.
- Vor dem Umzug alte Inhalte, wichtige Suchbegriffe und sämtliche öffentlichen URLs sichern. Die sechs Blogartikel stehen auf der Startseite unter «Wissen für den Hundealltag»; ihre alten Adressen und `/blog/` leiten dorthin weiter.
- Die `.htaccess`-Weiterleitungen auf dem Hosting aktivieren und alle alten URLs auf HTTP 301 und das korrekte Ziel prüfen; bestehende Hosting-Regeln gegebenenfalls zusammenführen.
- Menüs, Kontaktformular samt Angebotsvorauswahl und manueller Änderung sowie Telefon- und WhatsApp-Links auf einem realen Smartphone durchklicken. Das Formular einmal wirklich absenden und prüfen, dass die Nachricht im Postfach ankommt. Sitemap einreichen und Search Console auf 404-Fehler sowie indexierte Zielseiten prüfen.

## Umzug zu Hoststar

Reihenfolge einhalten: Die bisherige Website bleibt erreichbar, bis die Domain umgestellt wird.

1. Im My Panel die Website für `freie-schnauzen.ch` anlegen. Das Kontaktformular braucht PHP 8.1 oder neuer; geprüft ist es mit PHP 8.4.
2. Das Postfach `mona@freie-schnauzen.ch` bei Hoststar anlegen, bevor die Domain umzieht. Sonst gehen Mails verloren. SPF und DKIM setzt Hoststar beim Anlegen automatisch.
3. Dateien hochladen (siehe unten) und über den Vorschaulink prüfen.
4. Anfrage an den Hoststar-Support senden (Text siehe unten).
5. Bestehende Mails vom bisherigen Postfach ins Hoststar-Postfach kopieren, solange das alte noch läuft.
6. Transfercode beim bisherigen Anbieter anfordern und die Domain zu Hoststar transferieren. Den genauen Ablauf vom Hoststar-Support bestätigen lassen.
7. Sobald die Domain auf Hoststar zeigt: FreeSSL für die Website aktivieren.
8. Mail-Programme auf Handy und Computer auf die Hoststar-Server umstellen.
9. Prüfungen nach dem Upload durchgehen (siehe unten), Sitemap in der Search Console neu einreichen. Lief die Bestätigung dort über einen DNS-Eintrag, diesen bei Hoststar wieder anlegen.
10. Den bisherigen Vertrag erst kündigen, wenn Website und Mail geprüft sind.

### Dateien hochladen

- Den ganzen Inhalt dieses Ordners per SFTP ins Hauptverzeichnis der Website laden.
- Nicht hochladen: `.git/`, `.gitignore`, `LAUNCH-CHECKLIST.md`, `URL-MIGRATION.md` und `_private/data/`. Der Ordner `_private/data/` entsteht auf dem Server von selbst.
- Die versteckten Dateien `.htaccess` und `_private/.htaccess` müssen mit hochgeladen werden. Im FTP-Programm die Anzeige versteckter Dateien einschalten.
- Die Übertragung muss in UTF-8 erfolgen, weil mehrere Ordner ein «ü» im Namen tragen.

### Prüfungen nach dem Upload

- Alle Seiten aufrufen, besonders `/über-mich/`, `/mehr-über-mich/` und `/coaching/coaching-für-hundehalter-innen/`.
- Das Kontaktformular über `https://` absenden. Ohne `https://` kann der Spam-Schutz nicht arbeiten; dann öffnet sich wie früher das E-Mail-Programm. Die Nachricht muss im Postfach ankommen, und «Antworten» muss an die Adresse aus dem Formular gehen.
- Nach der ersten Nachricht liegt auf dem Server die Datei `_private/data/secret.php`. Fehlt sie, ist der Ordner `_private/` nicht beschreibbar.
- Diese Adressen müssen «403 Forbidden» liefern: `/_private/kontakt-handler.php`, `/_private/data/secret.php`, `/LAUNCH-CHECKLIST.md`.
- `/assets/img/` aufrufen: Es darf keine Dateiliste erscheinen. Falls doch, beim Hoststar-Support die Verzeichnisauflistung abschalten lassen.
- Alle alten Adressen aus `URL-MIGRATION.md` aufrufen und das Ziel prüfen.
- Die `.htaccess` wurde lokal nur durchgespielt, nicht auf einem Apache-Server getestet. Erscheint nach dem Upload «500 Internal Server Error», die Datei `.htaccess` vorübergehend umbenennen und die Meldung aus `/logs/error.log` weitergeben.
- Meldet der Browser «zu viele Weiterleitungen», in der `.htaccess` den Block «Einheitliche Adresse» mit `#` auskommentieren und im My Panel «HTTPS erzwingen» einschalten.
- Kommt keine Mail an: im Ordner `/logs/` die Datei `error.log` nach «Kontaktformular» durchsuchen.

### Anfrage an den Hoststar-Support

> Guten Tag
>
> Für die Datenschutzerklärung meiner Website freie-schnauzen.ch (Hosting StarEntry) brauche ich folgende Angaben:
>
> 1. Wie lange werden die Logdateien des Webservers (access.log und error.log im Ordner /logs/) aufbewahrt, bevor sie gelöscht werden? Lässt sich diese Dauer einstellen?
> 2. Werden IP-Adressen in diesen Logdateien vollständig oder gekürzt gespeichert?
> 3. Wie lange werden die täglichen Datensicherungen aufbewahrt?
> 4. Auf der Website sendet ein PHP-Skript die Anfragen aus dem Kontaktformular mit mail() an mein Postfach mona@freie-schnauzen.ch und verwendet dieselbe Adresse als Absender. Gibt es dafür Vorgaben, und wie hoch ist das Mail-Limit pro Stunde?
> 5. Wo kann ich den Auftragsverarbeitungsvertrag (AV-Vertrag) abschliessen?
>
> Vielen Dank und freundliche Grüsse

## Google-Unternehmensprofil

- Profil bestätigen und den tatsächlich verwendeten Unternehmensnamen «Freie Schnauzen» verwenden.
- Präziseste verfügbare Hauptkategorie, passende Leistungen, Telefon, Website, Öffnungszeiten und echte Trainingsfotos pflegen.
- Das tatsächliche Einzugsgebiet aufführen. Eine Geschäftsadresse nur anzeigen, wenn sie öffentlich erscheinen soll und Kundschaft dort empfangen wird.
- Einen direkten Bewertungslink oder QR-Code bereitstellen. Nach einem Trainingsabschluss alle Kundinnen und Kunden neutral und freiwillig um eine ehrliche Rückmeldung bitten.
- Keine Anreize anbieten, nicht nach vermuteter Zufriedenheit filtern und keine Bewertungstexte vorgeben. Auch auf kritische Bewertungen freundlich reagieren.

Vorschlag für eine neutrale Bewertungsanfrage:

> Wenn du deine Erfahrung teilen möchtest, freue ich mich über eine ehrliche Google-Bewertung. Das hilft anderen Hundehalterinnen und Hundehaltern bei der Orientierung: [Bewertungslink]

## Danach

- Wenige hilfreiche Praxisartikel zu echten Fragen veröffentlichen, zum passenden Angebot verlinken und eigene Bilder verwenden. Keine nahezu identischen Ortsseiten erstellen.
- Echte fachliche oder lokale Partnerlinks und passende Trainerverzeichnisse prüfen; keine Links kaufen.
- Ergebnisse in Google Search Console und im Unternehmensprofil beobachten. Keine Ranking- oder SEO-Ergebnisse garantieren.

## Begleitmail

Die vorgeschlagene Begleitmail vor dem Versand an den persönlichen Austausch anpassen. Keine Aussagen über abgeschlossene Coaching-Qualifikationen oder garantierte SEO-Ergebnisse machen.