# Konzept: Praktikumsportal auf dem IONOS-Server, Ende-zu-Ende-verschlüsselt

**Status: zurückgestellt (Stand 20.12.2026).** Umgesetzt wird dieses Konzept erst, wenn der Umzug von Unterricks auf den
IONOS-Server abgeschlossen ist (Entscheidung der Lehrkraft vom 20.12.2026). Der Unterricks-Fahrplan hält dazu nur fest,
dass später weitere Anwendungen in einer von Unterricks getrennten Umgebung auf dem Server laufen sollen
(Unterricks-Repo, Branch `umbau`, `docs/umbau/ENTSCHEIDUNGEN.md`, Eintrag E32). Bis dahin läuft das Portal unverändert
auf GitHub Pages und Supabase.

**Auftrag der Lehrkraft (18.12.2026):** Das Praktikumsportal zieht auf ihren IONOS-Server um. Dort liegen alle Daten in
einem eigenen Bereich, getrennt von Unterricks und anderen Programmen. Das Portal nutzt keine anderen Server mehr; was
noch woanders ist, zieht um. Alle Daten sind so verschlüsselt, dass Angreifer sie bei einem Sicherheitsleck nicht lesen
können.

**Vor der Umsetzung neu abgleichen:**
- Kapitel 7 (Einbau in den Unterricks-Server) beruht auf dem Stand 461dd8e des Unterricks-Branches `umbau`. Seither hat
  sich der Server weiterentwickelt, unter anderem mit Paket 1.H6C (Unterricks-Eintrag E31): Die Sockets der Instanzen legt
  systemd per Socket-Aktivierung an, ihre Ordner gehören root. Kapitel 7 ist vor dem Einbau gegen den dann aktuellen
  Server zu prüfen.
- Der Paketschnitt in Kapitel 7 (Abschnitt „10“, Kennungen 10.H…/10.P…, Nummern E31, F20 ff., R27, V3) war ein Vorschlag
  für den Unterricks-Fahrplan. Er wurde dort **nicht** übernommen; Schnitt und Nummern werden beim Einbau neu festgelegt.
  Wo der Text „E31“ nennt, ist diese geplante Portal-Entscheidung gemeint, nicht der heutige Unterricks-Eintrag E31.
- Die offenen Fragen an die Lehrkraft stehen in Kapitel 9.

**Sofortkorrektur im heutigen Portal (10.H0): umgesetzt.** Die Prüfung hatte im Supabase-Portal eine Lücke gefunden,
über die eine Lehrkraft mit eigenem Konto Schülerkonten übernehmen konnte (Befund S3). Die Korrektur steht seit dem
20.12.2026 in `supabase/schema.sql` (Abschnitt 7.2a). Wirksam ist sie erst, wenn die Lehrkraft die Datei im
Supabase-SQL-Editor einspielt (10.P0).

## Feste Entscheidungen der Lehrkraft (E-a bis E-h)

Der Text verweist auf diese Entscheidungen vom 18.12.2026:

- **E-a Eigener Bereich:** Das Portal läuft auf dem IONOS-Server (Ubuntu 26.04, 1 vCore, 2 GB RAM, nur IPv4, SSH aus) in
  einem eigenen, von Unterricks getrennten Bereich: eigene Linux-Benutzer, eigene Daten, eigener Prozess, eigener
  Unix-Socket, eigene Geheimnisse, eigene Sicherung. Gemeinsam ist nur Caddy (TLS). Eingerichtet wird das über die
  Systemebene von Unterricks (Branch `live`, wirksam erst nach der Freigabe mit dem Freigabe-Passwort).
- **E-b Nur der eigene Server:** Zur Laufzeit keine anderen Server (Supabase und GitHub Pages entfallen). Im Hintergrund
  bleiben GitHub als Code-Quelle (der Server holt anonym), Let's Encrypt und die DNS-Auflösung bei Strato; dorthin
  fließen keine Personendaten.
- **E-c Ende-zu-Ende-Verschlüsselung:** Alle personenbezogenen und inhaltlichen Daten werden im Browser verschlüsselt; der
  Server speichert nur Chiffrat und die nötigen technischen Metadaten.
- **E-d Admin als Treuhänderin:** Vergisst eine Lehrkraft ihr Passwort, setzt die Admin-Lehrkraft es ohne Datenverlust
  zurück. Die Lehrkraft hat akzeptiert, dass die Admin dadurch technisch alle Daten aller Klassen öffnen könnte. Für die
  Admin selbst gibt es einen Notweg.
- **E-e Echte Daten ziehen um, Passwörter bleiben:** Die Passwörter liegen in Supabase als bcrypt `$2a$10` (pgcrypto,
  ohne Normalisierung); bcryptjs erzeugt im Browser aus demselben Salz denselben Hash. Seitenpasswort und Lehrkräfte-Code
  sind bcrypt von `lower(btrim(wert))`. Kopien echter Daten kommen nie in eine Claude-Sitzung oder in ein Repository
  (beide Repositories sind öffentlich).
- **E-f Adresse bleibt:** praktikums-koordination.janrickmer.de; bei Strato wird der CNAME (GitHub Pages) zu einem
  A-Eintrag auf den IONOS-Server.
- **E-g Zeitpunkt:** Das Praktikum ab 13.01.2027 läuft noch auf Supabase; umgezogen wird danach, nie während eines
  laufenden Praktikums. *Ergänzt am 20.12.2026:* erst nach dem abgeschlossenen Umzug von Unterricks.
- **E-h Alle Funktionen bleiben:** die 19 ursprünglichen Anforderungen samt Admin-Bereich, My-Maps-CSV, Profil als
  Benutzerkonto und Umschlagfarbe je Klasse, auf Handy, iPad und PC (auch ältere iPads mit Safari).

## Entstehung und Lesehilfe

Grundlage waren fünf Arbeitskarten (Datenmodell, Oberfläche, Server, Fahrplan, Kritik), drei unabhängige Entwürfe, zwei
Gutachten und zwei Prüfungen des Endentwurfs: Prüfung S (Sicherheit) mit 18 Befunden, Prüfung B (Betrieb und
Vollständigkeit) mit 24 Befunden. Alle 42 Befunde sind abgearbeitet (zwei kamen in beiden Prüfungen vor): 38 voll
übernommen, bei 4 ist ein Teil verworfen oder durch eine gleich wirksame Lösung ersetzt (Anhang A und B). Gegen den Code
geprüft wurden:
- das Portal, Stand 61058fa: S:847-871 (teacher_issue_reset_code), S:932-955 (student_request_reset) und S:1074-1093
  (student_join_class). Befund S3 ist damit bestätigt.
- Unterricks, Branch `umbau`, Stand 461dd8e (Dateien unter `server/`):
  - ausrollen.mjs: SYSTEM_PFADE :16, aendertSystemebene :64, bauEigenschaften und baueStand :90-140, probestart :167-188
  - lauf.mjs:65-125, sys.mjs:7 (SANDBOX mit ProtectSystem=strict), caddy.mjs:25-60 (Snippets vor den Site-Blöcken)
  - einrichten.mjs:205-214 (codes-Dienst nur ohne `--aktualisieren` neu gestartet), einrichten.sh:101-103, einheiten.mjs, pfade.mjs
  - laufzeit/einstieg.mjs:47-53, druck/dienst.mjs:190-203

**Kennzeichnungen:**
- [messen] heißt: am echten Gerät oder Server messen.
- [unsicher] heißt: nicht belegt.
- „S:n“ bezeichnet eine Zeile in supabase/schema.sql.
- „S3“ bzw. „B7“ bezeichnet einen Befund der Prüfung S bzw. B (Anhang A).

## 0. Rückgrat und Entscheidungen

Das **Rückgrat ist SCHLICHT**, so empfehlen es beide Gutachten. Übernommen und nach den Prüfungen korrigiert wird Folgendes:

| # | Entscheidung | Herkunft | Kurzbegründung |
|---|---|---|---|
| 1 | Caddy härtet `/api/*`: JSON wird erzwungen, dazu `CSP sandbox`, `no-store` und das Entfernen gefährlicher Kopfzeilen. `script-src` ist an `<origin>/js/` und `<origin>/vendor/` gebunden, `worker-src 'none'`. Die CSP ist eine Vorlage, in die der Origin je Block eingesetzt wird. | SICHER 7.5 / NUTZBAR P-13, B16 | Ein übernommener Prozess kann weder Skript noch Service Worker in den Ursprung bringen. Dev und Test haben ihren eigenen Origin. |
| 2 | **Serveranteile:** SA (Konto), KA (Klasse) und CA (Einmal-Code, Einladung) sind HMAC mit K_sa über eine Nonce. Die Nonce erzeugt der Server frisch; sie steht in der Zeile. Prüfwerte und Indizes sind HMAC mit dem Server-Geheimnis G. G liegt **nicht in der DB und nicht in der Nachtsicherung**. | SICHER, S6, B15 | Ein Leck von DB oder Sicherung allein erlaubt **kein Offline-Raten**: nicht von Passwörtern, nicht von Beitrittscodes, Einmal-Codes oder Einladungen, auch nicht bei gelöschten Konten. |
| 3 | Es gibt **kein gemeinsames Klassenblatt und keinen Mitgliederschlüssel MS**. Was Schüler sehen, steht je Schüler in einer **LK-Sicht unter DS**. Was nur die Lehrkraft sieht, liegt unter KD. | SICHER | Das Notfalltelefon kann kein Ex-Mitglied fälschen, und die Sichtbarkeit bleibt wie heute. |
| 4 | Liste `uebernommen`, Revision in der AAD. **Marken** je Gerät **und verschlüsselt im eigenen Profil bzw. Tresor**, dazu `intern.revs`. Briefe werden **nur nach sichtbarer Übernahme** angenommen. „Beitrittscode erneuern“ ist atomar und löst unlesbare Beitritte ab. Ersetzte und gelöschte Codes stehen in `alte_indizes` und bleiben gesperrt. | SICHER, S2, S5, S9, B12 | Pflichtkorrektur 4, jetzt auch auf neuen Geräten, nach ITP und gegen Blockade |
| 5 | **TS_priv steht nie in einem Reset-Paket.** Wird eine Admin zurückgesetzt, verliert sie die Admin-Hülle. | Gutachten | Pflichtkorrektur 5 |
| 6 | TS_priv liegt nur unter dem Passwort (AH). `ts_huelle` gibt der Server **nur gegen einen frischen Anmeldewert** heraus (`konto/bestaetigen`). Admin-Pfade gehen nur in einer Sitzung, die höchstens 30 min zuvor mit Passwort **und TS-Beweis** entsperrt wurde. | SCHLICHT, S1, S4 | Eine gestohlene Sitzung oder ein XSS-Treffer liefert nichts, womit sich das Admin-Passwort offline raten ließe. Das Flag `ist_admin` allein öffnet und erlaubt nichts. |
| 7 | Verwaltungskopie `{Name, E-Mail}` als Brief an TS_pub. Doppelte Namen oder E-Mails sind in der Übersicht rot markiert. | NUTZBAR/SICHER, S4 | Die Liste öffnet keine Kontoschlüssel, und untergeschobene Doppelgänger fallen auf. |
| 8 | `kennung` entsteht im Browser (PBKDF2 mit `portal_id`), der Server bildet zusätzlich HMAC mit G. **Das Salz eines Kontos ist fest `salz_k(kennung)`**, der Server nimmt kein anderes an. Untergrenzen sind im JS festgenagelt. | SICHER, S14 | Die E-Mail erreicht den Server nie, Salze lassen sich nicht angleichen, und `vorab` verrät nie, wer sich wann angemeldet oder das Passwort geändert hat. |
| 9 | Notweg-Prüfwert ohne Pfeffer. Notwege sind nur je IP gedrosselt, ohne Sperre und ohne globale Bremse. Dazu kommt der Katastrophenweg „Geheimnis verloren“. | NUTZBAR, Gutachten | Kein DoS auf den Notwegen |
| 10 | Zustände `leer → eingerichtet → geoeffnet`. Der Prozess liest den Anker aus dem root-eigenen `dist/js/anker.js`. Bei vorhandenem Anker sind Einrichtung und Wiederherstellung nur mit TS-Beweis möglich. | NUTZBAR, S4 | Keine Phase ohne Anker, keine Neueinrichtung mit fremdem TS |
| 11 | Den Sicherungs-Download verschlüsselt der Browser an `ANKER.ts_pub` **und authentisiert ihn mit einem MAC, den nur TS_priv bilden kann**. Beim Einspielen baut der Server die DB aus dem eigenen Schema neu auf. | SCHLICHT, S7 | Kein serverseitiger Privatschlüssel; eine untergeschobene Datei wird abgewiesen. |
| 12 | Sammelnachricht als wirksame Nachricht in jeder LK-Sicht | SICHER/NUTZBAR | Sichtbarkeit wie heute |
| 13 | Ein Einmal-Code wird bei der Code-Anmeldung verbraucht. **Ausgestellt wird er nur, wenn die Kennung zum Zielkonto passt** (idx). Anfragen über einen Klassencode gelten nur für Konten ohne Klasse; ein Beitritt löscht Anfragen an andere Klassen. | Gutachten, S3, B1 | Keine Kontoübernahme über Anfragen |
| 14 | Leeres `package.json` und Lockfile; `npm run build` = `node scripts/build.mjs` | SICHER | `baueStand` bleibt im Ablauf gleich |
| 15 | `daten.js` stellt `rpc(name, params)` mit den 35 alten Namen und Rückgabeformen bereit; die Serverpfade sind REST. | NUTZBAR, SCHLICHT | Kleinster Umbau in teacher.js und student.js |
| 16 | `stand`-Zähler als Zwischenspeicher. **Jeder Schreibvorgang** an Schüler, Klassen und Anfragen erhöht ihn. Dazu `ds_lk` symmetrisch, Codes ohne Verzerrung, Export mit sha256. | NUTZBAR, B3 | Leistung auf alten iPads, keine veralteten Ansichten |
| 17 | IP-Drosselung: anonym 600 Anfragen in 10 min. Eine enge Fehlergrenze je IP gilt **nur auf Pfaden ohne Kontosperre**. | SICHER, B13 | Schul-NAT |
| 18 | Admin-Passwort ohne Pflichtlänge | Gutachten (E-e) | E-e; Empfehlung in Frage 9.6 |
| 19 | Altkonten: **ein festes Datum** `alt_bis` = `alt_ende`, gesetzt bei der Einrichtung. `alt_pruef` und `alt_huelle` fallen bei jedem Reset, jeder Passwort- und E-Mail-Änderung weg. Exportdatei sofort löschen, Supabase zügig löschen. | SICHER, S10, B11, B22 | Kurzes Pass-the-Hash-Fenster; ein Reset sperrt den Altweg sofort |
| 20 | Paketschnitt: 10.H0 sofort (Supabase), 10.H1 sofort (nur Doku), Portal-Pakete danach, Unterricks-Pakete nach Tor 2 und 1.H8 | Gutachten, B14 | Prüfbare Pakete vor dem Bau |
| 21 | Fester Seitenschein; Seitenpasswort und Lehrkräfte-Code werden im Browser per PBKDF2 abgeleitet | SCHLICHT/SICHER | Der Server sieht beide nicht im Klartext |
| 22 | **Fehlertexte stehen nur im Browser** (`js/texte.js`). Der Server liefert nur `code` und `hint`. | S16 | Ein übernommener Prozess kann keine Phishing-Texte in die echte Seite bringen. |
| 23 | **Jeder entschlüsselte Fremd-Umschlag wird streng geprüft** (`js/formen.js`): erlaubte Schlüssel, Typen, Längen. | S15 | Ein Schüler oder Anfragender kann Ansichten, PDF, CSV und ICS nicht sprengen. |
| 24 | **Schlüsselwechsel von Anfang an gebaut:** Treuhand (TS, N), Kontoschlüssel einer Lehrkraft (KS, KD, KP) und Server-Geheimnis G, mit einer Vorfall-Tabelle (4.33) | S8 | Widerruf tauscht nicht nur Hüllen |
| 25 | Der Portal-Bau läuft als **eigener Benutzer pk-bau** ohne Netz. Portal-Stände lösen nie Systemebene oder Aufträge von Unterricks aus. Die Freigabeseite stuft nach dem **Unterschied im gebauten dist** ein. | E-a, S11, S12, B2 | Trennung auch im Bau; was ausgeliefert wird, ist sichtbar |
| 26 | Die Test-Instanz ist nur während Abnahme, Messung und Umzugsprobe erreichbar (A-Eintrag zeitweise). | S18 | Keine dauerhafte Nachbar-Phishingseite |
| 27 | Getrennte Sitzungen für Lehrkraft und Schüler im selben Browser, wie heute | B19 | E-h |

**Schlüssel und Werte** (symmetrisch immer 32 Byte, AES-256-GCM):

| Kürzel | Bedeutung | Wer hat ihn |
|---|---|---|
| PS | Passwort-Stammwert (PBKDF2), nie gespeichert | wird berechnet |
| A | Anmeldewert = HKDF(PS); der Server speichert HMAC davon | Browser → Server |
| SA | Konto-Anteil = anteil(`sa_nonce`) | Server; der Browser erhält ihn erst nach bestandener Prüfung |
| KA | Klassen-Anteil = anteil(`ka_nonce`) | Server; die Lehrkraft im Zustand, Beitretende nach Index-Treffer |
| CA | Code-Anteil = anteil(`ca_nonce`) für Einmal-Code und Einladung | Server; Ausstellende frisch, Empfänger nach `code_auth` |
| H / AH | Hüllen- bzw. Admin-Hüllenschlüssel = HKDF(PS‖SA) | Browser |
| KS | Kontoschlüssel, zufällig | jedes Konto |
| KD | Klassen-Lehrkraftschlüssel, zufällig | Lehrkraft (in `lk_huelle`) |
| KP | Klassen-Schlüsselpaar ECDH P-256 | privat nur die Lehrkraft; öffentlich nur im Paket |
| BS, L | Beitrittsschlüssel und Suchindex aus dem Beitrittscode | Code-Kenner; der Server sieht nur L |
| PK | Paketschlüssel = HKDF(BS‖KA) | Code-Kenner mit KA |
| DS | Aktenschlüssel je Schüler und Mitgliedschaft | Schüler, Lehrkraft der Klasse |
| TS | Treuhand-Schlüsselpaar ECDH P-256 je Instanz | Admins (unter AH), Notfallschlüssel |
| N | Notfallschlüssel, 24 Zeichen auf Papier | Admin |
| S | Gerätegeheimnis → token, GS | Gerät |
| G | Server-Geheimnis je Generation (32 Byte) → K_idx, K_ver, K_sa, K_vorab, K_schein | Portal-Prozess (Datei) |
| K_mac | MAC-Schlüssel der Sicherungsdatei = HKDF(ECDH(TS_priv, TS_pub)) | nur TS-Inhaber |
| e | Einmal-Schlüsselpaar des Servers für den TS-Beweis | Server, nur im Speicher, 5 min |

---

## 1. Bedrohungsmodell

### 1.1 Schutzgüter

**E2E-verschlüsselt** sind alle Spalten, die datenmodell.md §1 als P oder I einstuft:
- **Schüler:** Name, E-Mail, Steckbrief, Betreuung, Unterkunft, Klassenteam, Handy
- **Lehrkraft:** Name, E-Mail, Anzeigename, Telefon
- **Klasse:** Name, Jahrgang, Farbe, Sammelnachrichten, Beitrittscode
- **Besuch:** Format, besuchende Lehrkraft, Einzelnachricht, Termin
- **Passwort-Anfragen:** Name und E-Mail

**Zugangsgeheimnisse:** Passwörter, Beitritts-, Einmal- und Einladungscodes, N, S, G.

**Torwächter, kein E2E-Gut:** Seitenpasswort und Lehrkräfte-Code. Der Server sieht beide nur als PBKDF2-Ableitung.

### 1.2 Vertrauensgrenzen

```
Browser (vertraut, solange das ausgelieferte JS echt ist)
  │ TLS (HSTS)
Caddy (gemeinsam mit Unterricks; liefert dist/ root-eigen aus, härtet /api/*)   ◄── Anker im JS (dist/js/anker.js)
  │ /run/praktikum/live.sock (root:uk-caddy 0660, von systemd angelegt)
Portal-Prozess pk-live (PrivateNetwork, nur AF_UNIX, schreibt nur /var/lib/praktikum/live,
                        liest den Anker aus dem root-eigenen dist für den TS-Beweis)
  │
portal.sqlite (Chiffrat + Metadaten, secure_delete) + geheimnis.key (G je Generation, getrennte Datei)
  → Nachtsicherung (root; nur portal.sqlite, ohne Sitzungen, Code-Pakete, Einladungen)
  → Download (vom Browser an TS verschlüsselt und mit TS-MAC versehen)
```

### 1.3 Angreifer und Ergebnis

| Ereignis | Was der Angreifer bekommt | Was geschützt bleibt | Restrisiko |
|---|---|---|---|
| **A1: Leck von DB, WAL oder Nachtsicherung** (ohne G) | Chiffrat, Metadaten (1.4) | Alles. Prüfwerte und Indizes sind HMAC mit G. `ks_huelle`, `alt_huelle` und `ts_huelle` brauchen SA. Paket, Code-Pakete und Einladungen brauchen KA bzw. CA, alle aus G. **Kein Offline-Raten**, weder von Passwörtern noch von Codes, auch nicht für gelöschte Konten (Nonce statt ID, 2.6). Die Nachtsicherung enthält zusätzlich keine Code-Pakete, Einladungen und Sitzungen; `secure_delete` überschreibt gelöschte Zeilen. | `ts_notfall` hängt nur an N (119 Bit, bewusst ohne G für den Katastrophenweg). |
| **A2: Leck von DB plus G** (Plattenabbild, Server-Übernahme) | zusätzlich Offline-Raten | Starke Passwörter, alle Codes | **PBKDF2-600k ist auf GPUs etwa 2,5-mal schneller zu raten als bcrypt-10** (rund 15 000 gegenüber 5 700 Versuchen/s je RTX-4090). Bewusste Entscheidung, weil WebCrypto nur PBKDF2 kennt; gemildert durch `ITER` nach Messung (2.9). Codes: 2^49,5 × 600k, also rund 1 700 GPU-Jahre je Code und E-Mail-Kandidat; Einladungen 20 Zeichen (≈ 99 Bit). Altkonten in der Frist: bcrypt-10. E-Mails lassen sich nach Schulmuster aus `kennung` zurückrechnen (100k-PBKDF2, etwa GPU-Stunden). **Wer G einmal hatte** (abgesetzte Admin mit Downloads, bereinigter A3), behält A2 bis zum G-Wechsel (4.32). |
| **A3: Übernahme des Portal-Prozesses** mit Lese- und Schreibzugriff auf die DB | G; alle Anfragen: `kennung`, A, ZB, `code_auth`, `notweg_auth`, IPs aus X-Forwarded-For. Er kann fälschen, löschen, zurückspielen und Konten sperren. | **Inhalte und Schlüssel:** Passwort, PS, H, KS, KD, DS, BS und TS_priv sieht der Server nie. **TS_pub kommt nur aus dem Anker**, **KP_pub** nur aus dem Paket. Kein Reset-Paket enthält TS_priv. **Keine dauerhafte Hintertür:** Admin-Pfade, Einladungsannahme, Einrichtung bei vorhandenem Anker, Wiederherstellung und Notweg-Admin verlangen einen TS-Beweis gegen den root-eigenen Anker, das Flag `ist_admin` allein reicht nie. **Ausgelieferter Code:** Caddy härtet `/api/*`, dist ist root-eigen. **Kein Herunterhandeln:** ITER_MIN, `$2a$10$` und Formatbytes sind festgenagelt. **Keine fremden Texte** (Entscheidung 22). **Kein Netz.** | (a) Offline-Raten wie A2. Mitgeschnittene A gelten bis zur Passwortänderung als Anmeldung, öffnen ohne PS aber keine Hülle. (b) Rollback ganzer Datensätze: Revisionen, Marken (Gerät und verschlüsselt im Profil bzw. Tresor) und `intern.revs` erkennen ihn. **Nicht erkannt** wird, wenn auf einem Gerät ohne Marke Profil und alle Klassendaten gemeinsam auf einen älteren, in sich stimmigen Stand zurückgespielt werden. (c) **Mit einem bekannten Beitrittscode:** Neu-Beitritte umleiten. Die Lehrkraft sieht jeden Beitritt mit Namen vor der Übernahme, ein umgeleiteter Brief ist „nicht lesbar“. Bestehende Schüler schützen `uebernommen` und die Marken. Gegenmittel: „Code erneuern“ (atomar, alter Code dauerhaft gesperrt). (d) Beim Admin-Reset einer Lehrkraft **ohne Klassen** einen eigenen KS unterschieben (eine Lehrkraft mit Klassen merkt es, 4.21). (e) Daten zerstören (Verfügbarkeit). |
| **A4: root, Caddy, Unterricks-Systemebene, IONOS, DNS** | Er liefert verändertes JS aus, das Passwörter und Schlüssel abgreift. | technisch nichts. **Grenze jeder Web-E2E**, der Lehrkraft so zu sagen. | Das größte Restrisiko. Gegenmittel: Freigabe-Passwort; die Freigabeseite zeigt den Unterschied im gebauten dist (rot: `js/anker.js`, orange: jede andere ausgelieferte Datei sowie scripts/ und package*.json); Prüfung durch `sicherheit`; sichtbare **Build-Kennung und Anker-Fingerabdruck** im Fuß jeder Seite. |
| **A5: GitHub-Konto übernommen** | Schadcode in `umbau` und `live` | Live läuft nur nach Freigabe, die Freigabe zeigt den dist-Unterschied. Der Bau läuft als pk-bau ohne Netz und kann keine Unterricks-Pfade beschreiben. Die Test-Instanz hat nur erfundene Daten und ist nur zeitweise erreichbar. | Wer einen bösen Stand freigibt, verliert alles, was danach geöffnet wird. |
| **A6: Gerätediebstahl** | **angemeldet:** das eine Konto (KS) bis zum Widerruf (gleitend 14 Tage); **nicht** TS_priv, denn `ts_huelle` gibt es nur gegen das Passwort, Admin-Pfade nur nach Entsperren. **Nicht angemeldet:** nichts. | Andere Konten, Treuhand | Widerruf: Passwort auf einem anderen Gerät ändern (löscht alle anderen Sitzungen samt Hülle). Der Dieb kann KS ausgelesen haben; bei einer Lehrkraft dann „Schlüssel erneuern“ (4.31). DS der Schüler bleiben (3.7). |
| **A7: XSS** | KS des Kontos und alles, was es öffnet. TS_priv nur, wenn die Admin während des Angriffs ihr Passwort eingibt und entsperrt. | andere Konten; ohne Passworteingabe kein Weg zu `ts_huelle` | CSP ohne `unsafe-inline`/`unsafe-eval`, `html```-Maskierung (ui.js), strenge Prüfung entschlüsselter Fremddaten (4.12), keine fremden Skripte; Navigation lässt sich per CSP nicht sperren. |
| **Innentäter** | **Schüler:** nur das eigene Konto; Namensänderungen im eigenen Profil fallen der Lehrkraft auf (4.12). **Lehrkraft:** eigene Klassen; kein Zugriff auf fremde Konten über Anfragen (4.19/4.20). **Admin:** alles (E-d). | Mitschüler, fremde Klassen. Ex-Schüler lesen nach dem Entfernen nichts Neues. | Eine abgesetzte Admin kennt KS aller Lehrkräfte und G (Downloads). Dann ist der große Schlüsselwechsel nötig (4.33). |
| **Online-Raten** | Fehlversuche | Konten | Kontosperre 10/10 min, Drosselung je IP (5.8) |
| **Präparierte Sicherungsdatei** | – | Sie wird abgewiesen: Der MAC braucht TS_priv, dazu kommt der kanonische Neuaufbau beim Einspielen. | – |
| **Altsystem** | Supabase und Exportdatei: Klartext und bcrypt-Hashes | – | **Pass-the-Hash:** Wer einen alten Hash hat, kann sich in der Frist ohne Passwort anmelden und bekommt KS, außer das Konto wurde inzwischen zurückgesetzt oder umgestellt. Gegenmittel in 6.6. Die Lücke mit veralteten Anfragen wird vorher in Supabase geschlossen (10.H0). |

**Nicht geschützt:**
- Verfügbarkeit (ein vCore, ein Server)
- Metadaten
- Schadsoftware auf Endgeräten
- alles, was den Browser verlässt (PDF, CSV inklusive Upload zu Google My Maps, ICS, Ausdrucke)

### 1.4 Verbleibende Metadaten (der Server sieht und speichert sie)

- Existenz eines Kontos, Rolle, `erstellt`, `ist_admin`, Fehlversuche und Sperre; die Registrierung meldet „bereits registriert“ wie heute (Ausforschung einzelner E-Mails, je IP gedrosselt)
- `idx` = HMAC(K_idx, Kennung)
- Zuordnung Lehrkraft→Klasse→Schüler, Zahl der Schüler je Klasse, `beigetreten`, Zeitpunkt der Übernahme eines Beitritts
- Existenz und Revision von Notiz, Sicht, Profil und Tresor (also die Häufigkeit von Änderungen) und die Größenstufe jedes Umschlags (2.2)
- Zeitpunkte von Sitzungen, Entsperrungen, Anfragen und Codes
- Altlast-Zustand eines Kontos; während eines G-Wechsels, welche Konten schon umgestellt sind
- **Nicht** mehr sichtbar: wer sich wann zum ersten Mal angemeldet oder das Passwort geändert hat. `vorab` liefert für jede Kennung immer dasselbe Salz, und das echte `alt_salz` bleibt bis `alt_bis` stehen. Ausnahme: der E-Mail-Wechsel eines Altkontos in der Frist.
- IP-Adressen nur im Speicher für höchstens 15 min. Caddy schreibt kein Zugriffsprotokoll.

