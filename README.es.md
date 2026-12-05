# ha-proxmox-card

[English](README.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Nederlands](README.nl.md) | [Polski](README.pl.md) | [Italiano](README.it.md) | **Español** | [Svenska](README.sv.md) | [Dansk](README.da.md) | [Norsk](README.nb.md) | [Português](README.pt.md) | [Português (Brasil)](README.pt-BR.md) | [Čeština](README.cs.md) | [Русский](README.ru.md) | [Українська](README.uk.md) | [简体中文](README.zh-Hans.md)

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://hacs.xyz)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Validate](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml)

Una tarjeta Lovelace para Home Assistant que muestra tu infraestructura **Proxmox VE**: nodos, máquinas virtuales (QEMU) y contenedores (LXC), con indicadores de CPU / RAM / disco y botones de acción.

Se basa en la integración [**Proxmox VE Custom**](https://github.com/dougiteixeira/proxmoxve) de dougiteixeira (dominio `proxmoxve_custom` desde la 6.0): JavaScript puro, sin dependencias (ni Mushroom, ni card-mod, ni button-card), tema claro / oscuro automático.

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin) **Abrir la tarjeta en HACS**

<p align="center">
  <img src="docs/screenshots/card-light.png" width="48%" alt="Tarjeta Proxmox, tema claro">
  <img src="docs/screenshots/card-dark.png" width="48%" alt="Tarjeta Proxmox, tema oscuro">
</p>
<p align="center">
  <img src="docs/screenshots/card-mobile.png" width="300" alt="Tarjeta Proxmox en una pantalla estrecha (teléfono), en francés">
</p>

## Contenido

