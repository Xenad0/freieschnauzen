# URL-Migration

Vor dem Domainwechsel die vorhandenen Pfade vergleichen. Die bestehenden Blogartikel sind nicht Teil dieses statischen Inhaltsausbaus und müssen erhalten, migriert oder einzeln sinnvoll weitergeleitet werden.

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

Die Datei `.htaccess` im Website-Hauptverzeichnis enthält die 301-Weiterleitungen für die geänderten Pfade aus dieser Tabelle, auch für Aufrufe mit `index.html`. Sie benötigt Apache mit aktiviertem `mod_rewrite` und zugelassenen `.htaccess`-Regeln. Beim Hochladen bestehende Regeln auf dem Hosting prüfen und gegebenenfalls zusammenführen, statt sie zu überschreiben.

Der lokale Python-Webserver verarbeitet `.htaccess` nicht; alte URLs funktionieren dort nicht mehr. Nach dem Hochladen auf Hoststar alle alten URLs auf HTTP 301 und das richtige Ziel prüfen sowie sicherstellen, dass die neuen Seiten HTTP 200 liefern. Vor der Umstellung alle aktuellen Blog-URLs aus der bestehenden Sitemap ergänzen und die neue Sitemap in der Search Console einreichen.