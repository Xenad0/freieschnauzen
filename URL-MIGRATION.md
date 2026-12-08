# URL-Migration

Vor dem Domainwechsel die vorhandenen Pfade vergleichen. Die sechs Blogartikel der bisherigen Website stehen jetzt auf der Startseite unter «Wissen für den Hundealltag»; ihre alten Adressen leiten direkt auf den jeweiligen Artikel weiter.

| Bestehender Pfad | Neue statische Route |
| --- | --- |
| `/` | `/` |
| `/hundetraining-ausbildung/` | `/hundetraining/hundetraining-ausbildung/` |
| `/hundetraining-ausbildung/hundetraining-ausbildung/` | `/hundetraining/hundetraining-ausbildung/` |
| `/verhaltenstraining/` | `/hundetraining/verhaltenstraining/` |
| `/welpenbegleitung/` | `/hundetraining/welpenbegleitung/` |
| `/nase-trick/` | `/hundetraining/nase-trick/` |
| `/lernspaziergang/` | `/#angebot` |
| `/hundetraining/lernspaziergang/` | `/#angebot` |
| `/beratung-rund-um-hund/` | `/coaching/beratung-rund-um-hund/` |
| `/beratung-rund-um-hund/beratung-rund-um-hund/` | `/coaching/beratung-rund-um-hund/` |
| `/coaching-f%C3%BCr-hundehalter-innen/` | `/coaching/coaching-f%C3%BCr-hundehalter-innen/` |
| `/%C3%BCber-mich/` | `/%C3%BCber-mich/` |
| `/mehr-%C3%BCber-mich/` | `/mehr-%C3%BCber-mich/` |
| `/about/` | `/impressum.html` |
| `/j/privacy` | `/datenschutz.html` |
| `/kostenlose-beratung/` | `/#kontakt` |
| `/buchung/` | `/#kontakt` |
| `/kontakt-preise/` | `/#angebot` |
| `/sitemap/` | `/sitemap.xml` |
| `/blog/` | `/#faq-tab-knowledge` |
| `/2026/03/03/mehr-als-gassi-gehen/` | `/#wissen-enrichment` |
| `/2026/02/20/der-hunde-spiegel/` | `/#wissen-hunde-spiegel` |
| `/2026/02/04/graue-schnauzen/` | `/#wissen-graue-schnauzen` |
| `/2023/08/18/freie-schnauzen/` | `/#wissen-hund-sein` |
| `/2023/08/05/einfach-mal-die-schnauze-halten/` | `/#wissen-schnauze-halten` |
| `/2023/03/15/trainingserfolg-durch-das-markersignal/` | `/#wissen-markersignal` |

Die Datei `.htaccess` im Website-Hauptverzeichnis enthält die 301-Weiterleitungen für die geänderten Pfade aus dieser Tabelle, auch für Aufrufe mit `index.html`. Sie benötigt Apache mit aktiviertem `mod_rewrite` und zugelassenen `.htaccess`-Regeln. Beim Hochladen bestehende Regeln auf dem Hosting prüfen und gegebenenfalls zusammenführen, statt sie zu überschreiben.

Zusätzlich leitet die `.htaccess` Aufrufe von `http://` und ohne `www` auf `https://www.freie-schnauzen.ch` weiter und sperrt den Ordner `_private/`, versteckte Dateien und `.md`-Dateien. Die Weiterleitung auf `https://www` gilt nur für die eigentliche Domain, damit der Vorschaulink von Hoststar funktioniert.

Der lokale Python-Webserver verarbeitet `.htaccess` nicht; alte URLs funktionieren dort nicht mehr. Nach dem Hochladen auf Hoststar alle alten URLs auf HTTP 301 und das richtige Ziel prüfen sowie sicherstellen, dass die neuen Seiten HTTP 200 liefern. Die Tabelle deckt alle Adressen der bisherigen Sitemap ab (Stand 8. Dezember 2026). Die neue Sitemap in der Search Console einreichen.