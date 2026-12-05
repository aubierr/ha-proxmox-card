# ha-proxmox-card

[English](README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · **Español** · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Português](README.pt.md)

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://hacs.xyz)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Validate](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml)

Una tarjeta Lovelace para Home Assistant que muestra tu infraestructura **Proxmox VE**: nodos, máquinas virtuales (QEMU) y contenedores (LXC), con indicadores de CPU / RAM / disco y botones de acción.

Se basa en la integración [**Proxmox VE Custom**](https://github.com/dougiteixeira/proxmoxve) de dougiteixeira (dominio `proxmoxve_custom` desde la 6.0): JavaScript puro, sin dependencias (ni Mushroom, ni card-mod, ni button-card), tema claro / oscuro automático.

> Esta traducción resume el [README en inglés](README.md), que sigue siendo la referencia. Los nombres de las entidades se dejan en inglés, como en la integración.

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
- [ZFS, Ceph, certificado, suscripción, replicación y HA](#zfs-ceph-certificado-suscripción-replicación-y-ha)
- [Copias de seguridad](#copias-de-seguridad)
- [Filtrar y renombrar invitados](#filtrar-y-renombrar-invitados)
- [Tarjeta de un solo invitado](#tarjeta-de-un-solo-invitado)
- [Umbrales](#umbrales)
- [Colores y temas](#colores-y-temas)
- [¿Qué entidades se usan?](#qué-entidades-se-usan)
- [Botones de acción](#botones-de-acción)
- [Solución de problemas](#solución-de-problemas)
- [Desarrollo](#desarrollo)
- [Licencia](#licencia)

## Funciones

- **Detección automática**: ninguna entidad que listar, la tarjeta encuentra todas las entidades de la integración `proxmoxve_custom` (o `proxmoxve` antes de la versión 6.0 de la integración).
- **Cabecera de resumen**: nodos en línea, VM y contenedores en marcha (píldora naranja o roja cuando un nodo está desconectado).
- **Resumen del clúster**: a partir de 2 nodos, un mosaico «Clúster» (CPU y RAM globales, nodos en línea, pérdida de quórum señalada).
- **Alertas**: píldoras bajo la cabecera, solo cuando aplican: actualizaciones disponibles, copia en curso, tareas fallidas, almacenamiento inactivo, disco averiado, pool ZFS degradado, aviso o error de Ceph, invitados sin copia, certificado a punto de caducar, suscripción no válida, almacenamiento que se llena, invitados con una instantánea antigua. Al pasar el ratón, una píldora da el detalle (últimas tareas fallidas, comprobaciones de Ceph en fallo, emisor del certificado, vencimiento de la suscripción…); un clic abre la entidad correspondiente.
- **Mosaicos de nodo**: estado, tiempo activo, anillos de CPU / RAM / disco, curvas de historial de CPU y RAM (24 h por defecto, leídas del historial de Home Assistant), barra de swap y una franja con la carga del sistema (1 min, más 5 / 15 min si esos sensores están activados), el IO delay (naranja / rojo según `thresholds.io`), la temperatura de la CPU (sensores de hardware, `thresholds.cpu_temperature`) y la fecha de la última copia (en rojo si falló); la versión de Proxmox aparece como píldora junto al nombre del nodo, con la nueva versión si hay una disponible.
- **Lista de invitados** (VM y LXC): estado, nombre, ID, nodo (en un clúster), dirección IP, tiempo activo, indicadores de CPU / RAM / disco, parte del host usada («3,9 % del host») y distintivos (bloqueado, agente invitado sin respuesta, problema señalado, replicación fallida).
- **Tamaños reales**: espacio libre y total de los almacenamientos, memoria y disco usados / totales de nodos e invitados.
- **Presión**: distintivo naranja o rojo en un invitado cuya CPU, memoria o E/S están saturadas (métricas PSI de Proxmox).
- **Instantáneas**: número de instantáneas de cada invitado y un botón para crear una (con confirmación); el número se vuelve naranja o rojo cuando la instantánea más antigua lleva demasiado tiempo olvidada (`thresholds.snapshot_age`), con una píldora de alerta.
- **Detalles al pasar el ratón**: nodos desconectados en la píldora «en línea», todas las direcciones IP de un invitado por interfaz, su número de vCPU en el indicador de CPU, la suscripción del nodo en la píldora de versión, el modo de recursos HA en la píldora HA.
- **Red por invitado**: tráfico de entrada y salida (o el total desde el arranque) bajo cada invitado en marcha, en bytes o bits por segundo.
- **Orden de los invitados**: en la configuración (criterio, sentido, agrupación VM / LXC) y con botones en la tarjeta (Tipo y Nodo para agrupar, luego ID / Nombre / Estado / CPU / RAM; un segundo clic invierte el sentido).
- **Secciones plegables**: un clic en el título de una sección la pliega (se recuerda en el navegador); `collapsed` fija el valor por defecto.
- **Disposición**: invitados y discos en 2 columnas cuando la tarjeta es ancha (`guest_columns`), color de acento (`accent`), orden de las secciones (`section_order`).
- **Copias de seguridad**: fecha, duración y resultado de la última copia de cada nodo, alerta cuando es demasiado antigua, copia en curso con sus invitados y su duración, una sección «Copias de seguridad» y copias lanzadas desde la tarjeta en el almacenamiento que elijas (ver [Copias de seguridad](#copias-de-seguridad)).
- **Previsión de llenado**: con los últimos 7 días de historial, cada almacenamiento, pool ZFS y Ceph que se llena muestra «lleno en ~23 d», con una píldora de alerta cuando la fecha se acerca.
- **Búsqueda y filtro «Problemas»**: a partir de 6 invitados, un campo de búsqueda (nombre o ID) y un botón que solo deja los invitados con alerta.
- **Detalle de un invitado**: el chevrón junto al nombre despliega sus curvas de CPU, RAM y red y sus alertas en claro.
- **Tarjeta de un invitado** (`custom:proxmox-guest-card`): el mosaico de una VM o contenedor, para colocarlo donde quieras.
- **Modo compacto** (`compact`): barras en lugar de anillos, sin curvas.
- **Accesible con teclado**: mosaicos y píldoras alcanzables con Tab y abiertos con Intro.
- **Ligera**: la tarjeta solo se actualiza cuando cambia un valor que muestra.
- **Temas**: colores ajustables desde un tema de Home Assistant (ver [Colores y temas](#colores-y-temas)).
- **Filtros**: mostrar solo algunos invitados (`include`) u ocultar otros (`exclude`), renombrarlos y cambiar su icono (`guests`).
- **Almacenamiento**: ocupación de cada almacenamiento (local, LVM, recursos compartidos…), más **pools ZFS** y **Ceph**.
- **Discos físicos**: salud SMART, temperatura, desgaste, horas de funcionamiento, ciclos de encendido (↻) y apagados inesperados (⚡).
- **Indicadores de colores**: verde, naranja, rojo según umbrales ajustables.
- **Botones de acción**: iniciar, apagar, reiniciar, con un segundo clic para confirmar las acciones arriesgadas; un menú «⋯» para las demás acciones de los invitados, de los nodos y del clúster.
- **Diálogo de detalle**: un clic en un nodo o invitado abre el diálogo de su entidad, u otra acción con `tap_action`.
- **Adaptable**: la disposición sigue el ancho de la tarjeta (container queries).
- **Editor visual** con mensajes de ayuda y un botón **Copiar el diagnóstico**; la tarjeta y el editor están traducidos a **20 idiomas**, elegidos automáticamente según Home Assistant.
- Respeta `prefers-reduced-motion`.

## Requisitos

- Un Home Assistant reciente (2024.x o posterior).
- La integración [Proxmox VE Custom](https://github.com/dougiteixeira/proxmoxve) instalada y configurada, preferiblemente la versión 6.0 o posterior ([añadir a HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=dougiteixeira&repository=proxmoxve&category=integration)). La tarjeta no funciona con la integración Proxmox VE incluida en Home Assistant.

### Integración 6.0: cambio de dominio

Desde la versión 6.0 la integración se llama **Proxmox VE Custom** y su dominio pasó de `proxmoxve` a `proxmoxve_custom`. La tarjeta sigue el cambio sola: si existen entidades `proxmoxve_custom`, solo usa esas; si no, lee las entidades `proxmoxve` (integración 5.x). No hay nada que cambiar en la configuración de la tarjeta. La migración de la integración se describe en sus [notas de la 6.0](https://github.com/dougiteixeira/proxmoxve/releases/tag/6.0.1).

## Instalación

### Con HACS (recomendado)

La tarjeta está en el catálogo por defecto de HACS:

1. Abre **HACS** y busca **Proxmox Card**.
2. Ábrela y pulsa **Descargar**.
3. Recarga el navegador (Ctrl+F5).

O con un clic (requiere [My Home Assistant](https://my.home-assistant.io) configurado con la dirección de tu instancia):

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin)

<details>
<summary>¿La tarjeta no aparece en la búsqueda? Añádela como repositorio personalizado</summary>

1. HACS → menú ⋮ → **Repositorios personalizados**.
2. Añade `https://github.com/aubierr/ha-proxmox-card`, tipo **Dashboard** (Lovelace).
3. Instala **Proxmox Card** y recarga el navegador (Ctrl+F5).

</details>

### Manual

1. Copia [`dist/proxmox-card.js`](dist/proxmox-card.js) en `/config/www/`.
2. Ajustes → Paneles → ⋮ → **Recursos** → **Añadir recurso**:
   - URL: `/local/proxmox-card.js`
   - Tipo: **Módulo JavaScript**
3. Recarga el navegador.

## Configuración

Añade la tarjeta desde el editor visual («Proxmox Card») o en YAML:

```yaml
type: custom:proxmox-card
title: Proxmox
```

Todas las opciones con sus valores por defecto y un ejemplo completo están en el [README en inglés](README.md#configuration). Las principales:

| Opción | Por defecto | Descripción |
|---|---|---|
| `title` | `Proxmox` | Título de la tarjeta |
| `node` | *(vacío)* | Filtro: solo los nodos, VM y contenedores cuyo nombre de dispositivo (o el de su dispositivo padre) contiene este texto |
| `show_nodes`, `show_qemu`, `show_lxc`, `show_stopped` | `true` | Mostrar nodos, VM, contenedores, invitados detenidos |
| `show_actions` | `true` | Botones de acción y menús «⋯» |
| `show_alerts` | `true` | Píldoras de alerta |
| `show_storage`, `show_disks`, `show_backup_section` | `true` | Secciones almacenamiento, discos, copias de seguridad |
| `show_history` / `history_hours` | `true` / `24` | Curvas de CPU y RAM, periodo en horas (6, 12, 24, 48, 72) |
| `show_network` / `network_mode` / `network_unit` | `true` / `rate` / `bytes` | Red de los invitados: tráfico (`rate`) o total (`total`), en bytes o bits |
| `show_snapshots` | `true` | Número de instantáneas, botón «Crear instantánea», antigüedad de la más antigua |
| `show_forecast` | `true` | Previsión de llenado de los almacenamientos |
| `sort` / `sort_dir` | `id` / `asc` | Orden: `id`, `name`, `status`, `cpu`, `mem` |
| `group_by_type` / `group_by_node` | `false` | Agrupar por tipo (VM / LXC) o por nodo |
| `compact` | `false` | Modo compacto |
| `guest_columns` | `auto` | Columnas: `auto`, `1`, `2` |
| `collapsed` / `section_order` | *(vacío)* | Secciones plegadas, orden de las secciones |
| `backup` | *(vacío)* | `storage` y `mode`: copias lanzadas desde la tarjeta (ver [Copias de seguridad](#copias-de-seguridad)) |
| `include` / `exclude` / `guests` | *(vacío)* | Filtrar, renombrar y cambiar el icono de los invitados |
| `accent` | naranja Proxmox | Color de acento |
| `tap_action` | diálogo de la entidad | Acción al hacer clic en un mosaico |
| `thresholds` | ver abajo | Umbrales `warning` / `critical` |
| `language` | `auto` | `auto` o un código: `en`, `fr`, `de`, `es`, `it`, `pt`, `nl`, `pl`, `cs`, `sv`, `da`, `nb`, `fi`, `ru`, `uk`, `tr`, `ro`, `hu`, `ja`, `zh` |

## Historial, copia de seguridad y clúster

- **Curvas de historial**: la tarjeta consulta el historial de Home Assistant (*recorder*) para las entidades de CPU y RAM de cada nodo y lo refresca cada 5 minutos. Si esas entidades están excluidas del recorder, las curvas no aparecen; `show_history: false` las quita.
- **Última copia**: viene de la entidad «Last backup» del nodo, **desactivada por defecto** en la integración (Ajustes → Dispositivos y servicios → el nodo → entidades desactivadas). Activa también «Backup status» para recibir la alerta de fallo.
- **Clúster**: el mosaico aparece a partir de 2 nodos, con las entidades del dispositivo «Proxmox Cluster».

## Tamaños, presión e instantáneas

Estos datos vienen de entidades que la integración **desactiva por defecto**. El editor indica bajo cada opción cuándo faltan.

| Información | Entidades a activar | Notas |
|---|---|---|
| Espacio libre y total de un **almacenamiento** | «Disk total» y «Disk free» del almacenamiento | Sin ellas, solo el porcentaje |
| Memoria y disco de un **nodo o invitado** | «Memory used» + «Memory free» (o «Memory total»), «Disk total» | El total que falta se deduce de los demás valores |
| **Presión** de un invitado | «CPU pressure», «IO pressure», «Memory pressure» | Proxmox 9 o posterior |
| **Instantáneas** | «Snapshots» (número) y «Create snapshot» (botón) | El botón pide confirmación. Con la integración 6.0.5 o posterior, la antigüedad de la instantánea más antigua aparece al pasar el ratón; naranja a los 14 días, rojo a los 30 (`thresholds.snapshot_age`), con una píldora «invitados con instantáneas antiguas» |

## Red de entrada y salida

La integración expone dos sensores por VM y contenedor, **«Network in»** y **«Network out»**, **desactivados por defecto**. Son **contadores acumulados de bytes**, no tasas.

- En modo `rate` (por defecto), la tarjeta calcula el tráfico entre dos lecturas; al cargar, lee las últimas del historial para mostrar una tasa enseguida.
- En modo `total`, muestra el volumen desde el arranque del invitado.
- `network_unit: bits` convierte las tasas a bits por segundo.

## ZFS, Ceph, certificado, suscripción, replicación y HA

| Información | Entidad de la integración | Se muestra como |
|---|---|---|
| **Pools ZFS** | Dispositivo «ZFS node: pool» | Mosaico en la sección de almacenamiento, borde rojo cuando el pool no está `ONLINE`; píldora «pool ZFS degradado» |
| **Ceph** | «Ceph health» y «Ceph used percentage» del clúster, **desactivadas por defecto** | Mosaico «Ceph»; píldora naranja (aviso) o roja (error), comprobaciones en fallo al pasar el ratón |
| **Invitados sin copia** | «Guests without backup» del clúster (credenciales de clúster opcionales) | Píldora (lista al pasar el ratón) y distintivo en cada invitado |
| **Certificado** | «Certificate expires» del nodo, **desactivada por defecto** | Píldora naranja 30 días antes de caducar, roja a los 7 (`thresholds.certificate`), emisor al pasar el ratón |
| **Suscripción** | «Subscription» del nodo, **desactivada por defecto** | Píldora roja si caducó, no es válida o está suspendida; vencimiento en la píldora de versión |
| **Replicación** | «Replication failing» del nodo, **desactivada por defecto** | Píldora roja y distintivo en el invitado |
| **Alta disponibilidad** | «HA armed state», «HA resources in error», «CRM master stale» del clúster | Píldora cuando HA está desarmada, hay recursos en error o el gestor no responde |

## Copias de seguridad

La integración indica, para cada nodo, su **última tarea de copia terminada** («Last backup», «Backup status», «Backup duration», **desactivadas por defecto**) y la **tarea en curso** («Backup running»).

| Qué | Se muestra como |
|---|---|
| Última tarea | En la franja del nodo: «Última copia · 14 min · OK»; en rojo si falló |
| Tarea fallida | Píldora roja «nodo · copia fallida (job errors)» |
| Tarea demasiado antigua | Píldora naranja a las 26 h, roja a las 50 h (`thresholds.backup_age`) |
| Copia en curso | Píldora «copia en curso · 3 invitados · 12 min» y distintivo animado en cada invitado |
| Sección «Copias de seguridad» | Una línea por nodo y la lista de invitados sin copia |

### Lanzar una copia desde la tarjeta

Con la opción `backup`, los menús «⋯» lanzan la copia con la acción `proxmoxve_custom.backup`, en el almacenamiento elegido:

```yaml
backup:
  storage: pbs        # ID del almacenamiento Proxmox (Centro de datos → Almacenamiento)
  mode: snapshot      # snapshot (por defecto) | suspend | stop
```

Una tarea ya en curso no se relanza. Un mensaje indica si Proxmox aceptó la copia o por qué la rechazó. El usuario de la integración necesita `VM.Backup` en los invitados y `Datastore.AllocateSpace` en el almacenamiento.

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
```

Una entrada **numérica** corresponde al ID exacto; una entrada de **texto**, al nombre exacto o a una parte. `include` y `exclude` se aplican en todas partes; si ambos están definidos, gana `exclude`.

## Tarjeta de un solo invitado

```yaml
type: custom:proxmox-guest-card
guest: 104            # ID o nombre del invitado
show_details: true    # curvas y alertas desplegadas (por defecto)
```

Es el mismo mosaico que en la tarjeta principal, sin cabecera ni secciones.

## Umbrales

| Indicador | Naranja desde | Rojo desde |
|---|---|---|
| `cpu` | 70 % | 90 % |
| `memory` | 80 % | 95 % |
| `disk` (nodos, invitados, almacenamientos) | 80 % | 90 % |
| `temperature` (discos físicos) | 55 °C | 70 °C |
| `wear` (desgaste) | 70 % | 90 % |
| `io` (IO delay del nodo) | 5 % | 15 % |
| `pressure` (presión del invitado) | 10 % | 30 % |
| `cpu_temperature` (CPU del nodo) | 75 °C | 90 °C |
| `forecast` (días hasta que un almacenamiento esté lleno; menos = peor) | 30 días | 7 días |
| `backup_age` (horas desde la última copia de un nodo) | 26 h | 50 h |
| `snapshot_age` (días desde la instantánea más antigua de un invitado) | 14 días | 30 días |
| `certificate` (días antes de que caduque el certificado; menos = peor) | 30 días | 7 días |

Basta con indicar los valores que quieras cambiar; los demás conservan su valor por defecto.

## Colores y temas

La tarjeta usa los colores del tema de Home Assistant. Un tema también puede definirlos solo para esta tarjeta:

```yaml
mi_tema:
  proxmox-card-accent: "#1e88e5"
  proxmox-card-ok: "#2e7d32"
  proxmox-card-warning: "#f9a825"
  proxmox-card-critical: "#c62828"
  proxmox-card-off: "#9e9e9e"
  proxmox-card-tile: "rgba(127,127,127,.08)"
  proxmox-card-line: "rgba(127,127,127,.15)"
```

## ¿Qué entidades se usan?

La tarjeta recorre las entidades de la plataforma `proxmoxve_custom`, las agrupa por dispositivo y reconoce su papel por su clave de traducción. La tabla completa está en el [README en inglés](README.md#which-entities-are-used).

> **Importante**: parte de las entidades de la integración están **desactivadas por defecto** (memoria, botones, etc.). Si un indicador muestra «–» o faltan botones, activa la entidad: Ajustes → Dispositivos y servicios → *Proxmox VE Custom* → el dispositivo → entidades desactivadas → ⚙ → **Activar**.

## Botones de acción

| Botón | Visible cuando | Entidad |
|---|---|---|
| Iniciar | el invitado está detenido | «Start» |
| Apagar | el invitado está en marcha | «Shutdown» |
| Reiniciar | el invitado está en marcha | «Reboot» |
| Forzar parada | el invitado está en marcha y no hay botón «Shutdown» | «Stop» |

**Apagar**, **Reiniciar** y **Forzar parada** requieren un **segundo clic** en 4 segundos. El usuario de la integración necesita el privilegio `VM.PowerMgmt` en Proxmox.

Las demás acciones están en el menú «⋯» de un invitado, un nodo o el clúster, solo cuando son posibles en el estado actual y la entidad del botón existe (**todas desactivadas por defecto** en la integración). `show_actions: false` oculta todos los botones y menús.

## Solución de problemas

| Síntoma | Causa probable / solución |
|---|---|
| «No se encontraron entidades de Proxmox» | La integración Proxmox VE Custom no está instalada o no sigue ningún nodo / invitado |
| La tarjeta no está en el selector | Recurso no añadido o caché: comprueba `/local/proxmox-card.js` (tipo módulo) y pulsa Ctrl+F5 |
| Indicador de RAM o disco en «–» | Entidad desactivada por defecto: actívala |
| Sin botones | Entidades `button.*` desactivadas o falta el privilegio `VM.PowerMgmt` |
| Sin IP | Falta el sensor «IP address»: requiere el agente invitado (VM) o `VM.Audit` (LXC) |
| Sensor mal reconocido | En el editor visual, pulsa **Copiar el diagnóstico** y [abre una incidencia](https://github.com/aubierr/ha-proxmox-card/issues/new/choose) pegándolo |

## Desarrollo

El proyecto es un único archivo JavaScript sin compilación: [`dist/proxmox-card.js`](dist/proxmox-card.js). La página de prueba, las comprobaciones y la publicación se describen en el [README en inglés](README.md#development).

## Agradecimientos

- [dougiteixeira/proxmoxve](https://github.com/dougiteixeira/proxmoxve) por la integración Proxmox VE.

## Licencia

[MIT](LICENSE)