Nicht mehr im Klartext: E-Mail, Name, Klassenname, Jahrgang, Farbe, Format, Termin, Beitrittscode.

### 1.5 Ehrliche Restrisiken

1. Ausgelieferter Code (A4/A5)
2. Schwache Passwörter nach einem Leck von DB plus G
3. Admin und N sind Generalschlüssel (E-d)
4. Metadaten
5. XSS bedeutet die Schlüssel des betroffenen Kontos
6. Gestohlenes angemeldetes Gerät, bis Passwort geändert und gegebenenfalls „Schlüssel erneuern“ ausgeführt ist
7. A3-Reste (1.3 a–e), darunter ein in sich stimmiges Zurückspielen auf einem Gerät ohne Marke
8. **Widerruf ist nicht rückwirkend.** Wer einen Schlüssel einmal hatte (KS, KD, DS, TS_priv, G), liest bis zum Schlüsselwechsel (4.30–4.32) bei jedem späteren Leck mit. DS werden nicht zentral gewechselt; für einzelne Schüler hilft „entfernen und neu beitreten lassen“ (3.7).
9. Ein alter Notfallschlüssel öffnet zusammen mit einer alten Sicherungsdatei TS_priv, solange die Treuhand nicht gewechselt ist (4.25, 4.30).
10. Gehen **alle** Admin-Passwörter, N und alle Downloads verloren, sind Lehrkraft-Schlüssel nicht mehr wiederherstellbar; Schüler behalten ihre eigenen Daten.
11. Geräte unter iOS/iPadOS 13.4 sind ausgeschlossen (heute schon wegen `??`).
12. Bis zur Löschung von Supabase und Exportdatei liegt Klartext an zwei Orten (Pass-the-Hash).

---

## 2. Kryptografische Bausteine

### 2.1 Grundsätze

- **Nur WebCrypto:** AES-256-GCM, HKDF-SHA-256, PBKDF2-HMAC-SHA-256, ECDH P-256, SHA-256, HMAC-SHA-256, `getRandomValues`.
  - Kein X25519/Ed25519 (älteres Safari).
  - Kein Argon2/scrypt.
  - **Keine Signaturen.** Besitz von TS_priv wird per ECDH-Herausforderung bewiesen (2.6), die Sicherungsdatei per ECDH-abgeleitetem MAC authentisiert.
- **Einzige Fremdbibliothek:** bcryptjs 2.4.3 (BSD-3, die in E-e getestete Fassung) als `vendor/bcrypt.min.js` samt Lizenz.
  - Sie wird als klassisches Skript nachgeladen (global `dcodeIO.bcrypt`), nur in der Altfrist und auf der Einrichtungsseite.
- **`js/crypto.js`** ist ein ES-Modul für Browser und Node ≥ 22 (`globalThis.crypto.subtle`).
  - Server und Tests nutzen denselben Code, auch für den TS-Beweis.
  - **Versionierung:** Das erste Byte jedes Chiffrats ist das Formatbyte, jede AAD beginnt mit `pk1`.
- **Notation:**
  - `HKDF(ikm, info)` = HKDF-SHA-256 mit salt = 32 Nullbytes und L = 32, info als UTF-8.
  - `PBKDF2(p, s, n)` liefert 32 Byte.
  - `‖` verkettet Bytes; Zeichenketten sind UTF-8.

### 2.2 Kodierung und Polsterung

- **Binärdaten:** base64url ohne `=` (RFC 4648 §5).
- **UUIDs:** v4, klein. Erzeugt mit eigener Funktion aus `getRandomValues` (`randomUUID` gibt es erst ab Safari 15.4). Supabase-UUIDs bleiben erhalten.
- **Zeiten:** in Umschlägen als ISO-8601 UTC, auf dem Server als INTEGER-Millisekunden.
- **Klartext** = `JSON.stringify(obj)` als UTF-8, mit 0x20 aufgefüllt auf die kleinste Stufe aus {256, 512, 1024, 2048, 4096, 8192, 16384, 32768, 65536}, darüber auf Vielfache von 65536. `JSON.parse` ignoriert die Leerzeichen.

### 2.3 Umschlag (Format 0x01)

`U(K, aad, obj)` = `0x01 ‖ IV(12, zufällig) ‖ AES-256-GCM(K, IV, AAD=UTF-8(aad), Klartext) ‖ Tag(16)`

### 2.4 Brief (Format 0x02) und Großbrief (0x03)

```
B(R_pub, aad, obj) = 0x02 ‖ E(65, unkomprimiert) ‖ IV(12) ‖ AES-256-GCM(K, IV, AAD, Klartext)
e = frisches ECDH-P-256-Paar; Z = deriveBits(ECDH, e_priv, R_pub, 256)
K = HKDF-SHA-256(IKM=Z, salt=E ‖ R_pub (130 Byte), info="pk1/brief", L=32)
Format 0x03 (nur Sicherungsdatei): gleicher Aufbau, info="pk1/sicherung", ohne Polsterung
```

- Ein Import von P-256-JWK ohne x/y scheitert (Prototyp). Private Schlüssel werden deshalb immer als vollständiges JWK `{kty,crv,x,y,d}` gespeichert.
- Öffentliche Schlüssel sind raw (65 Byte).
- Ein Brief ist **vertraulich, aber nicht authentisch**: Jeder mit R_pub kann einen bilden. Deshalb nimmt die Lehrkraft Briefe nur nach sichtbarer Übernahme an (4.12), und die Sicherungsdatei trägt zusätzlich einen MAC (2.5).

### 2.5 Sicherungsdatei

```
"PKS2" (4 Byte) ‖ u32 big-endian h ‖ Kopf (h Byte UTF-8-JSON) ‖ Großbrief(ANKER.ts_pub, AAD = Kopf-Bytes, Inhalt) ‖ MAC (32 Byte)
Kopf   = {"format":"PKS2","portal_id","ts_id","ts_notfall","erstellt","build","schema_version","bytes","sha256"}
Inhalt = Rohantwort von POST /api/admin/sicherung bzw. /api/einrichtung/sicherung als UTF-8-JSON (5.5)
MAC    = HMAC(K_mac, "pk1/sicherung/mac" ‖ alle Bytes davor);   K_mac = HKDF(ECDH(TS_priv, TS_pub), "pk1/sicherung/mac")
```

- Beim Öffnen wird zuerst der MAC geprüft (konstante Zeit), dann entschlüsselt, dann `sha256`. Ohne TS_priv lässt sich keine gültige Datei bilden.
- `ts_notfall` steht im Kopf, damit N allein mit der Datei nach Totalverlust genügt. Die Folge ist 1.5 Nr. 9.

### 2.6 Ableitungen (vollständig)

```
email_norm = email.normalize("NFC").trim().toLowerCase()        Regex wie heute ^[^@\s]+@[^@\s]+\.[^@\s]+$, ≤ 200
kennung    = PBKDF2(email_norm, "pk1/kennung|"+portal_id, 100000)              → b64url (43)
  Server:  idx = HMAC(K_idx, "konto|"+art+"|" ‖ kennung)                       art ∈ {lehrkraft, schueler}

Serveranteile (32 Byte; Nonce 16 Byte, vom Server frisch erzeugt und in der Zeile gespeichert):
  anteil(n) = HMAC(K_sa, "pk1/anteil|" ‖ n)
  SA = anteil(konto.sa_nonce);  KA = anteil(klasse.ka_nonce);  CA = anteil(code.ca_nonce bzw. lehrkraft.einladung_nonce)
  Zu einer gespeicherten Nonce rechnet der Server anteil() nur nach bestandener Prüfung (Anmeldung, bestaetigen,
  Code, Notweg, Index-Treffer beim Beitritt) oder für die Eigentümerin (KA eigener Klassen im Zustand).
  POST /api/anteil liefert nur frische Paare {nonce, anteil}. Damit gibt es keinen Anteil für gelöschte Zeilen aus einer Sicherung.

pw         = passwort.normalize("NFC")    (≥ 8, ≤ 72 Zeichen wie heute)
salz       = salz_k = HMAC(K_vorab, "salz|"+art+"|" ‖ kennung)[0..16]     ← fest je Kennung; der Server nimmt kein anderes an
salz_w     = SHA-256("pk1/pw|"+art+"|" ‖ kennung ‖ salz)
PS         = PBKDF2(pw, salz_w, iter)
A          = HKDF(PS, "pk1/anmeldung")
  Server:  pruef = HMAC(K_ver, "pk1/ver|"+art+"|"+konto_id+"|" ‖ A)
H          = HKDF(PS ‖ SA, "pk1/huelle|"+art+"|"+konto_id)
AH         = HKDF(PS ‖ SA, "pk1/admin|"+konto_id)

Alt (Frist): alt_salz muss /^\$2a\$10\$[./A-Za-z0-9]{21}[.Oeu]$/ erfüllen
Hb         = bcryptjs.hashSync(passwort roh, alt_salz)        (60 Zeichen; ohne NFC, wie pgcrypto)
A_alt      = HKDF(Hb, "pk1/alt/anmeldung");  Server: alt_pruef = HMAC(K_ver, "pk1/alt|"+art+"|"+konto_id+"|" ‖ A_alt)
AH_alt     = HKDF(Hb ‖ SA, "pk1/alt/huelle|"+art+"|"+konto_id)

Sitzung:   S = 32 Byte; token = HKDF(S,"pk1/sitzung/token"); GS = HKDF(S,"pk1/sitzung/geraet")
           Server: token_hash = b64url(SHA-256(token))

Zugang:    norm_z(w) = w.replace(/^ +| +$/g,"").toLowerCase()          (= lower(btrim()) aus S:239-242)
           ZB = PBKDF2(norm_z(w), "pk1/zugang|"+zart+"|"+portal_id, 100000)  zart ∈ {seite, lehrkraeftecode}
           Server: zugang_pruef = HMAC(K_ver, "pk1/zugang|"+zart+"|" ‖ ZB)
Schein:    "s1."+epoche+"."+t_ms+"."+b64url(HMAC(K_schein, "s1|"+epoche+"|"+t_ms)[0..16])

Beitritt:  P_b = PBKDF2(code_norm, "pk1/beitritt|"+portal_id, 600000)
           L = HKDF(P_b,"pk1/beitritt/index")[0..16];  BS = HKDF(P_b,"pk1/beitritt/schluessel")
           PK = HKDF(BS ‖ KA, "pk1/beitritt/paket")                          ← Schlüssel des Pakets; ohne KA nicht prüfbar
           Server: idx_klasse = HMAC(K_idx, "beitritt|" ‖ L)
                   alter_index = b64url(SHA-256("pk1/alter-index|"+portal_id+"|" ‖ L))   ← ohne G, übersteht G-Wechsel

Codes:     zweck ∈ {schueler, lehrkraft, einladung}
           P_c = PBKDF2(code_norm, SHA-256("pk1/code|"+portal_id+"|"+zweck+"|" ‖ kennung_Ziel), 600000)
           code_auth = HKDF(P_c, "pk1/code/anmeldung")
           code_schl = HKDF(P_c ‖ CA, "pk1/code/huelle|"+zweck)               ← ohne CA nicht prüfbar
           Server: code_pruef = HMAC(K_ver, "pk1/code|"+zweck+"|"+ziel_id+"|" ‖ code_auth)   (Einladung: einladung_pruef ebenso)
Notweg:    notweg_auth   = HKDF(N_norm, "pk1/notweg/anmeldung|"+portal_id)
           notfall_huelle= HKDF(N_norm, "pk1/notweg/huelle|"+portal_id)
           Server: notweg_pruef = b64url(SHA-256(notweg_auth))      ← bewusst ohne G

TS-Beweis: S erzeugt je Vorgang {id, e (ECDH P-256, nur im Speicher, einmalig, 5 min), nonce (16 Byte)} → {id, e_pub, nonce}
           B: Z = ECDH(TS_priv, e_pub)
              beweis = HMAC(HKDF(Z, "pk1/ts-beweis"), "pk1/ts-beweis|"+zweck+"|" ‖ nonce ‖ bindung)
              zweck ∈ {entsperren, annehmen, notweg, einrichtung, wiederherstellen, neuaufbau}
              bindung = token_hash der Sitzung bzw. SHA-256 des X-Einrichtung-Tokens
           S: Z = ECDH(e_priv, ANKER_S.ts_pub) mit ANKER_S aus <oberflaeche>/js/anker.js für PORTAL_NAME (root-eigen);
              Vergleich in konstanter Zeit; e wird danach verworfen.
Sicherung: K_mac = HKDF(ECDH(TS_priv, TS_pub), "pk1/sicherung/mac")

Server:    G_g = 32 Byte je Generation g; K_x = HKDF(G_g, "pk1/srv/"+x), x ∈ {idx, ver, sa, vorab, schein}
           geheimnis_pruef[g] = b64url(HMAC(G_g, "pk1/srv/pruef"))  (in meta, nur zum Abgleich)
Schein-Vorab (unbekannte Konten; echte Konten nutzen dasselbe salz_k):
           alt_salz_schein = "$2a$10$" + bcrypt64(HMAC(K_vorab, "alt|"+art+"|" ‖ kennung)[0..16])
             (bcrypt64 = bcrypt-Base64 von genau 16 Byte → 22 Zeichen, das letzte ∈ {. O e u}, wie echte pgcrypto-Salze)
           iter = ITER (konstant)
TS:        ts_id = b64url(SHA-256(ts_pub_raw)[0..16]);  Fingerabdruck = SHA-256(ts_pub_raw)[0..8] als Hex in 4er-Gruppen
portal_id: 16 Zufallsbyte, b64url, entsteht bei der Einrichtung im Browser der Admin
```

`konto_id` ist Teil von H. SA hängt an der Nonce des Kontos und bleibt bei einem E-Mail-Wechsel gleich; mit der Kennung ändern sich nur `salz` und `salz_w` (4.8). Bei einem G-Wechsel bleiben die Nonces, die Anteile ändern sich mit K_sa (4.32).

### 2.7 AAD-Bindung

Jedes Chiffrat ist an `pk1:<…>` gebunden. Revisionen stehen in der AAD aller veränderlichen Inhalte; der Server nimmt nur `rev_neu = rev_alt + 1` an.

| Feld | Schlüssel | AAD |
|---|---|---|
| `lehrkraefte.ks_huelle` / `schueler.ks_huelle` | H | `pk1:<art>:<id>:ks` |
| `*.alt_huelle` | AH_alt | `pk1:<art>:<id>:alt` |
| `lehrkraefte.profil` | KS | `pk1:lehrkraft:<id>:profil:<rev>` |
| `lehrkraefte.verwaltung` | Brief an TS_pub | `pk1:lehrkraft:<id>:verwaltung:<ts_id>` |
| `lehrkraefte.treuhand` | Brief an TS_pub | `pk1:lehrkraft:<id>:treuhand:<ts_id>` |
| `lehrkraefte.ts_huelle` | AH | `pk1:lehrkraft:<id>:ts:<ts_id>` |
| `lehrkraefte.einladung` | code_schl (einladung) | `pk1:lehrkraft:<id>:einladung:<ts_id>` |
| `lk_ruecksetzung.code_paket` | code_schl (lehrkraft) | `pk1:lehrkraft:<id>:einmal` |
| `meta.ts_notfall` | notfall_huelle | `pk1:meta:<ts_id>:notfall` |
| `klassen.lk_huelle` | KS der Lehrkraft | `pk1:klasse:<kid>:lk:<lk_rev>` |
| `klassen.paket` | PK | `pk1:klasse:<kid>:paket` |
| `klassen.intern` | KD | `pk1:klasse:<kid>:intern:<intern_rev>` |
| `schueler.tresor` | KS des Schülers | `pk1:schueler:<id>:tresor:<rev>` |
| `schueler.profil` | DS | `pk1:schueler:<id>:profil:<rev>` |
| `schueler.brief` | Brief an KP_pub | `pk1:schueler:<id>:brief:<kid>` |
| `schueler.ds_lk` | KD | `pk1:schueler:<id>:ds:<kid>` |
| `schueler.notiz` | KD | `pk1:schueler:<id>:notiz:<kid>:<rev>` |
| `schueler.sicht` | DS | `pk1:schueler:<id>:sicht:<kid>:<rev>` |
| `sch_ruecksetzung.anfrage` | Brief an KP_pub | `pk1:anfrage:<kid>:<anfrage_id>` |
| `sch_ruecksetzung.code_paket` | code_schl (schueler) | `pk1:schueler:<id>:einmal` |
| `sitzungen.huelle` | GS | `pk1:sitzung:<token_hash>:ks` |
| Sicherungsdatei | Großbrief an TS_pub + MAC (K_mac) | Kopf-Bytes |

### 2.8 Codes

- **Alphabet wie heute:** `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (31 Zeichen, S:256).
  - Erzeugung: Zufallsbyte nehmen, verwerfen, wenn ≥ 248, sonst `% 31`. Damit gibt es keine Verzerrung.
  - Normalisierung: Großbuchstaben, alles außer A–Z0–9 entfernen, jedes Zeichen gegen das Alphabet prüfen.

| Code | Format | Entropie | Ableitung |
|---|---|---|---|
| Beitrittscode | 10 Zeichen `ABCDE-FGHJK` | 49,5 Bit | P_b → L (Index) und BS; Paket unter PK = HKDF(BS‖KA) |
| Einmal-Code (Schüler/Lehrkraft) | 10, `ABCDE-FGHJK`, 2 h, einmalig | 49,5 Bit | P_c, Salz an Zweck und Kennung des Ziels gebunden; Paket unter code_schl (mit CA) |
| Admin-Einladung | **20 Zeichen** `ABCDE-FGHJK-LMNPQ-RSTUV`, 7 Tage, persönlich übergeben | ≈ 99 Bit | P_c (zweck einladung); `einladung_pruef`; Paket unter code_schl (mit CA) |
| Notfallschlüssel N | 24 Zeichen in 6 Vierergruppen | ≈ 119 Bit | nur HKDF |
| Einrichtungscode | 24 Zeichen (Unterricks `erzeugeCode(6)`) | ≈ 120 Bit | Vergleich auf dem Server |

**Ratbarkeit** [Schätzung]:
- **Ohne G (A1)** ist kein Code offline prüfbar: Paket, Code-Paket und Einladung brauchen KA bzw. CA, Indizes und Prüfwerte G.
- **Mit DB plus G (A2):** 2^49,5 × 600k PBKDF2 bei 15 000 Versuchen/s je GPU ergibt rund 1 700 GPU-Jahre je Code. Beim Beitrittscode verteilt sich das auf die Klassen (festes Salz), bei 20 Klassen also rund 85 GPU-Jahre. Einladungen: rund 2^49 mal mehr.
- Alte 6er-Codes (29,6 Bit) werden ungültig.

### 2.9 Festgenagelte Konstanten in `js/crypto.js` (gegen Herunterhandeln)

- `ITER` = 600 000 für alle Konten. **Nach Messung am ältesten iPad** wird vor dem Umzug erhöht auf 1 000 000, falls die Anmeldung dort ≤ 1,5 s bleibt [messen]. Wechselt ITER später, wird bei der Anmeldung umgepackt.
- `ITER_MIN` = 600 000, `ITER_MAX` = 2 000 000. Ein Wert außerhalb führt zum Abbruch mit „Unerwartete Antwort des Servers. Bitte der Administration melden.“
- Kennung und Zugang immer 100 000 Runden, Beitritt und Codes immer 600 000.
- Einladungscode genau 20, alle anderen Codes genau 10 Zeichen.
- Nur das `alt_salz`-Muster aus 2.6. Der Browser rechnet bcrypt **nie** nach dem kleineren der beiden Daten `ANKER.alt_ende` und `portal.alt_bis`.
- SA, KA, CA: genau 32 Byte und nicht nur Nullen.
- Nur die Formatbytes 0x01, 0x02, 0x03.

### 2.10 Selbsttest und Mindestbrowser

`selbsttest()` beim Start prüft:
- HKDF gegen RFC 5869 A.1, PBKDF2 mit 1 Runde
- AES-GCM-Rundlauf, Ablehnung bei falscher AAD
- ECDH mit JWK-Import, auch gegen den eigenen öffentlichen Schlüssel (für K_mac)

Scheitert ein Punkt oder fehlt `crypto.subtle`, erscheint: „Dieser Browser unterstützt die Verschlüsselung nicht. Bitte iPadOS/Safari aktualisieren oder ein anderes Gerät nutzen.“ Die Mindestversion iOS/iPadOS 13.4 (wegen `??`) kommt in die Abnahme.

### 2.11 Klartext-Strukturen (JSON) aller Umschläge

Jeder Umschlag, den nicht das eigene Konto geschrieben hat, läuft beim Lesen durch `formen.js` (4.12).

| Umschlag | Inhalt |
|---|---|
| KS-Hüllen: `ks_huelle`, `alt_huelle`, Sitzungshülle, `treuhand`, Code-Paket Lehrkraft | `{"k": b64(32)}` |
| `ts_huelle`, `einladung`, `ts_notfall` | `{"ts": JWK}` |
| Lehrkraft-`profil` | `{"first_name","last_name","email","display_name","contact_phone","treuhand_hash","marken":{"<klasse_id>":[lk_rev,intern_rev]}}`; `contact_name` = display_name oder „Vorname Nachname“, `contact_email` = email (S:559) |
| `verwaltung` | `{"first_name","last_name","email","display_name"}` |
| `lk_huelle` | `{"kp": JWK, "kd": b64(32), "bs": b64(32), "code": "ABCDE-FGHJK"}` |
| `paket` | `{"kp_pub": b64(65), "klasse": {"name","grade","cover"}, "lehrkraft": {"contact_name","contact_email","contact_phone"}}` |
| `intern` | `{"name","grade":"9"/"11","cover":0..3,"visit_message","video_message","uebernommen":[uuid…],"revs":{"<schueler_id>":[notiz_rev,sicht_rev,profil_rev]},"geaendert"}` |
| `tresor` | `{"ds": b64, "klasse_id": uuid/null, "klasse": null/{name,grade,cover}, "lehrkraft": null/{contact_name,contact_email,contact_phone}, "marken": {"profil_rev","sicht_rev"}}` |
| Schüler-`profil` | `{"first_name","last_name","email","company_name","company_street","company_zip","company_city","distance_km": Zahl/null,"job_title","supervisor_name","supervisor_email","supervisor_phone","lodging_away": bool/null,"lodging_name","lodging_relation","lodging_contact","class_team","mobile_phone","geaendert"}` |
| `brief`, `ds_lk` | `{"ds": b64}` |
| `notiz` (nur Lehrkraft) | `{"fest": {"first_name","last_name","email"}, "visit_format": "praesenz"/"video"/null,"visit_by_me": bool,"visit_teacher_name","info_message","appt_start","appt_end","appt_location","appt_note","geaendert"}` |
| `sicht` (Schüler liest) | `{"klasse": {name,grade,cover}, "lehrkraft": {contact_name,contact_email,contact_phone}, "besuch": <genau das Objekt `visit` aus student_get_state nach S:1055-1070, also null oder {kind,teacher_name,teacher_email,message,appointment}>, "geaendert"}` |
| `anfrage` (vor dem Beitritt) | `{"first_name","last_name","email"}` |
| Code-Paket Schüler | beigetreten: `{"ds","klasse_id","klasse","lehrkraft"}`; vor dem Beitritt: `{"profil":{"first_name","last_name","email"}}` |

---

## 3. Schlüsselhierarchie

### 3.1 Baum

```
Passwort ─PBKDF2(salz_w)─► PS ─► A (Server: HMAC)
                              └─(+SA)─► H ─► ks_huelle ─► KS ;  AH ─► ts_huelle ─► TS_priv (nur Admins, nur nach bestaetigen)
KS(Lehrkraft) ─► profil (mit Marken), lk_huelle(je Klasse) ─► KP_priv, KD, BS, Code
              (treuhand = Brief(TS_pub,{KS}); verwaltung = Brief(TS_pub,{Name,E-Mail}))
KD ─► intern (Klassenname, Farbe, Sammelnachrichten, uebernommen, revs), ds_lk ─► DS, notiz (mit fest)
Code ─PBKDF2─► L (Server: HMAC) + BS ─(+KA)─► PK ─► paket ─► KP_pub, Klasse, Kontakt
KP_pub ◄─ brief(DS) beim Beitritt, anfrage vor dem Beitritt     (nur KP_priv öffnet; Annahme nur sichtbar)
KS(Schüler) ─► tresor ─► DS, klasse_id, Kopie von Klasse und Kontakt, Marken
DS ─► profil (schreibt der Schüler), sicht (schreibt die Lehrkraft)
Einmal-Code/Einladung ─PBKDF2─► code_auth (Server: HMAC) ; (+CA) ─► code_schl ─► code_paket bzw. einladung
N ─► ts_notfall ─► TS_priv ;  Gerät: S ─► token, GS ─► Sitzungshülle ─► KS
TS_priv ─► TS-Beweis (ECDH mit e des Servers), K_mac (ECDH mit TS_pub)
```

### 3.2 Wer hat welchen Schlüssel

| Schlüssel | Schüler | Lehrkraft | Admin | Server |
|---|---|---|---|---|
| eigener KS | ja | ja | ja | nur Hüllen |
| DS | eigener | Schüler eigener Klassen | über Treuhand | nein |
| KD, KP_priv, BS, Code | nein | eigene Klassen | über Treuhand | nein (nur L bzw. HMAC(L)) |
| KP_pub | eigene Klasse (aus dem Paket) | eigene | über Treuhand | **nie im Klartext** |
| TS_pub | Anker im JS | Anker | Anker | Anker (root-eigen) und `meta` |
| TS_priv | nein | nein | nach Passworteingabe je Seitenaufruf | nein |
| N | nein | nein | Papier | Prüfwert, `ts_notfall` |
| G, SA, KA, CA | eigener SA nach Prüfung | eigener SA nach Prüfung, KA eigener Klassen | wie Lehrkraft | ja |

### 3.3 Speicherorte

**Browser:**
- localStorage: `pk_site` (Schein), `pk_sitzung_lehrkraft` und `pk_sitzung_schueler` (je `{"v":1,"s"}`, wie heute zwei getrennte Anmeldungen), `pk_teacher_sort`, `pk_hwm` (3.6)
- sessionStorage: `pk_missing_prev` (wie heute), `pk_neues_pw` (`{art, s, ck}` mit ck = code_schl bzw. Notweg-Kennzeichen, höchstens 30 min)
- Schlüssel nur im Arbeitsspeicher; TS_priv nur auf der entsperrten Admin-Seite, höchstens 30 min

**Server:**
- `portal.sqlite`: alle Chiffrate, HMAC-Werte, Nonces, Metadaten (`PRAGMA secure_delete=ON`)
- `geheimnis.key`: G je Generation, 0600, getrennt von der DB
- im Speicher: Herausforderungen des TS-Beweises (höchstens 100, je 5 min), Fehlerzähler, IP-Zähler

**Papier:** N mit der Adresse `…/#/notweg`.

**Repo:** `anker.json` enthält nur öffentliche Werte.

### 3.4 Vertrauensanker

1. **Ausgelieferter Code:** root-eigen in `/srv/praktikum/<i>/aktuell/dist`, ausgeliefert von Caddy, für den Prozess nicht schreibbar, getauscht nur nach Freigabe.
2. **`anker.json`** wird beim Bau zu `dist/js/anker.js`:

```js
export const ANKER = Object.freeze({
  "praktikums-koordination.janrickmer.de": { portal_id: "…", ts_id: "…", ts_pub: "…", ts_alt: [], alt_ende: "JJJJ-MM-TT" },
  "test.praktikums-koordination.janrickmer.de": { … }
});
```

   - Der Browser wählt nach `location.hostname`. Der **Prozess** liest dieselbe Datei beim Start aus `--oberflaeche` und wählt nach `PORTAL_NAME` aus seiner env-Datei.
   - Im Repo liegt ein Platzhalter `{}`; der Entwicklungsserver erzeugt einen Test-Anker.
3. **Anker-Abgleich bei jedem Start** (Browser): `GET /api/portal` liefert `zustand`, `anker`, `portal_id`, `ts_id` und `alt_bis`.
   - Weichen `portal_id` oder `ts_id` vom Anker ab, erscheint die Sperrseite „Die Schlüssel dieses Portals passen nicht zur ausgelieferten Seite. Bitte nichts eingeben und die Administration informieren.“
   - Ohne Anker ist nur die Einrichtungsseite erreichbar.
4. **Anker-Abgleich im Prozess:** `anker` ∈ {`fehlt`, `passt`, `abweichend`}.
   - `abweichend` gilt, wenn ein Anker da ist, `meta.portal_id` bzw. `meta.ts_id` aber nicht passen und kein Treuhand-Wechsel läuft (4.30). In jedem Zustand außer `leer` antwortet dann alles mit 503 `anker`, außer `health` und `portal`.
   - `fehlt` ist nur in `leer` und `eingerichtet` zulässig.
   - **Bei vorhandenem Anker** verlangen `einrichtung/abschluss` und `einrichtung/wiederherstellen` einen TS-Beweis. Wer die DB löscht und den Einrichtungscode kennt, kann also nicht mit eigenem TS neu einrichten.
