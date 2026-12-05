# ha-proxmox-card

[English](README.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Nederlands](README.nl.md) | [Polski](README.pl.md) | [Italiano](README.it.md) | [Español](README.es.md) | [Svenska](README.sv.md) | [Dansk](README.da.md) | [Norsk](README.nb.md) | [Português](README.pt.md) | [Português (Brasil)](README.pt-BR.md) | **Čeština** | [Русский](README.ru.md) | [Українська](README.uk.md) | [简体中文](README.zh-Hans.md)

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://hacs.xyz)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Validate](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml)

Karta Lovelace pro Home Assistant, která zobrazuje vaši infrastrukturu **Proxmox VE**: uzly, virtuální stroje (QEMU) a kontejnery (LXC), s ukazateli CPU / RAM / disku a akčními tlačítky.

Staví na integraci [**Proxmox VE Custom**](https://github.com/dougiteixeira/proxmoxve) od dougiteixeira (doména `proxmoxve_custom` od verze 6.0): čistý JavaScript, žádné závislosti (žádný Mushroom, card-mod ani button-card), automatický světlý / tmavý motiv.

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin) **Otevřít kartu v HACS**

<p align="center">
  <img src="docs/screenshots/card-light.png" width="48%" alt="Karta Proxmox, světlý motiv">
  <img src="docs/screenshots/card-dark.png" width="48%" alt="Karta Proxmox, tmavý motiv">
</p>
<p align="center">
  <img src="docs/screenshots/card-mobile.png" width="300" alt="Karta Proxmox na úzké obrazovce (telefon), ve francouzštině">
</p>

## Obsah

