# ha-proxmox-card

[English](README.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Nederlands](README.nl.md) | [Polski](README.pl.md) | [Italiano](README.it.md) | [Español](README.es.md) | **Svenska** | [Dansk](README.da.md) | [Norsk](README.nb.md) | [Português](README.pt.md) | [Português (Brasil)](README.pt-BR.md) | [Čeština](README.cs.md) | [Русский](README.ru.md) | [Українська](README.uk.md) | [简体中文](README.zh-Hans.md)

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://hacs.xyz)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Validate](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml)

Ett Lovelace-kort för Home Assistant som visar din **Proxmox VE**-infrastruktur: noder, virtuella maskiner (QEMU) och containrar (LXC), med mätare för CPU / RAM / disk och åtgärdsknappar.

Det bygger på integrationen [**Proxmox VE Custom**](https://github.com/dougiteixeira/proxmoxve) av dougiteixeira (domänen `proxmoxve_custom` sedan 6.0): ren JavaScript, inga beroenden (ingen Mushroom, card-mod eller button-card), automatiskt ljust / mörkt tema.

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin) **Öppna kortet i HACS**

<p align="center">
  <img src="docs/screenshots/card-light.png" width="48%" alt="Proxmox-kortet, ljust tema">
  <img src="docs/screenshots/card-dark.png" width="48%" alt="Proxmox-kortet, mörkt tema">
</p>
<p align="center">
  <img src="docs/screenshots/card-mobile.png" width="300" alt="Proxmox-kortet på en smal skärm (telefon), på franska">
</p>

## Innehåll

