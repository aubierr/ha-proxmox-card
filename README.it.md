# ha-proxmox-card

[English](README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · **Italiano** · [Nederlands](README.nl.md) · [Português](README.pt.md)

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://hacs.xyz)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Validate](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml)

Una scheda Lovelace per Home Assistant che mostra la tua infrastruttura **Proxmox VE**: nodi, macchine virtuali (QEMU) e container (LXC), con indicatori di CPU / RAM / disco e pulsanti di azione.

Si basa sull'integrazione [**Proxmox VE Custom**](https://github.com/dougiteixeira/proxmoxve) di dougiteixeira (dominio `proxmoxve_custom` dalla 6.0): JavaScript puro, nessuna dipendenza (niente Mushroom, card-mod o button-card), tema chiaro / scuro automatico.

> Questa traduzione riassume il [README in inglese](README.md), che resta il riferimento. I nomi delle entità sono lasciati in inglese, come nell'integrazione.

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
- [ZFS, Ceph, certificato, abbonamento, replica e HA](#zfs-ceph-certificato-abbonamento-replica-e-ha)
- [Backup](#backup)
- [Filtrare e rinominare i guest](#filtrare-e-rinominare-i-guest)
- [Scheda di un singolo guest](#scheda-di-un-singolo-guest)
- [Soglie](#soglie)
- [Colori e temi](#colori-e-temi)
- [Quali entità vengono usate?](#quali-entità-vengono-usate)
- [Pulsanti di azione](#pulsanti-di-azione)
- [Risoluzione dei problemi](#risoluzione-dei-problemi)
- [Sviluppo](#sviluppo)
- [Licenza](#licenza)

## Funzionalità

- **Rilevamento automatico**: nessuna entità da elencare, la scheda trova tutte le entità dell'integrazione `proxmoxve_custom` (o `proxmoxve` prima della versione 6.0 dell'integrazione).
- **Intestazione di riepilogo**: nodi online, VM e container in esecuzione (pillola arancione o rossa quando un nodo è offline).
- **Riepilogo del cluster**: da 2 nodi, un riquadro «Cluster» (CPU e RAM complessive, nodi online, perdita del quorum segnalata).
- **Avvisi**: pillole sotto l'intestazione, solo quando servono: aggiornamenti disponibili, backup in corso, attività non riuscite, archiviazione inattiva, disco guasto, pool ZFS degradato, avviso o errore Ceph, guest senza backup, certificato in scadenza, abbonamento non valido, archiviazione che si riempie, guest con uno snapshot vecchio. Passando il mouse una pillola mostra il dettaglio (ultime attività non riuscite, controlli Ceph in errore, emittente del certificato, scadenza dell'abbonamento…); un clic apre l'entità corrispondente.
- **Riquadri dei nodi**: stato, uptime, anelli CPU / RAM / disco, curve della cronologia di CPU e RAM (24 h di default, lette dalla cronologia di Home Assistant), barra dello swap e una fascia con il carico di sistema (1 min, più 5 / 15 min se quei sensori sono attivi), l'IO delay (arancione / rosso secondo `thresholds.io`), la temperatura della CPU (sensori hardware, `thresholds.cpu_temperature`) e la data dell'ultimo backup (rossa se è fallito); la versione di Proxmox appare come pillola accanto al nome del nodo, con la nuova versione se disponibile.
- **Elenco dei guest** (VM e LXC): stato, nome, ID, nodo (in un cluster), indirizzo IP, uptime, indicatori CPU / RAM / disco, quota dell'host usata («3,9 % dell'host») e badge (bloccato, guest agent che non risponde, problema segnalato, replica non riuscita).
- **Dimensioni reali**: spazio libero e totale delle archiviazioni, memoria e disco usati / totali di nodi e guest.
- **Pressione**: badge arancione o rosso su un guest con CPU, memoria o IO saturi (metriche PSI di Proxmox).
- **Snapshot**: numero di snapshot di ogni guest e un pulsante per crearne uno (con conferma); il numero diventa arancione o rosso quando lo snapshot più vecchio è rimasto dimenticato troppo a lungo (`thresholds.snapshot_age`), con una pillola di avviso.
- **Dettagli al passaggio del mouse**: nodi offline sulla pillola «online», tutti gli indirizzi IP di un guest per interfaccia, il numero di vCPU sull'indicatore CPU, l'abbonamento del nodo sulla pillola della versione, la modalità delle risorse HA sulla pillola HA.
- **Rete per guest**: traffico in entrata e in uscita (o il totale dall'avvio) sotto ogni guest in esecuzione, in byte o bit al secondo.
- **Ordinamento dei guest**: nella configurazione (criterio, verso, raggruppamento VM / LXC) e con pulsanti sulla scheda (Tipo e Nodo per raggruppare, poi ID / Nome / Stato / CPU / RAM; un secondo clic inverte il verso).
- **Sezioni comprimibili**: un clic sul titolo comprime la sezione (ricordato nel browser); `collapsed` imposta il default.
- **Layout**: guest e dischi su 2 colonne quando la scheda è larga (`guest_columns`), colore di accento (`accent`), ordine delle sezioni (`section_order`).
- **Backup**: data, durata ed esito dell'ultimo backup di ogni nodo, avviso quando è troppo vecchio, backup in corso con i suoi guest e la durata, una sezione «Backup» e backup avviati dalla scheda sull'archiviazione che scegli (vedi [Backup](#backup)).
- **Previsione di riempimento**: dagli ultimi 7 giorni di cronologia, ogni archiviazione, pool ZFS e Ceph che si riempie mostra «pieno tra ~23 g», con una pillola di avviso quando la data si avvicina.
- **Ricerca e filtro «Problemi»**: da 6 guest, un campo di ricerca (nome o ID) e un pulsante che tiene solo i guest con un avviso.
- **Dettaglio di un guest**: la freccia accanto al nome mostra le curve di CPU, RAM e rete e i suoi avvisi in chiaro.
- **Scheda di un guest** (`custom:proxmox-guest-card`): il riquadro di una VM o di un container, da mettere dove vuoi.
- **Modalità compatta** (`compact`): barre al posto degli anelli, senza curve.
- **Accessibile da tastiera**: riquadri e pillole raggiungibili con Tab e aperti con Invio.
- **Leggera**: la scheda si aggiorna solo quando cambia un valore mostrato.
- **Temi**: colori regolabili da un tema di Home Assistant (vedi [Colori e temi](#colori-e-temi)).
- **Filtri**: mostrare solo alcuni guest (`include`) o nasconderne altri (`exclude`), rinominarli e cambiarne l'icona (`guests`).
- **Archiviazione**: occupazione di ogni archiviazione (locale, LVM, condivisioni…), più **pool ZFS** e **Ceph**.
- **Dischi fisici**: salute SMART, temperatura, usura, ore di accensione, cicli di accensione (↻) e spegnimenti improvvisi (⚡).
- **Indicatori colorati**: verde, arancione, rosso secondo soglie regolabili.
- **Pulsanti di azione**: avvia, arresta, riavvia, con un secondo clic per confermare le azioni rischiose; un menu «⋯» per le altre azioni di guest, nodi e cluster.
- **Finestra di dettaglio**: un clic su un nodo o un guest apre la finestra della sua entità, o un'altra azione con `tap_action`.
- **Adattiva**: il layout segue la larghezza della scheda (container queries).
- **Editor visuale** con messaggi di aiuto e un pulsante **Copia la diagnostica**; scheda ed editor sono tradotti in **20 lingue**, scelte automaticamente da Home Assistant.
- Rispetta `prefers-reduced-motion`.

## Requisiti

- Un Home Assistant recente (2024.x o successivo).
- L'integrazione [Proxmox VE Custom](https://github.com/dougiteixeira/proxmoxve) installata e configurata, preferibilmente versione 6.0 o successiva ([aggiungi a HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=dougiteixeira&repository=proxmoxve&category=integration)). La scheda non funziona con l'integrazione Proxmox VE inclusa in Home Assistant.

### Integrazione 6.0: cambio di dominio

Dalla versione 6.0 l'integrazione si chiama **Proxmox VE Custom** e il suo dominio è passato da `proxmoxve` a `proxmoxve_custom`. La scheda segue il cambio da sola: se esistono entità `proxmoxve_custom` usa solo quelle, altrimenti legge le entità `proxmoxve` (integrazione 5.x). Non c'è nulla da cambiare nella configurazione della scheda. La migrazione dell'integrazione è descritta nelle sue [note della 6.0](https://github.com/dougiteixeira/proxmoxve/releases/tag/6.0.1).

## Installazione

### Con HACS (consigliato)

La scheda è nel catalogo predefinito di HACS:

1. Apri **HACS** e cerca **Proxmox Card**.
2. Aprila e premi **Scarica**.
3. Ricarica il browser (Ctrl+F5).

Oppure con un clic (serve [My Home Assistant](https://my.home-assistant.io) configurato con l'indirizzo della tua istanza):

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin)

<details>
<summary>La scheda non compare nella ricerca? Aggiungila come repository personalizzato</summary>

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

Aggiungi la scheda dall'editor visuale («Proxmox Card») o in YAML:

```yaml
type: custom:proxmox-card
title: Proxmox
```

Tutte le opzioni con i valori predefiniti e un esempio completo sono nel [README in inglese](README.md#configuration). Le principali:

| Opzione | Predefinito | Descrizione |
|---|---|---|
| `title` | `Proxmox` | Titolo della scheda |
| `node` | *(vuoto)* | Filtro: solo nodi, VM e container il cui nome del dispositivo (o del dispositivo padre) contiene questo testo |
| `show_nodes`, `show_qemu`, `show_lxc`, `show_stopped` | `true` | Mostra nodi, VM, container, guest arrestati |
| `show_actions` | `true` | Pulsanti di azione e menu «⋯» |
| `show_alerts` | `true` | Pillole di avviso |
| `show_storage`, `show_disks`, `show_backup_section` | `true` | Sezioni archiviazione, dischi, backup |
| `show_history` / `history_hours` | `true` / `24` | Curve di CPU e RAM, periodo in ore (6, 12, 24, 48, 72) |
| `show_network` / `network_mode` / `network_unit` | `true` / `rate` / `bytes` | Rete dei guest: traffico (`rate`) o totale (`total`), in byte o bit |
| `show_snapshots` | `true` | Numero di snapshot, pulsante «Crea snapshot», età del più vecchio |
| `show_forecast` | `true` | Previsione di riempimento delle archiviazioni |
| `sort` / `sort_dir` | `id` / `asc` | Ordinamento: `id`, `name`, `status`, `cpu`, `mem` |
| `group_by_type` / `group_by_node` | `false` | Raggruppa per tipo (VM / LXC) o per nodo |
| `compact` | `false` | Modalità compatta |
| `guest_columns` | `auto` | Colonne: `auto`, `1`, `2` |
| `collapsed` / `section_order` | *(vuoto)* | Sezioni compresse, ordine delle sezioni |
| `backup` | *(vuoto)* | `storage` e `mode`: backup avviati dalla scheda (vedi [Backup](#backup)) |
| `include` / `exclude` / `guests` | *(vuoto)* | Filtrare, rinominare e cambiare l'icona dei guest |
| `accent` | arancione Proxmox | Colore di accento |
| `tap_action` | finestra dell'entità | Azione al clic su un riquadro |
| `thresholds` | vedi sotto | Soglie `warning` / `critical` |
| `language` | `auto` | `auto` o un codice: `en`, `fr`, `de`, `es`, `it`, `pt`, `nl`, `pl`, `cs`, `sv`, `da`, `nb`, `fi`, `ru`, `uk`, `tr`, `ro`, `hu`, `ja`, `zh` |

## Cronologia, backup e cluster

- **Curve della cronologia**: la scheda interroga la cronologia di Home Assistant (*recorder*) per le entità CPU e RAM di ogni nodo e la aggiorna ogni 5 minuti. Se queste entità sono escluse dal recorder le curve non compaiono; `show_history: false` le rimuove.
- **Ultimo backup**: viene dall'entità «Last backup» del nodo, **disattivata di default** nell'integrazione (Impostazioni → Dispositivi e servizi → il nodo → entità disattivate). Attiva anche «Backup status» per essere avvisato di un errore.
- **Cluster**: il riquadro compare da 2 nodi, con le entità del dispositivo «Proxmox Cluster».

## Dimensioni, pressione e snapshot

Questi dati vengono da entità che l'integrazione **disattiva di default**. L'editor indica sotto ogni opzione quando mancano.

| Informazione | Entità da attivare | Note |
|---|---|---|
| Spazio libero e totale di un'**archiviazione** | «Disk total» e «Disk free» dell'archiviazione | Senza, solo la percentuale |
| Memoria e disco di un **nodo o guest** | «Memory used» + «Memory free» (o «Memory total»), «Disk total» | Il totale mancante è dedotto dagli altri valori |
| **Pressione** di un guest | «CPU pressure», «IO pressure», «Memory pressure» | Proxmox 9 o successivo |
| **Snapshot** | «Snapshots» (numero) e «Create snapshot» (pulsante) | Il pulsante chiede conferma. Con l'integrazione 6.0.5 o successiva, l'età dello snapshot più vecchio compare al passaggio del mouse; arancione dopo 14 giorni, rosso dopo 30 (`thresholds.snapshot_age`), con una pillola «guest con snapshot vecchi» |

## Rete in entrata e in uscita

L'integrazione espone due sensori per VM e container, **«Network in»** e **«Network out»**, **disattivati di default**. Sono **contatori cumulativi di byte**, non velocità.

- In modalità `rate` (default), la scheda calcola il traffico tra due letture; al caricamento legge le ultime dalla cronologia per mostrare subito una velocità.
- In modalità `total`, mostra il volume dall'avvio del guest.
- `network_unit: bits` converte le velocità in bit al secondo.

## ZFS, Ceph, certificato, abbonamento, replica e HA

| Informazione | Entità dell'integrazione | Mostrata come |
|---|---|---|
| **Pool ZFS** | Dispositivo «ZFS node: pool» | Riquadro nella sezione archiviazione, bordo rosso quando il pool non è `ONLINE`; pillola «pool ZFS degradato» |
| **Ceph** | «Ceph health» e «Ceph used percentage» del cluster, **disattivate di default** | Riquadro «Ceph»; pillola arancione (avviso) o rossa (errore), controlli in errore al passaggio del mouse |
| **Guest senza backup** | «Guests without backup» del cluster (credenziali di cluster opzionali) | Pillola (elenco al passaggio del mouse) e badge su ogni guest |
| **Certificato** | «Certificate expires» del nodo, **disattivata di default** | Pillola arancione 30 giorni prima della scadenza, rossa a 7 (`thresholds.certificate`), emittente al passaggio del mouse |
| **Abbonamento** | «Subscription» del nodo, **disattivata di default** | Pillola rossa se scaduto, non valido o sospeso; scadenza sulla pillola della versione |
| **Replica** | «Replication failing» del nodo, **disattivata di default** | Pillola rossa e badge sul guest |
| **Alta disponibilità** | «HA armed state», «HA resources in error», «CRM master stale» del cluster | Pillola quando HA è disarmata, ci sono risorse in errore o il gestore non risponde |

## Backup

L'integrazione indica, per ogni nodo, l'**ultimo backup terminato** («Last backup», «Backup status», «Backup duration», **disattivate di default**) e il **backup in corso** («Backup running»).

| Cosa | Mostrato come |
|---|---|
| Ultimo backup | Nella fascia del nodo: «Ultimo backup · 14 min · OK»; rosso se fallito |
| Backup fallito | Pillola rossa «nodo · backup non riuscito (job errors)» |
| Backup troppo vecchio | Pillola arancione dopo 26 h, rossa dopo 50 h (`thresholds.backup_age`) |
| Backup in corso | Pillola «backup in corso · 3 guest · 12 min» e badge animato su ogni guest |
| Sezione «Backup» | Una riga per nodo e l'elenco dei guest senza backup |

### Avviare un backup dalla scheda

Con l'opzione `backup`, i menu «⋯» avviano il backup con l'azione `proxmoxve_custom.backup`, sull'archiviazione scelta:

```yaml
backup:
  storage: pbs        # ID dell'archiviazione Proxmox (Datacenter → Archiviazione)
  mode: snapshot      # snapshot (default) | suspend | stop
```

Un backup già in corso non viene riavviato. Un messaggio indica se Proxmox ha accettato il backup o perché lo ha rifiutato. L'utente dell'integrazione ha bisogno di `VM.Backup` sui guest e di `Datastore.AllocateSpace` sull'archiviazione.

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
```

Una voce **numerica** corrisponde all'ID esatto; una voce di **testo** al nome esatto o a una sua parte. `include` ed `exclude` valgono ovunque; se sono impostati entrambi, vince `exclude`.

## Scheda di un singolo guest

```yaml
type: custom:proxmox-guest-card
guest: 104            # ID o nome del guest
show_details: true    # curve e avvisi aperti (default)
```

È lo stesso riquadro della scheda principale, senza intestazione né sezioni.

## Soglie

| Indicatore | Arancione da | Rosso da |
|---|---|---|
| `cpu` | 70 % | 90 % |
| `memory` | 80 % | 95 % |
| `disk` (nodi, guest, archiviazioni) | 80 % | 90 % |
| `temperature` (dischi fisici) | 55 °C | 70 °C |
| `wear` (usura) | 70 % | 90 % |
| `io` (IO delay del nodo) | 5 % | 15 % |
| `pressure` (pressione del guest) | 10 % | 30 % |
| `cpu_temperature` (CPU del nodo) | 75 °C | 90 °C |
| `forecast` (giorni prima che un'archiviazione sia piena; meno = peggio) | 30 giorni | 7 giorni |
| `backup_age` (ore dall'ultimo backup di un nodo) | 26 h | 50 h |
| `snapshot_age` (giorni dallo snapshot più vecchio di un guest) | 14 giorni | 30 giorni |
| `certificate` (giorni alla scadenza del certificato; meno = peggio) | 30 giorni | 7 giorni |

Basta indicare i valori da cambiare; gli altri mantengono il default.

## Colori e temi

La scheda usa i colori del tema di Home Assistant. Un tema può anche definirli solo per questa scheda:

```yaml
mio_tema:
  proxmox-card-accent: "#1e88e5"
  proxmox-card-ok: "#2e7d32"
  proxmox-card-warning: "#f9a825"
  proxmox-card-critical: "#c62828"
  proxmox-card-off: "#9e9e9e"
  proxmox-card-tile: "rgba(127,127,127,.08)"
  proxmox-card-line: "rgba(127,127,127,.15)"
```

## Quali entità vengono usate?

La scheda scorre le entità della piattaforma `proxmoxve_custom`, le raggruppa per dispositivo e ne riconosce il ruolo dalla chiave di traduzione. La tabella completa è nel [README in inglese](README.md#which-entities-are-used).

> **Importante**: parte delle entità dell'integrazione sono **disattivate di default** (memoria, pulsanti, ecc.). Se un indicatore mostra «–» o mancano pulsanti, attiva l'entità: Impostazioni → Dispositivi e servizi → *Proxmox VE Custom* → il dispositivo → entità disattivate → ⚙ → **Attiva**.

## Pulsanti di azione

| Pulsante | Visibile quando | Entità |
|---|---|---|
| Avvia | il guest è arrestato | «Start» |
| Arresta | il guest è in esecuzione | «Shutdown» |
| Riavvia | il guest è in esecuzione | «Reboot» |
| Arresto forzato | il guest è in esecuzione e non c'è il pulsante «Shutdown» | «Stop» |

**Arresta**, **Riavvia** e **Arresto forzato** richiedono un **secondo clic** entro 4 secondi. L'utente dell'integrazione ha bisogno del privilegio `VM.PowerMgmt` in Proxmox.

Le altre azioni sono nel menu «⋯» di un guest, di un nodo o del cluster, solo quando sono possibili nello stato attuale e l'entità del pulsante esiste (**tutte disattivate di default** nell'integrazione). `show_actions: false` nasconde tutti i pulsanti e i menu.

## Risoluzione dei problemi

| Sintomo | Causa probabile / soluzione |
|---|---|
| «Nessuna entità Proxmox trovata» | L'integrazione Proxmox VE Custom non è installata o non segue alcun nodo / guest |
| La scheda non è nel selettore | Risorsa non aggiunta o cache: controlla `/local/proxmox-card.js` (tipo modulo) e premi Ctrl+F5 |
| Indicatore RAM o disco a «–» | Entità disattivata di default: attivala |
| Nessun pulsante | Entità `button.*` disattivate o manca il privilegio `VM.PowerMgmt` |
| Nessun IP | Manca il sensore «IP address»: serve il guest agent (VM) o `VM.Audit` (LXC) |
| Sensore riconosciuto male | Nell'editor visuale premi **Copia la diagnostica** e [apri una issue](https://github.com/aubierr/ha-proxmox-card/issues/new/choose) incollandola |

## Sviluppo

Il progetto è un unico file JavaScript senza build: [`dist/proxmox-card.js`](dist/proxmox-card.js). Pagina di test, controlli e pubblicazione sono descritti nel [README in inglese](README.md#development).

## Ringraziamenti

- [dougiteixeira/proxmoxve](https://github.com/dougiteixeira/proxmoxve) per l'integrazione Proxmox VE.

## Licenza

[MIT](LICENSE)