5. **TS_priv wird nach jedem Entpacken** (Entsperren, Notweg, Einladung, Sicherung) gegen den Anker geprüft: x/y müssen `ts_pub` entsprechen, sonst Abbruch.
6. **Sichtbar:** Der Fuß jeder Seite zeigt „Stand <build> · Schlüssel <Fingerabdruck>“. Die Freigabeseite zeigt denselben Fingerabdruck.

### 3.5 Kein Schlüsseltausch und keine Hintertür durch einen Angreifer mit DB-Schreibzugriff

| Angriff | Abwehr |
|---|---|
| TS_pub tauschen | TS_pub kommt nur aus dem Anker, im Browser wie im Prozess |
| KP_pub tauschen | Es gibt nur das Paket unter PK und `lk_huelle` unter KS; ohne Code scheitert GCM bzw. die AAD |
| Mit bekanntem Code die Akte eines **bestehenden** Schülers umleiten (Brief und Profil ersetzen) | Steht die ID in `intern.uebernommen`, nimmt die Lehrkraft **nie** einen Brief an, nur `ds_lk` unter KD. Fehlt der, erscheint „nicht lesbar“ mit „Aus der Klasse entfernen“. |
| `intern` zurückspielen, um `uebernommen` zu kürzen | Revision in der AAD; Marken auf dem Gerät **und im eigenen Profil** (3.6). Bei Unterschreitung kommt eine Warnung, und weder Briefe noch Selbstheilung werden angenommen. |
| `notiz` oder `sicht` zurückspielen | `intern.revs` hält die zuletzt geschriebenen Revisionen; die Selbstheilung schreibt keine Sicht aus einer zu alten Notiz. |
| Alten Tresor des Schülers zurückspielen (früherer DS) | Marken im Tresor und auf dem Gerät. `tresor.klasse_id` muss zu `zustand.klasse` passen, sonst schreibt der Schüler-Browser nichts (4.17). |
| Neu-Beitritte mit bekanntem Code umleiten | Bleibt möglich (Code = Berechtigung). Jeder Beitritt erscheint vor der Übernahme mit Namen; ein umgeleiteter Brief öffnet nicht. Gegenmittel: „Code erneuern“ (4.10). |
| Einen ersetzten oder gelöschten Beitrittscode mit eigener Klasse neu belegen | `alte_indizes` sperrt jeden je benutzten Index dauerhaft (auch über G-Wechsel hinweg). Beitretende sehen „Dieser Code wurde ersetzt“. |
| Notfalltelefon oder Nachricht fälschen | Nur in `sicht` unter DS; DS kennen nur Schüler, Lehrkraft und Admin. Ein Schüler, der seine eigene Sicht fälscht, schadet nur sich; die Lehrkraft heilt sie (4.12). |
| Treuhand-Brief durch einen mit KS′ ersetzen | Die Lehrkraft vergleicht bei jeder Anmeldung SHA-256(`treuhand`) mit `profil.treuhand_hash`, warnt und lädt neu hoch, samt Profil mit neuem Hash (4.12). Beim Reset und im Notweg prüfen die Browser vor dem neuen Passwort, dass KS′ Profil und alle `lk_huelle` öffnet. Restrisiko: eine Lehrkraft ohne Klassen (1.3 d). |
| `ist_admin=1` mit Müll-`ts_huelle` setzen (Hintertür-Admin) | Admin-Pfade gehen nur in einer Sitzung mit `admin_bis`, und die bekommt nur, wer einen TS-Beweis gegen den Anker liefert. Ein Flag allein öffnet und erlaubt nichts. Die Übersicht zeigt alle Admins mit Anlagedatum. |
| Einladung ohne Code annehmen oder untergeschobene Doppelgänger-`verwaltung` | Annahme nur mit `code_auth` (gegen `einladung_pruef`), Passwort und TS-Beweis. Ausgestellt wird nur, wenn die Kennung der `verwaltung`-E-Mail zum idx des Kontos passt. Doppelte Namen oder E-Mails sind rot markiert. |
| Einmal-Code für ein fremdes Konto über eine eigene Anfrage | Ausstellung nur, wenn die Kennung zum idx des Zielkontos passt; Anfrage-Berechtigung nur für Konten ohne Klasse; ein Beitritt löscht Anfragen an andere Klassen. |
| TS_priv über Reset-Paket oder gesetztes `ist_admin` erschleichen | TS_priv steht nur in Einladungen, die eine entsperrte Admin für ein **bestimmtes Konto** von Hand ausstellt. `ist_admin` setzt der Server nur mit TS-Beweis. |
| Neu einrichten mit eigenem TS (DB gelöscht, Einrichtungscode bekannt) | Bei vorhandenem Anker nur mit TS-Beweis (3.4 Nr. 4) |
| Präparierte Sicherungsdatei unterschieben | MAC nur mit TS_priv; der Server baut beim Einspielen aus dem eigenen Schema neu auf und lehnt Trigger, Views und fremde Objekte ab |
| iter, Salz oder bcrypt herunterhandeln | 2.9; das Salz ist fest `salz_k(kennung)`, das wirksame Salz enthält die Kennung |
| Download an einen falschen Schlüssel | Der Browser verschlüsselt an `ANKER.ts_pub` |
| Phishing-Text in einer Fehlermeldung | Der Browser zeigt nur feste Texte aus `texte.js` |

### 3.6 Übernahme-Liste und Marken

- `intern.uebernommen` enthält alle Schüler-IDs der Klasse, deren DS die Lehrkraft schon unter KD hält. Eine ID kommt nur durch die sichtbare Übernahme eines Briefs dazu (4.12) und wird beim Entfernen gelöscht (4.26).
- **Marken der Lehrkraft:**
  - je Klasse `[lk_rev, intern_rev]`, gespeichert in `localStorage.pk_hwm` und verschlüsselt in `profil.marken`. Maßgeblich ist das Maximum beider Werte, das übersteht ITP und neue Geräte.
  - je Schüler `[notiz_rev, sicht_rev, profil_rev]` in `intern.revs`. Diese Werte schützt die Marke der Klasse.
  - die eigene `profil_rev` nur lokal.
- **Marken des Schülers:** `tresor_rev` lokal, `profil_rev` und `sicht_rev` lokal und in `tresor.marken`.
- **Liefert der Server weniger**, warnt die Seite: „Die Daten dieser Klasse sind älter als zuletzt gesehen. Bitte der Administration melden.“ Beim Schüler heißt es: „Deine Daten sind älter als zuletzt gesehen …“.
  - Bis zur Bestätigung „Ist mir bekannt (z. B. nach einer Wiederherstellung)“ werden für diese Klasse keine Briefe angenommen und keine Sichten geheilt. Der Schüler speichert nichts.
- **Aktualisiert** werden die Marken mit dem nächsten Schreibvorgang. Die Lehrkraft schickt das Profil mit neuen Marken im selben `speichern`; der Schüler schickt den Tresor mit `schueler/profil`.

### 3.7 Bewusste Vereinfachungen

- Kein Schlüssel je Schüler in der Treuhand: Schülerdaten sind über die Lehrkraft wiederherstellbar.
- Ein neuer DS bei jedem Beitritt und nach dem Entfernen: Die frühere Lehrkraft liest künftige Angaben nicht mit.
- **DS wird nicht zentral gewechselt.** Wer DS einmal kannte (frühere Admin, Gerätedieb mit KS der Lehrkraft), liest bei späteren Lecks Profil und Sicht dieses Schülers. Gegenmittel für einzelne Schüler: entfernen und neu beitreten lassen (neuer DS; die Notiz der Lehrkraft geht dabei verloren).
- Ein in sich stimmiges Zurückspielen aller Daten einer Lehrkraft ist auf einem Gerät ohne Marke nicht erkennbar (benannt in 1.3).

---

## 4. Abläufe Schritt für Schritt

Notation: **B** = Browser, **S** = Server. Anonyme Anfragen tragen `X-Seite: <schein>`, außer `health`, `portal`, `seite`, `notweg` und `einrichtung/*`. Angemeldete Anfragen tragen `Authorization: Bearer <token>`. Fehler kommen als `{code, hint?}`; die Texte stehen in `texte.js` (5.4, 5.5).

**4.1 Start.**
1. Selbsttest.
2. `GET /api/portal` und Anker-Abgleich (3.4).
3. Einmaliges Aufräumen:
   - Steht in `pk_site` kein `s1.`-Schein, sondern der Klartext aus dem alten Pages-Portal unter derselben Adresse, rechnet B daraus ZB und schickt `POST /api/seite`. Bei Erfolg wird der Schein gespeichert, sonst der Eintrag gelöscht.
   - `pk_student_token` und `pk_teacher_token` werden gelöscht.
4. Ohne Schein zeigt B das Tor (app.js:87). Ablauf: ZB_seite → `POST /api/seite {zb}` → `{schein}`. Falsch: 401 mit hint `site`.
5. Der Kopf der Seite nennt einmal: „Anmeldung nur unter praktikums-koordination.janrickmer.de“ (S18).

**4.2 Registrierung Lehrkraft.**
1. Nur bei Zustand `geoeffnet` mit passendem Anker.
2. B prüft die Felder wie heute (Namen 80 Zeichen, E-Mail, Passwort 8–72).
3. B erzeugt `konto_id` und rechnet `kennung` und ZB_lk.
4. `POST /api/vorab {art, kennung}` → `salz`, `iter`. `POST /api/anteil` → `{nonce, anteil}` = (`sa_nonce`, SA).
5. PS → A, H; KS, S → token, GS.
6. B baut:
   - `ks_huelle`
   - `profil` (`display_name: ""`, `contact_phone: null`, `marken: {}`)
   - `treuhand` = B(ANKER.ts_pub) und `treuhand_hash`
   - `verwaltung`
   - Sitzungshülle
7. `POST /api/lehrkraft/registrieren`. S prüft in dieser Reihenfolge:
   - Schein
   - globale Bremse Lehrkräfte-Code (30 in 15 min, wie heute)
   - ZB_lk
   - Formate, `iter` = ITER
   - `konto_id` neu, `idx` eindeutig
   - `ts_id` gleich `meta.ts_id`

   S speichert `salz` = salz_k(kennung) und `sa_nonce` und legt Konto und volle Sitzung an.
8. B speichert `pk_sitzung_lehrkraft`.

**4.3 Registrierung Schüler.** Wie 4.2, ohne Code und ohne Treuhand. B erzeugt DS0 und baut:
- `profil` = U(DS0, {first_name, last_name, email, Rest null})
- `tresor` = U(KS, {ds: DS0, klasse_id: null, …, marken: {profil_rev: 1, sicht_rev: 0}})

Dann `POST /api/schueler/registrieren`. Die Meldung „bereits registriert“ bleibt wie heute; der Endpunkt ist dafür je IP gedrosselt.

**4.4 Anmeldung mit Vorab-Anfrage, Schutz vor Konten-Ausforschung und Umstellung von Altkonten.**
1. `kennung`; `POST /api/vorab {art, kennung}` → `{salz, iter, alt_salz?}`.
   - `salz` ist für jede Kennung `salz_k(kennung)`, ob das Konto existiert oder nicht, `iter` ist ITER.
   - **In der Frist trägt jede Antwort ein `alt_salz`:** echt bei Altkonten (bleibt bis `alt_bis` stehen, auch nach Umstellung oder Reset), sonst Schein, formgleich. Danach trägt keine Antwort mehr eines.
2. B rechnet PS → A. Liegt das Datum vor min(`ANKER.alt_ende`, `portal.alt_bis`) und ist `alt_salz` gültig, rechnet B **immer** auch Hb → A_alt (etwa 65 ms am PC [messen am iPad]). Laufzeit und Anfrageform verraten also nichts.
3. S → token. `POST /api/anmelden {art, kennung, auth, alt_auth, token}`. S prüft:
   - Sperre (unbekannte Kennungen zählen im Speicher)
   - HMAC(A) gegen `pruef`, sonst HMAC(A_alt) gegen `alt_pruef` (nur, wenn vorhanden), jeweils in konstanter Zeit

   Fehler: Zählung, 401. Nach 10 Fehlern 10 min Sperre: 429. Erfolg: Zähler auf 0, Sitzung ohne Hülle, Antwort `{konto_id, sa, huelle_art: "ks"|"alt", huelle, g_umstellen?}` (4.32). Im Zustand `eingerichtet` bekommen Nicht-Admins nach erfolgreicher Prüfung 503 `eingerichtet`.
4. **Normales Konto:** H(PS, SA) → `ks_huelle` → KS → `POST /api/sitzung/huelle {huelle}` → `pk_sitzung_<art>` speichern.
5. **Altkonto:** AH_alt(Hb, SA) → `alt_huelle` → KS. PS ist schon mit `salz_k` gerechnet, das ist zugleich das echte Salz (keine zweite PBKDF2). B schickt `POST /api/konto/umstellen {kennung, iter, auth, ks_huelle, huelle}`.
   - S prüft HMAC(K_idx, kennung) = idx, setzt `salz` = salz_k(kennung) und `pruef` und **löscht `alt_pruef` und `alt_huelle`**. `alt_salz` bleibt bis `alt_bis`.
   - Erst danach speichert B die Sitzung; bricht es ab, wird bei der nächsten Anmeldung wiederholt.
6. **Was übrig bleibt:** Die Registrierung meldet „bereits registriert“. `vorab` ist für jede Kennung über die Zeit gleich (1.4).

**4.5 Angemeldet bleiben.**
1. Beim Start der jeweiligen Seite: `pk_sitzung_<art>` → token, GS → `GET /api/zustand[?stand=n]`. Die Schülerseite (`#/`) nutzt nur die Schülersitzung, die Lehrkraftseite (`#/lehrkraft`) nur die Lehrkraftsitzung, wie heute.
2. S verlängert gleitend auf 14 Tage, sobald weniger als 13 übrig sind (S:300-302).
3. B öffnet die Sitzungshülle mit GS → KS, dann alles Weitere; kein Passwort, kein PBKDF2.
4. 401 mit hint `session`: `pk_sitzung_<art>` löschen, Anmeldung zeigen.
5. ITP in Safari löscht nach 7 Tagen ohne Besuch den Speicher (wie heute).

**4.6 Abmelden.** `POST /api/abmelden`: S löscht Sitzung und Hülle. B löscht `pk_sitzung_<art>` und alle Schlüssel dieser Rolle, **auch wenn die Anfrage scheitert**.

**4.7 Passwort ändern.**
1. B hat `salz` und `iter` aus `zustand.konto`. Aus dem alten Passwort rechnet B PS_alt → `auth_alt`, dann `POST /api/konto/bestaetigen {auth: auth_alt}` → `{sa, ts_huelle?}`. Ein falsches Passwort zählt.
2. Admins entpacken TS_priv mit AH_alt. Mit dem neuen Passwort und gleichem Salz rechnet B PS′, A′, H′ → `ks_huelle′` (KS bleibt). Admins bekommen zusätzlich `ts_huelle′`.
3. `POST /api/konto/passwort {auth_alt, iter, auth, ks_huelle, ts_huelle?}`.
4. S prüft `auth_alt`. Falsch: Zählung und 400 `falsch`. Richtig: Werte ersetzen, `alt_pruef`/`alt_huelle` löschen, **alle anderen Sitzungen löschen**.

**4.8 Profil, E-Mail und Notfallkontakt (Lehrkraft).**
1. B prüft: Namen 80, Anzeigename 120, Telefon 60 Zeichen.
2. B verschlüsselt neu: `profil` (rev+1), `verwaltung`, **das Paket jeder eigenen Klasse** und **die `sicht` jedes eigenen Schülers** (neuer Kontakt).
3. Bei neuer E-Mail fragt B nach dem Passwort und rechnet:
   - PS_alt mit alter Kennung → `auth_alt`; `konto/bestaetigen` → SA (und `ts_huelle`)
   - `vorab(kennung′)` → `salz′`; PS′ mit Kennung′ und `salz′` → `auth`, `ks_huelle′`, bei Admins `ts_huelle′`
4. `POST /api/lehrkraft/profil` in einer Transaktion. S prüft `auth_alt`, setzt idx, `salz` = salz_k(kennung′), `pruef`, löscht `alt_pruef`/`alt_huelle`. Antwort `{ok, email_changed}`; die E-Mail setzt B aus der eigenen Eingabe ein.

**4.9 Klasse anlegen.**
1. B prüft:
   - Jahrgang 9 oder 11
   - Name höchstens 60 Zeichen
   - Name eindeutig unter den eigenen, schon entschlüsselten Klassen (ohne Groß- und Kleinschreibung)
   - Farbe: ohne Wahl die am wenigsten genutzte (S:635-638)
2. B erzeugt `klasse_id`, Code → P_b (0,1–1 s) → L, BS; KP, KD. `POST /api/anteil` → (`ka_nonce`, KA); PK = HKDF(BS‖KA).
3. B baut `lk_huelle` (rev 1), `paket` (unter PK) und `intern` (rev 1, `uebernommen: []`, `revs: {}`) und nimmt die Marke ins Profil auf.
4. `POST /api/lehrkraft/klasse` (höchstens 40 Klassen). Ist der Index schon belegt oder steht er in `alte_indizes`, kommt 409 `doppelt`, und B erzeugt einen neuen Code.
5. Rückgabe an die Oberfläche: `{id, join_code, name, grade, cover}`.

**4.10 Beitrittscode und „Code erneuern“.**
- **Format und Rolle:** 10 Zeichen, 49,5 Bit. Er ist **Schlüsselmaterial** (BS, mit KA → Paket) und **Suchindex** (L). Er gilt unbefristet wie heute.
- **Erneuern** (neue Schaltfläche in der Klassenansicht, Bestätigungsdialog „Alle noch nicht übernommenen Beitritte werden dabei entfernt; diese Schüler treten mit dem neuen Code erneut bei.“):
  1. B lädt neu (4.12). Offene, lesbare Beitritte kann die Lehrkraft im Dialog vorher übernehmen.
  2. B öffnet alle offenen Anfragen mit dem alten KP_priv.
  3. B erzeugt neuen Code, L′, BS′ und **neues KP′**; KD und KA bleiben.
  4. B baut `lk_huelle′` (rev+1), `paket′` (unter HKDF(BS′‖KA)) und `intern′` (rev+1) und verschlüsselt die Anfragen neu an KP′.
  5. `POST /api/lehrkraft/code-erneuern`. S führt alles in einer Transaktion aus:
     - Revisionen prüfen
     - **jeden Schüler der Klasse mit `brief` und ohne `ds_lk` entfernen** (`klasse_id = NULL`, wie 4.26), auch Beitritte, die zwischen Laden und Absenden kamen
     - den alten Index nach `alte_indizes` schreiben und den neuen setzen

     Danach meldet der alte Code „Dieser Code wurde ersetzt“. Es gibt keine Hürde „kein offener Brief“ mehr, die sich blockieren ließe.

**4.11 Beitreten.**
1. B normalisiert. 6 Zeichen: „Dieser Code stammt aus dem alten Portal. Bitte frage deine Lehrkraft nach dem neuen Code (10 Zeichen).“
2. P_b → L, BS (etwa 1 s).
3. `POST /api/schueler/beitritt-paket {index}` → `{klasse_id, paket, ka}`.
   - Ein unbekannter Index zählt als Fehlversuch des Kontos (wie S:1086).
   - Ein Index aus `alte_indizes` antwortet 410 `ersetzt` und zählt nicht.
4. B öffnet das Paket mit PK. Dann:
   - neuer DS1
   - `profil` unter DS1 (rev+1)
   - `brief` = B(kp_pub, {ds: DS1})
   - `tresor` (rev+1) mit `ds`, `klasse_id`, Kopie von `klasse`/`lehrkraft` und Marken
5. `POST /api/schueler/beitreten`. S prüft den Index erneut, höchstens 60 Schüler, Revisionen. S setzt `klasse_id` und `beigetreten`, **löscht alle `sch_ruecksetzung` des Schülers an andere Klassen** und leert einen Code an dieselbe Klasse. Der `stand` der Lehrkraft steigt.
6. Rückgabe an die Oberfläche: `{ok: true, class: {name, grade}}`.

**4.12 Lehrkraft lädt Daten** (`daten.js`, nach `GET /api/zustand`).

Je Klasse:
1. `lk_huelle` (KS) → KP_priv, KD, BS, Code.
2. Marken prüfen (3.6).
3. `intern` (KD).
4. Paket mit PK öffnen und mit dem Sollinhalt vergleichen (aus `intern` und Profil); bei Abweichung zum Neuschreiben vormerken.

Je Schüler:
- `ds_lk` vorhanden → DS.
- Sonst `brief` und ID **nicht** in `uebernommen` → Brief öffnen → DS. Geht `profil` mit DS auf und besteht `formen.js`, steht der Schüler unter **„Neu beigetreten – bitte prüfen“** mit Name, E-Mail und Beitrittszeit. Erst die Schaltfläche **„Übernehmen“** (einzeln oder „Alle übernehmen“) merkt Folgendes vor:
  - `ds_lk`
  - `uebernommen`+ID
  - `notiz` mit `fest` = Vorname, Nachname und E-Mail aus dem Profil

  Ohne gültige Marke der Klasse gibt es keine Übernahme, nur den Hinweis aus 3.6.
- Sonst Zeile „nicht lesbar – bitte der Administration melden“ mit **„Aus der Klasse entfernen“** (4.26).

Für übernommene Schüler:
- `profil`, `notiz`, `sicht` öffnen; jeden Umschlag mit `formen.js` prüfen.
  - erlaubte Schlüssel, `__proto__`/`constructor`/`prototype` verwerfen
  - Typen und Längen nach S, gekürzt wie `app.clean`
  - `distance_km` als Zahl oder null, `lodging_away` als bool oder null, E-Mail-Regex

  Ein Verstoß ergibt die Zeile „nicht lesbar“. Jede Zeile wird einzeln in try/catch gebaut.
- `profil_rev`, `notiz_rev` und `sicht_rev` müssen mindestens `intern.revs` erreichen, sonst Warnung (3.6).
- Weichen Vorname, Nachname oder E-Mail im Profil von `notiz.fest` ab, zeigt die Ansicht `fest` und den Hinweis „Name oder E-Mail im Konto wurde geändert (jetzt: …)“.
- Soll-Sicht = `baueSicht(intern, notiz, Kontakt)`. Weicht sie ab (ohne `geaendert`) oder fehlt sie, wird sie zum Neuschreiben vorgemerkt. **Das gilt nicht**, wenn `notiz_rev` unter `intern.revs` liegt oder die Klasse in der Warnung aus 3.6 steht.

Weiter:
- **Treuhand-Prüfung:** SHA-256(`treuhand`) gleich `profil.treuhand_hash` und Anker-`ts_id`. Bei Abweichung schickt B `POST /api/konto/treuhand {ts_id, treuhand, verwaltung, profil, profil_rev}`; das Profil trägt den Hash des neuen Briefs (B4).
- Alles Vorgemerkte geht in **einem** `POST /api/lehrkraft/speichern`, samt Profil mit neuen Marken und `intern` mit neuen `revs`. Bei 409: neu laden und wiederholen.

Danach baut `daten.js` die heutigen Formen (8.3): `teacher_get_state`, `teacher_get_class`, `teacher_get_student`, `teacher_get_appointments`. Namen kommen aus `notiz.fest`. Zwischenspeicher: `stand`; `{unveraendert:true}` heißt, die entschlüsselte Fassung im Speicher gilt weiter.

**4.13 Steckbrief, Unterkunft, Klassenteam, Handy** (Schüler):
1. B wendet S:1096-1153 an:
   - nur mit Klasse
   - `distance_km` mit Komma, Regex `^[0-9]{1,5}(\.[0-9]+)?$`, eine Nachkommastelle
   - `lodging_away` true, false oder null; Unterkunftsfelder leeren, wenn nicht true
   - `supervisor_email` optional prüfen
   - stilles Kürzen wie `app.clean` (Grenzen in datenmodell.md, RPC 29)
   - Nur die mitgegebenen Schlüssel ändern; der Rest kommt aus dem entschlüsselten Profil. Vorname, Nachname und E-Mail bietet die Oberfläche wie heute nicht zur Änderung an.
2. `POST /api/schueler/profil {profil, profil_rev, tresor, tresor_rev}` (Tresor mit neuen Marken); bei Konflikt 409.

**4.14 Besuch, Einzelnachricht, Termin** (Lehrkraft):
1. B wendet S:725-794 an:
   - `visit_kind`
   - Name der besuchenden Lehrkraft nur bei Präsenz durch eine andere Lehrkraft (120)
   - Wechsel der Art leert `info_message`
   - weder me noch video leert den Termin
   - Nachricht und Termin nur bei me oder video
   - Ende nach Beginn
   - Grenzen 5000, 500, 2000
2. B baut `notiz` (rev+1), `sicht` (rev+1) und `intern.revs` (rev+1 der Klasse). `POST /api/lehrkraft/speichern`.
3. Rückgabe an die Oberfläche: `{ok, kind}`.

**4.15 Sammelnachrichten.**
1. `intern.visit_message` bzw. `video_message` ändern (höchstens 5000; leer löscht; `'Unbekannte Nachrichtenart.'` bei falscher Art).
2. Für jeden Schüler der Art me bzw. video **ohne** `info_message` eine neue `sicht` mit der wirksamen Nachricht schreiben.
3. Alles in einem `speichern`.

Die Übersicht „Sehen diese Nachricht“ entsteht wie heute (teacher.js:571-641).

**4.16 Umschlagfarbe.** `intern` (cover), `paket` und die `sicht` aller Schüler der Klasse → `speichern` (`'Unbekannte Umschlagfarbe.'` bei Werten außer 0–3).

**4.17 Schüler-Sicht, Notfallkontakt, Krankheit.**
1. `zustand` → Sitzungshülle → KS → `tresor` → DS; Marken prüfen (3.6).
2. **Sonderfall entfernt:** Ist `klasse_id` im Tresor gesetzt, aber `zustand.klasse` null, wurde der Schüler entfernt. Dann:
   - neuer DS0′
   - Profil unter DS0′ umschlüsseln
   - Tresor ohne Klasse
   - `POST /api/schueler/tresor`
3. **Sonderfall Widerspruch:** Ist `zustand.klasse` gesetzt, aber ungleich `tresor.klasse_id`, schreibt B nichts. Es erscheint „Deine Daten passen nicht zusammen. Bitte der Lehrkraft melden.“ (Schutz vor einem zurückgespielten Tresor.)
4. Sonst `profil` (DS) und `sicht` (DS); `sicht` mit `formen.js`.
5. `student_get_state` = `{must_change_password: false, student: Profil, class: {id, …sicht.klasse}, teacher: sicht.lehrkraft, visit: sicht.besuch}`. Ohne `sicht`: Klasse und Kontakt aus dem Tresor, `visit` wie S:1055-1070 bei leerem Besuch.
6. „Verfahren bei Krankheit“ bleibt statischer Text (common.js:13) mit `contact_email`.

**4.18 Klassenteam-Wolke, fehlende Angaben, Sortierungen, Koffer, Kalender.** Alles unverändert im Browser über die heutigen Formen:
- `parseKuerzel(class_team)`
- `missingData` (common.js:49-63); rot bei der Lehrkraft und beim Schüler
- Sortierungen (teacher.js:549-569)
- Koffer = `lodging_away`
- calendar.js

Zählungen `student_count`, `lodging_count`, `missing_info_count` und `appointment_count` bildet `daten.js`. Klassen werden nach Jahrgang **als Text** und Name sortiert, also „11“ vor „9“ wie heute; Namen mit `localeCompare(…, 'de')`.

**4.19 „Passwort vergessen“, Schüler beigetreten.**
1. `POST /api/schueler/ruecksetzen-anfragen {kennung}` → immer `{ok}`. S legt die Anfrage zur Klasse des Kontos an und verwirft einen alten Code.
2. Die Lehrkraft sieht die Anfrage (Name aus `notiz.fest`).
3. Einmal-Code: B erzeugt C und rechnet `kennung` aus **`notiz.fest.email`**. `POST /api/anteil` → (`ca_nonce`, CA). Dann P_c (zweck schueler) → `code_auth`, `code_schl`; `code_paket` = U(code_schl, {ds, klasse_id, klasse, lehrkraft}).
4. `POST /api/lehrkraft/einmalcode {schueler_id, kennung, ca_nonce, code_auth, code_paket}` → `{ok, ablauf}`. S prüft:
   - Berechtigung: Schüler in eigener Klasse, **oder** `klasse_id IS NULL` und offene Anfrage an eine eigene Klasse
   - **HMAC(K_idx, "konto|schueler|"‖kennung) = schueler.idx**, sonst 400 `email_passt_nicht`

   Die Oberfläche zeigt `{code, expires_at}`. Ein Code darf auch ohne Anfrage ausgestellt werden (wie heute).
5. Der Schüler meldet sich mit dem Code an: `kennung`, P_c, S → token. `POST /api/einmalcode/anmelden` → S prüft:
   - Sperre
   - HMAC (falsch: Zählung auf demselben Zähler)
   - Ablauf: Ein richtiger, aber abgelaufener Code zählt nicht. Das gilt auch nach dem Aufräumen, denn `code_pruef` bleibt 7 Tage stehen (5.7).

   Erfolg: **Code und Anfrage löschen, Paket in die eingeschränkte Sitzung legen (Stufe 1, 30 min)**, alle anderen Sitzungen löschen.
