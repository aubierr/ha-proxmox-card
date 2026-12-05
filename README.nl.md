# ha-proxmox-card

[English](README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Italiano](README.it.md) · **Nederlands** · [Português](README.pt.md)

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://hacs.xyz)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Validate](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml)

Een Lovelace-kaart voor Home Assistant die je **Proxmox VE**-infrastructuur toont: nodes, virtuele machines (QEMU) en containers (LXC), met CPU- / RAM- / schijfmeters en actieknoppen.

Ze is gebouwd op de integratie [**Proxmox VE Custom**](https://github.com/dougiteixeira/proxmoxve) van dougiteixeira (domein `proxmoxve_custom` sinds 6.0): puur JavaScript, geen afhankelijkheden (geen Mushroom, card-mod of button-card), automatisch licht / donker thema.

> Deze vertaling vat de [Engelse README](README.md) samen, die de referentie blijft. De namen van de entiteiten staan in het Engels, zoals in de integratie.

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
- [ZFS, Ceph, certificaat, abonnement, replicatie en HA](#zfs-ceph-certificaat-abonnement-replicatie-en-ha)
- [Back-ups](#back-ups)
- [Gasten filteren en hernoemen](#gasten-filteren-en-hernoemen)
- [Kaart voor één gast](#kaart-voor-één-gast)
- [Drempels](#drempels)
- [Kleuren en thema's](#kleuren-en-themas)
- [Welke entiteiten worden gebruikt?](#welke-entiteiten-worden-gebruikt)
- [Actieknoppen](#actieknoppen)
- [Problemen oplossen](#problemen-oplossen)
- [Ontwikkeling](#ontwikkeling)
- [Licentie](#licentie)

## Functies

- **Automatische detectie**: geen entiteiten op te sommen, de kaart vindt alle entiteiten van de integratie `proxmoxve_custom` (of `proxmoxve` vóór versie 6.0 van de integratie).
- **Overzichtskop**: nodes online, draaiende VM's en containers (oranje of rode pil wanneer een node offline is).
- **Clusteroverzicht**: vanaf 2 nodes een tegel „Cluster” (totale CPU en RAM, nodes online, verloren quorum gemarkeerd).
- **Waarschuwingen**: pillen onder de kop, alleen wanneer van toepassing: updates beschikbaar, back-up bezig, mislukte taken, inactieve opslag, defecte schijf, gedegradeerde ZFS-pool, Ceph-waarschuwing of -fout, gasten zonder back-up, certificaat dat bijna verloopt, ongeldig abonnement, opslag die volloopt, gasten met een oude snapshot. Met de muis erboven toont een pil de details (recente mislukte taken, falende Ceph-controles, uitgever van het certificaat, vervaldatum van het abonnement…); een klik opent de bijbehorende entiteit.
- **Node-tegels**: status, uptime, ringmeters voor CPU / RAM / schijf, geschiedeniscurves voor CPU en RAM (standaard 24 u, uit de geschiedenis van Home Assistant), swapbalk en een strook met de systeembelasting (1 min, plus 5 / 15 min als die sensoren aan staan), de IO delay (oranje / rood volgens `thresholds.io`), de CPU-temperatuur (hardwaresensoren, `thresholds.cpu_temperature`) en de datum van de laatste back-up (rood als die mislukte); de Proxmox-versie staat als pil naast de naam van de node, met de nieuwe versie als die beschikbaar is.
- **Gastenlijst** (VM's en LXC): status, naam, ID, node (in een cluster), IP-adres, uptime, CPU- / RAM- / schijfmeters, aandeel van de host („3,9 % van host”) en badges (vergrendeld, gastagent reageert niet, probleem gemeld, replicatie mislukt).
- **Echte groottes**: vrije en totale ruimte van de opslag, gebruikt / totaal geheugen en schijf van nodes en gasten.
- **Druk**: oranje of rode badge op een gast waarvan CPU, geheugen of IO verzadigd zijn (PSI-metingen van Proxmox).
- **Snapshots**: aantal snapshots per gast en een knop om er een te maken (met bevestiging); het aantal wordt oranje of rood wanneer de oudste snapshot te lang is blijven liggen (`thresholds.snapshot_age`), met een waarschuwingspil.
- **Details bij aanwijzen**: offline nodes op de pil „online”, alle IP-adressen van een gast per interface, het aantal vCPU's op de CPU-meter, het abonnement van de node op de versiepil, de HA-resourcemodus op de HA-pil.
- **Netwerk per gast**: doorvoer in en uit (of het totaal sinds de start) onder elke draaiende gast, in bytes of bits per seconde.
- **Sortering van gasten**: in de configuratie (criterium, richting, groepering VM / LXC) en met knoppen op de kaart (Type en Node om te groeperen, dan ID / Naam / Status / CPU / RAM; een tweede klik keert de richting om).
- **Inklapbare secties**: een klik op de titel klapt de sectie in (onthouden in de browser); `collapsed` bepaalt de standaard.
- **Indeling**: gasten en schijven in 2 kolommen wanneer de kaart breed is (`guest_columns`), accentkleur (`accent`), volgorde van de secties (`section_order`).
- **Back-ups**: datum, duur en resultaat van de laatste back-up van elke node, waarschuwing wanneer die te oud is, back-up bezig met zijn gasten en duur, een sectie „Back-ups” en back-ups gestart vanaf de kaart op de opslag van je keuze (zie [Back-ups](#back-ups)).
- **Vulvoorspelling**: uit de laatste 7 dagen geschiedenis toont elke opslag, ZFS-pool en Ceph die volloopt „vol over ~23 d”, met een waarschuwingspil als de datum nadert.
- **Zoeken en filter „Problemen”**: vanaf 6 gasten een zoekveld (naam of ID) en een knop die alleen de gasten met een waarschuwing toont.
- **Details van een gast**: de pijl naast de naam klapt de CPU-, RAM- en netwerkcurves en de waarschuwingen in klare taal open.
- **Kaart voor één gast** (`custom:proxmox-guest-card`): de tegel van één VM of container, overal te plaatsen.
- **Compacte modus** (`compact`): balken in plaats van ringen, zonder curves.
- **Toetsenbordtoegankelijk**: tegels en pillen bereikbaar met Tab en te openen met Enter.
- **Licht**: de kaart werkt alleen bij wanneer een getoonde waarde verandert.
- **Thema's**: kleuren instelbaar via een Home Assistant-thema (zie [Kleuren en thema's](#kleuren-en-themas)).
- **Filters**: alleen bepaalde gasten tonen (`include`) of sommige verbergen (`exclude`), hernoemen en hun pictogram wijzigen (`guests`).
- **Opslag**: bezetting van elke opslag (lokaal, LVM, shares…), plus **ZFS-pools** en **Ceph**.
- **Fysieke schijven**: SMART-gezondheid, temperatuur, slijtage, draaiuren, aan/uit-cycli (↻) en onveilige uitschakelingen (⚡).
- **Gekleurde meters**: groen, oranje, rood volgens instelbare drempels.
- **Actieknoppen**: starten, afsluiten, herstarten, met een tweede klik om riskante acties te bevestigen; een menu „⋯” voor de overige acties van gasten, nodes en het cluster.
- **Detailvenster**: een klik op een node of gast opent het venster van zijn entiteit, of een andere actie met `tap_action`.
- **Responsief**: de indeling volgt de breedte van de kaart (container queries).
- **Visuele editor** met hulpteksten en een knop **Diagnose kopiëren**; kaart en editor zijn vertaald in **20 talen**, automatisch gekozen volgens Home Assistant.
- Respecteert `prefers-reduced-motion`.

## Vereisten

- Een recente Home Assistant (2024.x of nieuwer).
- De integratie [Proxmox VE Custom](https://github.com/dougiteixeira/proxmoxve) geïnstalleerd en ingesteld, bij voorkeur versie 6.0 of nieuwer ([toevoegen aan HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=dougiteixeira&repository=proxmoxve&category=integration)). De kaart werkt niet met de ingebouwde Proxmox VE-integratie van Home Assistant.

### Integratie 6.0: domeinwijziging

Sinds versie 6.0 heet de integratie **Proxmox VE Custom** en veranderde het domein van `proxmoxve` naar `proxmoxve_custom`. De kaart volgt dat vanzelf: bestaan er entiteiten van `proxmoxve_custom`, dan gebruikt ze alleen die; anders leest ze de entiteiten van `proxmoxve` (integratie 5.x). Aan de configuratie van de kaart hoeft niets te veranderen. De migratie van de integratie staat in haar [release notes van 6.0](https://github.com/dougiteixeira/proxmoxve/releases/tag/6.0.1).

## Installatie

### Met HACS (aanbevolen)

De kaart staat in de standaardcatalogus van HACS:

1. Open **HACS** en zoek naar **Proxmox Card**.
2. Open haar en klik op **Downloaden**.
3. Herlaad de browser (Ctrl+F5).

Of met één klik (vereist [My Home Assistant](https://my.home-assistant.io) ingesteld met het adres van je instantie):

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin)

<details>
<summary>Kaart niet gevonden? Voeg haar toe als aangepaste repository</summary>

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

Alle opties met hun standaardwaarden en een volledig voorbeeld staan in de [Engelse README](README.md#configuration). De belangrijkste:

| Optie | Standaard | Beschrijving |
|---|---|---|
| `title` | `Proxmox` | Titel van de kaart |
| `node` | *(leeg)* | Filter: alleen nodes, VM's en containers waarvan de apparaatnaam (of die van het bovenliggende apparaat) deze tekst bevat |
| `show_nodes`, `show_qemu`, `show_lxc`, `show_stopped` | `true` | Nodes, VM's, containers, gestopte gasten tonen |
| `show_actions` | `true` | Actieknoppen en menu's „⋯” |
| `show_alerts` | `true` | Waarschuwingspillen |
| `show_storage`, `show_disks`, `show_backup_section` | `true` | Secties opslag, schijven, back-ups |
| `show_history` / `history_hours` | `true` / `24` | CPU- en RAM-curves, periode in uren (6, 12, 24, 48, 72) |
| `show_network` / `network_mode` / `network_unit` | `true` / `rate` / `bytes` | Netwerk van de gasten: doorvoer (`rate`) of totaal (`total`), in bytes of bits |
| `show_snapshots` | `true` | Aantal snapshots, knop „Snapshot maken”, leeftijd van de oudste |
| `show_forecast` | `true` | Vulvoorspelling van de opslag |
| `sort` / `sort_dir` | `id` / `asc` | Sortering: `id`, `name`, `status`, `cpu`, `mem` |
| `group_by_type` / `group_by_node` | `false` | Groeperen per type (VM / LXC) of per node |
| `compact` | `false` | Compacte modus |
| `guest_columns` | `auto` | Kolommen: `auto`, `1`, `2` |
| `collapsed` / `section_order` | *(leeg)* | Ingeklapte secties, volgorde van de secties |
| `backup` | *(leeg)* | `storage` en `mode`: back-ups gestart vanaf de kaart (zie [Back-ups](#back-ups)) |
| `include` / `exclude` / `guests` | *(leeg)* | Gasten filteren, hernoemen en hun pictogram wijzigen |
| `accent` | Proxmox-oranje | Accentkleur |
| `tap_action` | venster van de entiteit | Actie bij klik op een tegel |
| `thresholds` | zie hieronder | Drempels `warning` / `critical` |
| `language` | `auto` | `auto` of een code: `en`, `fr`, `de`, `es`, `it`, `pt`, `nl`, `pl`, `cs`, `sv`, `da`, `nb`, `fi`, `ru`, `uk`, `tr`, `ro`, `hu`, `ja`, `zh` |

## Geschiedenis, back-up en cluster

- **Geschiedeniscurves**: de kaart vraagt de geschiedenis van Home Assistant (*recorder*) op voor de CPU- en RAM-entiteiten van elke node en ververst elke 5 minuten. Zijn die entiteiten uitgesloten van de recorder, dan verschijnen er geen curves; `show_history: false` verwijdert ze.
- **Laatste back-up**: komt van de entiteit „Last backup” van de node, **standaard uitgeschakeld** in de integratie (Instellingen → Apparaten en diensten → de node → uitgeschakelde entiteiten). Schakel ook „Backup status” in om bij een fout gewaarschuwd te worden.
- **Cluster**: de tegel verschijnt vanaf 2 nodes, met de entiteiten van het apparaat „Proxmox Cluster”.

## Groottes, druk en snapshots

Deze gegevens komen van entiteiten die de integratie **standaard uitschakelt**. De editor meldt onder elke optie wanneer ze ontbreken.

| Informatie | In te schakelen entiteiten | Opmerkingen |
|---|---|---|
| Vrije en totale ruimte van een **opslag** | „Disk total” en „Disk free” van de opslag | Zonder deze alleen het percentage |
| Geheugen en schijf van een **node of gast** | „Memory used” + „Memory free” (of „Memory total”), „Disk total” | Het ontbrekende totaal wordt afgeleid uit de andere waarden |
| **Druk** van een gast | „CPU pressure”, „IO pressure”, „Memory pressure” | Proxmox 9 of nieuwer |
| **Snapshots** | „Snapshots” (aantal) en „Create snapshot” (knop) | De knop vraagt om bevestiging. Met integratie 6.0.5 of nieuwer verschijnt de leeftijd van de oudste snapshot bij aanwijzen; oranje na 14 dagen, rood na 30 (`thresholds.snapshot_age`), met een pil „gasten met oude snapshots” |

## Netwerk in en uit

De integratie biedt per VM en container twee sensoren, **„Network in”** en **„Network out”**, **standaard uitgeschakeld**. Het zijn **cumulatieve bytetellers**, geen snelheden.

- In de modus `rate` (standaard) berekent de kaart de doorvoer tussen twee metingen; bij het laden leest ze de laatste uit de geschiedenis om meteen een snelheid te tonen.
- In de modus `total` toont ze het volume sinds de start van de gast.
- `network_unit: bits` zet de snelheden om naar bits per seconde.

## ZFS, Ceph, certificaat, abonnement, replicatie en HA

| Informatie | Entiteit van de integratie | Weergave |
|---|---|---|
| **ZFS-pools** | Apparaat „ZFS node: pool” | Tegel in de opslagsectie, rode rand wanneer de pool niet `ONLINE` is; pil „ZFS-pool gedegradeerd” |
| **Ceph** | „Ceph health” en „Ceph used percentage” van het cluster, **standaard uitgeschakeld** | Tegel „Ceph”; oranje (waarschuwing) of rode (fout) pil, falende controles bij aanwijzen |
| **Gasten zonder back-up** | „Guests without backup” van het cluster (optionele clustergegevens) | Pil (lijst bij aanwijzen) en badge op elke betrokken gast |
| **Certificaat** | „Certificate expires” van de node, **standaard uitgeschakeld** | Oranje pil 30 dagen voor het verlopen, rood vanaf 7 (`thresholds.certificate`), uitgever bij aanwijzen |
| **Abonnement** | „Subscription” van de node, **standaard uitgeschakeld** | Rode pil als het verlopen, ongeldig of opgeschort is; vervaldatum op de versiepil |
| **Replicatie** | „Replication failing” van de node, **standaard uitgeschakeld** | Rode pil en badge op de gast |
| **Hoge beschikbaarheid** | „HA armed state”, „HA resources in error”, „CRM master stale” van het cluster | Pil wanneer HA uitgeschakeld is, resources in fout zijn of de manager niet reageert |

## Back-ups

De integratie meldt per node de **laatste afgeronde back-uptaak** („Last backup”, „Backup status”, „Backup duration”, **standaard uitgeschakeld**) en de **lopende taak** („Backup running”).

| Wat | Weergave |
|---|---|
| Laatste taak | In de strook van de node: „Laatste back-up · 14 min · OK”; rood als ze mislukte |
| Mislukte taak | Rode pil „node · back-up mislukt (job errors)” |
| Te oude taak | Oranje pil na 26 u, rood na 50 u (`thresholds.backup_age`) |
| Lopende back-up | Pil „back-up bezig · 3 gasten · 12 min” en geanimeerde badge op elke gast |
| Sectie „Back-ups” | Eén regel per node en de lijst van gasten zonder back-up |

### Een back-up starten vanaf de kaart

Met de optie `backup` starten de menu's „⋯” de back-up zelf met de actie `proxmoxve_custom.backup`, op de gekozen opslag:

```yaml
backup:
  storage: pbs        # ID van de Proxmox-opslag (Datacenter → Opslag)
  mode: snapshot      # snapshot (standaard) | suspend | stop
```

Een taak die al loopt, wordt niet opnieuw gestart. Een melding toont of Proxmox de back-up heeft aanvaard of waarom niet. De gebruiker van de integratie heeft `VM.Backup` op de gasten en `Datastore.AllocateSpace` op de opslag nodig.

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
```

Een **numerieke** waarde komt overeen met de exacte ID, een **tekst** met de exacte naam of een deel ervan. `include` en `exclude` gelden overal; zijn beide ingesteld, dan wint `exclude`.

## Kaart voor één gast

```yaml
type: custom:proxmox-guest-card
guest: 104            # ID of naam van de gast
show_details: true    # curves en waarschuwingen opengeklapt (standaard)
```

Het is dezelfde tegel als in de hoofdkaart, zonder kop of secties.

## Drempels

| Meter | Oranje vanaf | Rood vanaf |
|---|---|---|
| `cpu` | 70 % | 90 % |
| `memory` | 80 % | 95 % |
| `disk` (nodes, gasten, opslag) | 80 % | 90 % |
| `temperature` (fysieke schijven) | 55 °C | 70 °C |
| `wear` (slijtage) | 70 % | 90 % |
| `io` (IO delay van de node) | 5 % | 15 % |
| `pressure` (druk van de gast) | 10 % | 30 % |
| `cpu_temperature` (CPU van de node) | 75 °C | 90 °C |
| `forecast` (dagen tot een opslag vol is; lager = erger) | 30 dagen | 7 dagen |
| `backup_age` (uren sinds de laatste back-up van een node) | 26 u | 50 u |
| `snapshot_age` (dagen sinds de oudste snapshot van een gast) | 14 dagen | 30 dagen |
| `certificate` (dagen tot het certificaat verloopt; lager = erger) | 30 dagen | 7 dagen |

Het volstaat de waarden op te geven die je wilt wijzigen; de andere behouden hun standaard.

## Kleuren en thema's

De kaart gebruikt de kleuren van het Home Assistant-thema. Een thema kan ze ook alleen voor deze kaart instellen:

```yaml
mijn_thema:
  proxmox-card-accent: "#1e88e5"
  proxmox-card-ok: "#2e7d32"
  proxmox-card-warning: "#f9a825"
  proxmox-card-critical: "#c62828"
  proxmox-card-off: "#9e9e9e"
  proxmox-card-tile: "rgba(127,127,127,.08)"
  proxmox-card-line: "rgba(127,127,127,.15)"
```

## Welke entiteiten worden gebruikt?

De kaart doorloopt de entiteiten van het platform `proxmoxve_custom`, groepeert ze per apparaat en herkent hun rol aan de vertaalsleutel. De volledige tabel staat in de [Engelse README](README.md#which-entities-are-used).

> **Belangrijk**: een deel van de entiteiten van de integratie is **standaard uitgeschakeld** (geheugen, knoppen enz.). Toont een meter „–” of ontbreken knoppen, schakel dan de entiteit in: Instellingen → Apparaten en diensten → *Proxmox VE Custom* → het apparaat → uitgeschakelde entiteiten → ⚙ → **Inschakelen**.

## Actieknoppen

| Knop | Zichtbaar wanneer | Entiteit |
|---|---|---|
| Starten | de gast gestopt is | „Start” |
| Afsluiten | de gast draait | „Shutdown” |
| Herstarten | de gast draait | „Reboot” |
| Geforceerd stoppen | de gast draait en er geen knop „Shutdown” is | „Stop” |

**Afsluiten**, **Herstarten** en **Geforceerd stoppen** vragen een **tweede klik** binnen 4 seconden. De gebruiker van de integratie heeft in Proxmox het recht `VM.PowerMgmt` nodig.

De overige acties staan in het menu „⋯” van een gast, een node of het cluster, alleen wanneer ze in de huidige toestand mogelijk zijn en de knopentiteit bestaat (in de integratie **allemaal standaard uitgeschakeld**). `show_actions: false` verbergt alle knoppen en menu's.

## Problemen oplossen

| Symptoom | Waarschijnlijke oorzaak / oplossing |
|---|---|
| „Geen Proxmox-entiteiten gevonden” | De integratie Proxmox VE Custom is niet geïnstalleerd of volgt geen node / gast |
| De kaart staat niet in de kaartkiezer | Bron niet toegevoegd of cache: controleer `/local/proxmox-card.js` (type module) en druk op Ctrl+F5 |
| RAM- of schijfmeter op „–” | Entiteit standaard uitgeschakeld: schakel haar in |
| Geen knoppen | Entiteiten `button.*` uitgeschakeld of het recht `VM.PowerMgmt` ontbreekt |
| Geen IP | Sensor „IP address” ontbreekt: vereist de gastagent (VM) of `VM.Audit` (LXC) |
| Verkeerd herkende sensor | Klik in de visuele editor op **Diagnose kopiëren** en [open een issue](https://github.com/aubierr/ha-proxmox-card/issues/new/choose) met de inhoud |

## Ontwikkeling

Het project is één JavaScript-bestand zonder build-stap: [`dist/proxmox-card.js`](dist/proxmox-card.js). Testpagina, controles en publicatie staan in de [Engelse README](README.md#development).

## Dank

- [dougiteixeira/proxmoxve](https://github.com/dougiteixeira/proxmoxve) voor de Proxmox VE-integratie.

## Licentie

[MIT](LICENSE)