- [Funktioner](#funktioner)
- [Krav](#krav)
- [Installation](#installation)
- [Konfiguration](#konfiguration)
- [Historik, säkerhetskopia och kluster](#historik-säkerhetskopia-och-kluster)
- [Storlekar, tryck och ögonblicksbilder](#storlekar-tryck-och-ögonblicksbilder)
- [Nätverk in och ut](#nätverk-in-och-ut)
- [ZFS, Ceph, säkerhetskopior, certifikat, prenumeration, replikering och HA](#zfs-ceph-säkerhetskopior-certifikat-prenumeration-replikering-och-ha)
- [Säkerhetskopior](#säkerhetskopior)
- [Filtrera och byta namn på gäster](#filtrera-och-byta-namn-på-gäster)
- [Kort för en enskild gäst](#kort-för-en-enskild-gäst)
- [Tröskelvärden för mätarna](#tröskelvärden-för-mätarna)
- [Färger och teman](#färger-och-teman)
- [Vilka entiteter används?](#vilka-entiteter-används)
- [Åtgärdsknappar](#åtgärdsknappar)
- [Felsökning](#felsökning)
- [Utveckling](#utveckling)
- [Licens](#licens)

## Funktioner

- **Automatisk identifiering**: inga entiteter att räkna upp, kortet hittar varje entitet från integrationen `proxmoxve_custom` (eller `proxmoxve` före version 6.0 av integrationen).
- **Sammanfattande rubrik**: noder online, virtuella maskiner och containrar som körs (orange eller röd pill när en nod är offline).
- **Klusteröversikt**: från 2 noder en ruta ”Kluster” (total CPU och RAM, noder online, förlorat kvorum markerat).
- **Varningar**: pills under rubriken, bara när de gäller: uppdateringar tillgängliga, säkerhetskopiering pågår, misslyckade uppgifter, inaktiv lagring, trasig disk, degraderad ZFS-pool, Ceph-varning eller -fel, gäster utan säkerhetskopia, certifikat som snart går ut, ogiltig prenumeration, lagring som fylls, gäster med en gammal ögonblicksbild. När muspekaren hålls över en pill visas detaljerna (senaste misslyckade uppgifter, Ceph-kontroller som fallerar, certifikatets utfärdare, prenumerationens förfallodatum…); ett klick öppnar entiteten bakom.
- **Nodrutor**: status, drifttid, ringar för CPU / RAM / disk, historikkurvor för CPU och RAM (24 h som standard, lästa från Home Assistants historik), swap-stapel, sedan ett band med systembelastning (1 min, plus 5 / 15 min om de sensorerna är aktiverade), IO delay (orange / röd enligt `thresholds.io`), CPU-temperatur (hårdvarusensorer, `thresholds.cpu_temperature`) och datum för senaste säkerhetskopia (röd om den misslyckades); Proxmox-versionen är en pill bredvid nodens namn, med den nya versionen när en finns.
- **Gästlista** (VM och LXC): status, namn, ID, nod (i ett kluster), IP-adress, drifttid, mätare för CPU / RAM / disk, använd andel av värden (”3,9 % av värden”) och märken (låst, gästagenten svarar inte, problem rapporterat, replikering misslyckad).
- **Verkliga storlekar**: ledigt och totalt utrymme på lagringar, använt / totalt minne och disk för noder och gäster (visas, eller vid hovring).
- **Tryck**: orange eller rött märke på en gäst vars CPU, minne eller IO är mättat (PSI-mätningar från Proxmox).
- **Ögonblicksbilder**: antal ögonblicksbilder för varje gäst och en knapp för att skapa en (med bekräftelse); antalet blir orange eller rött när den äldsta ögonblicksbilden har legat kvar för länge (`thresholds.snapshot_age`), med en varningspill.
- **Detaljer vid hovring**: noder offline på pillen ”online”, alla IP-adresser för en gäst per gränssnitt, antal vCPU på CPU-mätaren, nodens prenumeration på versionspillen, HA-resursens läge på HA-pillen.
- **Nätverk per gäst**: genomströmning in och ut (eller totalen sedan start) under varje gäst som körs, i byte eller bitar per sekund.
- **Sortering av gäster**: i konfigurationen (kriterium, riktning, gruppering VM / LXC och gruppernas ordning) och med knappar på kortet (Typ och Nod för att gruppera, sedan ID / Namn / Status / CPU / RAM; CPU och RAM sätter de mest belastade först; ett andra klick på det aktiva kriteriet vänder riktningen). Valet med knapparna gäller tills sidan laddas om.
- **Hopfällbara sektioner**: ett klick på en sektions rubrik fäller ihop den (sparas i webbläsaren); `collapsed` anger standardläget.
- **Layout**: gäster och diskar går över till 2 kolumner när kortet är brett (`guest_columns`), valbar accentfärg (`accent`), valbar ordning på sektionerna (`section_order`).
- **Säkerhetskopior**: datum, längd och resultat för den senaste säkerhetskopian på varje nod, varning när den blir för gammal (schemat kan ha stannat), pågående säkerhetskopiering med dess gäster och längd (animerat märke på de gästerna), en sektion ”Säkerhetskopior” och säkerhetskopiering startad från kortet till den lagring du väljer (se [Säkerhetskopior](#säkerhetskopior)).
- **Prognos för fyllnad**: utifrån de senaste 7 dagarnas historik visar varje lagring, ZFS-pool och Ceph som fylls ”full om ~23 d”, med en varningspill när datumet närmar sig.
- **Sökning och filtret ”Problem”**: från 6 gäster ett sökfält (namn eller ID) och en knapp som bara behåller gäster med en varning.
- **Detaljer för en gäst**: pilen bredvid namnet fäller ut dess kurvor för CPU, RAM och nätverk (in / ut, med periodens topp) och dess varningar i klartext.
- **Kort för en enskild gäst** (`custom:proxmox-guest-card`): rutan för en VM eller container, att placera var som helst (se nedan).
- **Kompakt läge** (`compact`): staplar i stället för ringar, utan kurvor, för små instrumentpaneler.
- **Tangentbordsåtkomligt**: rutor och pills nås med Tab och öppnas med Enter; ikonknappar har ett namn för skärmläsare.
- **Lätt**: kortet uppdateras bara när ett av de visade värdena ändras, inte vid varje händelse i hemmet; klassificeringen av entiteterna sparas tills registret ändras.
- **Teman**: färger som kan ställas in från ett Home Assistant-tema (se [Färger och teman](#färger-och-teman)).
- **Filter**: visa bara vissa gäster (`include`) eller dölja några (`exclude`), byta namn och ikon på dem (`guests`).
- **Lagring**: beläggning för varje lagring (lokal, LVM, utdelningar…) och en indikator aktiv / inaktiv, plus **ZFS-pooler** (tillstånd `ONLINE`, `DEGRADED`…) och **Ceph** (klustrets hälsa och beläggning).
- **Fysiska diskar**: SMART-hälsa, temperatur, slitage, drifttimmar, strömcykler (↻) och osäkra avstängningar (⚡).
- **Färgade mätare** (ringar för noder, gradientstaplar på andra ställen): grönt, orange, rött enligt valbara tröskelvärden.
- **Åtgärdsknappar**: starta, stäng av, starta om, med ett andra klick för att bekräfta riskabla åtgärder; en meny ”⋯” för övriga åtgärder för gäster (pausa, återuppta, viloläge, återställ, säkerhetskopiera, lås upp), noder (starta / stoppa / pausa / säkerhetskopiera alla gäster, starta om, stäng av, Wake-on-LAN) och klustret (aktivera / inaktivera HA).
- **Detaljfönster**: ett klick på en nod eller gäst öppnar dess entitets mer info-dialog, eller en annan åtgärd med `tap_action` (gå till en instrumentpanel, öppna en URL…). Menyerna ”⋯” stängs med Esc eller ett klick utanför.
- **Responsivt**: layouten följer kortets bredd (container queries); på ett smalt kort hamnar gästernas mätare under namnet och rubrikens pills döljs.
- **Visuell redigerare** med tips (hur många gäster som har knappar, hur många lagringar och diskar som hittades, vilka entiteter som ska aktiveras) och en knapp **Kopiera diagnostik**; redigeraren och kortet är översatta till **20 språk** (engelska, franska, tyska, spanska, italienska, portugisiska, nederländska, polska, tjeckiska, svenska, danska, norska, finska, ryska, ukrainska, turkiska, rumänska, ungerska, japanska, kinesiska), valda automatiskt efter Home Assistant.
- Respekterar `prefers-reduced-motion`.

## Krav

- En aktuell Home Assistant (2024.x eller senare; kortet läser entitets- och enhetsregistret som exponeras för gränssnittet).
- Integrationen [Proxmox VE Custom](https://github.com/dougiteixeira/proxmoxve) installerad och konfigurerad, helst version 6.0 eller senare ([lägg till i HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=dougiteixeira&repository=proxmoxve&category=integration)). Kortet fungerar inte med den inbyggda Proxmox VE-integrationen i Home Assistant.

### Integration 6.0: byte av domän

Sedan version 6.0 heter integrationen **Proxmox VE Custom** och domänen ändrades från `proxmoxve` till `proxmoxve_custom` (för att kunna samexistera med den inbyggda Proxmox VE-integrationen i Home Assistant, som använder `proxmoxve`). Kortet följer bytet av sig självt:

- finns det entiteter från `proxmoxve_custom` använder kortet bara dem och ignorerar den inbyggda integrationens entiteter, även om båda är installerade;
- annars läser det entiteterna från `proxmoxve` (integration 5.x, ännu inte migrerad).

Inget behöver ändras i kortets konfiguration. Migreringen av själva integrationen beskrivs i dess [versionsanteckningar för 6.0](https://github.com/dougiteixeira/proxmoxve/releases/tag/6.0.1) (säkerhetskopia, övergångsversionen 6.0.0b0, sedan ominstallation).

## Installation

### Med HACS (rekommenderas)

Kortet finns i HACS standardkatalog, inget repository behöver läggas till:

1. Öppna **HACS** och sök efter **Proxmox Card**.
2. Öppna det och klicka på **Ladda ner**.
3. Ladda om webbläsaren (Ctrl+F5).

Eller med ett klick (kräver [My Home Assistant](https://my.home-assistant.io) inställt med adressen till din instans):

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin)

<details>
<summary>Hittar du inte kortet i sökningen? Lägg till det som anpassat repository</summary>

Med en äldre HACS, eller om katalogen ännu inte har uppdaterats:

1. HACS → menyn ⋮ → **Anpassade repositories**.
2. Lägg till `https://github.com/aubierr/ha-proxmox-card`, typ **Dashboard** (Lovelace).
3. Installera **Proxmox Card** och ladda om webbläsaren (Ctrl+F5).

</details>

### Manuellt

1. Kopiera [`dist/proxmox-card.js`](dist/proxmox-card.js) till `/config/www/`.
2. Inställningar → Instrumentpaneler → ⋮ → **Resurser** → **Lägg till resurs**:
   - URL: `/local/proxmox-card.js`
   - Typ: **JavaScript-modul**
3. Ladda om webbläsaren.

## Konfiguration

Lägg till kortet från den visuella redigeraren (”Proxmox Card”) eller i YAML:

```yaml
type: custom:proxmox-card
title: Proxmox
```

Fullständigt exempel:

```yaml
type: custom:proxmox-card
title: Homelab
node: pve                # behåll bara enheter vars namn innehåller "pve"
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
group_by_type: false     # true = först VM, sedan LXC (eller tvärtom med type_order)
group_by_node: false     # true = gäster grupperade per nod (kluster)
type_order: vm_first     # vm_first | lxc_first
show_cluster: true       # klusteröversikt från 2 noder
show_history: true       # historikkurvor för nodernas CPU / RAM
history_hours: 24        # period: 6, 12, 24, 48 eller 72
show_backup: true        # datum för senaste säkerhetskopia
show_network: true       # nätverk in / ut för varje gäst
show_sizes: true         # storlekar (ledigt / totalt, använt / totalt)
show_pressure: true      # märke för CPU- / minnes- / IO-tryck
show_snapshots: true     # antal ögonblicksbilder och knappen "skapa"
show_host_share: true    # andel av värden som varje gäst använder
show_temperature: true   # nodernas CPU-temperatur (hårdvarusensorer)
show_forecast: true      # prognos för lagringens fyllnad
show_filter_bar: true    # sökning och filtret "Problem" (från 6 gäster)
compact: false           # kompakt läge
show_backup_section: true   # sektionen "Säkerhetskopior"
backup:                  # säkerhetskopiering startad från kortet (menyerna "⋯")
  storage: pbs           # ID för Proxmox-lagringen
  mode: snapshot         # snapshot | suspend | stop
network_mode: rate       # rate (per sekund) | total (sedan start)
network_unit: bytes      # bytes (kB/s, MB/s…) | bits (kbit/s, Mbit/s…)
guest_columns: auto      # auto (2 kolumner om brett) | 1 | 2
collapsed: [disks]       # sektioner hopfällda som standard: nodes, guests, storage, disks
section_order: [guests, nodes]   # dessa sektioner först, övriga efter
tap_action:              # åtgärd vid klick på en ruta (standard: entitetens dialog)
  action: navigate
  navigation_path: /dashboard-proxmox
accent: "#1e88e5"         # accentfärg (valfri CSS-färg)
exclude: [openwrt, "120"]   # dölj dessa gäster (ID eller namn)
# include: [100, docker]    # eller visa bara dessa
guests:                     # eget namn och egen ikon (nyckel = ID eller namn)
  "104": { name: Router, icon: mdi:router-wireless }
language: sv
thresholds:
  cpu:         { warning: 60, critical: 85 }
  memory:      { warning: 80, critical: 95 }
  disk:        { warning: 80, critical: 90 }
  temperature: { warning: 55, critical: 70 }
  wear:        { warning: 70, critical: 90 }
  io:          { warning: 5,  critical: 15 }
  pressure:    { warning: 10, critical: 30 }
  certificate: { warning: 30, critical: 7 }   # dagar innan det går ut
  cpu_temperature: { warning: 75, critical: 90 }   # °C
  forecast:    { warning: 30, critical: 7 }    # dagar innan en lagring är full
  backup_age:  { warning: 26, critical: 50 }   # timmar sedan en nods senaste säkerhetskopia
  snapshot_age: { warning: 14, critical: 30 }  # dagar sedan en gästs äldsta ögonblicksbild
```

| Alternativ | Typ | Standard | Beskrivning |
|---|---|---|---|
| `title` | text | `Proxmox` | Kortets rubrik |
| `node` | text | *(tom)* | Filter: behåller bara noder, VM och containrar vars enhetsnamn (eller överordnade enhets namn) innehåller denna text, utan hänsyn till skiftläge |
| `show_nodes` | boolesk | `true` | Visa nodrutorna |
| `show_qemu` | boolesk | `true` | Visa virtuella maskiner |
| `show_lxc` | boolesk | `true` | Visa LXC-containrar |
| `show_stopped` | boolesk | `true` | Visa även stoppade gäster (nedtonade) |
| `show_actions` | boolesk | `true` | Visa åtgärdsknapparna |
| `show_ip` | boolesk | `true` | Visa gästens IP-adress |
| `show_uptime` | boolesk | `true` | Visa drifttiden för gäster som körs |
| `show_badges` | boolesk | `true` | Gästmärken: låst, gästagenten svarar inte, problem rapporterat |
| `show_alerts` | boolesk | `true` | Varningspills (uppdateringar, säkerhetskopia, misslyckade uppgifter, inaktiv lagring, trasig disk, ZFS, Ceph, gäster utan säkerhetskopia, certifikat, prenumeration, prognos) |
| `show_storage` | boolesk | `true` | Sektionen lagring (med ZFS-pooler och Ceph) |
| `show_disks` | boolesk | `true` | Sektionen fysiska diskar (SMART) |
| `show_swap` | boolesk | `true` | Swap-mätare på noderna |
| `show_load` | boolesk | `true` | Systembelastning och IO delay på noderna |
| `show_version` | boolesk | `true` | Proxmox VE-version på noderna, med den nya versionen om en finns (”PVE 9.2.26 → 9.2.27”) |
| `show_sort` | boolesk | `true` | Sorteringsknappar i gästsektionens rubrik |
| `sort` | text | `id` | Sortering av gäster: `id`, `name`, `status` (de som körs först), `cpu` eller `mem` (mest belastade först, stoppade sist) |
| `sort_dir` | text | `asc` | Riktning: `asc` (stigande, uppifrån och ner ↓) eller `desc` (fallande ↑) |
| `group_by_node` | boolesk | `false` | Gruppera gäster per nod, med en rubrik per nod (kluster från 2 noder). Utan gruppering står noden på varje gästs detaljrad |
| `group_by_type` | boolesk | `false` | Gruppera VM och LXC-containrar; sorteringen gäller inom varje grupp |
| `type_order` | text | `vm_first` | Gruppernas ordning: `vm_first` (först VM, sedan LXC) eller `lxc_first` |
| `show_cluster` | boolesk | `true` | Ruta med klusteröversikt (från 2 noder) |
| `show_history` | boolesk | `true` | Historikkurvor för CPU och RAM på noderna (och i en gästs detaljer) |
| `history_hours` | tal | `24` | Kurvornas period i timmar: `6`, `12`, `24`, `48` eller `72` |
| `show_backup` | boolesk | `true` | Datum för nodens senaste säkerhetskopia (entiteten ”Last backup”, inaktiverad som standard i integrationen) |
| `show_network` | boolesk | `true` | Nätverk in och ut under varje gäst som körs (entiteterna ”Network in / out”, inaktiverade som standard) |
| `network_mode` | text | `rate` | `rate`: genomströmning per sekund, beräknad av kortet; `total`: volym sedan gästen startade |
| `network_unit` | text | `bytes` | Enhet för genomströmningen: `bytes` (kB/s, MB/s…) eller `bits` (kbit/s, Mbit/s…) |
| `show_sizes` | boolesk | `true` | Verkliga storlekar: ”660 GB ledigt / 2,00 TB” på lagringar, ”19,5 / 32 GB” under nodernas och gästernas mätare |
| `show_pressure` | boolesk | `true` | Tryckmärke (CPU, minne eller IO) på gäster över `thresholds.pressure` |
| `show_snapshots` | boolesk | `true` | Antal ögonblicksbilder för gästen och knappen ”Skapa ögonblicksbild” (andra klick för att bekräfta); ålder på den äldsta ögonblicksbilden och varning enligt `thresholds.snapshot_age` |
| `show_forecast` | boolesk | `true` | Prognos för fyllnad av lagringar, ZFS-pooler och Ceph: beläggningens lutning över 7 dagars historik, visas om lagringen skulle bli full inom ett år. Varningspill enligt `thresholds.forecast` |
| `show_filter_bar` | boolesk | `true` | Sökfält (namn eller ID) och knappen ”Problem” ovanför gästerna, från 6 gäster. Esc rensar sökningen |
| `show_backup_section` | boolesk | `true` | Sektionen ”Säkerhetskopior”: varje nods senaste uppgift, pågående uppgift, gäster utan säkerhetskopia (kräver `show_backup`) |
| `backup` | objekt | *(tom)* | `storage` (ID för Proxmox-lagringen) och `mode` (`snapshot`, `suspend`, `stop`): ”Säkerhetskopiera nu” och ”Säkerhetskopiera alla gäster” använder då integrationens åtgärd `proxmoxve_custom.backup` mot denna lagring, se [Säkerhetskopior](#säkerhetskopior) |
| `compact` | boolesk | `false` | Kompakt läge: staplar i stället för ringar på noderna, utan kurvor eller sekundära rader (nätverk, storlekar, andel av värden) |
| `show_temperature` | boolesk | `true` | Nodens CPU-temperatur i bandet belastning / IO delay; övriga temperatursensorer vid hovring. Kräver integrationens hårdvarusensorer (PVE-mods och lm-sensors på värden) |
| `show_host_share` | boolesk | `true` | Andel av värdens CPU och RAM som varje gäst använder, under dess mätare (entiteterna ”CPU used of host” och ”Memory used of host”, inaktiverade som standard) |
| `guest_columns` | text | `auto` | Kolumner för gäst- och disklistorna: `auto` (2 kolumner när kortet är minst 900 px brett), `1` eller `2` |
| `collapsed` | lista | *(tom)* | Sektioner hopfällda som standard: `nodes`, `guests`, `storage`, `disks` |
| `section_order` | lista | *(tom)* | Sektionernas ordning: de angivna först, övriga efter i standardordning (noder, gäster, lagring, diskar). Använd alternativen `show_*` för att dölja en sektion |
| `tap_action` | åtgärd | entitetens dialog | Åtgärd vid klick på en ruta (nod, gäst, lagring, disk): en standardåtgärd i Home Assistant (`navigate`, `url`, `perform-action`, `none`…). Pills (varningar, version, HA) öppnar alltid sin entitet |
| `accent` | text eller RGB | Proxmox-orange | Accentfärg: en CSS-färg (`"#1e88e5"`, `teal`…) eller listan `[r, g, b]` från färgväljaren |
| `include` | lista | *(tom)* | Visa bara dessa gäster (ID eller namn). Tom = alla |
| `exclude` | lista | *(tom)* | Dölj dessa gäster (ID eller namn) |
| `guests` | objekt | *(tom)* | Eget namn (`name`) och egen ikon (`icon`) per gäst, se nedan; även i den visuella redigeraren (”Gästernas namn och ikoner”) |
| `thresholds` | objekt | se nedan | Tröskelvärden `warning` / `critical` per mätare, även i den visuella redigeraren (”Tröskelvärden”) |
| `language` | text | `auto` | `auto` (Home Assistants språk) eller en kod: `en`, `fr`, `de`, `es`, `it`, `pt`, `nl`, `pl`, `cs`, `sv`, `da`, `nb`, `fi`, `ru`, `uk`, `tr`, `ro`, `hu`, `ja`, `zh` |

## Historik, säkerhetskopia och kluster

- **Historikkurvor**: kortet hämtar Home Assistants historik (*recorder*) för varje nods CPU- och RAM-entiteter och uppdaterar den var 5:e minut. Om entiteterna är undantagna från recorder visas inga kurvor; `show_history: false` tar bort dem.
- **Senaste säkerhetskopia**: kommer från nodens entitet ”Last backup”, **inaktiverad som standard** i integrationen (Inställningar → Enheter och tjänster → noden → inaktiverade entiteter). Aktivera även ”Backup status” för att få en varning vid fel. Redigeraren talar om när entiteten saknas.
- **Kluster**: rutan visas när klustret har minst 2 noder, utifrån entiteterna på enheten ”Proxmox Cluster”; ett förlorat kvorum markeras.

## Storlekar, tryck och ögonblicksbilder

Dessa uppgifter kommer från entiteter som integrationen **inaktiverar som standard** (Inställningar → Enheter och tjänster → enheten → inaktiverade entiteter). Redigeraren talar om under varje alternativ när de saknas.

| Information | Entiteter att aktivera | Anmärkningar |
|---|---|---|
| Ledigt och totalt utrymme på en **lagring** | ”Disk total” och ”Disk free” för lagringen | Utan dem bara procent. En delad lagring har en ikon, en lagring som är inaktiverad i Proxmox tonas ner |
| Minne och disk för en **nod eller gäst** | ”Memory used” + ”Memory free” (eller ”Memory total”), ”Disk total” | Den saknade totalen härleds från de andra värdena |
| **Tryck** för en gäst | ”CPU pressure”, ”IO pressure”, ”Memory pressure” | Proxmox 9 eller senare. Andelen av tiden som uppgifter väntade på CPU, IO eller minne: en gäst kan vara mättad med CPU:n på 20 % |
| **Ögonblicksbilder** | ”Snapshots” (antal, **inaktiverad som standard** i integrationen) och ”Create snapshot” (knapp) | Knappen ber om bekräftelse och beror på `show_actions`. Med integration 6.0.5 eller senare visas åldern på den äldsta ögonblicksbilden vid hovring; orange efter 14 dagar, rött efter 30 (`thresholds.snapshot_age`), med en pill ”gäster med gamla ögonblicksbilder” |

Ett **sköld**-märke på en gäst betyder att den hanteras av hög tillgänglighet (”HA managed”). En röd pill ”lagring nästan full” visas överst på kortet när en lagring passerar `thresholds.disk.critical` (90 % som standard).

## Nätverk in och ut

Integrationen exponerar för varje VM och container två sensorer, **”Network in”** och **”Network out”**. De är **inaktiverade som standard** (Inställningar → Enheter och tjänster → gästen → inaktiverade entiteter) och är **ackumulerade byteräknare**, inte hastigheter.

- I läget `rate` (standard) räknar kortet ut genomströmningen mellan två på varandra följande avläsningar. Vid laddning läser det de senaste mätningarna från Home Assistants historik för att visa en hastighet direkt; utan historik visas hastigheten efter två avfrågningar från integrationen. En räknare som går bakåt (gästen startades om) visar ”–” en gång.
- I läget `total` visas volymen sedan gästen startade (till exempel ”12,0 GB”).
- `network_unit: bits` räknar om hastigheterna till bitar per sekund (praktiskt för att jämföra med en länkhastighet).
- Raden visas bara under gäster som körs och har sensorerna aktiverade; redigeraren talar om när ingen gäst har dem. `show_network: false` tar bort den.
- I en gästs detaljer (pilen bredvid namnet) visar två kurvor genomströmningen in och ut över `history_hours`, med periodens topp.

## ZFS, Ceph, säkerhetskopior, certifikat, prenumeration, replikering och HA

| Information | Integrationens entitet | Visning |
|---|---|---|
| **ZFS-pooler** | Enheten ”ZFS nod: pool” (tillstånd och beläggning, aktiverade som standard) | Ruta i lagringssektionen, röd kant och tillstånd (`DEGRADED`, `FAULTED`…) när poolen inte är `ONLINE`; pill ”ZFS-pool degraderad” |
| **Ceph** | ”Ceph health” och ”Ceph used percentage” (+ ”Ceph used” / ”Ceph total” för storlekar) för klustret, **inaktiverade som standard** | Rutan ”Ceph” i lagringssektionen; orange (varning) eller röd (fel) pill |
| **Gäster utan säkerhetskopia** | ”Guests without backup” för klustret (kräver integrationens valfria data för klusterhantering) | Pill ”2 gäster utan säkerhetskopia” (lista vid hovring) och ett märke på varje berörd gäst; `include` / `exclude` gäller, `show_backup: false` tar bort båda |
| **Certifikat** | ”Certificate expires” för noden, **inaktiverad som standard** | Orange pill 30 dagar innan det går ut, röd från 7 dagar eller efter att det gått ut (`thresholds.certificate`) |
| **Prenumeration** | ”Subscription” för noden, **inaktiverad som standard** | Röd pill när prenumerationen har gått ut, är ogiltig eller avstängd (inget utan prenumeration) |
| **Replikering** | ”Replication failing” för noden, **inaktiverad som standard** | Röd pill ”replikering misslyckad” (jobb och fel vid hovring) och ett märke på den berörda gästen |
| **Hög tillgänglighet** | ”HA armed state”, ”HA resources in error”, ”CRM master stale” för klustret (valfria data för klusterhantering) | Pill när HA är inaktiverad, när resurser är i fel eller när hanteraren har slutat svara; HA-tillstånd på klusterrutan |

Prefixet ”nod ·” läggs till på pills för certifikat, prenumeration och replikering när det finns flera noder. Pills beror på `show_alerts`, rutor på `show_storage`.

## Säkerhetskopior

Integrationen rapporterar för varje nod den **senaste avslutade säkerhetskopieringsuppgiften** (entiteterna ”Last backup”, ”Backup status” och ”Backup duration”, **inaktiverade som standard**) och den **pågående uppgiften** (”Backup running”, aktiverad som standard). Kortet använder dem så här:

| Vad | Visning |
|---|---|
| Senaste uppgift | I nodens band: ”Senaste säkerhetskopia · 14 min · OK”; vid hovring Proxmox omdöme, uppgiftens gäster och användaren. Röd när uppgiften misslyckades |
| Misslyckad uppgift | Röd pill ”nod · säkerhetskopiering misslyckades (job errors)” |
| För gammal senaste uppgift | Orange pill efter 26 h, röd efter 50 h (”senaste säkerhetskopia för 3 d 2 h sedan”, `thresholds.backup_age`): ett schema som tyst slutade fungera syns |
| Pågående uppgift | Pill ”säkerhetskopiering pågår · 3 gäster · 12 min” och ett animerat märke på varje gäst som säkerhetskopieras |
| Gäster som ingen uppgift täcker | Pill och märke ”2 gäster utan säkerhetskopia” (integrationens valfria data för klusterhantering) |
| Sektionen ”Säkerhetskopior” | En rad per nod (ålder, längd, gäster, omdöme eller pågående uppgift) och listan över gäster utan säkerhetskopia. Dess plats anges med `section_order`; `show_backup_section: false` tar bort den |

### Starta en säkerhetskopiering från kortet

Integrationens knappar ”Back up now” och ”Back up all” fungerar bara om en lagring för säkerhetskopior har valts i integrationens alternativ. Med kortets alternativ `backup` startar menyerna ”⋯” säkerhetskopieringen själva med integrationens åtgärd `proxmoxve_custom.backup`, till den lagring du väljer:

```yaml
backup:
  storage: pbs        # ID för Proxmox-lagringen (Datacenter → Storage)
  mode: snapshot      # snapshot (standard, utan avbrott) | suspend | stop
```

En uppgift som redan pågår startas inte igen (`skip_if_running`). Ett meddelande överst på kortet säger om Proxmox godtog säkerhetskopieringen eller varför den avvisades (behörighet saknas, okänd lagring…). Integrationens användare behöver `VM.Backup` på gästerna och `Datastore.AllocateSpace` på lagringen. Även i den visuella redigeraren (”Säkerhetskopiering startad från kortet”).

> Integrationen känner bara till den **senaste** uppgiften för varje nod, inget datum per gäst: en gäst som inte ingick i den uppgiften har inget tillförlitligt datum, så kortet visar hellre inget än ett felaktigt.

## Filtrera och byta namn på gäster

```yaml
type: custom:proxmox-card
exclude:
  - openwrt        # efter namn (eller del av namn)
  - "120"          # efter ID
guests:
  "104":           # nyckel = ID eller exakt namn
    name: Router
    icon: mdi:router-wireless
  docker:
    icon: mdi:docker
```

- Ett **numeriskt** värde matchar exakt ID; en **text** matchar exakt namn eller en del av namnet (utan hänsyn till skiftläge).
- `include` och `exclude` gäller överallt: lista, räknare i rubriken och sortering. Om båda är angivna vinner `exclude`.
- `include` och `exclude` finns även i den visuella redigeraren (”Filter”). Namn och ikoner (`guests`) finns i redigerarens sektion ”Gästernas namn och ikoner” (en rad per hittad gäst, nyckel = ID), eller i YAML.
- Sortering efter namn använder det visade namnet, alltså det egna namnet.

## Kort för en enskild gäst

För att visa en enda VM eller container någon annanstans på en instrumentpanel, lägg till ”Proxmox Guest Card” från kortväljaren, eller i YAML:

```yaml
type: custom:proxmox-guest-card
guest: 104            # gästens ID eller namn
show_details: true    # kurvor för CPU / RAM / nätverk och varningar utfällda (standard)
```

Det är samma ruta som i huvudkortet (mätare, nätverk, märken, knappar och menyn ”⋯”), utan rubrik eller sektioner. Huvudkortets visningsalternativ gäller (`show_actions`, `show_history`, `show_network`, `show_ip`, `show_badges`, `show_snapshots`, `show_host_share`, `tap_action`, `thresholds`, `language`…), och den visuella redigeraren listar de gäster som hittats.

## Tröskelvärden för mätarna

| Mätare | Orange från | Rött från |
|---|---|---|
| `cpu` | 70 % | 90 % |
| `memory` | 80 % | 95 % |
| `disk` (noder, gäster, lagring) | 80 % | 90 % |
| `temperature` (fysiska diskar) | 55 °C | 70 °C |
| `wear` (diskarnas slitage) | 70 % | 90 % |
| `io` (nodens IO delay) | 5 % | 15 % |
| `pressure` (gästens tryck, i %) | 10 % | 30 % |
| `cpu_temperature` (nodens CPU-temperatur) | 75 °C | 90 °C |
| `forecast` (dagar innan en lagring är full i takten från de senaste 7 dagarna; lägre = värre) | 30 dagar | 7 dagar |
| `backup_age` (timmar sedan en nods senaste avslutade säkerhetskopia) | 26 h | 50 h |
| `snapshot_age` (dagar sedan en gästs äldsta ögonblicksbild skapades) | 14 dagar | 30 dagar |
| `certificate` (dagar innan en nods certifikat går ut; lägre = värre) | 30 dagar | 7 dagar (även rött efter att det gått ut) |

Du kan skriva över bara vissa värden; de andra behåller sina standardvärden.

## Färger och teman

Kortet använder färgerna från Home Assistant-temat (`--success-color`, `--warning-color`, `--error-color`…). Ett tema kan även ange dem bara för detta kort:

```yaml
# i ett tema (themes.yaml)
mitt_tema:
  proxmox-card-accent: "#1e88e5"     # accentfärg (kortets alternativ accent: har företräde)
  proxmox-card-ok: "#2e7d32"         # grönt: online, normala mätare
  proxmox-card-warning: "#f9a825"    # orange
  proxmox-card-critical: "#c62828"   # rött
  proxmox-card-off: "#9e9e9e"        # stoppad, okänd
  proxmox-card-tile: "rgba(127,127,127,.08)"   # rutornas bakgrund
  proxmox-card-line: "rgba(127,127,127,.15)"   # linjer och kanter
```

I ett tema blir varje namn CSS-variabeln `--proxmox-card-…`. Utan tema kan du även ange dessa variabler med card-mod, men det behövs inte.

## Vilka entiteter används?

Kortet går igenom entiteterna vars plattform är `proxmoxve_custom`, grupperar dem per enhet och känner sedan igen deras roll på översättningsnyckeln eller identifieraren:

| Enhet | Lästa roller |
|---|---|
| **Nod** | status, CPU, minne (% eller använt / totalt), disk (% eller använt / totalt), swap, drifttid, belastning 1 / 5 / 15 min, IO delay, temperaturer (hårdvarusensorer, utan översättningsnyckel), version, replikering misslyckad, knappar ”⋯” (start_all, stop_all, suspend_all, backup_all, reboot, shutdown, wakeonlan), certifikatets utgång, prenumeration, uppdatering tillgänglig och antal uppdateringar, uppdateringsentitet (`update`, ny Proxmox VE-version), pågående säkerhetskopiering, misslyckade uppgifter |
| **VM (QEMU)** och **container (LXC)** | status (detaljerad om den råa ”Status” finns), aktuell nod, CPU, minne, disk, IP-adress, drifttid, låst, gästagent, hälsa, andel av värden (CPU / minne), knapparna start / shutdown / reboot / stop / snapshot och de i menyn ”⋯” (suspend, resume, hibernate, reset, backup, unlock) |
| **Lagring** (`Storage nod/namn`) | använd disk (%), lagring aktiv |
| **Fysisk disk** (`Disk nod: modell`) | hälsa, temperatur, slitage (eller återstående livslängd), drifttimmar, strömcykler, osäkra avstängningar |
| **ZFS-pool** (`ZFS nod: pool`) | tillstånd, beläggning (%), storlek, använt |
| **Proxmox Cluster** | CPU, minne, kvorum, Ceph-hälsa och -beläggning, gäster utan säkerhetskopia, HA-tillstånd (aktiverad / inaktiverad), HA-resurser i fel, HA-hanteraren svarar inte, knappar för att aktivera / inaktivera HA |

Enhetstypen härleds från namnet och modellen (`Node …`, `QEMU … (109)`, `LXC … (516)`, `Storage …`, `Disk …`, `ZFS …`). Talet inom parentes blir det visade VMID.

> **Viktigt**: en del av integrationens entiteter är **inaktiverade som standard** (minne, knappar osv.). Om en mätare visar ”–” eller knappar saknas, aktivera entiteten: Inställningar → Enheter och tjänster → *Proxmox VE Custom* → enheten → inaktiverade entiteter → ⚙ → **Aktivera**, och ladda sedan om integrationen vid behov.

## Åtgärdsknappar

| Knapp | Synlig när | Entitet som används |
|---|---|---|
| Starta | gästen är stoppad | knappen ”Start” |
| Stäng av | gästen körs | knappen ”Shutdown” |
| Starta om | gästen körs | knappen ”Reboot” |
| Tvingad stopp | gästen körs och det finns ingen knapp ”Shutdown” | knappen ”Stop” |

**Stäng av**, **Starta om** och **Tvingad stopp** kräver ett **andra klick** inom 4 sekunder (knappen blir röd). **Starta** körs direkt.

På Proxmox-sidan behöver integrationens användare behörigheten `VM.PowerMgmt`; utan den skapar integrationen inte knapparna.

### Menyn ”⋯”

Övriga åtgärder finns i en meny ”⋯”, till höger om en gästs knappar och uppe till höger på en nods eller klustrets ruta. Menyn erbjuder bara det som är möjligt i det aktuella tillståndet, och bara om motsvarande knappentitet finns (i integrationen **alla inaktiverade som standard**). En meny i taget är öppen; den stängs efter en åtgärd.

| Var | Åtgärd | Synlig när | Bekräftelse |
|---|---|---|---|
| Gäst | Återuppta | gästen är pausad eller i viloläge | nej |
| Gäst | Pausa, Återställ | gästen körs | ja |
| Gäst (VM) | Viloläge | VM:en körs | ja |
| Gäst | Säkerhetskopiera nu | alltid | ja |
| Gäst | Lås upp | gästen är låst | ja |
| Nod | Wake-on-LAN | noden är offline | nej |
| Nod | Starta / stoppa / pausa / säkerhetskopiera alla gäster, starta om noden, stäng av noden | noden är online | ja |
| Kluster | Aktivera / inaktivera HA | beroende på HA-tillståndet | ja |

För att dölja alla knappar och menyer: `show_actions: false`.

> Sektioner och uppgifter utan motsvarande entitet (till exempel inga SMART-diskar, ingen gästagent) visas helt enkelt inte.

## Felsökning

| Symptom | Trolig orsak / lösning |
|---|---|
| ”Inga Proxmox-entiteter hittades” | Integrationen Proxmox VE Custom är inte installerad, eller ingen nod / gäst följs i dess alternativ. Med bara den inbyggda Proxmox VE-integrationen i Home Assistant hittar kortet inget användbart |
| Kortet finns inte i kortväljaren | Resursen har inte lagts till, eller cache: kontrollera `/local/proxmox-card.js` (typ modul) och tryck Ctrl+F5 |
| RAM- eller diskmätare på ”–” | Minnes- / diskentiteten är inaktiverad som standard: aktivera den (se ovan). En stoppad container rapporterar sin disk som ”okänd” |
| Inga knappar | Entiteterna `button.*` är inaktiverade, eller behörigheten `VM.PowerMgmt` saknas i Proxmox. Den visuella redigeraren talar om det under alternativet ”Strömknappar” (”6 av 6 gäster har strömknappar…” eller ”Ingen strömknapp hittades…”) |
| En gäst saknas | Mallar följs aldrig; kontrollera även `node` och `show_stopped` |
| Ingen IP visas | Sensorn ”IP address” saknas: kräver gästagenten (VM) eller `VM.Audit` (LXC) |
| Fel sensor igenkänd, information saknas | Klicka i kortets visuella redigerare på **Kopiera diagnostik** (längst ner), [öppna sedan ett ärende](https://github.com/aubierr/ha-proxmox-card/issues/new/choose) och klistra in den: den listar vad kortet kände igen (enheter, roller, ignorerade entiteter) och versionerna. Den innehåller dina entitets-ID:n: läs igenom den innan du skickar |

## Utveckling

Projektet är en enda JavaScript-fil utan byggsteg: [`dist/proxmox-card.js`](dist/proxmox-card.js).

En testsida med ett simulerat `hass`-objekt finns i [`test/`](test/index.html). ES-moduler laddas inte via `file://`, så en liten server behövs:

```bash
python -m http.server 8765
# öppna sedan http://localhost:8765/test/index.html
```

Testsidans parametrar: `?lang=en` (språk), `?theme=dark`, `?w=560` (kortets bredd i px), `?single=1` (ett enda kort), `?shot=1` (utan knapp, för skärmbilder), `?cfg={…}` (JSON som slås ihop med konfigurationen), `?guest=104` (kort för en enskild gäst), `?calm=1` (inga varningar), `?legacy=1` (gammal domän). Ikonerna laddas från internet (jsDelivr).

README-skärmbilderna (`docs/screenshots/`) tas från denna sida med Edge eller Chrome i headless-läge:

```bash
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=800,2057 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-light.png "http://localhost:8765/test/index.html?lang=en&single=1&w=760&shot=1"
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=800,2057 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-dark.png "http://localhost:8765/test/index.html?lang=en&single=1&w=760&shot=1&theme=dark"
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=500,1871 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-mobile.png "http://localhost:8765/test/index.html?lang=fr&single=1&w=460&shot=1&theme=dark&cfg=%7B%22node%22%3A%22pve%22%7D"
```

Fönstrets höjd (`--window-size`) måste följa kortets höjd: justera den när kortet växer.

Onlinedemon byggs från samma sida: `node test/demo/build.mjs` skriver `test/demo/out/` (sidan med simulerade data och inbäddade ikoner, plus en kopia av kortet), att publicera som en statisk sida.

### Automatiska kontroller

Arbetsflödet [`validate.yml`](.github/workflows/validate.yml) körs vid varje push och varje vecka:

- **HACS**: officiell validering av repositoryt ([hacs/action](https://github.com/hacs/action));
- **JavaScript**: syntaxkontroll av modulen;
- **Översättningar**: `node test/check-i18n.mjs` kontrollerar att kortets och redigerarens 20 språk är kompletta, pluralformer inräknade (”1 failed task”, ”5 nieudanych zadań”);
- **Hjälpfunktioner**: `node test/check-format.mjs` kontrollerar formateringen av storlekar, nätverkshastighet, fyllnadsprognos och nätverkskurva;
- **DOM**: `node test/check-dom.mjs` kontrollerar att kortet uppdateras på plats (bara det som ändras rörs, ikonernas innehåll behålls);
- **Entiteter**: `node test/check-roles.mjs` kontrollerar rollen som tilldelas varje entitet i integrationen (120 översättningsnycklar). Om integrationen lägger till eller byter namn på en entitet, lägg till den i testets tabell;
- **Version**: `node test/check-version.mjs` kontrollerar att kortet (`VERSION`), ändringsloggens första post och, vid en tagg, taggen anger samma version.

### Publicera en version

1. Uppdatera `VERSION` i [`dist/proxmox-card.js`](dist/proxmox-card.js) och lägg till posten `## x.y.z` överst i [`CHANGELOG.md`](CHANGELOG.md).
2. Pusha till `main` och pusha sedan taggen: `git tag vx.y.z && git push origin vx.y.z`.
3. Arbetsflödet [`release.yml`](.github/workflows/release.yml) kör kontrollerna igen och publicerar GitHub-releasen med den versionens anteckningar från ändringsloggen; HACS erbjuder den sedan.

Ändringsloggen är skriven på franska.

## Tack

- [dougiteixeira/proxmoxve](https://github.com/dougiteixeira/proxmoxve) för Proxmox VE-integrationen.

## Licens

[MIT](LICENSE)
