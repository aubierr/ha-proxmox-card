# ha-proxmox-card

[English](README.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Nederlands](README.nl.md) | [Polski](README.pl.md) | [Italiano](README.it.md) | [Español](README.es.md) | [Svenska](README.sv.md) | **Dansk** | [Norsk](README.nb.md) | [Português](README.pt.md) | [Português (Brasil)](README.pt-BR.md) | [Čeština](README.cs.md) | [Русский](README.ru.md) | [Українська](README.uk.md) | [简体中文](README.zh-Hans.md)

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://hacs.xyz)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Validate](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml)

Et Lovelace-kort til Home Assistant, der viser din **Proxmox VE**-infrastruktur: noder, virtuelle maskiner (QEMU) og containere (LXC), med målere for CPU / RAM / disk og handlingsknapper.

Det bygger på integrationen [**Proxmox VE Custom**](https://github.com/dougiteixeira/proxmoxve) af dougiteixeira (domænet `proxmoxve_custom` siden 6.0): ren JavaScript, ingen afhængigheder (ingen Mushroom, card-mod eller button-card), automatisk lyst / mørkt tema.

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin) **Åbn kortet i HACS**

<p align="center">
  <img src="docs/screenshots/card-light.png" width="48%" alt="Proxmox-kortet, lyst tema">
  <img src="docs/screenshots/card-dark.png" width="48%" alt="Proxmox-kortet, mørkt tema">
</p>
<p align="center">
  <img src="docs/screenshots/card-mobile.png" width="300" alt="Proxmox-kortet på en smal skærm (telefon), på fransk">
</p>

## Indhold

