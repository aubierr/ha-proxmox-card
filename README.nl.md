# ha-proxmox-card

[English](README.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | **Nederlands** | [Polski](README.pl.md) | [Italiano](README.it.md) | [Español](README.es.md) | [Svenska](README.sv.md) | [Dansk](README.da.md) | [Norsk](README.nb.md) | [Português](README.pt.md) | [Português (Brasil)](README.pt-BR.md) | [Čeština](README.cs.md) | [Русский](README.ru.md) | [Українська](README.uk.md) | [简体中文](README.zh-Hans.md)

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://hacs.xyz)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Validate](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml)

Een Lovelace-kaart voor Home Assistant die je **Proxmox VE**-infrastructuur toont: nodes, virtuele machines (QEMU) en containers (LXC), met CPU- / RAM- / schijfmeters en actieknoppen.

Ze is gebouwd op de integratie [**Proxmox VE Custom**](https://github.com/dougiteixeira/proxmoxve) van dougiteixeira (domein `proxmoxve_custom` sinds 6.0): puur JavaScript, geen afhankelijkheden (geen Mushroom, card-mod of button-card), automatisch licht / donker thema.

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin) **De kaart openen in HACS**

<p align="center">
  <img src="docs/screenshots/card-light.png" width="48%" alt="Proxmox-kaart, licht thema">
  <img src="docs/screenshots/card-dark.png" width="48%" alt="Proxmox-kaart, donker thema">
</p>
<p align="center">
  <img src="docs/screenshots/card-mobile.png" width="300" alt="Proxmox-kaart op een smal scherm (telefoon), in het Frans">
</p>

## Inhoud

- [Functies](#functies)
- [Vereisten](#vereisten)
- [Installatie](#installatie)
- [Configuratie](#configuratie)
- [Geschiedenis, back-up en cluster](#geschiedenis-back-up-en-cluster)
- [Groottes, druk en snapshots](#groottes-druk-en-snapshots)
- [Netwerk in en uit](#netwerk-in-en-uit)
- [ZFS, Ceph, back-ups, certificaat, abonnement, replicatie en HA](#zfs-ceph-back-ups-certificaat-abonnement-replicatie-en-ha)
- [Back-ups](#back-ups)
- [Gasten filteren en hernoemen](#gasten-filteren-en-hernoemen)
- [Kaart voor één gast](#kaart-voor-één-gast)
- [Drempels van de meters](#drempels-van-de-meters)
- [Kleuren en thema's](#kleuren-en-themas)
- [Welke entiteiten worden gebruikt?](#welke-entiteiten-worden-gebruikt)
- [Actieknoppen](#actieknoppen)
- [Problemen oplossen](#problemen-oplossen)
- [Ontwikkeling](#ontwikkeling)
- [Licentie](#licentie)

## Functies

- **Automatische detectie**: geen entiteiten op te sommen, de kaart vindt elke entiteit van de integratie `proxmoxve_custom` (of `proxmoxve` vóór versie 6.0 van de integratie).
- **Overzichtskop**: nodes online, draaiende VM's en containers (oranje of rode pil wanneer een node offline is).
- **Clusteroverzicht**: vanaf 2 nodes een tegel „Cluster” (totale CPU en RAM, nodes online, verloren quorum gemarkeerd).
- **Waarschuwingen**: pillen onder de kop, alleen wanneer van toepassing: updates beschikbaar, back-up bezig, mislukte taken, inactieve opslag, defecte schijf, gedegradeerde ZFS-pool, Ceph-waarschuwing of -fout, gasten zonder back-up, certificaat dat bijna verloopt, ongeldig abonnement, opslag die volloopt, gasten met een oude snapshot. Met de muis erboven toont een pil de details (recente mislukte taken, falende Ceph-controles, uitgever van het certificaat, vervaldatum van het abonnement…); een klik opent de entiteit erachter.
- **Node-tegels**: status, uptime, ringmeters voor CPU / RAM / schijf, geschiedeniscurves voor CPU en RAM (standaard 24 u, gelezen uit de geschiedenis van Home Assistant), swapbalk, dan een strook met de systeembelasting (1 min, plus 5 / 15 min als die sensoren ingeschakeld zijn), de IO delay (oranje / rood volgens `thresholds.io`), de CPU-temperatuur (hardwaresensoren, `thresholds.cpu_temperature`) en de datum van de laatste back-up (rood als die mislukte); de Proxmox-versie staat als pil naast de naam van de node, met de nieuwe versie wanneer die beschikbaar is.
- **Gastenlijst** (VM's en LXC): status, naam, ID, node (in een cluster), IP-adres, uptime, CPU- / RAM- / schijfmeters, gebruikt aandeel van de host („3,9 % van host”) en badges (vergrendeld, gastagent reageert niet, probleem gemeld, replicatie mislukt).
- **Echte groottes**: vrije en totale ruimte van de opslag, gebruikt / totaal geheugen en schijf van nodes en gasten (getoond, of bij aanwijzen).
- **Druk**: oranje of rode badge op een gast waarvan CPU, geheugen of IO verzadigd zijn (PSI-metingen van Proxmox).
- **Snapshots**: aantal snapshots van elke gast en een knop om er een te maken (met bevestiging); het aantal wordt oranje of rood wanneer de oudste snapshot te lang is blijven liggen (`thresholds.snapshot_age`), met een waarschuwingspil.
- **Details bij aanwijzen**: offline nodes op de pil „online”, alle IP-adressen van een gast per interface, het aantal vCPU's op de CPU-meter, het abonnement van de node op de versiepil, de HA-resourcemodus op de HA-pil.
- **Netwerk per gast**: doorvoer in en uit (of het totaal sinds de start) onder elke draaiende gast, in bytes of bits per seconde.
- **Sortering van gasten**: in de configuratie (criterium, richting, groepering VM / LXC en volgorde van de groepen) en met knoppen op de kaart (Type en Node om te groeperen, dan ID / Naam / Status / CPU / RAM; CPU en RAM zetten de drukste eerst; een tweede klik op het actieve criterium keert de richting om). De keuze met de knoppen geldt tot de pagina opnieuw geladen wordt.
- **Inklapbare secties**: een klik op de titel van een sectie klapt ze in (onthouden in de browser); `collapsed` bepaalt de standaard.
- **Indeling**: gasten en schijven gaan naar 2 kolommen wanneer de kaart breed is (`guest_columns`), instelbare accentkleur (`accent`), instelbare volgorde van de secties (`section_order`).
- **Back-ups**: datum, duur en resultaat van de laatste back-up van elke node, waarschuwing wanneer die te oud wordt (de planning staat misschien stil), back-up bezig met zijn gasten en duur (geanimeerde badge op die gasten), een sectie „Back-ups” en back-ups gestart vanaf de kaart op de opslag van je keuze (zie [Back-ups](#back-ups)).
- **Vulvoorspelling**: uit de laatste 7 dagen geschiedenis toont elke opslag, ZFS-pool en Ceph die volloopt „vol over ~23 d”, met een waarschuwingspil als de datum nadert.
- **Zoeken en filter „Problemen”**: vanaf 6 gasten een zoekveld (naam of ID) en een knop die alleen de gasten met een waarschuwing houdt.
- **Details van een gast**: de pijl naast de naam klapt zijn CPU-, RAM- en netwerkcurves (in / uit, met de piek van de periode) en zijn waarschuwingen in klare taal open.
- **Kaart voor één gast** (`custom:proxmox-guest-card`): de tegel van één VM of container, overal te plaatsen (zie hieronder).
- **Compacte modus** (`compact`): balken in plaats van ringen, zonder curves, voor kleine dashboards.
- **Toetsenbordtoegankelijk**: tegels en pillen bereikbaar met Tab en te openen met Enter; pictogramknoppen hebben een naam voor schermlezers.
- **Licht**: de kaart werkt alleen bij wanneer een van de getoonde waarden verandert, niet bij elke gebeurtenis in huis; de indeling van de entiteiten wordt bewaard tot het register verandert.
- **Thema's**: kleuren instelbaar via een Home Assistant-thema (zie [Kleuren en thema's](#kleuren-en-themas)).
- **Filters**: alleen bepaalde gasten tonen (`include`) of sommige verbergen (`exclude`), ze hernoemen en hun pictogram wijzigen (`guests`).
- **Opslag**: bezetting van elke opslag (lokaal, LVM, shares…) en een indicator actief / inactief, plus **ZFS-pools** (toestand `ONLINE`, `DEGRADED`…) en **Ceph** (gezondheid en bezetting van het cluster).
- **Fysieke schijven**: SMART-gezondheid, temperatuur, slijtage, draaiuren, aan/uit-cycli (↻) en onveilige uitschakelingen (⚡).
- **Gekleurde meters** (ringen voor de nodes, verloopbalken elders): groen, oranje, rood volgens instelbare drempels.
- **Actieknoppen**: starten, afsluiten, herstarten, met een tweede klik om riskante acties te bevestigen; een menu „⋯” voor de overige acties van gasten (pauzeren, hervatten, slaapstand, resetten, back-up maken, ontgrendelen), nodes (alle gasten starten / stoppen / pauzeren / back-uppen, herstarten, afsluiten, Wake-on-LAN) en het cluster (HA in- / uitschakelen).
- **Detailvenster**: een klik op een node of gast opent het meer-info-venster van zijn entiteit, of een andere actie met `tap_action` (naar een dashboard gaan, een URL openen…). Menu's „⋯” sluiten met Escape of een klik ernaast.
- **Responsief**: de indeling volgt de breedte van de kaart (container queries); op een smalle kaart schuiven de meters van de gasten onder de naam en worden de pillen van de kop verborgen.
- **Visuele editor** met hulpteksten (hoeveel gasten knoppen hebben, hoeveel opslag en schijven gevonden zijn, welke entiteiten in te schakelen) en een knop **Diagnose kopiëren**; editor en kaart zijn vertaald in **20 talen** (Engels, Frans, Duits, Spaans, Italiaans, Portugees, Nederlands, Pools, Tsjechisch, Zweeds, Deens, Noors, Fins, Russisch, Oekraïens, Turks, Roemeens, Hongaars, Japans, Chinees), automatisch gekozen volgens Home Assistant.
- Respecteert `prefers-reduced-motion`.

## Vereisten

- Een recente Home Assistant (2024.x of nieuwer; de kaart leest het entiteiten- en apparatenregister dat aan de frontend wordt aangeboden).
- De integratie [Proxmox VE Custom](https://github.com/dougiteixeira/proxmoxve) geïnstalleerd en ingesteld, bij voorkeur versie 6.0 of nieuwer ([toevoegen aan HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=dougiteixeira&repository=proxmoxve&category=integration)). De kaart werkt niet met de ingebouwde Proxmox VE-integratie van Home Assistant.

### Integratie 6.0: domeinwijziging

Sinds versie 6.0 heet de integratie **Proxmox VE Custom** en veranderde het domein van `proxmoxve` naar `proxmoxve_custom` (zodat ze naast de ingebouwde Proxmox VE-integratie van Home Assistant kan bestaan, die `proxmoxve` gebruikt). De kaart volgt de wijziging vanzelf:

- bestaan er entiteiten van `proxmoxve_custom`, dan gebruikt de kaart alleen die en negeert ze die van de ingebouwde integratie, ook als beide geïnstalleerd zijn;
- anders leest ze de entiteiten van `proxmoxve` (integratie 5.x, nog niet gemigreerd).

Aan de configuratie van de kaart hoeft niets te veranderen. De migratie van de integratie zelf staat in haar [release notes van 6.0](https://github.com/dougiteixeira/proxmoxve/releases/tag/6.0.1) (back-up, overgangsversie 6.0.0b0, dan herinstallatie).

## Installatie

### Met HACS (aanbevolen)

De kaart staat in de standaardcatalogus van HACS, geen repository toe te voegen:

1. Open **HACS** en zoek naar **Proxmox Card**.
2. Open haar en klik op **Downloaden**.
3. Herlaad de browser (Ctrl+F5).

Of met één klik (vereist [My Home Assistant](https://my.home-assistant.io), ingesteld met het adres van je instantie):

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin)

<details>
<summary>Kaart niet gevonden bij het zoeken? Voeg haar toe als aangepaste repository</summary>

Met een oudere HACS, of als de catalogus nog niet ververst is:

1. HACS → menu ⋮ → **Aangepaste repositories**.
2. Voeg `https://github.com/aubierr/ha-proxmox-card` toe, type **Dashboard** (Lovelace).
3. Installeer **Proxmox Card** en herlaad de browser (Ctrl+F5).

</details>

### Handmatig

1. Kopieer [`dist/proxmox-card.js`](dist/proxmox-card.js) naar `/config/www/`.
2. Instellingen → Dashboards → ⋮ → **Bronnen** → **Bron toevoegen**:
   - URL: `/local/proxmox-card.js`
   - Type: **JavaScript-module**
3. Herlaad de browser.

## Configuratie

Voeg de kaart toe via de visuele editor („Proxmox Card”) of in YAML:

```yaml
type: custom:proxmox-card
title: Proxmox
```

Volledig voorbeeld:

```yaml
type: custom:proxmox-card
title: Homelab
node: pve                # alleen de apparaten houden waarvan de naam "pve" bevat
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
group_by_type: false     # true = eerst VM's, dan LXC (of omgekeerd met type_order)
group_by_node: false     # true = gasten gegroepeerd per node (clusters)
type_order: vm_first     # vm_first | lxc_first
show_cluster: true       # clusteroverzicht vanaf 2 nodes
show_history: true       # CPU- / RAM-geschiedeniscurves van de nodes
history_hours: 24        # periode: 6, 12, 24, 48 of 72
show_backup: true        # datum van de laatste back-up
show_network: true       # netwerk in / uit van elke gast
show_sizes: true         # groottes (vrij / totaal, gebruikt / totaal)
show_pressure: true      # badge voor CPU- / geheugen- / IO-druk
show_snapshots: true     # aantal snapshots en knop "maken"
show_host_share: true    # aandeel van de host gebruikt door elke gast
show_temperature: true   # CPU-temperatuur van de nodes (hardwaresensoren)
show_forecast: true      # vulvoorspelling van de opslag
show_filter_bar: true    # zoeken en filter "Problemen" (vanaf 6 gasten)
compact: false           # compacte modus
show_backup_section: true   # sectie "Back-ups"
backup:                  # back-ups gestart vanaf de kaart (menu's "⋯")
  storage: pbs           # ID van de Proxmox-opslag
  mode: snapshot         # snapshot | suspend | stop
network_mode: rate       # rate (per seconde) | total (sinds de start)
network_unit: bytes      # bytes (kB/s, MB/s…) | bits (kbit/s, Mbit/s…)
guest_columns: auto      # auto (2 kolommen als breed) | 1 | 2
collapsed: [disks]       # standaard ingeklapte secties: nodes, guests, storage, disks
section_order: [guests, nodes]   # deze secties eerst, de andere erna
tap_action:              # actie bij klik op een tegel (standaard: het venster van de entiteit)
  action: navigate
  navigation_path: /dashboard-proxmox
accent: "#1e88e5"         # accentkleur (elke CSS-kleur)
exclude: [openwrt, "120"]   # deze gasten verbergen (ID of naam)
# include: [100, docker]    # of alleen deze tonen
guests:                     # eigen naam en pictogram (sleutel = ID of naam)
  "104": { name: Router, icon: mdi:router-wireless }
language: nl
thresholds:
  cpu:         { warning: 60, critical: 85 }
  memory:      { warning: 80, critical: 95 }
  disk:        { warning: 80, critical: 90 }
  temperature: { warning: 55, critical: 70 }
  wear:        { warning: 70, critical: 90 }
  io:          { warning: 5,  critical: 15 }
  pressure:    { warning: 10, critical: 30 }
  certificate: { warning: 30, critical: 7 }   # dagen voor het verlopen
  cpu_temperature: { warning: 75, critical: 90 }   # °C
  forecast:    { warning: 30, critical: 7 }    # dagen tot een opslag vol is
  backup_age:  { warning: 26, critical: 50 }   # uren sinds de laatste back-up van een node
  snapshot_age: { warning: 14, critical: 30 }  # dagen sinds de oudste snapshot van een gast
```

| Optie | Type | Standaard | Beschrijving |
|---|---|---|---|
| `title` | tekst | `Proxmox` | Titel van de kaart |
| `node` | tekst | *(leeg)* | Filter: houdt alleen de nodes, VM's en containers waarvan de apparaatnaam (of die van het bovenliggende apparaat) deze tekst bevat, hoofdletterongevoelig |
| `show_nodes` | boolean | `true` | Node-tegels tonen |
| `show_qemu` | boolean | `true` | Virtuele machines tonen |
| `show_lxc` | boolean | `true` | LXC-containers tonen |
| `show_stopped` | boolean | `true` | Ook gestopte gasten tonen (gedimd) |
| `show_actions` | boolean | `true` | Actieknoppen tonen |
| `show_ip` | boolean | `true` | IP-adres van de gast tonen |
| `show_uptime` | boolean | `true` | Uptime van draaiende gasten tonen |
| `show_badges` | boolean | `true` | Badges van gasten: vergrendeld, gastagent reageert niet, probleem gemeld |
| `show_alerts` | boolean | `true` | Waarschuwingspillen (updates, back-up, mislukte taken, inactieve opslag, defecte schijf, ZFS, Ceph, gasten zonder back-up, certificaat, abonnement, voorspelling) |
| `show_storage` | boolean | `true` | Sectie opslag (met ZFS-pools en Ceph) |
| `show_disks` | boolean | `true` | Sectie fysieke schijven (SMART) |
| `show_swap` | boolean | `true` | Swapmeter op de nodes |
| `show_load` | boolean | `true` | Systeembelasting en IO delay op de nodes |
| `show_version` | boolean | `true` | Proxmox VE-versie op de nodes, met de nieuwe versie indien beschikbaar („PVE 9.2.26 → 9.2.27”) |
| `show_sort` | boolean | `true` | Sorteerknoppen in de kop van de gastensectie |
| `sort` | tekst | `id` | Sortering van de gasten: `id`, `name`, `status` (draaiende eerst), `cpu` of `mem` (drukste eerst, gestopte gasten laatst) |
| `sort_dir` | tekst | `asc` | Richting: `asc` (oplopend, van boven naar beneden ↓) of `desc` (aflopend ↑) |
| `group_by_node` | boolean | `false` | Gasten per node groeperen, met een kop per node (clusters vanaf 2 nodes). Zonder groepering staat de node in de detailregel van elke gast |
| `group_by_type` | boolean | `false` | VM's en LXC-containers groeperen; de sortering geldt binnen elke groep |
| `type_order` | tekst | `vm_first` | Volgorde van de groepen: `vm_first` (eerst VM's, dan LXC) of `lxc_first` |
| `show_cluster` | boolean | `true` | Tegel met het clusteroverzicht (vanaf 2 nodes) |
| `show_history` | boolean | `true` | CPU- en RAM-geschiedeniscurves op de nodes (en in de details van een gast) |
| `history_hours` | getal | `24` | Periode van de curves in uren: `6`, `12`, `24`, `48` of `72` |
| `show_backup` | boolean | `true` | Datum van de laatste back-up van de node (entiteit „Last backup”, standaard uitgeschakeld in de integratie) |
| `show_network` | boolean | `true` | Netwerk in en uit onder elke draaiende gast (entiteiten „Network in / out”, standaard uitgeschakeld) |
| `network_mode` | tekst | `rate` | `rate`: doorvoer per seconde, berekend door de kaart; `total`: volume sinds de start van de gast |
| `network_unit` | tekst | `bytes` | Eenheid van de doorvoer: `bytes` (kB/s, MB/s…) of `bits` (kbit/s, Mbit/s…) |
| `show_sizes` | boolean | `true` | Echte groottes: „660 GB vrij / 2,00 TB” op de opslag, „19,5 / 32 GB” onder de meters van nodes en gasten |
| `show_pressure` | boolean | `true` | Drukbadge (CPU, geheugen of IO) op gasten boven `thresholds.pressure` |
| `show_snapshots` | boolean | `true` | Aantal snapshots van de gast en knop „Snapshot maken” (tweede klik om te bevestigen); leeftijd van de oudste snapshot en waarschuwing volgens `thresholds.snapshot_age` |
| `show_forecast` | boolean | `true` | Vulvoorspelling van opslag, ZFS-pools en Ceph: helling van de bezetting over 7 dagen geschiedenis, getoond als de opslag binnen een jaar vol zou zijn. Waarschuwingspil volgens `thresholds.forecast` |
| `show_filter_bar` | boolean | `true` | Zoekveld (naam of ID) en knop „Problemen” boven de gasten, vanaf 6 gasten. Escape wist de zoekopdracht |
| `show_backup_section` | boolean | `true` | Sectie „Back-ups”: laatste taak van elke node, lopende taak, gasten zonder back-up (vereist `show_backup`) |
| `backup` | object | *(leeg)* | `storage` (ID van de Proxmox-opslag) en `mode` (`snapshot`, `suspend`, `stop`): „Nu back-uppen” en „Back-up van alle gasten” gebruiken dan de actie `proxmoxve_custom.backup` van de integratie op deze opslag, zie [Back-ups](#back-ups) |
| `compact` | boolean | `false` | Compacte modus: balken in plaats van ringen op de nodes, zonder curves of secundaire regels (netwerk, groottes, aandeel van de host) |
| `show_temperature` | boolean | `true` | CPU-temperatuur van de node in de strook belasting / IO delay; de andere temperatuursensoren bij aanwijzen. Vereist de hardwaresensoren van de integratie (PVE-mods en lm-sensors op de host) |
| `show_host_share` | boolean | `true` | Aandeel van de CPU en het RAM van de host gebruikt door elke gast, onder zijn meters (entiteiten „CPU used of host” en „Memory used of host”, standaard uitgeschakeld) |
| `guest_columns` | tekst | `auto` | Kolommen van de gasten- en schijvenlijsten: `auto` (2 kolommen als de kaart minstens 900 px breed is), `1` of `2` |
| `collapsed` | lijst | *(leeg)* | Standaard ingeklapte secties: `nodes`, `guests`, `storage`, `disks` |
| `section_order` | lijst | *(leeg)* | Volgorde van de secties: de genoemde eerst, de andere erna in de standaardvolgorde (nodes, gasten, opslag, schijven). Gebruik `show_*` om een sectie te verbergen |
| `tap_action` | actie | venster van de entiteit | Actie bij een klik op een tegel (node, gast, opslag, schijf): een standaardactie van Home Assistant (`navigate`, `url`, `perform-action`, `none`…). Pillen (waarschuwingen, versie, HA) openen altijd hun entiteit |
| `accent` | tekst of RGB | Proxmox-oranje | Accentkleur: een CSS-kleur (`"#1e88e5"`, `teal`…) of de lijst `[r, g, b]` van de kleurkiezer |
| `include` | lijst | *(leeg)* | Alleen deze gasten tonen (ID of naam). Leeg = alle |
| `exclude` | lijst | *(leeg)* | Deze gasten verbergen (ID of naam) |
| `guests` | object | *(leeg)* | Eigen naam (`name`) en pictogram (`icon`) per gast, zie hieronder; ook in de visuele editor („Namen en pictogrammen van gasten”) |
| `thresholds` | object | zie hieronder | Drempels `warning` / `critical` per meter, ook in de visuele editor („Drempels”) |
| `language` | tekst | `auto` | `auto` (taal van Home Assistant) of een code: `en`, `fr`, `de`, `es`, `it`, `pt`, `nl`, `pl`, `cs`, `sv`, `da`, `nb`, `fi`, `ru`, `uk`, `tr`, `ro`, `hu`, `ja`, `zh` |

## Geschiedenis, back-up en cluster

- **Geschiedeniscurves**: de kaart vraagt de geschiedenis van Home Assistant (*recorder*) op voor de CPU- en RAM-entiteiten van elke node en ververst elke 5 minuten. Zijn die entiteiten uitgesloten van de recorder, dan verschijnen de curves niet; `show_history: false` verwijdert ze.
- **Laatste back-up**: komt van de entiteit „Last backup” van de node, **standaard uitgeschakeld** in de integratie (Instellingen → Apparaten & diensten → de node → uitgeschakelde entiteiten). Schakel ook „Backup status” in om bij een fout gewaarschuwd te worden. De editor meldt het wanneer de entiteit ontbreekt.
- **Cluster**: de tegel verschijnt wanneer het cluster minstens 2 nodes heeft, op basis van de entiteiten van het apparaat „Proxmox Cluster”; een verloren quorum wordt gemarkeerd.

## Groottes, druk en snapshots

Deze gegevens komen van entiteiten die de integratie **standaard uitschakelt** (Instellingen → Apparaten & diensten → het apparaat → uitgeschakelde entiteiten). De editor meldt onder elke optie wanneer ze ontbreken.

| Informatie | In te schakelen entiteiten | Opmerkingen |
|---|---|---|
| Vrije en totale ruimte van een **opslag** | „Disk total” en „Disk free” van de opslag | Zonder deze alleen het percentage. Gedeelde opslag krijgt een pictogram, een in Proxmox uitgeschakelde opslag wordt gedimd |
| Geheugen en schijf van een **node of gast** | „Memory used” + „Memory free” (of „Memory total”), „Disk total” | Het ontbrekende totaal wordt afgeleid uit de andere waarden |
| **Druk** van een gast | „CPU pressure”, „IO pressure”, „Memory pressure” | Proxmox 9 of nieuwer. Het aandeel van de tijd dat taken wachtten op CPU, IO of geheugen: een gast kan verzadigd zijn met zijn CPU op 20 % |
| **Snapshots** | „Snapshots” (aantal, **standaard uitgeschakeld** in de integratie) en „Create snapshot” (knop) | De knop vraagt om bevestiging en hangt af van `show_actions`. Met integratie 6.0.5 of nieuwer verschijnt de leeftijd van de oudste snapshot bij aanwijzen; oranje na 14 dagen, rood na 30 (`thresholds.snapshot_age`), met een pil „gasten met oude snapshots” |

Een **schild**-badge op een gast betekent dat hij beheerd wordt door hoge beschikbaarheid („HA managed”). Een rode pil „opslag bijna vol” verschijnt bovenaan de kaart wanneer een opslag boven `thresholds.disk.critical` gaat (standaard 90 %).

## Netwerk in en uit

De integratie biedt per VM en container twee sensoren, **„Network in”** en **„Network out”**. Ze zijn **standaard uitgeschakeld** (Instellingen → Apparaten & diensten → de gast → uitgeschakelde entiteiten) en het zijn **cumulatieve bytetellers**, geen snelheden.

- In de modus `rate` (standaard) berekent de kaart de doorvoer tussen twee opeenvolgende metingen. Bij het laden leest ze de laatste metingen uit de geschiedenis van Home Assistant om meteen een snelheid te tonen; zonder geschiedenis verschijnt de snelheid na twee peilingen van de integratie. Een teller die terugspringt (gast herstart) toont één keer „–”.
- In de modus `total` toont ze het volume sinds de start van de gast (bijvoorbeeld „12,0 GB”).
- `network_unit: bits` zet de snelheden om naar bits per seconde (handig om te vergelijken met een verbindingssnelheid).
- De regel verschijnt alleen bij draaiende gasten waarvan de sensoren ingeschakeld zijn; de editor meldt het wanneer geen enkele gast ze heeft. `show_network: false` verwijdert hem.
- In de details van een gast (pijl naast zijn naam) tonen twee curves de doorvoer in en uit over `history_hours`, met de piek van de periode.

## ZFS, Ceph, back-ups, certificaat, abonnement, replicatie en HA

| Informatie | Entiteit van de integratie | Weergave |
|---|---|---|
| **ZFS-pools** | Apparaat „ZFS node: pool” (toestand en bezetting, standaard ingeschakeld) | Tegel in de opslagsectie, rode rand en toestand (`DEGRADED`, `FAULTED`…) wanneer de pool niet `ONLINE` is; pil „ZFS-pool gedegradeerd” |
| **Ceph** | „Ceph health” en „Ceph used percentage” (+ „Ceph used” / „Ceph total” voor groottes) van het cluster, **standaard uitgeschakeld** | Tegel „Ceph” in de opslagsectie; oranje (waarschuwing) of rode (fout) pil |
| **Gasten zonder back-up** | „Guests without backup” van het cluster (vereist de optionele clusterbeheergegevens van de integratie) | Pil „2 gasten zonder back-up” (lijst bij aanwijzen) en een badge op elke betrokken gast; `include` / `exclude` gelden, `show_backup: false` verwijdert beide |
| **Certificaat** | „Certificate expires” van de node, **standaard uitgeschakeld** | Oranje pil 30 dagen voor het verlopen, rood vanaf 7 dagen of na het verlopen (`thresholds.certificate`) |
| **Abonnement** | „Subscription” van de node, **standaard uitgeschakeld** | Rode pil wanneer het abonnement verlopen, ongeldig of opgeschort is (niets zonder abonnement) |
| **Replicatie** | „Replication failing” van de node, **standaard uitgeschakeld** | Rode pil „replicatie mislukt” (taken en fout bij aanwijzen) en een badge op de betrokken gast |
| **Hoge beschikbaarheid** | „HA armed state”, „HA resources in error”, „CRM master stale” van het cluster (optionele clusterbeheergegevens) | Pil wanneer HA uitgeschakeld is, wanneer resources in fout zijn of wanneer de manager niet meer reageert; HA-toestand op de clustertegel |

Het voorvoegsel „node ·” wordt toegevoegd aan de pillen voor certificaat, abonnement en replicatie wanneer er meerdere nodes zijn. Pillen hangen af van `show_alerts`, tegels van `show_storage`.

## Back-ups

De integratie meldt per node de **laatste afgeronde back-uptaak** (entiteiten „Last backup”, „Backup status” en „Backup duration”, **standaard uitgeschakeld**) en de **lopende taak** („Backup running”, standaard ingeschakeld). De kaart gebruikt ze zo:

| Wat | Weergave |
|---|---|
| Laatste taak | In de strook van de node: „Laatste back-up · 14 min · OK”; bij aanwijzen het oordeel van Proxmox, de gasten van de taak en de gebruiker. Rood wanneer de taak mislukte |
| Mislukte taak | Rode pil „node · back-up mislukt (job errors)” |
| Te oude laatste taak | Oranje pil na 26 u, rood na 50 u („laatste back-up 3 d 2 u geleden”, `thresholds.backup_age`): een planning die stilletjes stopte, valt hier op |
| Lopende taak | Pil „back-up bezig · 3 gasten · 12 min” en een geanimeerde badge op elke gast die geback-upt wordt |
| Gasten die geen taak dekt | Pil en badge „2 gasten zonder back-up” (optionele clusterbeheergegevens van de integratie) |
| Sectie „Back-ups” | Eén regel per node (leeftijd, duur, gasten, oordeel, of de lopende taak) en de lijst van gasten zonder back-up. De plaats stel je in met `section_order`; `show_backup_section: false` verwijdert haar |

### Een back-up starten vanaf de kaart

De knoppen „Back up now” en „Back up all” van de integratie werken alleen als in de opties van de integratie een back-upopslag gekozen is. Met de optie `backup` van de kaart starten de menu's „⋯” de back-up zelf met de actie `proxmoxve_custom.backup` van de integratie, op de opslag van je keuze:

```yaml
backup:
  storage: pbs        # ID van de Proxmox-opslag (Datacenter → Opslag)
  mode: snapshot      # snapshot (standaard, zonder onderbreking) | suspend | stop
```

Een taak die al loopt, wordt niet opnieuw gestart (`skip_if_running`). Een melding bovenaan de kaart zegt of Proxmox de back-up aanvaardde of waarom hij die weigerde (ontbrekend recht, onbekende opslag…). De gebruiker van de integratie heeft `VM.Backup` op de gasten en `Datastore.AllocateSpace` op de opslag nodig. Ook in de visuele editor („Back-ups gestart vanaf de kaart”).

> De integratie kent alleen de **laatste** taak van elke node, geen datum per gast: een gast die niet in die taak zat, heeft geen betrouwbare datum, dus toont de kaart er liever geen dan een verkeerde.

## Gasten filteren en hernoemen

```yaml
type: custom:proxmox-card
exclude:
  - openwrt        # op naam (of een deel van de naam)
  - "120"          # op ID
guests:
  "104":           # sleutel = ID of exacte naam
    name: Router
    icon: mdi:router-wireless
  docker:
    icon: mdi:docker
```

- Een **numerieke** waarde komt overeen met de exacte ID; een **tekst** met de exacte naam of een deel van de naam (hoofdletterongevoelig).
- `include` en `exclude` gelden overal: lijst, tellers in de kop en sortering. Zijn beide ingesteld, dan wint `exclude`.
- `include` en `exclude` staan ook in de visuele editor („Filters”). Namen en pictogrammen (`guests`) staan in de sectie „Namen en pictogrammen van gasten” van de editor (één regel per gevonden gast, sleutel = ID), of in YAML.
- Sorteren op naam gebruikt de getoonde naam, dus de eigen naam.

## Kaart voor één gast

Om één VM of container elders op een dashboard te tonen, voeg je „Proxmox Guest Card” toe vanuit de kaartkiezer, of in YAML:

```yaml
type: custom:proxmox-guest-card
guest: 104            # ID of naam van de gast
show_details: true    # CPU- / RAM- / netwerkcurves en waarschuwingen opengeklapt (standaard)
```

Het is dezelfde tegel als in de hoofdkaart (meters, netwerk, badges, knoppen en menu „⋯”), zonder kop of secties. De weergaveopties van de hoofdkaart gelden (`show_actions`, `show_history`, `show_network`, `show_ip`, `show_badges`, `show_snapshots`, `show_host_share`, `tap_action`, `thresholds`, `language`…), en de visuele editor somt de gevonden gasten op.

## Drempels van de meters

| Meter | Oranje vanaf | Rood vanaf |
|---|---|---|
| `cpu` | 70 % | 90 % |
| `memory` | 80 % | 95 % |
| `disk` (nodes, gasten, opslag) | 80 % | 90 % |
| `temperature` (fysieke schijven) | 55 °C | 70 °C |
| `wear` (slijtage van schijven) | 70 % | 90 % |
| `io` (IO delay van de node) | 5 % | 15 % |
| `pressure` (druk van de gast, in %) | 10 % | 30 % |
| `cpu_temperature` (CPU-temperatuur van de node) | 75 °C | 90 °C |
| `forecast` (dagen tot een opslag vol is in het tempo van de laatste 7 dagen; lager = erger) | 30 dagen | 7 dagen |
| `backup_age` (uren sinds de laatste afgeronde back-up van een node) | 26 u | 50 u |
| `snapshot_age` (dagen sinds de oudste snapshot van een gast gemaakt werd) | 14 dagen | 30 dagen |
| `certificate` (dagen tot het certificaat van een node verloopt; lager = erger) | 30 dagen | 7 dagen (ook rood na het verlopen) |

Je kunt slechts enkele waarden overschrijven; de andere behouden hun standaard.

## Kleuren en thema's

De kaart gebruikt de kleuren van het Home Assistant-thema (`--success-color`, `--warning-color`, `--error-color`…). Een thema kan ze ook alleen voor deze kaart instellen:

```yaml
# in een thema (themes.yaml)
mijn_thema:
  proxmox-card-accent: "#1e88e5"     # accentkleur (de optie accent: van de kaart gaat voor)
  proxmox-card-ok: "#2e7d32"         # groen: online, normale meters
  proxmox-card-warning: "#f9a825"    # oranje
  proxmox-card-critical: "#c62828"   # rood
  proxmox-card-off: "#9e9e9e"        # gestopt, onbekend
  proxmox-card-tile: "rgba(127,127,127,.08)"   # achtergrond van de tegels
  proxmox-card-line: "rgba(127,127,127,.15)"   # lijnen en randen
```

In een thema wordt elke naam de CSS-variabele `--proxmox-card-…`. Zonder thema kun je deze variabelen ook met card-mod instellen, maar dat is niet nodig.

## Welke entiteiten worden gebruikt?

De kaart doorloopt de entiteiten waarvan het platform `proxmoxve_custom` is, groepeert ze per apparaat en herkent dan hun rol aan hun vertaalsleutel of hun ID:

| Apparaat | Gelezen rollen |
|---|---|
| **Node** | status, CPU, geheugen (% of gebruikt / totaal), schijf (% of gebruikt / totaal), swap, uptime, belasting 1 / 5 / 15 min, IO delay, temperaturen (hardwaresensoren, zonder vertaalsleutel), versie, replicatie mislukt, knoppen „⋯” (start_all, stop_all, suspend_all, backup_all, reboot, shutdown, wakeonlan), verlopen van het certificaat, abonnement, update beschikbaar en aantal updates, update-entiteit (`update`, nieuwe Proxmox VE-versie), back-up bezig, mislukte taken |
| **VM (QEMU)** en **container (LXC)** | status (gedetailleerd als de ruwe „Status” bestaat), huidige node, CPU, geheugen, schijf, IP-adres, uptime, vergrendeld, gastagent, gezondheid, aandeel van de host (CPU / geheugen), knoppen start / shutdown / reboot / stop / snapshot en die van het menu „⋯” (suspend, resume, hibernate, reset, backup, unlock) |
| **Opslag** (`Storage node/name`) | gebruikte schijf (%), opslag actief |
| **Fysieke schijf** (`Disk node: model`) | gezondheid, temperatuur, slijtage (of resterende levensduur), draaiuren, aan/uit-cycli, onveilige uitschakelingen |
| **ZFS-pool** (`ZFS node: pool`) | toestand, bezetting (%), grootte, gebruikt |
| **Proxmox Cluster** | CPU, geheugen, quorum, gezondheid en bezetting van Ceph, gasten zonder back-up, HA-toestand (ingeschakeld / uitgeschakeld), HA-resources in fout, HA-manager reageert niet, knoppen HA in- / uitschakelen |

Het apparaattype volgt uit de naam en het model (`Node …`, `QEMU … (109)`, `LXC … (516)`, `Storage …`, `Disk …`, `ZFS …`). Het getal tussen haakjes wordt de getoonde VMID.

> **Belangrijk**: een deel van de entiteiten van de integratie is **standaard uitgeschakeld** (geheugen, knoppen enz.). Toont een meter „–” of ontbreken knoppen, schakel dan de entiteit in: Instellingen → Apparaten & diensten → *Proxmox VE Custom* → het apparaat → uitgeschakelde entiteiten → ⚙ → **Inschakelen**, en herlaad zo nodig de integratie.

## Actieknoppen

| Knop | Zichtbaar wanneer | Gebruikte entiteit |
|---|---|---|
| Starten | de gast gestopt is | knop „Start” |
| Afsluiten | de gast draait | knop „Shutdown” |
| Herstarten | de gast draait | knop „Reboot” |
| Geforceerd stoppen | de gast draait en er geen knop „Shutdown” is | knop „Stop” |

**Afsluiten**, **Herstarten** en **Geforceerd stoppen** vragen een **tweede klik** binnen 4 seconden (de knop wordt rood). **Starten** wordt meteen uitgevoerd.

Aan de kant van Proxmox heeft de gebruiker van de integratie het recht `VM.PowerMgmt` nodig; zonder dat maakt de integratie de knoppen niet aan.

### Menu „⋯”

De overige acties staan in een menu „⋯”, rechts van de knoppen van een gast en rechtsboven op de tegel van een node of het cluster. Het menu biedt alleen aan wat in de huidige toestand mogelijk is, en alleen als de bijbehorende knopentiteit bestaat (in de integratie **allemaal standaard uitgeschakeld**). Er is telkens één menu open; het sluit na een actie.

| Waar | Actie | Zichtbaar wanneer | Bevestiging |
|---|---|---|---|
| Gast | Hervatten | de gast gepauzeerd of in slaapstand is | nee |
| Gast | Pauzeren, Resetten | de gast draait | ja |
| Gast (VM) | Slaapstand | de VM draait | ja |
| Gast | Nu back-uppen | altijd | ja |
| Gast | Ontgrendelen | de gast vergrendeld is | ja |
| Node | Wake-on-LAN | de node offline is | nee |
| Node | Alle gasten starten / stoppen / pauzeren / back-uppen, node herstarten, node afsluiten | de node online is | ja |
| Cluster | HA in- / uitschakelen | afhankelijk van de HA-toestand | ja |

Om alle knoppen en menu's te verbergen: `show_actions: false`.

> Secties en informatie zonder bijbehorende entiteit (bijvoorbeeld geen SMART-schijven, geen gastagent) verschijnen gewoon niet.

## Problemen oplossen

| Symptoom | Waarschijnlijke oorzaak / oplossing |
|---|---|
| „Geen Proxmox-entiteiten gevonden” | De integratie Proxmox VE Custom is niet geïnstalleerd, of er wordt geen node / gast gevolgd in haar opties. Met alleen de ingebouwde Proxmox VE-integratie van Home Assistant vindt de kaart niets bruikbaars |
| De kaart staat niet in de kaartkiezer | Bron niet toegevoegd, of cache: controleer `/local/proxmox-card.js` (type module) en druk op Ctrl+F5 |
| RAM- of schijfmeter op „–” | Entiteit voor geheugen / schijf standaard uitgeschakeld: schakel haar in (zie hierboven). Een gestopte container meldt zijn schijf als „onbekend” |
| Geen knoppen | Entiteiten `button.*` uitgeschakeld, of het recht `VM.PowerMgmt` ontbreekt in Proxmox. De visuele editor meldt het onder de optie „Aan/uit-knoppen” („6 van 6 gasten hebben aan/uit-knoppen…” of „Geen aan/uit-knop gevonden…”) |
| Een gast ontbreekt | Templates worden nooit gevolgd; controleer ook `node` en `show_stopped` |
| Geen IP getoond | Sensor „IP address” ontbreekt: vereist de gastagent (VM) of `VM.Audit` (LXC) |
| Verkeerde sensor herkend, ontbrekende informatie | Klik in de visuele editor van de kaart op **Diagnose kopiëren** (onderaan), [open dan een issue](https://github.com/aubierr/ha-proxmox-card/issues/new/choose) en plak het: het somt op wat de kaart herkende (apparaten, rollen, genegeerde entiteiten) en de versies. Het bevat je entiteits-ID's: lees het na voor je het verstuurt |

## Ontwikkeling

Het project is één JavaScript-bestand zonder build-stap: [`dist/proxmox-card.js`](dist/proxmox-card.js).

Een testpagina met een nagebootst `hass`-object staat in [`test/`](test/index.html). ES-modules laden niet via `file://`, dus een kleine server is nodig:

```bash
python -m http.server 8765
# open dan http://localhost:8765/test/index.html
```

Parameters van de testpagina: `?lang=en` (taal), `?theme=dark`, `?w=560` (breedte van de kaart in px), `?single=1` (één kaart), `?shot=1` (zonder knop, voor schermafbeeldingen), `?cfg={…}` (JSON toegevoegd aan de configuratie), `?guest=104` (kaart voor één gast), `?calm=1` (geen waarschuwing), `?legacy=1` (oud domein). De pictogrammen worden van internet geladen (jsDelivr).

De schermafbeeldingen van de README (`docs/screenshots/`) worden vanaf deze pagina gemaakt met Edge of Chrome in headless-modus:

```bash
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=800,2057 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-light.png "http://localhost:8765/test/index.html?lang=en&single=1&w=760&shot=1"
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=800,2057 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-dark.png "http://localhost:8765/test/index.html?lang=en&single=1&w=760&shot=1&theme=dark"
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=500,1871 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-mobile.png "http://localhost:8765/test/index.html?lang=fr&single=1&w=460&shot=1&theme=dark&cfg=%7B%22node%22%3A%22pve%22%7D"
```

De vensterhoogte (`--window-size`) moet de hoogte van de kaart volgen: pas haar aan wanneer de kaart groeit.

De online demo wordt van dezelfde pagina gebouwd: `node test/demo/build.mjs` schrijft `test/demo/out/` (de pagina met de nagebootste gegevens en de ingebedde pictogrammen, plus een kopie van de kaart), om als statische pagina te publiceren.

### Automatische controles

De workflow [`validate.yml`](.github/workflows/validate.yml) draait bij elke push en elke week:

- **HACS**: officiële validatie van de repository ([hacs/action](https://github.com/hacs/action));
- **JavaScript**: syntaxcontrole van de module;
- **Vertalingen**: `node test/check-i18n.mjs` controleert dat de 20 talen van de kaart en de editor volledig zijn, meervoudsvormen inbegrepen („1 failed task”, „5 nieudanych zadań”);
- **Hulpfuncties**: `node test/check-format.mjs` controleert de opmaak van groottes, de netwerksnelheid, de vulvoorspelling en de netwerkcurve;
- **DOM**: `node test/check-dom.mjs` controleert de bijwerking van de kaart ter plaatse (alleen wat verandert wordt aangeraakt, de inhoud van de pictogrammen blijft behouden);
- **Entiteiten**: `node test/check-roles.mjs` controleert de rol die elke entiteit van de integratie krijgt (120 vertaalsleutels). Voegt de integratie een entiteit toe of hernoemt ze er een, voeg die dan toe aan de tabel van de test;
- **Versie**: `node test/check-version.mjs` controleert dat de kaart (`VERSION`), de eerste changelogregel en, bij een tag, de tag dezelfde versie aankondigen.

### Een versie publiceren

1. Werk `VERSION` bij in [`dist/proxmox-card.js`](dist/proxmox-card.js) en voeg de regel `## x.y.z` bovenaan [`CHANGELOG.md`](CHANGELOG.md) toe.
2. Push naar `main` en push dan de tag: `git tag vx.y.z && git push origin vx.y.z`.
3. De workflow [`release.yml`](.github/workflows/release.yml) voert de controles opnieuw uit en publiceert de GitHub-release met de notities van die versie uit de changelog; HACS biedt ze daarna aan.

De changelog is in het Frans geschreven.

## Dank

- [dougiteixeira/proxmoxve](https://github.com/dougiteixeira/proxmoxve) voor de Proxmox VE-integratie.

## Licentie

[MIT](LICENSE)