6. Antwort `{konto_id, sa, ca, paket}`. B speichert `{art, s, ck: code_schl}` in `pk_neues_pw`. Nach einem Neuladen holt `GET /api/sitzung/paket` Paket, SA und `profil` erneut; der Vorname für die Begrüßung (student.js:208) kommt aus dem Profil, geöffnet mit `ds` aus dem Paket.
7. B: neues Passwort → PS, A, H (Salz `salz_k` aus `zustand.konto` bzw. `vorab`); **neuer KS′**; `tresor′` = U(KS′, {ds, klasse_id, klasse, lehrkraft, marken}) mit `tresor_rev` aus `/api/sitzung/paket` + 1.
8. `POST /api/konto/neues-passwort`. S löscht `alt_pruef`/`alt_huelle` und alle Sitzungen und legt die neue an. **Kein Datenverlust** (alles liegt unter DS).
9. Eine andere eingeschränkte Sitzung bekommt 403 `must_change`.

**4.20 „Passwort vergessen“, Schüler nicht beigetreten.**
1. Das Formular fragt E-Mail und Klassencode. **Ist ein Code eingetragen, erscheinen Vorname und Nachname als Pflichtfelder** (`maxlength` 11).
2. B: P_b → L, BS. `POST /api/anfrage/paket {index}` (anonym; unbekannt → 404, ersetzt → 410) → `{klasse_id, paket, ka}`. B öffnet das Paket.
3. `anfrage_id` = UUID; `anfrage` = B(kp_pub, {first_name, last_name, email}).
4. `POST /api/schueler/ruecksetzen-anfragen {kennung, index, anfrage_id, anfrage}` → immer `{ok}`. S speichert nur, wenn das Konto existiert und **keine** Klasse hat.
5. Die Lehrkraft öffnet die Anfrage mit KP_priv (`formen.js`) und sieht Name, E-Mail und „noch nicht beigetreten“.
6. Einmal-Code wie 4.19 Schritt 3–4, mit `kennung` aus `anfrage.email`. Passt die E-Mail nicht zum Konto, an dem die Anfrage hängt, lehnt S mit `email_passt_nicht` ab. Die Oberfläche zeigt „Die E-Mail-Adresse passt nicht zu diesem Konto. Bitte die Anfrage verwerfen.“ `code_paket` = U(code_schl, {profil: {Name, E-Mail aus der Anfrage}}).
7. Neues Passwort: KS′, DS0′, `profil` (aus dem Paket), `tresor`; `POST /api/konto/neues-passwort` mit `profil`. S nimmt `profil` **nur bei `klasse_id IS NULL`** an.
8. Wer entfernt wurde und sich nie wieder angemeldet hat, verliert auf diesem Weg den alten Steckbrief (sichtbare Abweichung, 8.3).

**4.21 „Passwort vergessen“ Lehrkraft: Zurücksetzen durch die Admin-Treuhand.**
1. `POST /api/lehrkraft/ruecksetzen-anfragen {kennung}` → immer `{ok}` (falscher Schein: hint `site`, wie heute).
2. Die Admin entsperrt (4.22).
3. „Einmal-Code“ bei T: `POST /api/admin/lehrkraft {lehrkraft_id}` → `{treuhand, ts_id, profil, profil_rev, verwaltung, klassen: [{id, lk_huelle, lk_rev}]}`.
4. B prüft: `treuhand` → KS_T; Profil öffnen; Name und E-Mail gleich `verwaltung`; **alle** `lk_huelle` öffnen. Sonst Abbruch: „Die Treuhand-Hülle passt nicht zu den Daten dieser Lehrkraft. Bitte nicht fortfahren.“
5. B erzeugt C; `POST /api/anteil` → (`ca_nonce`, CA). Dann P_c (zweck lehrkraft, Kennung aus der Profil-E-Mail); `code_paket` = U(code_schl, {k: KS_T}). **Nie TS_priv.**
6. `POST /api/admin/einmalcode {lehrkraft_id, kennung, ca_nonce, code_auth, code_paket}`. S prüft die Kennung gegen den idx von T (`email_passt_nicht`). Für das eigene Konto lehnt S ab.
7. T meldet sich mit dem Code an (Ablauftext „… Bitte fordere einen neuen Code an.“). `GET /api/sitzung/paket` liefert zusätzlich `sa`, `profil` und `klassen[].lk_huelle`.
8. Ts Browser öffnet sie mit KS_T. Scheitert eine: „Dein Schlüssel passt nicht zu deinen Daten. Bitte melde das der Administration und lege keine neuen Daten an.“
9. Neues Passwort: `ks_huelle′` unter H′; **KS bleibt, die Treuhand bleibt gültig.** S löscht `alt_pruef`/`alt_huelle`.
10. War T Admin, löscht S `ts_huelle` und setzt `ist_admin = 0`. Wieder Admin wird sie nur per Einladung (4.23) oder Notweg (4.24).

**4.22 Administration entsperren und Übersicht.**
1. Beim Öffnen der Admin-Seite einmal das Passwort (etwa 1 s): PS → A → `POST /api/konto/bestaetigen {auth}` → `{sa, ts_huelle, herausforderung}`. Ein falsches Passwort zählt.
2. AH → `ts_huelle` → TS_priv, gegen den Anker geprüft. B bildet den TS-Beweis und schickt `POST /api/admin/entsperren {herausforderung_id, beweis}`. S setzt `admin_bis` = jetzt + 30 min für diese Sitzung.
3. TS_priv liegt bis zum Verlassen der Seite, höchstens 30 min, im Speicher. Danach wird erneut nach dem Passwort gefragt.
4. `GET /api/admin/uebersicht`:
   - Namen aus `verwaltung`, Zählungen vom Server, Sortierung „offene Anfragen zuerst, dann Name“ (S:1238)
   - **Doppelte Namen oder E-Mails rot**
   - eigener Kasten „Administratorinnen und Administratoren“ mit Anlagedatum
5. Die Seite warnt, wenn der letzte Download länger als 35 Tage zurückliegt.

**4.23 Admin-Rechte vergeben und entziehen.**
- **Vergeben** bei T („Zur Administration einladen“, entsperrt):
  1. Code C mit **20 Zeichen**; Kennung aus `verwaltung.email`; `POST /api/anteil` → (`ca_nonce`, CA); P_c (zweck einladung) → `code_auth`, `code_schl`.
  2. `einladung` = U(code_schl, {ts: TS_priv}).
  3. `POST /api/admin/einladung {lehrkraft_id, kennung, ca_nonce, code_auth, einladung}`. S prüft die Kennung gegen den idx von T und speichert `einladung_pruef` (7 Tage). Der Code wird **persönlich** übergeben.
- **Annehmen:** T: Profil → „Admin-Einladung annehmen“ → Code und Passwort.
  1. B: eigene Kennung, P_c → `code_auth`; `POST /api/konto/einladung {code_auth}` → `{einladung, ca, herausforderung}`. Ein falscher Code zählt als Fehlversuch des Kontos.
  2. B: code_schl → TS_priv (Anker). PS → `auth`; `konto/bestaetigen` → SA; AH → `ts_huelle`; TS-Beweis.
  3. `POST /api/konto/admin-annehmen {auth, ts_huelle, herausforderung_id, beweis}`. S prüft `auth` (zählt) und den Beweis, setzt `ist_admin = 1` und **löscht die Einladung**.
- **Entziehen:** `POST /api/admin/rechte {lehrkraft_id, ist_admin: false}` → S löscht `ts_huelle`, die Einladung und `admin_bis` aller Sitzungen des Kontos. Die letzte Admin bleibt. Hinweis in der Oberfläche: „Bei Misstrauen den großen Schlüsselwechsel ausführen (4.33).“
- **Zurückziehen:** `POST /api/admin/einladung {lehrkraft_id, zurueckziehen: true}` löscht die Einladung sofort.

**4.24 Notweg der Admin.**
1. Seite `#/notweg` (nur auf dem Papier verlinkt): E-Mail und N.
2. B: `kennung`, `notweg_auth`, `notfall_huelle`, S → token.
3. `POST /api/notweg`. **Nur Drosselung je IP**, keine Sperre, keine globale Bremse. S prüft SHA-256 gegen `notweg_pruef` und das Konto per idx → Sitzung Stufe 2 (30 min). Antwort: `{konto_id, sa, ts_notfall, treuhand, ts_id, profil, profil_rev, verwaltung, klassen: [{id, lk_huelle, lk_rev}], herausforderung}`.
4. B: `ts_notfall` → TS_priv (Anker) → `treuhand` → KS. **Vor dem neuen Passwort** prüft B wie 4.21 Schritt 4: Profil öffnet, Name und E-Mail gleich `verwaltung`, alle `lk_huelle` öffnen. Sonst Abbruch mit dem Text aus 4.21 Schritt 8.
5. Neues Passwort mit `ts_huelle` und TS-Beweis → `POST /api/konto/neues-passwort`. S setzt `ist_admin = 1` nur mit gültigem Beweis. Das gilt für jedes Lehrkraft-Konto (gewollt, E-d).

**4.25 Seitenpasswort und Lehrkräfte-Code ändern (ohne SQL-Editor); Notfallschlüssel.**
- **Zugangscodes** (entsperrt):
  1. Formular in der Administration.
  2. `POST /api/admin/zugangscodes {zb_seite?, zb_lk?}`.
  3. Ein neues Seitenpasswort erhöht `seite_epoche`: Alle Geräte geben es beim nächsten anonymen Aufruf neu ein; Sitzungen laufen weiter.
- **Notfallschlüssel neu ausdrucken** (Papier beschädigt, Aufbewahrungsort gewechselt; der alte Ausdruck ist sicher vernichtet): N′ → `ts_notfall′`, `notweg_pruef′` → `POST /api/admin/notfall`, dann Ausdruck. Die Oberfläche sagt dazu: „Der alte Schlüssel öffnet zusammen mit alten Sicherungsdateien weiterhin den Generalschlüssel.“
- **Notfallschlüssel verloren oder womöglich gesehen:** führt immer zum Treuhand-Wechsel (4.30) und zu „Schlüssel erneuern“ aller Lehrkräfte (4.33). Ein bloßer Neudruck genügt dann nicht.
- **Notfallschlüssel prüfen:** nur im Browser, `ts_notfall` mit dem eingegebenen N öffnen.

**4.26 Klasse löschen, Schüler entfernen, Anfrage verwerfen.**
- **Klasse löschen:** Eingabe exakt gleich dem Namen (`btrim`, Groß- und Kleinschreibung zählt). `POST /api/lehrkraft/klasse-loeschen`. S löscht in einer Transaktion die Sitzungen der Schüler, die Schülerkonten (Kaskade, wie S:672), Anfragen und Klasse und **schreibt den Index nach `alte_indizes`**.
- **Entfernen:** `POST /api/lehrkraft/entfernen {schueler_id, intern, intern_rev}` (`intern` ohne die ID in `uebernommen` und `revs`). S setzt `klasse_id = NULL` und löscht `brief`, `ds_lk`, `notiz`, `sicht` und die Anfrage. Konto und Profil bleiben (S:803); der Schüler-Browser schlüsselt um (4.17). Für Zeilen „nicht lesbar“ ist das die Schaltfläche „Aus der Klasse entfernen“; `intern` bleibt dann bis auf die Revision gleich.
- **Anfrage verwerfen:** `POST /api/lehrkraft/anfrage-verwerfen` bzw. `/api/admin/anfrage-verwerfen`.

**4.27 Sicherung herunterladen** (Admin, entsperrt).
1. `POST /api/admin/sicherung {}` → Rohantwort (5.5).
2. B prüft `sha256` und baut den Kopf mit `ts_notfall` und `ts_id`. Dann verschlüsselt B an `ANKER.ts_pub` (Großbrief), **hängt den MAC aus K_mac an** (2.5) und speichert `praktikum-sicherung-JJJJ-MM-TT.pks` als Blob-Download.
3. B hält Rohdaten und G nur im Speicher.
4. Hinweis beim Herunterladen: „Datei und Notfallschlüssel nie am selben Ort aufbewahren.“

**4.28 PDF, CSV, ICS.** Unverändert im Browser: pdf.js mit pdf-lib (nur bei Art `other`), ics.js, `myMapsCsv` (teacher.js:714-776, nur Spalten Name und Beschreibung). Datenquelle ist `daten.js` (nach `formen.js`). Die CSP erlaubt `fetch` von `/assets` und `/vendor` (`connect-src 'self'`).

**4.29 Katastrophenweg „Geheimnis verloren“** (G fehlt, DB vorhanden, kein Download).
1. S startet im Zustand `geheimnis_fehlt`, weil `geheimnis_pruef` nicht passt oder die Datei fehlt. Alles antwortet 503, außer `health`, `portal` und `notweg`.
2. `POST /api/notweg` prüft nur `notweg_pruef` (ohne G) und liefert `{neuaufbau: true, ts_notfall, lehrkraefte: [{id, verwaltung, treuhand, ts_id}], herausforderung}`, Stufe 2.
3. B: TS_priv (Anker) → findet das eigene Konto über `verwaltung.email`, rechnet die Kennungen aller Lehrkräfte und den TS-Beweis.
4. `POST /api/notfall/neuaufbau {konto_id, kennungen: [{lehrkraft_id, kennung}], zb_seite, zb_lk, herausforderung_id, beweis}`.
   - S erzeugt ein neues G (neue Generation) und baut die idx der Lehrkräfte neu.
   - S leert alle `pruef`, `ks_huelle`, `ts_huelle` (außer beim Aufrufer, der sie gleich neu setzt) und `alt_*`, denn alle Anteile ändern sich mit K_sa.
   - S setzt die Zugangscodes und bei allen Lehrkräften `index_neu = 1`. Antwort `{sa}`.
5. Dann `neues-passwort` der Admin mit `ts_huelle` und Beweis. Die Admin stellt allen Lehrkräften Einmal-Codes aus (4.21).
6. Jede Lehrkraft schickt danach `POST /api/lehrkraft/index-neu`:
   - `eintraege` mit den Kennungen ihrer Schüler (aus `notiz.fest.email`)
   - `klassen: [{klasse_id, index, paket}]`: L aus `lk_huelle.code`, Paket neu unter HKDF(BS‖KA_neu)

   S setzt `index_neu = 0` erst, wenn beides für alle Klassen und Schüler da ist. Danach stellt sie Einmal-Codes aus.
7. `alte_indizes` bleibt gültig, weil es nicht an G hängt.
8. Verloren sind nur Schülerkonten ohne Klasse.

**4.30 Treuhand wechseln** (TS und N; gebaut in 10.H4, ausgelöst nach 4.33):
1. Die entsperrte Admin erzeugt TS2 und N2, druckt N2 (Abtipp-Probe) und schickt `POST /api/admin/treuhand-wechsel {ts_id, ts_pub, ts_notfall, notweg_pruef, ts_huelle}` → `meta.ts_neu`.
2. `anker.json` bekommt TS2 (TS1 unter `ts_alt`); der Stand wird freigegeben (rot markiert, neuer Fingerabdruck).
3. Startet der Prozess mit einem Anker, dessen `ts_id` gleich `meta.ts_neu.ts_id` ist, übernimmt er TS2 nach `meta` (Übergang statt `abweichend`).
4. Jede Lehrkraft verpackt `treuhand` und `verwaltung` bei der nächsten Anmeldung an TS2 (4.12). Andere Admins werden neu eingeladen.
5. TS1 und N1 werden gelöscht, sobald die Übersicht „0 mit altem Schlüssel“ zeigt.

Ein Wechsel der Treuhand allein schützt nur künftige KS. Gegen jemanden, der TS1 kannte, hilft er erst zusammen mit 4.31 für alle Lehrkräfte.

**4.31 Schlüssel erneuern (Lehrkraft)** (gebaut in 10.H4):
1. Profil → „Schlüssel erneuern“ → Passwort. B: `konto/bestaetigen` → SA (und `ts_huelle`).
2. B lädt alles (4.12). Offene Beitritte muss die Lehrkraft übernehmen oder entfernen.
3. B erzeugt KS′ und je Klasse KD′ und KP′; Code, BS und KA bleiben. B baut:
   - `lk_huelle′` (rev+1)
   - `paket′` (neues `kp_pub`)
   - `intern′` (rev+1)
   - je Schüler `ds_lk′` und `notiz′` (rev+1)
   - offene Anfragen neu an KP′
   - `profil′` (rev+1), `treuhand′`, `verwaltung′`, `ks_huelle′` unter H, neue Sitzungshülle
4. `POST /api/lehrkraft/schluessel-erneuern` in einer Transaktion. S löscht alle anderen Sitzungen der Lehrkraft.
5. Option „mit neuen Beitrittscodes“: zusätzlich 4.10 je Klasse.
6. Grenze: DS bleiben (3.7).

**4.32 Server-Geheimnis wechseln (G-Wechsel)** (gebaut in 10.H4):
1. Die entsperrte Admin gibt Seitenpasswort und Lehrkräfte-Code neu ein (ZB) und schickt `POST /api/admin/g-wechsel {zb_seite, zb_lk}`. S führt aus:
   - G_(g+1) erzeugen und `geheimnis.key` atomar mit beiden Generationen schreiben
   - `meta.g_aktuell` = g+1, `meta.g_wechsel` = {von: g, bis: jetzt + 8 Wochen}
   - Zugangs-Prüfwerte neu, `seite_epoche`+1
   - alle Codes und Einladungen verwerfen
   - bei allen Lehrkräften `index_neu = 1`
2. **Anmeldung eines Kontos der alten Generation:** S prüft mit K_ver der alten Generation. `vorab` liefert für dieses Konto noch das alte Salz. Die Antwort enthält zusätzlich `g_umstellen: {salz_neu, sa_neu}`; die Nonce bleibt, SA wird mit dem neuen K_sa gerechnet.
   - B rechnet PS′ mit `salz_neu` (eine zweite PBKDF2, einmalig), dazu A′, H′ und bei Admins AH′.
   - `POST /api/konto/g-umstellen {kennung, auth, ks_huelle, ts_huelle?, huelle}`. S setzt idx, `salz`, `pruef` und `g_gen` neu und löscht `alt_*`.
3. Jede Lehrkraft schickt beim nächsten Laden `index-neu` (wie 4.29 Schritt 6) für Klassen und Schüler.
4. **Nach `bis`** wird G der alten Generation gelöscht.
   - Konten der alten Generation verlieren `pruef`, `ks_huelle`, `ts_huelle` und `alt_*`. Sie nutzen „Passwort vergessen“; Lehrkräfte bleiben über die Treuhand ohne Datenverlust.
   - Klassen bleiben (`lk_huelle` hängt nicht an G); ihre Indizes baut die Lehrkraft beim nächsten Laden.
   - Schülerkonten ohne Klasse gehen verloren (wie 4.29).

**4.33 Vorfälle und Maßnahmen.**

| Vorfall | Maßnahme |
|---|---|
| Gerät einer Lehrkraft gestohlen oder verloren (angemeldet) | Passwort ändern (beendet alle anderen Sitzungen), dann 4.31 |
| Gerät eines Schülers gestohlen | Passwort ändern; bei Bedarf entfernen und neu beitreten lassen (neuer DS) |
| Admin-Rechte entzogen, Misstrauen (**großer Schlüsselwechsel**) | 4.30, dann 4.31 für alle Lehrkräfte (die Übersicht zeigt, wer noch fehlt), dann 4.32 |
| Notfallschlüssel verloren oder gesehen | großer Schlüsselwechsel ohne 4.32 (G kennt N nicht) |
| Notfallschlüssel nur neu drucken | 4.25 „neu ausdrucken“ |
| Portal-Prozess übernommen (A3), bereinigt | sauberen Stand ausrollen, 4.32, alle Passwörter ändern lassen (mitgeschnittene A) |
| Beitrittscode durchgesickert | 4.10 |
| Sicherungsdatei verloren | allein harmlos; mit Admin-Passwort oder N zusammen: großer Schlüsselwechsel |

---

## 5. Server

### 5.1 Aufbau und Start

- **Dateien** unter `server/`, nur `node:http`, `node:sqlite`, `node:crypto`, `node:fs`, `node:path`:
  - `start.mjs` (Parameter, Socket, Signale, Anker lesen)
  - `db.mjs` (Schema, additive Migrationen, `PRAGMA user_version`, `secure_delete`)
  - `api.mjs` (Pfade)
  - `schutz.mjs` (Sitzung, Sperren, Drosselung, Größen, Herausforderungen)
  - `einrichtung.mjs`
  - `sicherung.mjs`

  base64url, Konstanten und TS-Beweis kommen aus `js/crypto.js`.
- **Aufruf:**

```
node server/start.mjs [--serverbetrieb] --daten <dir> (--systemd-socket | --socket <pfad>) --umgebung <env> --oberflaeche <dist>
node server/start.mjs --dev --port 8080 --daten <dir> --oberflaeche dist
```

  - `--systemd-socket`: fd 3, prüft `LISTEN_FDS=1` und `LISTEN_PID` (Muster druck/dienst.mjs:190-203).
  - Unbekannte Unterricks-Schalter werden ignoriert, damit der Probestart sie wiederverwenden kann.
  - Aus der env-Datei liest der Prozess nur `SETUP_CODE` und `PORTAL_NAME`; andere Einträge (etwa vom Probestart) ignoriert er.
  - Beim Start liest der Prozess `<oberflaeche>/js/anker.js` (root-eigen) und wählt den Eintrag für `PORTAL_NAME` (3.4).
- **Start verweigert**, wenn:
  - die env-Datei für „andere“ lesbar ist,
  - der Datenordner nicht 0700 ist,
  - `geheimnis.key` nicht 0600 ist.
- **SQLite:** `journal_mode=WAL`, `foreign_keys=ON`, `busy_timeout=5000`, `secure_delete=ON`. `DatabaseSync` arbeitet synchron, also ist jede Anfrage eine eigene Transaktion.
- **Was der Prozess ausliefert:** nur `/api/*`, `/` und `/version.json` (beim Start aus `--oberflaeche` gelesen, für den Prüfvertrag). Mit `--dev` zusätzlich die statische Positivliste mit **denselben** Kopfzeilen wie Caddy, mit eingesetztem Origin (`http://localhost:8080`), damit E2E CSP-Verstöße findet.
- **Protokoll:** nur Start, Stopp und Fehlerklasse. Nie Körper, IPs, Kennungen oder Pfade mit IDs.

### 5.2 Zustände

`meta.zustand`:
- `leer`: erlaubt sind nur `health`, `portal`, `/`, `/version.json`, `einrichtung/*` und `vorab` (nur mit `X-Einrichtung`).
- `eingerichtet`:
  - zusätzlich `seite`, `vorab` und `anmelden` (Nicht-Admins nach erfolgreicher Prüfung 503 `eingerichtet`)
  - für Sitzungen mit `ist_admin=1`: alle Pfade „Jede Sitzung“, `GET /api/zustand` und die Admin-Pfade, sobald der Anker passt
  - `einrichtung/start`, `einrichtung/pruefung` und `einrichtung/sicherung`
- `geoeffnet`: alles außer `einrichtung/*` (dort 409).

Abgeleitet:
- `geheimnis_fehlt` (4.29)
- `anker` = `abweichend` → alles 503 `anker` außer `health` und `portal`
- `anker` = `fehlt` bei `geoeffnet` → ebenso

Andere Pfade bekommen 503 mit `code` = Zustand.

### 5.3 SQLite-Schema (vollständig)

```sql
PRAGMA user_version = 1;   -- bei jedem Öffnen zusätzlich PRAGMA secure_delete = ON
CREATE TABLE meta (schluessel TEXT PRIMARY KEY, wert TEXT NOT NULL) STRICT;
-- schluessel: zustand, portal_id, ts_id, ts_pub, ts_notfall, notweg_pruef, seite_pruef, seite_epoche, lk_code_pruef,
--             geheimnis_pruef (JSON je Generation), g_aktuell, g_wechsel (JSON), eingerichtet_am, geoeffnet_am, alt_bis,
--             letzter_download, umzug_bericht (JSON, nur Zählungen), ts_neu (JSON)
CREATE TABLE lehrkraefte (
  id TEXT PRIMARY KEY, idx TEXT NOT NULL UNIQUE, g_gen INTEGER NOT NULL DEFAULT 1, sa_nonce TEXT NOT NULL,
  salz TEXT, iter INTEGER, pruef TEXT, ks_huelle TEXT,
  alt_salz TEXT, alt_pruef TEXT, alt_huelle TEXT,
  profil TEXT NOT NULL, profil_rev INTEGER NOT NULL DEFAULT 1,
  verwaltung TEXT NOT NULL, treuhand TEXT NOT NULL, ts_id TEXT NOT NULL,
  ist_admin INTEGER NOT NULL DEFAULT 0 CHECK (ist_admin IN (0,1)), ts_huelle TEXT,
  einladung TEXT, einladung_pruef TEXT, einladung_nonce TEXT, einladung_ablauf INTEGER,
  fehlversuche INTEGER NOT NULL DEFAULT 0, gesperrt_bis INTEGER,
  stand INTEGER NOT NULL DEFAULT 1, index_neu INTEGER NOT NULL DEFAULT 0 CHECK (index_neu IN (0,1)),
  erstellt INTEGER NOT NULL,
  CHECK ((salz IS NULL) = (pruef IS NULL)), CHECK (ist_admin = 0 OR ts_huelle IS NOT NULL),
  CHECK ((einladung IS NULL) = (einladung_pruef IS NULL))
) STRICT;
CREATE TABLE klassen (
  id TEXT PRIMARY KEY, lehrkraft_id TEXT NOT NULL REFERENCES lehrkraefte(id) ON DELETE CASCADE,
  idx TEXT NOT NULL UNIQUE, g_gen INTEGER NOT NULL DEFAULT 1, ka_nonce TEXT NOT NULL, paket TEXT NOT NULL,
  lk_huelle TEXT NOT NULL, lk_rev INTEGER NOT NULL DEFAULT 1,
  intern TEXT NOT NULL, intern_rev INTEGER NOT NULL DEFAULT 1,
  erstellt INTEGER NOT NULL
) STRICT;
CREATE INDEX klassen_lk ON klassen(lehrkraft_id);
CREATE TABLE alte_indizes (wert TEXT PRIMARY KEY, ersetzt INTEGER NOT NULL) STRICT;   -- SHA-256 über L, ohne G (2.6)
CREATE TABLE schueler (
  id TEXT PRIMARY KEY, idx TEXT NOT NULL UNIQUE, g_gen INTEGER NOT NULL DEFAULT 1, sa_nonce TEXT NOT NULL,
  salz TEXT, iter INTEGER, pruef TEXT, ks_huelle TEXT,
  alt_salz TEXT, alt_pruef TEXT, alt_huelle TEXT,
  tresor TEXT NOT NULL, tresor_rev INTEGER NOT NULL DEFAULT 1,
  profil TEXT NOT NULL, profil_rev INTEGER NOT NULL DEFAULT 1,
  klasse_id TEXT REFERENCES klassen(id) ON DELETE CASCADE, beigetreten INTEGER,
  brief TEXT, ds_lk TEXT,
  notiz TEXT, notiz_rev INTEGER NOT NULL DEFAULT 0,
  sicht TEXT, sicht_rev INTEGER NOT NULL DEFAULT 0,
  fehlversuche INTEGER NOT NULL DEFAULT 0, gesperrt_bis INTEGER,
  erstellt INTEGER NOT NULL,
  CHECK ((salz IS NULL) = (pruef IS NULL)),
  CHECK (klasse_id IS NOT NULL OR (brief IS NULL AND ds_lk IS NULL AND notiz IS NULL AND sicht IS NULL))
) STRICT;
CREATE INDEX schueler_klasse ON schueler(klasse_id);
CREATE TABLE sitzungen (
  token_hash TEXT PRIMARY KEY, art TEXT NOT NULL CHECK (art IN ('lehrkraft','schueler')),
  konto_id TEXT NOT NULL, stufe INTEGER NOT NULL DEFAULT 0 CHECK (stufe IN (0,1,2)),  -- 0 voll, 1 Einmal-Code, 2 Notweg
  huelle TEXT, paket TEXT, admin_bis INTEGER, ablauf INTEGER NOT NULL, erstellt INTEGER NOT NULL
) STRICT;
CREATE INDEX sitzungen_konto ON sitzungen(art, konto_id);
CREATE TABLE lk_ruecksetzung (
  lehrkraft_id TEXT PRIMARY KEY REFERENCES lehrkraefte(id) ON DELETE CASCADE,
  angefragt INTEGER, code_pruef TEXT, ca_nonce TEXT, code_paket TEXT, code_ausgestellt INTEGER, code_ablauf INTEGER
) STRICT;
CREATE TABLE sch_ruecksetzung (
  schueler_id TEXT PRIMARY KEY REFERENCES schueler(id) ON DELETE CASCADE,
  klasse_id TEXT NOT NULL REFERENCES klassen(id) ON DELETE CASCADE,
  angefragt INTEGER, anfrage_id TEXT, anfrage TEXT,
  code_pruef TEXT, ca_nonce TEXT, code_paket TEXT, code_ausgestellt INTEGER, code_ablauf INTEGER
) STRICT;
CREATE INDEX sch_ruecksetzung_klasse ON sch_ruecksetzung(klasse_id);
```

- **Eindeutigkeit der Beitrittsindizes:** Beim Anlegen und Erneuern prüft S `klassen.idx` (beide Generationen während eines G-Wechsels) **und** `alte_indizes`.
- **Revisionen** steigen nur, sie werden nie zurückgesetzt.
- **Weggefallen sind:** `attempts` (Bremsen im Speicher), `must_change_password` (ergibt sich aus der Stufe), `updated_at` und alle Klartextspalten.
- **Migrationen:** nur additiv, damit `rolleAus` gefahrlos bleibt.

### 5.4 Allgemeiner API-Vertrag

