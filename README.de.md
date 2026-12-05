# ha-proxmox-card

[English](README.md) · [Français](README.fr.md) · **Deutsch** · [Español](README.es.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Português](README.pt.md)

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://hacs.xyz)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Validate](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml)

Eine Lovelace-Karte für Home Assistant, die deine **Proxmox VE**-Infrastruktur zeigt: Knoten, virtuelle Maschinen (QEMU) und Container (LXC), mit CPU- / RAM- / Festplatten-Anzeigen und Aktionsschaltflächen.

Sie baut auf der Integration [**Proxmox VE Custom**](https://github.com/dougiteixeira/proxmoxve) von dougiteixeira auf (Domain `proxmoxve_custom` seit 6.0): reines JavaScript, keine Abhängigkeiten (kein Mushroom, card-mod oder button-card), automatisches helles / dunkles Design.

> Diese Übersetzung fasst die [englische README](README.md) zusammen, die maßgeblich bleibt. Die Namen der Entitäten stehen auf Englisch, wie in der Integration.

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin) **Karte in HACS öffnen**

<p align="center">
  <img src="docs/screenshots/card-light.png" width="48%" alt="Proxmox-Karte, helles Design">
  <img src="docs/screenshots/card-dark.png" width="48%" alt="Proxmox-Karte, dunkles Design">
</p>
<p align="center">
  <img src="docs/screenshots/card-mobile.png" width="300" alt="Proxmox-Karte auf einem schmalen Bildschirm (Telefon), auf Französisch">
</p>

## Inhalt