- [Funkce](#funkce)
- [Požadavky](#požadavky)
- [Instalace](#instalace)
- [Konfigurace](#konfigurace)
- [Historie, záloha a cluster](#historie-záloha-a-cluster)
- [Velikosti, tlak a snímky](#velikosti-tlak-a-snímky)
- [Příchozí a odchozí síť](#příchozí-a-odchozí-síť)
- [ZFS, Ceph, zálohy, certifikát, předplatné, replikace a HA](#zfs-ceph-zálohy-certifikát-předplatné-replikace-a-ha)
- [Zálohy](#zálohy)
- [Filtrování a přejmenování hostů](#filtrování-a-přejmenování-hostů)
- [Karta jednoho hosta](#karta-jednoho-hosta)
- [Prahy ukazatelů](#prahy-ukazatelů)
- [Barvy a motivy](#barvy-a-motivy)
- [Které entity se používají?](#které-entity-se-používají)
- [Akční tlačítka](#akční-tlačítka)
- [Řešení problémů](#řešení-problémů)
- [Vývoj](#vývoj)
- [Licence](#licence)

Pozn.: „host” zde znamená hostovaný systém (VM nebo kontejner), „hostitel” je server Proxmox, na kterém běží.

## Funkce

- **Automatické rozpoznání**: není třeba vypisovat entity, karta najde všechny entity integrace `proxmoxve_custom` (nebo `proxmoxve` před verzí 6.0 integrace).
- **Souhrnná hlavička**: uzly online, běžící virtuální stroje a kontejnery (oranžová nebo červená pilulka, když je uzel offline).
- **Souhrn clusteru**: od 2 uzlů dlaždice „Cluster” (celkové CPU a RAM, uzly online, ztráta kvóra zvýrazněna).
- **Upozornění**: pilulky pod hlavičkou, jen když se týkají: dostupné aktualizace, probíhající záloha, neúspěšné úlohy, neaktivní úložiště, vadný disk, degradovaný pool ZFS, varování nebo chyba Ceph, hosté bez zálohy, brzy vypršující certifikát, neplatné předplatné, zaplňující se úložiště, hosté se starým snímkem. Po najetí myší pilulka ukáže podrobnosti (nedávné neúspěšné úlohy, selhávající kontroly Ceph, vydavatel certifikátu, splatnost předplatného…); kliknutí otevře entitu, ze které pochází.
- **Dlaždice uzlů**: stav, doba provozu, prstence CPU / RAM / disku, křivky historie CPU a RAM (výchozí 24 h, čtené z historie Home Assistant), pruh swapu, pak pás se zátěží systému (1 min, plus 5 / 15 min, pokud jsou ty senzory povolené), IO delay (oranžová / červená podle `thresholds.io`), teplotou CPU (hardwarové senzory, `thresholds.cpu_temperature`) a datem poslední zálohy (červeně, pokud selhala); verze Proxmoxu je pilulka vedle názvu uzlu, s novou verzí, je-li dostupná.
- **Seznam hostů** (VM a LXC): stav, název, ID, uzel (v clusteru), IP adresa, doba provozu, ukazatele CPU / RAM / disku, využitý podíl hostitele („3,9 % hostitele”) a odznaky (zamčeno, agent hosta neodpovídá, nahlášený problém, replikace selhala).
- **Skutečné velikosti**: volné a celkové místo úložišť, využitá / celková paměť a disk uzlů a hostů (zobrazené nebo po najetí myší).
- **Tlak**: oranžový nebo červený odznak na hostovi, jehož CPU, paměť nebo IO jsou zahlcené (měření PSI z Proxmoxu).
- **Snímky**: počet snímků každého hosta a tlačítko pro vytvoření nového (s potvrzením); počet zoranžoví nebo zčervená, když nejstarší snímek leží příliš dlouho (`thresholds.snapshot_age`), s pilulkou upozornění.
- **Podrobnosti po najetí myší**: uzly offline na pilulce „online”, všechny IP adresy hosta podle rozhraní, počet vCPU na ukazateli CPU, předplatné uzlu na pilulce verze, režim prostředku HA na pilulce HA.
- **Síť každého hosta**: příchozí a odchozí propustnost (nebo součet od spuštění) pod každým běžícím hostem, v bajtech nebo bitech za sekundu.
- **Řazení hostů**: v konfiguraci (kritérium, směr, seskupení VM / LXC a pořadí skupin) i tlačítky na kartě (Typ a Uzel pro seskupení, pak ID / Název / Stav / CPU / RAM; CPU a RAM dávají nejvytíženější na začátek; druhé kliknutí na aktivní kritérium obrátí směr). Volba tlačítky platí do obnovení stránky.
- **Sbalitelné sekce**: kliknutí na nadpis sekce ji sbalí (pamatuje si to prohlížeč); `collapsed` nastavuje výchozí stav.
- **Rozvržení**: hosté a disky přejdou do 2 sloupců, když je karta široká (`guest_columns`), nastavitelná barva zvýraznění (`accent`), nastavitelné pořadí sekcí (`section_order`).
- **Zálohy**: datum, délka a výsledek poslední zálohy každého uzlu, upozornění, když je příliš stará (plánování se mohlo zastavit), probíhající záloha s jejími hosty a délkou (animovaný odznak na těchto hostech), sekce „Zálohy” a zálohy spouštěné z karty na úložiště podle vaší volby (viz [Zálohy](#zálohy)).
- **Předpověď zaplnění**: z posledních 7 dní historie každé zaplňující se úložiště, pool ZFS a Ceph ukazuje „plné za ~23 d”, s pilulkou upozornění, když se datum blíží.
- **Hledání a filtr „Problémy”**: od 6 hostů pole pro hledání (název nebo ID) a tlačítko, které ponechá jen hosty s upozorněním.
- **Podrobnosti hosta**: šipka vedle názvu rozbalí jeho křivky CPU, RAM a sítě (příchozí / odchozí, se špičkou období) a jeho upozornění srozumitelnými slovy.
- **Karta jednoho hosta** (`custom:proxmox-guest-card`): dlaždice jednoho VM nebo kontejneru, kterou lze umístit kamkoli (viz níže).
- **Kompaktní režim** (`compact`): pruhy místo prstenců, bez křivek, pro malé ovládací panely.
- **Ovladatelná klávesnicí**: dlaždice a pilulky dosažitelné klávesou Tab a otevíratelné klávesou Enter; ikonová tlačítka mají název pro čtečky obrazovky.
- **Nenáročná**: karta se aktualizuje jen tehdy, když se změní některá ze zobrazených hodnot, ne při každé události v domě; třídění entit se uchovává, dokud se registr nezmění.
- **Motivy**: barvy nastavitelné motivem Home Assistant (viz [Barvy a motivy](#barvy-a-motivy)).
- **Filtry**: zobrazit jen některé hosty (`include`) nebo některé skrýt (`exclude`), přejmenovat je a změnit jim ikonu (`guests`).
- **Úložiště**: obsazenost každého úložiště (lokální, LVM, sdílená…) a indikátor aktivní / neaktivní, navíc **pooly ZFS** (stav `ONLINE`, `DEGRADED`…) a **Ceph** (stav a obsazenost clusteru).
- **Fyzické disky**: stav SMART, teplota, opotřebení, hodiny provozu, cykly zapnutí (↻) a nebezpečná vypnutí (⚡).
- **Barevné ukazatele** (prstence u uzlů, přechodové pruhy jinde): zelená, oranžová, červená podle nastavitelných prahů.
- **Akční tlačítka**: spustit, vypnout, restartovat, s druhým kliknutím pro potvrzení riskantních akcí; nabídka „⋯” pro ostatní akce hostů (pozastavit, obnovit, hibernovat, resetovat, zálohovat, odemknout), uzlů (spustit / zastavit / pozastavit / zálohovat všechny hosty, restartovat, vypnout, Wake-on-LAN) a clusteru (zapnout / vypnout HA).
- **Okno podrobností**: kliknutí na uzel nebo hosta otevře dialog s podrobnostmi jeho entity, nebo jinou akci přes `tap_action` (přejít na ovládací panel, otevřít URL…). Nabídky „⋯” se zavírají klávesou Esc nebo kliknutím mimo ně.
- **Responzivní**: rozvržení sleduje šířku karty (container queries); na úzké kartě se ukazatele hostů přesunou pod název a pilulky hlavičky se skryjí.
- **Vizuální editor** s nápovědou (kolik hostů má tlačítka, kolik úložišť a disků bylo nalezeno, které entity povolit) a tlačítkem **Kopírovat diagnostiku**; editor i karta jsou přeloženy do **20 jazyků** (angličtina, francouzština, němčina, španělština, italština, portugalština, nizozemština, polština, čeština, švédština, dánština, norština, finština, ruština, ukrajinština, turečtina, rumunština, maďarština, japonština, čínština), vybíraných automaticky podle Home Assistant.
- Respektuje `prefers-reduced-motion`.

## Požadavky

- Aktuální Home Assistant (2024.x nebo novější; karta čte registr entit a zařízení zpřístupněný rozhraní).
- Nainstalovaná a nastavená integrace [Proxmox VE Custom](https://github.com/dougiteixeira/proxmoxve), nejlépe ve verzi 6.0 nebo novější ([přidat do HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=dougiteixeira&repository=proxmoxve&category=integration)). Karta nefunguje s vestavěnou integrací Proxmox VE v Home Assistant.

### Integrace 6.0: změna domény

Od verze 6.0 se integrace jmenuje **Proxmox VE Custom** a její doména se změnila z `proxmoxve` na `proxmoxve_custom` (aby mohla fungovat vedle vestavěné integrace Proxmox VE v Home Assistant, která používá `proxmoxve`). Karta změnu sleduje sama:

- pokud existují entity `proxmoxve_custom`, karta používá jen je a entity vestavěné integrace ignoruje, i když jsou nainstalované obě;
- jinak čte entity `proxmoxve` (integrace 5.x, zatím nemigrovaná).

V konfiguraci karty není třeba nic měnit. Migrace samotné integrace je popsána v jejích [poznámkách k vydání 6.0](https://github.com/dougiteixeira/proxmoxve/releases/tag/6.0.1) (záloha, přechodná verze 6.0.0b0, pak přeinstalace).

## Instalace

### Přes HACS (doporučeno)

Karta je ve výchozím katalogu HACS, není třeba přidávat repozitář:

1. Otevřete **HACS** a vyhledejte **Proxmox Card**.
2. Otevřete ji a klikněte na **Stáhnout**.
3. Obnovte prohlížeč (Ctrl+F5).

Nebo jedním kliknutím (vyžaduje [My Home Assistant](https://my.home-assistant.io) nastavené na adresu vaší instance):

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin)

<details>
<summary>Karta se ve vyhledávání nezobrazuje? Přidejte ji jako vlastní repozitář</summary>

Se starším HACS, nebo pokud katalog ještě není obnovený:

1. HACS → nabídka ⋮ → **Vlastní repozitáře**.
2. Přidejte `https://github.com/aubierr/ha-proxmox-card`, typ **Dashboard** (Lovelace).
3. Nainstalujte **Proxmox Card** a obnovte prohlížeč (Ctrl+F5).

</details>

### Ručně

1. Zkopírujte [`dist/proxmox-card.js`](dist/proxmox-card.js) do `/config/www/`.
2. Nastavení → Ovládací panely → ⋮ → **Zdroje** → **Přidat zdroj**:
   - URL: `/local/proxmox-card.js`
   - Typ: **JavaScript modul**
3. Obnovte prohlížeč.

## Konfigurace

Přidejte kartu z vizuálního editoru („Proxmox Card”) nebo v YAML:

```yaml
type: custom:proxmox-card
title: Proxmox
```

Úplný příklad:

```yaml
type: custom:proxmox-card
title: Homelab
node: pve                # ponechat jen zařízení, jejichž název obsahuje "pve"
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
group_by_type: false     # true = nejdřív VM, pak LXC (nebo naopak s type_order)
group_by_node: false     # true = hosté seskupení podle uzlu (clustery)
type_order: vm_first     # vm_first | lxc_first
show_cluster: true       # souhrn clusteru od 2 uzlů
show_history: true       # křivky historie CPU / RAM uzlů
history_hours: 24        # období: 6, 12, 24, 48 nebo 72
show_backup: true        # datum poslední zálohy
show_network: true       # příchozí / odchozí síť každého hosta
show_sizes: true         # velikosti (volné / celkem, využité / celkem)
show_pressure: true      # odznak tlaku CPU / paměti / IO
show_snapshots: true     # počet snímků a tlačítko "vytvořit"
show_host_share: true    # podíl hostitele využitý každým hostem
show_temperature: true   # teplota CPU uzlů (hardwarové senzory)
show_forecast: true      # předpověď zaplnění úložišť
show_filter_bar: true    # hledání a filtr "Problémy" (od 6 hostů)
compact: false           # kompaktní režim
show_backup_section: true   # sekce "Zálohy"
backup:                  # zálohy spouštěné z karty (nabídky "⋯")
  storage: pbs           # ID úložiště Proxmox
  mode: snapshot         # snapshot | suspend | stop
network_mode: rate       # rate (za sekundu) | total (od spuštění)
network_unit: bytes      # bytes (kB/s, MB/s…) | bits (kbit/s, Mbit/s…)
guest_columns: auto      # auto (2 sloupce, je-li široká) | 1 | 2
collapsed: [disks]       # sekce ve výchozím stavu sbalené: nodes, guests, storage, disks
section_order: [guests, nodes]   # tyto sekce nejdřív, ostatní za nimi
tap_action:              # akce po kliknutí na dlaždici (výchozí: dialog entity)
  action: navigate
  navigation_path: /dashboard-proxmox
accent: "#1e88e5"         # barva zvýraznění (libovolná barva CSS)
exclude: [openwrt, "120"]   # skrýt tyto hosty (ID nebo název)
# include: [100, docker]    # nebo zobrazit jen tyto
guests:                     # vlastní název a ikona (klíč = ID nebo název)
  "104": { name: Router, icon: mdi:router-wireless }
language: cs
thresholds:
  cpu:         { warning: 60, critical: 85 }
  memory:      { warning: 80, critical: 95 }
  disk:        { warning: 80, critical: 90 }
  temperature: { warning: 55, critical: 70 }
  wear:        { warning: 70, critical: 90 }
  io:          { warning: 5,  critical: 15 }
  pressure:    { warning: 10, critical: 30 }
  certificate: { warning: 30, critical: 7 }   # dní před vypršením
  cpu_temperature: { warning: 75, critical: 90 }   # °C
  forecast:    { warning: 30, critical: 7 }    # dní do zaplnění úložiště
  backup_age:  { warning: 26, critical: 50 }   # hodin od poslední zálohy uzlu
  snapshot_age: { warning: 14, critical: 30 }  # dní od nejstaršího snímku hosta
```

| Volba | Typ | Výchozí | Popis |
|---|---|---|---|
| `title` | text | `Proxmox` | Nadpis karty |
| `node` | text | *(prázdné)* | Filtr: ponechá jen uzly, VM a kontejnery, jejichž název zařízení (nebo nadřazeného zařízení) obsahuje tento text, bez ohledu na velikost písmen |
| `show_nodes` | logická | `true` | Zobrazit dlaždice uzlů |
| `show_qemu` | logická | `true` | Zobrazit virtuální stroje |
| `show_lxc` | logická | `true` | Zobrazit kontejnery LXC |
| `show_stopped` | logická | `true` | Zobrazit i zastavené hosty (ztlumené) |
| `show_actions` | logická | `true` | Zobrazit akční tlačítka |
| `show_ip` | logická | `true` | Zobrazit IP adresu hosta |
| `show_uptime` | logická | `true` | Zobrazit dobu provozu běžících hostů |
| `show_badges` | logická | `true` | Odznaky hostů: zamčeno, agent hosta neodpovídá, nahlášený problém |
| `show_alerts` | logická | `true` | Pilulky upozornění (aktualizace, záloha, neúspěšné úlohy, neaktivní úložiště, vadný disk, ZFS, Ceph, hosté bez zálohy, certifikát, předplatné, předpověď) |
| `show_storage` | logická | `true` | Sekce úložišť (s pooly ZFS a Ceph) |
| `show_disks` | logická | `true` | Sekce fyzických disků (SMART) |
| `show_swap` | logická | `true` | Ukazatel swapu na uzlech |
| `show_load` | logická | `true` | Zátěž systému a IO delay na uzlech |
| `show_version` | logická | `true` | Verze Proxmox VE na uzlech, s novou verzí, je-li dostupná („PVE 9.2.26 → 9.2.27”) |
| `show_sort` | logická | `true` | Tlačítka řazení v hlavičce sekce hostů |
| `sort` | text | `id` | Řazení hostů: `id`, `name`, `status` (běžící nejdřív), `cpu` nebo `mem` (nejvytíženější nejdřív, zastavení na konci) |
| `sort_dir` | text | `asc` | Směr: `asc` (vzestupně, shora dolů ↓) nebo `desc` (sestupně ↑) |
| `group_by_node` | logická | `false` | Seskupit hosty podle uzlu, s hlavičkou pro každý uzel (clustery od 2 uzlů). Bez seskupení je uzel uveden v řádku podrobností každého hosta |
| `group_by_type` | logická | `false` | Seskupit VM a kontejnery LXC; řazení platí v rámci každé skupiny |
| `type_order` | text | `vm_first` | Pořadí skupin: `vm_first` (nejdřív VM, pak LXC) nebo `lxc_first` |
| `show_cluster` | logická | `true` | Dlaždice souhrnu clusteru (od 2 uzlů) |
| `show_history` | logická | `true` | Křivky historie CPU a RAM na uzlech (a v podrobnostech hosta) |
| `history_hours` | číslo | `24` | Období křivek v hodinách: `6`, `12`, `24`, `48` nebo `72` |
| `show_backup` | logická | `true` | Datum poslední zálohy uzlu (entita „Last backup”, v integraci ve výchozím stavu zakázaná) |
| `show_network` | logická | `true` | Příchozí a odchozí síť pod každým běžícím hostem (entity „Network in / out”, ve výchozím stavu zakázané) |
| `network_mode` | text | `rate` | `rate`: propustnost za sekundu, počítaná kartou; `total`: objem od spuštění hosta |
| `network_unit` | text | `bytes` | Jednotka propustnosti: `bytes` (kB/s, MB/s…) nebo `bits` (kbit/s, Mbit/s…) |
| `show_sizes` | logická | `true` | Skutečné velikosti: „660 GB volno / 2,00 TB” u úložišť, „19,5 / 32 GB” pod ukazateli uzlů a hostů |
| `show_pressure` | logická | `true` | Odznak tlaku (CPU, paměť nebo IO) u hostů nad `thresholds.pressure` |
| `show_snapshots` | logická | `true` | Počet snímků hosta a tlačítko „Vytvořit snímek” (druhé kliknutí pro potvrzení); stáří nejstaršího snímku a upozornění podle `thresholds.snapshot_age` |
| `show_forecast` | logická | `true` | Předpověď zaplnění úložišť, poolů ZFS a Ceph: sklon obsazenosti za 7 dní historie, zobrazená, pokud by se úložiště zaplnilo do roka. Pilulka upozornění podle `thresholds.forecast` |
| `show_filter_bar` | logická | `true` | Pole pro hledání (název nebo ID) a tlačítko „Problémy” nad hosty, od 6 hostů. Esc vymaže hledání |
| `show_backup_section` | logická | `true` | Sekce „Zálohy”: poslední úloha každého uzlu, probíhající úloha, hosté bez zálohy (vyžaduje `show_backup`) |
| `backup` | objekt | *(prázdné)* | `storage` (ID úložiště Proxmox) a `mode` (`snapshot`, `suspend`, `stop`): „Zálohovat teď” a „Zálohovat všechny hosty” pak použijí akci `proxmoxve_custom.backup` integrace na toto úložiště, viz [Zálohy](#zálohy) |
| `compact` | logická | `false` | Kompaktní režim: pruhy místo prstenců u uzlů, bez křivek a vedlejších řádků (síť, velikosti, podíl hostitele) |
| `show_temperature` | logická | `true` | Teplota CPU uzlu v pásu zátěž / IO delay; ostatní teplotní senzory po najetí myší. Vyžaduje hardwarové senzory integrace (PVE-mods a lm-sensors na hostiteli) |
| `show_host_share` | logická | `true` | Podíl CPU a RAM hostitele využitý každým hostem, pod jeho ukazateli (entity „CPU used of host” a „Memory used of host”, ve výchozím stavu zakázané) |
| `guest_columns` | text | `auto` | Sloupce seznamů hostů a disků: `auto` (2 sloupce, když je karta široká alespoň 900 px), `1` nebo `2` |
| `collapsed` | seznam | *(prázdné)* | Sekce ve výchozím stavu sbalené: `nodes`, `guests`, `storage`, `disks` |
| `section_order` | seznam | *(prázdné)* | Pořadí sekcí: uvedené nejdřív, ostatní za nimi ve výchozím pořadí (uzly, hosté, úložiště, disky). Ke skrytí sekce slouží volby `show_*` |
| `tap_action` | akce | dialog entity | Akce po kliknutí na dlaždici (uzel, host, úložiště, disk): standardní akce Home Assistant (`navigate`, `url`, `perform-action`, `none`…). Pilulky (upozornění, verze, HA) vždy otevřou svou entitu |
| `accent` | text nebo RGB | oranžová Proxmox | Barva zvýraznění: barva CSS (`"#1e88e5"`, `teal`…) nebo seznam `[r, g, b]` z výběru barvy |
| `include` | seznam | *(prázdné)* | Zobrazit jen tyto hosty (ID nebo název). Prázdné = všichni |
| `exclude` | seznam | *(prázdné)* | Skrýt tyto hosty (ID nebo název) |
| `guests` | objekt | *(prázdné)* | Vlastní název (`name`) a ikona (`icon`) pro hosta, viz níže; také ve vizuálním editoru („Názvy a ikony hostů”) |
| `thresholds` | objekt | viz níže | Prahy `warning` / `critical` pro ukazatel, také ve vizuálním editoru („Prahy”) |
| `language` | text | `auto` | `auto` (jazyk Home Assistant) nebo kód: `en`, `fr`, `de`, `es`, `it`, `pt`, `nl`, `pl`, `cs`, `sv`, `da`, `nb`, `fi`, `ru`, `uk`, `tr`, `ro`, `hu`, `ja`, `zh` |

## Historie, záloha a cluster

- **Křivky historie**: karta se dotazuje historie Home Assistant (*recorder*) na entity CPU a RAM každého uzlu a obnovuje ji každých 5 minut. Pokud jsou tyto entity z recorderu vyloučené, křivky se nezobrazí; `show_history: false` je odstraní.
- **Poslední záloha**: pochází z entity „Last backup” uzlu, v integraci **ve výchozím stavu zakázané** (Nastavení → Zařízení a služby → uzel → zakázané entity). Povolte také „Backup status”, abyste byli při chybě upozorněni. Editor upozorní, když entita chybí.
- **Cluster**: dlaždice se zobrazí, když má cluster alespoň 2 uzly, na základě entit zařízení „Proxmox Cluster”; ztráta kvóra je zvýrazněna.

## Velikosti, tlak a snímky

Tato data pocházejí z entit, které integrace **ve výchozím stavu zakazuje** (Nastavení → Zařízení a služby → zařízení → zakázané entity). Editor pod každou volbou upozorní, když chybí.

| Informace | Entity k povolení | Poznámky |
|---|---|---|
| Volné a celkové místo **úložiště** | „Disk total” a „Disk free” úložiště | Bez nich jen procenta. Sdílené úložiště má ikonu, úložiště zakázané v Proxmoxu je ztlumené |
| Paměť a disk **uzlu nebo hosta** | „Memory used” + „Memory free” (nebo „Memory total”), „Disk total” | Chybějící celková hodnota se dopočítá z ostatních |
| **Tlak** hosta | „CPU pressure”, „IO pressure”, „Memory pressure” | Proxmox 9 nebo novější. Podíl času, kdy úlohy čekaly na CPU, IO nebo paměť: host může být zahlcený, i když má CPU na 20 % |
| **Snímky** | „Snapshots” (počet, v integraci **ve výchozím stavu zakázaná**) a „Create snapshot” (tlačítko) | Tlačítko vyžaduje potvrzení a závisí na `show_actions`. S integrací 6.0.5 nebo novější se stáří nejstaršího snímku zobrazí po najetí myší; oranžová po 14 dnech, červená po 30 (`thresholds.snapshot_age`), s pilulkou „hosté se starými snímky” |

Odznak se **štítem** u hosta znamená, že ho spravuje vysoká dostupnost („HA managed”). Červená pilulka „úložiště téměř plné” se objeví nahoře na kartě, když úložiště překročí `thresholds.disk.critical` (výchozí 90 %).

## Příchozí a odchozí síť

Integrace poskytuje pro každý VM a kontejner dva senzory, **„Network in”** a **„Network out”**. Jsou **ve výchozím stavu zakázané** (Nastavení → Zařízení a služby → host → zakázané entity) a jsou to **kumulativní čítače bajtů**, ne rychlosti.

- V režimu `rate` (výchozím) karta počítá propustnost mezi dvěma po sobě jdoucími odečty. Při načtení přečte poslední měření z historie Home Assistant, aby rychlost ukázala hned; bez historie se rychlost objeví po dvou dotazech integrace. Čítač, který se vrátí zpět (restart hosta), jednou zobrazí „–”.
- V režimu `total` zobrazí objem od spuštění hosta (například „12,0 GB”).
- `network_unit: bits` převede rychlosti na bity za sekundu (užitečné pro srovnání s rychlostí linky).
- Řádek se zobrazí jen u běžících hostů s povolenými senzory; editor upozorní, když je nemá žádný host. `show_network: false` ho odstraní.
- V podrobnostech hosta (šipka vedle názvu) dvě křivky ukazují příchozí a odchozí propustnost za `history_hours`, se špičkou období.

## ZFS, Ceph, zálohy, certifikát, předplatné, replikace a HA

| Informace | Entita integrace | Zobrazení |
|---|---|---|
| **Pooly ZFS** | Zařízení „ZFS uzel: pool” (stav a obsazenost, ve výchozím stavu povolené) | Dlaždice v sekci úložišť, červený okraj a stav (`DEGRADED`, `FAULTED`…), když pool není `ONLINE`; pilulka „pool ZFS degradovaný” |
| **Ceph** | „Ceph health” a „Ceph used percentage” (+ „Ceph used” / „Ceph total” pro velikosti) clusteru, **ve výchozím stavu zakázané** | Dlaždice „Ceph” v sekci úložišť; oranžová (varování) nebo červená (chyba) pilulka |
| **Hosté bez zálohy** | „Guests without backup” clusteru (vyžaduje volitelná data správy clusteru v integraci) | Pilulka „2 hosté bez zálohy” (seznam po najetí myší) a odznak u každého dotčeného hosta; `include` / `exclude` platí, `show_backup: false` odstraní obojí |
| **Certifikát** | „Certificate expires” uzlu, **ve výchozím stavu zakázaná** | Oranžová pilulka 30 dní před vypršením, červená od 7 dní nebo po vypršení (`thresholds.certificate`) |
| **Předplatné** | „Subscription” uzlu, **ve výchozím stavu zakázaná** | Červená pilulka, když předplatné vypršelo, je neplatné nebo pozastavené (bez předplatného nic) |
| **Replikace** | „Replication failing” uzlu, **ve výchozím stavu zakázaná** | Červená pilulka „replikace selhala” (úlohy a chyba po najetí myší) a odznak u dotčeného hosta |
| **Vysoká dostupnost** | „HA armed state”, „HA resources in error”, „CRM master stale” clusteru (volitelná data správy clusteru) | Pilulka, když je HA vypnutá, když jsou prostředky v chybě nebo když správce přestal odpovídat; stav HA na dlaždici clusteru |

Předpona „uzel ·” se přidává k pilulkám certifikátu, předplatného a replikace, když je uzlů více. Pilulky závisí na `show_alerts`, dlaždice na `show_storage`.

## Zálohy

Integrace hlásí pro každý uzel **poslední dokončenou zálohovací úlohu** (entity „Last backup”, „Backup status” a „Backup duration”, **ve výchozím stavu zakázané**) a **probíhající úlohu** („Backup running”, ve výchozím stavu povolená). Karta je využívá takto:

| Co | Zobrazení |
|---|---|
| Poslední úloha | V pásu uzlu: „Poslední záloha · 14 min · OK”; po najetí myší verdikt Proxmoxu, hosté úlohy a uživatel. Červeně, když úloha selhala |
| Neúspěšná úloha | Červená pilulka „uzel · záloha selhala (job errors)” |
| Příliš stará poslední úloha | Oranžová pilulka po 26 h, červená po 50 h („poslední záloha před 3 d 2 h”, `thresholds.backup_age`): plánování, které se potichu zastavilo, se tak ukáže |
| Probíhající úloha | Pilulka „záloha probíhá · 3 hosté · 12 min” a animovaný odznak u každého zálohovaného hosta |
| Hosté nepokrytí žádnou úlohou | Pilulka a odznak „2 hosté bez zálohy” (volitelná data správy clusteru v integraci) |
| Sekce „Zálohy” | Jeden řádek na uzel (stáří, délka, hosté, verdikt nebo probíhající úloha) a seznam hostů bez zálohy. Její umístění nastavuje `section_order`; `show_backup_section: false` ji odstraní |

### Spuštění zálohy z karty

Tlačítka „Back up now” a „Back up all” integrace fungují jen tehdy, když je v možnostech integrace zvolené úložiště záloh. S volbou `backup` karty spouštějí nabídky „⋯” zálohu samy akcí `proxmoxve_custom.backup` integrace, na úložiště podle vaší volby:

```yaml
backup:
  storage: pbs        # ID úložiště Proxmox (Datacenter → Storage)
  mode: snapshot      # snapshot (výchozí, bez přerušení) | suspend | stop
```

Úloha, která už běží, se znovu nespouští (`skip_if_running`). Zpráva nahoře na kartě řekne, zda Proxmox zálohu přijal, nebo proč ji odmítl (chybějící oprávnění, neznámé úložiště…). Uživatel integrace potřebuje `VM.Backup` na hostech a `Datastore.AllocateSpace` na úložišti. Také ve vizuálním editoru („Zálohy spouštěné z karty”).

> Integrace zná jen **poslední** úlohu každého uzlu, žádné datum pro jednotlivé hosty: host, který v té úloze nebyl, nemá spolehlivé datum, takže karta raději neukáže žádné než chybné.

## Filtrování a přejmenování hostů

```yaml
type: custom:proxmox-card
exclude:
  - openwrt        # podle názvu (nebo jeho části)
  - "120"          # podle ID
guests:
  "104":           # klíč = ID nebo přesný název
    name: Router
    icon: mdi:router-wireless
  docker:
    icon: mdi:docker
```

- **Číselná** hodnota odpovídá přesnému ID; **text** odpovídá přesnému názvu nebo jeho části (bez ohledu na velikost písmen).
- `include` a `exclude` platí všude: seznam, počítadla v hlavičce i řazení. Když jsou nastaveny obě, vyhrává `exclude`.
- `include` a `exclude` jsou také ve vizuálním editoru („Filtry”). Názvy a ikony (`guests`) jsou v sekci editoru „Názvy a ikony hostů” (jeden řádek pro každého nalezeného hosta, klíč = ID), nebo v YAML.
- Řazení podle názvu používá zobrazený název, tedy ten vlastní.

## Karta jednoho hosta

Chcete-li zobrazit jediný VM nebo kontejner jinde na ovládacím panelu, přidejte „Proxmox Guest Card” z výběru karet, nebo v YAML:

```yaml
type: custom:proxmox-guest-card
guest: 104            # ID nebo název hosta
show_details: true    # křivky CPU / RAM / sítě a upozornění rozbalené (výchozí)
```

Je to stejná dlaždice jako v hlavní kartě (ukazatele, síť, odznaky, tlačítka a nabídka „⋯”), bez hlavičky a sekcí. Platí volby zobrazení hlavní karty (`show_actions`, `show_history`, `show_network`, `show_ip`, `show_badges`, `show_snapshots`, `show_host_share`, `tap_action`, `thresholds`, `language`…) a vizuální editor vypíše nalezené hosty.

## Prahy ukazatelů

| Ukazatel | Oranžová od | Červená od |
|---|---|---|
| `cpu` | 70 % | 90 % |
| `memory` | 80 % | 95 % |
| `disk` (uzly, hosté, úložiště) | 80 % | 90 % |
| `temperature` (fyzické disky) | 55 °C | 70 °C |
| `wear` (opotřebení disků) | 70 % | 90 % |
| `io` (IO delay uzlu) | 5 % | 15 % |
| `pressure` (tlak hosta, v %) | 10 % | 30 % |
| `cpu_temperature` (teplota CPU uzlu) | 75 °C | 90 °C |
| `forecast` (dní do zaplnění úložiště tempem posledních 7 dní; méně = hůř) | 30 dní | 7 dní |
| `backup_age` (hodin od poslední dokončené zálohy uzlu) | 26 h | 50 h |
| `snapshot_age` (dní od vytvoření nejstaršího snímku hosta) | 14 dní | 30 dní |
| `certificate` (dní do vypršení certifikátu uzlu; méně = hůř) | 30 dní | 7 dní (červená i po vypršení) |

Můžete přepsat jen některé hodnoty; ostatní si ponechají výchozí.

## Barvy a motivy

Karta používá barvy motivu Home Assistant (`--success-color`, `--warning-color`, `--error-color`…). Motiv je také může nastavit jen pro tuto kartu:

```yaml
# v motivu (themes.yaml)
muj_motiv:
  proxmox-card-accent: "#1e88e5"     # barva zvýraznění (volba accent: karty má přednost)
  proxmox-card-ok: "#2e7d32"         # zelená: online, normální ukazatele
  proxmox-card-warning: "#f9a825"    # oranžová
  proxmox-card-critical: "#c62828"   # červená
  proxmox-card-off: "#9e9e9e"        # zastaveno, neznámé
  proxmox-card-tile: "rgba(127,127,127,.08)"   # pozadí dlaždic
  proxmox-card-line: "rgba(127,127,127,.15)"   # čáry a okraje
```

V motivu se každý název stane proměnnou CSS `--proxmox-card-…`. Bez motivu lze tyto proměnné nastavit i přes card-mod, ale není to nutné.

## Které entity se používají?

Karta projde entity, jejichž platformou je `proxmoxve_custom`, seskupí je podle zařízení a pak rozpozná jejich roli podle překladového klíče nebo identifikátoru:

| Zařízení | Čtené role |
|---|---|
| **Uzel** | stav, CPU, paměť (% nebo využitá / celková), disk (% nebo využitý / celkový), swap, doba provozu, zátěž 1 / 5 / 15 min, IO delay, teploty (hardwarové senzory, bez překladového klíče), verze, replikace selhala, tlačítka „⋯” (start_all, stop_all, suspend_all, backup_all, reboot, shutdown, wakeonlan), vypršení certifikátu, předplatné, dostupná aktualizace a počet aktualizací, entita aktualizace (`update`, nová verze Proxmox VE), probíhající záloha, neúspěšné úlohy |
| **VM (QEMU)** a **kontejner (LXC)** | stav (podrobný, pokud existuje surový „Status”), aktuální uzel, CPU, paměť, disk, IP adresa, doba provozu, zamčeno, agent hosta, stav, podíl hostitele (CPU / paměť), tlačítka start / shutdown / reboot / stop / snapshot a ta z nabídky „⋯” (suspend, resume, hibernate, reset, backup, unlock) |
| **Úložiště** (`Storage uzel/název`) | využitý disk (%), úložiště aktivní |
| **Fyzický disk** (`Disk uzel: model`) | stav, teplota, opotřebení (nebo zbývající životnost), hodiny provozu, cykly zapnutí, nebezpečná vypnutí |
| **Pool ZFS** (`ZFS uzel: pool`) | stav, obsazenost (%), velikost, využito |
| **Proxmox Cluster** | CPU, paměť, kvórum, stav a obsazenost Ceph, hosté bez zálohy, stav HA (zapnuto / vypnuto), prostředky HA v chybě, správce HA neodpovídá, tlačítka zapnutí / vypnutí HA |

Typ zařízení se odvozuje z jeho názvu a modelu (`Node …`, `QEMU … (109)`, `LXC … (516)`, `Storage …`, `Disk …`, `ZFS …`). Číslo v závorce se stane zobrazeným VMID.

> **Důležité**: část entit integrace je **ve výchozím stavu zakázaná** (paměť, tlačítka atd.). Pokud ukazatel ukazuje „–” nebo chybí tlačítka, povolte entitu: Nastavení → Zařízení a služby → *Proxmox VE Custom* → zařízení → zakázané entity → ⚙ → **Povolit**, a v případě potřeby integraci znovu načtěte.

## Akční tlačítka

| Tlačítko | Viditelné, když | Použitá entita |
|---|---|---|
| Spustit | host je zastavený | tlačítko „Start” |
| Vypnout | host běží | tlačítko „Shutdown” |
| Restartovat | host běží | tlačítko „Reboot” |
| Vynucené zastavení | host běží a neexistuje tlačítko „Shutdown” | tlačítko „Stop” |

**Vypnout**, **Restartovat** a **Vynucené zastavení** vyžadují **druhé kliknutí** do 4 sekund (tlačítko zčervená). **Spustit** se provede okamžitě.

Na straně Proxmoxu potřebuje uživatel integrace oprávnění `VM.PowerMgmt`; bez něj integrace tlačítka nevytvoří.

### Nabídka „⋯”

Ostatní akce jsou v nabídce „⋯”, vpravo od tlačítek hosta a v pravém horním rohu dlaždice uzlu nebo clusteru. Nabídka nabízí jen to, co je v aktuálním stavu možné, a jen pokud existuje odpovídající entita tlačítka (v integraci **všechny ve výchozím stavu zakázané**). Otevřená je vždy jen jedna nabídka; po akci se zavře.

| Kde | Akce | Viditelné, když | Potvrzení |
|---|---|---|---|
| Host | Obnovit | host je pozastavený nebo hibernovaný | ne |
| Host | Pozastavit, Resetovat | host běží | ano |
| Host (VM) | Hibernovat | VM běží | ano |
| Host | Zálohovat teď | vždy | ano |
| Host | Odemknout | host je zamčený | ano |
| Uzel | Wake-on-LAN | uzel je offline | ne |
| Uzel | Spustit / zastavit / pozastavit / zálohovat všechny hosty, restartovat uzel, vypnout uzel | uzel je online | ano |
| Cluster | Zapnout / vypnout HA | podle stavu HA | ano |

Ke skrytí všech tlačítek a nabídek: `show_actions: false`.

> Sekce a informace bez odpovídající entity (například žádné disky SMART, žádný agent hosta) se jednoduše nezobrazí.

## Řešení problémů

| Příznak | Pravděpodobná příčina / řešení |
|---|---|
| „Nebyly nalezeny žádné entity Proxmox” | Integrace Proxmox VE Custom není nainstalovaná, nebo v jejích možnostech není sledován žádný uzel / host. Jen s vestavěnou integrací Proxmox VE v Home Assistant karta nenajde nic použitelného |
| Karta není ve výběru karet | Zdroj nebyl přidán, nebo mezipaměť: zkontrolujte `/local/proxmox-card.js` (typ modul) a stiskněte Ctrl+F5 |
| Ukazatel RAM nebo disku na „–” | Entita paměti / disku ve výchozím stavu zakázaná: povolte ji (viz výše). Zastavený kontejner hlásí svůj disk jako „neznámý” |
| Žádná tlačítka | Entity `button.*` zakázané, nebo chybí oprávnění `VM.PowerMgmt` v Proxmoxu. Vizuální editor na to upozorní pod volbou „Tlačítka napájení” („6 z 6 hostů má tlačítka napájení…” nebo „Nebylo nalezeno žádné tlačítko napájení…”) |
| Chybí host | Šablony se nikdy nesledují; zkontrolujte také `node` a `show_stopped` |
| Nezobrazuje se IP | Chybí senzor „IP address”: vyžaduje agenta hosta (VM) nebo `VM.Audit` (LXC) |
| Rozpoznán špatný senzor, chybějící informace | Ve vizuálním editoru karty klikněte na **Kopírovat diagnostiku** (dole), pak [otevřete issue](https://github.com/aubierr/ha-proxmox-card/issues/new/choose) a vložte ji: vypisuje, co karta rozpoznala (zařízení, role, ignorované entity), a verze. Obsahuje identifikátory vašich entit: před odesláním ji projděte |

## Vývoj

Projekt je jediný soubor JavaScriptu bez kroku sestavení: [`dist/proxmox-card.js`](dist/proxmox-card.js).

Testovací stránka se simulovaným objektem `hass` je v [`test/`](test/index.html). Moduly ES se přes `file://` nenačtou, takže je potřeba malý server:

```bash
python -m http.server 8765
# pak otevřete http://localhost:8765/test/index.html
```

Parametry testovací stránky: `?lang=en` (jazyk), `?theme=dark`, `?w=560` (šířka karty v px), `?single=1` (jediná karta), `?shot=1` (bez tlačítka, pro snímky obrazovky), `?cfg={…}` (JSON sloučený s konfigurací), `?guest=104` (karta jednoho hosta), `?calm=1` (žádná upozornění), `?legacy=1` (stará doména). Ikony se načítají z internetu (jsDelivr).

Snímky obrazovky README (`docs/screenshots/`) se pořizují z této stránky v Edge nebo Chrome v režimu headless:

```bash
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=800,2057 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-light.png "http://localhost:8765/test/index.html?lang=en&single=1&w=760&shot=1"
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=800,2057 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-dark.png "http://localhost:8765/test/index.html?lang=en&single=1&w=760&shot=1&theme=dark"
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=500,1871 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-mobile.png "http://localhost:8765/test/index.html?lang=fr&single=1&w=460&shot=1&theme=dark&cfg=%7B%22node%22%3A%22pve%22%7D"
```

Výška okna (`--window-size`) musí odpovídat výšce karty: upravte ji, když karta naroste.

Online demo se sestavuje ze stejné stránky: `node test/demo/build.mjs` zapíše `test/demo/out/` (stránku se simulovanými daty a vloženými ikonami a kopii karty), k publikování jako statická stránka.

### Automatické kontroly

Workflow [`validate.yml`](.github/workflows/validate.yml) běží při každém push a každý týden:

- **HACS**: oficiální validace repozitáře ([hacs/action](https://github.com/hacs/action));
- **JavaScript**: kontrola syntaxe modulu;
- **Překlady**: `node test/check-i18n.mjs` ověřuje, že 20 jazyků karty a editoru je úplných, včetně tvarů množného čísla („1 failed task”, „5 nieudanych zadań”);
- **Pomocné funkce**: `node test/check-format.mjs` ověřuje formátování velikostí, rychlost sítě, předpověď zaplnění a křivku sítě;
- **DOM**: `node test/check-dom.mjs` ověřuje aktualizaci karty na místě (mění se jen to, co se změnilo, obsah ikon zůstává);
- **Entity**: `node test/check-roles.mjs` ověřuje roli přiřazenou každé entitě integrace (120 překladových klíčů). Pokud integrace entitu přidá nebo přejmenuje, přidejte ji do tabulky testu;
- **Verze**: `node test/check-version.mjs` ověřuje, že karta (`VERSION`), první záznam changelogu a u tagu i samotný tag uvádějí stejnou verzi.

### Vydání verze

1. Aktualizujte `VERSION` v [`dist/proxmox-card.js`](dist/proxmox-card.js) a přidejte záznam `## x.y.z` na začátek [`CHANGELOG.md`](CHANGELOG.md).
2. Pushněte do `main` a pak pushněte tag: `git tag vx.y.z && git push origin vx.y.z`.
3. Workflow [`release.yml`](.github/workflows/release.yml) znovu spustí kontroly a zveřejní GitHub release s poznámkami této verze z changelogu; HACS ji pak nabídne.

Changelog je psaný francouzsky.

## Poděkování

- [dougiteixeira/proxmoxve](https://github.com/dougiteixeira/proxmoxve) za integraci Proxmox VE.

## Licence

[MIT](LICENSE)
