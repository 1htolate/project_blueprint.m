# Project Blueprint – The Vault / Die Loge

## 1. Produktvision

Exklusive, anonyme Online-Plattform für Unternehmer und Macher.
Inspiriert von der Ästhetik und Exklusivität geheimer Gesellschaften (Illuminati-ähnlich), aber modern, seriös und für echte Zusammenarbeit gebaut.

### Kernprinzipien
- **Strenge Exklusivität:** Maximal 150 Mitglieder. Zugang nur über Einladung/Code oder Bewerbung.
- **Anonymität:** Alle Mitglieder agieren unter Codenamen/Pseudonymen. Keine Klarnamen, keine Profilbilder.
- **Zusammenarbeit statt Networking-Show:** Fokus auf reale Ideen, Teams und faire Wertschöpfung.

### Kernfunktionen
1. **The Vault / Die Loge**  
   Sicherer Bereich, in dem Unternehmer Ideen pitchen, gemeinsam weiterentwickeln und Teams bilden können.

2. **Faires Gewinnbeteiligungs-System**  
   Klares, transparentes System zur Dokumentation von Beiträgen (Idee, Umsetzung, Kapital, Netzwerk, Marketing, Strategie).  
   Gewinne werden gerecht aufgeteilt – auch wenn nur eine Person die Kern-Idee liefert und andere complementary Beiträge leisten.

3. **Mitglieder-Counter**  
   Eleganter Counter, z. B. „142 / 150 Plätze belegt“.

## 2. Technische Infrastruktur

- **GitHub:** https://github.com/1htolate/project_blueprint.m  
  Single Source of Truth. Alle Code-Änderungen passieren hier.
- **Vercel:** Bereits verbunden → https://projectblueprintm.vercel.app  
  Automatisches Deployment bei Push auf `main`.
- **Notion:** Gemeinsames Übergabe-Buch (Hauptseite + „Gemacht“ + „Geändert“).

## 3. Arbeitsregeln (Schichtarbeit der KIs)

1. **Zuerst lesen:** Bei jeder neuen Aufgabe zuerst den letzten Eintrag in Notion („Gemacht“ / „Geändert“) und den aktuellen Stand im GitHub-Repo prüfen.
2. **Nichts blind überschreiben:** Nur an den Dateien arbeiten, die für die aktuelle Aufgabe nötig sind.
3. **Dokumentieren:** Nach jeder abgeschlossenen Aufgabe in Notion eintragen:
   - Wer (Claude / ChatGPT / Grok) + Datum
   - Was genau geändert wurde (inkl. Dateinamen)
   - Was noch offen ist / was die nächste KI tun soll

## 4. Aktueller Stand (Stand: 2026-12-22)

### Repository
- Repo: `1htolate/project_blueprint.m`
- Vercel-Projekt: `project_blueprint.m` → https://projectblueprintm.vercel.app
- Inhalt: `README.md` + `PROJECT_BLUEPRINT.md`

### Notion
- Hauptseite: „Projekt Loge / The Vault – Übergabe-Buch“
- Unterseite „Gemacht“ – Log der erledigten Aufgaben
- Unterseite „Geändert“ – Log der Datei-/Code-Änderungen

### Noch offen / nächste Schritte
- Tech-Stack final festlegen (Vorschlag: Next.js + TypeScript + Tailwind + Auth für Invite-only + Pseudonyme)
- Erste Projektstruktur anlegen (Landingpage, Auth-Flow, Vault-Grundgerüst)
- Datenmodell für Mitglieder, Ideen, Beiträge und Gewinnverteilung definieren
- Design-System (dunkle, elegante, geheimnisvolle Ästhetik)

## 5. Offene Architektur-Fragen

1. Welches Auth-Modell für Pseudonyme + Invite-Codes?
2. Wie wird das Gewinnbeteiligungs-System technisch abgebildet (Verträge? Smart Contracts? interne Ledger?)
3. Realtime-Kollaboration im Vault (Live-Editing, Chat, Board)?
4. Datenschutz & Anonymität – welche Maßnahmen sind zwingend?

---
*Zuletzt aktualisiert von: Grok – 2026-12-22*
