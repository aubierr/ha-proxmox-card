# ha-proxmox-card

[English](README.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Nederlands](README.nl.md) | [Polski](README.pl.md) | [Italiano](README.it.md) | [Español](README.es.md) | [Svenska](README.sv.md) | [Dansk](README.da.md) | **Norsk** | [Português](README.pt.md) | [Português (Brasil)](README.pt-BR.md) | [Čeština](README.cs.md) | [Русский](README.ru.md) | [Українська](README.uk.md) | [简体中文](README.zh-Hans.md)

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://hacs.xyz)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Validate](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml)

Et Lovelace-kort for Home Assistant som viser **Proxmox VE**-infrastrukturen din: noder, virtuelle maskiner (QEMU) og containere (LXC), med målere for CPU / RAM / disk og handlingsknapper.

Det bygger på integrasjonen [**Proxmox VE Custom**](https://github.com/dougiteixeira/proxmoxve) av dougiteixeira (domenet `proxmoxve_custom` siden 6.0): ren JavaScript, ingen avhengigheter (ingen Mushroom, card-mod eller button-card), automatisk lyst / mørkt tema.

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin) **Åpne kortet i HACS**

<p align="center">
  <img src="docs/screenshots/card-light.png" width="48%" alt="Proxmox-kortet, lyst tema">
  <img src="docs/screenshots/card-dark.png" width="48%" alt="Proxmox-kortet, mørkt tema">
</p>
<p align="center">
  <img src="docs/screenshots/card-mobile.png" width="300" alt="Proxmox-kortet på en smal skjerm (telefon), på fransk">
</p>

## Innhold

