# URL-Migration

Vor dem Domainwechsel die vorhandenen Pfade vergleichen und auf dem gewählten Host mit permanenten Weiterleitungen abbilden. Die bestehenden Blogartikel sind nicht Teil dieses statischen Inhaltsausbaus und müssen erhalten, migriert oder einzeln sinnvoll weitergeleitet werden.

| Bestehender Pfad | Neue statische Route |
| --- | --- |
| `/` | `/` |
| `/hundetraining-ausbildung/` | `/hundetraining-ausbildung/` |
| `/hundetraining-ausbildung/hundetraining-ausbildung/` | `/hundetraining-ausbildung/` |
| `/verhaltenstraining/` | `/verhaltenstraining/` |
| `/welpenbegleitung/` | `/welpenbegleitung/` |
| `/nase-trick/` | `/nase-trick/` |
| `/lernspaziergang/` | `/lernspaziergang/` |
| `/beratung-rund-um-hund/` | `/beratung-rund-um-hund/` |
| `/beratung-rund-um-hund/beratung-rund-um-hund/` | `/beratung-rund-um-hund/` |
| `/coaching-f%C3%BCr-hundehalter-innen/` | `/coaching-f%C3%BCr-hundehalter-innen/` |
| `/%C3%BCber-mich/` | `/%C3%BCber-mich/` |
| `/mehr-%C3%BCber-mich/` | `/mehr-%C3%BCber-mich/` |
| `/about/` | `/impressum.html` |
| `/j/privacy` | `/datenschutz.html` |
| `/kostenlose-beratung/` | `/#kontakt` |
| `/buchung/` | `/#kontakt` |
| `/kontakt-preise/` | `/#preise` |
| `/sitemap/` | `/sitemap.xml` |

The host is not yet known, so no provider-specific redirect configuration is included. Static fallback routes cover the known duplicate, legal and booking paths, but are not equivalent to server-side 301 redirects. Configure permanent redirects on the host where possible. Add every current blog URL from the live sitemap to this map before cutover. Submit the new sitemap in Search Console and verify that migrated pages return 200 and redirects resolve directly.