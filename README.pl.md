# ha-proxmox-card

[English](README.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Nederlands](README.nl.md) | **Polski** | [Italiano](README.it.md) | [Español](README.es.md) | [Svenska](README.sv.md) | [Dansk](README.da.md) | [Norsk](README.nb.md) | [Português](README.pt.md) | [Português (Brasil)](README.pt-BR.md) | [Čeština](README.cs.md) | [Русский](README.ru.md) | [Українська](README.uk.md) | [简体中文](README.zh-Hans.md)

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://hacs.xyz)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Validate](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml)

Karta Lovelace dla Home Assistant pokazująca infrastrukturę **Proxmox VE**: węzły, maszyny wirtualne (QEMU) i kontenery (LXC), ze wskaźnikami CPU / RAM / dysku i przyciskami akcji.

Opiera się na integracji [**Proxmox VE Custom**](https://github.com/dougiteixeira/proxmoxve) autorstwa dougiteixeira (domena `proxmoxve_custom` od wersji 6.0): czysty JavaScript, bez zależności (bez Mushroom, card-mod ani button-card), automatyczny motyw jasny / ciemny.

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin) **Otwórz kartę w HACS**

<p align="center">
  <img src="docs/screenshots/card-light.png" width="48%" alt="Karta Proxmox, motyw jasny">
  <img src="docs/screenshots/card-dark.png" width="48%" alt="Karta Proxmox, motyw ciemny">
</p>
<p align="center">
  <img src="docs/screenshots/card-mobile.png" width="300" alt="Karta Proxmox na wąskim ekranie (telefon), po francusku">
</p>

## Spis treści