- [Funksjoner](#funksjoner)
- [Krav](#krav)
- [Installasjon](#installasjon)
- [Konfigurasjon](#konfigurasjon)
- [Historikk, sikkerhetskopi og klynge](#historikk-sikkerhetskopi-og-klynge)
- [Størrelser, trykk og øyeblikksbilder](#størrelser-trykk-og-øyeblikksbilder)
- [Nettverk inn og ut](#nettverk-inn-og-ut)
- [ZFS, Ceph, sikkerhetskopier, sertifikat, abonnement, replikering og HA](#zfs-ceph-sikkerhetskopier-sertifikat-abonnement-replikering-og-ha)
- [Sikkerhetskopier](#sikkerhetskopier)
- [Filtrere og gi nytt navn til gjester](#filtrere-og-gi-nytt-navn-til-gjester)
- [Kort for én gjest](#kort-for-én-gjest)
- [Terskler for målerne](#terskler-for-målerne)
- [Farger og temaer](#farger-og-temaer)
- [Hvilke entiteter brukes?](#hvilke-entiteter-brukes)
- [Handlingsknapper](#handlingsknapper)
- [Feilsøking](#feilsøking)
- [Utvikling](#utvikling)
- [Lisens](#lisens)

## Funksjoner

- **Automatisk gjenkjenning**: ingen entiteter å liste opp, kortet finner alle entiteter fra integrasjonen `proxmoxve_custom` (eller `proxmoxve` før versjon 6.0 av integrasjonen).
- **Oppsummerende overskrift**: noder på nett, kjørende virtuelle maskiner og containere (oransje eller rød pille når en node er frakoblet).
- **Klyngeoversikt**: fra 2 noder en flis «Klynge» (samlet CPU og RAM, noder på nett, tapt quorum fremhevet).
- **Varsler**: piller under overskriften, bare når de gjelder: oppdateringer tilgjengelig, sikkerhetskopiering pågår, mislykkede oppgaver, inaktiv lagring, defekt disk, degradert ZFS-pool, Ceph-advarsel eller -feil, gjester uten sikkerhetskopi, sertifikat som snart utløper, ugyldig abonnement, lagring som fylles opp, gjester med et gammelt øyeblikksbilde. Når musepekeren holdes over en pille, vises detaljene (siste mislykkede oppgaver, Ceph-sjekker som feiler, sertifikatets utsteder, abonnementets forfallsdato…); et klikk åpner entiteten bak.
- **Nodefliser**: status, oppetid, ringer for CPU / RAM / disk, historikkurver for CPU og RAM (24 t som standard, lest fra Home Assistants historikk), swap-stolpe, deretter et bånd med systembelastning (1 min, pluss 5 / 15 min hvis de sensorene er aktivert), IO delay (oransje / rød etter `thresholds.io`), CPU-temperatur (maskinvaresensorer, `thresholds.cpu_temperature`) og datoen for siste sikkerhetskopi (rød hvis den mislyktes); Proxmox-versjonen er en pille ved siden av nodens navn, med den nye versjonen når det finnes en.
- **Gjesteliste** (VM og LXC): status, navn, ID, node (i en klynge), IP-adresse, oppetid, målere for CPU / RAM / disk, brukt andel av verten («3,9 % av verten») og merker (låst, gjesteagenten svarer ikke, problem rapportert, replikering mislyktes).
- **Faktiske størrelser**: ledig og total plass på lagringer, brukt / total minne og disk for noder og gjester (vist, eller når musepekeren holdes over).
- **Trykk**: oransje eller rødt merke på en gjest der CPU, minne eller IO er mettet (PSI-målinger fra Proxmox).
- **Øyeblikksbilder**: antall øyeblikksbilder for hver gjest og en knapp for å lage et (med bekreftelse); antallet blir oransje eller rødt når det eldste øyeblikksbildet har ligget for lenge (`thresholds.snapshot_age`), med en varselpille.
- **Detaljer ved musepekeren**: frakoblede noder på pillen «på nett», alle IP-adressene til en gjest per nettverkskort, antall vCPU-er på CPU-måleren, nodens abonnement på versjonspillen, HA-ressursens modus på HA-pillen.
- **Nettverk per gjest**: gjennomstrømning inn og ut (eller totalen siden start) under hver kjørende gjest, i byte eller bit per sekund.
- **Sortering av gjester**: i konfigurasjonen (kriterium, retning, gruppering VM / LXC og gruppenes rekkefølge) og med knapper på kortet (Type og Node for gruppering, deretter ID / Navn / Status / CPU / RAM; CPU og RAM setter de mest belastede først; et nytt klikk på det aktive kriteriet snur retningen). Valget med knappene gjelder til siden lastes inn på nytt.
- **Sammenleggbare seksjoner**: et klikk på tittelen til en seksjon legger den sammen (huskes i nettleseren); `collapsed` angir standardtilstanden.
- **Oppsett**: gjester og disker går over til 2 kolonner når kortet er bredt (`guest_columns`), valgfri aksentfarge (`accent`), valgfri rekkefølge på seksjonene (`section_order`).
- **Sikkerhetskopier**: dato, varighet og resultat for hver nodes siste sikkerhetskopi, varsel når den blir for gammel (planen kan ha stoppet), pågående sikkerhetskopiering med gjestene og varigheten (animert merke på de gjestene), en seksjon «Sikkerhetskopier» og sikkerhetskopiering startet fra kortet til lagringen du velger (se [Sikkerhetskopier](#sikkerhetskopier)).
- **Prognose for fylling**: ut fra de siste 7 dagenes historikk viser hver lagring, ZFS-pool og Ceph som fylles opp «full om ~23 d», med en varselpille når datoen nærmer seg.
- **Søk og filteret «Problemer»**: fra 6 gjester et søkefelt (navn eller ID) og en knapp som bare beholder gjester med et varsel.
- **Detaljer for en gjest**: pilen ved siden av navnet folder ut kurvene for CPU, RAM og nettverk (inn / ut, med periodens topp) og varslene i klartekst.
- **Kort for én gjest** (`custom:proxmox-guest-card`): flisen for én VM eller container, som kan plasseres hvor som helst (se nedenfor).
- **Kompakt modus** (`compact`): stolper i stedet for ringer, uten kurver, for små dashbord.
- **Tilgjengelig med tastatur**: fliser og piller nås med Tab og åpnes med Enter; ikonknapper har et navn for skjermlesere.
- **Lett**: kortet oppdateres bare når en av de viste verdiene endres, ikke ved hver hendelse i hjemmet; klassifiseringen av entitetene beholdes til registeret endres.
- **Temaer**: farger som kan settes fra et Home Assistant-tema (se [Farger og temaer](#farger-og-temaer)).
- **Filtre**: vise bare enkelte gjester (`include`) eller skjule noen (`exclude`), gi dem nytt navn og bytte ikon (`guests`).
- **Lagring**: belegg for hver lagring (lokal, LVM, delinger…) og en indikator aktiv / inaktiv, pluss **ZFS-pooler** (tilstand `ONLINE`, `DEGRADED`…) og **Ceph** (klyngens helse og belegg).
- **Fysiske disker**: SMART-helse, temperatur, slitasje, driftstimer, strømsykluser (↻) og usikre avstengninger (⚡).
- **Fargede målere** (ringer for noder, gradientstolper ellers): grønn, oransje, rød etter valgfrie terskler.
- **Handlingsknapper**: start, slå av, start på nytt, med et ekstra klikk for å bekrefte risikable handlinger; en meny «⋯» for de øvrige handlingene for gjester (sett på pause, gjenoppta, dvalemodus, tilbakestill, ta sikkerhetskopi, lås opp), noder (start / stopp / sett på pause / ta sikkerhetskopi av alle gjester, start på nytt, slå av, Wake-on-LAN) og klyngen (aktiver / deaktiver HA).
- **Detaljvindu**: et klikk på en node eller gjest åpner dialogen med mer informasjon om entiteten, eller en annen handling med `tap_action` (gå til et dashbord, åpne en URL…). Menyene «⋯» lukkes med Esc eller et klikk utenfor.
- **Responsivt**: oppsettet følger kortets bredde (container queries); på et smalt kort flyttes gjestenes målere under navnet, og overskriftens piller skjules.
- **Visuell redigering** med hjelpetekster (hvor mange gjester har knapper, hvor mange lagringer og disker ble funnet, hvilke entiteter som må aktiveres) og en knapp **Kopier diagnostikk**; redigeringsverktøyet og kortet er oversatt til **20 språk** (engelsk, fransk, tysk, spansk, italiensk, portugisisk, nederlandsk, polsk, tsjekkisk, svensk, dansk, norsk, finsk, russisk, ukrainsk, tyrkisk, rumensk, ungarsk, japansk, kinesisk), valgt automatisk etter Home Assistant.
- Respekterer `prefers-reduced-motion`.

## Krav

- En nyere Home Assistant (2024.x eller nyere; kortet leser entitets- og enhetsregisteret som gjøres tilgjengelig for brukergrensesnittet).
- Integrasjonen [Proxmox VE Custom](https://github.com/dougiteixeira/proxmoxve) installert og konfigurert, helst versjon 6.0 eller nyere ([legg til i HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=dougiteixeira&repository=proxmoxve&category=integration)). Kortet virker ikke med den innebygde Proxmox VE-integrasjonen i Home Assistant.

### Integrasjon 6.0: bytte av domene

Siden versjon 6.0 heter integrasjonen **Proxmox VE Custom**, og domenet er endret fra `proxmoxve` til `proxmoxve_custom` (slik at den kan eksistere side om side med den innebygde Proxmox VE-integrasjonen i Home Assistant, som bruker `proxmoxve`). Kortet følger endringen av seg selv:

- finnes det entiteter fra `proxmoxve_custom`, bruker kortet bare dem og ignorerer den innebygde integrasjonens entiteter, også hvis begge er installert;
- ellers leser det entitetene fra `proxmoxve` (integrasjon 5.x, ennå ikke migrert).

Ingenting må endres i kortets konfigurasjon. Migreringen av selve integrasjonen er beskrevet i [versjonsnotatene for 6.0](https://github.com/dougiteixeira/proxmoxve/releases/tag/6.0.1) (sikkerhetskopi, overgangsversjonen 6.0.0b0, deretter reinstallasjon).

## Installasjon

### Med HACS (anbefalt)

Kortet ligger i HACS sin standardkatalog, ingen repository må legges til:

1. Åpne **HACS** og søk etter **Proxmox Card**.
2. Åpne det og klikk på **Last ned**.
3. Last inn nettleseren på nytt (Ctrl+F5).

Eller med ett klikk (krever [My Home Assistant](https://my.home-assistant.io) satt opp med adressen til instansen din):

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin)

<details>
<summary>Finner du ikke kortet i søket? Legg det til som egendefinert repository</summary>

Med en eldre HACS, eller hvis katalogen ikke er oppdatert ennå:

1. HACS → menyen ⋮ → **Egendefinerte repositories**.
2. Legg til `https://github.com/aubierr/ha-proxmox-card`, type **Dashboard** (Lovelace).
3. Installer **Proxmox Card** og last inn nettleseren på nytt (Ctrl+F5).

</details>

### Manuelt

1. Kopier [`dist/proxmox-card.js`](dist/proxmox-card.js) til `/config/www/`.
2. Innstillinger → Dashbord → ⋮ → **Ressurser** → **Legg til ressurs**:
   - URL: `/local/proxmox-card.js`
   - Type: **JavaScript-modul**
3. Last inn nettleseren på nytt.

## Konfigurasjon

Legg til kortet fra den visuelle redigeringen («Proxmox Card») eller i YAML:

```yaml
type: custom:proxmox-card
title: Proxmox
```

Fullstendig eksempel:

```yaml
type: custom:proxmox-card
title: Homelab
node: pve                # behold bare enheter der navnet inneholder "pve"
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
group_by_type: false     # true = først VM, deretter LXC (eller omvendt med type_order)
group_by_node: false     # true = gjester gruppert per node (klynger)
type_order: vm_first     # vm_first | lxc_first
show_cluster: true       # klyngeoversikt fra 2 noder
show_history: true       # historikkurver for nodenes CPU / RAM
history_hours: 24        # periode: 6, 12, 24, 48 eller 72
show_backup: true        # dato for siste sikkerhetskopi
show_network: true       # nettverk inn / ut for hver gjest
show_sizes: true         # størrelser (ledig / totalt, brukt / totalt)
show_pressure: true      # merke for CPU- / minne- / IO-trykk
show_snapshots: true     # antall øyeblikksbilder og knappen "lag"
show_host_share: true    # andel av verten som hver gjest bruker
show_temperature: true   # nodenes CPU-temperatur (maskinvaresensorer)
show_forecast: true      # prognose for fylling av lagringer
show_filter_bar: true    # søk og filteret "Problemer" (fra 6 gjester)
compact: false           # kompakt modus
show_backup_section: true   # seksjonen "Sikkerhetskopier"
backup:                  # sikkerhetskopiering startet fra kortet (menyene "⋯")
  storage: pbs           # ID for Proxmox-lagringen
  mode: snapshot         # snapshot | suspend | stop
network_mode: rate       # rate (per sekund) | total (siden start)
network_unit: bytes      # bytes (kB/s, MB/s…) | bits (kbit/s, Mbit/s…)
guest_columns: auto      # auto (2 kolonner hvis bredt) | 1 | 2
collapsed: [disks]       # seksjoner som er lagt sammen som standard: nodes, guests, storage, disks
section_order: [guests, nodes]   # disse seksjonene først, de øvrige etter
tap_action:              # handling ved klikk på en flis (standard: entitetens dialog)
  action: navigate
  navigation_path: /dashboard-proxmox
accent: "#1e88e5"         # aksentfarge (hvilken som helst CSS-farge)
exclude: [openwrt, "120"]   # skjul disse gjestene (ID eller navn)
# include: [100, docker]    # eller vis bare disse
guests:                     # eget navn og ikon (nøkkel = ID eller navn)
  "104": { name: Router, icon: mdi:router-wireless }
language: nb
thresholds:
  cpu:         { warning: 60, critical: 85 }
  memory:      { warning: 80, critical: 95 }
  disk:        { warning: 80, critical: 90 }
  temperature: { warning: 55, critical: 70 }
  wear:        { warning: 70, critical: 90 }
  io:          { warning: 5,  critical: 15 }
  pressure:    { warning: 10, critical: 30 }
  certificate: { warning: 30, critical: 7 }   # dager før utløp
  cpu_temperature: { warning: 75, critical: 90 }   # °C
  forecast:    { warning: 30, critical: 7 }    # dager før en lagring er full
  backup_age:  { warning: 26, critical: 50 }   # timer siden en nodes siste sikkerhetskopi
  snapshot_age: { warning: 14, critical: 30 }  # dager siden en gjests eldste øyeblikksbilde
```

| Innstilling | Type | Standard | Beskrivelse |
|---|---|---|---|
| `title` | tekst | `Proxmox` | Kortets tittel |
| `node` | tekst | *(tom)* | Filter: beholder bare noder, VM og containere der enhetsnavnet (eller navnet til overordnet enhet) inneholder denne teksten, uten hensyn til store og små bokstaver |
| `show_nodes` | boolsk | `true` | Vis nodeflisene |
| `show_qemu` | boolsk | `true` | Vis virtuelle maskiner |
| `show_lxc` | boolsk | `true` | Vis LXC-containere |
| `show_stopped` | boolsk | `true` | Vis også stoppede gjester (nedtonet) |
| `show_actions` | boolsk | `true` | Vis handlingsknappene |
| `show_ip` | boolsk | `true` | Vis gjestens IP-adresse |
| `show_uptime` | boolsk | `true` | Vis oppetiden for kjørende gjester |
| `show_badges` | boolsk | `true` | Gjestemerker: låst, gjesteagenten svarer ikke, problem rapportert |
| `show_alerts` | boolsk | `true` | Varselpiller (oppdateringer, sikkerhetskopi, mislykkede oppgaver, inaktiv lagring, defekt disk, ZFS, Ceph, gjester uten sikkerhetskopi, sertifikat, abonnement, prognose) |
| `show_storage` | boolsk | `true` | Seksjonen lagring (med ZFS-pooler og Ceph) |
| `show_disks` | boolsk | `true` | Seksjonen fysiske disker (SMART) |
| `show_swap` | boolsk | `true` | Swap-måler på nodene |
| `show_load` | boolsk | `true` | Systembelastning og IO delay på nodene |
| `show_version` | boolsk | `true` | Proxmox VE-versjon på nodene, med den nye versjonen hvis det finnes en («PVE 9.2.26 → 9.2.27») |
| `show_sort` | boolsk | `true` | Sorteringsknapper i overskriften til gjesteseksjonen |
| `sort` | tekst | `id` | Sortering av gjester: `id`, `name`, `status` (kjørende først), `cpu` eller `mem` (mest belastede først, stoppede sist) |
| `sort_dir` | tekst | `asc` | Retning: `asc` (stigende, ovenfra og ned ↓) eller `desc` (synkende ↑) |
| `group_by_node` | boolsk | `false` | Grupper gjester per node, med en overskrift per node (klynger fra 2 noder). Uten gruppering står noden på detaljlinjen til hver gjest |
| `group_by_type` | boolsk | `false` | Grupper VM og LXC-containere; sorteringen gjelder innenfor hver gruppe |
| `type_order` | tekst | `vm_first` | Gruppenes rekkefølge: `vm_first` (først VM, deretter LXC) eller `lxc_first` |
| `show_cluster` | boolsk | `true` | Flis med klyngeoversikt (fra 2 noder) |
| `show_history` | boolsk | `true` | Historikkurver for CPU og RAM på nodene (og i en gjests detaljer) |
| `history_hours` | tall | `24` | Kurvenes periode i timer: `6`, `12`, `24`, `48` eller `72` |
| `show_backup` | boolsk | `true` | Dato for nodens siste sikkerhetskopi (entiteten «Last backup», deaktivert som standard i integrasjonen) |
| `show_network` | boolsk | `true` | Nettverk inn og ut under hver kjørende gjest (entitetene «Network in / out», deaktivert som standard) |
| `network_mode` | tekst | `rate` | `rate`: gjennomstrømning per sekund, beregnet av kortet; `total`: mengde siden gjesten startet |
| `network_unit` | tekst | `bytes` | Enhet for gjennomstrømningen: `bytes` (kB/s, MB/s…) eller `bits` (kbit/s, Mbit/s…) |
| `show_sizes` | boolsk | `true` | Faktiske størrelser: «660 GB ledig / 2,00 TB» på lagringer, «19,5 / 32 GB» under målerne til noder og gjester |
| `show_pressure` | boolsk | `true` | Trykkmerke (CPU, minne eller IO) på gjester over `thresholds.pressure` |
| `show_snapshots` | boolsk | `true` | Antall øyeblikksbilder for gjesten og knappen «Lag øyeblikksbilde» (ekstra klikk for å bekrefte); alderen på det eldste øyeblikksbildet og varsel etter `thresholds.snapshot_age` |
| `show_forecast` | boolsk | `true` | Prognose for fylling av lagringer, ZFS-pooler og Ceph: beleggets stigning over 7 dagers historikk, vist hvis lagringen ville blitt full innen et år. Varselpille etter `thresholds.forecast` |
| `show_filter_bar` | boolsk | `true` | Søkefelt (navn eller ID) og knappen «Problemer» over gjestene, fra 6 gjester. Esc tømmer søket |
| `show_backup_section` | boolsk | `true` | Seksjonen «Sikkerhetskopier»: hver nodes siste oppgave, pågående oppgave, gjester uten sikkerhetskopi (krever `show_backup`) |
| `backup` | objekt | *(tom)* | `storage` (ID for Proxmox-lagringen) og `mode` (`snapshot`, `suspend`, `stop`): «Ta sikkerhetskopi nå» og «Sikkerhetskopi av alle gjester» bruker da integrasjonens handling `proxmoxve_custom.backup` mot denne lagringen, se [Sikkerhetskopier](#sikkerhetskopier) |
| `compact` | boolsk | `false` | Kompakt modus: stolper i stedet for ringer på nodene, uten kurver eller sekundære linjer (nettverk, størrelser, andel av verten) |
| `show_temperature` | boolsk | `true` | Nodens CPU-temperatur i båndet belastning / IO delay; de øvrige temperatursensorene ved musepekeren. Krever integrasjonens maskinvaresensorer (PVE-mods og lm-sensors på verten) |
| `show_host_share` | boolsk | `true` | Andel av vertens CPU og RAM som hver gjest bruker, under målerne (entitetene «CPU used of host» og «Memory used of host», deaktivert som standard) |
| `guest_columns` | tekst | `auto` | Kolonner i gjeste- og disklistene: `auto` (2 kolonner når kortet er minst 900 px bredt), `1` eller `2` |
| `collapsed` | liste | *(tom)* | Seksjoner som er lagt sammen som standard: `nodes`, `guests`, `storage`, `disks` |
| `section_order` | liste | *(tom)* | Seksjonenes rekkefølge: de oppgitte først, de øvrige etter i standardrekkefølgen (noder, gjester, lagring, disker). Bruk innstillingene `show_*` for å skjule en seksjon |
| `tap_action` | handling | entitetens dialog | Handling ved klikk på en flis (node, gjest, lagring, disk): en standardhandling i Home Assistant (`navigate`, `url`, `perform-action`, `none`…). Piller (varsler, versjon, HA) åpner alltid sin entitet |
| `accent` | tekst eller RGB | Proxmox-oransje | Aksentfarge: en CSS-farge (`"#1e88e5"`, `teal`…) eller listen `[r, g, b]` fra fargevelgeren |
| `include` | liste | *(tom)* | Vis bare disse gjestene (ID eller navn). Tom = alle |
| `exclude` | liste | *(tom)* | Skjul disse gjestene (ID eller navn) |
| `guests` | objekt | *(tom)* | Eget navn (`name`) og ikon (`icon`) per gjest, se nedenfor; også i den visuelle redigeringen («Gjestenes navn og ikoner») |
| `thresholds` | objekt | se nedenfor | Terskler `warning` / `critical` per måler, også i den visuelle redigeringen («Terskler») |
| `language` | tekst | `auto` | `auto` (språket i Home Assistant) eller en kode: `en`, `fr`, `de`, `es`, `it`, `pt`, `nl`, `pl`, `cs`, `sv`, `da`, `nb`, `fi`, `ru`, `uk`, `tr`, `ro`, `hu`, `ja`, `zh` |

## Historikk, sikkerhetskopi og klynge

- **Historikkurver**: kortet henter Home Assistants historikk (*recorder*) for hver nodes CPU- og RAM-entiteter og oppdaterer den hvert 5. minutt. Er entitetene utelatt fra recorder, vises ingen kurver; `show_history: false` fjerner dem.
- **Siste sikkerhetskopi**: kommer fra nodens entitet «Last backup», **deaktivert som standard** i integrasjonen (Innstillinger → Enheter og tjenester → noden → deaktiverte entiteter). Aktiver også «Backup status» for å bli varslet ved feil. Redigeringen sier fra når entiteten mangler.
- **Klynge**: flisen vises når klyngen har minst 2 noder, ut fra entitetene på enheten «Proxmox Cluster»; et tapt quorum fremheves.

## Størrelser, trykk og øyeblikksbilder

Disse dataene kommer fra entiteter som integrasjonen **deaktiverer som standard** (Innstillinger → Enheter og tjenester → enheten → deaktiverte entiteter). Redigeringen sier fra under hver innstilling når de mangler.

| Informasjon | Entiteter som må aktiveres | Merknader |
|---|---|---|
| Ledig og total plass på en **lagring** | «Disk total» og «Disk free» for lagringen | Uten dem bare prosent. En delt lagring har et ikon, en lagring som er deaktivert i Proxmox, er nedtonet |
| Minne og disk for en **node eller gjest** | «Memory used» + «Memory free» (eller «Memory total»), «Disk total» | Den manglende totalen utledes fra de andre verdiene |
| **Trykk** for en gjest | «CPU pressure», «IO pressure», «Memory pressure» | Proxmox 9 eller nyere. Andelen av tiden oppgaver ventet på CPU, IO eller minne: en gjest kan være mettet med CPU-en på 20 % |
| **Øyeblikksbilder** | «Snapshots» (antall, **deaktivert som standard** i integrasjonen) og «Create snapshot» (knapp) | Knappen ber om bekreftelse og avhenger av `show_actions`. Med integrasjon 6.0.5 eller nyere vises alderen på det eldste øyeblikksbildet ved musepekeren; oransje etter 14 dager, rød etter 30 (`thresholds.snapshot_age`), med en pille «gjester med gamle øyeblikksbilder» |

Et **skjold**-merke på en gjest betyr at den styres av høy tilgjengelighet («HA managed»). En rød pille «lagring nesten full» vises øverst på kortet når en lagring passerer `thresholds.disk.critical` (90 % som standard).

## Nettverk inn og ut

Integrasjonen gir to sensorer for hver VM og container, **«Network in»** og **«Network out»**. De er **deaktivert som standard** (Innstillinger → Enheter og tjenester → gjesten → deaktiverte entiteter) og er **akkumulerte bytetellere**, ikke hastigheter.

- I modusen `rate` (standard) beregner kortet gjennomstrømningen mellom to påfølgende avlesninger. Ved innlasting leser det de siste målingene fra Home Assistants historikk for å vise en hastighet med en gang; uten historikk vises hastigheten etter to avspørringer fra integrasjonen. En teller som går bakover (gjesten startet på nytt), viser «–» én gang.
- I modusen `total` vises mengden siden gjesten startet (for eksempel «12,0 GB»).
- `network_unit: bits` regner om hastighetene til bit per sekund (nyttig for å sammenligne med en linjehastighet).
- Linjen vises bare under kjørende gjester med sensorene aktivert; redigeringen sier fra når ingen gjest har dem. `show_network: false` fjerner den.
- I en gjests detaljer (pilen ved siden av navnet) viser to kurver gjennomstrømningen inn og ut over `history_hours`, med periodens topp.

## ZFS, Ceph, sikkerhetskopier, sertifikat, abonnement, replikering og HA

| Informasjon | Integrasjonens entitet | Visning |
|---|---|---|
| **ZFS-pooler** | Enheten «ZFS node: pool» (tilstand og belegg, aktivert som standard) | Flis i lagringsseksjonen, rød kant og tilstand (`DEGRADED`, `FAULTED`…) når poolen ikke er `ONLINE`; pille «ZFS-pool degradert» |
| **Ceph** | «Ceph health» og «Ceph used percentage» (+ «Ceph used» / «Ceph total» for størrelser) for klyngen, **deaktivert som standard** | Flisen «Ceph» i lagringsseksjonen; oransje (advarsel) eller rød (feil) pille |
| **Gjester uten sikkerhetskopi** | «Guests without backup» for klyngen (krever integrasjonens valgfrie data for klyngestyring) | Pille «2 gjester uten sikkerhetskopi» (liste ved musepekeren) og et merke på hver berørt gjest; `include` / `exclude` gjelder, `show_backup: false` fjerner begge |
| **Sertifikat** | «Certificate expires» for noden, **deaktivert som standard** | Oransje pille 30 dager før utløp, rød fra 7 dager eller etter utløp (`thresholds.certificate`) |
| **Abonnement** | «Subscription» for noden, **deaktivert som standard** | Rød pille når abonnementet er utløpt, ugyldig eller suspendert (ingenting uten abonnement) |
| **Replikering** | «Replication failing» for noden, **deaktivert som standard** | Rød pille «replikering mislyktes» (jobber og feil ved musepekeren) og et merke på den berørte gjesten |
| **Høy tilgjengelighet** | «HA armed state», «HA resources in error», «CRM master stale» for klyngen (valgfrie data for klyngestyring) | Pille når HA er deaktivert, når ressurser er i feil, eller når styringen har sluttet å svare; HA-tilstand på klyngeflisen |

Prefikset «node ·» legges til på pillene for sertifikat, abonnement og replikering når det finnes flere noder. Piller avhenger av `show_alerts`, fliser av `show_storage`.

## Sikkerhetskopier

Integrasjonen rapporterer for hver node den **siste fullførte sikkerhetskopieringsoppgaven** (entitetene «Last backup», «Backup status» og «Backup duration», **deaktivert som standard**) og den **pågående oppgaven** («Backup running», aktivert som standard). Kortet bruker dem slik:

| Hva | Visning |
|---|---|
| Siste oppgave | I nodens bånd: «Siste sikkerhetskopi · 14 min · OK»; ved musepekeren Proxmox sin vurdering, oppgavens gjester og brukeren. Rød når oppgaven mislyktes |
| Mislykket oppgave | Rød pille «node · sikkerhetskopiering mislyktes (job errors)» |
| For gammel siste oppgave | Oransje pille etter 26 t, rød etter 50 t («siste sikkerhetskopi for 3 d 2 t siden», `thresholds.backup_age`): en plan som stille har stoppet, blir synlig |
| Pågående oppgave | Pille «sikkerhetskopiering pågår · 3 gjester · 12 min» og et animert merke på hver gjest som sikkerhetskopieres |
| Gjester som ingen oppgave dekker | Pille og merke «2 gjester uten sikkerhetskopi» (integrasjonens valgfrie data for klyngestyring) |
| Seksjonen «Sikkerhetskopier» | Én linje per node (alder, varighet, gjester, vurdering eller pågående oppgave) og listen over gjester uten sikkerhetskopi. Plasseringen angis med `section_order`; `show_backup_section: false` fjerner den |

### Starte en sikkerhetskopiering fra kortet

Integrasjonens knapper «Back up now» og «Back up all» virker bare hvis en lagring for sikkerhetskopier er valgt i integrasjonens innstillinger. Med kortets innstilling `backup` starter menyene «⋯» selv sikkerhetskopieringen med integrasjonens handling `proxmoxve_custom.backup`, til lagringen du velger:

```yaml
backup:
  storage: pbs        # ID for Proxmox-lagringen (Datacenter → Storage)
  mode: snapshot      # snapshot (standard, uten avbrudd) | suspend | stop
```

En oppgave som allerede kjører, startes ikke på nytt (`skip_if_running`). En melding øverst på kortet forteller om Proxmox godtok sikkerhetskopieringen, eller hvorfor den ble avvist (manglende rettighet, ukjent lagring…). Integrasjonens bruker trenger `VM.Backup` på gjestene og `Datastore.AllocateSpace` på lagringen. Også i den visuelle redigeringen («Sikkerhetskopiering startet fra kortet»).

> Integrasjonen kjenner bare den **siste** oppgaven for hver node, ingen dato per gjest: en gjest som ikke var med i den oppgaven, har ingen pålitelig dato, så kortet viser heller ingen enn en feil.

## Filtrere og gi nytt navn til gjester

```yaml
type: custom:proxmox-card
exclude:
  - openwrt        # etter navn (eller del av navnet)
  - "120"          # etter ID
guests:
  "104":           # nøkkel = ID eller nøyaktig navn
    name: Router
    icon: mdi:router-wireless
  docker:
    icon: mdi:docker
```

- En **numerisk** verdi samsvarer med nøyaktig ID; en **tekst** samsvarer med nøyaktig navn eller en del av navnet (uten hensyn til store og små bokstaver).
- `include` og `exclude` gjelder overalt: liste, tellere i overskriften og sortering. Er begge angitt, vinner `exclude`.
- `include` og `exclude` finnes også i den visuelle redigeringen («Filtre»). Navn og ikoner (`guests`) finnes i redigeringens seksjon «Gjestenes navn og ikoner» (én linje per funnet gjest, nøkkel = ID), eller i YAML.
- Sortering etter navn bruker det viste navnet, altså ditt eget navn.

## Kort for én gjest

For å vise én enkelt VM eller container et annet sted på et dashbord legger du til «Proxmox Guest Card» fra kortvelgeren, eller i YAML:

```yaml
type: custom:proxmox-guest-card
guest: 104            # gjestens ID eller navn
show_details: true    # kurver for CPU / RAM / nettverk og varsler foldet ut (standard)
```

Det er den samme flisen som i hovedkortet (målere, nettverk, merker, knapper og menyen «⋯»), uten overskrift eller seksjoner. Hovedkortets visningsinnstillinger gjelder (`show_actions`, `show_history`, `show_network`, `show_ip`, `show_badges`, `show_snapshots`, `show_host_share`, `tap_action`, `thresholds`, `language`…), og den visuelle redigeringen viser gjestene som ble funnet.

## Terskler for målerne

| Måler | Oransje fra | Rød fra |
|---|---|---|
| `cpu` | 70 % | 90 % |
| `memory` | 80 % | 95 % |
| `disk` (noder, gjester, lagring) | 80 % | 90 % |
| `temperature` (fysiske disker) | 55 °C | 70 °C |
| `wear` (diskenes slitasje) | 70 % | 90 % |
| `io` (nodens IO delay) | 5 % | 15 % |
| `pressure` (gjestens trykk, i %) | 10 % | 30 % |
| `cpu_temperature` (nodens CPU-temperatur) | 75 °C | 90 °C |
| `forecast` (dager før en lagring er full i tempoet fra de siste 7 dagene; lavere = verre) | 30 dager | 7 dager |
| `backup_age` (timer siden en nodes siste fullførte sikkerhetskopi) | 26 t | 50 t |
| `snapshot_age` (dager siden en gjests eldste øyeblikksbilde ble laget) | 14 dager | 30 dager |
| `certificate` (dager før en nodes sertifikat utløper; lavere = verre) | 30 dager | 7 dager (også rød etter utløp) |

Du kan overstyre bare noen av verdiene; de øvrige beholder standarden.

## Farger og temaer

Kortet bruker fargene fra Home Assistant-temaet (`--success-color`, `--warning-color`, `--error-color`…). Et tema kan også angi dem bare for dette kortet:

```yaml
# i et tema (themes.yaml)
mitt_tema:
  proxmox-card-accent: "#1e88e5"     # aksentfarge (kortets innstilling accent: går foran)
  proxmox-card-ok: "#2e7d32"         # grønn: på nett, normale målere
  proxmox-card-warning: "#f9a825"    # oransje
  proxmox-card-critical: "#c62828"   # rød
  proxmox-card-off: "#9e9e9e"        # stoppet, ukjent
  proxmox-card-tile: "rgba(127,127,127,.08)"   # flisenes bakgrunn
  proxmox-card-line: "rgba(127,127,127,.15)"   # linjer og kanter
```

I et tema blir hvert navn CSS-variabelen `--proxmox-card-…`. Uten tema kan du også sette disse variablene med card-mod, men det er ikke nødvendig.

## Hvilke entiteter brukes?

Kortet går gjennom entitetene der plattformen er `proxmoxve_custom`, grupperer dem per enhet og gjenkjenner deretter rollen ut fra oversettelsesnøkkelen eller identifikatoren:

| Enhet | Leste roller |
|---|---|
| **Node** | status, CPU, minne (% eller brukt / totalt), disk (% eller brukt / totalt), swap, oppetid, belastning 1 / 5 / 15 min, IO delay, temperaturer (maskinvaresensorer, uten oversettelsesnøkkel), versjon, replikering mislyktes, knapper «⋯» (start_all, stop_all, suspend_all, backup_all, reboot, shutdown, wakeonlan), sertifikatets utløp, abonnement, oppdatering tilgjengelig og antall oppdateringer, oppdateringsentitet (`update`, ny Proxmox VE-versjon), sikkerhetskopiering pågår, mislykkede oppgaver |
| **VM (QEMU)** og **container (LXC)** | status (detaljert hvis den rå «Status» finnes), gjeldende node, CPU, minne, disk, IP-adresse, oppetid, låst, gjesteagent, helse, andel av verten (CPU / minne), knappene start / shutdown / reboot / stop / snapshot og de i menyen «⋯» (suspend, resume, hibernate, reset, backup, unlock) |
| **Lagring** (`Storage node/navn`) | brukt disk (%), lagring aktiv |
| **Fysisk disk** (`Disk node: modell`) | helse, temperatur, slitasje (eller gjenværende levetid), driftstimer, strømsykluser, usikre avstengninger |
| **ZFS-pool** (`ZFS node: pool`) | tilstand, belegg (%), størrelse, brukt |
| **Proxmox Cluster** | CPU, minne, quorum, Ceph-helse og -belegg, gjester uten sikkerhetskopi, HA-tilstand (aktivert / deaktivert), HA-ressurser i feil, HA-styringen svarer ikke, knapper for å aktivere / deaktivere HA |

Enhetstypen utledes fra navnet og modellen (`Node …`, `QEMU … (109)`, `LXC … (516)`, `Storage …`, `Disk …`, `ZFS …`). Tallet i parentes blir den viste VMID-en.

> **Viktig**: en del av integrasjonens entiteter er **deaktivert som standard** (minne, knapper osv.). Viser en måler «–», eller mangler det knapper, aktiver entiteten: Innstillinger → Enheter og tjenester → *Proxmox VE Custom* → enheten → deaktiverte entiteter → ⚙ → **Aktiver**, og last deretter inn integrasjonen på nytt om nødvendig.

## Handlingsknapper

| Knapp | Synlig når | Entitet som brukes |
|---|---|---|
| Start | gjesten er stoppet | knappen «Start» |
| Slå av | gjesten kjører | knappen «Shutdown» |
| Start på nytt | gjesten kjører | knappen «Reboot» |
| Tvunget stopp | gjesten kjører og det finnes ingen knapp «Shutdown» | knappen «Stop» |

**Slå av**, **Start på nytt** og **Tvunget stopp** krever et **ekstra klikk** innen 4 sekunder (knappen blir rød). **Start** utføres med en gang.

På Proxmox-siden trenger integrasjonens bruker rettigheten `VM.PowerMgmt`; uten den lager ikke integrasjonen knappene.

### Menyen «⋯»

De øvrige handlingene ligger i en meny «⋯», til høyre for en gjests knapper og øverst til høyre på flisen til en node eller klyngen. Menyen tilbyr bare det som er mulig i gjeldende tilstand, og bare hvis den tilsvarende knappentiteten finnes (i integrasjonen **alle deaktivert som standard**). Bare én meny er åpen om gangen; den lukkes etter en handling.

| Hvor | Handling | Synlig når | Bekreftelse |
|---|---|---|---|
| Gjest | Gjenoppta | gjesten er satt på pause eller i dvalemodus | nei |
| Gjest | Sett på pause, Tilbakestill | gjesten kjører | ja |
| Gjest (VM) | Dvalemodus | VM-en kjører | ja |
| Gjest | Ta sikkerhetskopi nå | alltid | ja |
| Gjest | Lås opp | gjesten er låst | ja |
| Node | Wake-on-LAN | noden er frakoblet | nei |
| Node | Start / stopp / sett på pause / ta sikkerhetskopi av alle gjester, start noden på nytt, slå av noden | noden er på nett | ja |
| Klynge | Aktiver / deaktiver HA | avhengig av HA-tilstanden | ja |

For å skjule alle knapper og menyer: `show_actions: false`.

> Seksjoner og informasjon uten tilsvarende entitet (for eksempel ingen SMART-disker, ingen gjesteagent) vises rett og slett ikke.

## Feilsøking

| Symptom | Sannsynlig årsak / løsning |
|---|---|
| «Fant ingen Proxmox-entiteter» | Integrasjonen Proxmox VE Custom er ikke installert, eller ingen node / gjest følges i innstillingene. Med bare den innebygde Proxmox VE-integrasjonen i Home Assistant finner kortet ingenting brukbart |
| Kortet finnes ikke i kortvelgeren | Ressursen er ikke lagt til, eller hurtigbuffer: sjekk `/local/proxmox-card.js` (type modul) og trykk Ctrl+F5 |
| RAM- eller diskmåler på «–» | Minne- / diskentiteten er deaktivert som standard: aktiver den (se ovenfor). En stoppet container rapporterer disken sin som «ukjent» |
| Ingen knapper | Entitetene `button.*` er deaktivert, eller rettigheten `VM.PowerMgmt` mangler i Proxmox. Den visuelle redigeringen sier fra under innstillingen «Strømknapper» («6 av 6 gjester har strømknapper…» eller «Fant ingen strømknapp…») |
| En gjest mangler | Maler følges aldri; sjekk også `node` og `show_stopped` |
| Ingen IP vises | Sensoren «IP address» mangler: krever gjesteagenten (VM) eller `VM.Audit` (LXC) |
| Feil sensor gjenkjent, manglende informasjon | Klikk på **Kopier diagnostikk** (nederst) i kortets visuelle redigering, [opprett deretter en issue](https://github.com/aubierr/ha-proxmox-card/issues/new/choose) og lim den inn: den viser hva kortet gjenkjente (enheter, roller, ignorerte entiteter) og versjonene. Den inneholder entitets-ID-ene dine: les gjennom før du sender |

## Utvikling

Prosjektet er én JavaScript-fil uten byggetrinn: [`dist/proxmox-card.js`](dist/proxmox-card.js).

En testside med et simulert `hass`-objekt ligger i [`test/`](test/index.html). ES-moduler lastes ikke via `file://`, så det trengs en liten server:

```bash
python -m http.server 8765
# åpne deretter http://localhost:8765/test/index.html
```

Testsidens parametere: `?lang=en` (språk), `?theme=dark`, `?w=560` (kortets bredde i px), `?single=1` (ett enkelt kort), `?shot=1` (uten knapp, for skjermbilder), `?cfg={…}` (JSON som flettes inn i konfigurasjonen), `?guest=104` (kort for én gjest), `?calm=1` (ingen varsler), `?legacy=1` (gammelt domene). Ikonene lastes fra internett (jsDelivr).

Skjermbildene i README (`docs/screenshots/`) tas fra denne siden med Edge eller Chrome i headless-modus:

```bash
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=800,2057 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-light.png "http://localhost:8765/test/index.html?lang=en&single=1&w=760&shot=1"
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=800,2057 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-dark.png "http://localhost:8765/test/index.html?lang=en&single=1&w=760&shot=1&theme=dark"
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=500,1871 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-mobile.png "http://localhost:8765/test/index.html?lang=fr&single=1&w=460&shot=1&theme=dark&cfg=%7B%22node%22%3A%22pve%22%7D"
```

Vinduets høyde (`--window-size`) må følge kortets høyde: juster den når kortet vokser.

Nettdemoen bygges fra den samme siden: `node test/demo/build.mjs` skriver `test/demo/out/` (siden med simulerte data og innebygde ikoner, pluss en kopi av kortet), som kan publiseres som en statisk side.

### Automatiske sjekker

Arbeidsflyten [`validate.yml`](.github/workflows/validate.yml) kjører ved hvert push og hver uke:

- **HACS**: offisiell validering av repositoryet ([hacs/action](https://github.com/hacs/action));
- **JavaScript**: syntakssjekk av modulen;
- **Oversettelser**: `node test/check-i18n.mjs` sjekker at kortets og redigeringens 20 språk er komplette, inkludert flertallsformer («1 failed task», «5 nieudanych zadań»);
- **Hjelpefunksjoner**: `node test/check-format.mjs` sjekker formateringen av størrelser, nettverkshastighet, fyllingsprognose og nettverkskurve;
- **DOM**: `node test/check-dom.mjs` sjekker at kortet oppdateres på stedet (bare det som endres, berøres, ikonenes innhold beholdes);
- **Entiteter**: `node test/check-roles.mjs` sjekker rollen hver entitet i integrasjonen får (120 oversettelsesnøkler). Legger integrasjonen til eller gir nytt navn til en entitet, legg den til i testens tabell;
- **Versjon**: `node test/check-version.mjs` sjekker at kortet (`VERSION`), endringsloggens første oppføring og, ved en tagg, selve taggen oppgir samme versjon.

### Publisere en versjon

1. Oppdater `VERSION` i [`dist/proxmox-card.js`](dist/proxmox-card.js) og legg til oppføringen `## x.y.z` øverst i [`CHANGELOG.md`](CHANGELOG.md).
2. Push til `main` og push deretter taggen: `git tag vx.y.z && git push origin vx.y.z`.
3. Arbeidsflyten [`release.yml`](.github/workflows/release.yml) kjører sjekkene på nytt og publiserer GitHub-releasen med versjonens notater fra endringsloggen; HACS tilbyr den deretter.

Endringsloggen er skrevet på fransk.

## Takk

- [dougiteixeira/proxmoxve](https://github.com/dougiteixeira/proxmoxve) for Proxmox VE-integrasjonen.

## Lisens

[MIT](LICENSE)