- **Methoden und Format:** POST mit `Content-Type: application/json` (sonst 415) bzw. GET. **Einzige Ausnahme:** `POST /api/einrichtung/hochladen` mit `application/octet-stream`. Antworten immer JSON mit UTF-8. Keine Cookies, keine CORS-Kopfzeilen.
- **Köpfe:**
  - `Authorization: Bearer <token>`
  - `X-Seite: <schein>`
  - `X-Einrichtung: <token>` (aus `einrichtung/start`, 2 h, nur im Speicher)
  - `X-Sha256` (nur `einrichtung/hochladen`)
- **Fehlerform:** Status 4xx/5xx mit `{code, hint?}`. **Der Server schickt keinen Text.** `js/texte.js` ordnet je Pfad und `code` bzw. `hint` einen festen Text zu, unbekannte Fälle ergeben „Interner Fehler. Bitte später erneut versuchen.“ `api.js` baut daraus `ApiError(message, hint, code)` wie heute. Den Zweig `200 + {error}` behält api.js nicht mehr. Fehlversuche zählt der Server vor der Antwort.
- **`stand`:** Jeder Schreibvorgang an `schueler`, `sch_ruecksetzung` oder `klassen` erhöht `stand` der zuständigen Lehrkraft; bei Anfragen vor dem Beitritt ist das die Lehrkraft der über `index` gefundenen Klasse. Jede Änderung an `lk_ruecksetzung`, an einer Einladung oder an `ist_admin` erhöht `stand` aller Admins, auch beim stündlichen Aufräumen.

| Status | hint / code | Text im Browser (texte.js) |
|---|---|---|
| 401 | `hint: "session"` | `'Deine Anmeldung ist abgelaufen. Bitte melde dich erneut an.'`; Sitzung der Rolle löschen |
| 401 | `hint: "site"` | `'Das Seitenpasswort ist nicht korrekt. Bitte gib es erneut ein.'`; `pk_site` löschen, Tor zeigen |
| 403 | `hint: "must_change"` | `'Bitte lege zuerst ein neues Passwort fest.'` |
| 403 | `code: "admin"` | `'Diese Funktion ist der Administration des Portals vorbehalten.'` |
| 403 | `code: "entsperren"` | `'Bitte entsperre die Administration erneut mit deinem Passwort.'` |
| 400 | `code: "ungueltig"` | `'Eine Eingabe hat ein ungültiges Format.'` (alle Form- und Längenprüfungen) |
| 400/401 | `code: "falsch"` | Text je Pfad (5.5) |
| 400 | `code: "email_passt_nicht"` | `'Die E-Mail-Adresse passt nicht zu diesem Konto.'` |
| 404 | `code: "nicht_gefunden"` | Text je Pfad |
| 410 | `code: "ersetzt"` | `'Dieser Code wurde ersetzt. Bitte frage deine Lehrkraft nach dem neuen Code.'` |
| 409 | `code: "konflikt"` | `'Die Daten wurden inzwischen auf einem anderen Gerät geändert. Bitte lade die Seite neu.'` |
| 409 | `code: "doppelt"` | Text je Pfad |
| 413 | `code: "zu_gross"` | `'Die Anfrage ist zu groß.'` |
| 415 | `code: "ungueltig"` | wie 400 |
| 429 | `code: "gesperrt"` | `'Zu viele Fehlversuche. Bitte versuche es in einigen Minuten erneut.'` |
| 429 | `code: "drossel"` | `'Zu viele Anfragen. Bitte warte einen Moment und versuche es erneut.'` |
| 503 | `code: "leer"` | `'Das Portal ist noch nicht eingerichtet.'` |
| 503 | `code: "eingerichtet"` | `'Das Portal wird gerade umgestellt. Bitte versuche es später erneut.'` |
| 503 | `code: "geheimnis_fehlt"` | `'Das Portal ist vorübergehend gesperrt. Bitte die Administration informieren.'` |
| 503 | `code: "anker"` | Sperrseite aus 3.4 |
| 500 | – | `'Interner Fehler. Bitte später erneut versuchen.'` |

### 5.5 Endpunkte

Alle Chiffrat-Felder sind base64url (Längen in 5.9). „Sitz.“ = volle Sitzung (Stufe 0) der Rolle. Wo nichts steht, ist die Antwort `{ok:true}`. Die Texte in den Spalten stehen in `texte.js`, nicht auf dem Server.

**Anonym**

| Pfad | Anfrage → Antwort | Besondere Fehler (code: Text) |
|---|---|---|
| `GET /api/health` | → `{ok:true, build, zustand}` | – |
| `GET /api/portal` | → `{zustand, anker, portal_id\|null, ts_id\|null, alt_bis\|null, build}` | – |
| `POST /api/seite` | `{zb}` → `{schein}` | 401 site; 503 |
| `POST /api/anteil` | `{}` → `{nonce, anteil}` (frisch; auch mit Sitzung) | 429 drossel |
| `POST /api/vorab` | `{art, kennung}` → `{salz, iter, alt_salz?}` | – |
| `POST /api/anmelden` | `{art, kennung, auth, alt_auth\|null, token}` → `{konto_id, sa, huelle_art, huelle, g_umstellen?}` | falsch: `'E-Mail-Adresse oder Passwort ist falsch.'`; 429 gesperrt |
| `POST /api/lehrkraft/registrieren` | `{zb_lk, konto_id, kennung, sa_nonce, iter, auth, ks_huelle, profil, verwaltung, treuhand, ts_id, token, huelle}` | 429 gesperrt (Bremse): `'Zu viele Fehlversuche beim Lehrkräfte-Code. Die Registrierung ist für einige Minuten gesperrt.'`; falsch: `'Der Lehrkräfte-Code ist nicht korrekt.'`; doppelt: `'Mit dieser E-Mail-Adresse ist bereits ein Lehrkräfte-Konto registriert.'`; 400 ungueltig, wenn `ts_id` ≠ meta |
| `POST /api/schueler/registrieren` | `{konto_id, kennung, sa_nonce, iter, auth, ks_huelle, tresor, profil, token, huelle}` | doppelt: `'Mit dieser E-Mail-Adresse ist bereits ein Konto registriert. Melde dich an oder nutze "Passwort vergessen".'` |
| `POST /api/lehrkraft/ruecksetzen-anfragen` | `{kennung}` → immer `{ok}` | site |
| `POST /api/schueler/ruecksetzen-anfragen` | `{kennung, index?, anfrage_id?, anfrage?}` → immer `{ok}` | site |
| `POST /api/anfrage/paket` | `{index}` → `{klasse_id, paket, ka}` | nicht_gefunden: `'Dieser Code ist nicht bekannt. Bitte prüfe die Eingabe.'` (Fehlergrenze je IP); 410 ersetzt |
| `POST /api/einmalcode/anmelden` | `{art, kennung, code_auth, token}` → `{konto_id, sa, ca, paket}` | falsch: `'E-Mail-Adresse oder Code ist falsch.'`; 400 `abgelaufen`: Schüler `'Dieser Code ist abgelaufen (gültig 2 Stunden). Bitte deine Lehrkraft um einen neuen Code.'`, Lehrkraft `'… Bitte fordere einen neuen Code an.'`; 429 |
| `POST /api/notweg` | `{kennung, notweg_auth, token}` → `{konto_id, sa, ts_notfall, treuhand, ts_id, profil, profil_rev, verwaltung, klassen:[{id, lk_huelle, lk_rev}], herausforderung}`; im Zustand `geheimnis_fehlt` siehe 4.29 | falsch: `'Der Notfallschlüssel oder die E-Mail-Adresse ist falsch.'`; 429 drossel |

**Jede Sitzung**

| Pfad | Anfrage → Antwort | Regeln |
|---|---|---|
| `GET /api/zustand?stand=n` | → 5.6 | Stufe 0 |
| `POST /api/sitzung/huelle` | `{huelle}` | Stufe 0, nur ohne vorhandene Hülle |
| `GET /api/sitzung/paket` | → `{art, paket, sa, ca, tresor_rev?, profil?, profil_rev?, klassen?: [{id, lk_huelle, lk_rev}]}` | Stufe 1; `profil` bei Schülern mit Klasse und bei Lehrkräften |
| `POST /api/abmelden` | `{}` | jede Stufe |
| `POST /api/konto/bestaetigen` | `{auth}` → `{sa, ts_huelle?, herausforderung?}` | Stufe 0; `ts_huelle` und Herausforderung nur für Admins; falsch: `'Das Passwort ist nicht korrekt.'` (zählt); `no-store` |
| `POST /api/konto/umstellen` | `{kennung, iter, auth, ks_huelle, huelle}` | nur Altkonto in dieser Sitzung; Kennung gegen idx; Salz = salz_k |
| `POST /api/konto/passwort` | `{auth_alt, iter, auth, ks_huelle, ts_huelle?}` | falsch: `'Das bisherige Passwort ist nicht korrekt.'` (zählt); löscht `alt_pruef`/`alt_huelle` und andere Sitzungen |
| `POST /api/konto/neues-passwort` | `{iter, auth, ks_huelle, tresor?, tresor_rev?, profil?, profil_rev?, ts_huelle?, herausforderung_id?, beweis?, token_neu, huelle}` | Nur Stufe 1/2, sonst 400 `falscher_weg`: `'Bitte nutze "Passwort ändern" in deinem Konto.'` bzw. `'… in deinem Profil.'`. `profil` nur bei Schülern ohne Klasse. Stufe 1 Lehrkraft-Admin: `ts_huelle` löschen, `ist_admin=0`. Stufe 2: `ts_huelle` und Beweis Pflicht, `ist_admin=1`. Löscht `alt_pruef`/`alt_huelle` und alle Sitzungen und legt die neue an. |
| `POST /api/konto/treuhand` | `{ts_id, treuhand, verwaltung, profil, profil_rev}` | Lehrkraft; `ts_id` ∈ {meta.ts_id, ts_neu}; eine Transaktion |
| `POST /api/konto/einladung` | `{code_auth}` → `{einladung, ca, herausforderung}` | Lehrkraft; falsch (zählt); nicht_gefunden: `'Die Einladung ist abgelaufen oder wurde zurückgezogen.'` |
| `POST /api/konto/admin-annehmen` | `{auth, ts_huelle, herausforderung_id, beweis}` | falsch: `'Das Passwort ist nicht korrekt.'` (zählt); Beweis Pflicht; löscht die Einladung |
| `POST /api/konto/g-umstellen` | `{kennung, auth, ks_huelle, ts_huelle?, huelle}` | nur Konto der alten Generation nach Anmeldung (4.32) |

**Lehrkraft (Sitz.)**: Jeder Zugriff auf Klasse oder Schüler prüft das Eigentum, sonst nicht_gefunden: `'Diese Klasse wurde nicht gefunden.'` bzw. `'Diese Schülerin bzw. dieser Schüler wurde nicht gefunden.'`.

| Pfad | Anfrage → Antwort | Regeln |
|---|---|---|
| `POST /api/lehrkraft/profil` | `{profil, profil_rev, verwaltung, pakete: [{klasse_id, paket}], sichten: [{schueler_id, sicht, sicht_rev}], email?: {kennung_neu, auth_alt, auth, ks_huelle, ts_huelle?}}` → `{ok, email_changed}` | `'Bitte bestätige die neue E-Mail-Adresse mit deinem aktuellen Passwort.'`; falsch: `'Das Passwort ist nicht korrekt. Die E-Mail-Adresse wurde nicht geändert.'` (zählt); doppelt (Text wie Registrierung); eine Transaktion; löscht `alt_pruef`/`alt_huelle` |
| `POST /api/lehrkraft/klasse` | `{klasse_id, ka_nonce, index, paket, lk_huelle, intern}` | 400 `hoechstzahl`: `'Du hast die Höchstzahl von 40 Klassen erreicht.'`; doppelt (Index belegt oder in `alte_indizes`) |
| `POST /api/lehrkraft/speichern` | `{klassen: [{id, intern?, intern_rev?, paket?}], schueler: [{id, ds_lk?, notiz?, notiz_rev?, sicht?, sicht_rev?}], profil?, profil_rev?}` → `{ok, revs: {…}}` | Alles oder nichts, höchstens 500 Einträge, jede Revision geprüft. Setzen von `ds_lk` löscht `brief`. |
| `POST /api/lehrkraft/code-erneuern` | `{klasse_id, index, paket, lk_huelle, lk_rev, intern, intern_rev, anfragen: [{schueler_id, anfrage}]}` → `{ok, abgeloest: [id…]}` | entfernt alle Schüler mit `brief` ohne `ds_lk`; alter Index → `alte_indizes`; doppelt bei neuem Index |
| `POST /api/lehrkraft/klasse-loeschen` | `{klasse_id}` | Kaskade samt Sitzungen der Schüler; Index → `alte_indizes` |
| `POST /api/lehrkraft/entfernen` | `{schueler_id, intern, intern_rev}` | – |
| `POST /api/lehrkraft/einmalcode` | `{schueler_id, kennung, ca_nonce, code_auth, code_paket}` → `{ok, ablauf}` | Berechtigt bei eigener Klasse oder (`klasse_id IS NULL` und offene Anfrage an eine eigene Klasse); Kennung gegen idx; Upsert |
| `POST /api/lehrkraft/anfrage-verwerfen` | `{schueler_id}` | kein Fehler, wenn nichts da ist |
| `POST /api/lehrkraft/index-neu` | `{eintraege: [{schueler_id, kennung}], klassen: [{klasse_id, index, paket}]}` | nur bei `index_neu=1`; setzt 0, wenn alle Klassen und Schüler da sind |
| `POST /api/lehrkraft/schluessel-erneuern` | `{auth, ks_huelle, ts_huelle?, profil, profil_rev, treuhand, verwaltung, klassen: [{id, lk_huelle, lk_rev, paket, intern, intern_rev}], schueler: [{id, ds_lk, notiz?, notiz_rev?}], anfragen: [{schueler_id, anfrage}], huelle}` | eine Transaktion; vollständig (alle Klassen und übernommenen Schüler); löscht andere Sitzungen |

**Schüler (Sitz.)**

| Pfad | Anfrage → Antwort | Regeln |
|---|---|---|
| `POST /api/schueler/beitritt-paket` | `{index}` → `{klasse_id, paket, ka}` | 400 `bereits_klasse`: `'Du bist bereits einer Klasse zugeordnet.'`; nicht_gefunden: `'Dieser Code ist nicht bekannt. Bitte prüfe die Eingabe.'` (zählt); 410 ersetzt (zählt nicht); 429 |
| `POST /api/schueler/beitreten` | `{index, klasse_id, brief, profil, profil_rev, tresor, tresor_rev}` | 400 `voll`: `'Diese Klasse ist voll (höchstens 60 Schülerinnen und Schüler).'`; löscht Anfragen an andere Klassen |
| `POST /api/schueler/profil` | `{profil, profil_rev, tresor, tresor_rev}` → `{ok, rev}` | 400 `ohne_klasse`: `'Bitte tritt zuerst deiner Klasse bei.'` |
| `POST /api/schueler/tresor` | `{tresor, tresor_rev, profil?, profil_rev?}` | – |

**Administration.** Voraussetzung ist eine Lehrkraft mit `ist_admin`, sonst 403 `admin`. Außer bei `entsperren` braucht es zusätzlich `admin_bis` > jetzt, sonst 403 `entsperren`.

| Pfad | Anfrage → Antwort |
|---|---|
| `POST /api/admin/entsperren` | `{herausforderung_id, beweis}` → `{ok, admin_bis}`; die Herausforderung stammt aus `konto/bestaetigen` derselben Sitzung |
| `GET /api/admin/uebersicht` | → `{lehrkraefte: [{id, verwaltung, ts_id, ist_admin, erstellt, klassen, schueler, angefragt, code_ausgestellt, code_ablauf, einladung_ablauf, ich}], ts_id, ts_notfall, alt_bis, letzter_download, umzug_bericht, zustand, g_wechsel}` |
| `POST /api/admin/lehrkraft` | `{lehrkraft_id}` → `{treuhand, ts_id, profil, profil_rev, verwaltung, klassen: [{id, lk_huelle, lk_rev}]}`; nicht_gefunden: `'Diese Lehrkraft wurde nicht gefunden.'` |
| `POST /api/admin/einmalcode` | `{lehrkraft_id, kennung, ca_nonce, code_auth, code_paket}` → `{ok, ablauf}`; 400 `eigenes_konto`: `'Für das eigene Konto bitte den Notweg nutzen.'`; `email_passt_nicht` |
| `POST /api/admin/anfrage-verwerfen` | `{lehrkraft_id}` |
| `POST /api/admin/einladung` | `{lehrkraft_id, kennung, ca_nonce, code_auth, einladung}` → `{ok, ablauf}` bzw. `{lehrkraft_id, zurueckziehen: true}`; `email_passt_nicht` |
| `POST /api/admin/rechte` | `{lehrkraft_id, ist_admin: false}`; 400 `letzte_admin`: `'Es muss mindestens eine Administratorin bzw. ein Administrator bleiben.'` |
| `POST /api/admin/zugangscodes` | `{zb_seite?, zb_lk?}`; 400 `leer_beide`: `'Seitenpasswort und Lehrkräfte-Code dürfen nicht leer sein.'` |
| `POST /api/admin/notfall` | `{ts_notfall, notweg_pruef}` |
| `POST /api/admin/sicherung` | `{}` → `{format:"pk-roh-1", erstellt, build, schema_version, zaehlung, sha256, db: b64url(SQLite ohne Sitzungen), geheimnis: b64url(JSON aller G-Generationen)}`; höchstens 1 je 5 min |
| `POST /api/admin/oeffnen` | `{}`; nur von `eingerichtet` → `geoeffnet` |
| `POST /api/admin/treuhand-wechsel` | `{ts_id, ts_pub, ts_notfall, notweg_pruef, ts_huelle}` → `meta.ts_neu` (4.30) |
| `POST /api/admin/g-wechsel` | `{zb_seite, zb_lk}` (4.32) |
| `POST /api/notfall/neuaufbau` | Stufe 2 im Zustand `geheimnis_fehlt`, mit Beweis, 4.29 → `{sa}` |

**Einrichtung.** Voraussetzung ist der Kopf `X-Einrichtung`. Im Zustand `leer` geht alles, im Zustand `eingerichtet` nur `start`, `pruefung` und `sicherung`.

| Pfad | Anfrage → Antwort |
|---|---|
| `POST /api/einrichtung/start` | `{einrichtungscode}` → `{token}`. Erzeugt G (Generation 1), falls es fehlt, und `geheimnis_pruef`. 401 falsch: `'Der Einrichtungscode ist nicht korrekt.'` (je IP 10 in 15 min) |
| `POST /api/einrichtung/anteile` | `{anzahl}` (≤ 2000) → `{paare: [{nonce, anteil}]}` |
| `POST /api/einrichtung/herausforderung` | `{zweck}` → `{id, e_pub, nonce}`; nur bei vorhandenem Anker |
| `POST /api/einrichtung/abschluss` | `{modus: "neu"\|"umzug", portal_id, ts: {ts_id, ts_pub, ts_notfall, notweg_pruef}, zugang: {zb_seite, zb_lk}, alt_bis\|null, beweis?, lehrkraefte: [{id, kennung, sa_nonce, iter?, auth?, ks_huelle?, alt_salz?, alt_auth?, alt_huelle?, profil, verwaltung, treuhand, ist_admin, ts_huelle?, erstellt}], klassen: [{id, lehrkraft_id, ka_nonce, index, paket, lk_huelle, intern, erstellt}], schueler: [{id, kennung, sa_nonce, alt_salz, alt_auth, alt_huelle, tresor, profil, klasse_id, beigetreten, ds_lk, notiz, sicht, erstellt}], bericht}` → `{ok, zaehlung}`. Eine Transaktion. S berechnet idx, `salz`, `pruef` und `alt_pruef`, prüft Bezüge, eindeutige idx, dass jede Nonce aus `anteile` stammt, und mindestens eine Admin mit `ts_huelle`; `neu` heißt genau eine Lehrkraft. **Bei vorhandenem Anker** müssen `ts.ts_pub` gleich dem Anker sein und der Beweis stimmen. Dann Zustand `eingerichtet`. Ein Fehler lässt nichts geschrieben. |
| `GET /api/einrichtung/pruefung` | → alle Chiffrate mit Revisionen und Anteilen (für die Lesbarkeitsprobe) und Zählungen |
| `POST /api/einrichtung/sicherung` | wie Admin-Sicherung |
| `POST /api/einrichtung/hochladen` | Körper `application/octet-stream`, Kopf `X-Sha256`, ≤ 64 MiB, als Datenstrom in eine Temp-Datei → `{upload_id}` (1 h) |
| `POST /api/einrichtung/wiederherstellen` | `{upload_id, sha256, geheimnis, herausforderung_id?, beweis?}` → `{ok, zaehlung}`. Ablauf in 5.5a. |

**5.5a Einspielen einer Datenbank** (gilt für `einrichtung/wiederherstellen` und sinngemäß für A13):
1. Die Temp-Datei prüfen: `sha256`, `integrity_check`, `user_version` ≤ bekannt. **`sqlite_master` darf nur die Tabellen und Indizes des eigenen Schemas enthalten**, also keine Trigger, Views oder fremden Objekte.
2. Eine **frische DB aus dem eigenen Schema** anlegen und Tabelle für Tabelle, Spalte für Spalte kopieren (ohne Sitzungen).
3. `geheimnis_pruef` jeder Generation muss zum mitgelieferten G passen. Bei vorhandenem Anker muss `meta.ts_pub` gleich dem Anker sein und der Beweis stimmen.
4. Tausch: DB-Verbindung schließen, `portal.sqlite-wal` und `-shm` entfernen. Neue DB und neues `geheimnis.key` je per fsync und `rename` einsetzen (pk-<i>, 0600), Ordner per fsync, `integrity_check`.
5. Danach beendet sich der Prozess (`process.exit(0)`); systemd startet ihn neu (`Restart=always`). Ein Test spielt mit liegengebliebener fremder WAL ein.

Zusammen sind das 61 kurze Pfade. Jeder folgt dem Muster „prüfen, schreiben, antworten“; die Fachlogik steckt im Browser.

### 5.6 Antwort von `GET /api/zustand`

**Lehrkraft:**

```json
{ "art":"lehrkraft","build":"…","stand":17,
  "konto":{"id","salz","iter","ist_admin","admin_bis","ts_id","einladung_ablauf","index_neu","g_umstellen"},
  "sitzung_huelle":"…","profil":"…","profil_rev":3,"treuhand":"…",
  "klassen":[{"id","ka","lk_huelle","lk_rev","paket","intern","intern_rev","erstellt","g_gen"}],
  "schueler":[{"id","klasse_id","erstellt","beigetreten","brief"?,"ds_lk"?,"profil","profil_rev","notiz"?,"notiz_rev","sicht"?,"sicht_rev"}],
  "anfragen":[{"schueler_id","klasse_id","in_klasse","angefragt","anfrage_id"?,"anfrage"?,"code_ausgestellt","code_ablauf"}],
  "lk_anfragen":0 }
```

- **Nicht** im Zustand stehen `sa`, `ts_huelle` und `einladung`: Sie gibt es nur gegen frischen Anmeldewert bzw. Code (S1).
- Mit `?stand` gleich dem aktuellen Wert kommt `{unveraendert: true, stand}`.
- `lk_anfragen` ist nur bei Admins größer als 0.

**Schüler:**

```json
{ "art":"schueler","build":"…","konto":{"id","salz","iter"},"sitzung_huelle":"…",
  "tresor":"…","tresor_rev":2,"profil":"…","profil_rev":5,
  "klasse":null|{"id"},"sicht":null|"…","sicht_rev":1 }
```

Weicht `build` vom geladenen Stand ab, zeigt B „Neue Version – bitte lade die Seite neu.“

### 5.7 Sitzungen

- Volle Sitzung: 14 Tage gleitend, verlängert, wenn weniger als 13 Tage übrig sind.
- `admin_bis`: 30 min ab Entsperren, nicht verlängert.
- Stufe 1 und 2: 30 min, nicht verlängert.
- Höchstens 20 Sitzungen je Konto; die älteste fällt weg.
- Gelöscht werden Sitzungen:
  - beim Abmelden
  - bei Passwortänderung und „Schlüssel erneuern“ alle anderen
  - bei Code-Anmeldung, Notweg und neuem Passwort alle
  - beim Löschen von Klasse und Konten
  - bei der Wiederherstellung alle
- Stündliches Aufräumen:
  - abgelaufene Sitzungen und Herausforderungen
  - abgelaufene Codes: nur `code_paket` und `ca_nonce` leeren. `code_pruef` und `code_ablauf` bleiben 7 Tage bzw. bis zur nächsten Anfrage oder zum nächsten Code, damit „abgelaufen“ richtig gemeldet wird und nicht zählt (B17).
  - abgelaufene Einladungen ganz löschen
  - Hochladungen älter als 1 h
  - nach `alt_bis` alle `alt_*`, nach `g_wechsel.bis` die alte Generation (4.32)

### 5.8 Sperren, Fehlversuche, Drosselung

- **Konto:** 10 Fehlversuche → 10 min Sperre, der Zähler springt auf 0, Erfolg setzt zurück (S:351-365). Es zählen:
  - Anmeldung und Code-Anmeldung
  - falscher Beitritts-Index
  - falsches Passwort bei `bestaetigen`, Passwortänderung, E-Mail-Wechsel und Einladungsannahme
  - falscher Einladungscode
  - unbekannte Kennungen im Speicher (Map, höchstens 10 000 Einträge)
- **Global:** nur Lehrkräfte-Code, 30 in 15 min (wie heute).
- **Ausdrücklich ohne Konto- oder globale Sperre:** Notweg, Einrichtungscode, Hochladen/Wiederherstellen und `anfrage/paket`.
- **Je IP:** Der Prozess lauscht nur am Socket; die IP ist der **letzte** Eintrag von `X-Forwarded-For` (Caddy setzt ihn, Muster einstieg.mjs:47-53). In `--dev` gilt `remoteAddress`.
  - anonyme Anfragen (einschließlich `anteil` und `vorab`): 600 in 10 min
  - Fehlversuche auf **Pfaden ohne Kontosperre:** Notweg und Einrichtung 10 in 15 min, `anfrage/paket` 30 in 15 min
  - Fehlversuche auf **Pfaden mit Kontosperre:** 1000 in 15 min, nur gegen Massenraten. Tippfehler einer ganzen Schule hinter einer NAT-Adresse sperren niemanden; ein einzelner Schüler kann nicht alle aussperren.
  - **Abnahme-Lasttest:**
    - 60 Anmeldungen, 30 Registrierungen und 30 Beitritte von einer IP in 10 min ohne 429
    - 100 Fehlversuche, danach 30 erfolgreiche Anmeldungen von derselben IP ohne 429
- **Je Sitzung:** 1200 Anfragen in 10 min.
- Teure Rechnungen gibt es auf dem Server nur beim TS-Beweis (eine ECDH, selten). PBKDF2 und bcrypt laufen nur im Browser.

### 5.9 Größenlimits

Alle Grenzen sind in MiB, und Caddy erlaubt mindestens so viel wie der Prozess.

- **Körper:**
  - anonym 64 KiB
  - Sitzung 8 MiB
  - `einrichtung/abschluss` 16 MiB
  - `einrichtung/hochladen` 64 MiB (`application/octet-stream`, als Datenstrom in eine Datei, nie ganz im Speicher)
  - `einrichtung/wiederherstellen` 64 KiB (nur `upload_id` und G)
- **Felder** (Zeichen):
  - Inhalts-Umschläge (`profil`, `notiz`, `sicht`, `intern`): ≤ 90 000
  - Hüllen, Briefe, `paket`, `tresor`, `lk_huelle`, `verwaltung`, `treuhand`, Codepakete, `anfrage`, Einladung: ≤ 4 096
  - `kennung`, `auth`, `sa`, `ka`, `ca`, `token`, `zb`, `beweis`: 43; `index`, `salz`, Nonces: 22
  - UUID-Regex `^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$`
  - Das erste Byte eines Chiffrats muss stimmen (0x01, Briefe 0x02).
- **Mengen:** 40 Klassen je Lehrkraft, 60 Schüler je Klasse.

### 5.10 Prüfvertrag des Unterricks-Ausrollens

- `GET /api/health` → `{ok:true, build, zustand}`; das gilt auch mit leerem Datenordner und ohne Anker.
- `GET /` → `dist/index.html` (enthält `<html`).
- `GET /version.json` → `dist/version.json` = `{"build":"<12 Hex>"}`.
  - `scripts/build.mjs` bildet den Wert wie Unterricks scripts/build.mjs:45-50: SHA-256 über Namen und Inhalte aller ausgelieferten Dateien und build.mjs selbst.

Damit erfüllt das Portal `pruefeLaufzeit` unverändert.

### 5.11 Server-Geheimnisse

| Geheimnis | Entsteht | Liegt | In der Nachtsicherung? |
|---|---|---|---|
| G (32 Byte je Generation) | Portal-Prozess bei `einrichtung/start`, beim G-Wechsel oder Neuaufbau, oder eingespielt bei der Wiederherstellung | `/var/lib/praktikum/<i>/geheimnis.key` (pk-<i>, 0600, JSON `{"g":{"1":…}}`), **nie in der DB** | **nein** (sie kopiert nur `portal.sqlite`); im Download nur an TS verschlüsselt und mit MAC |
| `SETUP_CODE` | Unterricks-Einrichtung (root) | `/etc/praktikum/<i>.env` (root:pk-<i> 0640) und `/etc/praktikum/codes.json` (root 0600, eigene Datei, nicht die von Unterricks), Anzeige auf tty1 | nein |
| `PORTAL_NAME` (nicht geheim) | Unterricks-Einrichtung | env-Datei | – |

