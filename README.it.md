# ha-proxmox-card

[English](README.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Nederlands](README.nl.md) | [Polski](README.pl.md) | **Italiano** | [Español](README.es.md) | [Svenska](README.sv.md) | [Dansk](README.da.md) | [Norsk](README.nb.md) | [Português](README.pt.md) | [Português (Brasil)](README.pt-BR.md) | [Čeština](README.cs.md) | [Русский](README.ru.md) | [Українська](README.uk.md) | [简体中文](README.zh-Hans.md)

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://hacs.xyz)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Validate](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml)

Una scheda Lovelace per Home Assistant che mostra la tua infrastruttura **Proxmox VE**: nodi, macchine virtuali (QEMU) e container (LXC), con indicatori CPU / RAM / disco e pulsanti di azione.

Si basa sull'integrazione [**Proxmox VE Custom**](https://github.com/dougiteixeira/proxmoxve) di dougiteixeira (dominio `proxmoxve_custom` dalla 6.0): JavaScript puro, nessuna dipendenza (niente Mushroom, card-mod o button-card), tema chiaro / scuro automatico.

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin) **Apri la scheda in HACS**

<p align="center">
  <img src="docs/screenshots/card-light.png" width="48%" alt="Scheda Proxmox, tema chiaro">
  <img src="docs/screenshots/card-dark.png" width="48%" alt="Scheda Proxmox, tema scuro">
</p>
<p align="center">
  <img src="docs/screenshots/card-mobile.png" width="300" alt="Scheda Proxmox su uno schermo stretto (telefono), in francese">
</p>

## Indice

