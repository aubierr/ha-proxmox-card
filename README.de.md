# ha-proxmox-card

[English](README.md) | [Français](README.fr.md) | **Deutsch** | [Nederlands](README.nl.md) | [Polski](README.pl.md) | [Italiano](README.it.md) | [Español](README.es.md) | [Svenska](README.sv.md) | [Dansk](README.da.md) | [Norsk](README.nb.md) | [Português](README.pt.md) | [Português (Brasil)](README.pt-BR.md) | [Čeština](README.cs.md) | [Русский](README.ru.md) | [Українська](README.uk.md) | [简体中文](README.zh-Hans.md)

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://hacs.xyz)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Validate](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml)

Eine Lovelace-Karte für Home Assistant, die deine **Proxmox VE**-Infrastruktur zeigt: Knoten, virtuelle Maschinen (QEMU) und Container (LXC), mit CPU- / RAM- / Festplattenanzeigen und Aktionsschaltflächen.

Sie baut auf der Integration [**Proxmox VE Custom**](https://github.com/dougiteixeira/proxmoxve) von dougiteixeira auf (Domain `proxmoxve_custom` seit 6.0): reines JavaScript, keine Abhängigkeiten (kein Mushroom, card-mod oder button-card), automatisches helles / dunkles Design.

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
- [ZFS, Ceph, Sicherungen, Zertifikat, Abonnement, Replikation und HA](#zfs-ceph-sicherungen-zertifikat-abonnement-replikation-und-ha)
- [Sicherungen](#sicherungen)
- [Gäste filtern und umbenennen](#gäste-filtern-und-umbenennen)
- [Karte für einen einzelnen Gast](#karte-für-einen-einzelnen-gast)
- [Schwellenwerte der Anzeigen](#schwellenwerte-der-anzeigen)
- [Farben und Designs](#farben-und-designs)
- [Welche Entitäten werden verwendet?](#welche-entitäten-werden-verwendet)
- [Aktionsschaltflächen](#aktionsschaltflächen)
- [Fehlerbehebung](#fehlerbehebung)
- [Entwicklung](#entwicklung)
- [Lizenz](#lizenz)

## Funktionen

- **Automatische Erkennung**: keine Entität aufzulisten, die Karte findet jede Entität der Integration `proxmoxve_custom` (oder `proxmoxve` vor Version 6.0 der Integration).
- **Übersicht in der Kopfzeile**: Knoten online, laufende VMs und Container (orange oder rote Plakette, wenn ein Knoten offline ist).
- **Cluster-Übersicht**: ab 2 Knoten eine Kachel „Cluster“ (CPU und RAM gesamt, Knoten online, verlorenes Quorum markiert).
- **Warnungen**: Plaketten unter der Kopfzeile, nur wenn sie zutreffen: verfügbare Updates, laufende Sicherung, fehlgeschlagene Aufgaben, inaktiver Speicher, defekte Festplatte, degradierter ZFS-Pool, Ceph-Warnung oder -Fehler, Gäste ohne Sicherung, bald ablaufendes Zertifikat, ungültiges Abonnement, volllaufender Speicher, Gäste mit altem Snapshot. Beim Überfahren zeigt eine Plakette die Details (letzte fehlgeschlagene Aufgaben, fehlerhafte Ceph-Prüfungen, Aussteller des Zertifikats, Fälligkeit des Abonnements…); ein Klick öffnet die zugehörige Entität.
- **Knoten-Kacheln**: Status, Betriebszeit, Ringanzeigen für CPU / RAM / Festplatte, CPU- und RAM-Verlaufskurven (standardmäßig 24 h, aus dem Verlauf von Home Assistant gelesen), Swap-Balken, dann eine Leiste mit der Systemlast (1 min, plus 5 / 15 min, wenn diese Sensoren aktiviert sind), dem IO-Delay (orange / rot nach `thresholds.io`), der CPU-Temperatur (Hardware-Sensoren, `thresholds.cpu_temperature`) und dem Datum der letzten Sicherung (rot bei Fehler); die Proxmox-Version erscheint als Plakette neben dem Knotennamen, mit der neuen Version, falls eine verfügbar ist.
- **Gästeliste** (VMs und LXC): Status, Name, ID, Knoten (im Cluster), IP-Adresse, Betriebszeit, CPU- / RAM- / Festplattenanzeigen, genutzter Anteil am Host („3,9 % des Hosts“) und Abzeichen (gesperrt, Gast-Agent antwortet nicht, Problem gemeldet, Replikation fehlgeschlagen).
- **Echte Größen**: freier und gesamter Platz der Speicher, belegter / gesamter Arbeitsspeicher und Festplattenplatz der Knoten und Gäste (angezeigt oder beim Überfahren).
- **Druck**: oranges oder rotes Abzeichen bei einem Gast, dessen CPU, Arbeitsspeicher oder IO ausgelastet sind (PSI-Metriken von Proxmox).
- **Snapshots**: Anzahl der Snapshots jedes Gastes und eine Schaltfläche, um einen zu erstellen (mit Bestätigung); die Anzahl wird orange oder rot, wenn der älteste Snapshot zu lange liegen geblieben ist (`thresholds.snapshot_age`), mit einer Warnplakette.
- **Details beim Überfahren**: Offline-Knoten auf der Plakette „online“, alle IP-Adressen eines Gastes nach Schnittstelle, seine Anzahl vCPUs auf der CPU-Anzeige, das Abonnement des Knotens auf der Versionsplakette, der HA-Ressourcenmodus auf der HA-Plakette.
- **Netzwerk pro Gast**: Durchsatz ein und aus (oder die Summe seit dem Start) unter jedem laufenden Gast, in Bytes oder Bits pro Sekunde.
- **Sortierung der Gäste**: in der Konfiguration (Kriterium, Richtung, Gruppierung VM / LXC und Reihenfolge der Gruppen) und mit Schaltflächen auf der Karte (Typ und Knoten zum Gruppieren, dann ID / Name / Status / CPU / RAM; CPU und RAM zeigen die am stärksten ausgelasteten zuerst; ein zweiter Klick auf das aktive Kriterium kehrt die Richtung um). Die mit den Schaltflächen getroffene Auswahl gilt bis zum Neuladen der Seite.
- **Einklappbare Abschnitte**: ein Klick auf den Titel eines Abschnitts klappt ihn ein (im Browser gespeichert); `collapsed` legt den Standard fest.
- **Layout**: Gäste und Festplatten wechseln in 2 Spalten, wenn die Karte breit ist (`guest_columns`), einstellbare Akzentfarbe (`accent`), einstellbare Reihenfolge der Abschnitte (`section_order`).
- **Sicherungen**: Datum, Dauer und Ergebnis der letzten Sicherung jedes Knotens, Warnung, wenn sie zu alt wird (der Zeitplan steht vielleicht still), laufende Sicherung mit ihren Gästen und ihrer Dauer (animiertes Abzeichen auf diesen Gästen), ein Abschnitt „Sicherungen“ und von der Karte gestartete Sicherungen auf dem Speicher deiner Wahl (siehe [Sicherungen](#sicherungen)).
- **Füllprognose**: aus den letzten 7 Tagen Verlauf zeigt jeder Speicher, ZFS-Pool und Ceph, der sich füllt, „voll in ~23 T.“, mit einer Warnplakette, wenn das Datum näher rückt.
- **Suche und Filter „Probleme“**: ab 6 Gästen ein Suchfeld (Name oder ID) und eine Schaltfläche, die nur die Gäste mit einer Warnung behält.
- **Gast-Details**: der Pfeil neben dem Namen klappt seine CPU-, RAM- und Netzwerkkurven (ein / aus, mit dem Spitzenwert des Zeitraums) und seine Warnungen im Klartext auf.
- **Karte für einen Gast** (`custom:proxmox-guest-card`): die Kachel einer VM oder eines Containers, überall platzierbar (siehe unten).
- **Kompaktmodus** (`compact`): Balken statt Ringe, ohne Kurven, für kleine Dashboards.
- **Tastaturbedienung**: Kacheln und Plaketten mit Tab erreichbar und mit Enter zu öffnen; Symbolschaltflächen sind für Screenreader benannt.
- **Leichtgewichtig**: die Karte aktualisiert sich nur, wenn sich einer der angezeigten Werte ändert, nicht bei jedem Ereignis im Haus; die Zuordnung der Entitäten wird zwischengespeichert, bis sich die Registry ändert.
- **Designs**: Farben über ein Home-Assistant-Design einstellbar (siehe [Farben und Designs](#farben-und-designs)).
- **Filter**: nur bestimmte Gäste zeigen (`include`) oder einige ausblenden (`exclude`), sie umbenennen und ihr Symbol ändern (`guests`).
- **Speicher**: Belegung jedes Speichers (lokal, LVM, Freigaben…) und Anzeige aktiv / inaktiv, dazu **ZFS-Pools** (Zustand `ONLINE`, `DEGRADED`…) und **Ceph** (Zustand und Belegung des Clusters).
- **Physische Festplatten**: SMART-Zustand, Temperatur, Verschleiß, Betriebsstunden, Einschaltzyklen (↻) und unsichere Abschaltungen (⚡).
- **Farbige Anzeigen** (Ringe für die Knoten, Verlaufsbalken sonst): grün, orange, rot nach einstellbaren Schwellenwerten.
- **Aktionsschaltflächen**: Starten, Herunterfahren, Neustarten, mit einem zweiten Klick zur Bestätigung riskanter Aktionen; ein Menü „⋯“ für die übrigen Aktionen der Gäste (Pausieren, Fortsetzen, Ruhezustand, Zurücksetzen, Sichern, Entsperren), der Knoten (alle Gäste starten / stoppen / pausieren / sichern, Neustart, Herunterfahren, Wake-on-LAN) und des Clusters (HA scharf / unscharf schalten).
- **Detaildialog**: ein Klick auf einen Knoten oder Gast öffnet den Info-Dialog seiner Entität, oder eine andere Aktion mit `tap_action` (zu einem Dashboard wechseln, eine URL öffnen…). Menüs „⋯“ schließen mit Escape oder einem Klick daneben.
- **Responsiv**: das Layout folgt der Breite der Karte (Container Queries); auf einer schmalen Karte rutschen die Anzeigen der Gäste unter den Namen und die Plaketten der Kopfzeile werden ausgeblendet.
- **Visueller Editor** mit Hilfetexten (wie viele Gäste Schaltflächen haben, wie viele Speicher und Festplatten gefunden wurden, welche Entitäten zu aktivieren sind) und einer Schaltfläche **Diagnose kopieren**; Editor und Karte sind in **20 Sprachen** übersetzt (Englisch, Französisch, Deutsch, Spanisch, Italienisch, Portugiesisch, Niederländisch, Polnisch, Tschechisch, Schwedisch, Dänisch, Norwegisch, Finnisch, Russisch, Ukrainisch, Türkisch, Rumänisch, Ungarisch, Japanisch, Chinesisch), automatisch nach Home Assistant gewählt.
- Berücksichtigt `prefers-reduced-motion`.

## Voraussetzungen

- Ein aktuelles Home Assistant (2024.x oder neuer; die Karte liest die Entitäten- und Geräte-Registry, die dem Frontend bereitgestellt wird).
- Die Integration [Proxmox VE Custom](https://github.com/dougiteixeira/proxmoxve) installiert und eingerichtet, am besten Version 6.0 oder neuer ([zu HACS hinzufügen](https://my.home-assistant.io/redirect/hacs_repository/?owner=dougiteixeira&repository=proxmoxve&category=integration)). Mit der in Home Assistant eingebauten Proxmox-VE-Integration funktioniert die Karte nicht.

### Integration 6.0: Domainwechsel

Seit Version 6.0 heißt die Integration **Proxmox VE Custom** und ihre Domain wechselte von `proxmoxve` zu `proxmoxve_custom` (damit sie neben der eingebauten Proxmox-VE-Integration von Home Assistant bestehen kann, die `proxmoxve` nutzt). Die Karte folgt dem Wechsel von selbst:

- gibt es Entitäten von `proxmoxve_custom`, nutzt die Karte nur diese und ignoriert die der eingebauten Integration, auch wenn beide installiert sind;
- sonst liest sie die Entitäten von `proxmoxve` (Integration 5.x, noch nicht migriert).

An der Konfiguration der Karte ist nichts zu ändern. Die Migration der Integration selbst steht in ihren [Release Notes zu 6.0](https://github.com/dougiteixeira/proxmoxve/releases/tag/6.0.1) (Sicherung, Übergangsversion 6.0.0b0, dann Neuinstallation).

## Installation

### Mit HACS (empfohlen)

Die Karte ist im Standardkatalog von HACS, kein Repository hinzuzufügen:

1. **HACS** öffnen und nach **Proxmox Card** suchen.
2. Öffnen, dann **Herunterladen**.
3. Den Browser neu laden (Strg+F5).

Oder mit einem Klick (erfordert [My Home Assistant](https://my.home-assistant.io), eingerichtet mit der Adresse deiner Instanz):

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

Vollständiges Beispiel:

```yaml
type: custom:proxmox-card
title: Homelab
node: pve                # nur die Geräte behalten, deren Name "pve" enthält
show_nodes: true
show_qemu: true
show_lxc: true
show_stopped: true
show_actions: true
show_ip: true
show_uptime: true
show_badges: true
show_alerts: true
show_storage: true
show_disks: true
show_swap: true
show_load: true
show_version: true
show_sort: true
sort: id                 # id | name | status | cpu | mem
sort_dir: asc            # asc | desc
group_by_type: false     # true = erst VMs, dann LXC (oder umgekehrt mit type_order)
group_by_node: false     # true = Gäste nach Knoten gruppiert (Cluster)
type_order: vm_first     # vm_first | lxc_first
show_cluster: true       # Cluster-Übersicht ab 2 Knoten
show_history: true       # CPU- / RAM-Verlaufskurven der Knoten
history_hours: 24        # Zeitraum: 6, 12, 24, 48 oder 72
show_backup: true        # Datum der letzten Sicherung
show_network: true       # Netzwerk ein / aus jedes Gastes
show_sizes: true         # Größen (frei / gesamt, belegt / gesamt)
show_pressure: true      # Abzeichen für CPU- / Speicher- / IO-Druck
show_snapshots: true     # Anzahl der Snapshots und Schaltfläche "erstellen"
show_host_share: true    # Anteil des Hosts, den jeder Gast nutzt
show_temperature: true   # CPU-Temperatur der Knoten (Hardware-Sensoren)
show_forecast: true      # Füllprognose der Speicher
show_filter_bar: true    # Suche und Filter "Probleme" (ab 6 Gästen)
compact: false           # Kompaktmodus
show_backup_section: true   # Abschnitt "Sicherungen"
backup:                  # von der Karte gestartete Sicherungen (Menüs "⋯")
  storage: pbs           # ID des Proxmox-Speichers
  mode: snapshot         # snapshot | suspend | stop
network_mode: rate       # rate (pro Sekunde) | total (seit dem Start)
network_unit: bytes      # bytes (kB/s, MB/s…) | bits (kbit/s, Mbit/s…)
guest_columns: auto      # auto (2 Spalten, wenn breit) | 1 | 2
collapsed: [disks]       # standardmäßig eingeklappte Abschnitte: nodes, guests, storage, disks
section_order: [guests, nodes]   # diese Abschnitte zuerst, die anderen danach
tap_action:              # Aktion beim Klick auf eine Kachel (Standard: Dialog der Entität)
  action: navigate
  navigation_path: /dashboard-proxmox
accent: "#1e88e5"         # Akzentfarbe (beliebige CSS-Farbe)
exclude: [openwrt, "120"]   # diese Gäste ausblenden (ID oder Name)
# include: [100, docker]    # oder nur diese zeigen
guests:                     # eigener Name und eigenes Symbol (Schlüssel = ID oder Name)
  "104": { name: Router, icon: mdi:router-wireless }
language: de
thresholds:
  cpu:         { warning: 60, critical: 85 }
  memory:      { warning: 80, critical: 95 }
  disk:        { warning: 80, critical: 90 }
  temperature: { warning: 55, critical: 70 }
  wear:        { warning: 70, critical: 90 }
  io:          { warning: 5,  critical: 15 }
  pressure:    { warning: 10, critical: 30 }
  certificate: { warning: 30, critical: 7 }   # Tage vor dem Ablauf
  cpu_temperature: { warning: 75, critical: 90 }   # °C
  forecast:    { warning: 30, critical: 7 }    # Tage, bis ein Speicher voll ist
  backup_age:  { warning: 26, critical: 50 }   # Stunden seit der letzten Sicherung eines Knotens
  snapshot_age: { warning: 14, critical: 30 }  # Tage seit dem ältesten Snapshot eines Gastes
```

| Option | Typ | Standard | Beschreibung |
|---|---|---|---|
| `title` | Text | `Proxmox` | Titel der Karte |
| `node` | Text | *(leer)* | Filter: behält nur die Knoten, VMs und Container, deren Gerätename (oder der des übergeordneten Geräts) diesen Text enthält, ohne Groß-/Kleinschreibung |
| `show_nodes` | Boolesch | `true` | Knoten-Kacheln anzeigen |
| `show_qemu` | Boolesch | `true` | Virtuelle Maschinen anzeigen |
| `show_lxc` | Boolesch | `true` | LXC-Container anzeigen |
| `show_stopped` | Boolesch | `true` | Auch gestoppte Gäste anzeigen (abgeblendet) |
| `show_actions` | Boolesch | `true` | Aktionsschaltflächen anzeigen |
| `show_ip` | Boolesch | `true` | IP-Adresse des Gastes anzeigen |
| `show_uptime` | Boolesch | `true` | Betriebszeit laufender Gäste anzeigen |
| `show_badges` | Boolesch | `true` | Abzeichen der Gäste: gesperrt, Gast-Agent antwortet nicht, Problem gemeldet |
| `show_alerts` | Boolesch | `true` | Warnplaketten (Updates, Sicherung, fehlgeschlagene Aufgaben, inaktiver Speicher, defekte Festplatte, ZFS, Ceph, Gäste ohne Sicherung, Zertifikat, Abonnement, Prognose) |
| `show_storage` | Boolesch | `true` | Abschnitt Speicher (mit ZFS-Pools und Ceph) |
| `show_disks` | Boolesch | `true` | Abschnitt physische Festplatten (SMART) |
| `show_swap` | Boolesch | `true` | Swap-Anzeige auf den Knoten |
| `show_load` | Boolesch | `true` | Systemlast und IO-Delay auf den Knoten |
| `show_version` | Boolesch | `true` | Proxmox-VE-Version auf den Knoten, mit der neuen Version, falls verfügbar („PVE 9.2.26 → 9.2.27“) |
| `show_sort` | Boolesch | `true` | Sortierschaltflächen im Kopf des Gästeabschnitts |
| `sort` | Text | `id` | Sortierung der Gäste: `id`, `name`, `status` (laufende zuerst), `cpu` oder `mem` (am stärksten ausgelastete zuerst, gestoppte zuletzt) |
| `sort_dir` | Text | `asc` | Richtung: `asc` (aufsteigend, von oben nach unten ↓) oder `desc` (absteigend ↑) |
| `group_by_node` | Boolesch | `false` | Gäste nach Knoten gruppieren, mit einer Überschrift pro Knoten (Cluster ab 2 Knoten). Ohne Gruppierung steht der Knoten in der Detailzeile jedes Gastes |
| `group_by_type` | Boolesch | `false` | VMs und LXC-Container gruppieren; die Sortierung gilt innerhalb jeder Gruppe |
| `type_order` | Text | `vm_first` | Reihenfolge der Gruppen: `vm_first` (erst VMs, dann LXC) oder `lxc_first` |
| `show_cluster` | Boolesch | `true` | Kachel mit der Cluster-Übersicht (ab 2 Knoten) |
| `show_history` | Boolesch | `true` | CPU- und RAM-Verlaufskurven auf den Knoten (und in den Details eines Gastes) |
| `history_hours` | Zahl | `24` | Zeitraum der Kurven in Stunden: `6`, `12`, `24`, `48` oder `72` |
| `show_backup` | Boolesch | `true` | Datum der letzten Sicherung des Knotens (Entität „Last backup“, in der Integration standardmäßig deaktiviert) |
| `show_network` | Boolesch | `true` | Netzwerk ein und aus unter jedem laufenden Gast (Entitäten „Network in / out“, standardmäßig deaktiviert) |
| `network_mode` | Text | `rate` | `rate`: Durchsatz pro Sekunde, von der Karte berechnet; `total`: Datenmenge seit dem Start des Gastes |
| `network_unit` | Text | `bytes` | Einheit des Durchsatzes: `bytes` (kB/s, MB/s…) oder `bits` (kbit/s, Mbit/s…) |
| `show_sizes` | Boolesch | `true` | Echte Größen: „660 GB frei / 2,00 TB“ auf den Speichern, „19,5 / 32 GB“ unter den Anzeigen der Knoten und Gäste |
| `show_pressure` | Boolesch | `true` | Druck-Abzeichen (CPU, Speicher oder IO) bei Gästen über `thresholds.pressure` |
| `show_snapshots` | Boolesch | `true` | Anzahl der Snapshots des Gastes und Schaltfläche „Snapshot erstellen“ (zweiter Klick zur Bestätigung); Alter des ältesten Snapshots und Warnung nach `thresholds.snapshot_age` |
| `show_forecast` | Boolesch | `true` | Füllprognose der Speicher, ZFS-Pools und Ceph: Steigung der Belegung über 7 Tage Verlauf, angezeigt, wenn der Speicher innerhalb eines Jahres voll wäre. Warnplakette nach `thresholds.forecast` |
| `show_filter_bar` | Boolesch | `true` | Suchfeld (Name oder ID) und Schaltfläche „Probleme“ über den Gästen, ab 6 Gästen. Escape leert die Suche |
| `show_backup_section` | Boolesch | `true` | Abschnitt „Sicherungen“: letzter Lauf jedes Knotens, laufende Sicherung, Gäste ohne Sicherung (erfordert `show_backup`) |
| `backup` | Objekt | *(leer)* | `storage` (ID des Proxmox-Speichers) und `mode` (`snapshot`, `suspend`, `stop`): „Jetzt sichern“ und „Alle Gäste sichern“ nutzen dann die Aktion `proxmoxve_custom.backup` der Integration auf diesem Speicher, siehe [Sicherungen](#sicherungen) |
| `compact` | Boolesch | `false` | Kompaktmodus: Balken statt Ringe auf den Knoten, ohne Kurven oder Nebenzeilen (Netzwerk, Größen, Anteil am Host) |
| `show_temperature` | Boolesch | `true` | CPU-Temperatur des Knotens in der Leiste Last / IO-Delay; die übrigen Temperatursensoren beim Überfahren. Erfordert die Hardware-Sensoren der Integration (PVE-mods und lm-sensors auf dem Host) |
| `show_host_share` | Boolesch | `true` | Anteil von CPU und RAM des Hosts, den jeder Gast nutzt, unter seinen Anzeigen (Entitäten „CPU used of host“ und „Memory used of host“, standardmäßig deaktiviert) |
| `guest_columns` | Text | `auto` | Spalten der Gäste- und Festplattenlisten: `auto` (2 Spalten, wenn die Karte mindestens 900 px breit ist), `1` oder `2` |
| `collapsed` | Liste | *(leer)* | Standardmäßig eingeklappte Abschnitte: `nodes`, `guests`, `storage`, `disks` |
| `section_order` | Liste | *(leer)* | Reihenfolge der Abschnitte: die genannten zuerst, die anderen danach in der Standardreihenfolge (Knoten, Gäste, Speicher, Festplatten). Zum Ausblenden eines Abschnitts `show_*` verwenden |
| `tap_action` | Aktion | Dialog der Entität | Aktion beim Klick auf eine Kachel (Knoten, Gast, Speicher, Festplatte): eine Standardaktion von Home Assistant (`navigate`, `url`, `perform-action`, `none`…). Plaketten (Warnungen, Version, HA) öffnen immer ihre Entität |
| `accent` | Text oder RGB | Proxmox-Orange | Akzentfarbe: eine CSS-Farbe (`"#1e88e5"`, `teal`…) oder die Liste `[r, g, b]` der Farbauswahl |
| `include` | Liste | *(leer)* | Nur diese Gäste zeigen (ID oder Name). Leer = alle |
| `exclude` | Liste | *(leer)* | Diese Gäste ausblenden (ID oder Name) |
| `guests` | Objekt | *(leer)* | Eigener Name (`name`) und eigenes Symbol (`icon`) pro Gast, siehe unten; auch im visuellen Editor („Namen und Symbole der Gäste“) |
| `thresholds` | Objekt | siehe unten | Schwellenwerte `warning` / `critical` pro Anzeige, auch im visuellen Editor („Schwellenwerte“) |
| `language` | Text | `auto` | `auto` (Sprache von Home Assistant) oder ein Code: `en`, `fr`, `de`, `es`, `it`, `pt`, `nl`, `pl`, `cs`, `sv`, `da`, `nb`, `fi`, `ru`, `uk`, `tr`, `ro`, `hu`, `ja`, `zh` |

## Verlauf, Sicherung und Cluster

- **Verlaufskurven**: die Karte fragt den Verlauf von Home Assistant (*recorder*) für die CPU- und RAM-Entitäten jedes Knotens ab und aktualisiert alle 5 Minuten. Sind diese Entitäten vom Recorder ausgeschlossen, erscheinen keine Kurven; `show_history: false` entfernt sie.
- **Letzte Sicherung**: kommt von der Entität „Last backup“ des Knotens, in der Integration **standardmäßig deaktiviert** (Einstellungen → Geräte & Dienste → der Knoten → deaktivierte Entitäten). Aktiviere auch „Backup status“, um bei einem Fehler gewarnt zu werden. Der Editor weist darauf hin, wenn die Entität fehlt.
- **Cluster**: die Kachel erscheint, wenn der Cluster mindestens 2 Knoten hat, aus den Entitäten des Geräts „Proxmox Cluster“; ein verlorenes Quorum wird markiert.

## Größen, Druck und Snapshots

Diese Werte kommen von Entitäten, die die Integration **standardmäßig deaktiviert** (Einstellungen → Geräte & Dienste → das Gerät → deaktivierte Entitäten). Der Editor zeigt unter jeder Option an, wenn sie fehlen.

| Information | Zu aktivierende Entitäten | Hinweise |
|---|---|---|
| Freier und gesamter Platz eines **Speichers** | „Disk total“ und „Disk free“ des Speichers | Ohne sie nur der Prozentwert. Geteilte Speicher erhalten ein Symbol, ein in Proxmox deaktivierter Speicher wird abgeblendet |
| Arbeitsspeicher und Festplatte eines **Knotens oder Gastes** | „Memory used“ + „Memory free“ (oder „Memory total“), „Disk total“ | Die fehlende Summe wird aus den anderen Werten abgeleitet |
| **Druck** eines Gastes | „CPU pressure“, „IO pressure“, „Memory pressure“ | Proxmox 9 oder neuer. Anteil der Zeit, in der Aufgaben auf CPU, IO oder Arbeitsspeicher warteten: ein Gast kann bei 20 % CPU ausgelastet sein |
| **Snapshots** | „Snapshots“ (Anzahl, in der Integration **standardmäßig deaktiviert**) und „Create snapshot“ (Schaltfläche) | Die Schaltfläche fragt nach Bestätigung und hängt von `show_actions` ab. Ab Integration 6.0.5 erscheint beim Überfahren das Alter des ältesten Snapshots; orange nach 14 Tagen, rot nach 30 (`thresholds.snapshot_age`), mit einer Plakette „Gäste mit altem Snapshot“ |

Ein **Schild**-Abzeichen auf einem Gast bedeutet, dass er von der Hochverfügbarkeit verwaltet wird („HA managed“). Eine rote Plakette „Speicher fast voll“ erscheint oben auf der Karte, wenn ein Speicher `thresholds.disk.critical` überschreitet (standardmäßig 90 %).

## Netzwerk ein und aus

Die Integration stellt pro VM und Container zwei Sensoren bereit, **„Network in“** und **„Network out“**. Sie sind **standardmäßig deaktiviert** (Einstellungen → Geräte & Dienste → der Gast → deaktivierte Entitäten) und sind **kumulative Bytezähler**, keine Raten.

- Im Modus `rate` (Standard) berechnet die Karte den Durchsatz zwischen zwei aufeinanderfolgenden Messungen. Beim Laden liest sie die letzten Messungen aus dem Verlauf von Home Assistant, um sofort eine Rate zu zeigen; ohne Verlauf erscheint die Rate nach zwei Abfragen der Integration. Ein zurückgesetzter Zähler (Gast neu gestartet) zeigt einmal „–“.
- Im Modus `total` zeigt sie die Datenmenge seit dem Start des Gastes (zum Beispiel „12,0 GB“).
- `network_unit: bits` rechnet die Raten in Bits pro Sekunde um (praktisch zum Vergleich mit einer Leitungsgeschwindigkeit).
- Die Zeile erscheint nur bei laufenden Gästen, deren Sensoren aktiviert sind; der Editor weist darauf hin, wenn kein Gast sie hat. `show_network: false` entfernt sie.
- In den Details eines Gastes (Pfeil neben dem Namen) zeigen zwei Kurven den Durchsatz ein und aus über `history_hours`, mit dem Spitzenwert des Zeitraums.

## ZFS, Ceph, Sicherungen, Zertifikat, Abonnement, Replikation und HA

| Information | Entität der Integration | Anzeige |
|---|---|---|
| **ZFS-Pools** | Gerät „ZFS node: pool“ (Zustand und Belegung, standardmäßig aktiviert) | Kachel im Abschnitt Speicher, roter Rand und Zustand (`DEGRADED`, `FAULTED`…), wenn der Pool nicht `ONLINE` ist; Plakette „ZFS-Pool degradiert“ |
| **Ceph** | „Ceph health“ und „Ceph used percentage“ (+ „Ceph used“ / „Ceph total“ für Größen) des Clusters, **standardmäßig deaktiviert** | Kachel „Ceph“ im Abschnitt Speicher; orange (Warnung) oder rote (Fehler) Plakette |
| **Gäste ohne Sicherung** | „Guests without backup“ des Clusters (erfordert die optionalen Cluster-Zugangsdaten der Integration) | Plakette „2 Gäste ohne Sicherung“ (Liste beim Überfahren) und Abzeichen auf jedem betroffenen Gast; `include` / `exclude` gelten, `show_backup: false` entfernt beides |
| **Zertifikat** | „Certificate expires“ des Knotens, **standardmäßig deaktiviert** | Orange Plakette 30 Tage vor Ablauf, rot ab 7 Tagen oder nach Ablauf (`thresholds.certificate`) |
| **Abonnement** | „Subscription“ des Knotens, **standardmäßig deaktiviert** | Rote Plakette, wenn das Abonnement abgelaufen, ungültig oder ausgesetzt ist (nichts ohne Abonnement) |
| **Replikation** | „Replication failing“ des Knotens, **standardmäßig deaktiviert** | Rote Plakette „Replikation fehlgeschlagen“ (Jobs und Fehler beim Überfahren) und Abzeichen auf dem betroffenen Gast |
| **Hochverfügbarkeit** | „HA armed state“, „HA resources in error“, „CRM master stale“ des Clusters (optionale Cluster-Zugangsdaten) | Plakette, wenn HA unscharf ist, wenn Ressourcen fehlerhaft sind oder wenn der Manager nicht mehr antwortet; HA-Zustand auf der Cluster-Kachel |

Das Präfix „Knoten ·“ wird den Plaketten für Zertifikat, Abonnement und Replikation vorangestellt, wenn es mehrere Knoten gibt. Plaketten hängen von `show_alerts` ab, Kacheln von `show_storage`.

## Sicherungen

Die Integration meldet für jeden Knoten seinen **letzten beendeten Sicherungslauf** (Entitäten „Last backup“, „Backup status“ und „Backup duration“, **standardmäßig deaktiviert**) und den **laufenden Lauf** („Backup running“, standardmäßig aktiviert). Die Karte nutzt sie so:

| Was | Anzeige |
|---|---|
| Letzter Lauf | In der Leiste des Knotens: „Letzte Sicherung · 14 min · OK“; beim Überfahren das Ergebnis von Proxmox, die Gäste des Laufs und der Benutzer. Rot, wenn der Lauf fehlgeschlagen ist |
| Fehlgeschlagener Lauf | Rote Plakette „Knoten · Sicherung fehlgeschlagen (job errors)“ |
| Zu alter letzter Lauf | Orange Plakette nach 26 h, rot nach 50 h („letzte Sicherung vor 3 T. 2 h“, `thresholds.backup_age`): ein still stehender Zeitplan fällt hier auf |
| Laufende Sicherung | Plakette „Sicherung läuft · 3 Gäste · 12 min“ und animiertes Abzeichen auf jedem gesicherten Gast |
| Von keinem Job erfasste Gäste | Plakette und Abzeichen „2 Gäste ohne Sicherung“ (optionale Cluster-Zugangsdaten der Integration) |
| Abschnitt „Sicherungen“ | Eine Zeile pro Knoten (Alter, Dauer, Gäste, Ergebnis oder laufende Sicherung) und die Liste der Gäste ohne Sicherung. Die Position wird mit `section_order` festgelegt; `show_backup_section: false` entfernt ihn |

### Eine Sicherung von der Karte starten

Die Schaltflächen „Back up now“ und „Back up all“ der Integration funktionieren nur, wenn in den Optionen der Integration ein Sicherungsspeicher gewählt ist. Mit der Option `backup` der Karte starten die Menüs „⋯“ die Sicherung selbst über die Aktion `proxmoxve_custom.backup` der Integration, auf dem Speicher deiner Wahl:

```yaml
backup:
  storage: pbs        # ID des Proxmox-Speichers (Rechenzentrum → Speicher)
  mode: snapshot      # snapshot (Standard, ohne Unterbrechung) | suspend | stop
```

Ein bereits laufender Lauf wird nicht erneut gestartet (`skip_if_running`). Eine Meldung oben auf der Karte zeigt, ob Proxmox die Sicherung angenommen hat oder warum es sie abgelehnt hat (fehlendes Recht, unbekannter Speicher…). Der Benutzer der Integration braucht `VM.Backup` auf den Gästen und `Datastore.AllocateSpace` auf dem Speicher. Auch im visuellen Editor („Von der Karte gestartete Sicherungen“).

> Die Integration kennt nur den **letzten** Lauf jedes Knotens, kein Datum pro Gast: ein Gast, der nicht Teil dieses Laufs war, hat kein verlässliches Datum, also zeigt die Karte lieber keines als ein falsches.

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
  docker:
    icon: mdi:docker
```

- Ein **numerischer** Eintrag trifft die exakte ID; ein **Text**-Eintrag trifft den exakten Namen oder einen Teil davon (ohne Groß-/Kleinschreibung).
- `include` und `exclude` gelten überall: Liste, Zähler der Kopfzeile und Sortierung. Sind beide gesetzt, gewinnt `exclude`.
- `include` und `exclude` gibt es auch im visuellen Editor („Filter“). Namen und Symbole (`guests`) stehen im Editor im Abschnitt „Namen und Symbole der Gäste“ (eine Zeile pro erkanntem Gast, Schlüssel = ID) oder in YAML.
- Die Sortierung nach Name nutzt den angezeigten, also den eigenen Namen.

## Karte für einen einzelnen Gast

Um eine einzelne VM oder einen Container an anderer Stelle eines Dashboards zu zeigen, füge „Proxmox Guest Card“ aus der Kartenauswahl hinzu, oder in YAML:

```yaml
type: custom:proxmox-guest-card
guest: 104            # ID oder Name des Gastes
show_details: true    # CPU- / RAM- / Netzwerkkurven und Warnungen aufgeklappt (Standard)
```

Es ist dieselbe Kachel wie in der Hauptkarte (Anzeigen, Netzwerk, Abzeichen, Schaltflächen und Menü „⋯“), ohne Kopfzeile oder Abschnitte. Die Anzeigeoptionen der Hauptkarte gelten (`show_actions`, `show_history`, `show_network`, `show_ip`, `show_badges`, `show_snapshots`, `show_host_share`, `tap_action`, `thresholds`, `language`…), und der visuelle Editor listet die erkannten Gäste auf.

## Schwellenwerte der Anzeigen

| Anzeige | Orange ab | Rot ab |
|---|---|---|
| `cpu` | 70 % | 90 % |
| `memory` | 80 % | 95 % |
| `disk` (Knoten, Gäste, Speicher) | 80 % | 90 % |
| `temperature` (physische Festplatten) | 55 °C | 70 °C |
| `wear` (Verschleiß der Festplatten) | 70 % | 90 % |
| `io` (IO-Delay des Knotens) | 5 % | 15 % |
| `pressure` (Druck des Gastes, in %) | 10 % | 30 % |
| `cpu_temperature` (CPU-Temperatur des Knotens) | 75 °C | 90 °C |
| `forecast` (Tage, bis ein Speicher im Tempo der letzten 7 Tage voll ist; niedriger = schlimmer) | 30 Tage | 7 Tage |
| `backup_age` (Stunden seit der letzten beendeten Sicherung eines Knotens) | 26 h | 50 h |
| `snapshot_age` (Tage seit dem ältesten Snapshot eines Gastes) | 14 Tage | 30 Tage |
| `certificate` (Tage bis zum Ablauf des Zertifikats eines Knotens; niedriger = schlimmer) | 30 Tage | 7 Tage (auch rot nach Ablauf) |

Es genügt, einzelne Werte zu überschreiben; die anderen behalten ihren Standard.

## Farben und Designs

Die Karte nutzt die Farben des Home-Assistant-Designs (`--success-color`, `--warning-color`, `--error-color`…). Ein Design kann sie auch nur für diese Karte festlegen:

```yaml
# in einem Design (themes.yaml)
mein_design:
  proxmox-card-accent: "#1e88e5"     # Akzentfarbe (die Option accent: der Karte hat Vorrang)
  proxmox-card-ok: "#2e7d32"         # grün: online, normale Anzeigen
  proxmox-card-warning: "#f9a825"    # orange
  proxmox-card-critical: "#c62828"   # rot
  proxmox-card-off: "#9e9e9e"        # gestoppt, unbekannt
  proxmox-card-tile: "rgba(127,127,127,.08)"   # Hintergrund der Kacheln
  proxmox-card-line: "rgba(127,127,127,.15)"   # Linien und Ränder
```

In einem Design wird jeder Name zur CSS-Variablen `--proxmox-card-…`. Ohne Design lassen sich diese Variablen auch mit card-mod setzen, nötig ist das aber nicht.

## Welche Entitäten werden verwendet?

Die Karte durchläuft die Entitäten der Plattform `proxmoxve_custom`, gruppiert sie nach Gerät und erkennt dann ihre Rolle an ihrem Übersetzungsschlüssel oder ihrer ID:

| Gerät | Gelesene Rollen |
|---|---|
| **Knoten** | Status, CPU, Arbeitsspeicher (% oder belegt / gesamt), Festplatte (% oder belegt / gesamt), Swap, Betriebszeit, Last 1 / 5 / 15 min, IO-Delay, Temperaturen (Hardware-Sensoren, ohne Übersetzungsschlüssel), Version, Replikation fehlgeschlagen, Schaltflächen „⋯“ (start_all, stop_all, suspend_all, backup_all, reboot, shutdown, wakeonlan), Ablauf des Zertifikats, Abonnement, verfügbares Update und Anzahl der Updates, Update-Entität (`update`, neue Proxmox-VE-Version), laufende Sicherung, fehlgeschlagene Aufgaben |
| **VM (QEMU)** und **Container (LXC)** | Status (detailliert, wenn der rohe „Status“ existiert), aktueller Knoten, CPU, Arbeitsspeicher, Festplatte, IP-Adresse, Betriebszeit, gesperrt, Gast-Agent, Zustand, Anteil am Host (CPU / Speicher), Schaltflächen Start / Shutdown / Reboot / Stop / Snapshot und die des Menüs „⋯“ (suspend, resume, hibernate, reset, backup, unlock) |
| **Speicher** (`Storage node/name`) | belegte Festplatte (%), Speicher aktiv |
| **Physische Festplatte** (`Disk node: model`) | Zustand, Temperatur, Verschleiß (oder verbleibende Lebensdauer), Betriebsstunden, Einschaltzyklen, unsichere Abschaltungen |
| **ZFS-Pool** (`ZFS node: pool`) | Zustand, Belegung (%), Größe, belegt |
| **Proxmox Cluster** | CPU, Arbeitsspeicher, Quorum, Zustand und Belegung von Ceph, Gäste ohne Sicherung, HA-Zustand (scharf / unscharf), HA-Ressourcen im Fehler, HA-Manager antwortet nicht, Schaltflächen HA scharf / unscharf |

Der Gerätetyp ergibt sich aus Name und Modell (`Node …`, `QEMU … (109)`, `LXC … (516)`, `Storage …`, `Disk …`, `ZFS …`). Die Zahl in Klammern wird zur angezeigten VMID.

> **Wichtig**: ein Teil der Entitäten der Integration ist **standardmäßig deaktiviert** (Arbeitsspeicher, Schaltflächen usw.). Zeigt eine Anzeige „–“ oder fehlen Schaltflächen, aktiviere die Entität: Einstellungen → Geräte & Dienste → *Proxmox VE Custom* → das Gerät → deaktivierte Entitäten → ⚙ → **Aktivieren**, und lade die Integration bei Bedarf neu.

## Aktionsschaltflächen

| Schaltfläche | Angezeigt, wenn | Verwendete Entität |
|---|---|---|
| Starten | der Gast gestoppt ist | Schaltfläche „Start“ |
| Herunterfahren | der Gast läuft | Schaltfläche „Shutdown“ |
| Neustarten | der Gast läuft | Schaltfläche „Reboot“ |
| Erzwungener Stopp | der Gast läuft und es keine Schaltfläche „Shutdown“ gibt | Schaltfläche „Stop“ |

**Herunterfahren**, **Neustarten** und **Erzwungener Stopp** brauchen einen **zweiten Klick** innerhalb von 4 Sekunden (die Schaltfläche wird rot). **Starten** wird sofort ausgeführt.

Auf Proxmox-Seite braucht der Benutzer der Integration das Recht `VM.PowerMgmt`; ohne es legt die Integration die Schaltflächen nicht an.

### Menü „⋯“

Die übrigen Aktionen stehen in einem Menü „⋯“, rechts neben den Schaltflächen eines Gastes und oben rechts auf der Kachel eines Knotens oder des Clusters. Das Menü bietet nur an, was im aktuellen Zustand möglich ist, und nur wenn die zugehörige Schaltflächen-Entität existiert (in der Integration **alle standardmäßig deaktiviert**). Es ist immer nur ein Menü offen; es schließt nach einer Aktion.

| Wo | Aktion | Angezeigt, wenn | Bestätigung |
|---|---|---|---|
| Gast | Fortsetzen | der Gast pausiert oder angehalten ist | nein |
| Gast | Pausieren, Zurücksetzen | der Gast läuft | ja |
| Gast (VM) | Ruhezustand | die VM läuft | ja |
| Gast | Jetzt sichern | immer | ja |
| Gast | Entsperren | der Gast gesperrt ist | ja |
| Knoten | Wake-on-LAN | der Knoten offline ist | nein |
| Knoten | Alle Gäste starten / stoppen / pausieren / sichern, Knoten neu starten, Knoten herunterfahren | der Knoten online ist | ja |
| Cluster | HA scharf / unscharf schalten | je nach HA-Zustand | ja |

Um alle Schaltflächen und Menüs auszublenden: `show_actions: false`.

> Abschnitte und Informationen ohne zugehörige Entität (zum Beispiel keine SMART-Festplatten, kein Gast-Agent) erscheinen einfach nicht.

## Fehlerbehebung

| Symptom | Wahrscheinliche Ursache / Lösung |
|---|---|
| „Keine Proxmox-Entitäten gefunden“ | Die Integration Proxmox VE Custom ist nicht installiert, oder in ihren Optionen wird kein Knoten / Gast verfolgt. Mit nur der eingebauten Proxmox-VE-Integration von Home Assistant findet die Karte nichts Brauchbares |
| Die Karte fehlt in der Kartenauswahl | Ressource nicht hinzugefügt oder Cache: `/local/proxmox-card.js` (Typ Modul) prüfen und Strg+F5 drücken |
| RAM- oder Festplattenanzeige auf „–“ | Entität für Arbeitsspeicher / Festplatte standardmäßig deaktiviert: aktivieren (siehe oben). Ein gestoppter Container meldet seine Festplatte als „unbekannt“ |
| Keine Schaltflächen | Entitäten `button.*` deaktiviert, oder das Recht `VM.PowerMgmt` fehlt in Proxmox. Der visuelle Editor zeigt es unter der Option „Ein-/Aus-Schaltflächen“ an („6 von 6 Gästen haben Ein-/Aus-Schaltflächen…“ oder „Keine Ein-/Aus-Schaltfläche gefunden…“) |
| Ein Gast fehlt | Vorlagen werden nie verfolgt; auch `node` und `show_stopped` prüfen |
| Keine IP angezeigt | Sensor „IP address“ fehlt: erfordert den Gast-Agent (VM) oder `VM.Audit` (LXC) |
| Falscher Sensor erkannt, fehlende Information | Im visuellen Editor der Karte **Diagnose kopieren** klicken (ganz unten), dann ein [Issue eröffnen](https://github.com/aubierr/ha-proxmox-card/issues/new/choose) und einfügen: es listet, was die Karte erkannt hat (Geräte, Rollen, ignorierte Entitäten) und die Versionen. Es enthält deine Entitäts-IDs: vor dem Senden durchlesen |

## Entwicklung

Das Projekt ist eine einzelne JavaScript-Datei ohne Build-Schritt: [`dist/proxmox-card.js`](dist/proxmox-card.js).

Eine Testseite mit einem nachgebildeten `hass`-Objekt liegt in [`test/`](test/index.html). ES-Module laden nicht über `file://`, daher ist ein kleiner Server nötig:

```bash
python -m http.server 8765
# dann http://localhost:8765/test/index.html öffnen
```

Parameter der Testseite: `?lang=en` (Sprache), `?theme=dark`, `?w=560` (Breite der Karte in px), `?single=1` (eine einzelne Karte), `?shot=1` (ohne Schaltfläche, für Bildschirmfotos), `?cfg={…}` (JSON, das der Konfiguration hinzugefügt wird), `?guest=104` (Karte für einen Gast), `?calm=1` (keine Warnung), `?legacy=1` (alte Domain). Die Symbole werden aus dem Internet geladen (jsDelivr).

Die Bildschirmfotos der README (`docs/screenshots/`) werden aus dieser Seite mit Edge oder Chrome im Headless-Modus erzeugt:

```bash
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=800,2057 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-light.png "http://localhost:8765/test/index.html?lang=en&single=1&w=760&shot=1"
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=800,2057 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-dark.png "http://localhost:8765/test/index.html?lang=en&single=1&w=760&shot=1&theme=dark"
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=500,1871 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-mobile.png "http://localhost:8765/test/index.html?lang=fr&single=1&w=460&shot=1&theme=dark&cfg=%7B%22node%22%3A%22pve%22%7D"
```

Die Fensterhöhe (`--window-size`) muss der Höhe der Karte folgen: anpassen, wenn die Karte wächst.

Die Online-Demo wird aus derselben Seite gebaut: `node test/demo/build.mjs` schreibt `test/demo/out/` (die Seite mit den nachgebildeten Daten und den eingebetteten Symbolen, dazu eine Kopie der Karte), zum Veröffentlichen als statische Seite.

### Automatische Prüfungen

Der Workflow [`validate.yml`](.github/workflows/validate.yml) läuft bei jedem Push und jede Woche:

- **HACS**: offizielle Prüfung des Repositorys ([hacs/action](https://github.com/hacs/action));
- **JavaScript**: Syntaxprüfung des Moduls;
- **Übersetzungen**: `node test/check-i18n.mjs` prüft, dass die 20 Sprachen der Karte und des Editors vollständig sind, Pluralformen eingeschlossen („1 failed task“, „5 nieudanych zadań“);
- **Hilfsfunktionen**: `node test/check-format.mjs` prüft die Formatierung der Größen, die Netzwerkrate, die Füllprognose und die Netzwerkkurve;
- **DOM**: `node test/check-dom.mjs` prüft die Aktualisierung der Karte an Ort und Stelle (nur Geändertes wird angefasst, der Inhalt der Symbole bleibt erhalten);
- **Entitäten**: `node test/check-roles.mjs` prüft die Rolle, die jeder Entität der Integration zugewiesen wird (120 Übersetzungsschlüssel). Fügt die Integration eine Entität hinzu oder benennt sie um, gehört sie in die Tabelle des Tests;
- **Version**: `node test/check-version.mjs` prüft, dass die Karte (`VERSION`), der erste Eintrag des Changelogs und bei einem Tag der Tag dieselbe Version angeben.

### Eine Version veröffentlichen

1. `VERSION` in [`dist/proxmox-card.js`](dist/proxmox-card.js) aktualisieren und den Eintrag `## x.y.z` oben in [`CHANGELOG.md`](CHANGELOG.md) hinzufügen.
2. Auf `main` pushen, dann den Tag pushen: `git tag vx.y.z && git push origin vx.y.z`.
3. Der Workflow [`release.yml`](.github/workflows/release.yml) führt die Prüfungen erneut aus und veröffentlicht das GitHub-Release mit den Notizen dieser Version aus dem Changelog; HACS bietet es danach an.

Das Changelog ist auf Französisch geschrieben.

## Danke

- [dougiteixeira/proxmoxve](https://github.com/dougiteixeira/proxmoxve) für die Proxmox-VE-Integration.

## Lizenz

[MIT](LICENSE)