**Begründung für G als Datei statt in /etc:**
- Bei der Wiederherstellung aus dem Download, beim G-Wechsel und beim Neuaufbau muss G ohne root geschrieben werden können.
- Der Probestart braucht kein Geheimnis.
- Gegen das Gutachten-Ziel („nicht in DB und Nachtsicherung“) verliert man nichts; die Anforderung A12 sichert das mit einem Test ab.

### 5.12 Einrichtung eines leeren Portals (Modus „neu“)

1. `#/einrichtung`: Einrichtungscode von tty1 → Token.
2. B erzeugt `portal_id`, TS und N:
   - Druckseite mit N, `…/#/notweg`, Datum und Fingerabdruck
   - Bestätigung durch Abtippen der letzten 4 Zeichen
3. Zugangscodes und Admin-Konto (E-Mail, Name, Passwort). Salz über `vorab` (mit `X-Einrichtung`), Nonce und SA über `einrichtung/anteile`, dazu `ts_huelle`.
4. `abschluss` → `eingerichtet`.
5. **Erste Sicherung** über `POST /api/einrichtung/sicherung`, verschlüsselt an das soeben erzeugte `ts_pub` und mit MAC aus dem TS_priv im Speicher. Der Fingerabdruck steht wie auf dem Notfallausdruck daneben.
6. Die Seite zeigt den Eintrag für `anker.json`.
7. Commit nach `umbau` und `live`, Freigabe (Anker rot).
8. Danach: Anker-Abgleich, Admin meldet sich an, entsperrt (TS-Beweis), „Portal öffnen“ → `geoeffnet`.

### 5.13 Zuordnung alte RPC → neue Route + Browser-Logik

`js/daten.js` exportiert `rpc(fn, params)` mit denselben Namen, Parametern (`p_token` wird ignoriert) und Rückgabeformen wie heute. Fehler kommen als `ApiError` mit den heutigen Texten aus `texte.js`.

| # | Alte RPC | Neue Route(n) | Browser-Logik (Modul) |
|---|---|---|---|
| 1 | check_site_password | `POST /api/seite` | ZB, Schein speichern, `{ok}` (sitzung.js) |
| 2 | logout | `POST /api/abmelden` | Speicher der Rolle räumen (sitzung.js) |
| 3 | teacher_register | `/api/vorab`, `/api/anteil`, `/api/lehrkraft/registrieren` | 4.2 (sitzung.js) |
| 4 | teacher_login | `/api/vorab`, `/api/anmelden`, `/api/konto/umstellen`, `/api/sitzung/huelle`, ggf. `/api/konto/g-umstellen` | 4.4 |
| 5 | teacher_change_password | `/api/konto/bestaetigen`, `/api/konto/passwort` | 4.7 |
| 6 | teacher_update_profile | `/api/lehrkraft/profil` (bei E-Mail zusätzlich `vorab`, `bestaetigen`) | 4.8, `{ok, email_changed, email}` (daten.js + sitzung.js) |
| 7 | teacher_get_state | `GET /api/zustand` | 4.12 → `{teacher, teacher_requests, classes, reset_requests}` |
| 8 | teacher_create_class | `/api/anteil`, `/api/lehrkraft/klasse` | 4.9 |
| 9 | teacher_set_class_cover | `/api/lehrkraft/speichern` | 4.16 |
| 10 | teacher_delete_class | `/api/lehrkraft/klasse-loeschen` | Namensprüfung im Browser |
| 11 | teacher_get_class | Zwischenspeicher | `{class, teacher:{contact_name}, students:[student_json]}` |
| 12 | teacher_set_class_message | `/api/lehrkraft/speichern` | 4.15 |
| 13 | teacher_get_student | Zwischenspeicher | `{student, class, teacher}` |
| 14 | teacher_set_visit | `/api/lehrkraft/speichern` | 4.14, `{ok, kind}` |
| 15 | teacher_set_student_message | `/api/lehrkraft/speichern` | 4.14 |
| 16 | teacher_set_appointment | `/api/lehrkraft/speichern` | 4.14 |
| 17 | teacher_remove_student | `/api/lehrkraft/entfernen` | `intern` ohne ID |
| 18 | teacher_get_appointments | Zwischenspeicher | `{teacher, appointments, unscheduled}` (S:810-841) |
| 19 | teacher_issue_reset_code | `/api/anteil`, `/api/lehrkraft/einmalcode` | 4.19/4.20, `{code, expires_at}` |
| 20 | teacher_dismiss_reset | `/api/lehrkraft/anfrage-verwerfen` | – |
| 21 | student_register | `/api/vorab`, `/api/anteil`, `/api/schueler/registrieren` | 4.3 |
| 22 | student_login | wie 4 | 4.4 |
| 23 | student_request_reset | `/api/anfrage/paket`, `/api/schueler/ruecksetzen-anfragen` | 4.19/4.20 |
| 24 | student_login_with_code | `/api/einmalcode/anmelden` | `{must_change_password:true}` |
| 25 | student_set_new_password | `/api/sitzung/paket`, `/api/konto/neues-passwort` | 4.19 |
| 26 | student_change_password | `/api/konto/bestaetigen`, `/api/konto/passwort` | 4.7 |
| 27 | student_get_state | `GET /api/zustand` | 4.17; in Stufe 1: `{must_change_password:true, student:{first_name}}`, der Vorname aus dem Profil (beigetreten) bzw. aus dem Paket |
| 28 | student_join_class | `/api/schueler/beitritt-paket`, `/api/schueler/beitreten` | 4.11 |
| 29 | student_save_profile | `/api/schueler/profil` | 4.13 |
| 30 | teacher_request_reset | `/api/lehrkraft/ruecksetzen-anfragen` | – |
| 31 | teacher_login_with_code | `/api/einmalcode/anmelden` | 4.21 |
| 32 | teacher_set_new_password | `/api/sitzung/paket`, `/api/konto/neues-passwort` | 4.21 |
| 33 | admin_get_teachers | `/api/konto/bestaetigen`, `/api/admin/entsperren`, `/api/admin/uebersicht` | nach Entsperren; Namen aus `verwaltung`; `{teachers:[…]}` |
| 34 | admin_issue_teacher_code | `/api/admin/lehrkraft`, `/api/anteil`, `/api/admin/einmalcode` | 4.21 |
| 35 | admin_dismiss_teacher_reset | `/api/admin/anfrage-verwerfen` | – |
| SQL | app.set_access_codes | `/api/admin/zugangscodes` | 4.25 |
| SQL | app.set_admin | `/api/admin/einladung`, `/api/konto/einladung`, `/api/konto/admin-annehmen`, `/api/admin/rechte` | 4.23 |
| SQL | app.admin_reset_teacher_password | ersetzt durch 34 (Treuhand) | E-d |

**Neu in `daten.js`:** `briefeUebernehmen`, `klasseCodeErneuern`, `schuelerAusKlasseNehmen` (für „nicht lesbar“), `schluesselErneuern`, `adminEntsperren`, `adminEinladen`, `adminEinladungZurueckziehen`, `adminRechteEntziehen`, `adminZugangscodes`, `adminNotfallNeuDrucken`, `adminNotfallPruefen`, `adminTreuhandWechsel`, `adminGWechsel`, `adminSicherung`, `portalOeffnen`, `einladungAnnehmen`.

---

## 6. Daten-Umzug aus Supabase

### 6.0 Zeitpunkt und Voraussetzungen

- Nach dem Ende des Praktikums ab 13.01.2027 (E-g), nach Tor 2 und nach Tor 10a (7.2).
- Ein Wochenende mit Puffer; das Portal darf danach einige Tage geschlossen bleiben (zwischen den Praktika ohne Schaden).
- Voraussetzungen:
  - 10.H0 ist in Supabase eingespielt (vor dem 13.01.2027)
  - Abnahme an der Test-Instanz bestanden
  - Probelauf des Exports mit **erfundenen Daten** in einem Wegwerf-Supabase-Projekt
  - Supabase-Projekt aktiv (nicht pausiert) und Dashboard-Zugang vorhanden. Bis zum Umzug ruft die GitHub-Aufgabe
    „Supabase wachhalten“ (`.github/workflows/supabase-wachhalten.yml`) täglich eine harmlose Funktion auf, damit das
    kostenlose Projekt nicht pausiert; Supabase garantiert das nicht, deshalb vor dem Umzug im Dashboard nachsehen.
- **Alle Schritte mit echten Daten macht die Lehrkraft allein am eigenen PC.** Keine Claude-Sitzung sieht Export, Datei oder Inhalte; Berichte enthalten nur Zählungen und Prüfsummen.
- Entwickelt wird auf einem eigenen Arbeitsbranch im Portal-Repo (Vorschlag: `umbau`). GitHub Pages baut aus `main`;
  `main` bleibt bis zur Abschaltung unberührt, außer für Korrekturen am laufenden Portal. Standard-Branch des Repos ist
  derzeit `claude/schulpraktikum-portal-3ybr87`; zeitgesteuerte GitHub-Aufgaben (die Wachhalte-Aufgabe) laufen nur dort.

### 6.1 Einfrieren (Supabase-SQL-Editor)

```sql
revoke execute on all functions in schema public from anon, authenticated;
delete from app.sessions;
notify pgrst, 'reload schema';
select count(*) from information_schema.routine_privileges   -- muss 0 sein
 where routine_schema='public' and grantee in ('anon','authenticated') and privilege_type='EXECUTE';
```

- Probe: Die Anmeldung auf der alten Seite scheitert.
- Auftauen: den Freigabe-Block S:1270-1310 erneut ausführen.

### 6.2 Export (Ausgabe nur auf dem Admin-PC)

```sql
with d as (select convert_to(jsonb_build_object(
  'format','pk-export-1','erstellt',now(),
  'lehrkraefte',coalesce((select jsonb_agg(to_jsonb(t)-'failed_logins'-'locked_until' order by t.created_at) from app.teachers t),'[]'::jsonb),
  'klassen',coalesce((select jsonb_agg(to_jsonb(c) order by c.created_at) from app.classes c),'[]'::jsonb),
  'schueler',coalesce((select jsonb_agg(to_jsonb(s)-'failed_logins'-'locked_until' order by s.created_at) from app.students s),'[]'::jsonb),
  'einstellungen',coalesce((select jsonb_object_agg(key,value) from app.settings),'{}'::jsonb),
  'zaehlung',jsonb_build_object('lehrkraefte',(select count(*) from app.teachers),'admins',(select count(*) from app.teachers where is_admin),
     'klassen',(select count(*) from app.classes),'schueler',(select count(*) from app.students),
     'ohne_klasse',(select count(*) from app.students where class_id is null),
     'termine',(select count(*) from app.students where appt_start is not null),
     'einzelnachrichten',(select count(*) from app.students where info_message is not null),
     'klassen_mit_sammelnachricht',(select count(*) from app.classes where visit_message is not null or video_message is not null))
)::text,'UTF8') b)
select 'PKEXPORT1:'||translate(encode(b,'base64'),E'\n','') as export, encode(extensions.digest(b,'sha256'),'hex') as pruefsumme from d;
```

- **Speichern:** Ergebnis per „Download CSV“. Die Import-Seite entfernt Kopfzeile und Anführungszeichen, prüft das Präfix, die sha256 und die Zählung.
- **Rückfall** [Größengrenze der Zelle unsicher]: drei Abfragen nach demselben Muster je Tabelle, jeweils `'PKTEIL1:<tabelle>:'||count||':'||sha256||':'||base64`. Die Import-Seite nimmt beides an.
- Die Datei enthält Klartext und Hashes. Sie bleibt auf dem Admin-PC und wird nach dem Import **sofort** samt Papierkorb gelöscht.

### 6.3 DNS

1. Bei Strato den CNAME von `praktikums-koordination.janrickmer.de` löschen und einen A-Eintrag auf 87.106.167.184 setzen, **kein AAAA**. TTL wenn möglich vorher senken [unsicher].
2. Unterricks' `aktiveNamen` sieht den Eintrag beim nächsten Lauf, Caddy erzeugt den Block und holt das Zertifikat.
3. Bis zur Einrichtung zeigt die Adresse „nicht eingerichtet“.

### 6.4 Einrichtung mit Import (`#/einrichtung` → „Umzug“, nur am PC)

1. Einrichtungscode → Token.
2. Datei wählen; B zeigt nur Zahlen.
3. **Zugangscodes:** heutige Werte eingeben, B prüft sie per bcryptjs gegen `einstellungen.site_password` und `teacher_code` (bcrypt von `norm_z`). Oder neu festlegen. Daraus entstehen ZB.
4. **Admin-Konto:** Die Admin gibt E-Mail und Passwort ein. B prüft das Passwort per bcryptjs gegen ihren Hash und legt sofort ein neues Konto an (Salz über `vorab`, keine 16-Zeichen-Pflicht).
5. **Treuhand:** `portal_id`, TS, N, Druck, Abtipp-Probe.
6. **Frist:** festes Datum `alt_bis` (Vorgabe: geplante Öffnung + 8 Wochen, Frage 9.4). Es geht in `abschluss` und in den Anker-Eintrag und ändert sich danach nicht mehr.
7. **Auswahl:** Klassen mit Häkchen (Namen nur im Browser; Vorgabe nach Frage 9.3). Schüler ohne Klasse nach Frage 9.3.
8. `einrichtung/anteile` für alle Konten und Klassen. Dann wird mit Fortschrittsbalken verschlüsselt [messen; Ziel < 60 s für 300 Konten]:
   - **je Lehrkraft:**
     - KS, `profil` (mit `marken`), `verwaltung`, `treuhand`, Altwerte aus ihrem Hash (`alt_salz` = erste 29 Zeichen, `alt_auth`, `alt_huelle`)
     - weitere Admins des Exports werden Lehrkräfte mit `ist_admin=0` und später eingeladen
   - **je Klasse:**
     - **neuer Beitrittscode**, L, BS, KA, KP, KD
     - `lk_huelle`, `paket` (unter PK), `intern` mit Name, Jahrgang, Farbe, beiden Sammelnachrichten, `uebernommen` = alle übernommenen Schüler und `revs`
   - **je Schüler:**
     - KS, DS, `tresor` (mit Marken), `profil` (alle Steckbrieffelder, `distance_km` als Zahl, durch `formen.js`)
     - **`ds_lk` direkt** (kein Brief), `notiz` mit `fest` aus dem Export sowie `visit_*`, `info_message`, `appt_*`, und `sicht` (`baueSicht`)
     - Altwerte
   - UUIDs und `created_at` bleiben. Anfragen, Sitzungen, Sperren und `must_change_password` entfallen.
9. `abschluss` (Modus umzug, `alt_bis` aus Schritt 6) → Zählung.
10. Lesbarkeitsprobe über `einrichtung/pruefung`: B öffnet jedes Chiffrat mit den Schlüsseln im Speicher und meldet „alle n lesbar“.
11. **Erste Sicherung** über `einrichtung/sicherung` wie 5.12 Schritt 5. Die Admin-Sicherung (4.27) gibt es erst nach der Anker-Freigabe.

### 6.5 Anker und Öffnen

1. Die Seite zeigt den `anker.json`-Eintrag (öffentlich) mit `alt_ende` = `alt_bis`.
2. Eine Claude-Sitzung (10.H10) trägt ihn auf `umbau` ein und bringt ihn nach `live`; die Lehrkraft gibt frei (rot markiert, Fingerabdruck vergleichen).
3. Danach: Anker-Abgleich → Admin-Anmeldung → Entsperren mit TS-Beweis → „Portal öffnen“.

**Fällt die Freigabe aus,** bleibt das Portal geschlossen: Es gehen keine Daten verloren, und der Rückweg (6.9) ist bis zur Löschung von Supabase offen. Verschiebt sich die Öffnung, bleibt `alt_bis` trotzdem fest; die Frist wird kürzer, und wer sie verpasst, nutzt „Passwort vergessen“.

### 6.6 Altkonten

- Frist bis zum festen Datum `alt_bis` (Frage 9.4). Browser und Server nutzen dasselbe Datum; der Browser nimmt das kleinere von `alt_ende` und `alt_bis`.
- Bei der ersten Anmeldung wird automatisch umgestellt (4.4); das Passwort bleibt gleich (E-e).
- **Ein Reset sperrt den Altweg sofort:** `neues-passwort`, `konto/passwort`, E-Mail-Wechsel, Neuaufbau und G-Umstellung löschen `alt_pruef` und `alt_huelle`. Nur `alt_salz` bleibt bis `alt_bis` stehen (1.4).
- Nach der Frist löscht S alle `alt_*`. Wer sich nicht angemeldet hat, nutzt „Passwort vergessen“: Lehrkräfte über die Treuhand, Schüler über ihre Lehrkraft. **Kein Datenverlust.**
- **Pass-the-Hash:** Bis zur Umstellung, zum Reset bzw. zum Fristende öffnet der bcrypt-Hash allein (mit SA vom Server) ein Altkonto. Gegenmittel:
  - Exportdatei sofort löschen
  - Supabase-Projekt 2 Wochen nach stabilem Betrieb löschen (Frage 9.7); vorher die Aufbewahrung der Supabase-Sicherungen beim Projekt nachsehen [unsicher]
  - kurze Frist
  - optional: Lehrkräfte nur per Treuhand-Reset (Frage 9.4), was jetzt wirksam ist, weil der Reset den Altweg sperrt

### 6.7 Beitrittscodes, verwaiste Konten, Anfragen

- **Neue Beitrittscodes: ja.** Die alten haben 30 Bit und sind im Klartext bekannt. Nach dem Praktikum sind alle Schüler beigetreten.
- **Verwaiste Konten** (Schüler ohne Klasse): Empfehlung, nicht übernehmen (Frage 9.3).
- Anfragen, Sitzungen und Fehlversuche werden nicht übernommen.

### 6.8 Prüfbericht (nur Zählungen)

| Zeile | Export | übernommen | Server bestätigt |
|---|---|---|---|
| Lehrkräfte / Admins | n / n | n / 1 (+ Einladungen) | n / 1 |
| Klassen | n | gewählt | n |
| Schüler / ohne Klasse | n / n | n / 0 | n |
| Termine, Einzelnachrichten, Klassen mit Sammelnachricht | n | n | – |
| Lesbarkeitsprobe | – | alle n | – |

Dazu sha256 des Exports. Ein Kreuz in einer Zeile heißt: nicht öffnen, Rückweg. Gespeichert wird der Bericht in `meta.umzug_bericht`.

### 6.9 Stilllegen und Rückweg

1. **DNS zuerst** (6.3), sonst wäre eine Übernahme der Subdomain bei GitHub möglich.
2. **Nach dem Öffnen:** GitHub Pages abschalten (Unpublish), dann `CNAME` entfernen.
3. **Nach 2 Wochen stabilem Betrieb:**
   - GitHub-Aufgabe „Supabase wachhalten“ löschen (`.github/workflows/supabase-wachhalten.yml`)
   - Supabase-Projekt löschen; das Datum in `abnahme/10.md` vermerken, ohne Inhalte
   - Exportdatei endgültig weg
   - `supabase/` aus dem Repo nehmen; Einfrier- und Export-SQL bleiben in `docs/umzug.md`
4. Hinweis an die Lehrkräfte: Adresse und Passwörter bleiben gleich, die Beitrittscodes sind neu, neue Beitritte müssen einmal übernommen werden.

**Rückweg** bis Schritt 3: Supabase auftauen, CNAME zurück, Pages wieder an [Zertifikat bei GitHub dauert unter Umständen Stunden]. Was in der Zwischenzeit neu eingegeben wurde, ist verloren.

---

## 7. Einbau in den Unterricks-Server

> **Vorschlag, im Unterricks-Fahrplan nicht übernommen** (siehe Einleitung): Schnitt, Kennungen und Nummern dieses
> Kapitels werden beim späteren Einbau neu festgelegt; der Abgleich mit dem Server-Code ist vorher zu erneuern.

### 7.1 Fahrplan (Unterricks `docs/umbau/`, nur Doku, sofort möglich)

- **E31** (vorgeschlagen, nicht eingetragen; Lehrkraft, direkt, nach dem Muster von E30): „Praktikumsportal auf dem Server“.
  - E-a bis E-h in Kurzform
  - Abschnitt 10 läuft unabhängig von 3–9. Die Klärungsrunde 10.H1 und die Portal-Pakete laufen sofort, die Unterricks-Pakete ab 10.H5 erst nach Tor 2. Das ist die ausdrückliche **Ausnahme von PLAN.md:3**.
  - **Ausnahme von L5** (ZIELBILD:53, 2-H1.md:95) nur für die Portal-Subdomain(s)
  - Das Portal-Repo ist zweite Code-Quelle mit eigener Freigabe. Seine Stände lösen nie Systemebene oder Aufträge von Unterricks aus.
  - Schlusssatz: „Eingetragen auf ausdrücklichen Auftrag der Lehrkraft vom …, außerhalb einer Klärungsrunde.“
- **F20 ff.:** Fragen aus Kapitel 9 unter „### Praktikumsportal (Klärungsrunde 10.H1)“.
- **R27:** Gast-Anwendung auf demselben Server. Getrennt wird über Benutzer (auch im Bau), Rechte, InaccessiblePaths, PrivateNetwork und nft; ein Kernel-Ausbruch träfe beide; E2E begrenzt den Schaden auf Chiffrat und Metadaten.
- **V3:** HSTS des Portals nach 3 stabilen Monaten auf 31536000 (ohne includeSubDomains).
- **PLAN.md:** „## 10 Praktikumsportal (E31)“, Zuordnungszeile, `abnahme/10.md`.

### 7.2 Paketschnitt und Tore

| Kennung | Inhalt | Repo | Modell | Wann |
|---|---|---|---|---|
| 10.H0 | **Sofortkorrektur im heutigen Portal** (7.2a) | Portal (Standardzweig, schema.sql, dev/e2e.mjs) | opus | **sofort, vor dem 13.01.2027**, unabhängig von 10.H1 |
| 10.H1 | Klärungsrunde: Endentwurf übernehmen, F20 ff., Paketdateien 10-H2 bis 10-H4 und Gerüste 10-H5 bis 10-H11, `abnahme/10.md` | Unterricks (nur Doku) | fable | **sofort** (B14) |
| 10.H2 | Server, `crypto.js`, `api.js`, `texte.js`, `sitzung.js`, Bau, CI, CLAUDE.md, `.claude/agents/{pruefer,sicherheit,tester,sucher,leser}.md` (aus Unterricks übernommen, Rahmen angepasst: mehrere Lehrkräfte, Admin als Treuhänderin, E2E) | Portal `umbau` | opus | nach 10.H1 |
| 10.H3 | `daten.js`, `formen.js`, Ansichten, CSP-Umbau, E2E | Portal | opus | parallel zu H2 (Schnittstellen 8.2) |
| 10.H4 | Einrichtung, Umzug (mit synthetischem Export), Wiederherstellung, Notweg, Katastrophenweg, **Schlüsselwechsel 4.30–4.32**, Gerätetest | Portal | opus | parallel |
| 10.H5 | Systemgrundlage: A1–A7, A14, A15 | Unterricks | opus | **nach Tor 2 und 1.H8** |
| 10.H6 | Ausrollen verallgemeinern, eigener Bau-Benutzer, eigene Freigabe: A8–A10 | Unterricks | opus | nach 10.H5 |
| 10.H7 | Caddy-Block, Nachtsicherung, Wiederherstellung, Status und Wächter: A11–A13, A16 | Unterricks | opus | nach 10.H6 |
| 10.H8 | Messung RAM/CPU mit Test-Instanz und Last, Grenzen setzen, Probe mit Node 24 (A17) | Unterricks | sonnet | nach 10.H7 |
| 10.H9 | Gesamtprüfung Sicherheit (`sicherheit`, `pruefer`), Härtungstest am echten Server | beide | fable | vor dem Umzug |
| 10.H10 | Umschalten nach Drehbuch (nur mit ausdrücklicher Freigabe im Prompt; sieht keine echten Daten; trägt nur den Anker ein) | beide | opus | Umzugstag |
| 10.H11 | Stilllegen (Pages, CNAME, `supabase/`) | Portal | sonnet | ab 2 Wochen danach |

**Schritte nur für die Lehrkraft:**
- **10.P0** die drei SQL-Blöcke aus 7.2a im Supabase-SQL-Editor ausführen, vor dem 13.01.2027
- 10.P1 Termin, Supabase-Zugang
- 10.P2 A-Eintrag der Test-Instanz **nur für Abnahme, Messung und Umzugsprobe** setzen; 10.P2b danach wieder entfernen
- 10.P3 Freigaben
- 10.P4 Umzugstag (6.1–6.4, 6.9.1)
- 10.P5 Anker-Freigabe und Öffnen
- 10.P6 Supabase und Export löschen
- 10.P7 Abnahme

**Tore:**
- **Tor 10a:** 10.H5–10.H8 an der Test-Instanz abgenommen.
- **Tor 10:** Portal geöffnet, Prüfbericht ohne Kreuz, erste Sicherung heruntergeladen, Pages aus, `abnahme/10.md` bestanden.

### 7.2a Auftrag 10.H0: Sofortkorrektur im heutigen Supabase-Portal

**Status: umgesetzt am 20.12.2026** (Portal-Commit 7dec2a3, auf `main` seit 548717c). Umgesetzt ist eine strengere
Fassung als die Skizze unten: Die Hilfsfunktion `app.student_has_data` erkennt Konten mit Angaben. Passwort-Anfragen über
einen Klassencode und Einmal-Codes über eine solche Anfrage gibt es nur noch für Konten **ohne Klasse und ohne Angaben**.
Damit sind auch Schüler geschützt, die aus einer Klasse entfernt wurden und ihre Angaben behalten haben; die Skizze deckte
nur „ohne Klasse“ ab. Außerdem löscht ein Beitritt Anfragen an andere Klassen, die Liste der Lehrkraft zeigt nur gültige
Anfragen, und eine einmalige Bereinigung entfernt veraltete Anfragen. Test: E2E-Prüfschritt 28 in `dev/e2e.mjs` scheitert
am alten Stand und besteht mit der Korrektur; alle 30 Prüfschritte sind grün. **Offen ist 10.P0:** Die Lehrkraft spielt
das ganze `supabase/schema.sql` im Supabase-SQL-Editor ein und kontrolliert es mit einer Zählabfrage (Hilfsfunktion
vorhanden = 1, veraltete Anfragen = 0). Maßgeblich ist `supabase/schema.sql`; die Skizze unten bleibt zum Nachlesen.

**Lücke (S3, bestätigt):**
- `student_join_class` (S:1074-1093) lässt eine Passwort-Anfrage an eine andere Klasse stehen.
- `teacher_issue_reset_code` (S:847-871) nimmt jede offene Anfrage an eine eigene Klasse als Berechtigung, auch wenn der Schüler inzwischen woanders beigetreten ist.

Eine Lehrkraft mit eigenem Konto kann so für Schüler ohne Klasse vorsorglich Anfragen an die eigene Klasse stellen (S:932-955). Später stellt sie einen Code aus, meldet sich als der Schüler an und liest dessen Daten im Klartext.

**Änderung in supabase/schema.sql** (`create or replace`, also gefahrlos wiederholbar):

```sql
-- 1. student_join_class: nach dem update der Zuordnung
  delete from app.reset_requests where student_id = v_s and class_id <> c.id;

-- 2. teacher_issue_reset_code: Anfrage-Zweig nur für Schüler ohne Klasse
  if v_class is null then
    select r.class_id into v_class from app.reset_requests r join app.classes c on c.id = r.class_id
     where r.student_id = p_student_id and c.teacher_id = v_t
       and (select st.class_id from app.students st where st.id = p_student_id) is null;
  end if;

-- 3. einmalige Bereinigung bestehender veralteter Anfragen
delete from app.reset_requests r using app.students s
 where s.id = r.student_id and s.class_id is not null and s.class_id <> r.class_id;
```

- **Test:** ein neuer E2E-Schritt in dev/e2e.mjs. Eine Anfrage geht an Klasse X, danach tritt der Schüler Klasse Y bei; die Lehrkraft von X bekommt „nicht gefunden“, die von Y kann den Code ausstellen.
- **Wirksam** wird die Änderung erst, wenn die Lehrkraft die Blöcke im SQL-Editor ausführt (10.P0). Es gehen keine Daten verloren.

### 7.3 Anforderungen (jeweils mit Prüfung)

- **A1 Namen und Pfade:** eigenes Objekt `PORTAL` in pfade.mjs; `INSTANZEN` bleibt.
  - Benutzer `pk-live`, `pk-test` und **`pk-bau`** (System, nologin, kein Home, in keiner Gruppe von Unterricks)
  - Repo `https://github.com/janrickmer/praktikums-koordination` (anonym)
  - Branches: `live` → live (nur mit Freigabe), `umbau` → test (automatisch)
  - Namen nach Frage 9.2

  *Prüfung:* Unit-Test der Tabelle.
- **A2 Verzeichnisse** (Elternordner ausdrücklich, B24):

  | Pfad | Eigentum | Modus |
  |---|---|---|
  | `/var/lib/praktikum` | root | 0755 |
  | `/var/lib/praktikum/<i>` | pk-<i> | 0700 |
  | `/var/lib/praktikum/probe-<i>/{daten,sock}` | vom Probestart angelegt, dann pk-<i> | 0700 |
  | `/srv/praktikum` | root | 0755 |
  | `/srv/praktikum/<i>/staende/<hash>`, `aktuell` | root | 0755, Dateien 0644 |
  | `/srv/praktikum/.bau` | root (je Bau Unterordner pk-bau 0700, vor jedem Bau geleert) | 0755 |
  | `/opt/praktikum` | root | 0755 |
  | `/opt/praktikum/repo.git` | root | – |
  | `/etc/praktikum` | root | 0751 |
  | `/etc/praktikum/<i>.env` | root:pk-<i> | 0640 |
  | `/etc/praktikum/codes.json` | root | 0600 |
  | `/var/backups/praktikum` | root | 0700 |
  | tmpfiles `d /run/praktikum 0750 root uk-caddy -` | | |

  *Prüfung:* Ein Systemtest liest Eigentümer und Modus und startet den Dienst als pk-test.