- [Funciones](#funciones)
- [Requisitos](#requisitos)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Historial, copia de seguridad y clúster](#historial-copia-de-seguridad-y-clúster)
- [Tamaños, presión e instantáneas](#tamaños-presión-e-instantáneas)
- [Red de entrada y salida](#red-de-entrada-y-salida)
- [ZFS, Ceph, copias de seguridad, certificado, suscripción, replicación y HA](#zfs-ceph-copias-de-seguridad-certificado-suscripción-replicación-y-ha)
- [Copias de seguridad](#copias-de-seguridad)
- [Filtrar y renombrar invitados](#filtrar-y-renombrar-invitados)
- [Tarjeta de un solo invitado](#tarjeta-de-un-solo-invitado)
- [Umbrales de los indicadores](#umbrales-de-los-indicadores)
- [Colores y temas](#colores-y-temas)
- [¿Qué entidades se usan?](#qué-entidades-se-usan)
- [Botones de acción](#botones-de-acción)
- [Solución de problemas](#solución-de-problemas)
- [Desarrollo](#desarrollo)
- [Licencia](#licencia)

## Funciones

- **Detección automática**: no hay que enumerar entidades, la tarjeta encuentra todas las entidades de la integración `proxmoxve_custom` (o `proxmoxve` antes de la versión 6.0 de la integración).
- **Cabecera de resumen**: nodos en línea, máquinas virtuales y contenedores en ejecución (píldora naranja o roja cuando un nodo está fuera de línea).
- **Resumen del clúster**: a partir de 2 nodos, un mosaico «Clúster» (CPU y RAM totales, nodos en línea, pérdida de quórum resaltada).
- **Alertas**: píldoras bajo la cabecera, solo cuando aplican: actualizaciones disponibles, copia de seguridad en curso, tareas fallidas, almacenamiento inactivo, disco defectuoso, pool ZFS degradado, aviso o error de Ceph, invitados sin copia de seguridad, certificado a punto de caducar, suscripción no válida, almacenamiento que se llena, invitados con una instantánea antigua. Al pasar el ratón, una píldora muestra los detalles (tareas fallidas recientes, comprobaciones de Ceph fallidas, emisor del certificado, vencimiento de la suscripción…); un clic abre la entidad correspondiente.
- **Mosaicos de nodo**: estado, tiempo activo, anillos de CPU / RAM / disco, curvas de historial de CPU y RAM (24 h por defecto, leídas del historial de Home Assistant), barra de swap, y después una franja con la carga del sistema (1 min, más 5 / 15 min si esos sensores están habilitados), el IO delay (naranja / rojo según `thresholds.io`), la temperatura de la CPU (sensores de hardware, `thresholds.cpu_temperature`) y la fecha de la última copia de seguridad (en rojo si falló); la versión de Proxmox es una píldora junto al nombre del nodo, con la nueva versión cuando hay una disponible.
- **Lista de invitados** (VM y LXC): estado, nombre, ID, nodo (en un clúster), dirección IP, tiempo activo, indicadores de CPU / RAM / disco, parte usada del host («3,9 % del host») e insignias (bloqueado, agente invitado sin respuesta, problema notificado, replicación fallida).
- **Tamaños reales**: espacio libre y total de los almacenamientos, memoria y disco usados / totales de nodos e invitados (mostrados o al pasar el ratón).
- **Presión**: insignia naranja o roja en un invitado cuya CPU, memoria o IO están saturadas (medidas PSI de Proxmox).
- **Instantáneas**: número de instantáneas de cada invitado y un botón para crear una (con confirmación); el número se vuelve naranja o rojo cuando la instantánea más antigua lleva demasiado tiempo (`thresholds.snapshot_age`), con una píldora de alerta.
- **Detalles al pasar el ratón**: nodos fuera de línea en la píldora «en línea», todas las direcciones IP de un invitado por interfaz, el número de vCPU en el indicador de CPU, la suscripción del nodo en la píldora de versión, el modo del recurso HA en la píldora HA.
- **Red por invitado**: caudal de entrada y salida (o el total desde el arranque) bajo cada invitado en ejecución, en bytes o bits por segundo.
- **Ordenación de invitados**: en la configuración (criterio, sentido, agrupación VM / LXC y orden de los grupos) y con botones en la tarjeta (Tipo y Nodo para agrupar, luego ID / Nombre / Estado / CPU / RAM; CPU y RAM ponen primero a los más cargados; un segundo clic en el criterio activo invierte el sentido). La elección hecha con los botones dura hasta recargar la página.
- **Secciones plegables**: un clic en el título de una sección la pliega (se recuerda en el navegador); `collapsed` fija el estado por defecto.
- **Diseño**: invitados y discos pasan a 2 columnas cuando la tarjeta es ancha (`guest_columns`), color de acento configurable (`accent`), orden de las secciones configurable (`section_order`).
- **Copias de seguridad**: fecha, duración y resultado de la última copia de seguridad de cada nodo, alerta cuando se vuelve demasiado antigua (la planificación puede haberse detenido), copia en curso con sus invitados y su duración (insignia animada en esos invitados), una sección «Copias de seguridad» y copias lanzadas desde la tarjeta en el almacenamiento que elijas (ver [Copias de seguridad](#copias-de-seguridad)).
- **Previsión de llenado**: a partir de los últimos 7 días de historial, cada almacenamiento, pool ZFS y Ceph que se está llenando muestra «lleno en ~23 d», con una píldora de alerta cuando la fecha se acerca.
- **Búsqueda y filtro «Problemas»**: a partir de 6 invitados, un campo de búsqueda (nombre o ID) y un botón que deja solo los invitados con una alerta.
- **Detalles de un invitado**: la flecha junto al nombre despliega sus curvas de CPU, RAM y red (entrada / salida, con el pico del periodo) y sus alertas en lenguaje claro.
- **Tarjeta de un solo invitado** (`custom:proxmox-guest-card`): el mosaico de una VM o un contenedor, para colocarlo donde quieras (ver más abajo).
- **Modo compacto** (`compact`): barras en lugar de anillos, sin curvas, para paneles pequeños.
- **Accesible con el teclado**: mosaicos y píldoras alcanzables con Tab y abribles con Intro; los botones con icono tienen un nombre para los lectores de pantalla.
- **Ligera**: la tarjeta solo se actualiza cuando cambia uno de los valores mostrados, no con cada evento de la casa; la clasificación de las entidades se conserva hasta que cambia el registro.
- **Temas**: colores configurables desde un tema de Home Assistant (ver [Colores y temas](#colores-y-temas)).
- **Filtros**: mostrar solo algunos invitados (`include`) u ocultar otros (`exclude`), renombrarlos y cambiar su icono (`guests`).
- **Almacenamientos**: ocupación de cada almacenamiento (local, LVM, recursos compartidos…) y un indicador activo / inactivo, además de los **pools ZFS** (estado `ONLINE`, `DEGRADED`…) y **Ceph** (salud y ocupación del clúster).
- **Discos físicos**: salud SMART, temperatura, desgaste, horas de funcionamiento, ciclos de encendido (↻) y apagados inseguros (⚡).
- **Indicadores de color** (anillos para los nodos, barras con degradado en el resto): verde, naranja, rojo según umbrales configurables.
- **Botones de acción**: iniciar, apagar, reiniciar, con un segundo clic para confirmar las acciones arriesgadas; un menú «⋯» para el resto de acciones de los invitados (pausar, reanudar, hibernar, restablecer, hacer copia de seguridad, desbloquear), de los nodos (iniciar / detener / pausar / copiar todos los invitados, reiniciar, apagar, Wake-on-LAN) y del clúster (activar / desactivar HA).
- **Ventana de detalles**: un clic en un nodo o un invitado abre la ventana de más información de su entidad, u otra acción con `tap_action` (ir a un panel, abrir una URL…). Los menús «⋯» se cierran con Esc o con un clic fuera.
- **Adaptable**: el diseño sigue el ancho de la tarjeta (container queries); en una tarjeta estrecha los indicadores de los invitados pasan bajo el nombre y las píldoras de la cabecera se ocultan.
- **Editor visual** con ayudas (cuántos invitados tienen botones, cuántos almacenamientos y discos se encontraron, qué entidades habilitar) y un botón **Copiar diagnóstico**; el editor y la tarjeta están traducidos a **20 idiomas** (inglés, francés, alemán, español, italiano, portugués, neerlandés, polaco, checo, sueco, danés, noruego, finés, ruso, ucraniano, turco, rumano, húngaro, japonés, chino), elegidos automáticamente según Home Assistant.
- Respeta `prefers-reduced-motion`.

## Requisitos

- Un Home Assistant reciente (2024.x o posterior; la tarjeta lee el registro de entidades y dispositivos expuesto a la interfaz).
- La integración [Proxmox VE Custom](https://github.com/dougiteixeira/proxmoxve) instalada y configurada, preferiblemente la versión 6.0 o posterior ([añadirla a HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=dougiteixeira&repository=proxmoxve&category=integration)). La tarjeta no funciona con la integración Proxmox VE incluida en Home Assistant.

### Integración 6.0: cambio de dominio

Desde la versión 6.0 la integración se llama **Proxmox VE Custom** y su dominio pasó de `proxmoxve` a `proxmoxve_custom` (para convivir con la integración Proxmox VE incluida en Home Assistant, que usa `proxmoxve`). La tarjeta sigue el cambio por sí sola:

- si existen entidades `proxmoxve_custom`, la tarjeta usa solo esas e ignora las de la integración incluida, aunque ambas estén instaladas;
- si no, lee las entidades `proxmoxve` (integración 5.x, aún no migrada).

No hay nada que cambiar en la configuración de la tarjeta. La migración de la propia integración se explica en sus [notas de la versión 6.0](https://github.com/dougiteixeira/proxmoxve/releases/tag/6.0.1) (copia de seguridad, versión de transición 6.0.0b0 y después reinstalación).

## Instalación

### Con HACS (recomendado)

La tarjeta está en el catálogo por defecto de HACS, no hay que añadir ningún repositorio:

1. Abre **HACS** y busca **Proxmox Card**.
2. Ábrela y haz clic en **Descargar**.
3. Recarga el navegador (Ctrl+F5).

O con un clic (requiere [My Home Assistant](https://my.home-assistant.io) configurado con la dirección de tu instancia):

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin)

<details>
<summary>¿No aparece la tarjeta al buscar? Añádela como repositorio personalizado</summary>

Con un HACS más antiguo, o si el catálogo aún no se ha actualizado:

1. HACS → menú ⋮ → **Repositorios personalizados**.
2. Añade `https://github.com/aubierr/ha-proxmox-card`, tipo **Dashboard** (Lovelace).
3. Instala **Proxmox Card** y recarga el navegador (Ctrl+F5).

</details>

### Manual

1. Copia [`dist/proxmox-card.js`](dist/proxmox-card.js) en `/config/www/`.
2. Ajustes → Paneles de control → ⋮ → **Recursos** → **Añadir recurso**:
   - URL: `/local/proxmox-card.js`
   - Tipo: **Módulo JavaScript**
3. Recarga el navegador.

## Configuración

Añade la tarjeta desde el editor visual («Proxmox Card») o en YAML:

```yaml
type: custom:proxmox-card
title: Proxmox
```

Ejemplo completo:

```yaml
type: custom:proxmox-card
title: Homelab
node: pve                # conservar solo los dispositivos cuyo nombre contiene "pve"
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
group_by_type: false     # true = primero las VM, luego los LXC (o al revés con type_order)
group_by_node: false     # true = invitados agrupados por nodo (clústeres)
type_order: vm_first     # vm_first | lxc_first
show_cluster: true       # resumen del clúster a partir de 2 nodos
show_history: true       # curvas de historial de CPU / RAM de los nodos
history_hours: 24        # periodo: 6, 12, 24, 48 o 72
show_backup: true        # fecha de la última copia de seguridad
show_network: true       # red de entrada / salida de cada invitado
show_sizes: true         # tamaños (libre / total, usado / total)
show_pressure: true      # insignia de presión de CPU / memoria / IO
show_snapshots: true     # número de instantáneas y botón "crear"
show_host_share: true    # parte del host usada por cada invitado
show_temperature: true   # temperatura de CPU de los nodos (sensores de hardware)
show_forecast: true      # previsión de llenado de los almacenamientos
show_filter_bar: true    # búsqueda y filtro "Problemas" (a partir de 6 invitados)
compact: false           # modo compacto
show_backup_section: true   # sección "Copias de seguridad"
backup:                  # copias de seguridad lanzadas desde la tarjeta (menús "⋯")
  storage: pbs           # ID del almacenamiento de Proxmox
  mode: snapshot         # snapshot | suspend | stop
network_mode: rate       # rate (por segundo) | total (desde el arranque)
network_unit: bytes      # bytes (kB/s, MB/s…) | bits (kbit/s, Mbit/s…)
guest_columns: auto      # auto (2 columnas si es ancha) | 1 | 2
collapsed: [disks]       # secciones plegadas por defecto: nodes, guests, storage, disks
section_order: [guests, nodes]   # estas secciones primero, las demás después
tap_action:              # acción al hacer clic en un mosaico (por defecto: la ventana de la entidad)
  action: navigate
  navigation_path: /dashboard-proxmox
accent: "#1e88e5"         # color de acento (cualquier color CSS)
exclude: [openwrt, "120"]   # ocultar estos invitados (ID o nombre)
# include: [100, docker]    # o mostrar solo estos
guests:                     # nombre e icono personalizados (clave = ID o nombre)
  "104": { name: Router, icon: mdi:router-wireless }
language: es
thresholds:
  cpu:         { warning: 60, critical: 85 }
  memory:      { warning: 80, critical: 95 }
  disk:        { warning: 80, critical: 90 }
  temperature: { warning: 55, critical: 70 }
  wear:        { warning: 70, critical: 90 }
  io:          { warning: 5,  critical: 15 }
  pressure:    { warning: 10, critical: 30 }
  certificate: { warning: 30, critical: 7 }   # días antes de la caducidad
  cpu_temperature: { warning: 75, critical: 90 }   # °C
  forecast:    { warning: 30, critical: 7 }    # días antes de que un almacenamiento se llene
  backup_age:  { warning: 26, critical: 50 }   # horas desde la última copia de seguridad de un nodo
  snapshot_age: { warning: 14, critical: 30 }  # días desde la instantánea más antigua de un invitado
```

| Opción | Tipo | Por defecto | Descripción |
|---|---|---|---|
| `title` | texto | `Proxmox` | Título de la tarjeta |
| `node` | texto | *(vacío)* | Filtro: conserva solo los nodos, VM y contenedores cuyo nombre de dispositivo (o el de su dispositivo padre) contiene este texto, sin distinguir mayúsculas |
| `show_nodes` | booleano | `true` | Mostrar los mosaicos de nodo |
| `show_qemu` | booleano | `true` | Mostrar las máquinas virtuales |
| `show_lxc` | booleano | `true` | Mostrar los contenedores LXC |
| `show_stopped` | booleano | `true` | Mostrar también los invitados detenidos (atenuados) |
| `show_actions` | booleano | `true` | Mostrar los botones de acción |
| `show_ip` | booleano | `true` | Mostrar la dirección IP del invitado |
| `show_uptime` | booleano | `true` | Mostrar el tiempo activo de los invitados en ejecución |
| `show_badges` | booleano | `true` | Insignias de los invitados: bloqueado, agente invitado sin respuesta, problema notificado |
| `show_alerts` | booleano | `true` | Píldoras de alerta (actualizaciones, copia de seguridad, tareas fallidas, almacenamiento inactivo, disco defectuoso, ZFS, Ceph, invitados sin copia, certificado, suscripción, previsión) |
| `show_storage` | booleano | `true` | Sección de almacenamientos (con pools ZFS y Ceph) |
| `show_disks` | booleano | `true` | Sección de discos físicos (SMART) |
| `show_swap` | booleano | `true` | Indicador de swap en los nodos |
| `show_load` | booleano | `true` | Carga del sistema e IO delay en los nodos |
| `show_version` | booleano | `true` | Versión de Proxmox VE en los nodos, con la nueva versión si la hay («PVE 9.2.26 → 9.2.27») |
| `show_sort` | booleano | `true` | Botones de ordenación en la cabecera de la sección de invitados |
| `sort` | texto | `id` | Ordenación de invitados: `id`, `name`, `status` (en ejecución primero), `cpu` o `mem` (los más cargados primero, los detenidos al final) |
| `sort_dir` | texto | `asc` | Sentido: `asc` (ascendente, de arriba abajo ↓) o `desc` (descendente ↑) |
| `group_by_node` | booleano | `false` | Agrupar los invitados por nodo, con una cabecera por nodo (clústeres a partir de 2 nodos). Sin agrupar, el nodo aparece en la línea de detalle de cada invitado |
| `group_by_type` | booleano | `false` | Agrupar VM y contenedores LXC; la ordenación se aplica dentro de cada grupo |
| `type_order` | texto | `vm_first` | Orden de los grupos: `vm_first` (primero las VM, luego los LXC) o `lxc_first` |
| `show_cluster` | booleano | `true` | Mosaico de resumen del clúster (a partir de 2 nodos) |
| `show_history` | booleano | `true` | Curvas de historial de CPU y RAM en los nodos (y en los detalles de un invitado) |
| `history_hours` | número | `24` | Periodo de las curvas en horas: `6`, `12`, `24`, `48` o `72` |
| `show_backup` | booleano | `true` | Fecha de la última copia de seguridad del nodo (entidad «Last backup», deshabilitada por defecto en la integración) |
| `show_network` | booleano | `true` | Red de entrada y salida bajo cada invitado en ejecución (entidades «Network in / out», deshabilitadas por defecto) |
| `network_mode` | texto | `rate` | `rate`: caudal por segundo, calculado por la tarjeta; `total`: volumen desde el arranque del invitado |
| `network_unit` | texto | `bytes` | Unidad del caudal: `bytes` (kB/s, MB/s…) o `bits` (kbit/s, Mbit/s…) |
| `show_sizes` | booleano | `true` | Tamaños reales: «660 GB libres / 2,00 TB» en los almacenamientos, «19,5 / 32 GB» bajo los indicadores de nodos e invitados |
| `show_pressure` | booleano | `true` | Insignia de presión (CPU, memoria o IO) en los invitados por encima de `thresholds.pressure` |
| `show_snapshots` | booleano | `true` | Número de instantáneas del invitado y botón «Crear instantánea» (segundo clic para confirmar); antigüedad de la instantánea más antigua y alerta según `thresholds.snapshot_age` |
| `show_forecast` | booleano | `true` | Previsión de llenado de almacenamientos, pools ZFS y Ceph: pendiente de la ocupación en 7 días de historial, mostrada si el almacenamiento se llenaría en menos de un año. Píldora de alerta según `thresholds.forecast` |
| `show_filter_bar` | booleano | `true` | Campo de búsqueda (nombre o ID) y botón «Problemas» sobre los invitados, a partir de 6 invitados. Esc borra la búsqueda |
| `show_backup_section` | booleano | `true` | Sección «Copias de seguridad»: última tarea de cada nodo, tarea en curso, invitados sin copia (requiere `show_backup`) |
| `backup` | objeto | *(vacío)* | `storage` (ID del almacenamiento de Proxmox) y `mode` (`snapshot`, `suspend`, `stop`): «Hacer copia ahora» y «Copia de todos los invitados» usan entonces la acción `proxmoxve_custom.backup` de la integración en ese almacenamiento, ver [Copias de seguridad](#copias-de-seguridad) |
| `compact` | booleano | `false` | Modo compacto: barras en lugar de anillos en los nodos, sin curvas ni líneas secundarias (red, tamaños, parte del host) |
| `show_temperature` | booleano | `true` | Temperatura de CPU del nodo en la franja carga / IO delay; los demás sensores de temperatura al pasar el ratón. Requiere los sensores de hardware de la integración (PVE-mods y lm-sensors en el host) |
| `show_host_share` | booleano | `true` | Parte de la CPU y la RAM del host usada por cada invitado, bajo sus indicadores (entidades «CPU used of host» y «Memory used of host», deshabilitadas por defecto) |
| `guest_columns` | texto | `auto` | Columnas de las listas de invitados y discos: `auto` (2 columnas cuando la tarjeta mide al menos 900 px de ancho), `1` o `2` |
| `collapsed` | lista | *(vacío)* | Secciones plegadas por defecto: `nodes`, `guests`, `storage`, `disks` |
| `section_order` | lista | *(vacío)* | Orden de las secciones: las indicadas primero, las demás después en el orden por defecto (nodos, invitados, almacenamientos, discos). Usa las opciones `show_*` para ocultar una sección |
| `tap_action` | acción | ventana de la entidad | Acción al hacer clic en un mosaico (nodo, invitado, almacenamiento, disco): una acción estándar de Home Assistant (`navigate`, `url`, `perform-action`, `none`…). Las píldoras (alertas, versión, HA) siempre abren su entidad |
| `accent` | texto o RGB | naranja Proxmox | Color de acento: un color CSS (`"#1e88e5"`, `teal`…) o la lista `[r, g, b]` del selector de color |
| `include` | lista | *(vacío)* | Mostrar solo estos invitados (ID o nombre). Vacío = todos |
| `exclude` | lista | *(vacío)* | Ocultar estos invitados (ID o nombre) |
| `guests` | objeto | *(vacío)* | Nombre (`name`) e icono (`icon`) personalizados por invitado, ver abajo; también en el editor visual («Nombres e iconos de los invitados») |
| `thresholds` | objeto | ver abajo | Umbrales `warning` / `critical` por indicador, también en el editor visual («Umbrales») |
| `language` | texto | `auto` | `auto` (idioma de Home Assistant) o un código: `en`, `fr`, `de`, `es`, `it`, `pt`, `nl`, `pl`, `cs`, `sv`, `da`, `nb`, `fi`, `ru`, `uk`, `tr`, `ro`, `hu`, `ja`, `zh` |

## Historial, copia de seguridad y clúster

- **Curvas de historial**: la tarjeta consulta el historial de Home Assistant (*recorder*) para las entidades de CPU y RAM de cada nodo y lo actualiza cada 5 minutos. Si esas entidades están excluidas del recorder, las curvas no aparecen; `show_history: false` las quita.
- **Última copia de seguridad**: viene de la entidad «Last backup» del nodo, **deshabilitada por defecto** en la integración (Ajustes → Dispositivos y servicios → el nodo → entidades deshabilitadas). Habilita también «Backup status» para recibir un aviso en caso de error. El editor lo indica cuando falta la entidad.
- **Clúster**: el mosaico aparece cuando el clúster tiene al menos 2 nodos, a partir de las entidades del dispositivo «Proxmox Cluster»; una pérdida de quórum se resalta.

## Tamaños, presión e instantáneas

Estos datos vienen de entidades que la integración **deshabilita por defecto** (Ajustes → Dispositivos y servicios → el dispositivo → entidades deshabilitadas). El editor indica bajo cada opción cuándo faltan.

| Información | Entidades que habilitar | Notas |
|---|---|---|
| Espacio libre y total de un **almacenamiento** | «Disk total» y «Disk free» del almacenamiento | Sin ellas, solo el porcentaje. Un almacenamiento compartido tiene un icono, uno deshabilitado en Proxmox aparece atenuado |
| Memoria y disco de un **nodo o invitado** | «Memory used» + «Memory free» (o «Memory total»), «Disk total» | El total que falta se deduce de los demás valores |
| **Presión** de un invitado | «CPU pressure», «IO pressure», «Memory pressure» | Proxmox 9 o posterior. La parte del tiempo en que las tareas esperaron CPU, IO o memoria: un invitado puede estar saturado con su CPU al 20 % |
| **Instantáneas** | «Snapshots» (número, **deshabilitada por defecto** en la integración) y «Create snapshot» (botón) | El botón pide confirmación y depende de `show_actions`. Con la integración 6.0.5 o posterior, la antigüedad de la instantánea más antigua aparece al pasar el ratón; naranja a los 14 días, rojo a los 30 (`thresholds.snapshot_age`), con una píldora «invitados con instantáneas antiguas» |

Una insignia de **escudo** en un invitado indica que lo gestiona la alta disponibilidad («HA managed»). Una píldora roja «almacenamiento casi lleno» aparece arriba de la tarjeta cuando un almacenamiento supera `thresholds.disk.critical` (90 % por defecto).

## Red de entrada y salida

La integración expone para cada VM y contenedor dos sensores, **«Network in»** y **«Network out»**. Están **deshabilitados por defecto** (Ajustes → Dispositivos y servicios → el invitado → entidades deshabilitadas) y son **contadores acumulados de bytes**, no velocidades.

- En modo `rate` (por defecto), la tarjeta calcula el caudal entre dos lecturas sucesivas. Al cargar, lee las últimas medidas del historial de Home Assistant para mostrar una velocidad enseguida; sin historial, la velocidad aparece tras dos sondeos de la integración. Un contador que retrocede (reinicio del invitado) muestra «–» una vez.
- En modo `total`, muestra el volumen desde el arranque del invitado (por ejemplo «12,0 GB»).
- `network_unit: bits` convierte las velocidades a bits por segundo (útil para compararlas con la velocidad de un enlace).
- La línea solo aparece bajo los invitados en ejecución con los sensores habilitados; el editor lo indica cuando ningún invitado los tiene. `show_network: false` la quita.
- En los detalles de un invitado (flecha junto al nombre), dos curvas muestran el caudal de entrada y salida durante `history_hours`, con el pico del periodo.

## ZFS, Ceph, copias de seguridad, certificado, suscripción, replicación y HA

| Información | Entidad de la integración | Visualización |
|---|---|---|
| **Pools ZFS** | Dispositivo «ZFS nodo: pool» (estado y ocupación, habilitadas por defecto) | Mosaico en la sección de almacenamientos, borde rojo y estado (`DEGRADED`, `FAULTED`…) cuando el pool no está `ONLINE`; píldora «pool ZFS degradado» |
| **Ceph** | «Ceph health» y «Ceph used percentage» (+ «Ceph used» / «Ceph total» para los tamaños) del clúster, **deshabilitadas por defecto** | Mosaico «Ceph» en la sección de almacenamientos; píldora naranja (aviso) o roja (error) |
| **Invitados sin copia de seguridad** | «Guests without backup» del clúster (requiere los datos opcionales de gestión del clúster de la integración) | Píldora «2 invitados sin copia de seguridad» (lista al pasar el ratón) y una insignia en cada invitado afectado; `include` / `exclude` se aplican, `show_backup: false` quita ambas |
| **Certificado** | «Certificate expires» del nodo, **deshabilitada por defecto** | Píldora naranja 30 días antes de la caducidad, roja a partir de 7 días o tras caducar (`thresholds.certificate`) |
| **Suscripción** | «Subscription» del nodo, **deshabilitada por defecto** | Píldora roja cuando la suscripción ha caducado, no es válida o está suspendida (nada sin suscripción) |
| **Replicación** | «Replication failing» del nodo, **deshabilitada por defecto** | Píldora roja «replicación fallida» (tareas y error al pasar el ratón) y una insignia en el invitado afectado |
| **Alta disponibilidad** | «HA armed state», «HA resources in error», «CRM master stale» del clúster (datos opcionales de gestión del clúster) | Píldora cuando la HA está desactivada, cuando hay recursos en error o cuando el gestor ya no responde; estado de HA en el mosaico del clúster |

El prefijo «nodo ·» se añade a las píldoras de certificado, suscripción y replicación cuando hay varios nodos. Las píldoras dependen de `show_alerts`, los mosaicos de `show_storage`.

## Copias de seguridad

La integración informa para cada nodo de la **última tarea de copia de seguridad terminada** (entidades «Last backup», «Backup status» y «Backup duration», **deshabilitadas por defecto**) y de la **tarea en curso** («Backup running», habilitada por defecto). La tarjeta las usa así:

| Qué | Visualización |
|---|---|
| Última tarea | En la franja del nodo: «Última copia · 14 min · OK»; al pasar el ratón, el veredicto de Proxmox, los invitados de la tarea y el usuario. En rojo cuando la tarea falló |
| Tarea fallida | Píldora roja «nodo · copia de seguridad fallida (job errors)» |
| Última tarea demasiado antigua | Píldora naranja a las 26 h, roja a las 50 h («última copia hace 3 d 2 h», `thresholds.backup_age`): una planificación que se detuvo en silencio se hace visible |
| Tarea en curso | Píldora «copia de seguridad en curso · 3 invitados · 12 min» y una insignia animada en cada invitado que se está copiando |
| Invitados que ninguna tarea cubre | Píldora e insignia «2 invitados sin copia de seguridad» (datos opcionales de gestión del clúster de la integración) |
| Sección «Copias de seguridad» | Una línea por nodo (antigüedad, duración, invitados, veredicto o tarea en curso) y la lista de invitados sin copia. Su posición se ajusta con `section_order`; `show_backup_section: false` la quita |

### Lanzar una copia de seguridad desde la tarjeta

Los botones «Back up now» y «Back up all» de la integración solo funcionan si se eligió un almacenamiento de copias en las opciones de la integración. Con la opción `backup` de la tarjeta, los menús «⋯» lanzan ellos mismos la copia con la acción `proxmoxve_custom.backup` de la integración, en el almacenamiento que elijas:

```yaml
backup:
  storage: pbs        # ID del almacenamiento de Proxmox (Centro de datos → Almacenamiento)
  mode: snapshot      # snapshot (por defecto, sin interrupción) | suspend | stop
```

Una tarea que ya está en curso no se vuelve a lanzar (`skip_if_running`). Un mensaje arriba de la tarjeta indica si Proxmox aceptó la copia o por qué la rechazó (permiso que falta, almacenamiento desconocido…). El usuario de la integración necesita `VM.Backup` en los invitados y `Datastore.AllocateSpace` en el almacenamiento. También en el editor visual («Copias de seguridad lanzadas desde la tarjeta»).

> La integración solo conoce la **última** tarea de cada nodo, sin fecha por invitado: un invitado que no estaba en esa tarea no tiene una fecha fiable, así que la tarjeta prefiere no mostrar ninguna antes que una falsa.

## Filtrar y renombrar invitados

```yaml
type: custom:proxmox-card
exclude:
  - openwrt        # por nombre (o parte del nombre)
  - "120"          # por ID
guests:
  "104":           # clave = ID o nombre exacto
    name: Router
    icon: mdi:router-wireless
  docker:
    icon: mdi:docker
```

- Un valor **numérico** corresponde al ID exacto; un **texto** corresponde al nombre exacto o a una parte del nombre (sin distinguir mayúsculas).
- `include` y `exclude` se aplican en todas partes: lista, contadores de la cabecera y ordenación. Si ambos están definidos, gana `exclude`.
- `include` y `exclude` también están en el editor visual («Filtros»). Los nombres e iconos (`guests`) están en la sección «Nombres e iconos de los invitados» del editor (una línea por invitado encontrado, clave = ID), o en YAML.
- La ordenación por nombre usa el nombre mostrado, es decir, el personalizado.

## Tarjeta de un solo invitado

Para mostrar una sola VM o un solo contenedor en otro lugar de un panel, añade «Proxmox Guest Card» desde el selector de tarjetas, o en YAML:

```yaml
type: custom:proxmox-guest-card
guest: 104            # ID o nombre del invitado
show_details: true    # curvas de CPU / RAM / red y alertas desplegadas (por defecto)
```

Es el mismo mosaico que en la tarjeta principal (indicadores, red, insignias, botones y menú «⋯»), sin cabecera ni secciones. Se aplican las opciones de visualización de la tarjeta principal (`show_actions`, `show_history`, `show_network`, `show_ip`, `show_badges`, `show_snapshots`, `show_host_share`, `tap_action`, `thresholds`, `language`…), y el editor visual enumera los invitados encontrados.

## Umbrales de los indicadores

| Indicador | Naranja desde | Rojo desde |
|---|---|---|
| `cpu` | 70 % | 90 % |
| `memory` | 80 % | 95 % |
| `disk` (nodos, invitados, almacenamientos) | 80 % | 90 % |
| `temperature` (discos físicos) | 55 °C | 70 °C |
| `wear` (desgaste de los discos) | 70 % | 90 % |
| `io` (IO delay del nodo) | 5 % | 15 % |
| `pressure` (presión del invitado, en %) | 10 % | 30 % |
| `cpu_temperature` (temperatura de CPU del nodo) | 75 °C | 90 °C |
| `forecast` (días antes de que un almacenamiento se llene al ritmo de los últimos 7 días; menos = peor) | 30 días | 7 días |
| `backup_age` (horas desde la última copia de seguridad terminada de un nodo) | 26 h | 50 h |
| `snapshot_age` (días desde que se creó la instantánea más antigua de un invitado) | 14 días | 30 días |
| `certificate` (días antes de que caduque el certificado de un nodo; menos = peor) | 30 días | 7 días (también rojo tras caducar) |

Puedes sobrescribir solo algunos valores; los demás conservan su valor por defecto.

## Colores y temas

La tarjeta usa los colores del tema de Home Assistant (`--success-color`, `--warning-color`, `--error-color`…). Un tema también puede definirlos solo para esta tarjeta:

```yaml
# en un tema (themes.yaml)
mi_tema:
  proxmox-card-accent: "#1e88e5"     # color de acento (la opción accent: de la tarjeta tiene prioridad)
  proxmox-card-ok: "#2e7d32"         # verde: en línea, indicadores normales
  proxmox-card-warning: "#f9a825"    # naranja
  proxmox-card-critical: "#c62828"   # rojo
  proxmox-card-off: "#9e9e9e"        # detenido, desconocido
  proxmox-card-tile: "rgba(127,127,127,.08)"   # fondo de los mosaicos
  proxmox-card-line: "rgba(127,127,127,.15)"   # líneas y bordes
```

En un tema, cada nombre se convierte en la variable CSS `--proxmox-card-…`. Sin tema, también puedes definir estas variables con card-mod, pero no es necesario.

## ¿Qué entidades se usan?

La tarjeta recorre las entidades cuya plataforma es `proxmoxve_custom`, las agrupa por dispositivo y luego reconoce su función por su clave de traducción o su identificador:

| Dispositivo | Funciones leídas |
|---|---|
| **Nodo** | estado, CPU, memoria (% o usada / total), disco (% o usado / total), swap, tiempo activo, carga 1 / 5 / 15 min, IO delay, temperaturas (sensores de hardware, sin clave de traducción), versión, replicación fallida, botones «⋯» (start_all, stop_all, suspend_all, backup_all, reboot, shutdown, wakeonlan), caducidad del certificado, suscripción, actualización disponible y número de actualizaciones, entidad de actualización (`update`, nueva versión de Proxmox VE), copia de seguridad en curso, tareas fallidas |
| **VM (QEMU)** y **contenedor (LXC)** | estado (detallado si existe el «Status» en bruto), nodo actual, CPU, memoria, disco, dirección IP, tiempo activo, bloqueado, agente invitado, salud, parte del host (CPU / memoria), botones start / shutdown / reboot / stop / snapshot y los del menú «⋯» (suspend, resume, hibernate, reset, backup, unlock) |
| **Almacenamiento** (`Storage nodo/nombre`) | disco usado (%), almacenamiento activo |
| **Disco físico** (`Disk nodo: modelo`) | salud, temperatura, desgaste (o vida restante), horas de funcionamiento, ciclos de encendido, apagados inseguros |
| **Pool ZFS** (`ZFS nodo: pool`) | estado, ocupación (%), tamaño, usado |
| **Proxmox Cluster** | CPU, memoria, quórum, salud y ocupación de Ceph, invitados sin copia de seguridad, estado de HA (activada / desactivada), recursos HA en error, gestor HA sin respuesta, botones para activar / desactivar HA |

El tipo de dispositivo se deduce de su nombre y su modelo (`Node …`, `QEMU … (109)`, `LXC … (516)`, `Storage …`, `Disk …`, `ZFS …`). El número entre paréntesis se convierte en el VMID mostrado.

> **Importante**: una parte de las entidades de la integración está **deshabilitada por defecto** (memoria, botones, etc.). Si un indicador muestra «–» o faltan botones, habilita la entidad: Ajustes → Dispositivos y servicios → *Proxmox VE Custom* → el dispositivo → entidades deshabilitadas → ⚙ → **Habilitar**, y después recarga la integración si hace falta.

## Botones de acción

| Botón | Visible cuando | Entidad usada |
|---|---|---|
| Iniciar | el invitado está detenido | botón «Start» |
| Apagar | el invitado está en ejecución | botón «Shutdown» |
| Reiniciar | el invitado está en ejecución | botón «Reboot» |
| Detención forzada | el invitado está en ejecución y no hay botón «Shutdown» | botón «Stop» |

**Apagar**, **Reiniciar** y **Detención forzada** requieren un **segundo clic** en menos de 4 segundos (el botón se pone rojo). **Iniciar** se ejecuta de inmediato.

En Proxmox, el usuario de la integración necesita el permiso `VM.PowerMgmt`; sin él, la integración no crea los botones.

### Menú «⋯»

Las demás acciones están en un menú «⋯», a la derecha de los botones de un invitado y arriba a la derecha en el mosaico de un nodo o del clúster. El menú solo ofrece lo que es posible en el estado actual, y solo si existe la entidad de botón correspondiente (en la integración **todas deshabilitadas por defecto**). Solo hay un menú abierto a la vez; se cierra tras una acción.

| Dónde | Acción | Visible cuando | Confirmación |
|---|---|---|---|
| Invitado | Reanudar | el invitado está en pausa o hibernado | no |
| Invitado | Pausar, Restablecer | el invitado está en ejecución | sí |
| Invitado (VM) | Hibernar | la VM está en ejecución | sí |
| Invitado | Hacer copia ahora | siempre | sí |
| Invitado | Desbloquear | el invitado está bloqueado | sí |
| Nodo | Wake-on-LAN | el nodo está fuera de línea | no |
| Nodo | Iniciar / detener / pausar / copiar todos los invitados, reiniciar el nodo, apagar el nodo | el nodo está en línea | sí |
| Clúster | Activar / desactivar HA | según el estado de HA | sí |

Para ocultar todos los botones y menús: `show_actions: false`.

> Las secciones y datos sin entidad correspondiente (por ejemplo, sin discos SMART o sin agente invitado) simplemente no aparecen.

## Solución de problemas

| Síntoma | Causa probable / solución |
|---|---|
| «No se encontraron entidades de Proxmox» | La integración Proxmox VE Custom no está instalada, o no se sigue ningún nodo / invitado en sus opciones. Con solo la integración Proxmox VE incluida en Home Assistant, la tarjeta no encuentra nada utilizable |
| La tarjeta no está en el selector de tarjetas | Recurso no añadido, o caché: comprueba `/local/proxmox-card.js` (tipo módulo) y pulsa Ctrl+F5 |
| Indicador de RAM o disco en «–» | Entidad de memoria / disco deshabilitada por defecto: habilítala (ver arriba). Un contenedor detenido informa su disco como «desconocido» |
| Sin botones | Entidades `button.*` deshabilitadas, o falta el permiso `VM.PowerMgmt` en Proxmox. El editor visual lo indica bajo la opción «Botones de encendido» («6 de 6 invitados tienen botones de encendido…» o «No se encontró ningún botón de encendido…») |
| Falta un invitado | Las plantillas nunca se siguen; comprueba también `node` y `show_stopped` |
| No se muestra ninguna IP | Falta el sensor «IP address»: requiere el agente invitado (VM) o `VM.Audit` (LXC) |
| Sensor mal reconocido, información que falta | En el editor visual de la tarjeta, haz clic en **Copiar diagnóstico** (abajo), luego [abre una incidencia](https://github.com/aubierr/ha-proxmox-card/issues/new/choose) y pégalo: enumera lo que la tarjeta reconoció (dispositivos, funciones, entidades ignoradas) y las versiones. Contiene los identificadores de tus entidades: revísalo antes de enviarlo |

## Desarrollo

El proyecto es un único archivo JavaScript sin paso de compilación: [`dist/proxmox-card.js`](dist/proxmox-card.js).

Hay una página de prueba con un objeto `hass` simulado en [`test/`](test/index.html). Los módulos ES no se cargan mediante `file://`, así que hace falta un pequeño servidor:

```bash
python -m http.server 8765
# después abre http://localhost:8765/test/index.html
```

Parámetros de la página de prueba: `?lang=en` (idioma), `?theme=dark`, `?w=560` (ancho de la tarjeta en px), `?single=1` (una sola tarjeta), `?shot=1` (sin botón, para capturas), `?cfg={…}` (JSON combinado con la configuración), `?guest=104` (tarjeta de un solo invitado), `?calm=1` (sin alertas), `?legacy=1` (dominio antiguo). Los iconos se cargan desde internet (jsDelivr).

Las capturas del README (`docs/screenshots/`) se hacen desde esta página con Edge o Chrome en modo headless:

```bash
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=800,2057 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-light.png "http://localhost:8765/test/index.html?lang=en&single=1&w=760&shot=1"
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=800,2057 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-dark.png "http://localhost:8765/test/index.html?lang=en&single=1&w=760&shot=1&theme=dark"
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=500,1871 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-mobile.png "http://localhost:8765/test/index.html?lang=fr&single=1&w=460&shot=1&theme=dark&cfg=%7B%22node%22%3A%22pve%22%7D"
```

La altura de la ventana (`--window-size`) debe seguir la de la tarjeta: ajústala cuando la tarjeta crezca.

La demo en línea se construye a partir de la misma página: `node test/demo/build.mjs` escribe `test/demo/out/` (la página con los datos simulados y los iconos incrustados, más una copia de la tarjeta), para publicarla como página estática.

### Comprobaciones automáticas

El workflow [`validate.yml`](.github/workflows/validate.yml) se ejecuta en cada push y cada semana:

- **HACS**: validación oficial del repositorio ([hacs/action](https://github.com/hacs/action));
- **JavaScript**: comprobación de la sintaxis del módulo;
- **Traducciones**: `node test/check-i18n.mjs` comprueba que los 20 idiomas de la tarjeta y del editor están completos, formas plurales incluidas («1 failed task», «5 nieudanych zadań»);
- **Funciones auxiliares**: `node test/check-format.mjs` comprueba el formato de los tamaños, la velocidad de red, la previsión de llenado y la curva de red;
- **DOM**: `node test/check-dom.mjs` comprueba la actualización en el sitio de la tarjeta (solo se toca lo que cambia, el contenido de los iconos se conserva);
- **Entidades**: `node test/check-roles.mjs` comprueba la función asignada a cada entidad de la integración (120 claves de traducción). Si la integración añade o renombra una entidad, añádela a la tabla de la prueba;
- **Versión**: `node test/check-version.mjs` comprueba que la tarjeta (`VERSION`), la primera entrada del changelog y, en una etiqueta, la etiqueta anuncian la misma versión.

### Publicar una versión

1. Actualiza `VERSION` en [`dist/proxmox-card.js`](dist/proxmox-card.js) y añade la entrada `## x.y.z` al principio de [`CHANGELOG.md`](CHANGELOG.md).
2. Haz push a `main` y después haz push de la etiqueta: `git tag vx.y.z && git push origin vx.y.z`.
3. El workflow [`release.yml`](.github/workflows/release.yml) vuelve a ejecutar las comprobaciones y publica la release de GitHub con las notas de esa versión sacadas del changelog; HACS la ofrece después.

El changelog está escrito en francés.

## Agradecimientos

- [dougiteixeira/proxmoxve](https://github.com/dougiteixeira/proxmoxve) por la integración Proxmox VE.

## Licencia

[MIT](LICENSE)