- [Funkcje](#funkcje)
- [Wymagania](#wymagania)
- [Instalacja](#instalacja)
- [Konfiguracja](#konfiguracja)
- [Historia, kopia zapasowa i klaster](#historia-kopia-zapasowa-i-klaster)
- [Rozmiary, presja i migawki](#rozmiary-presja-i-migawki)
- [Sieć przychodząca i wychodząca](#sieć-przychodząca-i-wychodząca)
- [ZFS, Ceph, kopie zapasowe, certyfikat, subskrypcja, replikacja i HA](#zfs-ceph-kopie-zapasowe-certyfikat-subskrypcja-replikacja-i-ha)
- [Kopie zapasowe](#kopie-zapasowe)
- [Filtrowanie i zmiana nazw gości](#filtrowanie-i-zmiana-nazw-gości)
- [Karta pojedynczego gościa](#karta-pojedynczego-gościa)
- [Progi wskaźników](#progi-wskaźników)
- [Kolory i motywy](#kolory-i-motywy)
- [Jakie encje są używane?](#jakie-encje-są-używane)
- [Przyciski akcji](#przyciski-akcji)
- [Rozwiązywanie problemów](#rozwiązywanie-problemów)
- [Rozwój](#rozwój)
- [Licencja](#licencja)

## Funkcje

- **Automatyczne wykrywanie**: nie trzeba wymieniać encji, karta znajduje każdą encję integracji `proxmoxve_custom` (lub `proxmoxve` przed wersją 6.0 integracji).
- **Nagłówek z podsumowaniem**: węzły online, działające maszyny wirtualne i kontenery (pomarańczowa lub czerwona pigułka, gdy węzeł jest offline).
- **Podsumowanie klastra**: od 2 węzłów kafelek „Klaster” (łączne CPU i RAM, węzły online, utrata kworum wyróżniona).
- **Ostrzeżenia**: pigułki pod nagłówkiem, tylko gdy dotyczy: dostępne aktualizacje, trwająca kopia zapasowa, nieudane zadania, nieaktywny magazyn, uszkodzony dysk, zdegradowana pula ZFS, ostrzeżenie lub błąd Ceph, goście bez kopii zapasowej, wygasający certyfikat, nieważna subskrypcja, zapełniający się magazyn, goście ze starą migawką. Po najechaniu kursorem pigułka pokazuje szczegóły (ostatnie nieudane zadania, niezaliczone kontrole Ceph, wystawca certyfikatu, termin subskrypcji…); kliknięcie otwiera encję, z której pochodzi.
- **Kafelki węzłów**: stan, czas działania, pierścienie CPU / RAM / dysku, krzywe historii CPU i RAM (domyślnie 24 h, odczytywane z historii Home Assistant), pasek swap, a następnie pasek z obciążeniem systemu (1 min, plus 5 / 15 min, jeśli te sensory są włączone), IO delay (pomarańczowy / czerwony wg `thresholds.io`), temperaturą CPU (sensory sprzętowe, `thresholds.cpu_temperature`) i datą ostatniej kopii zapasowej (czerwona, jeśli się nie powiodła); wersja Proxmox jest pigułką obok nazwy węzła, z nową wersją, gdy jest dostępna.
- **Lista gości** (VM i LXC): stan, nazwa, ID, węzeł (w klastrze), adres IP, czas działania, wskaźniki CPU / RAM / dysku, udział w hoście („3,9 % hosta”) i odznaki (zablokowany, agent gościa nie odpowiada, zgłoszony problem, replikacja nieudana).
- **Rzeczywiste rozmiary**: wolne i całkowite miejsce magazynów, użyta / całkowita pamięć i dysk węzłów i gości (pokazane lub po najechaniu).
- **Presja**: pomarańczowa lub czerwona odznaka na gościu, którego CPU, pamięć lub IO są nasycone (pomiary PSI z Proxmox).
- **Migawki**: liczba migawek każdego gościa i przycisk do utworzenia nowej (z potwierdzeniem); liczba zmienia kolor na pomarańczowy lub czerwony, gdy najstarsza migawka leży zbyt długo (`thresholds.snapshot_age`), z pigułką ostrzeżenia.
- **Szczegóły po najechaniu**: węzły offline na pigułce „online”, wszystkie adresy IP gościa według interfejsu, liczba vCPU na wskaźniku CPU, subskrypcja węzła na pigułce wersji, tryb zasobu HA na pigułce HA.
- **Sieć gościa**: przepustowość przychodząca i wychodząca (lub suma od startu) pod każdym działającym gościem, w bajtach lub bitach na sekundę.
- **Sortowanie gości**: w konfiguracji (kryterium, kierunek, grupowanie VM / LXC i kolejność grup) oraz przyciskami na karcie (Typ i Węzeł do grupowania, potem ID / Nazwa / Stan / CPU / RAM; CPU i RAM stawiają najbardziej obciążonych na początku; drugie kliknięcie aktywnego kryterium odwraca kierunek). Wybór przyciskami obowiązuje do przeładowania strony.
- **Zwijane sekcje**: kliknięcie tytułu sekcji ją zwija (zapamiętywane w przeglądarce); `collapsed` ustawia stan domyślny.
- **Układ**: goście i dyski przechodzą na 2 kolumny, gdy karta jest szeroka (`guest_columns`), konfigurowalny kolor akcentu (`accent`), konfigurowalna kolejność sekcji (`section_order`).
- **Kopie zapasowe**: data, czas trwania i wynik ostatniej kopii zapasowej każdego węzła, ostrzeżenie, gdy staje się zbyt stara (harmonogram mógł się zatrzymać), trwająca kopia z jej gośćmi i czasem trwania (animowana odznaka na tych gościach), sekcja „Kopie zapasowe” i kopie uruchamiane z karty na wybranym magazynie (zob. [Kopie zapasowe](#kopie-zapasowe)).
- **Prognoza zapełnienia**: na podstawie ostatnich 7 dni historii każdy zapełniający się magazyn, pula ZFS i Ceph pokazuje „pełny za ~23 d”, z pigułką ostrzeżenia, gdy termin się zbliża.
- **Wyszukiwanie i filtr „Problemy”**: od 6 gości pole wyszukiwania (nazwa lub ID) i przycisk zostawiający tylko gości z ostrzeżeniem.
- **Szczegóły gościa**: strzałka obok nazwy rozwija jego krzywe CPU, RAM i sieci (przychodząca / wychodząca, ze szczytem okresu) oraz ostrzeżenia opisane prostym językiem.
- **Karta pojedynczego gościa** (`custom:proxmox-guest-card`): kafelek jednej VM lub kontenera, do umieszczenia w dowolnym miejscu (zob. niżej).
- **Tryb kompaktowy** (`compact`): paski zamiast pierścieni, bez krzywych, dla małych dashboardów.
- **Dostępna z klawiatury**: kafelki i pigułki osiągalne klawiszem Tab i otwierane klawiszem Enter; przyciski z ikonami mają nazwę dla czytników ekranu.
- **Lekka**: karta odświeża się tylko wtedy, gdy zmieni się jedna z pokazanych wartości, a nie przy każdym zdarzeniu w domu; klasyfikacja encji jest zachowywana do zmiany rejestru.
- **Motywy**: kolory ustawiane przez motyw Home Assistant (zob. [Kolory i motywy](#kolory-i-motywy)).
- **Filtry**: pokazywanie tylko wybranych gości (`include`) lub ukrywanie niektórych (`exclude`), zmiana ich nazwy i ikony (`guests`).
- **Magazyny**: zajętość każdego magazynu (lokalny, LVM, udziały…) i wskaźnik aktywny / nieaktywny, a także **pule ZFS** (stan `ONLINE`, `DEGRADED`…) i **Ceph** (kondycja i zajętość klastra).
- **Dyski fizyczne**: kondycja SMART, temperatura, zużycie, godziny pracy, cykle włączenia (↻) i niebezpieczne wyłączenia (⚡).
- **Kolorowe wskaźniki** (pierścienie dla węzłów, paski gradientowe gdzie indziej): zielony, pomarańczowy, czerwony wg konfigurowalnych progów.
- **Przyciski akcji**: uruchom, wyłącz, uruchom ponownie, z drugim kliknięciem potwierdzającym ryzykowne akcje; menu „⋯” z pozostałymi akcjami gości (wstrzymaj, wznów, hibernuj, resetuj, utwórz kopię zapasową, odblokuj), węzłów (uruchom / zatrzymaj / wstrzymaj / utwórz kopię wszystkich gości, uruchom ponownie, wyłącz, Wake-on-LAN) i klastra (włącz / wyłącz HA).
- **Okno szczegółów**: kliknięcie węzła lub gościa otwiera okno więcej informacji jego encji albo inną akcję z `tap_action` (przejście do dashboardu, otwarcie URL…). Menu „⋯” zamyka się klawiszem Escape lub kliknięciem obok.
- **Responsywna**: układ dopasowuje się do szerokości karty (container queries); na wąskiej karcie wskaźniki gości przechodzą pod nazwę, a pigułki nagłówka są ukrywane.
- **Edytor wizualny** z podpowiedziami (ilu gości ma przyciski, ile magazynów i dysków znaleziono, które encje włączyć) i przyciskiem **Kopiuj diagnostykę**; edytor i karta są przetłumaczone na **20 języków** (angielski, francuski, niemiecki, hiszpański, włoski, portugalski, niderlandzki, polski, czeski, szwedzki, duński, norweski, fiński, rosyjski, ukraiński, turecki, rumuński, węgierski, japoński, chiński), wybieranych automatycznie wg Home Assistant.
- Respektuje `prefers-reduced-motion`.

## Wymagania

- Aktualny Home Assistant (2024.x lub nowszy; karta odczytuje rejestr encji i urządzeń udostępniany interfejsowi).
- Zainstalowana i skonfigurowana integracja [Proxmox VE Custom](https://github.com/dougiteixeira/proxmoxve), najlepiej w wersji 6.0 lub nowszej ([dodaj do HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=dougiteixeira&repository=proxmoxve&category=integration)). Karta nie działa z wbudowaną integracją Proxmox VE w Home Assistant.

### Integracja 6.0: zmiana domeny

Od wersji 6.0 integracja nazywa się **Proxmox VE Custom**, a jej domena zmieniła się z `proxmoxve` na `proxmoxve_custom` (aby mogła działać obok wbudowanej integracji Proxmox VE w Home Assistant, która używa `proxmoxve`). Karta sama nadąża za zmianą:

- jeśli istnieją encje `proxmoxve_custom`, karta używa tylko ich i pomija encje wbudowanej integracji, nawet gdy obie są zainstalowane;
- w przeciwnym razie odczytuje encje `proxmoxve` (integracja 5.x, jeszcze niezmigrowana).

W konfiguracji karty nic nie trzeba zmieniać. Migracja samej integracji jest opisana w jej [informacjach o wydaniu 6.0](https://github.com/dougiteixeira/proxmoxve/releases/tag/6.0.1) (kopia zapasowa, wersja przejściowa 6.0.0b0, potem ponowna instalacja).

## Instalacja

### Przez HACS (zalecane)

Karta jest w domyślnym katalogu HACS, nie trzeba dodawać repozytorium:

1. Otwórz **HACS** i wyszukaj **Proxmox Card**.
2. Otwórz ją i kliknij **Pobierz**.
3. Przeładuj przeglądarkę (Ctrl+F5).

Albo jednym kliknięciem (wymaga [My Home Assistant](https://my.home-assistant.io) skonfigurowanego z adresem twojej instancji):

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin)

<details>
<summary>Karta nie pojawia się w wyszukiwaniu? Dodaj ją jako repozytorium niestandardowe</summary>

Ze starszym HACS lub gdy katalog nie został jeszcze odświeżony:

1. HACS → menu ⋮ → **Niestandardowe repozytoria**.
2. Dodaj `https://github.com/aubierr/ha-proxmox-card`, typ **Dashboard** (Lovelace).
3. Zainstaluj **Proxmox Card** i przeładuj przeglądarkę (Ctrl+F5).

</details>

### Ręcznie

1. Skopiuj [`dist/proxmox-card.js`](dist/proxmox-card.js) do `/config/www/`.
2. Ustawienia → Dashboardy → ⋮ → **Zasoby** → **Dodaj zasób**:
   - URL: `/local/proxmox-card.js`
   - Typ: **Moduł JavaScript**
3. Przeładuj przeglądarkę.

## Konfiguracja

Dodaj kartę z edytora wizualnego („Proxmox Card”) lub w YAML:

```yaml
type: custom:proxmox-card
title: Proxmox
```

Pełny przykład:

```yaml
type: custom:proxmox-card
title: Homelab
node: pve                # zostaw tylko urządzenia, których nazwa zawiera "pve"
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
group_by_type: false     # true = najpierw VM, potem LXC (lub odwrotnie z type_order)
group_by_node: false     # true = goście pogrupowani według węzła (klastry)
type_order: vm_first     # vm_first | lxc_first
show_cluster: true       # podsumowanie klastra od 2 węzłów
show_history: true       # krzywe historii CPU / RAM węzłów
history_hours: 24        # okres: 6, 12, 24, 48 lub 72
show_backup: true        # data ostatniej kopii zapasowej
show_network: true       # sieć przychodząca / wychodząca każdego gościa
show_sizes: true         # rozmiary (wolne / całkowite, użyte / całkowite)
show_pressure: true      # odznaka presji CPU / pamięci / IO
show_snapshots: true     # liczba migawek i przycisk "utwórz"
show_host_share: true    # udział hosta używany przez każdego gościa
show_temperature: true   # temperatura CPU węzłów (sensory sprzętowe)
show_forecast: true      # prognoza zapełnienia magazynów
show_filter_bar: true    # wyszukiwanie i filtr "Problemy" (od 6 gości)
compact: false           # tryb kompaktowy
show_backup_section: true   # sekcja "Kopie zapasowe"
backup:                  # kopie zapasowe uruchamiane z karty (menu "⋯")
  storage: pbs           # ID magazynu Proxmox
  mode: snapshot         # snapshot | suspend | stop
network_mode: rate       # rate (na sekundę) | total (od startu)
network_unit: bytes      # bytes (kB/s, MB/s…) | bits (kbit/s, Mbit/s…)
guest_columns: auto      # auto (2 kolumny, gdy szeroko) | 1 | 2
collapsed: [disks]       # sekcje domyślnie zwinięte: nodes, guests, storage, disks
section_order: [guests, nodes]   # te sekcje najpierw, pozostałe po nich
tap_action:              # akcja po kliknięciu kafelka (domyślnie: okno encji)
  action: navigate
  navigation_path: /dashboard-proxmox
accent: "#1e88e5"         # kolor akcentu (dowolny kolor CSS)
exclude: [openwrt, "120"]   # ukryj tych gości (ID lub nazwa)
# include: [100, docker]    # albo pokaż tylko tych
guests:                     # własna nazwa i ikona (klucz = ID lub nazwa)
  "104": { name: Router, icon: mdi:router-wireless }
language: pl
thresholds:
  cpu:         { warning: 60, critical: 85 }
  memory:      { warning: 80, critical: 95 }
  disk:        { warning: 80, critical: 90 }
  temperature: { warning: 55, critical: 70 }
  wear:        { warning: 70, critical: 90 }
  io:          { warning: 5,  critical: 15 }
  pressure:    { warning: 10, critical: 30 }
  certificate: { warning: 30, critical: 7 }   # dni przed wygaśnięciem
  cpu_temperature: { warning: 75, critical: 90 }   # °C
  forecast:    { warning: 30, critical: 7 }    # dni do zapełnienia magazynu
  backup_age:  { warning: 26, critical: 50 }   # godziny od ostatniej kopii zapasowej węzła
  snapshot_age: { warning: 14, critical: 30 }  # dni od najstarszej migawki gościa
```

| Opcja | Typ | Domyślnie | Opis |
|---|---|---|---|
| `title` | tekst | `Proxmox` | Tytuł karty |
| `node` | tekst | *(puste)* | Filtr: zostawia tylko węzły, VM i kontenery, których nazwa urządzenia (lub urządzenia nadrzędnego) zawiera ten tekst, bez rozróżniania wielkości liter |
| `show_nodes` | logiczny | `true` | Pokazuj kafelki węzłów |
| `show_qemu` | logiczny | `true` | Pokazuj maszyny wirtualne |
| `show_lxc` | logiczny | `true` | Pokazuj kontenery LXC |
| `show_stopped` | logiczny | `true` | Pokazuj też zatrzymanych gości (przyciemnionych) |
| `show_actions` | logiczny | `true` | Pokazuj przyciski akcji |
| `show_ip` | logiczny | `true` | Pokazuj adres IP gościa |
| `show_uptime` | logiczny | `true` | Pokazuj czas działania działających gości |
| `show_badges` | logiczny | `true` | Odznaki gości: zablokowany, agent gościa nie odpowiada, zgłoszony problem |
| `show_alerts` | logiczny | `true` | Pigułki ostrzeżeń (aktualizacje, kopia zapasowa, nieudane zadania, nieaktywny magazyn, uszkodzony dysk, ZFS, Ceph, goście bez kopii, certyfikat, subskrypcja, prognoza) |
| `show_storage` | logiczny | `true` | Sekcja magazynów (z pulami ZFS i Ceph) |
| `show_disks` | logiczny | `true` | Sekcja dysków fizycznych (SMART) |
| `show_swap` | logiczny | `true` | Wskaźnik swap na węzłach |
| `show_load` | logiczny | `true` | Obciążenie systemu i IO delay na węzłach |
| `show_version` | logiczny | `true` | Wersja Proxmox VE na węzłach, z nową wersją, jeśli dostępna („PVE 9.2.26 → 9.2.27”) |
| `show_sort` | logiczny | `true` | Przyciski sortowania w nagłówku sekcji gości |
| `sort` | tekst | `id` | Sortowanie gości: `id`, `name`, `status` (działający najpierw), `cpu` lub `mem` (najbardziej obciążeni najpierw, zatrzymani na końcu) |
| `sort_dir` | tekst | `asc` | Kierunek: `asc` (rosnąco, z góry na dół ↓) lub `desc` (malejąco ↑) |
| `group_by_node` | logiczny | `false` | Grupowanie gości według węzła, z nagłówkiem na węzeł (klastry od 2 węzłów). Bez grupowania węzeł jest w wierszu szczegółów każdego gościa |
| `group_by_type` | logiczny | `false` | Grupowanie VM i kontenerów LXC; sortowanie obowiązuje w każdej grupie |
| `type_order` | tekst | `vm_first` | Kolejność grup: `vm_first` (najpierw VM, potem LXC) lub `lxc_first` |
| `show_cluster` | logiczny | `true` | Kafelek podsumowania klastra (od 2 węzłów) |
| `show_history` | logiczny | `true` | Krzywe historii CPU i RAM na węzłach (i w szczegółach gościa) |
| `history_hours` | liczba | `24` | Okres krzywych w godzinach: `6`, `12`, `24`, `48` lub `72` |
| `show_backup` | logiczny | `true` | Data ostatniej kopii zapasowej węzła (encja „Last backup”, domyślnie wyłączona w integracji) |
| `show_network` | logiczny | `true` | Sieć przychodząca i wychodząca pod każdym działającym gościem (encje „Network in / out”, domyślnie wyłączone) |
| `network_mode` | tekst | `rate` | `rate`: przepustowość na sekundę, liczona przez kartę; `total`: ilość danych od startu gościa |
| `network_unit` | tekst | `bytes` | Jednostka przepustowości: `bytes` (kB/s, MB/s…) lub `bits` (kbit/s, Mbit/s…) |
| `show_sizes` | logiczny | `true` | Rzeczywiste rozmiary: „660 GB wolne / 2,00 TB” na magazynach, „19,5 / 32 GB” pod wskaźnikami węzłów i gości |
| `show_pressure` | logiczny | `true` | Odznaka presji (CPU, pamięć lub IO) na gościach powyżej `thresholds.pressure` |
| `show_snapshots` | logiczny | `true` | Liczba migawek gościa i przycisk „Utwórz migawkę” (drugie kliknięcie potwierdza); wiek najstarszej migawki i ostrzeżenie wg `thresholds.snapshot_age` |
| `show_forecast` | logiczny | `true` | Prognoza zapełnienia magazynów, pul ZFS i Ceph: nachylenie zajętości z 7 dni historii, pokazywane, gdy magazyn zapełniłby się w ciągu roku. Pigułka ostrzeżenia wg `thresholds.forecast` |
| `show_filter_bar` | logiczny | `true` | Pole wyszukiwania (nazwa lub ID) i przycisk „Problemy” nad gośćmi, od 6 gości. Escape czyści wyszukiwanie |
| `show_backup_section` | logiczny | `true` | Sekcja „Kopie zapasowe”: ostatnie zadanie każdego węzła, trwające zadanie, goście bez kopii (wymaga `show_backup`) |
| `backup` | obiekt | *(puste)* | `storage` (ID magazynu Proxmox) i `mode` (`snapshot`, `suspend`, `stop`): „Utwórz kopię teraz” i „Kopia wszystkich gości” używają wtedy akcji `proxmoxve_custom.backup` integracji na tym magazynie, zob. [Kopie zapasowe](#kopie-zapasowe) |
| `compact` | logiczny | `false` | Tryb kompaktowy: paski zamiast pierścieni na węzłach, bez krzywych i wierszy dodatkowych (sieć, rozmiary, udział hosta) |
| `show_temperature` | logiczny | `true` | Temperatura CPU węzła na pasku obciążenia / IO delay; pozostałe sensory temperatury po najechaniu. Wymaga sensorów sprzętowych integracji (PVE-mods i lm-sensors na hoście) |
| `show_host_share` | logiczny | `true` | Udział CPU i RAM hosta używany przez każdego gościa, pod jego wskaźnikami (encje „CPU used of host” i „Memory used of host”, domyślnie wyłączone) |
| `guest_columns` | tekst | `auto` | Kolumny list gości i dysków: `auto` (2 kolumny, gdy karta ma co najmniej 900 px szerokości), `1` lub `2` |
| `collapsed` | lista | *(puste)* | Sekcje domyślnie zwinięte: `nodes`, `guests`, `storage`, `disks` |
| `section_order` | lista | *(puste)* | Kolejność sekcji: wymienione najpierw, pozostałe po nich w kolejności domyślnej (węzły, goście, magazyny, dyski). Do ukrycia sekcji służą opcje `show_*` |
| `tap_action` | akcja | okno encji | Akcja po kliknięciu kafelka (węzeł, gość, magazyn, dysk): standardowa akcja Home Assistant (`navigate`, `url`, `perform-action`, `none`…). Pigułki (ostrzeżenia, wersja, HA) zawsze otwierają swoją encję |
| `accent` | tekst lub RGB | pomarańczowy Proxmox | Kolor akcentu: kolor CSS (`"#1e88e5"`, `teal`…) lub lista `[r, g, b]` z selektora kolorów |
| `include` | lista | *(puste)* | Pokazuj tylko tych gości (ID lub nazwa). Puste = wszyscy |
| `exclude` | lista | *(puste)* | Ukryj tych gości (ID lub nazwa) |
| `guests` | obiekt | *(puste)* | Własna nazwa (`name`) i ikona (`icon`) dla gościa, zob. niżej; również w edytorze wizualnym („Nazwy i ikony gości”) |
| `thresholds` | obiekt | zob. niżej | Progi `warning` / `critical` dla wskaźnika, również w edytorze wizualnym („Progi”) |
| `language` | tekst | `auto` | `auto` (język Home Assistant) lub kod: `en`, `fr`, `de`, `es`, `it`, `pt`, `nl`, `pl`, `cs`, `sv`, `da`, `nb`, `fi`, `ru`, `uk`, `tr`, `ro`, `hu`, `ja`, `zh` |

## Historia, kopia zapasowa i klaster

- **Krzywe historii**: karta pobiera historię Home Assistant (*recorder*) dla encji CPU i RAM każdego węzła i odświeża ją co 5 minut. Jeśli te encje są wykluczone z recordera, krzywe się nie pojawiają; `show_history: false` je usuwa.
- **Ostatnia kopia zapasowa**: pochodzi z encji „Last backup” węzła, **domyślnie wyłączonej** w integracji (Ustawienia → Urządzenia oraz usługi → węzeł → wyłączone encje). Włącz też „Backup status”, aby dostać ostrzeżenie o błędzie. Edytor informuje, gdy encji brakuje.
- **Klaster**: kafelek pojawia się, gdy klaster ma co najmniej 2 węzły, na podstawie encji urządzenia „Proxmox Cluster”; utrata kworum jest wyróżniona.

## Rozmiary, presja i migawki

Te dane pochodzą z encji, które integracja **domyślnie wyłącza** (Ustawienia → Urządzenia oraz usługi → urządzenie → wyłączone encje). Edytor informuje pod każdą opcją, gdy ich brakuje.

| Informacja | Encje do włączenia | Uwagi |
|---|---|---|
| Wolne i całkowite miejsce **magazynu** | „Disk total” i „Disk free” magazynu | Bez nich tylko procent. Magazyn współdzielony ma ikonę, magazyn wyłączony w Proxmox jest przyciemniony |
| Pamięć i dysk **węzła lub gościa** | „Memory used” + „Memory free” (lub „Memory total”), „Disk total” | Brakująca wartość całkowita jest wyliczana z pozostałych |
| **Presja** gościa | „CPU pressure”, „IO pressure”, „Memory pressure” | Proxmox 9 lub nowszy. Udział czasu, w którym zadania czekały na CPU, IO lub pamięć: gość może być nasycony przy CPU na poziomie 20 % |
| **Migawki** | „Snapshots” (liczba, **domyślnie wyłączona** w integracji) i „Create snapshot” (przycisk) | Przycisk wymaga potwierdzenia i zależy od `show_actions`. Z integracją 6.0.5 lub nowszą wiek najstarszej migawki pojawia się po najechaniu; pomarańczowy po 14 dniach, czerwony po 30 (`thresholds.snapshot_age`), z pigułką „goście ze starymi migawkami” |

Odznaka z **tarczą** na gościu oznacza, że jest zarządzany przez wysoką dostępność („HA managed”). Czerwona pigułka „magazyn prawie pełny” pojawia się na górze karty, gdy magazyn przekroczy `thresholds.disk.critical` (domyślnie 90 %).

## Sieć przychodząca i wychodząca

Integracja udostępnia dla każdej VM i kontenera dwa sensory, **„Network in”** i **„Network out”**. Są **domyślnie wyłączone** (Ustawienia → Urządzenia oraz usługi → gość → wyłączone encje) i są to **skumulowane liczniki bajtów**, a nie prędkości.

- W trybie `rate` (domyślnym) karta liczy przepustowość między dwoma kolejnymi odczytami. Przy wczytaniu odczytuje ostatnie pomiary z historii Home Assistant, by od razu pokazać prędkość; bez historii prędkość pojawia się po dwóch odpytaniach integracji. Licznik, który się cofa (restart gościa), raz pokazuje „–”.
- W trybie `total` pokazuje ilość danych od startu gościa (np. „12,0 GB”).
- `network_unit: bits` przelicza prędkości na bity na sekundę (przydatne do porównania z prędkością łącza).
- Wiersz pojawia się tylko przy działających gościach z włączonymi sensorami; edytor informuje, gdy żaden gość ich nie ma. `show_network: false` go usuwa.
- W szczegółach gościa (strzałka obok nazwy) dwie krzywe pokazują przepustowość przychodzącą i wychodzącą w okresie `history_hours`, ze szczytem okresu.

## ZFS, Ceph, kopie zapasowe, certyfikat, subskrypcja, replikacja i HA

| Informacja | Encja integracji | Wyświetlanie |
|---|---|---|
| **Pule ZFS** | Urządzenie „ZFS węzeł: pula” (stan i zajętość, domyślnie włączone) | Kafelek w sekcji magazynów, czerwona ramka i stan (`DEGRADED`, `FAULTED`…), gdy pula nie jest `ONLINE`; pigułka „pula ZFS zdegradowana” |
| **Ceph** | „Ceph health” i „Ceph used percentage” (+ „Ceph used” / „Ceph total” dla rozmiarów) klastra, **domyślnie wyłączone** | Kafelek „Ceph” w sekcji magazynów; pomarańczowa (ostrzeżenie) lub czerwona (błąd) pigułka |
| **Goście bez kopii zapasowej** | „Guests without backup” klastra (wymaga opcjonalnych danych zarządzania klastrem integracji) | Pigułka „2 gości bez kopii zapasowej” (lista po najechaniu) i odznaka na każdym z nich; `include` / `exclude` obowiązują, `show_backup: false` usuwa oba |
| **Certyfikat** | „Certificate expires” węzła, **domyślnie wyłączona** | Pomarańczowa pigułka 30 dni przed wygaśnięciem, czerwona od 7 dni lub po wygaśnięciu (`thresholds.certificate`) |
| **Subskrypcja** | „Subscription” węzła, **domyślnie wyłączona** | Czerwona pigułka, gdy subskrypcja wygasła, jest nieważna lub zawieszona (nic bez subskrypcji) |
| **Replikacja** | „Replication failing” węzła, **domyślnie wyłączona** | Czerwona pigułka „replikacja nieudana” (zadania i błąd po najechaniu) i odznaka na danym gościu |
| **Wysoka dostępność** | „HA armed state”, „HA resources in error”, „CRM master stale” klastra (opcjonalne dane zarządzania klastrem) | Pigułka, gdy HA jest wyłączone, gdy zasoby są w błędzie lub gdy menedżer przestał odpowiadać; stan HA na kafelku klastra |

Przedrostek „węzeł ·” jest dodawany do pigułek certyfikatu, subskrypcji i replikacji, gdy jest kilka węzłów. Pigułki zależą od `show_alerts`, kafelki od `show_storage`.

## Kopie zapasowe

Integracja zgłasza dla każdego węzła **ostatnie zakończone zadanie kopii zapasowej** (encje „Last backup”, „Backup status” i „Backup duration”, **domyślnie wyłączone**) i **trwające zadanie** („Backup running”, domyślnie włączona). Karta wykorzystuje je tak:

| Co | Wyświetlanie |
|---|---|
| Ostatnie zadanie | Na pasku węzła: „Ostatnia kopia · 14 min · OK”; po najechaniu werdykt Proxmox, goście zadania i użytkownik. Czerwone, gdy zadanie się nie powiodło |
| Nieudane zadanie | Czerwona pigułka „węzeł · kopia zapasowa nieudana (job errors)” |
| Zbyt stare ostatnie zadanie | Pomarańczowa pigułka po 26 h, czerwona po 50 h („ostatnia kopia 3 d 2 h temu”, `thresholds.backup_age`): harmonogram, który po cichu przestał działać, staje się widoczny |
| Trwające zadanie | Pigułka „kopia zapasowa w toku · 3 gości · 12 min” i animowana odznaka na każdym gościu objętym kopią |
| Goście nieobjęci żadnym zadaniem | Pigułka i odznaka „2 gości bez kopii zapasowej” (opcjonalne dane zarządzania klastrem integracji) |
| Sekcja „Kopie zapasowe” | Jeden wiersz na węzeł (wiek, czas trwania, goście, werdykt lub trwające zadanie) i lista gości bez kopii. Jej położenie ustawia `section_order`; `show_backup_section: false` ją usuwa |

### Uruchamianie kopii zapasowej z karty

Przyciski „Back up now” i „Back up all” integracji działają tylko wtedy, gdy w opcjach integracji wybrano magazyn kopii zapasowych. Z opcją `backup` karty menu „⋯” same uruchamiają kopię zapasową akcją `proxmoxve_custom.backup` integracji, na wybranym magazynie:

```yaml
backup:
  storage: pbs        # ID magazynu Proxmox (Datacenter → Storage)
  mode: snapshot      # snapshot (domyślnie, bez przerwy) | suspend | stop
```

Zadanie, które już trwa, nie jest uruchamiane ponownie (`skip_if_running`). Komunikat na górze karty mówi, czy Proxmox przyjął kopię zapasową, czy dlaczego ją odrzucił (brak uprawnień, nieznany magazyn…). Użytkownik integracji potrzebuje `VM.Backup` na gościach i `Datastore.AllocateSpace` na magazynie. Również w edytorze wizualnym („Kopie zapasowe uruchamiane z karty”).

> Integracja zna tylko **ostatnie** zadanie każdego węzła, bez daty dla poszczególnych gości: gość, którego nie było w tym zadaniu, nie ma wiarygodnej daty, więc karta woli nie pokazywać żadnej niż pokazać błędną.

## Filtrowanie i zmiana nazw gości

```yaml
type: custom:proxmox-card
exclude:
  - openwrt        # według nazwy (lub jej części)
  - "120"          # według ID
guests:
  "104":           # klucz = ID lub dokładna nazwa
    name: Router
    icon: mdi:router-wireless
  docker:
    icon: mdi:docker
```

- Wartość **liczbowa** odpowiada dokładnemu ID; **tekst** odpowiada dokładnej nazwie lub jej części (bez rozróżniania wielkości liter).
- `include` i `exclude` obowiązują wszędzie: lista, liczniki w nagłówku i sortowanie. Gdy ustawione są obie, wygrywa `exclude`.
- `include` i `exclude` są też w edytorze wizualnym („Filtry”). Nazwy i ikony (`guests`) są w sekcji „Nazwy i ikony gości” edytora (jeden wiersz na znalezionego gościa, klucz = ID) lub w YAML.
- Sortowanie po nazwie używa wyświetlanej nazwy, czyli nazwy własnej.

## Karta pojedynczego gościa

Aby pokazać jedną VM lub kontener w innym miejscu dashboardu, dodaj „Proxmox Guest Card” z selektora kart lub w YAML:

```yaml
type: custom:proxmox-guest-card
guest: 104            # ID lub nazwa gościa
show_details: true    # krzywe CPU / RAM / sieci i ostrzeżenia rozwinięte (domyślnie)
```

To ten sam kafelek co w karcie głównej (wskaźniki, sieć, odznaki, przyciski i menu „⋯”), bez nagłówka ani sekcji. Obowiązują opcje wyświetlania karty głównej (`show_actions`, `show_history`, `show_network`, `show_ip`, `show_badges`, `show_snapshots`, `show_host_share`, `tap_action`, `thresholds`, `language`…), a edytor wizualny wyświetla listę znalezionych gości.

## Progi wskaźników

| Wskaźnik | Pomarańczowy od | Czerwony od |
|---|---|---|
| `cpu` | 70 % | 90 % |
| `memory` | 80 % | 95 % |
| `disk` (węzły, goście, magazyny) | 80 % | 90 % |
| `temperature` (dyski fizyczne) | 55 °C | 70 °C |
| `wear` (zużycie dysków) | 70 % | 90 % |
| `io` (IO delay węzła) | 5 % | 15 % |
| `pressure` (presja gościa, w %) | 10 % | 30 % |
| `cpu_temperature` (temperatura CPU węzła) | 75 °C | 90 °C |
| `forecast` (dni do zapełnienia magazynu w tempie z ostatnich 7 dni; mniej = gorzej) | 30 dni | 7 dni |
| `backup_age` (godziny od ostatniej zakończonej kopii zapasowej węzła) | 26 h | 50 h |
| `snapshot_age` (dni od utworzenia najstarszej migawki gościa) | 14 dni | 30 dni |
| `certificate` (dni do wygaśnięcia certyfikatu węzła; mniej = gorzej) | 30 dni | 7 dni (również czerwony po wygaśnięciu) |

Można nadpisać tylko niektóre wartości; pozostałe zachowują wartości domyślne.

## Kolory i motywy

Karta używa kolorów motywu Home Assistant (`--success-color`, `--warning-color`, `--error-color`…). Motyw może też ustawić je tylko dla tej karty:

```yaml
# w motywie (themes.yaml)
moj_motyw:
  proxmox-card-accent: "#1e88e5"     # kolor akcentu (opcja accent: karty ma pierwszeństwo)
  proxmox-card-ok: "#2e7d32"         # zielony: online, normalne wskaźniki
  proxmox-card-warning: "#f9a825"    # pomarańczowy
  proxmox-card-critical: "#c62828"   # czerwony
  proxmox-card-off: "#9e9e9e"        # zatrzymany, nieznany
  proxmox-card-tile: "rgba(127,127,127,.08)"   # tło kafelków
  proxmox-card-line: "rgba(127,127,127,.15)"   # linie i obramowania
```

W motywie każda nazwa staje się zmienną CSS `--proxmox-card-…`. Bez motywu te zmienne można też ustawić przez card-mod, ale nie jest to konieczne.

## Jakie encje są używane?

Karta przegląda encje, których platformą jest `proxmoxve_custom`, grupuje je według urządzenia, a następnie rozpoznaje ich rolę po kluczu tłumaczenia lub identyfikatorze:

| Urządzenie | Odczytywane role |
|---|---|
| **Węzeł** | stan, CPU, pamięć (% lub użyta / całkowita), dysk (% lub użyty / całkowity), swap, czas działania, obciążenie 1 / 5 / 15 min, IO delay, temperatury (sensory sprzętowe, bez klucza tłumaczenia), wersja, replikacja nieudana, przyciski „⋯” (start_all, stop_all, suspend_all, backup_all, reboot, shutdown, wakeonlan), wygaśnięcie certyfikatu, subskrypcja, dostępna aktualizacja i liczba aktualizacji, encja aktualizacji (`update`, nowa wersja Proxmox VE), trwająca kopia zapasowa, nieudane zadania |
| **VM (QEMU)** i **kontener (LXC)** | stan (szczegółowy, jeśli istnieje surowy „Status”), bieżący węzeł, CPU, pamięć, dysk, adres IP, czas działania, zablokowany, agent gościa, kondycja, udział hosta (CPU / pamięć), przyciski start / shutdown / reboot / stop / snapshot oraz te z menu „⋯” (suspend, resume, hibernate, reset, backup, unlock) |
| **Magazyn** (`Storage węzeł/nazwa`) | użyty dysk (%), magazyn aktywny |
| **Dysk fizyczny** (`Disk węzeł: model`) | kondycja, temperatura, zużycie (lub pozostała żywotność), godziny pracy, cykle włączenia, niebezpieczne wyłączenia |
| **Pula ZFS** (`ZFS węzeł: pula`) | stan, zajętość (%), rozmiar, użyte |
| **Proxmox Cluster** | CPU, pamięć, kworum, kondycja i zajętość Ceph, goście bez kopii zapasowej, stan HA (włączone / wyłączone), zasoby HA w błędzie, menedżer HA nie odpowiada, przyciski włączania / wyłączania HA |

Typ urządzenia wynika z jego nazwy i modelu (`Node …`, `QEMU … (109)`, `LXC … (516)`, `Storage …`, `Disk …`, `ZFS …`). Liczba w nawiasach staje się wyświetlanym VMID.

> **Ważne**: część encji integracji jest **domyślnie wyłączona** (pamięć, przyciski itd.). Jeśli wskaźnik pokazuje „–” lub brakuje przycisków, włącz encję: Ustawienia → Urządzenia oraz usługi → *Proxmox VE Custom* → urządzenie → wyłączone encje → ⚙ → **Włącz**, a w razie potrzeby przeładuj integrację.

## Przyciski akcji

| Przycisk | Widoczny, gdy | Używana encja |
|---|---|---|
| Uruchom | gość jest zatrzymany | przycisk „Start” |
| Wyłącz | gość działa | przycisk „Shutdown” |
| Uruchom ponownie | gość działa | przycisk „Reboot” |
| Wymuś zatrzymanie | gość działa i nie ma przycisku „Shutdown” | przycisk „Stop” |

**Wyłącz**, **Uruchom ponownie** i **Wymuś zatrzymanie** wymagają **drugiego kliknięcia** w ciągu 4 sekund (przycisk robi się czerwony). **Uruchom** wykonuje się natychmiast.

Po stronie Proxmox użytkownik integracji potrzebuje uprawnienia `VM.PowerMgmt`; bez niego integracja nie tworzy przycisków.

### Menu „⋯”

Pozostałe akcje są w menu „⋯”, po prawej od przycisków gościa i w prawym górnym rogu kafelka węzła lub klastra. Menu oferuje tylko to, co jest możliwe w bieżącym stanie, i tylko gdy istnieje odpowiednia encja przycisku (w integracji **wszystkie domyślnie wyłączone**). Naraz otwarte jest jedno menu; zamyka się po akcji.

| Gdzie | Akcja | Widoczna, gdy | Potwierdzenie |
|---|---|---|---|
| Gość | Wznów | gość jest wstrzymany lub zahibernowany | nie |
| Gość | Wstrzymaj, Resetuj | gość działa | tak |
| Gość (VM) | Hibernuj | VM działa | tak |
| Gość | Utwórz kopię teraz | zawsze | tak |
| Gość | Odblokuj | gość jest zablokowany | tak |
| Węzeł | Wake-on-LAN | węzeł jest offline | nie |
| Węzeł | Uruchom / zatrzymaj / wstrzymaj / utwórz kopię wszystkich gości, uruchom ponownie węzeł, wyłącz węzeł | węzeł jest online | tak |
| Klaster | Włącz / wyłącz HA | zależnie od stanu HA | tak |

Aby ukryć wszystkie przyciski i menu: `show_actions: false`.

> Sekcje i informacje bez odpowiadającej encji (np. brak dysków SMART, brak agenta gościa) po prostu się nie pojawiają.

## Rozwiązywanie problemów

| Objaw | Prawdopodobna przyczyna / rozwiązanie |
|---|---|
| „Nie znaleziono encji Proxmox” | Integracja Proxmox VE Custom nie jest zainstalowana albo w jej opcjach nie jest śledzony żaden węzeł / gość. Z samą wbudowaną integracją Proxmox VE w Home Assistant karta nie znajdzie nic użytecznego |
| Karty nie ma w selektorze kart | Zasób nie został dodany lub pamięć podręczna: sprawdź `/local/proxmox-card.js` (typ moduł) i naciśnij Ctrl+F5 |
| Wskaźnik RAM lub dysku pokazuje „–” | Encja pamięci / dysku domyślnie wyłączona: włącz ją (zob. wyżej). Zatrzymany kontener zgłasza swój dysk jako „nieznany” |
| Brak przycisków | Encje `button.*` wyłączone lub brak uprawnienia `VM.PowerMgmt` w Proxmox. Edytor wizualny informuje o tym pod opcją „Przyciski zasilania” („6 z 6 gości ma przyciski zasilania…” lub „Nie znaleziono przycisku zasilania…”) |
| Brakuje gościa | Szablony nigdy nie są śledzone; sprawdź też `node` i `show_stopped` |
| Nie pokazuje się IP | Brak sensora „IP address”: wymaga agenta gościa (VM) lub `VM.Audit` (LXC) |
| Rozpoznany niewłaściwy sensor, brak informacji | W edytorze wizualnym karty kliknij **Kopiuj diagnostykę** (na dole), następnie [otwórz zgłoszenie](https://github.com/aubierr/ha-proxmox-card/issues/new/choose) i wklej ją: wymienia, co karta rozpoznała (urządzenia, role, pominięte encje) i wersje. Zawiera identyfikatory twoich encji: przejrzyj ją przed wysłaniem |

## Rozwój

Projekt to jeden plik JavaScript bez kroku budowania: [`dist/proxmox-card.js`](dist/proxmox-card.js).

Strona testowa z symulowanym obiektem `hass` jest w [`test/`](test/index.html). Moduły ES nie ładują się przez `file://`, więc potrzebny jest mały serwer:

```bash
python -m http.server 8765
# następnie otwórz http://localhost:8765/test/index.html
```

Parametry strony testowej: `?lang=en` (język), `?theme=dark`, `?w=560` (szerokość karty w px), `?single=1` (jedna karta), `?shot=1` (bez przycisku, do zrzutów ekranu), `?cfg={…}` (JSON dołączany do konfiguracji), `?guest=104` (karta pojedynczego gościa), `?calm=1` (bez ostrzeżeń), `?legacy=1` (stara domena). Ikony są ładowane z internetu (jsDelivr).

Zrzuty ekranu README (`docs/screenshots/`) są robione z tej strony w Edge lub Chrome w trybie headless:

```bash
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=800,2057 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-light.png "http://localhost:8765/test/index.html?lang=en&single=1&w=760&shot=1"
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=800,2057 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-dark.png "http://localhost:8765/test/index.html?lang=en&single=1&w=760&shot=1&theme=dark"
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=500,1871 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-mobile.png "http://localhost:8765/test/index.html?lang=fr&single=1&w=460&shot=1&theme=dark&cfg=%7B%22node%22%3A%22pve%22%7D"
```

Wysokość okna (`--window-size`) musi odpowiadać wysokości karty: dostosuj ją, gdy karta urośnie.

Demo online jest budowane z tej samej strony: `node test/demo/build.mjs` zapisuje `test/demo/out/` (stronę z symulowanymi danymi i osadzonymi ikonami oraz kopię karty), do opublikowania jako strona statyczna.

### Kontrole automatyczne

Workflow [`validate.yml`](.github/workflows/validate.yml) uruchamia się przy każdym pushu i co tydzień:

- **HACS**: oficjalna walidacja repozytorium ([hacs/action](https://github.com/hacs/action));
- **JavaScript**: sprawdzenie składni modułu;
- **Tłumaczenia**: `node test/check-i18n.mjs` sprawdza, czy 20 języków karty i edytora jest kompletnych, łącznie z formami liczby mnogiej („1 failed task”, „5 nieudanych zadań”);
- **Funkcje pomocnicze**: `node test/check-format.mjs` sprawdza formatowanie rozmiarów, prędkość sieci, prognozę zapełnienia i krzywą sieci;
- **DOM**: `node test/check-dom.mjs` sprawdza aktualizację karty w miejscu (zmieniane jest tylko to, co się zmienia, zawartość ikon jest zachowywana);
- **Encje**: `node test/check-roles.mjs` sprawdza rolę przypisaną każdej encji integracji (120 kluczy tłumaczeń). Jeśli integracja doda lub zmieni nazwę encji, dodaj ją do tabeli testu;
- **Wersja**: `node test/check-version.mjs` sprawdza, czy karta (`VERSION`), pierwszy wpis changeloga i, przy tagu, sam tag podają tę samą wersję.

### Publikowanie wersji

1. Zaktualizuj `VERSION` w [`dist/proxmox-card.js`](dist/proxmox-card.js) i dodaj wpis `## x.y.z` na początku [`CHANGELOG.md`](CHANGELOG.md).
2. Wypchnij na `main`, a następnie wypchnij tag: `git tag vx.y.z && git push origin vx.y.z`.
3. Workflow [`release.yml`](.github/workflows/release.yml) ponownie uruchamia kontrole i publikuje wydanie GitHub z notatkami tej wersji z changeloga; HACS proponuje je potem.

Changelog jest pisany po francusku.

## Podziękowania

- [dougiteixeira/proxmoxve](https://github.com/dougiteixeira/proxmoxve) za integrację Proxmox VE.

## Licencja

[MIT](LICENSE)