- [Funktioner](#funktioner)
- [Krav](#krav)
- [Installation](#installation)
- [Konfiguration](#konfiguration)
- [Historik, sikkerhedskopi og klynge](#historik-sikkerhedskopi-og-klynge)
- [Størrelser, pres og snapshots](#størrelser-pres-og-snapshots)
- [Netværk ind og ud](#netværk-ind-og-ud)
- [ZFS, Ceph, sikkerhedskopier, certifikat, abonnement, replikering og HA](#zfs-ceph-sikkerhedskopier-certifikat-abonnement-replikering-og-ha)
- [Sikkerhedskopier](#sikkerhedskopier)
- [Filtrér og omdøb gæster](#filtrér-og-omdøb-gæster)
- [Kort til en enkelt gæst](#kort-til-en-enkelt-gæst)
- [Tærskler for målerne](#tærskler-for-målerne)
- [Farver og temaer](#farver-og-temaer)
- [Hvilke entiteter bruges?](#hvilke-entiteter-bruges)
- [Handlingsknapper](#handlingsknapper)
- [Fejlfinding](#fejlfinding)
- [Udvikling](#udvikling)
- [Licens](#licens)

## Funktioner

- **Automatisk registrering**: ingen entiteter at opremse, kortet finder alle entiteter fra integrationen `proxmoxve_custom` (eller `proxmoxve` før version 6.0 af integrationen).
- **Opsummerende overskrift**: noder online, kørende virtuelle maskiner og containere (orange eller rød pille, når en node er offline).
- **Klyngeoversigt**: fra 2 noder en flise „Klynge” (samlet CPU og RAM, noder online, mistet quorum fremhævet).
- **Advarsler**: piller under overskriften, kun når de er relevante: opdateringer tilgængelige, sikkerhedskopiering i gang, mislykkede opgaver, inaktivt lager, defekt disk, degraderet ZFS-pool, Ceph-advarsel eller -fejl, gæster uden sikkerhedskopi, certifikat der snart udløber, ugyldigt abonnement, lager der fyldes op, gæster med et gammelt snapshot. Når musen holdes over en pille, vises detaljerne (seneste mislykkede opgaver, Ceph-tjek der fejler, certifikatets udsteder, abonnementets udløbsdato…); et klik åbner entiteten bag.
- **Nodefliser**: status, oppetid, ringe for CPU / RAM / disk, historikkurver for CPU og RAM (24 t som standard, læst fra Home Assistants historik), swap-bjælke, derefter et bånd med systembelastning (1 min, plus 5 / 15 min hvis de sensorer er aktiveret), IO delay (orange / rød efter `thresholds.io`), CPU-temperatur (hardwaresensorer, `thresholds.cpu_temperature`) og datoen for den seneste sikkerhedskopi (rød hvis den mislykkedes); Proxmox-versionen er en pille ved siden af nodens navn, med den nye version når der er en.
- **Gæsteliste** (VM og LXC): status, navn, ID, node (i en klynge), IP-adresse, oppetid, målere for CPU / RAM / disk, brugt andel af værten („3,9 % af værten”) og mærker (låst, gæsteagenten svarer ikke, problem rapporteret, replikering mislykkedes).
- **Reelle størrelser**: ledig og samlet plads på lagre, brugt / samlet hukommelse og disk for noder og gæster (vist, eller når musen holdes over).
- **Pres**: orange eller rødt mærke på en gæst, hvis CPU, hukommelse eller IO er mættet (PSI-målinger fra Proxmox).
- **Snapshots**: antal snapshots for hver gæst og en knap til at oprette et (med bekræftelse); antallet bliver orange eller rødt, når det ældste snapshot har ligget for længe (`thresholds.snapshot_age`), med en advarselspille.
- **Detaljer ved musen**: noder offline på pillen „online”, alle en gæsts IP-adresser pr. netværkskort, antal vCPU'er på CPU-måleren, nodens abonnement på versionspillen, HA-ressourcens tilstand på HA-pillen.
- **Netværk pr. gæst**: gennemstrømning ind og ud (eller totalen siden start) under hver kørende gæst, i bytes eller bits pr. sekund.
- **Sortering af gæster**: i konfigurationen (kriterium, retning, gruppering VM / LXC og gruppernes rækkefølge) og med knapper på kortet (Type og Node til gruppering, derefter ID / Navn / Status / CPU / RAM; CPU og RAM sætter de mest belastede først; et ekstra klik på det aktive kriterium vender retningen). Valget med knapperne gælder, indtil siden genindlæses.
- **Sammenfoldelige sektioner**: et klik på en sektions titel folder den sammen (huskes i browseren); `collapsed` angiver standardtilstanden.
- **Layout**: gæster og diske går over til 2 kolonner, når kortet er bredt (`guest_columns`), valgfri accentfarve (`accent`), valgfri rækkefølge af sektionerne (`section_order`).
- **Sikkerhedskopier**: dato, varighed og resultat af hver nodes seneste sikkerhedskopi, advarsel når den bliver for gammel (planen kan være gået i stå), sikkerhedskopiering i gang med dens gæster og varighed (animeret mærke på de gæster), en sektion „Sikkerhedskopier” og sikkerhedskopiering startet fra kortet til det lager, du vælger (se [Sikkerhedskopier](#sikkerhedskopier)).
- **Prognose for fyldning**: ud fra de seneste 7 dages historik viser hvert lager, ZFS-pool og Ceph, der fyldes op, „fuldt om ~23 d”, med en advarselspille når datoen nærmer sig.
- **Søgning og filteret „Problemer”**: fra 6 gæster et søgefelt (navn eller ID) og en knap, der kun beholder gæster med en advarsel.
- **Detaljer for en gæst**: pilen ved siden af navnet folder dens kurver for CPU, RAM og netværk ud (ind / ud, med periodens top) samt dens advarsler i klart sprog.
- **Kort til en enkelt gæst** (`custom:proxmox-guest-card`): flisen for én VM eller container, der kan placeres hvor som helst (se nedenfor).
- **Kompakt tilstand** (`compact`): bjælker i stedet for ringe, uden kurver, til små dashboards.
- **Tilgængeligt med tastatur**: fliser og piller kan nås med Tab og åbnes med Enter; ikonknapper har et navn til skærmlæsere.
- **Let**: kortet opdateres kun, når en af de viste værdier ændres, ikke ved hver hændelse i hjemmet; klassificeringen af entiteterne bevares, indtil registret ændres.
- **Temaer**: farver der kan indstilles fra et Home Assistant-tema (se [Farver og temaer](#farver-og-temaer)).
- **Filtre**: vis kun visse gæster (`include`) eller skjul nogle (`exclude`), omdøb dem og skift deres ikon (`guests`).
- **Lagre**: belægning for hvert lager (lokalt, LVM, delinger…) og en indikator aktiv / inaktiv, plus **ZFS-pools** (tilstand `ONLINE`, `DEGRADED`…) og **Ceph** (klyngens sundhed og belægning).
- **Fysiske diske**: SMART-sundhed, temperatur, slid, driftstimer, tænd/sluk-cyklusser (↻) og usikre nedlukninger (⚡).
- **Farvede målere** (ringe for noder, gradientbjælker andre steder): grøn, orange, rød efter valgfrie tærskler.
- **Handlingsknapper**: start, luk ned, genstart, med et ekstra klik for at bekræfte risikable handlinger; en menu „⋯” til de øvrige handlinger for gæster (sæt på pause, genoptag, dvale, nulstil, tag sikkerhedskopi, lås op), noder (start / stop / sæt på pause / tag sikkerhedskopi af alle gæster, genstart, luk ned, Wake-on-LAN) og klyngen (aktivér / deaktivér HA).
- **Detaljevindue**: et klik på en node eller gæst åbner dens entitets dialog med flere oplysninger, eller en anden handling med `tap_action` (gå til et dashboard, åbn en URL…). Menuerne „⋯” lukkes med Esc eller et klik udenfor.
- **Responsivt**: layoutet følger kortets bredde (container queries); på et smalt kort flyttes gæsternes målere ned under navnet, og overskriftens piller skjules.
- **Visuel editor** med hjælpetekster (hvor mange gæster har knapper, hvor mange lagre og diske blev fundet, hvilke entiteter skal aktiveres) og en knap **Kopiér diagnostik**; editor og kort er oversat til **20 sprog** (engelsk, fransk, tysk, spansk, italiensk, portugisisk, nederlandsk, polsk, tjekkisk, svensk, dansk, norsk, finsk, russisk, ukrainsk, tyrkisk, rumænsk, ungarsk, japansk, kinesisk), valgt automatisk efter Home Assistant.
- Respekterer `prefers-reduced-motion`.

## Krav

- En nyere Home Assistant (2024.x eller nyere; kortet læser entitets- og enhedsregistret, som gøres tilgængeligt for brugerfladen).
- Integrationen [Proxmox VE Custom](https://github.com/dougiteixeira/proxmoxve) installeret og konfigureret, helst version 6.0 eller nyere ([tilføj til HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=dougiteixeira&repository=proxmoxve&category=integration)). Kortet virker ikke med den indbyggede Proxmox VE-integration i Home Assistant.

### Integration 6.0: skift af domæne

Siden version 6.0 hedder integrationen **Proxmox VE Custom**, og domænet er skiftet fra `proxmoxve` til `proxmoxve_custom` (så den kan eksistere side om side med den indbyggede Proxmox VE-integration i Home Assistant, som bruger `proxmoxve`). Kortet følger skiftet af sig selv:

- findes der entiteter fra `proxmoxve_custom`, bruger kortet kun dem og ignorerer den indbyggede integrations entiteter, også hvis begge er installeret;
- ellers læser det entiteterne fra `proxmoxve` (integration 5.x, endnu ikke migreret).

Intet skal ændres i kortets konfiguration. Migreringen af selve integrationen er beskrevet i dens [udgivelsesnoter for 6.0](https://github.com/dougiteixeira/proxmoxve/releases/tag/6.0.1) (sikkerhedskopi, overgangsversionen 6.0.0b0, derefter geninstallation).

## Installation

### Med HACS (anbefalet)

Kortet ligger i HACS' standardkatalog, intet repository skal tilføjes:

1. Åbn **HACS** og søg efter **Proxmox Card**.
2. Åbn det og klik på **Download**.
3. Genindlæs browseren (Ctrl+F5).

Eller med ét klik (kræver [My Home Assistant](https://my.home-assistant.io) sat op med adressen på din instans):

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin)

<details>
<summary>Findes kortet ikke ved søgning? Tilføj det som brugerdefineret repository</summary>

Med en ældre HACS, eller hvis kataloget endnu ikke er opdateret:

1. HACS → menuen ⋮ → **Brugerdefinerede repositories**.
2. Tilføj `https://github.com/aubierr/ha-proxmox-card`, type **Dashboard** (Lovelace).
3. Installér **Proxmox Card** og genindlæs browseren (Ctrl+F5).

</details>

### Manuelt

1. Kopiér [`dist/proxmox-card.js`](dist/proxmox-card.js) til `/config/www/`.
2. Indstillinger → Dashboards → ⋮ → **Ressourcer** → **Tilføj ressource**:
   - URL: `/local/proxmox-card.js`
   - Type: **JavaScript-modul**
3. Genindlæs browseren.

## Konfiguration

Tilføj kortet fra den visuelle editor („Proxmox Card”) eller i YAML:

```yaml
type: custom:proxmox-card
title: Proxmox
```

Fuldt eksempel:

```yaml
type: custom:proxmox-card
title: Homelab
node: pve                # behold kun enheder, hvis navn indeholder "pve"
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
group_by_type: false     # true = først VM, derefter LXC (eller omvendt med type_order)
group_by_node: false     # true = gæster grupperet pr. node (klynger)
type_order: vm_first     # vm_first | lxc_first
show_cluster: true       # klyngeoversigt fra 2 noder
show_history: true       # historikkurver for nodernes CPU / RAM
history_hours: 24        # periode: 6, 12, 24, 48 eller 72
show_backup: true        # dato for seneste sikkerhedskopi
show_network: true       # netværk ind / ud for hver gæst
show_sizes: true         # størrelser (ledig / samlet, brugt / samlet)
show_pressure: true      # mærke for CPU- / hukommelses- / IO-pres
show_snapshots: true     # antal snapshots og knappen "opret"
show_host_share: true    # andel af værten brugt af hver gæst
show_temperature: true   # nodernes CPU-temperatur (hardwaresensorer)
show_forecast: true      # prognose for lagrenes fyldning
show_filter_bar: true    # søgning og filteret "Problemer" (fra 6 gæster)
compact: false           # kompakt tilstand
show_backup_section: true   # sektionen "Sikkerhedskopier"
backup:                  # sikkerhedskopiering startet fra kortet (menuerne "⋯")
  storage: pbs           # ID på Proxmox-lageret
  mode: snapshot         # snapshot | suspend | stop
network_mode: rate       # rate (pr. sekund) | total (siden start)
network_unit: bytes      # bytes (kB/s, MB/s…) | bits (kbit/s, Mbit/s…)
guest_columns: auto      # auto (2 kolonner hvis bredt) | 1 | 2
collapsed: [disks]       # sektioner foldet sammen som standard: nodes, guests, storage, disks
section_order: [guests, nodes]   # disse sektioner først, de øvrige efter
tap_action:              # handling ved klik på en flise (standard: entitetens dialog)
  action: navigate
  navigation_path: /dashboard-proxmox
accent: "#1e88e5"         # accentfarve (enhver CSS-farve)
exclude: [openwrt, "120"]   # skjul disse gæster (ID eller navn)
# include: [100, docker]    # eller vis kun disse
guests:                     # eget navn og ikon (nøgle = ID eller navn)
  "104": { name: Router, icon: mdi:router-wireless }
language: da
thresholds:
  cpu:         { warning: 60, critical: 85 }
  memory:      { warning: 80, critical: 95 }
  disk:        { warning: 80, critical: 90 }
  temperature: { warning: 55, critical: 70 }
  wear:        { warning: 70, critical: 90 }
  io:          { warning: 5,  critical: 15 }
  pressure:    { warning: 10, critical: 30 }
  certificate: { warning: 30, critical: 7 }   # dage før udløb
  cpu_temperature: { warning: 75, critical: 90 }   # °C
  forecast:    { warning: 30, critical: 7 }    # dage før et lager er fuldt
  backup_age:  { warning: 26, critical: 50 }   # timer siden en nodes seneste sikkerhedskopi
  snapshot_age: { warning: 14, critical: 30 }  # dage siden en gæsts ældste snapshot
```

| Indstilling | Type | Standard | Beskrivelse |
|---|---|---|---|
| `title` | tekst | `Proxmox` | Kortets titel |
| `node` | tekst | *(tom)* | Filter: beholder kun noder, VM og containere, hvis enhedsnavn (eller overordnede enheds navn) indeholder denne tekst, uden hensyn til store og små bogstaver |
| `show_nodes` | boolesk | `true` | Vis nodefliserne |
| `show_qemu` | boolesk | `true` | Vis virtuelle maskiner |
| `show_lxc` | boolesk | `true` | Vis LXC-containere |
| `show_stopped` | boolesk | `true` | Vis også stoppede gæster (nedtonede) |
| `show_actions` | boolesk | `true` | Vis handlingsknapperne |
| `show_ip` | boolesk | `true` | Vis gæstens IP-adresse |
| `show_uptime` | boolesk | `true` | Vis oppetiden for kørende gæster |
| `show_badges` | boolesk | `true` | Gæstemærker: låst, gæsteagenten svarer ikke, problem rapporteret |
| `show_alerts` | boolesk | `true` | Advarselspiller (opdateringer, sikkerhedskopi, mislykkede opgaver, inaktivt lager, defekt disk, ZFS, Ceph, gæster uden sikkerhedskopi, certifikat, abonnement, prognose) |
| `show_storage` | boolesk | `true` | Sektionen lagre (med ZFS-pools og Ceph) |
| `show_disks` | boolesk | `true` | Sektionen fysiske diske (SMART) |
| `show_swap` | boolesk | `true` | Swap-måler på noderne |
| `show_load` | boolesk | `true` | Systembelastning og IO delay på noderne |
| `show_version` | boolesk | `true` | Proxmox VE-version på noderne, med den nye version hvis der er en („PVE 9.2.26 → 9.2.27”) |
| `show_sort` | boolesk | `true` | Sorteringsknapper i gæstesektionens overskrift |
| `sort` | tekst | `id` | Sortering af gæster: `id`, `name`, `status` (kørende først), `cpu` eller `mem` (mest belastede først, stoppede sidst) |
| `sort_dir` | tekst | `asc` | Retning: `asc` (stigende, oppefra og ned ↓) eller `desc` (faldende ↑) |
| `group_by_node` | boolesk | `false` | Gruppér gæster pr. node, med en overskrift pr. node (klynger fra 2 noder). Uden gruppering står noden på hver gæsts detaljelinje |
| `group_by_type` | boolesk | `false` | Gruppér VM og LXC-containere; sorteringen gælder inden for hver gruppe |
| `type_order` | tekst | `vm_first` | Gruppernes rækkefølge: `vm_first` (først VM, derefter LXC) eller `lxc_first` |
| `show_cluster` | boolesk | `true` | Flise med klyngeoversigt (fra 2 noder) |
| `show_history` | boolesk | `true` | Historikkurver for CPU og RAM på noderne (og i en gæsts detaljer) |
| `history_hours` | tal | `24` | Kurvernes periode i timer: `6`, `12`, `24`, `48` eller `72` |
| `show_backup` | boolesk | `true` | Dato for nodens seneste sikkerhedskopi (entiteten „Last backup”, deaktiveret som standard i integrationen) |
| `show_network` | boolesk | `true` | Netværk ind og ud under hver kørende gæst (entiteterne „Network in / out”, deaktiveret som standard) |
| `network_mode` | tekst | `rate` | `rate`: gennemstrømning pr. sekund, beregnet af kortet; `total`: mængde siden gæsten startede |
| `network_unit` | tekst | `bytes` | Enhed for gennemstrømningen: `bytes` (kB/s, MB/s…) eller `bits` (kbit/s, Mbit/s…) |
| `show_sizes` | boolesk | `true` | Reelle størrelser: „660 GB ledig / 2,00 TB” på lagre, „19,5 / 32 GB” under nodernes og gæsternes målere |
| `show_pressure` | boolesk | `true` | Presmærke (CPU, hukommelse eller IO) på gæster over `thresholds.pressure` |
| `show_snapshots` | boolesk | `true` | Antal snapshots for gæsten og knappen „Opret snapshot” (ekstra klik for at bekræfte); alder på det ældste snapshot og advarsel efter `thresholds.snapshot_age` |
| `show_forecast` | boolesk | `true` | Prognose for fyldning af lagre, ZFS-pools og Ceph: belægningens hældning over 7 dages historik, vist hvis lageret ville blive fuldt inden for et år. Advarselspille efter `thresholds.forecast` |
| `show_filter_bar` | boolesk | `true` | Søgefelt (navn eller ID) og knappen „Problemer” over gæsterne, fra 6 gæster. Esc rydder søgningen |
| `show_backup_section` | boolesk | `true` | Sektionen „Sikkerhedskopier”: hver nodes seneste opgave, igangværende opgave, gæster uden sikkerhedskopi (kræver `show_backup`) |
| `backup` | objekt | *(tom)* | `storage` (ID på Proxmox-lageret) og `mode` (`snapshot`, `suspend`, `stop`): „Tag sikkerhedskopi nu” og „Sikkerhedskopi af alle gæster” bruger så integrationens handling `proxmoxve_custom.backup` til dette lager, se [Sikkerhedskopier](#sikkerhedskopier) |
| `compact` | boolesk | `false` | Kompakt tilstand: bjælker i stedet for ringe på noderne, uden kurver eller sekundære linjer (netværk, størrelser, andel af værten) |
| `show_temperature` | boolesk | `true` | Nodens CPU-temperatur i båndet belastning / IO delay; de øvrige temperatursensorer ved musen. Kræver integrationens hardwaresensorer (PVE-mods og lm-sensors på værten) |
| `show_host_share` | boolesk | `true` | Andel af værtens CPU og RAM brugt af hver gæst, under dens målere (entiteterne „CPU used of host” og „Memory used of host”, deaktiveret som standard) |
| `guest_columns` | tekst | `auto` | Kolonner i gæste- og disklisterne: `auto` (2 kolonner når kortet er mindst 900 px bredt), `1` eller `2` |
| `collapsed` | liste | *(tom)* | Sektioner foldet sammen som standard: `nodes`, `guests`, `storage`, `disks` |
| `section_order` | liste | *(tom)* | Sektionernes rækkefølge: de angivne først, de øvrige efter i standardrækkefølgen (noder, gæster, lagre, diske). Brug indstillingerne `show_*` til at skjule en sektion |
| `tap_action` | handling | entitetens dialog | Handling ved klik på en flise (node, gæst, lager, disk): en standardhandling i Home Assistant (`navigate`, `url`, `perform-action`, `none`…). Piller (advarsler, version, HA) åbner altid deres entitet |
| `accent` | tekst eller RGB | Proxmox-orange | Accentfarve: en CSS-farve (`"#1e88e5"`, `teal`…) eller listen `[r, g, b]` fra farvevælgeren |
| `include` | liste | *(tom)* | Vis kun disse gæster (ID eller navn). Tom = alle |
| `exclude` | liste | *(tom)* | Skjul disse gæster (ID eller navn) |
| `guests` | objekt | *(tom)* | Eget navn (`name`) og ikon (`icon`) pr. gæst, se nedenfor; også i den visuelle editor („Gæsternes navne og ikoner”) |
| `thresholds` | objekt | se nedenfor | Tærskler `warning` / `critical` pr. måler, også i den visuelle editor („Tærskler”) |
| `language` | tekst | `auto` | `auto` (Home Assistants sprog) eller en kode: `en`, `fr`, `de`, `es`, `it`, `pt`, `nl`, `pl`, `cs`, `sv`, `da`, `nb`, `fi`, `ru`, `uk`, `tr`, `ro`, `hu`, `ja`, `zh` |

## Historik, sikkerhedskopi og klynge

- **Historikkurver**: kortet henter Home Assistants historik (*recorder*) for hver nodes CPU- og RAM-entiteter og opdaterer den hvert 5. minut. Er entiteterne udelukket fra recorder, vises ingen kurver; `show_history: false` fjerner dem.
- **Seneste sikkerhedskopi**: kommer fra nodens entitet „Last backup”, **deaktiveret som standard** i integrationen (Indstillinger → Enheder og tjenester → noden → deaktiverede entiteter). Aktivér også „Backup status” for at blive advaret ved fejl. Editoren siger til, når entiteten mangler.
- **Klynge**: flisen vises, når klyngen har mindst 2 noder, ud fra entiteterne på enheden „Proxmox Cluster”; et mistet quorum fremhæves.

## Størrelser, pres og snapshots

Disse data kommer fra entiteter, som integrationen **deaktiverer som standard** (Indstillinger → Enheder og tjenester → enheden → deaktiverede entiteter). Editoren siger til under hver indstilling, når de mangler.

| Oplysning | Entiteter der skal aktiveres | Bemærkninger |
|---|---|---|
| Ledig og samlet plads på et **lager** | „Disk total” og „Disk free” for lageret | Uden dem kun procent. Et delt lager har et ikon, et lager deaktiveret i Proxmox er nedtonet |
| Hukommelse og disk for en **node eller gæst** | „Memory used” + „Memory free” (eller „Memory total”), „Disk total” | Den manglende total udledes af de øvrige værdier |
| **Pres** for en gæst | „CPU pressure”, „IO pressure”, „Memory pressure” | Proxmox 9 eller nyere. Den andel af tiden, hvor opgaver ventede på CPU, IO eller hukommelse: en gæst kan være mættet med CPU'en på 20 % |
| **Snapshots** | „Snapshots” (antal, **deaktiveret som standard** i integrationen) og „Create snapshot” (knap) | Knappen beder om bekræftelse og afhænger af `show_actions`. Med integration 6.0.5 eller nyere vises alderen på det ældste snapshot ved musen; orange efter 14 dage, rød efter 30 (`thresholds.snapshot_age`), med en pille „gæster med gamle snapshots” |

Et **skjold**-mærke på en gæst betyder, at den styres af høj tilgængelighed („HA managed”). En rød pille „lager næsten fuldt” vises øverst på kortet, når et lager overstiger `thresholds.disk.critical` (90 % som standard).

## Netværk ind og ud

Integrationen stiller to sensorer til rådighed for hver VM og container, **„Network in”** og **„Network out”**. De er **deaktiveret som standard** (Indstillinger → Enheder og tjenester → gæsten → deaktiverede entiteter) og er **akkumulerede bytetællere**, ikke hastigheder.

- I tilstanden `rate` (standard) beregner kortet gennemstrømningen mellem to på hinanden følgende aflæsninger. Ved indlæsning læser det de seneste målinger fra Home Assistants historik for at vise en hastighed med det samme; uden historik vises hastigheden efter to forespørgsler fra integrationen. En tæller, der går baglæns (gæsten genstartet), viser „–” én gang.
- I tilstanden `total` vises mængden siden gæsten startede (for eksempel „12,0 GB”).
- `network_unit: bits` omregner hastighederne til bits pr. sekund (praktisk til sammenligning med en forbindelseshastighed).
- Linjen vises kun under kørende gæster med sensorerne aktiveret; editoren siger til, når ingen gæst har dem. `show_network: false` fjerner den.
- I en gæsts detaljer (pilen ved siden af navnet) viser to kurver gennemstrømningen ind og ud over `history_hours`, med periodens top.

## ZFS, Ceph, sikkerhedskopier, certifikat, abonnement, replikering og HA

| Oplysning | Integrationens entitet | Visning |
|---|---|---|
| **ZFS-pools** | Enheden „ZFS node: pool” (tilstand og belægning, aktiveret som standard) | Flise i lagersektionen, rød kant og tilstand (`DEGRADED`, `FAULTED`…), når poolen ikke er `ONLINE`; pille „ZFS-pool degraderet” |
| **Ceph** | „Ceph health” og „Ceph used percentage” (+ „Ceph used” / „Ceph total” for størrelser) for klyngen, **deaktiveret som standard** | Flisen „Ceph” i lagersektionen; orange (advarsel) eller rød (fejl) pille |
| **Gæster uden sikkerhedskopi** | „Guests without backup” for klyngen (kræver integrationens valgfrie data til klyngestyring) | Pille „2 gæster uden sikkerhedskopi” (liste ved musen) og et mærke på hver berørt gæst; `include` / `exclude` gælder, `show_backup: false` fjerner begge |
| **Certifikat** | „Certificate expires” for noden, **deaktiveret som standard** | Orange pille 30 dage før udløb, rød fra 7 dage eller efter udløb (`thresholds.certificate`) |
| **Abonnement** | „Subscription” for noden, **deaktiveret som standard** | Rød pille, når abonnementet er udløbet, ugyldigt eller suspenderet (intet uden abonnement) |
| **Replikering** | „Replication failing” for noden, **deaktiveret som standard** | Rød pille „replikering mislykkedes” (job og fejl ved musen) og et mærke på den berørte gæst |
| **Høj tilgængelighed** | „HA armed state”, „HA resources in error”, „CRM master stale” for klyngen (valgfrie data til klyngestyring) | Pille når HA er deaktiveret, når ressourcer er i fejl, eller når styringen er holdt op med at svare; HA-tilstand på klyngeflisen |

Præfikset „node ·” tilføjes på piller for certifikat, abonnement og replikering, når der er flere noder. Piller afhænger af `show_alerts`, fliser af `show_storage`.

## Sikkerhedskopier

Integrationen rapporterer for hver node den **seneste afsluttede sikkerhedskopieringsopgave** (entiteterne „Last backup”, „Backup status” og „Backup duration”, **deaktiveret som standard**) og den **igangværende opgave** („Backup running”, aktiveret som standard). Kortet bruger dem sådan:

| Hvad | Visning |
|---|---|
| Seneste opgave | I nodens bånd: „Seneste sikkerhedskopi · 14 min · OK”; ved musen Proxmox' vurdering, opgavens gæster og brugeren. Rød når opgaven mislykkedes |
| Mislykket opgave | Rød pille „node · sikkerhedskopiering mislykkedes (job errors)” |
| For gammel seneste opgave | Orange pille efter 26 t, rød efter 50 t („seneste sikkerhedskopi for 3 d 2 t siden”, `thresholds.backup_age`): en plan, der stille er gået i stå, bliver synlig |
| Igangværende opgave | Pille „sikkerhedskopiering i gang · 3 gæster · 12 min” og et animeret mærke på hver gæst, der sikkerhedskopieres |
| Gæster som ingen opgave dækker | Pille og mærke „2 gæster uden sikkerhedskopi” (integrationens valgfrie data til klyngestyring) |
| Sektionen „Sikkerhedskopier” | Én linje pr. node (alder, varighed, gæster, vurdering eller igangværende opgave) og listen over gæster uden sikkerhedskopi. Dens placering angives med `section_order`; `show_backup_section: false` fjerner den |

### Start en sikkerhedskopiering fra kortet

Integrationens knapper „Back up now” og „Back up all” virker kun, hvis der er valgt et lager til sikkerhedskopier i integrationens indstillinger. Med kortets indstilling `backup` starter menuerne „⋯” selv sikkerhedskopieringen med integrationens handling `proxmoxve_custom.backup`, til det lager du vælger:

```yaml
backup:
  storage: pbs        # ID på Proxmox-lageret (Datacenter → Storage)
  mode: snapshot      # snapshot (standard, uden afbrydelse) | suspend | stop
```

En opgave, der allerede kører, startes ikke igen (`skip_if_running`). En meddelelse øverst på kortet fortæller, om Proxmox accepterede sikkerhedskopieringen, eller hvorfor den blev afvist (manglende rettighed, ukendt lager…). Integrationens bruger skal have `VM.Backup` på gæsterne og `Datastore.AllocateSpace` på lageret. Også i den visuelle editor („Sikkerhedskopiering startet fra kortet”).

> Integrationen kender kun den **seneste** opgave for hver node, ingen dato pr. gæst: en gæst, der ikke var med i den opgave, har ingen pålidelig dato, så kortet viser hellere ingen end en forkert.

## Filtrér og omdøb gæster

```yaml
type: custom:proxmox-card
exclude:
  - openwrt        # efter navn (eller en del af navnet)
  - "120"          # efter ID
guests:
  "104":           # nøgle = ID eller præcist navn
    name: Router
    icon: mdi:router-wireless
  docker:
    icon: mdi:docker
```

- En **numerisk** værdi matcher det præcise ID; en **tekst** matcher det præcise navn eller en del af navnet (uden hensyn til store og små bogstaver).
- `include` og `exclude` gælder overalt: liste, tællere i overskriften og sortering. Er begge angivet, vinder `exclude`.
- `include` og `exclude` findes også i den visuelle editor („Filtre”). Navne og ikoner (`guests`) findes i editorens sektion „Gæsternes navne og ikoner” (én linje pr. fundet gæst, nøgle = ID), eller i YAML.
- Sortering efter navn bruger det viste navn, altså dit eget navn.

## Kort til en enkelt gæst

For at vise en enkelt VM eller container et andet sted på et dashboard skal du tilføje „Proxmox Guest Card” fra kortvælgeren, eller i YAML:

```yaml
type: custom:proxmox-guest-card
guest: 104            # gæstens ID eller navn
show_details: true    # kurver for CPU / RAM / netværk og advarsler foldet ud (standard)
```

Det er den samme flise som i hovedkortet (målere, netværk, mærker, knapper og menuen „⋯”), uden overskrift eller sektioner. Hovedkortets visningsindstillinger gælder (`show_actions`, `show_history`, `show_network`, `show_ip`, `show_badges`, `show_snapshots`, `show_host_share`, `tap_action`, `thresholds`, `language`…), og den visuelle editor viser de fundne gæster.

## Tærskler for målerne

| Måler | Orange fra | Rød fra |
|---|---|---|
| `cpu` | 70 % | 90 % |
| `memory` | 80 % | 95 % |
| `disk` (noder, gæster, lagre) | 80 % | 90 % |
| `temperature` (fysiske diske) | 55 °C | 70 °C |
| `wear` (diskenes slid) | 70 % | 90 % |
| `io` (nodens IO delay) | 5 % | 15 % |
| `pressure` (gæstens pres, i %) | 10 % | 30 % |
| `cpu_temperature` (nodens CPU-temperatur) | 75 °C | 90 °C |
| `forecast` (dage før et lager er fuldt i tempoet fra de seneste 7 dage; lavere = værre) | 30 dage | 7 dage |
| `backup_age` (timer siden en nodes seneste afsluttede sikkerhedskopi) | 26 t | 50 t |
| `snapshot_age` (dage siden en gæsts ældste snapshot blev oprettet) | 14 dage | 30 dage |
| `certificate` (dage før en nodes certifikat udløber; lavere = værre) | 30 dage | 7 dage (også rød efter udløb) |

Du kan overskrive blot nogle af værdierne; de øvrige beholder deres standard.

## Farver og temaer

Kortet bruger farverne fra Home Assistant-temaet (`--success-color`, `--warning-color`, `--error-color`…). Et tema kan også angive dem kun for dette kort:

```yaml
# i et tema (themes.yaml)
mit_tema:
  proxmox-card-accent: "#1e88e5"     # accentfarve (kortets indstilling accent: har forrang)
  proxmox-card-ok: "#2e7d32"         # grøn: online, normale målere
  proxmox-card-warning: "#f9a825"    # orange
  proxmox-card-critical: "#c62828"   # rød
  proxmox-card-off: "#9e9e9e"        # stoppet, ukendt
  proxmox-card-tile: "rgba(127,127,127,.08)"   # flisernes baggrund
  proxmox-card-line: "rgba(127,127,127,.15)"   # linjer og kanter
```

I et tema bliver hvert navn til CSS-variablen `--proxmox-card-…`. Uden tema kan du også angive disse variabler med card-mod, men det er ikke nødvendigt.

## Hvilke entiteter bruges?

Kortet gennemgår de entiteter, hvis platform er `proxmoxve_custom`, grupperer dem pr. enhed og genkender derefter deres rolle ud fra oversættelsesnøglen eller identifikatoren:

| Enhed | Læste roller |
|---|---|
| **Node** | status, CPU, hukommelse (% eller brugt / samlet), disk (% eller brugt / samlet), swap, oppetid, belastning 1 / 5 / 15 min, IO delay, temperaturer (hardwaresensorer, uden oversættelsesnøgle), version, replikering mislykkedes, knapper „⋯” (start_all, stop_all, suspend_all, backup_all, reboot, shutdown, wakeonlan), certifikatets udløb, abonnement, opdatering tilgængelig og antal opdateringer, opdateringsentitet (`update`, ny Proxmox VE-version), sikkerhedskopiering i gang, mislykkede opgaver |
| **VM (QEMU)** og **container (LXC)** | status (detaljeret hvis den rå „Status” findes), aktuel node, CPU, hukommelse, disk, IP-adresse, oppetid, låst, gæsteagent, sundhed, andel af værten (CPU / hukommelse), knapperne start / shutdown / reboot / stop / snapshot og dem i menuen „⋯” (suspend, resume, hibernate, reset, backup, unlock) |
| **Lager** (`Storage node/navn`) | brugt disk (%), lager aktivt |
| **Fysisk disk** (`Disk node: model`) | sundhed, temperatur, slid (eller resterende levetid), driftstimer, tænd/sluk-cyklusser, usikre nedlukninger |
| **ZFS-pool** (`ZFS node: pool`) | tilstand, belægning (%), størrelse, brugt |
| **Proxmox Cluster** | CPU, hukommelse, quorum, Ceph-sundhed og -belægning, gæster uden sikkerhedskopi, HA-tilstand (aktiveret / deaktiveret), HA-ressourcer i fejl, HA-styringen svarer ikke, knapper til at aktivere / deaktivere HA |

Enhedstypen udledes af navnet og modellen (`Node …`, `QEMU … (109)`, `LXC … (516)`, `Storage …`, `Disk …`, `ZFS …`). Tallet i parentes bliver det viste VMID.

> **Vigtigt**: en del af integrationens entiteter er **deaktiveret som standard** (hukommelse, knapper osv.). Viser en måler „–”, eller mangler der knapper, så aktivér entiteten: Indstillinger → Enheder og tjenester → *Proxmox VE Custom* → enheden → deaktiverede entiteter → ⚙ → **Aktivér**, og genindlæs derefter integrationen om nødvendigt.

## Handlingsknapper

| Knap | Synlig når | Anvendt entitet |
|---|---|---|
| Start | gæsten er stoppet | knappen „Start” |
| Luk ned | gæsten kører | knappen „Shutdown” |
| Genstart | gæsten kører | knappen „Reboot” |
| Tvunget stop | gæsten kører, og der er ingen knap „Shutdown” | knappen „Stop” |

**Luk ned**, **Genstart** og **Tvunget stop** kræver et **ekstra klik** inden for 4 sekunder (knappen bliver rød). **Start** udføres med det samme.

På Proxmox-siden skal integrationens bruger have rettigheden `VM.PowerMgmt`; uden den opretter integrationen ikke knapperne.

### Menuen „⋯”

De øvrige handlinger findes i en menu „⋯”, til højre for en gæsts knapper og øverst til højre på en nodes eller klyngens flise. Menuen tilbyder kun det, der er muligt i den aktuelle tilstand, og kun hvis den tilsvarende knapentitet findes (i integrationen **alle deaktiveret som standard**). Kun én menu er åben ad gangen; den lukkes efter en handling.

| Hvor | Handling | Synlig når | Bekræftelse |
|---|---|---|---|
| Gæst | Genoptag | gæsten er sat på pause eller i dvale | nej |
| Gæst | Sæt på pause, Nulstil | gæsten kører | ja |
| Gæst (VM) | Dvale | VM'en kører | ja |
| Gæst | Tag sikkerhedskopi nu | altid | ja |
| Gæst | Lås op | gæsten er låst | ja |
| Node | Wake-on-LAN | noden er offline | nej |
| Node | Start / stop / sæt på pause / tag sikkerhedskopi af alle gæster, genstart noden, luk noden ned | noden er online | ja |
| Klynge | Aktivér / deaktivér HA | afhængigt af HA-tilstanden | ja |

For at skjule alle knapper og menuer: `show_actions: false`.

> Sektioner og oplysninger uden tilsvarende entitet (for eksempel ingen SMART-diske, ingen gæsteagent) vises simpelthen ikke.

## Fejlfinding

| Symptom | Sandsynlig årsag / løsning |
|---|---|
| „Ingen Proxmox-entiteter fundet” | Integrationen Proxmox VE Custom er ikke installeret, eller ingen node / gæst følges i dens indstillinger. Med kun den indbyggede Proxmox VE-integration i Home Assistant finder kortet intet brugbart |
| Kortet er ikke i kortvælgeren | Ressourcen er ikke tilføjet, eller cache: tjek `/local/proxmox-card.js` (type modul) og tryk Ctrl+F5 |
| RAM- eller diskmåler på „–” | Hukommelses- / diskentiteten er deaktiveret som standard: aktivér den (se ovenfor). En stoppet container rapporterer sin disk som „ukendt” |
| Ingen knapper | Entiteterne `button.*` er deaktiveret, eller rettigheden `VM.PowerMgmt` mangler i Proxmox. Den visuelle editor siger det under indstillingen „Tænd/sluk-knapper” („6 af 6 gæster har tænd/sluk-knapper…” eller „Ingen tænd/sluk-knap fundet…”) |
| En gæst mangler | Skabeloner følges aldrig; tjek også `node` og `show_stopped` |
| Ingen IP vist | Sensoren „IP address” mangler: kræver gæsteagenten (VM) eller `VM.Audit` (LXC) |
| Forkert sensor genkendt, manglende oplysning | Klik i kortets visuelle editor på **Kopiér diagnostik** (nederst), [opret derefter en issue](https://github.com/aubierr/ha-proxmox-card/issues/new/choose) og indsæt den: den viser, hvad kortet genkendte (enheder, roller, ignorerede entiteter), og versionerne. Den indeholder dine entitets-id'er: læs den igennem, før du sender |

## Udvikling

Projektet er én JavaScript-fil uden byggetrin: [`dist/proxmox-card.js`](dist/proxmox-card.js).

En testside med et simuleret `hass`-objekt ligger i [`test/`](test/index.html). ES-moduler indlæses ikke via `file://`, så der skal bruges en lille server:

```bash
python -m http.server 8765
# åbn derefter http://localhost:8765/test/index.html
```

Testsidens parametre: `?lang=en` (sprog), `?theme=dark`, `?w=560` (kortets bredde i px), `?single=1` (ét enkelt kort), `?shot=1` (uden knap, til skærmbilleder), `?cfg={…}` (JSON der flettes ind i konfigurationen), `?guest=104` (kort til en enkelt gæst), `?calm=1` (ingen advarsler), `?legacy=1` (gammelt domæne). Ikonerne hentes fra internettet (jsDelivr).

README-skærmbillederne (`docs/screenshots/`) tages fra denne side med Edge eller Chrome i headless-tilstand:

```bash
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=800,2057 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-light.png "http://localhost:8765/test/index.html?lang=en&single=1&w=760&shot=1"
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=800,2057 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-dark.png "http://localhost:8765/test/index.html?lang=en&single=1&w=760&shot=1&theme=dark"
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=500,1871 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-mobile.png "http://localhost:8765/test/index.html?lang=fr&single=1&w=460&shot=1&theme=dark&cfg=%7B%22node%22%3A%22pve%22%7D"
```

Vinduets højde (`--window-size`) skal følge kortets højde: justér den, når kortet vokser.

Onlinedemoen bygges fra den samme side: `node test/demo/build.mjs` skriver `test/demo/out/` (siden med simulerede data og indlejrede ikoner, plus en kopi af kortet), der kan udgives som en statisk side.

### Automatiske tjek

Arbejdsgangen [`validate.yml`](.github/workflows/validate.yml) kører ved hvert push og hver uge:

- **HACS**: officiel validering af repositoryet ([hacs/action](https://github.com/hacs/action));
- **JavaScript**: syntakstjek af modulet;
- **Oversættelser**: `node test/check-i18n.mjs` tjekker, at kortets og editorens 20 sprog er komplette, inklusive flertalsformer („1 failed task”, „5 nieudanych zadań”);
- **Hjælpefunktioner**: `node test/check-format.mjs` tjekker formateringen af størrelser, netværkshastighed, fyldningsprognose og netværkskurve;
- **DOM**: `node test/check-dom.mjs` tjekker, at kortet opdateres på stedet (kun det, der ændres, røres, ikonernes indhold bevares);
- **Entiteter**: `node test/check-roles.mjs` tjekker den rolle, hver entitet i integrationen får (120 oversættelsesnøgler). Tilføjer eller omdøber integrationen en entitet, så tilføj den til testens tabel;
- **Version**: `node test/check-version.mjs` tjekker, at kortet (`VERSION`), ændringslogens første post og, ved et tag, selve tagget angiver samme version.

### Udgiv en version

1. Opdatér `VERSION` i [`dist/proxmox-card.js`](dist/proxmox-card.js) og tilføj posten `## x.y.z` øverst i [`CHANGELOG.md`](CHANGELOG.md).
2. Push til `main` og push derefter tagget: `git tag vx.y.z && git push origin vx.y.z`.
3. Arbejdsgangen [`release.yml`](.github/workflows/release.yml) kører tjekkene igen og udgiver GitHub-releasen med den versions noter fra ændringsloggen; HACS tilbyder den derefter.

Ændringsloggen er skrevet på fransk.

## Tak

- [dougiteixeira/proxmoxve](https://github.com/dougiteixeira/proxmoxve) for Proxmox VE-integrationen.

## Licens

[MIT](LICENSE)