- **A3 Socket per systemd** (`praktikum-<i>.socket`): `ListenStream=/run/praktikum/<i>.sock`, `SocketUser=root`, `SocketGroup=uk-caddy`, `SocketMode=0660`, `RemoveOnStop=yes`. Der Portal-Benutzer hat kein Schreibrecht im Ordner.
  *Prüfung:* pk-test kann nicht mit `live.sock` verbinden und keine Datei in `/run/praktikum` anlegen; uk-caddy kann verbinden. Behebt NUTZBAR P-9.
- **A4 Dienst** `praktikum-<i>.service`:
  - `Requires=`/`After=` Socket; `User`/`Group` pk-<i>
  - `ExecStart=<Node der Systemebene> /srv/praktikum/<i>/aktuell/server/start.mjs --systemd-socket --daten /var/lib/praktikum/<i> --umgebung /etc/praktikum/<i>.env --oberflaeche /srv/praktikum/<i>/aktuell/dist`
  - `Restart=always`, `RestartSec=3`
  - `HART` vollständig, `RestrictNamespaces=yes`, **`PrivateNetwork=yes`, `RestrictAddressFamilies=AF_UNIX`, `IPAddressDeny=any`**
  - `ReadWritePaths=/var/lib/praktikum/<i>`
  - `InaccessiblePaths=` alle Unterricks-Pfade (daten, etc, sicherungen, zustand, systemDienst, oeffner, repo, sockets, caddyDaten), dazu die andere Portal-Instanz samt env-Datei und Probe-Ordner, `codes.json` und `/srv/praktikum/.bau`
  - `TasksMax=64`, `LimitNOFILE=1024`
  - **kein** `MemoryDenyWriteExecute` (V8-JIT)
  - `SystemCallFilter=@system-service` nur, wenn der Systemtest besteht [unsicher]

  *Prüfung:* `systemd-analyze security` mindestens so gut wie `unterricks-system`; Probe „kein Netz“.
- **A5 Gegenrichtung:** `/var/lib/praktikum`, `/etc/praktikum`, `/var/backups/praktikum`, `/opt/praktikum` und `/srv/praktikum/.bau` sind in **allen** Unterricks-Einheiten unzugänglich, auch in transienten (Bau, Probestart, Lasttest). Caddy liest nur `/srv/praktikum/<i>/aktuell` und `/run/praktikum`.
  *Prüfung:* Lesen als uk-test, uk-bau und uk-caddy scheitert; Schreiben als pk-bau in `/srv/unterricks` scheitert.
- **A6 Firewall:** `meta skuid { "pk-live", "pk-test", "pk-bau" } counter reject`, lokal und nach außen. Die DNS-Ausnahme `fib daddr type local` gilt für pk-* nicht.
  *Prüfung:* `nft -c`, Probe. [unsicher: dass `npm ci` bei leerem Lockfile kein Netz anfasst; Systemtest in 10.H6]
- **A7 Einrichtungscode und Name:**
  - `geheimnisse` erzeugt je Instanz `SETUP_CODE` (`erzeugeCode(6)`) in der env-Datei und in `/etc/praktikum/codes.json`.
  - In die env-Datei kommt zusätzlich `PORTAL_NAME=<Name der Instanz>`.
  - `konsole.mjs` zeigt den Code auf tty1 als „Einrichtung Praktikumsportal <i>“.
  - Nach dem Anlegen oder Ändern von `codes.json` wird **auch im Modus `--aktualisieren`** `systemctl restart unterricks-codes.service` aufgerufen. Heute geschieht das nur bei der Ersteinrichtung (einrichten.mjs:214).

  *Prüfung:* Unit-Test auf den Aufruf; der Code steht nie in `/etc/unterricks`; Abnahmepunkt „Portal-Code auf tty1 ohne Neustart sichtbar“.
- **A8 Bau:**
  - Zweiter Spiegel `/opt/praktikum/repo.git`. `holen`, `istNachfahre` und `baueStand` bekommen den Parameter `anwendung` (unterricks | praktikum). **Nur diese drei** lesen den Portal-Spiegel.
  - **Für das Portal werden `aendertSystemebene`, `wartendeAuftraege`, `fuehreAus` und `systemAktualisieren` nie aufgerufen.** `SYSTEM_PFADE` gelten nur für Unterricks. Ein `server/einrichten.sh` oder `server/auftraege/*` im Portal-Repo bleibt wirkungslos.
  - `baueStand` behält seinen Ablauf (git archive, tar, `npm ci --omit=dev --ignore-scripts --no-audit --no-fund`, `npm run build`, chown root, `.fertig`). Für das Portal läuft er aber **als pk-bau**, im Bauordner `/srv/praktikum/.bau` und **in allen Schritten ohne Netz**.
    - `InaccessiblePaths` umfasst alle Unterricks-Pfade einschließlich `/srv/unterricks` sowie die Daten- und etc-Pfade des Portals.
    - `ReadWritePaths` nur für den neuen Stand und das Bau-Heim, unter der SANDBOX mit `ProtectSystem=strict`.
  - Der Bau bricht ab, wenn die `package-lock.json` des Portals Pakete außer der Wurzel enthält. `scripts/build.mjs` bricht ab bei Dateien außerhalb der Positivliste sowie bei Inline-Skripten und Inline-Handlern in `index.html`.
  - Der Portal-Stand läuft mit dem **Node der Systemebene**: `nodeAus` liest für das Portal die `versionen.json` des Systemstands.
  - Drei Stände bleiben.

  *Prüfung:* Systemtest mit einem Mini-Stand aus festem Commit. Unit-Test: Ein Portal-Stand mit `server/einrichten.sh` und `server/auftraege/1-lasttest.json` löst nichts aus.
- **A9 Probestart und Umschalten:**
  - Probestart als transiente Einheit `praktikum-probe-<i>`, User pk-<i>. root legt `/var/lib/praktikum/probe-<i>/daten` und `/var/lib/praktikum/probe-<i>/sock` an (0700, chown pk-<i>) und schreibt die Wegwerf-env (`SETUP_CODE` zufällig, `PORTAL_NAME`).
  - Aufruf mit `--daten …/daten --socket …/sock/s.sock`. `InaccessiblePaths` wie A4, ohne den eigenen Probe-Ordner.
  - Das ersetzt für das Portal die Unterricks-Pfade aus ausrollen.mjs:170, denn `/run/praktikum` ist für pk-<i> nicht betretbar.
  - `pruefeLaufzeit` unverändert.
  - `rolleAus` startet `praktikum-<i>.service` neu und prüft `/run/praktikum/<i>.sock`.
  - Vor live: Sicherung „vor-ausrollen“; bei Fehler zurückrollen.

  *Prüfung:* Unit-Test und Systemtest „Probestart Portal als pk-test“.
- **A10 Eigene Freigabe:**
  - Abschnitt „Praktikumsportal“ auf `/freigabe/` mit dem wartenden Stand (voller Hash) und Vergleichslink.
  - **Der wartende Stand wird vor der Freigabe gebaut** (pk-bau, Sandbox, ohne Netz). Die sha256 jeder Datei in seinem `dist` wird mit dem laufenden Stand verglichen.
    - **Rot:** `js/anker.js` geändert („ändert den Vertrauensanker“, Fingerabdruck alt → neu)
    - **Orange:** jede andere geänderte ausgelieferte Datei, dazu immer jede Änderung an `scripts/`, `package.json` und `package-lock.json`
    - **Grau:** `server/` und der Rest
    - Dazu fest: „Systemebene von Unterricks: nicht betroffen“
  - Dasselbe Freigabe-Passwort. Vermerk `{art: "freigabe-praktikum", stand, zeit}`; `leseVermerke` liefert beide Köpfe getrennt: `{unterricks:{live,wartend}, praktikum:{live,wartend}}`.
  - Zustand in `/var/lib/unterricks/zustand/praktikum.json` `{freigegeben, wartend, fehlversuche}`. Eine Portal-Freigabe ändert nur `freigegeben` dort.
  - Das Portal hat nie Schreibrecht auf `vermerke/`.

  *Prüfung:* Unit-Tests. Eine Änderung nur an `scripts/build.mjs`, die dist verändert, erscheint orange bzw. rot.
- **A11 Caddy-Block** je aktivem Portal-Namen, **ohne** `(grund)`. Die Snippets stehen **vor** dem ersten Site-Block (wie caddy.mjs:34-38). Die großen Pfade sind eigene `handle` mit einzelnem, genauem Pfad, denn Caddy sortiert einzelne Pfad-Matcher vor benannte und genaue Pfade vor `/api/*`. [Syntax und Reihenfolge in 10.H7 mit `caddy adapt` prüfen.]

```
(praktikum_kopf) {
	header {
		Strict-Transport-Security "max-age=86400"
		X-Content-Type-Options nosniff
		Referrer-Policy no-referrer
		X-Frame-Options DENY
		Cross-Origin-Opener-Policy same-origin
		Cross-Origin-Resource-Policy same-origin
		Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=()"
		X-Robots-Tag "noindex, nofollow"
		-Server
	}
}
(praktikum_api) {
	reverse_proxy {args[0]} {
		header_down Content-Type "application/json; charset=utf-8"
		header_down Content-Security-Policy "default-src 'none'; sandbox; frame-ancestors 'none'"
		header_down Cache-Control no-store
		header_down -Set-Cookie
		header_down -Service-Worker-Allowed
		header_down -Clear-Site-Data
		header_down -Refresh
		header_down -Link
		header_down -Location
		header_down -Content-Disposition
		header_down -Access-Control-Allow-Origin
	}
}
praktikums-koordination.janrickmer.de {
	import praktikum_kopf
	handle /api/einrichtung/abschluss {
		request_body {
			max_size 16MiB
		}
		import praktikum_api unix//run/praktikum/live.sock
	}
	handle /api/einrichtung/hochladen {
		request_body {
			max_size 64MiB
		}
		import praktikum_api unix//run/praktikum/live.sock
	}
	handle /api/* {
		request_body {
			max_size 8MiB
		}
		import praktikum_api unix//run/praktikum/live.sock
	}
	handle /version.json {
		header Cache-Control no-store
		root * /srv/praktikum/live/aktuell/dist
		file_server
	}
	@statisch path / /index.html /robots.txt /css/* /js/* /vendor/* /assets/*
	handle @statisch {
		header Content-Security-Policy "default-src 'none'; script-src {ORIGIN}/js/ {ORIGIN}/vendor/; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; worker-src 'none'; manifest-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
		header Cache-Control no-cache
		root * /srv/praktikum/live/aktuell/dist
		file_server
	}
	handle {
		respond 404
	}
}
```

  Dazu:
  - `{ORIGIN}` ist eine Vorlage: caddy.mjs setzt `https://<Name des Blocks>` ein, `start.mjs --dev` setzt `http://localhost:<port>` ein. Der Textvergleich in der Abnahme läuft nach dem Einsetzen.
  - Die Anfragegrenzen in MiB sind mindestens so groß wie im Prozess (5.9).
  - `img-src data:` braucht das Favicon (index.html:10).
  - Die Test-Instanz hat eigenen Socket und eigene Wurzel und liefert `robots.txt` mit „Disallow: /“.
  - Die Positivliste spiegelt `dist`.

  *Prüfung:*
  - Unit-Test des Caddyfiles samt **Reihenfolge der Routen in der JSON-Ausgabe von `caddy adapt`**: abschluss und hochladen vor `/api/*`.
  - `curl /README.md` liefert 404; eine Anfrage über 8 MiB an `/api/einrichtung/hochladen` kommt beim Prozess an.
  - **Härtungstest mit präpariertem Prozess:** Er antwortet unter `/api/x` mit `text/html` samt `<script>`, mit `Service-Worker-Allowed: /` und `Set-Cookie`. Caddy muss JSON-Typ und sandbox setzen und die Kopfzeilen entfernen. Eine Seite mit `<script src="/api/x">` muss eine CSP-Verletzung melden.
- **A12 Nachtsicherung live:**
  - Täglich nach Unterricks (etwa 01:45) als root per node:sqlite `VACUUM INTO /var/backups/praktikum/taeglich-JJJJ-MM-TT/portal.sqlite`.
  - **Im Abzug:** `DELETE FROM sitzungen`; in beiden Rücksetz-Tabellen `code_paket`, `ca_nonce` und `code_pruef` auf NULL; in `lehrkraefte` `einladung`, `einladung_pruef`, `einladung_nonce` und `einladung_ablauf` auf NULL; dann `VACUUM` (mit `secure_delete`).
  - `manifest.json` mit sha256 und Zählungen.
  - Aufbewahrung 14 täglich, 8 wöchentlich, 3 vor-ausrollen; monatlich `integrity_check`.
  - **`geheimnis.key` wird nie kopiert.**

  *Prüfung:* Ein Test sucht die G-Bytes in `/var/backups/praktikum` und findet sie nicht; Code-Pakete und Einladungen sind im Abzug leer.
- **A13 Einspielen einer Nachtsicherung:** Abschnitt „Praktikumsportal“ auf `/wiederherstellung/`, Probe mit Freigabe-Passwort, Ernstfall mit Systemcode. Ein root-Zeitgeber führt aus:
  1. `praktikum-live` stoppen
  2. `portal.sqlite-wal` und `-shm` entfernen
  3. `portal.sqlite` per fsync und rename tauschen (pk-live, 0600; G bleibt) und `integrity_check`
  4. Sitzungen löschen und den Dienst starten

  **Nie im Portal-Prozess.**
  *Ausnahme, bewusst:* Die Wiederherstellung aus dem **verschlüsselten Download** nach Totalverlust läuft über die Einrichtungsseite im Zustand `leer` mit Einrichtungscode (5.5, 5.5a).
  - Authentisch ist die Datei durch den **MAC, den nur TS_priv bilden kann** (2.5); AEAD und sha256 allein würden dafür nicht reichen.
  - Der Server verlangt einen TS-Beweis gegen den Anker, baut aus dem eigenen Schema neu auf und tauscht wie 5.5a.
- **A14 Speicher und CPU** (Startwerte, in 10.H8 gemessen):

  | Einheit | MemoryHigh | MemoryMax | CPUWeight | OOMScoreAdjust |
  |---|---|---|---|---|
  | praktikum-live | 150M | 200M | 40 | 200 |
  | praktikum-test | 100M | 120M | 10, `Nice=10` | 600 |

  Erwartung 50–80 MB RSS [messen]; Hochladen streamt, Abschluss mit 16 MiB JSON bleibt unter 100 MB [messen]. Die Unterricks-Summe liegt schon über dem RAM (gemessene Spitze 730 MiB), maßgeblich ist der Verbrauch nach 1.H8.
- **A15 Tests im Unterricks-Repo:** Units, Caddyfile (mit Routenreihenfolge), nft, Vermerke (getrennte Köpfe), Freigabe-Einstufung nach dist; CI-Jobs `einrichtung` und `einrichtung-systemd` mit Portal-Benutzern (auch pk-bau), Rechten, Socket und Probestart.
- **A16 Status und Wächter:**
  - `DIENSTE` += `praktikum-live.socket`/`.service` (test ebenso).
  - `pruefeDienste` fragt `/api/health` über den Socket ab → `antwort.praktikum`.
  - Dazu `instanzen.praktikum`, Zertifikat des Portal-Namens, `sicherung.praktikum`.
  - Der Wächter wertet `antwort.praktikum` aus; **niemand von außen** (auch nicht GitHub) fragt die Portal-Adresse ab.
  - Die Statusseite nennt das Portal offen (die Verknüpfung ist über die gemeinsame IPv4 ohnehin sichtbar).
- **A17 Node:** Das Portal muss auf 22.x und 24.x laufen (Node 22 endet im April 2027); CI-Matrix im Portal, Probe in 10.H8.
- **A18 Nicht Teil:** DNS, Inhalte des Portals, Umzug.

### 7.4 Test-Instanz

**Ja** (Name nach Frage 9.2):
- pk-test, folgt `umbau` automatisch
- nur erfundene Daten, eigener Anker
- keine Nachtsicherung, auffälliger Hinweis „Testumgebung – keine echten Daten eingeben“ im Kopf, andere Kopffarbe
- **erreichbar nur, solange der A-Eintrag steht:** Ihn setzt die Lehrkraft für Abnahme, Messung am alten iPad und Umzugsprobe (10.P2) und entfernt ihn danach (10.P2b). Ohne A-Eintrag bleibt die Instanz inaktiv, Caddy erzeugt keinen Block. So taugt sie nicht dauerhaft als täuschend echte Nachbarseite (A5).

---

## 8. Oberfläche und Teststrategie

### 8.1 Dateien und Bauteams (Portal-Repo)

| Team | Dateien | Inhalt |
|---|---|---|
| 1 Server | `server/*.mjs`, `test/server/*.test.mjs`, `package.json` (keine deps, `"build":"node scripts/build.mjs"`, `"test":"node --test"`), `package-lock.json` (leer), `scripts/build.mjs` (Positivliste → `dist/`, `version.json`, `js/anker.js` aus `anker.json`), `.github/workflows/ci.yml` (Node 22 und 24, Chromium und WebKit), `CLAUDE.md` (öffentliches Repo, keine echten Daten, keine Geheimnisse, Freigabe, `sicherheit` prüft), `.claude/agents/*.md` | 5 |
| 2 Krypto und API | `js/crypto.js`, `js/api.js`, `js/texte.js`, `js/sitzung.js`, `vendor/bcrypt.min.js` + Lizenz, `test/crypto.test.mjs` | 2, 4.1–4.8, 4.19–4.25 (Kontoteil) |
| 3 Oberfläche | `js/daten.js` (`rpc`-Schicht, Regeln, Übernahme, Marken, Selbstheilung, `baueSicht`), `js/formen.js`, `js/app.js`, `js/student.js`, `js/teacher.js`, `js/calendar.js`, `js/ui.js` (Helfer `stileSetzen`), `js/config.js`, `css/style.css`, `dev/e2e.mjs` | 4.9–4.18, 4.26–4.28, 8.3 |
| 4 Umzug und Schlüssel | `js/einrichtung.js` (nachgeladen: neu, Umzug, Wiederherstellung, Notfalldruck, Prüfbericht, `#/geraetetest`), `js/wechsel.js` (4.30–4.32, nachgeladen), `docs/umzug.md` (SQL 6.1/6.2, Drehbuch), `test/umzug/` (synthetischer Export aus schema.sql in lokalem PostgreSQL mit erfundenen Personen; bcrypt-Vektoren) | 5.12, 6, 4.29–4.32 |

### 8.2 Schnittstellen zwischen den Teams (verbindlich)

- **`crypto.js`:**
  - Kodierung: `b64u.enc/dec`, `utf8`, `zufall(n)`, `uuid()`
  - Codes: `code.erzeugen(n=10|20)`, `code.norm(s, n)` → String oder null, `notfall.erzeugen()`
  - Ableitungen: `normEmail`, `kennung(email, portalId)`, `pwAbleitung({passwort, art, kennung, salz, iter})` → `{ps, auth}`, `huelle(ps, sa, art, id)`, `adminHuelle(ps, sa, id)`, `alt({passwort, altSalz})` → `{hb, auth}`, `altHuelle(hb, sa, art, id)`, `beitritt(code, portalId)` → `{index, bs}`, `paketSchluessel(bs, ka)`, `codeAbleitung({code, zweck, kennung, portalId, ca})` → `{auth, schl}`, `notweg(n, portalId)` → `{auth, huelle}`, `zugang(wert, zart, portalId)`, `sitzung(s)` → `{token, gs}`
  - Chiffrate: `umschlag(k, aad, obj)`, `oeffne(k, aad, s)` (wirft `KryptoFehler`), `brief(pubRaw, aad, obj)`, `oeffneBrief(jwk, aad, s)`, `ecdhNeu()` → `{pub, jwk}`, `passtZumAnker(jwk, pubRaw)`, `tsId`, `fingerabdruck`
  - TS: `tsBeweis({jwk, ePub, nonce, zweck, bindung})`, `tsBeweisPruefen({ePriv, tsPub, …})` (Server), `sicherungVerpacken(jwk, pub, kopf, bytes)` (mit MAC), `sicherungOeffnen(jwk, datei)` (MAC zuerst)
  - Weiteres: `sha256`, `selbsttest()`, Konstanten aus 2.9; `bcrypt64` (für Server-Scheinwerte)
- **`api.js`:**
  - `anfrage(methode, pfad, daten, {auth: "lehrkraft"|"schueler"|"seite"|"einrichtung"|null})`
  - `KEYS = {site: "pk_site", sitzung_lehrkraft: "pk_sitzung_lehrkraft", sitzung_schueler: "pk_sitzung_schueler"}`, `store`, `setAuthLostHandler`, `ApiError`
  - Texte nur aus `texte.js` (je Pfad und code); `message` vom Server gibt es nicht.
  - Hints wie 5.4: `session` löscht die Sitzung der Rolle, `site` löscht `pk_site`
  - `isConfigured` entfällt (503 `leer` übernimmt).
- **`sitzung.js`:**
  - `start(art)` → `{art, zustand, ks}` oder null
  - Konto: `anmelden`, `registrierenLehrkraft`, `registrierenSchueler`, `abmelden`, `bestaetigen` (→ `{sa, tsHuelle?, herausforderung?}`), `passwortAendern`, `einmalcodeAnmelden`, `neuesPasswort`, `notweg`, `adminEntsperren` (→ TS-JWK, setzt `admin_bis`), `einladungAnnehmen`, `emailNeuVerpacken`, `gUmstellen`
  - `portal()` (Anker und Zustand)
- **`daten.js`:** `rpc(fn, params)` nach 5.13 plus die neuen Funktionen dort; Ausnahmen als `ApiError` mit den heutigen Texten.
- **`formen.js`:** `pruefe(art, obj)` → bereinigtes Objekt oder wirft; Arten: `profilSchueler`, `profilLehrkraft`, `sicht`, `notiz`, `intern`, `paket`, `anfrage`, `verwaltung`, `tresor`, `codepaket`.

### 8.3 Umbau der bestehenden Dateien

- **`app.js`:**
  - Selbsttest, Anker-Abgleich, Schein statt Klartext samt einmaligem Tausch
  - Pfade `#/einrichtung`, `#/notweg`, `#/geraetetest`
  - Fuß mit Build und Fingerabdruck, Hinweis „Anmeldung nur unter …“
  - inline `onclick` (app.js:103) → `addEventListener`
  - Supabase-Hinweis (app.js:42) entfernen
- **`student.js`:**
  - Importe von `rpc` aus `daten.js`
  - Codefelder 10 Zeichen `XXXXX-XXXXX` mit Hinweis bei 6
  - „Passwort vergessen“ mit Namensfeldern, wenn ein Code eingetragen ist
  - Seite „neues Passwort“ über `sitzung.js`, mit Vorname aus dem Profil
- **`teacher.js`:**
  - Importe umstellen
  - Admin-Seite: „Administration entsperren“, Einladen (20 Zeichen), Zurückziehen, Rechte, Zugangscodes, Notfallschlüssel „neu ausdrucken“ / „verloren“ / „prüfen“, Sicherung samt 35-Tage-Warnung, „Portal öffnen“, Treuhand- und G-Wechsel, Kasten der Admins, rote Doppelungen
  - Klassenansicht: Kasten „Neu beigetreten – bitte prüfen“ mit „Übernehmen“/„Alle übernehmen“, „Beitrittscode erneuern“ (mit Ablöse-Hinweis), Zeilen „nicht lesbar“ mit „Aus der Klasse entfernen“, Hinweis bei geänderten Namen
  - Profil: „Schlüssel erneuern“, „Admin-Einladung annehmen“
  - SQL-Editor-Hinweis (teacher.js:323) entfernen
  - Code-Anzeige mit 10 Zeichen
- **`calendar.js`:** Import umstellen.
- **CSP-Umbau:** Die Inline-Stile calendar.js:99, 130, 136, 138, 155 und teacher.js:398, 421, 486, 699 werden `data-*`-Attribute; `stileSetzen(root)` in ui.js setzt sie nach `render()` per CSSOM. Dazu `.cover-0…3` und `.sw-0…3` in css/style.css.
- **`config.js`:** nur noch `schoolName`.
- **Entfällt:** `dev/server.mjs` (wird `start.mjs --dev`) samt `pg`; nach 6.9 auch `supabase/` und `CNAME`.
- **Unverändert:** `common.js`, `ics.js`, `pdf.js`, `icons.js`, `vendor/pdf-lib`, `fontkit`, `assets/`.

**Funktionstreue (E-h):** Alle 19 Anforderungen bleiben samt Admin-Bereich, CSV, Profil, Umschlagfarbe und zwei gleichzeitigen Anmeldungen (Lehrkraft und Schüler) im selben Browser. **Sichtbare Abweichungen:**
- Codes mit 10 Zeichen, Einladungen mit 20; neue Beitrittscodes nach dem Umzug
- neue Beitritte erscheinen erst nach „Übernehmen“ durch die Lehrkraft in der Klasse
- ein ersetzter Code meldet „Dieser Code wurde ersetzt“
- Admin-Seite verlangt einmal das Passwort und nach 30 min erneut
- Admin-Rechte per Einladungscode statt SQL-Editor
- Namensfelder bei „Passwort vergessen“ vor dem Beitritt
- Code-Anmeldung meldet alle anderen Geräte ab
- falsches altes Passwort zählt als Fehlversuch
- Seitenpasswort auch für die Anmeldung nötig
- eine zurückgesetzte Admin muss neu eingeladen werden
- ein entfernter Schüler, der sich danach nicht mehr angemeldet hat, verliert beim Zurücksetzen über 4.20 den alten Steckbrief
- „Code erneuern“ entfernt noch nicht übernommene Beitritte
- Hinweis bei iOS unter 13.4
- neue Funktionen „Beitrittscode erneuern“ und „Schlüssel erneuern“

### 8.4 Teststrategie

- **Krypto** (`node --test`, ohne Abhängigkeiten):
  - HKDF RFC 5869 A.1–A.3, PBKDF2-Vektoren
  - Rundläufe von Umschlag, Brief und Großbrief; **falsche AAD, gekipptes Bit, falsches Formatbyte und falscher Empfänger scheitern**
  - Sicherungsdatei: MAC zuerst; eine mit nur `ts_pub` gebaute Datei scheitert
  - TS-Beweis: richtiger Schlüssel besteht; falscher Schlüssel, falsche Bindung, wiederverwendete Herausforderung scheitern
  - Polsterstufen
  - Codes: Alphabet, Verwerfen ≥ 248 (Häufigkeitstest), Normalisierung, Längen 10/20, Hinweis bei 6 Zeichen
  - `kennung(" A@B.de ")` = `kennung("a@b.de")`
  - `bcrypt64` von 16 Byte endet immer auf `[.Oeu]`
  - Grenzen aus 2.9 werden erzwungen
  - **bcrypt-Vektoren:** einmal lokal per `crypt('…', gen_salt('bf',10))` aus **erfundenen** Passwörtern erzeugt (ä, ö, ü, ß, €, 72-Byte-Grenze) und eingecheckt; bcryptjs muss sie treffen.
- **Server:**
  - `vorab` für unbekannte, bekannte, umgestellte und zurückgesetzte Konten formgleich und über die Zeit gleich; Schein-`alt_salz` passt zur Regex; `umstellen` und Registrierung lehnen ein anderes Salz ab
  - `GET /api/zustand` enthält weder `sa` noch `ts_huelle` noch `einladung`; `bestaetigen` liefert sie nur mit richtigem A und zählt Fehler
  - `anteil` liefert nur frische Nonces; für die Nonce eines gelöschten Kontos aus einer Sicherung gibt es keinen Weg zum Anteil
  - Sperren, auch für unbekannte Kennungen
  - Notweg und Einrichtungscode ohne Kontosperre
  - IP-Drosselung nur über den letzten XFF-Eintrag am Socket; Lasttest 5.8 samt „100 Fehler, dann 30 Erfolge“
  - 413, Feldgrenzen, 40/60; 409 bei Revisionen; Hints `session`/`site`/`must_change`; Antworten ohne Textfeld
  - Stufe 1/2 darf nur die erlaubten Pfade; Admin-Pfade nur mit `admin_bis`
  - `stand` steigt je Pfad nach der Regel in 5.4 (ein Test je Pfad, auch beim Aufräumen)
  - Einmal-Code bei der Anmeldung verbraucht; abgelaufen zählt nicht, auch nach dem Aufräumen
  - Einmal-Code und Einladung nur bei passender Kennung; Anfrage-Berechtigung nur ohne Klasse; Beitritt löscht Anfragen an andere Klassen; `neues-passwort` nimmt `profil` nur ohne Klasse
  - Altkonto nach Code-Reset, Passwort- oder E-Mail-Wechsel: A_alt ergibt 401
  - `alte_indizes`: Klasse löschen und Code erneuern sperren den Index für immer, auch nach Neuaufbau
  - `code-erneuern` löst unlesbare und nachträglich eingegangene Beitritte ab
  - Einrichtung atomar und nur einmal; bei vorhandenem Anker nur mit Beweis
  - Zustand `eingerichtet`: Admin-Sitzung kann `sitzung/huelle`, `zustand`, `abmelden`, `oeffnen`; Nicht-Admin 503 `eingerichtet`
  - letzte Admin bleibt
  - Kaskaden
  - Schein-Epoche
  - Wiederherstellung lehnt beschädigte DB, fremdes G, Trigger, Views und fremde Objekte ab; Tausch mit liegengebliebener fremder WAL
  - Prüfvertrag erfüllt
  - Start verweigert falsche Rechte