- [Funzionalità](#funzionalità)
- [Requisiti](#requisiti)
- [Installazione](#installazione)
- [Configurazione](#configurazione)
- [Cronologia, backup e cluster](#cronologia-backup-e-cluster)
- [Dimensioni, pressione e snapshot](#dimensioni-pressione-e-snapshot)
- [Rete in entrata e in uscita](#rete-in-entrata-e-in-uscita)
- [ZFS, Ceph, backup, certificato, abbonamento, replica e HA](#zfs-ceph-backup-certificato-abbonamento-replica-e-ha)
- [Backup](#backup)
- [Filtrare e rinominare i guest](#filtrare-e-rinominare-i-guest)
- [Scheda di un singolo guest](#scheda-di-un-singolo-guest)
- [Soglie degli indicatori](#soglie-degli-indicatori)
- [Colori e temi](#colori-e-temi)
- [Quali entità vengono usate?](#quali-entità-vengono-usate)
- [Pulsanti di azione](#pulsanti-di-azione)
- [Risoluzione dei problemi](#risoluzione-dei-problemi)
- [Sviluppo](#sviluppo)
- [Licenza](#licenza)

## Funzionalità

- **Rilevamento automatico**: nessuna entità da elencare, la scheda trova ogni entità dell'integrazione `proxmoxve_custom` (o `proxmoxve` prima della versione 6.0 dell'integrazione).
- **Intestazione di riepilogo**: nodi online, macchine virtuali e container in esecuzione (pillola arancione o rossa quando un nodo è offline).
- **Riepilogo del cluster**: da 2 nodi, un riquadro „Cluster” (CPU e RAM totali, nodi online, perdita del quorum evidenziata).
- **Avvisi**: pillole sotto l'intestazione, solo quando pertinenti: aggiornamenti disponibili, backup in corso, attività non riuscite, storage inattivo, disco guasto, pool ZFS degradato, avviso o errore Ceph, guest senza backup, certificato in scadenza, abbonamento non valido, storage che si riempie, guest con uno snapshot vecchio. Al passaggio del mouse una pillola mostra i dettagli (attività non riuscite recenti, controlli Ceph falliti, emittente del certificato, scadenza dell'abbonamento…); un clic apre l'entità corrispondente.
- **Riquadri dei nodi**: stato, uptime, anelli CPU / RAM / disco, curve di cronologia CPU e RAM (24 h per impostazione predefinita, lette dalla cronologia di Home Assistant), barra di swap, poi una striscia con il carico di sistema (1 min, più 5 / 15 min se quei sensori sono abilitati), l'IO delay (arancione / rosso secondo `thresholds.io`), la temperatura della CPU (sensori hardware, `thresholds.cpu_temperature`) e la data dell'ultimo backup (rossa se è fallito); la versione di Proxmox è una pillola accanto al nome del nodo, con la nuova versione quando disponibile.
- **Elenco dei guest** (VM e LXC): stato, nome, ID, nodo (in un cluster), indirizzo IP, uptime, indicatori CPU / RAM / disco, quota dell'host usata („3,9 % dell'host”) e badge (bloccato, agente guest che non risponde, problema segnalato, replica non riuscita).
- **Dimensioni reali**: spazio libero e totale degli storage, memoria e disco usati / totali di nodi e guest (mostrati o al passaggio del mouse).
- **Pressione**: badge arancione o rosso su un guest la cui CPU, memoria o IO sono saturi (misure PSI di Proxmox).
- **Snapshot**: numero di snapshot di ogni guest e un pulsante per crearne uno (con conferma); il numero diventa arancione o rosso quando lo snapshot più vecchio resta in giro troppo a lungo (`thresholds.snapshot_age`), con una pillola di avviso.
- **Dettagli al passaggio del mouse**: nodi offline sulla pillola „online”, tutti gli indirizzi IP di un guest per interfaccia, il numero di vCPU sull'indicatore CPU, l'abbonamento del nodo sulla pillola della versione, la modalità della risorsa HA sulla pillola HA.
- **Rete per guest**: velocità in entrata e in uscita (o il totale dall'avvio) sotto ogni guest in esecuzione, in byte o bit al secondo.
- **Ordinamento dei guest**: nella configurazione (criterio, direzione, raggruppamento VM / LXC e ordine dei gruppi) e con pulsanti sulla scheda (Tipo e Nodo per raggruppare, poi ID / Nome / Stato / CPU / RAM; CPU e RAM mettono per primi i più carichi; un secondo clic sul criterio attivo inverte la direzione). La scelta fatta con i pulsanti vale fino al ricaricamento della pagina.
- **Sezioni comprimibili**: un clic sul titolo di una sezione la comprime (memorizzato nel browser); `collapsed` imposta lo stato predefinito.
- **Layout**: guest e dischi passano a 2 colonne quando la scheda è larga (`guest_columns`), colore d'accento configurabile (`accent`), ordine delle sezioni configurabile (`section_order`).
- **Backup**: data, durata ed esito dell'ultimo backup di ogni nodo, avviso quando diventa troppo vecchio (la pianificazione potrebbe essersi fermata), backup in corso con i suoi guest e la durata (badge animato su quei guest), una sezione „Backup” e backup avviati dalla scheda sullo storage che scegli (vedi [Backup](#backup)).
- **Previsione di riempimento**: dagli ultimi 7 giorni di cronologia, ogni storage, pool ZFS e Ceph che si sta riempiendo mostra „pieno tra ~23 g”, con una pillola di avviso quando la data si avvicina.
- **Ricerca e filtro „Problemi”**: da 6 guest, un campo di ricerca (nome o ID) e un pulsante che tiene solo i guest con un avviso.
- **Dettagli di un guest**: la freccia accanto al nome espande le sue curve CPU, RAM e rete (in entrata / in uscita, con il picco del periodo) e i suoi avvisi in parole semplici.
- **Scheda di un singolo guest** (`custom:proxmox-guest-card`): il riquadro di una VM o di un container, da mettere ovunque (vedi sotto).
- **Modalità compatta** (`compact`): barre al posto degli anelli, senza curve, per plance piccole.
- **Accessibile da tastiera**: riquadri e pillole raggiungibili con Tab e apribili con Invio; i pulsanti a icona hanno un nome per i lettori di schermo.
- **Leggera**: la scheda si aggiorna solo quando cambia uno dei valori mostrati, non a ogni evento della casa; la classificazione delle entità viene mantenuta finché il registro non cambia.
- **Temi**: colori impostabili da un tema di Home Assistant (vedi [Colori e temi](#colori-e-temi)).
- **Filtri**: mostrare solo alcuni guest (`include`) o nasconderne alcuni (`exclude`), rinominarli e cambiarne l'icona (`guests`).
- **Storage**: occupazione di ogni storage (locale, LVM, condivisioni…) e un indicatore attivo / inattivo, più **pool ZFS** (stato `ONLINE`, `DEGRADED`…) e **Ceph** (salute e occupazione del cluster).
- **Dischi fisici**: salute SMART, temperatura, usura, ore di accensione, cicli di accensione (↻) e spegnimenti non sicuri (⚡).
- **Indicatori colorati** (anelli per i nodi, barre sfumate altrove): verde, arancione, rosso secondo soglie configurabili.
- **Pulsanti di azione**: avvia, arresta, riavvia, con un secondo clic per confermare le azioni rischiose; un menu „⋯” per le altre azioni dei guest (sospendi, riprendi, iberna, reimposta, esegui backup, sblocca), dei nodi (avvia / arresta / sospendi / backup di tutti i guest, riavvia, arresta, Wake-on-LAN) e del cluster (attiva / disattiva HA).
- **Finestra dei dettagli**: un clic su un nodo o un guest apre la finestra di dettaglio della sua entità, o un'altra azione con `tap_action` (andare a una plancia, aprire un URL…). I menu „⋯” si chiudono con Esc o con un clic altrove.
- **Responsive**: il layout segue la larghezza della scheda (container queries); su una scheda stretta gli indicatori dei guest passano sotto il nome e le pillole dell'intestazione vengono nascoste.
- **Editor visuale** con suggerimenti (quanti guest hanno pulsanti, quanti storage e dischi sono stati trovati, quali entità abilitare) e un pulsante **Copia diagnostica**; editor e scheda sono tradotti in **20 lingue** (inglese, francese, tedesco, spagnolo, italiano, portoghese, olandese, polacco, ceco, svedese, danese, norvegese, finlandese, russo, ucraino, turco, rumeno, ungherese, giapponese, cinese), scelte automaticamente in base a Home Assistant.
- Rispetta `prefers-reduced-motion`.

## Requisiti

- Un Home Assistant recente (2024.x o successivo; la scheda legge il registro delle entità e dei dispositivi esposto al frontend).
- L'integrazione [Proxmox VE Custom](https://github.com/dougiteixeira/proxmoxve) installata e configurata, preferibilmente la versione 6.0 o successiva ([aggiungila a HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=dougiteixeira&repository=proxmoxve&category=integration)). La scheda non funziona con l'integrazione Proxmox VE integrata in Home Assistant.

### Integrazione 6.0: cambio di dominio

Dalla versione 6.0 l'integrazione si chiama **Proxmox VE Custom** e il suo dominio è passato da `proxmoxve` a `proxmoxve_custom` (per convivere con l'integrazione Proxmox VE integrata in Home Assistant, che usa `proxmoxve`). La scheda segue il cambiamento da sola:

- se esistono entità `proxmoxve_custom`, la scheda usa solo quelle e ignora quelle dell'integrazione integrata, anche se sono installate entrambe;
- altrimenti legge le entità `proxmoxve` (integrazione 5.x, non ancora migrata).

Non c'è nulla da cambiare nella configurazione della scheda. La migrazione dell'integrazione stessa è descritta nelle sue [note di rilascio 6.0](https://github.com/dougiteixeira/proxmoxve/releases/tag/6.0.1) (backup, versione di transizione 6.0.0b0, poi reinstallazione).

## Installazione

### Con HACS (consigliato)

La scheda è nel catalogo predefinito di HACS, nessun repository da aggiungere:

1. Apri **HACS** e cerca **Proxmox Card**.
2. Aprila e fai clic su **Scarica**.
3. Ricarica il browser (Ctrl+F5).

Oppure con un clic (richiede [My Home Assistant](https://my.home-assistant.io) configurato con l'indirizzo della tua istanza):

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin)

<details>
<summary>Scheda non trovata nella ricerca? Aggiungila come repository personalizzato</summary>

Con un HACS più vecchio, o se il catalogo non è ancora aggiornato:

1. HACS → menu ⋮ → **Repository personalizzati**.
2. Aggiungi `https://github.com/aubierr/ha-proxmox-card`, tipo **Dashboard** (Lovelace).
3. Installa **Proxmox Card** e ricarica il browser (Ctrl+F5).

</details>

### Manuale

1. Copia [`dist/proxmox-card.js`](dist/proxmox-card.js) in `/config/www/`.
2. Impostazioni → Plance → ⋮ → **Risorse** → **Aggiungi risorsa**:
   - URL: `/local/proxmox-card.js`
   - Tipo: **Modulo JavaScript**
3. Ricarica il browser.

## Configurazione

Aggiungi la scheda dall'editor visuale („Proxmox Card”) o in YAML:

```yaml
type: custom:proxmox-card
title: Proxmox
```

Esempio completo:

```yaml
type: custom:proxmox-card
title: Homelab
node: pve                # tieni solo i dispositivi il cui nome contiene "pve"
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
group_by_type: false     # true = prima le VM, poi gli LXC (o il contrario con type_order)
group_by_node: false     # true = guest raggruppati per nodo (cluster)
type_order: vm_first     # vm_first | lxc_first
show_cluster: true       # riepilogo del cluster da 2 nodi
show_history: true       # curve di cronologia CPU / RAM dei nodi
history_hours: 24        # periodo: 6, 12, 24, 48 o 72
show_backup: true        # data dell'ultimo backup
show_network: true       # rete in entrata / in uscita di ogni guest
show_sizes: true         # dimensioni (libero / totale, usato / totale)
show_pressure: true      # badge di pressione CPU / memoria / IO
show_snapshots: true     # numero di snapshot e pulsante "crea"
show_host_share: true    # quota dell'host usata da ogni guest
show_temperature: true   # temperatura CPU dei nodi (sensori hardware)
show_forecast: true      # previsione di riempimento degli storage
show_filter_bar: true    # ricerca e filtro "Problemi" (da 6 guest)
compact: false           # modalità compatta
show_backup_section: true   # sezione "Backup"
backup:                  # backup avviati dalla scheda (menu "⋯")
  storage: pbs           # ID dello storage Proxmox
  mode: snapshot         # snapshot | suspend | stop
network_mode: rate       # rate (al secondo) | total (dall'avvio)
network_unit: bytes      # bytes (kB/s, MB/s…) | bits (kbit/s, Mbit/s…)
guest_columns: auto      # auto (2 colonne se larga) | 1 | 2
collapsed: [disks]       # sezioni compresse per impostazione predefinita: nodes, guests, storage, disks
section_order: [guests, nodes]   # queste sezioni per prime, le altre dopo
tap_action:              # azione al clic su un riquadro (predefinito: la finestra dell'entità)
  action: navigate
  navigation_path: /dashboard-proxmox
accent: "#1e88e5"         # colore d'accento (qualsiasi colore CSS)
exclude: [openwrt, "120"]   # nascondi questi guest (ID o nome)
# include: [100, docker]    # o mostra solo questi
guests:                     # nome e icona personalizzati (chiave = ID o nome)
  "104": { name: Router, icon: mdi:router-wireless }
language: it
thresholds:
  cpu:         { warning: 60, critical: 85 }
  memory:      { warning: 80, critical: 95 }
  disk:        { warning: 80, critical: 90 }
  temperature: { warning: 55, critical: 70 }
  wear:        { warning: 70, critical: 90 }
  io:          { warning: 5,  critical: 15 }
  pressure:    { warning: 10, critical: 30 }
  certificate: { warning: 30, critical: 7 }   # giorni prima della scadenza
  cpu_temperature: { warning: 75, critical: 90 }   # °C
  forecast:    { warning: 30, critical: 7 }    # giorni prima che uno storage sia pieno
  backup_age:  { warning: 26, critical: 50 }   # ore dall'ultimo backup di un nodo
  snapshot_age: { warning: 14, critical: 30 }  # giorni dallo snapshot più vecchio di un guest
```

| Opzione | Tipo | Predefinito | Descrizione |
|---|---|---|---|
| `title` | testo | `Proxmox` | Titolo della scheda |
| `node` | testo | *(vuoto)* | Filtro: tiene solo i nodi, le VM e i container il cui nome del dispositivo (o del dispositivo padre) contiene questo testo, senza distinzione tra maiuscole e minuscole |
| `show_nodes` | booleano | `true` | Mostra i riquadri dei nodi |
| `show_qemu` | booleano | `true` | Mostra le macchine virtuali |
| `show_lxc` | booleano | `true` | Mostra i container LXC |
| `show_stopped` | booleano | `true` | Mostra anche i guest arrestati (attenuati) |
| `show_actions` | booleano | `true` | Mostra i pulsanti di azione |
| `show_ip` | booleano | `true` | Mostra l'indirizzo IP del guest |
| `show_uptime` | booleano | `true` | Mostra l'uptime dei guest in esecuzione |
| `show_badges` | booleano | `true` | Badge dei guest: bloccato, agente guest che non risponde, problema segnalato |
| `show_alerts` | booleano | `true` | Pillole di avviso (aggiornamenti, backup, attività non riuscite, storage inattivo, disco guasto, ZFS, Ceph, guest senza backup, certificato, abbonamento, previsione) |
| `show_storage` | booleano | `true` | Sezione storage (con pool ZFS e Ceph) |
| `show_disks` | booleano | `true` | Sezione dischi fisici (SMART) |
| `show_swap` | booleano | `true` | Indicatore di swap sui nodi |
| `show_load` | booleano | `true` | Carico di sistema e IO delay sui nodi |
| `show_version` | booleano | `true` | Versione di Proxmox VE sui nodi, con la nuova versione se disponibile („PVE 9.2.26 → 9.2.27”) |
| `show_sort` | booleano | `true` | Pulsanti di ordinamento nell'intestazione della sezione guest |
| `sort` | testo | `id` | Ordinamento dei guest: `id`, `name`, `status` (in esecuzione per primi), `cpu` o `mem` (i più carichi per primi, gli arrestati per ultimi) |
| `sort_dir` | testo | `asc` | Direzione: `asc` (crescente, dall'alto in basso ↓) o `desc` (decrescente ↑) |
| `group_by_node` | booleano | `false` | Raggruppa i guest per nodo, con un'intestazione per nodo (cluster da 2 nodi). Senza raggruppamento il nodo compare nella riga di dettaglio di ogni guest |
| `group_by_type` | booleano | `false` | Raggruppa VM e container LXC; l'ordinamento si applica all'interno di ogni gruppo |
| `type_order` | testo | `vm_first` | Ordine dei gruppi: `vm_first` (prima le VM, poi gli LXC) o `lxc_first` |
| `show_cluster` | booleano | `true` | Riquadro di riepilogo del cluster (da 2 nodi) |
| `show_history` | booleano | `true` | Curve di cronologia CPU e RAM sui nodi (e nei dettagli di un guest) |
| `history_hours` | numero | `24` | Periodo delle curve in ore: `6`, `12`, `24`, `48` o `72` |
| `show_backup` | booleano | `true` | Data dell'ultimo backup del nodo (entità „Last backup”, disabilitata per impostazione predefinita nell'integrazione) |
| `show_network` | booleano | `true` | Rete in entrata e in uscita sotto ogni guest in esecuzione (entità „Network in / out”, disabilitate per impostazione predefinita) |
| `network_mode` | testo | `rate` | `rate`: velocità al secondo, calcolata dalla scheda; `total`: volume dall'avvio del guest |
| `network_unit` | testo | `bytes` | Unità della velocità: `bytes` (kB/s, MB/s…) o `bits` (kbit/s, Mbit/s…) |
| `show_sizes` | booleano | `true` | Dimensioni reali: „660 GB liberi / 2,00 TB” sugli storage, „19,5 / 32 GB” sotto gli indicatori di nodi e guest |
| `show_pressure` | booleano | `true` | Badge di pressione (CPU, memoria o IO) sui guest oltre `thresholds.pressure` |
| `show_snapshots` | booleano | `true` | Numero di snapshot del guest e pulsante „Crea snapshot” (secondo clic per confermare); età dello snapshot più vecchio e avviso secondo `thresholds.snapshot_age` |
| `show_forecast` | booleano | `true` | Previsione di riempimento di storage, pool ZFS e Ceph: pendenza dell'occupazione su 7 giorni di cronologia, mostrata se lo storage si riempirebbe entro un anno. Pillola di avviso secondo `thresholds.forecast` |
| `show_filter_bar` | booleano | `true` | Campo di ricerca (nome o ID) e pulsante „Problemi” sopra i guest, da 6 guest. Esc cancella la ricerca |
| `show_backup_section` | booleano | `true` | Sezione „Backup”: ultima attività di ogni nodo, attività in corso, guest senza backup (richiede `show_backup`) |
| `backup` | oggetto | *(vuoto)* | `storage` (ID dello storage Proxmox) e `mode` (`snapshot`, `suspend`, `stop`): „Esegui backup ora” e „Backup di tutti i guest” usano allora l'azione `proxmoxve_custom.backup` dell'integrazione su questo storage, vedi [Backup](#backup) |
| `compact` | booleano | `false` | Modalità compatta: barre al posto degli anelli sui nodi, senza curve né righe secondarie (rete, dimensioni, quota dell'host) |
| `show_temperature` | booleano | `true` | Temperatura CPU del nodo nella striscia carico / IO delay; gli altri sensori di temperatura al passaggio del mouse. Richiede i sensori hardware dell'integrazione (PVE-mods e lm-sensors sull'host) |
| `show_host_share` | booleano | `true` | Quota di CPU e RAM dell'host usata da ogni guest, sotto i suoi indicatori (entità „CPU used of host” e „Memory used of host”, disabilitate per impostazione predefinita) |
| `guest_columns` | testo | `auto` | Colonne degli elenchi di guest e dischi: `auto` (2 colonne quando la scheda è larga almeno 900 px), `1` o `2` |
| `collapsed` | elenco | *(vuoto)* | Sezioni compresse per impostazione predefinita: `nodes`, `guests`, `storage`, `disks` |
| `section_order` | elenco | *(vuoto)* | Ordine delle sezioni: quelle elencate per prime, le altre dopo nell'ordine predefinito (nodi, guest, storage, dischi). Usa le opzioni `show_*` per nascondere una sezione |
| `tap_action` | azione | finestra dell'entità | Azione al clic su un riquadro (nodo, guest, storage, disco): un'azione standard di Home Assistant (`navigate`, `url`, `perform-action`, `none`…). Le pillole (avvisi, versione, HA) aprono sempre la loro entità |
| `accent` | testo o RGB | arancione Proxmox | Colore d'accento: un colore CSS (`"#1e88e5"`, `teal`…) o l'elenco `[r, g, b]` del selettore di colore |
| `include` | elenco | *(vuoto)* | Mostra solo questi guest (ID o nome). Vuoto = tutti |
| `exclude` | elenco | *(vuoto)* | Nascondi questi guest (ID o nome) |
| `guests` | oggetto | *(vuoto)* | Nome (`name`) e icona (`icon`) personalizzati per guest, vedi sotto; anche nell'editor visuale („Nomi e icone dei guest”) |
| `thresholds` | oggetto | vedi sotto | Soglie `warning` / `critical` per indicatore, anche nell'editor visuale („Soglie”) |
| `language` | testo | `auto` | `auto` (lingua di Home Assistant) o un codice: `en`, `fr`, `de`, `es`, `it`, `pt`, `nl`, `pl`, `cs`, `sv`, `da`, `nb`, `fi`, `ru`, `uk`, `tr`, `ro`, `hu`, `ja`, `zh` |

## Cronologia, backup e cluster

- **Curve di cronologia**: la scheda interroga la cronologia di Home Assistant (*recorder*) per le entità CPU e RAM di ogni nodo e si aggiorna ogni 5 minuti. Se queste entità sono escluse dal recorder, le curve non compaiono; `show_history: false` le rimuove.
- **Ultimo backup**: proviene dall'entità „Last backup” del nodo, **disabilitata per impostazione predefinita** nell'integrazione (Impostazioni → Dispositivi e servizi → il nodo → entità disabilitate). Abilita anche „Backup status” per essere avvisato in caso di errore. L'editor lo segnala quando l'entità manca.
- **Cluster**: il riquadro compare quando il cluster ha almeno 2 nodi, a partire dalle entità del dispositivo „Proxmox Cluster”; una perdita del quorum viene evidenziata.

## Dimensioni, pressione e snapshot

Questi dati provengono da entità che l'integrazione **disabilita per impostazione predefinita** (Impostazioni → Dispositivi e servizi → il dispositivo → entità disabilitate). L'editor segnala sotto ogni opzione quando mancano.

| Informazione | Entità da abilitare | Note |
|---|---|---|
| Spazio libero e totale di uno **storage** | „Disk total” e „Disk free” dello storage | Senza di esse solo la percentuale. Uno storage condiviso ha un'icona, uno storage disabilitato in Proxmox è attenuato |
| Memoria e disco di un **nodo o guest** | „Memory used” + „Memory free” (o „Memory total”), „Disk total” | Il totale mancante viene ricavato dagli altri valori |
| **Pressione** di un guest | „CPU pressure”, „IO pressure”, „Memory pressure” | Proxmox 9 o successivo. La quota di tempo in cui le attività hanno atteso CPU, IO o memoria: un guest può essere saturo con la CPU al 20 % |
| **Snapshot** | „Snapshots” (numero, **disabilitata per impostazione predefinita** nell'integrazione) e „Create snapshot” (pulsante) | Il pulsante chiede conferma e dipende da `show_actions`. Con l'integrazione 6.0.5 o successiva l'età dello snapshot più vecchio compare al passaggio del mouse; arancione dopo 14 giorni, rosso dopo 30 (`thresholds.snapshot_age`), con una pillola „guest con snapshot vecchi” |

Un badge a **scudo** su un guest indica che è gestito dall'alta affidabilità („HA managed”). Una pillola rossa „storage quasi pieno” compare in cima alla scheda quando uno storage supera `thresholds.disk.critical` (90 % per impostazione predefinita).

## Rete in entrata e in uscita

L'integrazione espone per ogni VM e container due sensori, **„Network in”** e **„Network out”**. Sono **disabilitati per impostazione predefinita** (Impostazioni → Dispositivi e servizi → il guest → entità disabilitate) e sono **contatori cumulativi di byte**, non velocità.

- In modalità `rate` (predefinita) la scheda calcola la velocità tra due letture successive. Al caricamento legge le ultime misure dalla cronologia di Home Assistant per mostrare subito una velocità; senza cronologia la velocità compare dopo due interrogazioni dell'integrazione. Un contatore che torna indietro (riavvio del guest) mostra „–” una volta.
- In modalità `total` mostra il volume dall'avvio del guest (ad esempio „12,0 GB”).
- `network_unit: bits` converte le velocità in bit al secondo (utile per confrontarle con la velocità di un collegamento).
- La riga compare solo sotto i guest in esecuzione con i sensori abilitati; l'editor lo segnala quando nessun guest li ha. `show_network: false` la rimuove.
- Nei dettagli di un guest (freccia accanto al nome), due curve mostrano la velocità in entrata e in uscita su `history_hours`, con il picco del periodo.

## ZFS, Ceph, backup, certificato, abbonamento, replica e HA

| Informazione | Entità dell'integrazione | Visualizzazione |
|---|---|---|
| **Pool ZFS** | Dispositivo „ZFS nodo: pool” (stato e occupazione, abilitati per impostazione predefinita) | Riquadro nella sezione storage, bordo rosso e stato (`DEGRADED`, `FAULTED`…) quando il pool non è `ONLINE`; pillola „pool ZFS degradato” |
| **Ceph** | „Ceph health” e „Ceph used percentage” (+ „Ceph used” / „Ceph total” per le dimensioni) del cluster, **disabilitate per impostazione predefinita** | Riquadro „Ceph” nella sezione storage; pillola arancione (avviso) o rossa (errore) |
| **Guest senza backup** | „Guests without backup” del cluster (richiede i dati opzionali di gestione del cluster dell'integrazione) | Pillola „2 guest senza backup” (elenco al passaggio del mouse) e un badge su ogni guest interessato; `include` / `exclude` si applicano, `show_backup: false` rimuove entrambi |
| **Certificato** | „Certificate expires” del nodo, **disabilitata per impostazione predefinita** | Pillola arancione 30 giorni prima della scadenza, rossa da 7 giorni o dopo la scadenza (`thresholds.certificate`) |
| **Abbonamento** | „Subscription” del nodo, **disabilitata per impostazione predefinita** | Pillola rossa quando l'abbonamento è scaduto, non valido o sospeso (nulla senza abbonamento) |
| **Replica** | „Replication failing” del nodo, **disabilitata per impostazione predefinita** | Pillola rossa „replica non riuscita” (attività ed errore al passaggio del mouse) e un badge sul guest interessato |
| **Alta affidabilità** | „HA armed state”, „HA resources in error”, „CRM master stale” del cluster (dati opzionali di gestione del cluster) | Pillola quando l'HA è disattivata, quando ci sono risorse in errore o quando il gestore non risponde più; stato HA sul riquadro del cluster |

Il prefisso „nodo ·” viene aggiunto alle pillole di certificato, abbonamento e replica quando ci sono più nodi. Le pillole dipendono da `show_alerts`, i riquadri da `show_storage`.

## Backup

L'integrazione riporta per ogni nodo l'**ultima attività di backup completata** (entità „Last backup”, „Backup status” e „Backup duration”, **disabilitate per impostazione predefinita**) e l'**attività in corso** („Backup running”, abilitata per impostazione predefinita). La scheda le usa così:

| Cosa | Visualizzazione |
|---|---|
| Ultima attività | Nella striscia del nodo: „Ultimo backup · 14 min · OK”; al passaggio del mouse il verdetto di Proxmox, i guest dell'attività e l'utente. Rossa quando l'attività è fallita |
| Attività fallita | Pillola rossa „nodo · backup non riuscito (job errors)” |
| Ultima attività troppo vecchia | Pillola arancione dopo 26 h, rossa dopo 50 h („ultimo backup 3 g 2 h fa”, `thresholds.backup_age`): una pianificazione che si è fermata in silenzio diventa visibile |
| Attività in corso | Pillola „backup in corso · 3 guest · 12 min” e un badge animato su ogni guest sottoposto a backup |
| Guest non coperti da alcuna attività | Pillola e badge „2 guest senza backup” (dati opzionali di gestione del cluster dell'integrazione) |
| Sezione „Backup” | Una riga per nodo (età, durata, guest, verdetto o attività in corso) e l'elenco dei guest senza backup. La sua posizione si imposta con `section_order`; `show_backup_section: false` la rimuove |

### Avviare un backup dalla scheda

I pulsanti „Back up now” e „Back up all” dell'integrazione funzionano solo se nelle opzioni dell'integrazione è stato scelto uno storage di backup. Con l'opzione `backup` della scheda, i menu „⋯” avviano il backup da soli con l'azione `proxmoxve_custom.backup` dell'integrazione, sullo storage che scegli:

```yaml
backup:
  storage: pbs        # ID dello storage Proxmox (Datacenter → Storage)
  mode: snapshot      # snapshot (predefinito, senza interruzione) | suspend | stop
```

Un'attività già in corso non viene riavviata (`skip_if_running`). Un messaggio in cima alla scheda dice se Proxmox ha accettato il backup o perché lo ha rifiutato (permesso mancante, storage sconosciuto…). L'utente dell'integrazione ha bisogno di `VM.Backup` sui guest e di `Datastore.AllocateSpace` sullo storage. Anche nell'editor visuale („Backup avviati dalla scheda”).

> L'integrazione conosce solo l'**ultima** attività di ogni nodo, nessuna data per guest: un guest che non era in quell'attività non ha una data affidabile, quindi la scheda preferisce non mostrarne nessuna piuttosto che una sbagliata.

## Filtrare e rinominare i guest

```yaml
type: custom:proxmox-card
exclude:
  - openwrt        # per nome (o parte del nome)
  - "120"          # per ID
guests:
  "104":           # chiave = ID o nome esatto
    name: Router
    icon: mdi:router-wireless
  docker:
    icon: mdi:docker
```

- Un valore **numerico** corrisponde all'ID esatto; un **testo** corrisponde al nome esatto o a una parte del nome (senza distinzione tra maiuscole e minuscole).
- `include` ed `exclude` valgono ovunque: elenco, contatori nell'intestazione e ordinamento. Se sono impostati entrambi, vince `exclude`.
- `include` ed `exclude` sono anche nell'editor visuale („Filtri”). Nomi e icone (`guests`) sono nella sezione „Nomi e icone dei guest” dell'editor (una riga per guest trovato, chiave = ID), o in YAML.
- L'ordinamento per nome usa il nome visualizzato, quindi quello personalizzato.

## Scheda di un singolo guest

Per mostrare una sola VM o un solo container altrove in una plancia, aggiungi „Proxmox Guest Card” dal selettore delle schede, o in YAML:

```yaml
type: custom:proxmox-guest-card
guest: 104            # ID o nome del guest
show_details: true    # curve CPU / RAM / rete e avvisi espansi (predefinito)
```

È lo stesso riquadro della scheda principale (indicatori, rete, badge, pulsanti e menu „⋯”), senza intestazione né sezioni. Si applicano le opzioni di visualizzazione della scheda principale (`show_actions`, `show_history`, `show_network`, `show_ip`, `show_badges`, `show_snapshots`, `show_host_share`, `tap_action`, `thresholds`, `language`…) e l'editor visuale elenca i guest trovati.

## Soglie degli indicatori

| Indicatore | Arancione da | Rosso da |
|---|---|---|
| `cpu` | 70 % | 90 % |
| `memory` | 80 % | 95 % |
| `disk` (nodi, guest, storage) | 80 % | 90 % |
| `temperature` (dischi fisici) | 55 °C | 70 °C |
| `wear` (usura dei dischi) | 70 % | 90 % |
| `io` (IO delay del nodo) | 5 % | 15 % |
| `pressure` (pressione del guest, in %) | 10 % | 30 % |
| `cpu_temperature` (temperatura CPU del nodo) | 75 °C | 90 °C |
| `forecast` (giorni prima che uno storage sia pieno al ritmo degli ultimi 7 giorni; meno = peggio) | 30 giorni | 7 giorni |
| `backup_age` (ore dall'ultimo backup completato di un nodo) | 26 h | 50 h |
| `snapshot_age` (giorni da quando è stato creato lo snapshot più vecchio di un guest) | 14 giorni | 30 giorni |
| `certificate` (giorni prima che il certificato di un nodo scada; meno = peggio) | 30 giorni | 7 giorni (rosso anche dopo la scadenza) |

Puoi sovrascrivere solo alcuni valori; gli altri mantengono i valori predefiniti.

## Colori e temi

La scheda usa i colori del tema di Home Assistant (`--success-color`, `--warning-color`, `--error-color`…). Un tema può anche impostarli solo per questa scheda:

```yaml
# in un tema (themes.yaml)
mio_tema:
  proxmox-card-accent: "#1e88e5"     # colore d'accento (l'opzione accent: della scheda ha la precedenza)
  proxmox-card-ok: "#2e7d32"         # verde: online, indicatori normali
  proxmox-card-warning: "#f9a825"    # arancione
  proxmox-card-critical: "#c62828"   # rosso
  proxmox-card-off: "#9e9e9e"        # arrestato, sconosciuto
  proxmox-card-tile: "rgba(127,127,127,.08)"   # sfondo dei riquadri
  proxmox-card-line: "rgba(127,127,127,.15)"   # linee e bordi
```

In un tema ogni nome diventa la variabile CSS `--proxmox-card-…`. Senza tema puoi impostare queste variabili anche con card-mod, ma non è necessario.

## Quali entità vengono usate?

La scheda scorre le entità la cui piattaforma è `proxmoxve_custom`, le raggruppa per dispositivo, poi ne riconosce il ruolo dalla chiave di traduzione o dall'identificatore:

| Dispositivo | Ruoli letti |
|---|---|
| **Nodo** | stato, CPU, memoria (% o usata / totale), disco (% o usato / totale), swap, uptime, carico 1 / 5 / 15 min, IO delay, temperature (sensori hardware, senza chiave di traduzione), versione, replica non riuscita, pulsanti „⋯” (start_all, stop_all, suspend_all, backup_all, reboot, shutdown, wakeonlan), scadenza del certificato, abbonamento, aggiornamento disponibile e numero di aggiornamenti, entità di aggiornamento (`update`, nuova versione di Proxmox VE), backup in corso, attività non riuscite |
| **VM (QEMU)** e **container (LXC)** | stato (dettagliato se esiste lo „Status” grezzo), nodo corrente, CPU, memoria, disco, indirizzo IP, uptime, bloccato, agente guest, salute, quota dell'host (CPU / memoria), pulsanti start / shutdown / reboot / stop / snapshot e quelli del menu „⋯” (suspend, resume, hibernate, reset, backup, unlock) |
| **Storage** (`Storage nodo/nome`) | disco usato (%), storage attivo |
| **Disco fisico** (`Disk nodo: modello`) | salute, temperatura, usura (o vita residua), ore di accensione, cicli di accensione, spegnimenti non sicuri |
| **Pool ZFS** (`ZFS nodo: pool`) | stato, occupazione (%), dimensione, usato |
| **Proxmox Cluster** | CPU, memoria, quorum, salute e occupazione di Ceph, guest senza backup, stato HA (attivata / disattivata), risorse HA in errore, gestore HA che non risponde, pulsanti di attivazione / disattivazione HA |

Il tipo di dispositivo si ricava dal nome e dal modello (`Node …`, `QEMU … (109)`, `LXC … (516)`, `Storage …`, `Disk …`, `ZFS …`). Il numero tra parentesi diventa il VMID mostrato.

> **Importante**: una parte delle entità dell'integrazione è **disabilitata per impostazione predefinita** (memoria, pulsanti ecc.). Se un indicatore mostra „–” o mancano dei pulsanti, abilita l'entità: Impostazioni → Dispositivi e servizi → *Proxmox VE Custom* → il dispositivo → entità disabilitate → ⚙ → **Abilita**, poi ricarica l'integrazione se necessario.

## Pulsanti di azione

| Pulsante | Visibile quando | Entità usata |
|---|---|---|
| Avvia | il guest è arrestato | pulsante „Start” |
| Arresta | il guest è in esecuzione | pulsante „Shutdown” |
| Riavvia | il guest è in esecuzione | pulsante „Reboot” |
| Arresto forzato | il guest è in esecuzione e non c'è un pulsante „Shutdown” | pulsante „Stop” |

**Arresta**, **Riavvia** e **Arresto forzato** richiedono un **secondo clic** entro 4 secondi (il pulsante diventa rosso). **Avvia** viene eseguito subito.

Lato Proxmox, l'utente dell'integrazione ha bisogno del permesso `VM.PowerMgmt`; senza di esso l'integrazione non crea i pulsanti.

### Menu „⋯”

Le altre azioni sono in un menu „⋯”, a destra dei pulsanti di un guest e in alto a destra sul riquadro di un nodo o del cluster. Il menu propone solo ciò che è possibile nello stato attuale, e solo se esiste l'entità pulsante corrispondente (nell'integrazione **tutte disabilitate per impostazione predefinita**). Un solo menu è aperto alla volta; si chiude dopo un'azione.

| Dove | Azione | Visibile quando | Conferma |
|---|---|---|---|
| Guest | Riprendi | il guest è sospeso o ibernato | no |
| Guest | Sospendi, Reimposta | il guest è in esecuzione | sì |
| Guest (VM) | Iberna | la VM è in esecuzione | sì |
| Guest | Esegui backup ora | sempre | sì |
| Guest | Sblocca | il guest è bloccato | sì |
| Nodo | Wake-on-LAN | il nodo è offline | no |
| Nodo | Avvia / arresta / sospendi / backup di tutti i guest, riavvia il nodo, arresta il nodo | il nodo è online | sì |
| Cluster | Attiva / disattiva HA | secondo lo stato HA | sì |

Per nascondere tutti i pulsanti e menu: `show_actions: false`.

> Le sezioni e le informazioni senza entità corrispondente (ad esempio nessun disco SMART, nessun agente guest) semplicemente non compaiono.

## Risoluzione dei problemi

| Sintomo | Causa probabile / soluzione |
|---|---|
| „Nessuna entità Proxmox trovata” | L'integrazione Proxmox VE Custom non è installata, o nessun nodo / guest è monitorato nelle sue opzioni. Con la sola integrazione Proxmox VE integrata in Home Assistant la scheda non trova nulla di utilizzabile |
| La scheda non è nel selettore delle schede | Risorsa non aggiunta, o cache: verifica `/local/proxmox-card.js` (tipo modulo) e premi Ctrl+F5 |
| Indicatore RAM o disco su „–” | Entità memoria / disco disabilitata per impostazione predefinita: abilitala (vedi sopra). Un container arrestato riporta il suo disco come „sconosciuto” |
| Nessun pulsante | Entità `button.*` disabilitate, o manca il permesso `VM.PowerMgmt` in Proxmox. L'editor visuale lo segnala sotto l'opzione „Pulsanti di alimentazione” („6 guest su 6 hanno pulsanti di alimentazione…” o „Nessun pulsante di alimentazione trovato…”) |
| Manca un guest | I template non sono mai monitorati; verifica anche `node` e `show_stopped` |
| Nessun IP mostrato | Manca il sensore „IP address”: richiede l'agente guest (VM) o `VM.Audit` (LXC) |
| Sensore sbagliato riconosciuto, informazione mancante | Nell'editor visuale della scheda fai clic su **Copia diagnostica** (in fondo), poi [apri una issue](https://github.com/aubierr/ha-proxmox-card/issues/new/choose) e incollala: elenca ciò che la scheda ha riconosciuto (dispositivi, ruoli, entità ignorate) e le versioni. Contiene gli identificatori delle tue entità: rileggila prima di inviarla |

## Sviluppo

Il progetto è un unico file JavaScript senza passaggio di build: [`dist/proxmox-card.js`](dist/proxmox-card.js).

Una pagina di test con un oggetto `hass` simulato si trova in [`test/`](test/index.html). I moduli ES non si caricano tramite `file://`, quindi serve un piccolo server:

```bash
python -m http.server 8765
# poi apri http://localhost:8765/test/index.html
```

Parametri della pagina di test: `?lang=en` (lingua), `?theme=dark`, `?w=560` (larghezza della scheda in px), `?single=1` (una sola scheda), `?shot=1` (senza pulsante, per gli screenshot), `?cfg={…}` (JSON unito alla configurazione), `?guest=104` (scheda di un singolo guest), `?calm=1` (nessun avviso), `?legacy=1` (vecchio dominio). Le icone vengono caricate da internet (jsDelivr).

Gli screenshot del README (`docs/screenshots/`) vengono fatti da questa pagina con Edge o Chrome in modalità headless:

```bash
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=800,2057 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-light.png "http://localhost:8765/test/index.html?lang=en&single=1&w=760&shot=1"
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=800,2057 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-dark.png "http://localhost:8765/test/index.html?lang=en&single=1&w=760&shot=1&theme=dark"
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=500,1871 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-mobile.png "http://localhost:8765/test/index.html?lang=fr&single=1&w=460&shot=1&theme=dark&cfg=%7B%22node%22%3A%22pve%22%7D"
```

L'altezza della finestra (`--window-size`) deve seguire quella della scheda: adeguala quando la scheda cresce.

La demo online viene costruita dalla stessa pagina: `node test/demo/build.mjs` scrive `test/demo/out/` (la pagina con i dati simulati e le icone incorporate, più una copia della scheda), da pubblicare come pagina statica.

### Controlli automatici

Il workflow [`validate.yml`](.github/workflows/validate.yml) viene eseguito a ogni push e ogni settimana:

- **HACS**: validazione ufficiale del repository ([hacs/action](https://github.com/hacs/action));
- **JavaScript**: controllo della sintassi del modulo;
- **Traduzioni**: `node test/check-i18n.mjs` verifica che le 20 lingue della scheda e dell'editor siano complete, forme plurali comprese („1 failed task”, „5 nieudanych zadań”);
- **Funzioni di supporto**: `node test/check-format.mjs` verifica la formattazione delle dimensioni, la velocità di rete, la previsione di riempimento e la curva di rete;
- **DOM**: `node test/check-dom.mjs` verifica l'aggiornamento sul posto della scheda (si tocca solo ciò che cambia, il contenuto delle icone viene mantenuto);
- **Entità**: `node test/check-roles.mjs` verifica il ruolo assegnato a ogni entità dell'integrazione (120 chiavi di traduzione). Se l'integrazione aggiunge o rinomina un'entità, aggiungila alla tabella del test;
- **Versione**: `node test/check-version.mjs` verifica che la scheda (`VERSION`), la prima voce del changelog e, su un tag, il tag annuncino la stessa versione.

### Pubblicare una versione

1. Aggiorna `VERSION` in [`dist/proxmox-card.js`](dist/proxmox-card.js) e aggiungi la voce `## x.y.z` in cima a [`CHANGELOG.md`](CHANGELOG.md).
2. Fai push su `main`, poi fai push del tag: `git tag vx.y.z && git push origin vx.y.z`.
3. Il workflow [`release.yml`](.github/workflows/release.yml) riesegue i controlli e pubblica la release GitHub con le note di quella versione prese dal changelog; HACS la propone poi.

Il changelog è scritto in francese.

## Ringraziamenti

- [dougiteixeira/proxmoxve](https://github.com/dougiteixeira/proxmoxve) per l'integrazione Proxmox VE.

## Licenza

[MIT](LICENSE)