- [Funktionen](#funktionen)
- [Voraussetzungen](#voraussetzungen)
- [Installation](#installation)
- [Konfiguration](#konfiguration)
- [Verlauf, Sicherung und Cluster](#verlauf-sicherung-und-cluster)
- [Größen, Druck und Snapshots](#größen-druck-und-snapshots)
- [Netzwerk ein und aus](#netzwerk-ein-und-aus)
- [ZFS, Ceph, Zertifikat, Abonnement, Replikation und HA](#zfs-ceph-zertifikat-abonnement-replikation-und-ha)
- [Sicherungen](#sicherungen)
- [Gäste filtern und umbenennen](#gäste-filtern-und-umbenennen)
- [Karte für einen einzelnen Gast](#karte-für-einen-einzelnen-gast)
- [Schwellenwerte](#schwellenwerte)
- [Farben und Designs](#farben-und-designs)
- [Welche Entitäten werden verwendet?](#welche-entitäten-werden-verwendet)
- [Aktionsschaltflächen](#aktionsschaltflächen)
- [Fehlerbehebung](#fehlerbehebung)
- [Entwicklung](#entwicklung)
- [Lizenz](#lizenz)

## Funktionen

- **Automatische Erkennung**: keine Entität aufzulisten, die Karte findet alle Entitäten der Integration `proxmoxve_custom` (oder `proxmoxve` vor Version 6.0 der Integration).
- **Kopfzeile mit Übersicht**: Knoten online, laufende VMs und Container (orange oder rote Plakette, wenn ein Knoten offline ist).
- **Cluster-Übersicht**: ab 2 Knoten eine Kachel „Cluster“ (CPU und RAM gesamt, Knoten online, verlorenes Quorum markiert).
- **Warnungen**: Plaketten unter der Kopfzeile, nur wenn sie zutreffen: verfügbare Updates, laufende Sicherung, fehlgeschlagene Aufgaben, inaktiver Speicher, defekte Festplatte, degradierter ZFS-Pool, Ceph-Warnung oder -Fehler, Gäste ohne Sicherung, bald ablaufendes Zertifikat, ungültiges Abonnement, volllaufender Speicher, Gäste mit altem Snapshot. Beim Überfahren zeigt eine Plakette die Details (letzte fehlgeschlagene Aufgaben, fehlerhafte Ceph-Prüfungen, Aussteller des Zertifikats, Fälligkeit des Abonnements…); ein Klick öffnet die zugehörige Entität.
- **Knoten-Kacheln**: Status, Betriebszeit, Ringanzeigen für CPU / RAM / Festplatte, CPU- und RAM-Verlaufskurven (standardmäßig 24 h, aus dem Verlauf von Home Assistant), Swap-Balken, dann eine Leiste mit Systemlast (1 min, plus 5 / 15 min, wenn diese Sensoren aktiviert sind), IO-Delay (orange / rot nach `thresholds.io`), CPU-Temperatur (Hardware-Sensoren, `thresholds.cpu_temperature`) und Datum der letzten Sicherung (rot bei Fehler); die Proxmox-Version erscheint als Plakette neben dem Knotennamen, mit der neuen Version, falls verfügbar.
- **Gästeliste** (VMs und LXC): Status, Name, ID, Knoten (im Cluster), IP-Adresse, Betriebszeit, CPU- / RAM- / Festplattenanzeigen, Anteil am Host („3,9 % des Hosts“) und Abzeichen (gesperrt, Gast-Agent antwortet nicht, Problem gemeldet, Replikation fehlgeschlagen).
- **Echte Größen**: freier und gesamter Platz der Speicher, belegter / gesamter Speicher und Festplattenplatz der Knoten und Gäste (angezeigt oder beim Überfahren).
- **Druck**: oranges oder rotes Abzeichen bei einem Gast, dessen CPU, Speicher oder IO ausgelastet ist (PSI-Metriken von Proxmox).
- **Snapshots**: Anzahl der Snapshots jedes Gastes und eine Schaltfläche zum Erstellen (mit Bestätigung); die Anzahl wird orange oder rot, wenn der älteste Snapshot zu lange liegen geblieben ist (`thresholds.snapshot_age`), mit einer Warnplakette.
- **Details beim Überfahren**: Offline-Knoten auf der Plakette „online“, alle IP-Adressen eines Gastes nach Schnittstelle, seine Anzahl vCPUs auf der CPU-Anzeige, das Abonnement des Knotens auf der Versionsplakette, der HA-Ressourcenmodus auf der HA-Plakette.
- **Netzwerk pro Gast**: Durchsatz ein und aus (oder die Summe seit dem Start) unter jedem laufenden Gast, in Bytes oder Bits pro Sekunde.
- **Sortierung der Gäste**: in der Konfiguration (Kriterium, Richtung, Gruppierung VM / LXC und Reihenfolge) und mit Schaltflächen auf der Karte (Typ und Knoten zum Gruppieren, dann ID / Name / Status / CPU / RAM; CPU und RAM zeigen die am stärksten ausgelasteten zuerst; ein zweiter Klick kehrt die Richtung um). Die Auswahl gilt bis zum Neuladen der Seite.
- **Einklappbare Abschnitte**: ein Klick auf den Titel klappt den Abschnitt ein (im Browser gespeichert); `collapsed` legt den Standard fest.
- **Layout**: Gäste und Festplatten in 2 Spalten, wenn die Karte breit ist (`guest_columns`), einstellbare Akzentfarbe (`accent`), einstellbare Reihenfolge der Abschnitte (`section_order`).
- **Sicherungen**: Datum, Dauer und Ergebnis der letzten Sicherung jedes Knotens, Warnung, wenn sie zu alt ist (der Zeitplan steht vielleicht still), laufende Sicherung mit Gästen und Dauer (animiertes Abzeichen auf diesen Gästen), ein Abschnitt „Sicherungen“ und von der Karte gestartete Sicherungen auf einem Speicher deiner Wahl (siehe [Sicherungen](#sicherungen)).
- **Füllprognose**: aus den letzten 7 Tagen Verlauf zeigt jeder Speicher, ZFS-Pool und Ceph, der sich füllt, „voll in ~23 T.“, mit einer Warnplakette, wenn das Datum näher rückt.
- **Suche und Filter „Probleme“**: ab 6 Gästen ein Suchfeld (Name oder ID) und eine Schaltfläche, die nur die Gäste mit einer Warnung behält.
- **Gast-Details**: der Pfeil neben dem Namen klappt die CPU-, RAM- und Netzwerkkurven (ein / aus, mit dem Spitzenwert) und seine Warnungen im Klartext auf.
- **Karte für einen Gast** (`custom:proxmox-guest-card`): die Kachel einer VM oder eines Containers, überall platzierbar (siehe unten).
- **Kompaktmodus** (`compact`): Balken statt Ringe, ohne Kurven, für kleine Dashboards.
- **Tastaturbedienung**: Kacheln und Plaketten mit Tab erreichbar und mit Enter zu öffnen; Symbolschaltflächen sind für Screenreader benannt.
- **Leichtgewichtig**: die Karte aktualisiert sich nur, wenn sich ein angezeigter Wert ändert; die Zuordnung der Entitäten wird zwischengespeichert, bis sich die Registry ändert.
- **Designs**: Farben über ein Home-Assistant-Design einstellbar (siehe [Farben und Designs](#farben-und-designs)).
- **Filter**: nur bestimmte Gäste zeigen (`include`) oder einige ausblenden (`exclude`), umbenennen und ihr Symbol ändern (`guests`).
- **Speicher**: Belegung jedes Speichers (lokal, LVM, Freigaben…) und Anzeige aktiv / inaktiv, dazu **ZFS-Pools** (Zustand `ONLINE`, `DEGRADED`…) und **Ceph** (Zustand und Belegung des Clusters).
- **Physische Festplatten**: SMART-Zustand, Temperatur, Verschleiß, Betriebsstunden, Einschaltzyklen (↻) und unsichere Abschaltungen (⚡).
- **Farbige Anzeigen** (Ringe für Knoten, Verlaufsbalken sonst): grün, orange, rot nach einstellbaren Schwellenwerten.
- **Aktionsschaltflächen**: Starten, Herunterfahren, Neustarten, mit zweitem Klick zur Bestätigung riskanter Aktionen; ein Menü „⋯“ für die übrigen Aktionen der Gäste (Pausieren, Fortsetzen, Ruhezustand, Zurücksetzen, Sichern, Entsperren), der Knoten (alle Gäste starten / stoppen / pausieren / sichern, Neustart, Herunterfahren, Wake-on-LAN) und des Clusters (HA scharf / unscharf schalten).
- **Detaildialog**: ein Klick auf einen Knoten oder Gast öffnet den Info-Dialog seiner Entität, oder eine andere Aktion mit `tap_action` (zu einem Dashboard wechseln, eine URL öffnen…). Menüs „⋯“ schließen mit Escape oder einem Klick daneben.
- **Responsiv**: das Layout folgt der Breite der Karte (Container Queries); auf einer schmalen Karte rutschen die Anzeigen der Gäste unter den Namen und die Plaketten der Kopfzeile werden ausgeblendet.
- **Visueller Editor** mit Hilfetexten (wie viele Gäste Schaltflächen haben, wie viele Speicher und Festplatten gefunden wurden, welche Entitäten zu aktivieren sind) und einer Schaltfläche **Diagnose kopieren**; Editor und Karte sind in **20 Sprachen** übersetzt (Englisch, Französisch, Deutsch, Spanisch, Italienisch, Portugiesisch, Niederländisch, Polnisch, Tschechisch, Schwedisch, Dänisch, Norwegisch, Finnisch, Russisch, Ukrainisch, Türkisch, Rumänisch, Ungarisch, Japanisch, Chinesisch), automatisch nach Home Assistant gewählt.
- Berücksichtigt `prefers-reduced-motion`.

## Voraussetzungen

- Ein aktuelles Home Assistant (2024.x oder neuer; die Karte liest die Entitäten- und Geräte-Registry des Frontends).
- Die Integration [Proxmox VE Custom](https://github.com/dougiteixeira/proxmoxve) installiert und eingerichtet, am besten Version 6.0 oder neuer ([zu HACS hinzufügen](https://my.home-assistant.io/redirect/hacs_repository/?owner=dougiteixeira&repository=proxmoxve&category=integration)). Mit der eingebauten Proxmox-VE-Integration von Home Assistant funktioniert die Karte nicht.

### Integration 6.0: Domainwechsel

Seit Version 6.0 heißt die Integration **Proxmox VE Custom** und ihre Domain wechselte von `proxmoxve` zu `proxmoxve_custom` (damit sie neben der eingebauten Proxmox-VE-Integration bestehen kann, die `proxmoxve` nutzt). Die Karte folgt dem von selbst:

- gibt es Entitäten von `proxmoxve_custom`, nutzt die Karte nur diese und ignoriert die der eingebauten Integration, auch wenn beide installiert sind;
- sonst liest sie die Entitäten von `proxmoxve` (Integration 5.x, noch nicht migriert).

An der Konfiguration der Karte ist nichts zu ändern. Die Migration der Integration selbst steht in ihren [Release Notes zu 6.0](https://github.com/dougiteixeira/proxmoxve/releases/tag/6.0.1).

## Installation

### Mit HACS (empfohlen)

Die Karte ist im Standardkatalog von HACS, kein Repository hinzuzufügen:

1. **HACS** öffnen und nach **Proxmox Card** suchen.
2. Öffnen, dann **Herunterladen**.
3. Den Browser neu laden (Strg+F5).

Oder mit einem Klick (erfordert [My Home Assistant](https://my.home-assistant.io) mit der Adresse deiner Instanz):

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin)

<details>
<summary>Karte nicht in der Suche? Als benutzerdefiniertes Repository hinzufügen</summary>

Bei einem älteren HACS, oder wenn der Katalog noch nicht aktualisiert ist:

1. HACS → Menü ⋮ → **Benutzerdefinierte Repositories**.
2. `https://github.com/aubierr/ha-proxmox-card` hinzufügen, Typ **Dashboard** (Lovelace).
3. **Proxmox Card** installieren, dann den Browser neu laden (Strg+F5).

</details>

### Manuell

1. [`dist/proxmox-card.js`](dist/proxmox-card.js) nach `/config/www/` kopieren.
2. Einstellungen → Dashboards → ⋮ → **Ressourcen** → **Ressource hinzufügen**:
   - URL: `/local/proxmox-card.js`
   - Typ: **JavaScript-Modul**
3. Den Browser neu laden.

## Konfiguration

Die Karte im visuellen Editor hinzufügen („Proxmox Card“) oder in YAML:

```yaml
type: custom:proxmox-card
title: Proxmox
```

Alle Optionen mit ihren Standardwerten und ein vollständiges Beispiel stehen in der [englischen README](README.md#configuration). Die wichtigsten:

| Option | Standard | Beschreibung |
|---|---|---|
| `title` | `Proxmox` | Titel der Karte |
| `node` | *(leer)* | Filter: nur Knoten, VMs und Container, deren Gerätename (oder der des übergeordneten Geräts) diesen Text enthält |
| `show_nodes`, `show_qemu`, `show_lxc`, `show_stopped` | `true` | Knoten, VMs, Container, gestoppte Gäste anzeigen |
| `show_actions` | `true` | Aktionsschaltflächen und Menüs „⋯“ |
| `show_alerts` | `true` | Warnplaketten |
| `show_storage`, `show_disks`, `show_backup_section` | `true` | Abschnitte Speicher, Festplatten, Sicherungen |
| `show_history` / `history_hours` | `true` / `24` | CPU- und RAM-Kurven, Zeitraum in Stunden (6, 12, 24, 48, 72) |
| `show_network` / `network_mode` / `network_unit` | `true` / `rate` / `bytes` | Netzwerk der Gäste: Durchsatz (`rate`) oder Summe (`total`), in Bytes oder Bits |
| `show_snapshots` | `true` | Anzahl der Snapshots, Schaltfläche „Snapshot erstellen“, Alter des ältesten Snapshots |
| `show_forecast` | `true` | Füllprognose der Speicher |
| `sort` / `sort_dir` | `id` / `asc` | Sortierung: `id`, `name`, `status`, `cpu`, `mem` |
| `group_by_type` / `group_by_node` | `false` | Nach Typ (VM / LXC) oder nach Knoten gruppieren |
| `compact` | `false` | Kompaktmodus |
| `guest_columns` | `auto` | Spalten: `auto`, `1`, `2` |
| `collapsed` / `section_order` | *(leer)* | Eingeklappte Abschnitte, Reihenfolge der Abschnitte |
| `backup` | *(leer)* | `storage` und `mode`: von der Karte gestartete Sicherungen (siehe [Sicherungen](#sicherungen)) |
| `include` / `exclude` / `guests` | *(leer)* | Gäste filtern, umbenennen, Symbol ändern |
| `accent` | Proxmox-Orange | Akzentfarbe |
| `tap_action` | Dialog der Entität | Aktion beim Klick auf eine Kachel |
| `thresholds` | siehe unten | Schwellenwerte `warning` / `critical` |
| `language` | `auto` | `auto` oder ein Code: `en`, `fr`, `de`, `es`, `it`, `pt`, `nl`, `pl`, `cs`, `sv`, `da`, `nb`, `fi`, `ru`, `uk`, `tr`, `ro`, `hu`, `ja`, `zh` |

## Verlauf, Sicherung und Cluster

- **Verlaufskurven**: die Karte fragt den Verlauf von Home Assistant (*recorder*) für die CPU- und RAM-Entitäten jedes Knotens ab und aktualisiert alle 5 Minuten. Sind diese Entitäten vom Recorder ausgeschlossen, erscheinen keine Kurven; `show_history: false` entfernt sie.
- **Letzte Sicherung**: kommt von der Entität „Last backup“ des Knotens, in der Integration **standardmäßig deaktiviert** (Einstellungen → Geräte & Dienste → der Knoten → deaktivierte Entitäten). Aktiviere auch „Backup status“, um bei einem Fehler gewarnt zu werden. Der Editor weist darauf hin, wenn die Entität fehlt.
- **Cluster**: die Kachel erscheint ab 2 Knoten, aus den Entitäten des Geräts „Proxmox Cluster“; ein verlorenes Quorum wird markiert.

## Größen, Druck und Snapshots

Diese Werte kommen von Entitäten, die die Integration **standardmäßig deaktiviert** (Einstellungen → Geräte & Dienste → das Gerät → deaktivierte Entitäten). Der Editor zeigt unter jeder Option an, wenn sie fehlen.

| Information | Zu aktivierende Entitäten | Hinweise |
|---|---|---|
| Freier und gesamter Platz eines **Speichers** | „Disk total“ und „Disk free“ des Speichers | Ohne sie nur der Prozentwert. Geteilte Speicher erhalten ein Symbol, ein in Proxmox deaktivierter Speicher wird abgeblendet |
| Speicher und Festplatte eines **Knotens oder Gastes** | „Memory used“ + „Memory free“ (oder „Memory total“), „Disk total“ | Die fehlende Summe wird aus den anderen Werten abgeleitet |
| **Druck** eines Gastes | „CPU pressure“, „IO pressure“, „Memory pressure“ | Proxmox 9 oder neuer. Anteil der Zeit, in der Aufgaben auf CPU, IO oder Speicher warteten |
| **Snapshots** | „Snapshots“ (Anzahl) und „Create snapshot“ (Schaltfläche) | Die Schaltfläche fragt nach Bestätigung und hängt von `show_actions` ab. Ab Integration 6.0.5 erscheint beim Überfahren das Alter des ältesten Snapshots; orange nach 14 Tagen, rot nach 30 (`thresholds.snapshot_age`), mit einer Plakette „Gäste mit altem Snapshot“ |

Ein **Schild**-Abzeichen bedeutet, dass der Gast von der Hochverfügbarkeit verwaltet wird. Eine rote Plakette „Speicher fast voll“ erscheint, wenn ein Speicher `thresholds.disk.critical` überschreitet (standardmäßig 90 %).

## Netzwerk ein und aus

Die Integration stellt pro VM und Container zwei Sensoren bereit, **„Network in“** und **„Network out“**. Sie sind **standardmäßig deaktiviert** und sind **kumulative Bytezähler**, keine Raten.

- Im Modus `rate` (Standard) berechnet die Karte den Durchsatz zwischen zwei Messungen. Beim Laden liest sie die letzten Messungen aus dem Verlauf, um sofort eine Rate zu zeigen.
- Im Modus `total` zeigt sie die Datenmenge seit dem Start des Gastes (z. B. „12,0 GB“).
- `network_unit: bits` rechnet die Raten in Bits pro Sekunde um.
- In den Details eines Gastes zeigen zwei Kurven den Durchsatz über `history_hours`, mit dem Spitzenwert.

## ZFS, Ceph, Zertifikat, Abonnement, Replikation und HA

| Information | Entität der Integration | Anzeige |
|---|---|---|
| **ZFS-Pools** | Gerät „ZFS node: pool“ (standardmäßig aktiviert) | Kachel im Speicherabschnitt, roter Rand und Zustand, wenn der Pool nicht `ONLINE` ist; Plakette „ZFS-Pool degradiert“ |
| **Ceph** | „Ceph health“ und „Ceph used percentage“ des Clusters, **standardmäßig deaktiviert** | Kachel „Ceph“; orange (Warnung) oder rote (Fehler) Plakette, fehlerhafte Prüfungen beim Überfahren |
| **Gäste ohne Sicherung** | „Guests without backup“ des Clusters (optionale Cluster-Zugangsdaten der Integration) | Plakette (Liste beim Überfahren) und Abzeichen auf jedem betroffenen Gast |
| **Zertifikat** | „Certificate expires“ des Knotens, **standardmäßig deaktiviert** | Orange Plakette 30 Tage vor Ablauf, rot ab 7 Tagen (`thresholds.certificate`), Aussteller beim Überfahren |
| **Abonnement** | „Subscription“ des Knotens, **standardmäßig deaktiviert** | Rote Plakette, wenn das Abonnement abgelaufen, ungültig oder ausgesetzt ist; Fälligkeit beim Überfahren der Versionsplakette |
| **Replikation** | „Replication failing“ des Knotens, **standardmäßig deaktiviert** | Rote Plakette (Jobs und Fehler beim Überfahren) und Abzeichen auf dem Gast |
| **Hochverfügbarkeit** | „HA armed state“, „HA resources in error“, „CRM master stale“ des Clusters | Plakette, wenn HA unscharf ist, Ressourcen fehlerhaft sind oder der Manager nicht antwortet |

## Sicherungen

Die Integration meldet für jeden Knoten seinen **letzten beendeten Sicherungslauf** („Last backup“, „Backup status“, „Backup duration“, **standardmäßig deaktiviert**) und den **laufenden Lauf** („Backup running“, standardmäßig aktiviert).

| Was | Anzeige |
|---|---|
| Letzter Lauf | In der Leiste des Knotens: „Letzte Sicherung · 14 min · OK“; rot bei Fehler |
| Fehlgeschlagener Lauf | Rote Plakette „Knoten · Sicherung fehlgeschlagen (job errors)“ |
| Zu alter Lauf | Orange Plakette nach 26 h, rot nach 50 h (`thresholds.backup_age`) |
| Laufende Sicherung | Plakette „Sicherung läuft · 3 Gäste · 12 min“ und animiertes Abzeichen auf jedem Gast |
| Abschnitt „Sicherungen“ | Eine Zeile pro Knoten und die Liste der Gäste ohne Sicherung |

### Eine Sicherung von der Karte starten

Mit der Option `backup` starten die Menüs „⋯“ die Sicherung selbst über die Aktion `proxmoxve_custom.backup`, auf dem gewählten Speicher:

```yaml
backup:
  storage: pbs        # ID des Proxmox-Speichers (Rechenzentrum → Speicher)
  mode: snapshot      # snapshot (Standard) | suspend | stop
```

Ein bereits laufender Lauf wird nicht erneut gestartet. Eine Meldung oben auf der Karte zeigt, ob Proxmox die Sicherung angenommen hat oder warum nicht. Der Benutzer der Integration braucht `VM.Backup` auf den Gästen und `Datastore.AllocateSpace` auf dem Speicher.

## Gäste filtern und umbenennen

```yaml
type: custom:proxmox-card
exclude:
  - openwrt        # nach Name (oder Teil des Namens)
  - "120"          # nach ID
guests:
  "104":           # Schlüssel = ID oder exakter Name
    name: Router
    icon: mdi:router-wireless
```

Ein **numerischer** Eintrag trifft die exakte ID, ein **Text** den exakten Namen oder einen Teil davon. `include` und `exclude` gelten überall; sind beide gesetzt, gewinnt `exclude`.

## Karte für einen einzelnen Gast

```yaml
type: custom:proxmox-guest-card
guest: 104            # ID oder Name des Gastes
show_details: true    # Kurven und Warnungen aufgeklappt (Standard)
```

Dieselbe Kachel wie in der Hauptkarte, ohne Kopfzeile oder Abschnitte. Die Anzeigeoptionen der Hauptkarte gelten auch hier.

## Schwellenwerte

| Anzeige | Orange ab | Rot ab |
|---|---|---|
| `cpu` | 70 % | 90 % |
| `memory` | 80 % | 95 % |
| `disk` (Knoten, Gäste, Speicher) | 80 % | 90 % |
| `temperature` (physische Festplatten) | 55 °C | 70 °C |
| `wear` (Verschleiß) | 70 % | 90 % |
| `io` (IO-Delay des Knotens) | 5 % | 15 % |
| `pressure` (Druck des Gastes) | 10 % | 30 % |
| `cpu_temperature` (CPU-Temperatur des Knotens) | 75 °C | 90 °C |
| `forecast` (Tage, bis ein Speicher voll ist; niedriger = schlimmer) | 30 Tage | 7 Tage |
| `backup_age` (Stunden seit der letzten Sicherung eines Knotens) | 26 h | 50 h |
| `snapshot_age` (Tage seit dem ältesten Snapshot eines Gastes) | 14 Tage | 30 Tage |
| `certificate` (Tage bis zum Ablauf des Zertifikats; niedriger = schlimmer) | 30 Tage | 7 Tage |

Es genügt, einzelne Werte zu überschreiben; die anderen behalten ihren Standard.

## Farben und Designs

Die Karte nutzt die Farben des Home-Assistant-Designs. Ein Design kann sie auch nur für diese Karte festlegen:

```yaml
mein_design:
  proxmox-card-accent: "#1e88e5"
  proxmox-card-ok: "#2e7d32"
  proxmox-card-warning: "#f9a825"
  proxmox-card-critical: "#c62828"
  proxmox-card-off: "#9e9e9e"
  proxmox-card-tile: "rgba(127,127,127,.08)"
  proxmox-card-line: "rgba(127,127,127,.15)"
```

## Welche Entitäten werden verwendet?

Die Karte durchläuft die Entitäten der Plattform `proxmoxve_custom`, gruppiert sie nach Gerät und erkennt ihre Rolle am Übersetzungsschlüssel. Die vollständige Tabelle steht in der [englischen README](README.md#which-entities-are-used).

> **Wichtig**: ein Teil der Entitäten der Integration ist **standardmäßig deaktiviert** (Speicher, Schaltflächen usw.). Zeigt eine Anzeige „–“ oder fehlen Schaltflächen, aktiviere die Entität: Einstellungen → Geräte & Dienste → *Proxmox VE Custom* → das Gerät → deaktivierte Entitäten → ⚙ → **Aktivieren**.

## Aktionsschaltflächen

| Schaltfläche | Angezeigt, wenn | Entität |
|---|---|---|
| Starten | der Gast gestoppt ist | „Start“ |
| Herunterfahren | der Gast läuft | „Shutdown“ |
| Neustarten | der Gast läuft | „Reboot“ |
| Erzwungener Stopp | der Gast läuft und es keine „Shutdown“-Schaltfläche gibt | „Stop“ |

**Herunterfahren**, **Neustarten** und **Erzwungener Stopp** brauchen einen **zweiten Klick** innerhalb von 4 Sekunden. Der Benutzer der Integration braucht in Proxmox das Recht `VM.PowerMgmt`.

Die übrigen Aktionen stehen im Menü „⋯“ eines Gastes, eines Knotens oder des Clusters, nur wenn sie im aktuellen Zustand möglich sind und die zugehörige Schaltflächen-Entität existiert (in der Integration **alle standardmäßig deaktiviert**). `show_actions: false` blendet alle Schaltflächen und Menüs aus.

## Fehlerbehebung

| Symptom | Wahrscheinliche Ursache / Lösung |
|---|---|
| „Keine Proxmox-Entitäten gefunden“ | Die Integration Proxmox VE Custom ist nicht installiert oder verfolgt keinen Knoten / Gast |
| Die Karte fehlt in der Kartenauswahl | Ressource nicht hinzugefügt oder Cache: `/local/proxmox-card.js` (Typ Modul) prüfen und Strg+F5 drücken |
| RAM- oder Festplattenanzeige auf „–“ | Entität standardmäßig deaktiviert: aktivieren |
| Keine Schaltflächen | Entitäten `button.*` deaktiviert oder Recht `VM.PowerMgmt` fehlt |
| Keine IP | Sensor „IP address“ fehlt: erfordert den Gast-Agent (VM) oder `VM.Audit` (LXC) |
| Falsch erkannter Sensor | Im visuellen Editor **Diagnose kopieren** klicken, dann ein [Issue eröffnen](https://github.com/aubierr/ha-proxmox-card/issues/new/choose) und einfügen |

## Entwicklung

Das Projekt ist eine einzelne JavaScript-Datei ohne Build-Schritt: [`dist/proxmox-card.js`](dist/proxmox-card.js). Testseite, Prüfungen und Veröffentlichung sind in der [englischen README](README.md#development) beschrieben.

## Danke

- [dougiteixeira/proxmoxve](https://github.com/dougiteixeira/proxmoxve) für die Proxmox-VE-Integration.

## Lizenz

[MIT](LICENSE)