- **Böser Server** (Testsuite, die die DB zwischen Fachschritten manipuliert; erwartet wird jedes Mal Abweisung oder Warnung):
  - `paket` mit fremdem KP
  - Brief für einen übernommenen Schüler; Brief ohne Marke (keine Übernahme)
  - `intern`, `lk_huelle`, `notiz` und Tresor zurückspielen, auch auf einem „neuen Gerät“ mit Marke nur im Profil
  - `treuhand` mit KS′ (mit und ohne Klassen), auch im Notweg
  - `iter` absenken, Salz angleichen
  - `alt_salz` mit Kosten 04
  - `ts_pub` in `meta` tauschen
  - `ist_admin=1` mit Müll-`ts_huelle` setzen: Admin-Pfade, Sicherung, Notfall und Rechte bleiben verweigert
  - Einladung ohne Code annehmen
  - `ist_admin` setzen und Reset anfragen (kein TS_priv)
  - alten Beitrittscode mit eigener Klasse neu belegen
  - Anfrage mit fremder E-Mail; veraltete Anfrage nach Beitritt
  - Umschläge zwischen Feldern und IDs tauschen
  - entschlüsselte Fremddaten mit 90 000 Zeichen, Objekten statt Strings, `__proto__`
  - Download-Antwort mit fremdem G; Sicherungsdatei, die nur mit `ts_pub` gebaut ist
  - Fehlerantwort mit eigenem Text (der Browser zeigt ihn nicht)
- **E2E** (Playwright, Chromium und WebKit):
  - Die 29 Schritte laufen über die Oberfläche. Direkte RPCs (e2e.mjs:39-42, 487, 543, 566) werden Klicks oder `crypto.js`-Aufrufe; `set_admin` per pg (505-509) wird die Einladung.
  - Neue Schritte:
    - 30 Neuladen und nächster Tag
    - 31 Passwortwechsel auf Gerät B entwertet Gerät A
    - 32 Admin-Reset: alle Schülerdaten lesbar
    - 33 Schüler-Code: Steckbrief und Termin lesbar, Begrüßung mit Vorname
    - 34 Anfrage vor dem Beitritt mit Namen; Anfrage mit fremder E-Mail wird abgewiesen
    - 35 Notweg
    - 36 Code erneuern (alter Code meldet „ersetzt“, lässt sich nicht neu belegen, bestehende Schüler lesbar, unübernommener Beitritt abgelöst)
    - 37 Sammelnachricht: der Schüler sieht nur die eigene Art
    - 38 Umzug mit synthetischem Export: Altanmeldung, Umstellung, Prüfbericht ohne Kreuz, erste Sicherung aus der Einrichtung
    - 39 Download und Wiederherstellung in ein leeres Portal (mit Beweis)
    - 40 jede `securitypolicyviolation` und jeder Konsolenfehler lässt den Test scheitern
    - 41 **Klartextsuche** in SQLite samt WAL, allen mitgeschnittenen Anfragekörpern und der entschlüsselten Download-Rohantwort. Gesucht wird nach **eindeutigen Marken mit mindestens 12 Zeichen**, aus denen alle Test-Klartexte bestehen (Namen, E-Mails, Firmen, Nachrichten, Codes, Passwörter, Seitenpasswort, Lehrkräfte-Code). Ein Treffer heißt Fehlschlag.
    - 42 Katastrophenweg am Test, danach ein Beitritt mit dem bestehenden Code
    - 43 Treuhand neu hochgeladen, nächste Anmeldung ohne Warnung
    - 44 Neuer Beitritt erscheint erst nach „Übernehmen“
    - 45 Lehrkraft- und Schüleranmeldung gleichzeitig im selben Browser
    - 46 Schlüssel erneuern: alle Daten lesbar, andere Geräte abgemeldet
    - 47 G-Wechsel: Anmeldung stellt um, Beitritt danach möglich
    - 48 Admin-Seite nach 30 min gesperrt, nach Passwort wieder offen
- **Von Hand bei der Abnahme:** `#/geraetetest` am ältesten iPad: PBKDF2 600k und 1M, bcrypt, 150 Umschläge, ECDH (auch TS-Beweis). Grenze: Anmeldung ≤ 3 s, entscheidet ITER. Dazu Druck des PDFs und Download.
- **Prüfungen:** `pruefer` und `sicherheit` an jedem PR, im Portal-Repo ab 10.H2 als eigene Agenten; 10.H9 gesamt.

---

## 9. Offene Fragen an die Lehrkraft (jeweils mit Empfehlung)

1. **Umzugstermin.** Wann endet das Praktikum, das am 13.01.2027 beginnt? Besteht Zugang zum Supabase-Dashboard, und ist das Projekt aktiv?
   *Empfehlung:* ein Wochenende frühestens eine Woche nach Praktikumsende, nach Tor 10a; danach dürfen bis zu drei Tage Puffer bleiben.
2. **Test-Instanz und Name.**
   *Empfehlung:* ja, `test.praktikums-koordination.janrickmer.de`. Den zweiten A-Eintrag bei Strato nur für Abnahme, Messung und Umzugsprobe setzen und danach entfernen; nur erfundene Daten.
3. **Was zieht um?** Alle Klassen oder nur aktuelle? Schüler ohne Klasse?
   *Empfehlung:* Klassen per Häkchen wählen, Vorgabe alle (für Nacharbeiten zum Praktikum); Schüler ohne Klasse nicht übernehmen.
4. **Frist für alte Passwörter, Altweg für Lehrkräfte.** Welches feste Enddatum? Sollen Lehrkräfte den Altweg nutzen dürfen oder nur per Einmal-Code der Admin?
   *Empfehlung:* geplante Öffnung + 8 Wochen als festes Datum, Altweg für alle (E-e). Ein Reset sperrt den Altweg sofort; die Hash-Kopien sind nach spätestens drei Wochen vernichtet (6.6, 9.7).
5. **Vertretung der Admin (E-d).** Wer übernimmt, wenn du ausfällst? Wo liegt der Notfallschlüssel?
   *Empfehlung:* Notfallschlüssel zweimal ausdrucken. Ein Umschlag zu Hause, ein versiegelter Umschlag bei einer Vertrauensperson (z. B. Tresor der Schulleitung) mit Hinweis auf `…/#/notweg`. Nie digital, nie neben der Sicherungsdatei. Jährlich „Notfallschlüssel prüfen“. Ist ein Umschlag weg oder geöffnet: Treuhand wechseln (4.33), nicht nur neu drucken. Eine zweite Admin nur, wenn sie alles sehen darf.
6. **Admin-Passwort.** Es schützt den Generalschlüssel; eine Pflichtlänge gibt es nicht (E-e).
   *Empfehlung:* Hat dein Passwort weniger als 12 Zeichen, setze bei der Einrichtung freiwillig ein längeres.
7. **Löschung von Supabase.** 2 Wochen nach stabilem Betrieb statt 4?
   *Empfehlung:* 2 Wochen. Das verkürzt das Pass-the-Hash-Fenster; der Rückweg reicht so lange.
8. **Anmeldedauer.** 14 Tage gleitend wie heute?
   *Empfehlung:* ja; die Admin-Seite verlangt ohnehin jedes Mal das Passwort.
9. **Datenschutz-Rahmen.** Deckt der AVV mit IONOS auch das Portal? Ist die Schule Verantwortliche? Braucht das Portal eine Seite „Datenschutz“?
   *Empfehlung:* vor dem Umzug mit der oder dem Datenschutzbeauftragten klären; eine statische Datenschutzseite (Verschlüsselung, Speicherort, Löschfristen) kommt in 10.H3.
10. **Sofortkorrektur im heutigen Portal (10.H0).** Darf eine Sitzung jetzt `supabase/schema.sql` ändern, und spielst du die drei SQL-Blöcke vor dem 13.01.2027 im SQL-Editor ein?
    **Erledigt:** am 20.12.2026 umgesetzt (7.2a); offen ist nur das Einspielen (10.P0).
    *Empfehlung:* ja, so bald wie möglich. Die Änderung ist klein, verliert keine Daten und schließt eine Lücke, über die eine Lehrkraft fremde Schülerdaten im Klartext lesen könnte.

**Nicht mehr gefragt, weil entschieden oder gelöst:**
- eigener Bereich und eigene Freigabe (E-a), eigener Bau-Benutzer
- Reihenfolge nach Tor 2 (E-g) für die Unterricks-Pakete
- DNS-Ausnahme (E31)
- Sammelnachrichten: Sichtbarkeit jetzt exakt wie heute
- Klartexte von Seitenpasswort und Lehrkräfte-Code: werden bei der Einrichtung geprüft oder neu gesetzt
- neue Beitrittscodes: ja
- Statusseite nennt das Portal
- Treuhand statt Datenverlust (E-d)
- eigene Admin-Passphrase: nein (E-e, Anhang B)

**Vor dem Bau zu prüfen** [unsicher bzw. messen]:
- lange Zellen im Supabase-Editor und `revoke` (Probelauf)
- Pages-Branch – geklärt: GitHub Pages baut aus `main` (6.0)
- `SystemCallFilter` mit Node
- Caddy-Syntax von `header_down`, Snippet mit `{args[0]}` in `reverse_proxy`, MiB-Angaben in `max_size`, Routenreihenfolge (`caddy adapt`)
- `npm ci` bei leerem Lockfile ohne Netz (pk-bau)
- PBKDF2-, ECDH- und Ladezeiten am ältesten iPad (entscheidet ITER)
- Speicher des Prozesses, auch bei Abschluss mit 16 MiB
- TTL bei Strato
- Aufbewahrung der Supabase-Sicherungen

---

## Anhang A: Änderungen nach Prüfung (Befund → Änderung)

**Prüfung S (Sicherheit)**

| Befund | Schwere | Änderung (Kapitel) |
|---|---|---|
| S1 `ts_huelle` mit SA, Salz und iter in `/api/zustand` erlaubt Offline-Raten des Admin-Passworts | hoch | `ts_huelle`, `sa` und `einladung` sind raus aus dem Zustand. Neu sind `POST /api/konto/bestaetigen {auth}` (zählt, `no-store`) und `POST /api/konto/einladung {code_auth}`. Entsperren erfolgt mit Passwort und TS-Beweis, `admin_bis` 30 min (0 Nr. 6, 4.7, 4.8, 4.22, 4.23, 5.5, 5.6, 1.3 A6/A7, Tests). Die optionale Admin-Passphrase ist verworfen (Anhang B). |
| S2 Frei gewordene Beitrittsindizes neu belegbar | hoch | Tabelle `alte_indizes` (SHA-256 über L, ohne G, übersteht G-Wechsel und Neuaufbau). Code-erneuern und Klasse-löschen schreiben hinein, Anlegen und Erneuern lehnen ab, Beitritt und Anfrage antworten 410 „ersetzt“ (2.6, 3.5, 4.9–4.11, 4.26, 5.3, 5.5, Tests). |
| S3 Veraltete Passwort-Anfrage ermöglicht Kontoübernahme (auch heute in Supabase) | hoch | Der Beitritt löscht Anfragen an andere Klassen. Ein Einmal-Code über eine Anfrage geht nur bei `klasse_id IS NULL`, `neues-passwort` nimmt `profil` nur ohne Klasse (4.11, 4.19, 4.20, 5.5). **Sofortkorrektur in Supabase als 10.H0/10.P0** mit SQL und Bereinigung (7.2a, Frage 9.10). |
| S4 Admin-Pfade prüfen nur `ist_admin`; Einladung ohne Code; Sicherung gibt DB und G an jedes Flag; Neueinrichtung mit Ankerwerten | hoch | **TS-Beweis per ECDH-Herausforderung** gegen den root-eigenen Anker, den der Prozess liest. Er ist Pflicht für Entsperren (alle Admin-Pfade), Einladungsannahme, Notweg-Admin, Neuaufbau, Einrichtung bei vorhandenem Anker und Wiederherstellung. Dazu `einladung_pruef`, die idx-Prüfung bei Einladung und Admin-Code sowie rote Doppelungen und der Kasten der Admins in der Übersicht (2.6, 3.4, 3.5, 4.22–4.24, 5.2, 5.5). Statt des vorgeschlagenen festen Werts B ist es eine Herausforderung (Anhang B). |
| S5 Hochwassermarke flüchtig; automatische Brief-Annahme; Selbstheilung schreibt zurückgespielte Notiz fest | mittel | **Sichtbare Übernahme** („Neu beigetreten – Übernehmen“), ohne Marke nie. Marken verschlüsselt in `profil.marken` und `tresor.marken`, `intern.revs` für Notiz, Sicht und Profil je Schüler. Die Selbstheilung schreibt nicht bei zu alter Notiz. Widerspruch Tresor/Zustand wird erkannt. Die Kette ist in 1.3 und 3.7 benannt (2.11, 3.5, 3.6, 4.12, 4.13, 4.17). |
| S6 SA für gelöschte Konten über `/api/sa` abrufbar | mittel | `/api/sa` entfällt. Serveranteile hängen an einer **frischen Server-Nonce**, die in der Zeile steht (`sa_nonce`, `ka_nonce`, `ca_nonce`); `POST /api/anteil` liefert nur neue Paare. Gleiche Wirkung wie das vorgeschlagene `sa_salz` mit Reservierung, aber ohne Reservierungstabelle (2.6, 4.2, 4.3, 5.3, 5.5, Test). |
| S7 Sicherungsdatei nicht authentisch; Einspielen ohne Ausschluss von Triggern und Views | mittel | Format PKS2 mit MAC aus K_mac = HKDF(ECDH(TS_priv, TS_pub)). Einspielen nur mit TS-Beweis und als kanonischer Neuaufbau, der Trigger, Views und fremde Objekte ablehnt. A13 ist berichtigt (2.5, 4.27, 5.5a, 7.3 A13, Tests). |
| S8 Widerruf tauscht nur Hüllen (N, TS, KS, KD, DS, G) | mittel | „N neu ausdrucken“ ist getrennt von „N verloren“. Treuhand-Wechsel (4.30), **Schlüssel erneuern je Lehrkraft** (4.31: KS, KD, KP) und **G-Wechsel in Stufen** (4.32) werden von Anfang an in 10.H4 gebaut, dazu die Vorfall-Tabelle 4.33. Die Grenzen sind in 1.3 und 1.5 benannt (DS bleibt, 3.7). |
| S9 „Code erneuern“ durch unlesbaren Brief blockierbar | mittel | `code-erneuern` ist atomar und entfernt jeden Schüler mit Brief ohne `ds_lk`, auch nachträglich eingegangene. Es gibt keine 409-Hürde mehr, dazu „Aus der Klasse entfernen“ bei „nicht lesbar“ (4.10, 4.12, 4.26, 5.5). Zusammengeführt mit B12. |
| S10 `alt_*` bleiben nach Reset | mittel | `neues-passwort`, `konto/passwort`, E-Mail-Wechsel, Neuaufbau und G-Umstellung löschen `alt_pruef` und `alt_huelle`; `alt_salz` bleibt bis `alt_bis` (4.4, 4.7, 4.8, 4.19, 4.21, 5.5, 6.6, Test). Zusammengeführt mit B11. |
| S11 Portal-Bau als uk-bau | mittel | Eigener Benutzer **pk-bau**, Bauordner `/srv/praktikum/.bau`, alle Bauschritte ohne Netz, InaccessiblePaths in beide Richtungen, nft (7.3 A1, A2, A5, A6, A8). Den konkreten Angriffsweg hält der heutige Code schon weitgehend auf; das Überspringen von `npm ci` ist verworfen (Anhang B). |
| S12 Freigabe stuft nach Quellpfaden ein; build.mjs und package.json grau | mittel | Der wartende Stand wird vor der Freigabe gebaut und dist dateiweise verglichen: rot `js/anker.js`, orange jede andere ausgelieferte Datei, `scripts/` und `package*.json` immer orange, mit Unit-Test (7.3 A10, 1.3 A4). |
| S13 Einladung schwächste Hülle des Generalschlüssels | niedrig | Einladungscode mit 20 Zeichen (≈ 99 Bit), Paket zusätzlich unter CA aus G, `einladung_pruef`, Löschen bei Annahme, Rückzug und Ablauf, `secure_delete`, nicht in der Nachtsicherung, in 1.3 A1/A2 aufgeführt (2.6, 2.8, 4.23, 5.3, 5.7, 7.3 A12). |
| S14 `vorab` verrät Umstellung und Passwortwechsel | niedrig | Das Salz ist fest `salz_k(kennung)` für alle Kennungen; das echte `alt_salz` bleibt bis `alt_bis`; der Server nimmt kein anderes Salz an. Der Rest steht in 1.4 (0 Nr. 8, 2.6, 4.4). Der iter-Teil ist verworfen (Anhang B). |
| S15 Entschlüsselte Fremddaten ungeprüft | niedrig | `js/formen.js` mit strenger Prüfung je Umschlag; Verstoß ergibt „nicht lesbar“, jede Zeile einzeln in try/catch (0 Nr. 23, 4.12, 8.2, Tests). |
| S16 Servertexte erscheinen in der echten Seite (Phishing) | niedrig | Fehlerform `{code, hint}` ohne Text; feste Texte nur in `js/texte.js`, Unbekanntes ergibt „Interner Fehler“ (0 Nr. 22, 5.4, 5.5, 8.2, Test). |
| S17 Notweg-Antwort ohne Profil und Klassen; KS-Prüfung unmöglich | niedrig | Die Notweg-Antwort liefert `profil`, `profil_rev`, `verwaltung` und `klassen[].lk_huelle`; der Browser prüft vor `neues-passwort` (4.24, 5.5, böser Server). |
| S18 Test-Instanz als Phishingseite | niedrig | Der A-Eintrag der Test-Instanz steht nur während Abnahme, Messung und Umzugsprobe (10.P2/10.P2b). Dazu auffälliger Testhinweis und Hinweis „Anmeldung nur unter …“ im Live-Portal (4.1, 7.2, 7.4, Frage 9.2). |

**Prüfung B (Betrieb und Vollständigkeit)**

| Befund | Schwere | Änderung (Kapitel) |
|---|---|---|
| B1 Anfrage vor dem Beitritt nicht an das Konto gebunden | hoch | Einmal-Code-, Admin-Code- und Einladungspfade nehmen `kennung` mit; S prüft sie gegen den idx des Ziels (`email_passt_nicht`). Schüler-Codes rechnen mit `notiz.fest.email`. Der Steckbriefverlust nach 4.20 steht unter den sichtbaren Abweichungen (4.19–4.21, 4.23, 5.5, 8.3, Tests). |
| B2 Systemebene und Aufträge für das Portal ungeklärt | hoch | Für das Portal werden `aendertSystemebene`, `wartendeAuftraege`, `fuehreAus` und `systemAktualisieren` nie aufgerufen. Den Spiegel lesen nur `holen`, `istNachfahre` und `baueStand`. `leseVermerke` liefert getrennte Köpfe, eine Portal-Freigabe ändert nur `praktikum.json` (7.1, 7.3 A8, A10, Unit-Test). |
| B3 `stand` steigt bei Schülerschreibvorgängen nicht | mittel | Regel in 5.4: Jeder Schreibvorgang an `schueler`, `sch_ruecksetzung` und `klassen` erhöht den `stand` der zuständigen Lehrkraft, Änderungen an Lehrkraft-Anfragen, Einladungen und `ist_admin` den aller Admins, auch beim Aufräumen. Ein Test je Pfad (0 Nr. 16, 5.4, 8.4). |
| B4 Treuhand-Hash wird beim Neu-Hochladen nicht nachgezogen | mittel | `konto/treuhand` nimmt `profil` und `profil_rev` in derselben Transaktion; E2E 43 (4.12, 5.5). |
| B5 Katastrophenweg baut Beitrittsindizes nicht neu | mittel | `index-neu` mit `klassen: [{klasse_id, index, paket}]`; `index_neu=0` erst, wenn alles da ist; E2E 42 mit Beitritt (4.29, 5.5). |
| B6 Zustand `eingerichtet` ohne Sitzungspfade; `nicht_geoeffnet` fehlt; 6.4.10 unmöglich | mittel | Admins dürfen in `eingerichtet` alle Sitzungspfade und den Zustand nutzen, Nicht-Admins bekommen 503 `eingerichtet`. Die erste Sicherung läuft über `einrichtung/sicherung`, verschlüsselt an das frische `ts_pub` mit MAC (4.4, 5.2, 5.12, 6.4 Nr. 11). |
| B7 Caddy sortiert `/api/*` vor `@gross`; Snippet hinter dem Block | mittel | Eigene `handle` mit genauem Pfad für abschluss und hochladen, Snippets vor dem ersten Site-Block, Grenzen in MiB, Test der Routenreihenfolge über `caddy adapt` (7.3 A11). |
| B8 Probestart ohne nutzbare Pfade | mittel | `/var/lib/praktikum/probe-<i>/{daten,sock}`, von root angelegt, pk-<i> 0700, `--socket …/sock/s.sock`, Systemtest (7.3 A2, A9). |
| B9 Einrichtungscode erscheint nach `--aktualisieren` nicht auf tty1 | mittel | `systemctl restart unterricks-codes.service` auch im Modus `--aktualisieren`; Unit-Test und Abnahmepunkt (7.3 A7). |
| B10 DB-Tausch ignoriert WAL und `-shm` | mittel | Festgeschriebener Ablauf in 5.5a und A13: Verbindung schließen bzw. Dienst stoppen, `-wal`/`-shm` entfernen, fsync und rename, 0600, `integrity_check`, im Prozess danach `process.exit`. Test mit fremder WAL. |
| B11 `alt_*` nach Reset (Pass-the-Hash) | mittel | wie S10 |
| B12 „Code erneuern“ durch unlesbare Briefe gesperrt | mittel | wie S9 (Ablösen in derselben Transaktion, „Aus der Klasse entfernen“) |
| B13 IP-Fehlergrenze trifft Schul-NAT | mittel | Enge Grenze nur auf Pfaden ohne Kontosperre; auf Pfaden mit Kontosperre 1000 in 15 min; Lasttest „100 Fehler, dann 30 Erfolge“ (0 Nr. 17, 5.8). |
| B14 10.H2–10.H4 vor der Klärungsrunde, keine Prüfagenten im Portal-Repo | mittel | 10.H1 läuft sofort (nur Doku) und schneidet die Paketdateien. 10.H2–10.H4 folgen danach; 10.H2 legt `.claude/agents/{pruefer,sicherheit,tester,sucher,leser}.md` im Portal-Repo an (7.1, 7.2). |
| B15 Offline-Orakel ohne G (Paket, Code-Paket, Einladung); Ablage in der Nachtsicherung | niedrig | Serveranteile KA und CA in Paket- und Code-Schlüsseln, damit ohne G nichts prüfbar ist. Code-Pakete, Code-Prüfwerte und Einladungen fehlen im Abzug, `secure_delete`, Einladung mit 20 Zeichen; Texte in 1.3 und 2.8 berichtigt (2.6, 2.8, 7.3 A12). |
| B16 CSP mit festem Live-Host bricht Dev und Test | niedrig | CSP als Vorlage mit `{ORIGIN}` je Block; Vergleich nach dem Einsetzen (0 Nr. 1, 5.1, 7.3 A11). |
| B17 Aufräumen löscht `code_pruef`; „abgelaufen“ wird zu „falsch“ | niedrig | Das Aufräumen leert nur `code_paket` und `ca_nonce`; `code_pruef` und `code_ablauf` bleiben 7 Tage bzw. bis zur nächsten Anfrage (4.19, 5.7, Test). |
| B18 Wiederherstellung als JSON, Grenzen gemischt MB/MiB | niedrig | `einrichtung/hochladen` als `application/octet-stream` mit `X-Sha256`, gestreamt; G in einem eigenen kleinen JSON-Aufruf; alle Grenzen in MiB, Caddy ≥ Prozess (5.4, 5.5, 5.9, 7.3 A11). |
| B19 Nur eine Sitzung je Browser | niedrig | `pk_sitzung_lehrkraft` und `pk_sitzung_schueler` getrennt, Routing wie heute; E2E 45 (0 Nr. 27, 3.3, 4.5, 8.2). |
| B20 Schüler können Namen und E-Mail im Profil fälschen | niedrig | Die Lehrkraft hält bei der Übernahme `notiz.fest` fest, zeigt Abweichungen und rechnet die Code-Kennung aus `fest.email` (zusammen mit B1) (2.11, 4.12, 4.19, 6.4). |
| B21 Vorname fehlt auf der Seite „neues Passwort“ | niedrig | `sitzung/paket` liefert für beigetretene Schüler `profil`; der Browser öffnet es mit `ds` aus dem Paket (4.19, 5.5, 5.13 Nr. 27). |
| B22 `alt_bis` und `alt_ende` können auseinanderlaufen | niedrig | Festes Datum bei der Einrichtung in `meta.alt_bis` und im Anker; `oeffnen` ändert es nicht. `GET /api/portal` liefert `alt_bis`, und der Browser nimmt das kleinere Datum (2.9, 4.4, 6.4, 6.5, 6.6). |
| B23 Klartextsuche im E2E schlägt zufällig an | niedrig | Alle Test-Klartexte bestehen aus eindeutigen Marken mit mindestens 12 Zeichen; gesucht wird nur nach diesen (8.4, Schritt 41). |
| B24 Elternordner ohne Modus und Eigentümer | niedrig | `/var/lib/praktikum` und `/srv/praktikum` sind root 0755, `/etc/praktikum` root 0751, `/opt/praktikum` root 0755, im Systemtest geprüft (7.3 A2). |

**Weitere Änderungen ohne eigenen Befund:**
- Der Einleitungssatz lautet nicht mehr „Er wird so umgesetzt“, sondern „umsetzungsreif nach 10.H1“ (Gesamturteil B).
- Das Salz ist fest `salz_k`, damit entfällt das Feld `salz` in Registrierung und Passwortänderung.
- Die Endpunktzahl steigt von 49 auf 61.

## Anhang B: Verworfene Befunde und Befundteile

Kein Befund wurde ganz verworfen. Verworfen oder ersetzt wurden diese Teile:

- **S1, Teil „eigene Admin-Passphrase mit Mindeststärke“:** Verworfen. Nach der Korrektur kommt niemand ohne Passworteingabe an offline prüfbares Material, und E-e verlangt, dass alle ihr Passwort behalten. Eine zweite Passphrase wäre nur eine weitere Hürde für die Lehrkraft; Frage 9.6 empfiehlt stattdessen freiwillig ein längeres Passwort.
- **S4, Teil „fester Beweiswert B = HKDF(d) mit SHA-256(B) im Anker“:** Ersetzt durch eine ECDH-Herausforderung je Vorgang. Ein fester Wert würde bei jeder Nutzung an den Server gehen; ein übernommener Prozess könnte ihn mitschneiden und nach der Bereinigung weiterverwenden. Die Herausforderung ist einmalig und braucht ebenfalls nur WebCrypto.
- **S4, Teil „admin/einmalcode und admin/rechte zusätzlich mit auth“:** Ersetzt durch die Entsperrung. Sie verlangt Passwort und TS-Beweis, ist höchstens 30 min alt und gilt für alle Admin-Pfade gleich. Eine Passworteingabe je Klick brächte bei gleichem Schutz gegen ein gestohlenes, nicht entsperrtes Gerät nur zusätzliche Eingaben.
- **S6, Teil „Tabelle `sa_reservierung` mit `sa_salz`“:** Ersetzt durch die frische Server-Nonce aus `/api/anteil`. Sie wirkt gleich (kein Anteil für die Nonce eines gelöschten Kontos), braucht keine Reservierung und gilt einheitlich auch für KA und CA.
- **S11, Teil „`npm ci` überspringen, wenn der Lockfile nur die Wurzel enthält“:** Verworfen. So bleibt `baueStand` Schritt für Schritt gleich; bei leerem Lockfile installiert `npm ci` nichts, und der Bau läuft ohne Netz. Dass dabei kein Netz angefasst wird, prüft A6 [unsicher].
- **S11, Angriffsweg „Dateien in `/srv/unterricks/*/staende/.bau` vorab anlegen“:** Sachlich trifft er nach dem Code nicht zu. `baueStand` leert `.bau` vor jedem Bau (ausrollen.mjs:118-119), und die Bau-Einheiten dürfen unter `ProtectSystem=strict` nur den neuen Stand und das eigene Heim beschreiben (ausrollen.mjs:94, sys.mjs:7). Der Befund ist trotzdem übernommen, weil E-a einen eigenen Benutzer verlangt.
- **S14, Teil „nach einer ITER-Erhöhung allen Konten den neuen iter-Wert zeigen“:** Verworfen. ITER wird vor dem Umzug nach der iPad-Messung festgelegt, also bevor echte Konten existieren. Eine spätere Erhöhung müsste bei jedem Konto zwei PBKDF2 rechnen, was die Anmeldung auf alten iPads verdoppeln würde. Der Rest ist in 1.4 benannt.
- **S18, Teil „basic_auth für die Test-Instanz“:** Nicht gewählt. Der Befund bot sie als Alternative zum zeitweisen A-Eintrag an. Ihr Passwort-Hash müsste als Geheimnis außerhalb der öffentlichen Repos in die von Unterricks erzeugte Caddy-Konfiguration; der zeitweise A-Eintrag erreicht das Ziel ohne neues Geheimnis.
