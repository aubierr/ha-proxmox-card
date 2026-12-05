# ha-proxmox-card

[English](README.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Nederlands](README.nl.md) | [Polski](README.pl.md) | [Italiano](README.it.md) | [Español](README.es.md) | [Svenska](README.sv.md) | [Dansk](README.da.md) | [Norsk](README.nb.md) | [Português](README.pt.md) | **Português (Brasil)** | [Čeština](README.cs.md) | [Русский](README.ru.md) | [Українська](README.uk.md) | [简体中文](README.zh-Hans.md)

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://hacs.xyz)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Validate](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml)

Um cartão Lovelace para o Home Assistant que mostra sua infraestrutura **Proxmox VE**: nós, máquinas virtuais (QEMU) e contêineres (LXC), com medidores de CPU / RAM / disco e botões de ação.

Ele se baseia na integração [**Proxmox VE Custom**](https://github.com/dougiteixeira/proxmoxve) de dougiteixeira (domínio `proxmoxve_custom` desde a 6.0): JavaScript puro, sem dependências (sem Mushroom, card-mod nem button-card), tema claro / escuro automático.

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin) **Abrir o cartão no HACS**

<p align="center">
  <img src="docs/screenshots/card-light.png" width="48%" alt="Cartão Proxmox, tema claro">
  <img src="docs/screenshots/card-dark.png" width="48%" alt="Cartão Proxmox, tema escuro">
</p>
<p align="center">
  <img src="docs/screenshots/card-mobile.png" width="300" alt="Cartão Proxmox em uma tela estreita (celular), em francês">
</p>

## Sumário

- [Recursos](#recursos)
- [Requisitos](#requisitos)
- [Instalação](#instalação)
- [Configuração](#configuração)
- [Histórico, backup e cluster](#histórico-backup-e-cluster)
- [Tamanhos, pressão e snapshots](#tamanhos-pressão-e-snapshots)
- [Rede de entrada e saída](#rede-de-entrada-e-saída)
- [ZFS, Ceph, backups, certificado, assinatura, replicação e HA](#zfs-ceph-backups-certificado-assinatura-replicação-e-ha)
- [Backups](#backups)
- [Filtrar e renomear convidados](#filtrar-e-renomear-convidados)
- [Cartão de um único convidado](#cartão-de-um-único-convidado)
- [Limites dos medidores](#limites-dos-medidores)
- [Cores e temas](#cores-e-temas)
- [Quais entidades são usadas?](#quais-entidades-são-usadas)
- [Botões de ação](#botões-de-ação)
- [Solução de problemas](#solução-de-problemas)
- [Desenvolvimento](#desenvolvimento)
- [Licença](#licença)

## Recursos

- **Detecção automática**: não é preciso listar entidades, o cartão encontra todas as entidades da integração `proxmoxve_custom` (ou `proxmoxve` antes da versão 6.0 da integração).
- **Cabeçalho de resumo**: nós online, máquinas virtuais e contêineres em execução (pílula laranja ou vermelha quando um nó está offline).
- **Resumo do cluster**: a partir de 2 nós, um bloco "Cluster" (CPU e RAM totais, nós online, perda de quórum destacada).
- **Alertas**: pílulas abaixo do cabeçalho, só quando se aplicam: atualizações disponíveis, backup em andamento, tarefas com falha, armazenamento inativo, disco com defeito, pool ZFS degradado, aviso ou erro do Ceph, convidados sem backup, certificado expirando, assinatura inválida, armazenamento enchendo, convidados com um snapshot antigo. Ao passar o mouse, uma pílula mostra os detalhes (tarefas com falha recentes, verificações do Ceph falhando, emissor do certificado, vencimento da assinatura…); um clique abre a entidade correspondente.
- **Blocos dos nós**: estado, tempo de atividade, anéis de CPU / RAM / disco, curvas de histórico de CPU e RAM (24 h por padrão, lidas do histórico do Home Assistant), barra de swap e, em seguida, uma faixa com a carga do sistema (1 min, mais 5 / 15 min se esses sensores estiverem habilitados), o IO delay (laranja / vermelho conforme `thresholds.io`), a temperatura da CPU (sensores de hardware, `thresholds.cpu_temperature`) e a data do último backup (em vermelho se falhou); a versão do Proxmox é uma pílula ao lado do nome do nó, com a nova versão quando houver.
- **Lista de convidados** (VM e LXC): estado, nome, ID, nó (em um cluster), endereço IP, tempo de atividade, medidores de CPU / RAM / disco, parcela usada do host ("3,9 % do host") e selos (bloqueado, agente convidado sem resposta, problema relatado, replicação com falha).
- **Tamanhos reais**: espaço livre e total dos armazenamentos, memória e disco usados / totais dos nós e convidados (exibidos ou ao passar o mouse).
- **Pressão**: selo laranja ou vermelho em um convidado cuja CPU, memória ou IO estão saturadas (medidas PSI do Proxmox).
- **Snapshots**: número de snapshots de cada convidado e um botão para criar um (com confirmação); o número fica laranja ou vermelho quando o snapshot mais antigo está parado há tempo demais (`thresholds.snapshot_age`), com uma pílula de alerta.
- **Detalhes ao passar o mouse**: nós offline na pílula "online", todos os endereços IP de um convidado por interface, o número de vCPUs no medidor de CPU, a assinatura do nó na pílula da versão, o modo do recurso HA na pílula HA.
- **Rede por convidado**: taxa de entrada e saída (ou o total desde a inicialização) abaixo de cada convidado em execução, em bytes ou bits por segundo.
- **Ordenação dos convidados**: na configuração (critério, direção, agrupamento VM / LXC e ordem dos grupos) e com botões no cartão (Tipo e Nó para agrupar, depois ID / Nome / Estado / CPU / RAM; CPU e RAM colocam os mais carregados primeiro; um segundo clique no critério ativo inverte a direção). A escolha feita com os botões vale até a página ser recarregada.
- **Seções recolhíveis**: um clique no título de uma seção a recolhe (lembrado no navegador); `collapsed` define o estado padrão.
- **Layout**: convidados e discos passam para 2 colunas quando o cartão é largo (`guest_columns`), cor de destaque configurável (`accent`), ordem das seções configurável (`section_order`).
- **Backups**: data, duração e resultado do último backup de cada nó, alerta quando ele fica antigo demais (o agendamento pode ter parado), backup em andamento com seus convidados e duração (selo animado nesses convidados), uma seção "Backups" e backups iniciados pelo cartão no armazenamento que você escolher (veja [Backups](#backups)).
- **Previsão de enchimento**: com base nos últimos 7 dias de histórico, cada armazenamento, pool ZFS e Ceph que está enchendo mostra "cheio em ~23 d", com uma pílula de alerta quando a data se aproxima.
- **Pesquisa e filtro "Problemas"**: a partir de 6 convidados, um campo de pesquisa (nome ou ID) e um botão que mantém só os convidados com um alerta.
- **Detalhes de um convidado**: a seta ao lado do nome expande suas curvas de CPU, RAM e rede (entrada / saída, com o pico do período) e seus alertas em linguagem simples.
- **Cartão de um único convidado** (`custom:proxmox-guest-card`): o bloco de uma VM ou de um contêiner, para colocar em qualquer lugar (veja abaixo).
- **Modo compacto** (`compact`): barras no lugar dos anéis, sem curvas, para painéis pequenos.
- **Acessível pelo teclado**: blocos e pílulas alcançáveis com Tab e abertos com Enter; os botões de ícone têm um nome para leitores de tela.
- **Leve**: o cartão só é atualizado quando muda um dos valores exibidos, não a cada evento da casa; a classificação das entidades é mantida até o registro mudar.
- **Temas**: cores configuráveis por um tema do Home Assistant (veja [Cores e temas](#cores-e-temas)).
- **Filtros**: mostrar só alguns convidados (`include`) ou ocultar outros (`exclude`), renomeá-los e trocar o ícone (`guests`).
- **Armazenamentos**: ocupação de cada armazenamento (local, LVM, compartilhamentos…) e um indicador ativo / inativo, além dos **pools ZFS** (estado `ONLINE`, `DEGRADED`…) e do **Ceph** (saúde e ocupação do cluster).
- **Discos físicos**: saúde SMART, temperatura, desgaste, horas ligado, ciclos de energia (↻) e desligamentos inseguros (⚡).
- **Medidores coloridos** (anéis para os nós, barras em degradê no restante): verde, laranja, vermelho conforme limites configuráveis.
- **Botões de ação**: iniciar, desligar, reiniciar, com um segundo clique para confirmar as ações arriscadas; um menu "⋯" para as demais ações dos convidados (pausar, retomar, hibernar, redefinir, fazer backup, desbloquear), dos nós (iniciar / parar / pausar / fazer backup de todos os convidados, reiniciar, desligar, Wake-on-LAN) e do cluster (ativar / desativar HA).
- **Janela de detalhes**: um clique em um nó ou convidado abre a janela de mais informações da entidade, ou outra ação com `tap_action` (ir para um painel, abrir uma URL…). Os menus "⋯" fecham com Esc ou com um clique fora.
- **Responsivo**: o layout acompanha a largura do cartão (container queries); em um cartão estreito os medidores dos convidados passam para baixo do nome e as pílulas do cabeçalho são ocultadas.
- **Editor visual** com dicas (quantos convidados têm botões, quantos armazenamentos e discos foram encontrados, quais entidades habilitar) e um botão **Copiar diagnóstico**; o editor e o cartão estão traduzidos em **20 idiomas** (inglês, francês, alemão, espanhol, italiano, português, holandês, polonês, tcheco, sueco, dinamarquês, norueguês, finlandês, russo, ucraniano, turco, romeno, húngaro, japonês, chinês), escolhidos automaticamente conforme o Home Assistant.
- Respeita `prefers-reduced-motion`.

## Requisitos

- Um Home Assistant recente (2024.x ou posterior; o cartão lê o registro de entidades e dispositivos exposto à interface).
- A integração [Proxmox VE Custom](https://github.com/dougiteixeira/proxmoxve) instalada e configurada, de preferência a versão 6.0 ou posterior ([adicionar ao HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=dougiteixeira&repository=proxmoxve&category=integration)). O cartão não funciona com a integração Proxmox VE nativa do Home Assistant.

### Integração 6.0: mudança de domínio

Desde a versão 6.0 a integração se chama **Proxmox VE Custom** e seu domínio mudou de `proxmoxve` para `proxmoxve_custom` (para conviver com a integração Proxmox VE nativa do Home Assistant, que usa `proxmoxve`). O cartão acompanha a mudança sozinho:

- se existirem entidades `proxmoxve_custom`, o cartão usa só essas e ignora as da integração nativa, mesmo que as duas estejam instaladas;
- caso contrário, lê as entidades `proxmoxve` (integração 5.x, ainda não migrada).

Não há nada a mudar na configuração do cartão. A migração da própria integração está descrita nas [notas da versão 6.0](https://github.com/dougiteixeira/proxmoxve/releases/tag/6.0.1) dela (backup, versão de transição 6.0.0b0 e depois reinstalação).

## Instalação

### Pelo HACS (recomendado)

O cartão está no catálogo padrão do HACS, não é preciso adicionar repositório:

1. Abra o **HACS** e pesquise **Proxmox Card**.
2. Abra-o e clique em **Baixar**.
3. Recarregue o navegador (Ctrl+F5).

Ou com um clique (requer o [My Home Assistant](https://my.home-assistant.io) configurado com o endereço da sua instância):

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin)

<details>
<summary>O cartão não aparece na pesquisa? Adicione-o como repositório personalizado</summary>

Com um HACS mais antigo, ou se o catálogo ainda não foi atualizado:

1. HACS → menu ⋮ → **Repositórios personalizados**.
2. Adicione `https://github.com/aubierr/ha-proxmox-card`, tipo **Dashboard** (Lovelace).
3. Instale o **Proxmox Card** e recarregue o navegador (Ctrl+F5).

</details>

### Manual

1. Copie [`dist/proxmox-card.js`](dist/proxmox-card.js) para `/config/www/`.
2. Configurações → Painéis → ⋮ → **Recursos** → **Adicionar recurso**:
   - URL: `/local/proxmox-card.js`
   - Tipo: **Módulo JavaScript**
3. Recarregue o navegador.

## Configuração

Adicione o cartão pelo editor visual ("Proxmox Card") ou em YAML:

```yaml
type: custom:proxmox-card
title: Proxmox
```

Exemplo completo:

```yaml
type: custom:proxmox-card
title: Homelab
node: pve                # manter só os dispositivos cujo nome contém "pve"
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
group_by_type: false     # true = primeiro as VMs, depois os LXC (ou o contrário com type_order)
group_by_node: false     # true = convidados agrupados por nó (clusters)
type_order: vm_first     # vm_first | lxc_first
show_cluster: true       # resumo do cluster a partir de 2 nós
show_history: true       # curvas de histórico de CPU / RAM dos nós
history_hours: 24        # período: 6, 12, 24, 48 ou 72
show_backup: true        # data do último backup
show_network: true       # rede de entrada / saída de cada convidado
show_sizes: true         # tamanhos (livre / total, usado / total)
show_pressure: true      # selo de pressão de CPU / memória / IO
show_snapshots: true     # número de snapshots e botão "criar"
show_host_share: true    # parcela do host usada por cada convidado
show_temperature: true   # temperatura da CPU dos nós (sensores de hardware)
show_forecast: true      # previsão de enchimento dos armazenamentos
show_filter_bar: true    # pesquisa e filtro "Problemas" (a partir de 6 convidados)
compact: false           # modo compacto
show_backup_section: true   # seção "Backups"
backup:                  # backups iniciados pelo cartão (menus "⋯")
  storage: pbs           # ID do armazenamento do Proxmox
  mode: snapshot         # snapshot | suspend | stop
network_mode: rate       # rate (por segundo) | total (desde a inicialização)
network_unit: bytes      # bytes (kB/s, MB/s…) | bits (kbit/s, Mbit/s…)
guest_columns: auto      # auto (2 colunas se largo) | 1 | 2
collapsed: [disks]       # seções recolhidas por padrão: nodes, guests, storage, disks
section_order: [guests, nodes]   # estas seções primeiro, as outras depois
tap_action:              # ação ao clicar em um bloco (padrão: a janela da entidade)
  action: navigate
  navigation_path: /dashboard-proxmox
accent: "#1e88e5"         # cor de destaque (qualquer cor CSS)
exclude: [openwrt, "120"]   # ocultar estes convidados (ID ou nome)
# include: [100, docker]    # ou mostrar só estes
guests:                     # nome e ícone personalizados (chave = ID ou nome)
  "104": { name: Router, icon: mdi:router-wireless }
language: pt
thresholds:
  cpu:         { warning: 60, critical: 85 }
  memory:      { warning: 80, critical: 95 }
  disk:        { warning: 80, critical: 90 }
  temperature: { warning: 55, critical: 70 }
  wear:        { warning: 70, critical: 90 }
  io:          { warning: 5,  critical: 15 }
  pressure:    { warning: 10, critical: 30 }
  certificate: { warning: 30, critical: 7 }   # dias antes de expirar
  cpu_temperature: { warning: 75, critical: 90 }   # °C
  forecast:    { warning: 30, critical: 7 }    # dias até um armazenamento encher
  backup_age:  { warning: 26, critical: 50 }   # horas desde o último backup de um nó
  snapshot_age: { warning: 14, critical: 30 }  # dias desde o snapshot mais antigo de um convidado
```

| Opção | Tipo | Padrão | Descrição |
|---|---|---|---|
| `title` | texto | `Proxmox` | Título do cartão |
| `node` | texto | *(vazio)* | Filtro: mantém só os nós, VMs e contêineres cujo nome de dispositivo (ou do dispositivo pai) contém este texto, sem diferenciar maiúsculas |
| `show_nodes` | booleano | `true` | Mostrar os blocos dos nós |
| `show_qemu` | booleano | `true` | Mostrar as máquinas virtuais |
| `show_lxc` | booleano | `true` | Mostrar os contêineres LXC |
| `show_stopped` | booleano | `true` | Mostrar também os convidados parados (esmaecidos) |
| `show_actions` | booleano | `true` | Mostrar os botões de ação |
| `show_ip` | booleano | `true` | Mostrar o endereço IP do convidado |
| `show_uptime` | booleano | `true` | Mostrar o tempo de atividade dos convidados em execução |
| `show_badges` | booleano | `true` | Selos dos convidados: bloqueado, agente convidado sem resposta, problema relatado |
| `show_alerts` | booleano | `true` | Pílulas de alerta (atualizações, backup, tarefas com falha, armazenamento inativo, disco com defeito, ZFS, Ceph, convidados sem backup, certificado, assinatura, previsão) |
| `show_storage` | booleano | `true` | Seção de armazenamentos (com pools ZFS e Ceph) |
| `show_disks` | booleano | `true` | Seção de discos físicos (SMART) |
| `show_swap` | booleano | `true` | Medidor de swap nos nós |
| `show_load` | booleano | `true` | Carga do sistema e IO delay nos nós |
| `show_version` | booleano | `true` | Versão do Proxmox VE nos nós, com a nova versão se houver ("PVE 9.2.26 → 9.2.27") |
| `show_sort` | booleano | `true` | Botões de ordenação no cabeçalho da seção de convidados |
| `sort` | texto | `id` | Ordenação dos convidados: `id`, `name`, `status` (em execução primeiro), `cpu` ou `mem` (os mais carregados primeiro, os parados por último) |
| `sort_dir` | texto | `asc` | Direção: `asc` (crescente, de cima para baixo ↓) ou `desc` (decrescente ↑) |
| `group_by_node` | booleano | `false` | Agrupar os convidados por nó, com um cabeçalho por nó (clusters a partir de 2 nós). Sem agrupamento, o nó aparece na linha de detalhes de cada convidado |
| `group_by_type` | booleano | `false` | Agrupar VMs e contêineres LXC; a ordenação vale dentro de cada grupo |
| `type_order` | texto | `vm_first` | Ordem dos grupos: `vm_first` (primeiro as VMs, depois os LXC) ou `lxc_first` |
| `show_cluster` | booleano | `true` | Bloco de resumo do cluster (a partir de 2 nós) |
| `show_history` | booleano | `true` | Curvas de histórico de CPU e RAM nos nós (e nos detalhes de um convidado) |
| `history_hours` | número | `24` | Período das curvas em horas: `6`, `12`, `24`, `48` ou `72` |
| `show_backup` | booleano | `true` | Data do último backup do nó (entidade "Last backup", desabilitada por padrão na integração) |
| `show_network` | booleano | `true` | Rede de entrada e saída abaixo de cada convidado em execução (entidades "Network in / out", desabilitadas por padrão) |
| `network_mode` | texto | `rate` | `rate`: taxa por segundo, calculada pelo cartão; `total`: volume desde a inicialização do convidado |
| `network_unit` | texto | `bytes` | Unidade da taxa: `bytes` (kB/s, MB/s…) ou `bits` (kbit/s, Mbit/s…) |
| `show_sizes` | booleano | `true` | Tamanhos reais: "660 GB livres / 2,00 TB" nos armazenamentos, "19,5 / 32 GB" abaixo dos medidores dos nós e convidados |
| `show_pressure` | booleano | `true` | Selo de pressão (CPU, memória ou IO) nos convidados acima de `thresholds.pressure` |
| `show_snapshots` | booleano | `true` | Número de snapshots do convidado e botão "Criar snapshot" (segundo clique para confirmar); idade do snapshot mais antigo e alerta conforme `thresholds.snapshot_age` |
| `show_forecast` | booleano | `true` | Previsão de enchimento de armazenamentos, pools ZFS e Ceph: inclinação da ocupação em 7 dias de histórico, exibida se o armazenamento encheria em menos de um ano. Pílula de alerta conforme `thresholds.forecast` |
| `show_filter_bar` | booleano | `true` | Campo de pesquisa (nome ou ID) e botão "Problemas" acima dos convidados, a partir de 6 convidados. Esc limpa a pesquisa |
| `show_backup_section` | booleano | `true` | Seção "Backups": última tarefa de cada nó, tarefa em andamento, convidados sem backup (requer `show_backup`) |
| `backup` | objeto | *(vazio)* | `storage` (ID do armazenamento do Proxmox) e `mode` (`snapshot`, `suspend`, `stop`): "Fazer backup agora" e "Backup de todos os convidados" passam a usar a ação `proxmoxve_custom.backup` da integração nesse armazenamento, veja [Backups](#backups) |
| `compact` | booleano | `false` | Modo compacto: barras no lugar dos anéis nos nós, sem curvas nem linhas secundárias (rede, tamanhos, parcela do host) |
| `show_temperature` | booleano | `true` | Temperatura da CPU do nó na faixa carga / IO delay; os outros sensores de temperatura ao passar o mouse. Requer os sensores de hardware da integração (PVE-mods e lm-sensors no host) |
| `show_host_share` | booleano | `true` | Parcela da CPU e da RAM do host usada por cada convidado, abaixo dos medidores (entidades "CPU used of host" e "Memory used of host", desabilitadas por padrão) |
| `guest_columns` | texto | `auto` | Colunas das listas de convidados e discos: `auto` (2 colunas quando o cartão tem pelo menos 900 px de largura), `1` ou `2` |
| `collapsed` | lista | *(vazio)* | Seções recolhidas por padrão: `nodes`, `guests`, `storage`, `disks` |
| `section_order` | lista | *(vazio)* | Ordem das seções: as indicadas primeiro, as outras depois na ordem padrão (nós, convidados, armazenamentos, discos). Use as opções `show_*` para ocultar uma seção |
| `tap_action` | ação | janela da entidade | Ação ao clicar em um bloco (nó, convidado, armazenamento, disco): uma ação padrão do Home Assistant (`navigate`, `url`, `perform-action`, `none`…). As pílulas (alertas, versão, HA) sempre abrem sua entidade |
| `accent` | texto ou RGB | laranja Proxmox | Cor de destaque: uma cor CSS (`"#1e88e5"`, `teal`…) ou a lista `[r, g, b]` do seletor de cores |
| `include` | lista | *(vazio)* | Mostrar só estes convidados (ID ou nome). Vazio = todos |
| `exclude` | lista | *(vazio)* | Ocultar estes convidados (ID ou nome) |
| `guests` | objeto | *(vazio)* | Nome (`name`) e ícone (`icon`) personalizados por convidado, veja abaixo; também no editor visual ("Nomes e ícones dos convidados") |
| `thresholds` | objeto | veja abaixo | Limites `warning` / `critical` por medidor, também no editor visual ("Limites") |
| `language` | texto | `auto` | `auto` (idioma do Home Assistant) ou um código: `en`, `fr`, `de`, `es`, `it`, `pt`, `nl`, `pl`, `cs`, `sv`, `da`, `nb`, `fi`, `ru`, `uk`, `tr`, `ro`, `hu`, `ja`, `zh` |

## Histórico, backup e cluster

- **Curvas de histórico**: o cartão consulta o histórico do Home Assistant (*recorder*) das entidades de CPU e RAM de cada nó e o atualiza a cada 5 minutos. Se essas entidades estiverem excluídas do recorder, as curvas não aparecem; `show_history: false` as remove.
- **Último backup**: vem da entidade "Last backup" do nó, **desabilitada por padrão** na integração (Configurações → Dispositivos e serviços → o nó → entidades desabilitadas). Habilite também "Backup status" para ser avisado em caso de erro. O editor avisa quando a entidade está faltando.
- **Cluster**: o bloco aparece quando o cluster tem pelo menos 2 nós, a partir das entidades do dispositivo "Proxmox Cluster"; uma perda de quórum é destacada.

## Tamanhos, pressão e snapshots

Esses dados vêm de entidades que a integração **desabilita por padrão** (Configurações → Dispositivos e serviços → o dispositivo → entidades desabilitadas). O editor avisa abaixo de cada opção quando elas estão faltando.

| Informação | Entidades a habilitar | Observações |
|---|---|---|
| Espaço livre e total de um **armazenamento** | "Disk total" e "Disk free" do armazenamento | Sem elas, só a porcentagem. Um armazenamento compartilhado tem um ícone, um armazenamento desabilitado no Proxmox fica esmaecido |
| Memória e disco de um **nó ou convidado** | "Memory used" + "Memory free" (ou "Memory total"), "Disk total" | O total que falta é deduzido dos outros valores |
| **Pressão** de um convidado | "CPU pressure", "IO pressure", "Memory pressure" | Proxmox 9 ou posterior. A parcela do tempo em que as tarefas esperaram por CPU, IO ou memória: um convidado pode estar saturado com a CPU em 20 % |
| **Snapshots** | "Snapshots" (número, **desabilitada por padrão** na integração) e "Create snapshot" (botão) | O botão pede confirmação e depende de `show_actions`. Com a integração 6.0.5 ou posterior, a idade do snapshot mais antigo aparece ao passar o mouse; laranja após 14 dias, vermelho após 30 (`thresholds.snapshot_age`), com uma pílula "convidados com snapshots antigos" |

Um selo de **escudo** em um convidado indica que ele é gerenciado pela alta disponibilidade ("HA managed"). Uma pílula vermelha "armazenamento quase cheio" aparece no topo do cartão quando um armazenamento passa de `thresholds.disk.critical` (90 % por padrão).

## Rede de entrada e saída

A integração expõe para cada VM e contêiner dois sensores, **"Network in"** e **"Network out"**. Eles ficam **desabilitados por padrão** (Configurações → Dispositivos e serviços → o convidado → entidades desabilitadas) e são **contadores acumulados de bytes**, não velocidades.

- No modo `rate` (padrão), o cartão calcula a taxa entre duas leituras sucessivas. Ao carregar, ele lê as últimas medições do histórico do Home Assistant para mostrar uma velocidade na hora; sem histórico, a velocidade aparece após duas consultas da integração. Um contador que volta (convidado reiniciado) mostra "–" uma vez.
- No modo `total`, mostra o volume desde a inicialização do convidado (por exemplo "12,0 GB").
- `network_unit: bits` converte as velocidades para bits por segundo (útil para comparar com a velocidade de um link).
- A linha só aparece abaixo dos convidados em execução com os sensores habilitados; o editor avisa quando nenhum convidado os tem. `show_network: false` a remove.
- Nos detalhes de um convidado (seta ao lado do nome), duas curvas mostram a taxa de entrada e saída ao longo de `history_hours`, com o pico do período.

## ZFS, Ceph, backups, certificado, assinatura, replicação e HA

| Informação | Entidade da integração | Exibição |
|---|---|---|
| **Pools ZFS** | Dispositivo "ZFS nó: pool" (estado e ocupação, habilitadas por padrão) | Bloco na seção de armazenamentos, borda vermelha e estado (`DEGRADED`, `FAULTED`…) quando o pool não está `ONLINE`; pílula "pool ZFS degradado" |
| **Ceph** | "Ceph health" e "Ceph used percentage" (+ "Ceph used" / "Ceph total" para os tamanhos) do cluster, **desabilitadas por padrão** | Bloco "Ceph" na seção de armazenamentos; pílula laranja (aviso) ou vermelha (erro) |
| **Convidados sem backup** | "Guests without backup" do cluster (requer os dados opcionais de gerenciamento do cluster da integração) | Pílula "2 convidados sem backup" (lista ao passar o mouse) e um selo em cada convidado afetado; `include` / `exclude` valem, `show_backup: false` remove os dois |
| **Certificado** | "Certificate expires" do nó, **desabilitada por padrão** | Pílula laranja 30 dias antes de expirar, vermelha a partir de 7 dias ou após expirar (`thresholds.certificate`) |
| **Assinatura** | "Subscription" do nó, **desabilitada por padrão** | Pílula vermelha quando a assinatura expirou, é inválida ou está suspensa (nada sem assinatura) |
| **Replicação** | "Replication failing" do nó, **desabilitada por padrão** | Pílula vermelha "replicação com falha" (tarefas e erro ao passar o mouse) e um selo no convidado afetado |
| **Alta disponibilidade** | "HA armed state", "HA resources in error", "CRM master stale" do cluster (dados opcionais de gerenciamento do cluster) | Pílula quando a HA está desativada, quando há recursos em erro ou quando o gerenciador parou de responder; estado da HA no bloco do cluster |

O prefixo "nó ·" é adicionado às pílulas de certificado, assinatura e replicação quando há vários nós. As pílulas dependem de `show_alerts`, os blocos de `show_storage`.

## Backups

A integração informa para cada nó a **última tarefa de backup concluída** (entidades "Last backup", "Backup status" e "Backup duration", **desabilitadas por padrão**) e a **tarefa em andamento** ("Backup running", habilitada por padrão). O cartão as usa assim:

| O quê | Exibição |
|---|---|
| Última tarefa | Na faixa do nó: "Último backup · 14 min · OK"; ao passar o mouse, o veredito do Proxmox, os convidados da tarefa e o usuário. Em vermelho quando a tarefa falhou |
| Tarefa com falha | Pílula vermelha "nó · backup com falha (job errors)" |
| Última tarefa antiga demais | Pílula laranja após 26 h, vermelha após 50 h ("último backup há 3 d 2 h", `thresholds.backup_age`): um agendamento que parou em silêncio fica visível |
| Tarefa em andamento | Pílula "backup em andamento · 3 convidados · 12 min" e um selo animado em cada convidado sendo copiado |
| Convidados que nenhuma tarefa cobre | Pílula e selo "2 convidados sem backup" (dados opcionais de gerenciamento do cluster da integração) |
| Seção "Backups" | Uma linha por nó (idade, duração, convidados, veredito ou tarefa em andamento) e a lista dos convidados sem backup. A posição é definida com `section_order`; `show_backup_section: false` a remove |

### Iniciar um backup pelo cartão

Os botões "Back up now" e "Back up all" da integração só funcionam se um armazenamento de backup tiver sido escolhido nas opções da integração. Com a opção `backup` do cartão, os menus "⋯" iniciam o backup eles mesmos com a ação `proxmoxve_custom.backup` da integração, no armazenamento que você escolher:

```yaml
backup:
  storage: pbs        # ID do armazenamento do Proxmox (Datacenter → Storage)
  mode: snapshot      # snapshot (padrão, sem interrupção) | suspend | stop
```

Uma tarefa que já está em andamento não é iniciada de novo (`skip_if_running`). Uma mensagem no topo do cartão diz se o Proxmox aceitou o backup ou por que o recusou (permissão faltando, armazenamento desconhecido…). O usuário da integração precisa de `VM.Backup` nos convidados e de `Datastore.AllocateSpace` no armazenamento. Também no editor visual ("Backups iniciados pelo cartão").

> A integração só conhece a **última** tarefa de cada nó, sem data por convidado: um convidado que não estava nessa tarefa não tem uma data confiável, então o cartão prefere não mostrar nenhuma a mostrar uma errada.

## Filtrar e renomear convidados

```yaml
type: custom:proxmox-card
exclude:
  - openwrt        # pelo nome (ou parte do nome)
  - "120"          # pelo ID
guests:
  "104":           # chave = ID ou nome exato
    name: Router
    icon: mdi:router-wireless
  docker:
    icon: mdi:docker
```

- Um valor **numérico** corresponde ao ID exato; um **texto** corresponde ao nome exato ou a uma parte do nome (sem diferenciar maiúsculas).
- `include` e `exclude` valem em todo lugar: lista, contadores do cabeçalho e ordenação. Se os dois estiverem definidos, `exclude` prevalece.
- `include` e `exclude` também estão no editor visual ("Filtros"). Os nomes e ícones (`guests`) ficam na seção "Nomes e ícones dos convidados" do editor (uma linha por convidado encontrado, chave = ID), ou em YAML.
- A ordenação por nome usa o nome exibido, ou seja, o personalizado.

## Cartão de um único convidado

Para mostrar uma única VM ou um único contêiner em outro lugar de um painel, adicione "Proxmox Guest Card" pelo seletor de cartões, ou em YAML:

```yaml
type: custom:proxmox-guest-card
guest: 104            # ID ou nome do convidado
show_details: true    # curvas de CPU / RAM / rede e alertas expandidos (padrão)
```

É o mesmo bloco do cartão principal (medidores, rede, selos, botões e menu "⋯"), sem cabeçalho nem seções. Valem as opções de exibição do cartão principal (`show_actions`, `show_history`, `show_network`, `show_ip`, `show_badges`, `show_snapshots`, `show_host_share`, `tap_action`, `thresholds`, `language`…), e o editor visual lista os convidados encontrados.

## Limites dos medidores

| Medidor | Laranja a partir de | Vermelho a partir de |
|---|---|---|
| `cpu` | 70 % | 90 % |
| `memory` | 80 % | 95 % |
| `disk` (nós, convidados, armazenamentos) | 80 % | 90 % |
| `temperature` (discos físicos) | 55 °C | 70 °C |
| `wear` (desgaste dos discos) | 70 % | 90 % |
| `io` (IO delay do nó) | 5 % | 15 % |
| `pressure` (pressão do convidado, em %) | 10 % | 30 % |
| `cpu_temperature` (temperatura da CPU do nó) | 75 °C | 90 °C |
| `forecast` (dias até um armazenamento encher no ritmo dos últimos 7 dias; menos = pior) | 30 dias | 7 dias |
| `backup_age` (horas desde o último backup concluído de um nó) | 26 h | 50 h |
| `snapshot_age` (dias desde que o snapshot mais antigo de um convidado foi criado) | 14 dias | 30 dias |
| `certificate` (dias até o certificado de um nó expirar; menos = pior) | 30 dias | 7 dias (vermelho também após expirar) |

Você pode sobrescrever só alguns valores; os outros mantêm o padrão.

## Cores e temas

O cartão usa as cores do tema do Home Assistant (`--success-color`, `--warning-color`, `--error-color`…). Um tema também pode defini-las só para este cartão:

```yaml
# em um tema (themes.yaml)
meu_tema:
  proxmox-card-accent: "#1e88e5"     # cor de destaque (a opção accent: do cartão tem prioridade)
  proxmox-card-ok: "#2e7d32"         # verde: online, medidores normais
  proxmox-card-warning: "#f9a825"    # laranja
  proxmox-card-critical: "#c62828"   # vermelho
  proxmox-card-off: "#9e9e9e"        # parado, desconhecido
  proxmox-card-tile: "rgba(127,127,127,.08)"   # fundo dos blocos
  proxmox-card-line: "rgba(127,127,127,.15)"   # linhas e bordas
```

Em um tema, cada nome vira a variável CSS `--proxmox-card-…`. Sem tema, você também pode definir essas variáveis com o card-mod, mas não é necessário.

## Quais entidades são usadas?

O cartão percorre as entidades cuja plataforma é `proxmoxve_custom`, agrupa-as por dispositivo e depois reconhece a função de cada uma pela chave de tradução ou pelo identificador:

| Dispositivo | Funções lidas |
|---|---|
| **Nó** | estado, CPU, memória (% ou usada / total), disco (% ou usado / total), swap, tempo de atividade, carga 1 / 5 / 15 min, IO delay, temperaturas (sensores de hardware, sem chave de tradução), versão, replicação com falha, botões "⋯" (start_all, stop_all, suspend_all, backup_all, reboot, shutdown, wakeonlan), expiração do certificado, assinatura, atualização disponível e número de atualizações, entidade de atualização (`update`, nova versão do Proxmox VE), backup em andamento, tarefas com falha |
| **VM (QEMU)** e **contêiner (LXC)** | estado (detalhado se existir o "Status" bruto), nó atual, CPU, memória, disco, endereço IP, tempo de atividade, bloqueado, agente convidado, saúde, parcela do host (CPU / memória), botões start / shutdown / reboot / stop / snapshot e os do menu "⋯" (suspend, resume, hibernate, reset, backup, unlock) |
| **Armazenamento** (`Storage nó/nome`) | disco usado (%), armazenamento ativo |
| **Disco físico** (`Disk nó: modelo`) | saúde, temperatura, desgaste (ou vida restante), horas ligado, ciclos de energia, desligamentos inseguros |
| **Pool ZFS** (`ZFS nó: pool`) | estado, ocupação (%), tamanho, usado |
| **Proxmox Cluster** | CPU, memória, quórum, saúde e ocupação do Ceph, convidados sem backup, estado da HA (ativada / desativada), recursos HA em erro, gerenciador HA sem resposta, botões para ativar / desativar a HA |

O tipo de dispositivo é deduzido do nome e do modelo (`Node …`, `QEMU … (109)`, `LXC … (516)`, `Storage …`, `Disk …`, `ZFS …`). O número entre parênteses vira o VMID exibido.

> **Importante**: parte das entidades da integração fica **desabilitada por padrão** (memória, botões etc.). Se um medidor mostrar "–" ou faltarem botões, habilite a entidade: Configurações → Dispositivos e serviços → *Proxmox VE Custom* → o dispositivo → entidades desabilitadas → ⚙ → **Habilitar**, e depois recarregue a integração se necessário.

## Botões de ação

| Botão | Visível quando | Entidade usada |
|---|---|---|
| Iniciar | o convidado está parado | botão "Start" |
| Desligar | o convidado está em execução | botão "Shutdown" |
| Reiniciar | o convidado está em execução | botão "Reboot" |
| Parada forçada | o convidado está em execução e não há botão "Shutdown" | botão "Stop" |

**Desligar**, **Reiniciar** e **Parada forçada** exigem um **segundo clique** em até 4 segundos (o botão fica vermelho). **Iniciar** é executado na hora.

No lado do Proxmox, o usuário da integração precisa da permissão `VM.PowerMgmt`; sem ela, a integração não cria os botões.

### Menu "⋯"

As demais ações ficam em um menu "⋯", à direita dos botões de um convidado e no canto superior direito do bloco de um nó ou do cluster. O menu só oferece o que é possível no estado atual, e só se existir a entidade de botão correspondente (na integração **todas desabilitadas por padrão**). Só um menu fica aberto por vez; ele fecha após uma ação.

| Onde | Ação | Visível quando | Confirmação |
|---|---|---|---|
| Convidado | Retomar | o convidado está pausado ou hibernado | não |
| Convidado | Pausar, Redefinir | o convidado está em execução | sim |
| Convidado (VM) | Hibernar | a VM está em execução | sim |
| Convidado | Fazer backup agora | sempre | sim |
| Convidado | Desbloquear | o convidado está bloqueado | sim |
| Nó | Wake-on-LAN | o nó está offline | não |
| Nó | Iniciar / parar / pausar / fazer backup de todos os convidados, reiniciar o nó, desligar o nó | o nó está online | sim |
| Cluster | Ativar / desativar a HA | conforme o estado da HA | sim |

Para ocultar todos os botões e menus: `show_actions: false`.

> Seções e informações sem entidade correspondente (por exemplo, sem discos SMART ou sem agente convidado) simplesmente não aparecem.

## Solução de problemas

| Sintoma | Causa provável / solução |
|---|---|
| "Nenhuma entidade Proxmox encontrada" | A integração Proxmox VE Custom não está instalada, ou nenhum nó / convidado é monitorado nas opções dela. Só com a integração Proxmox VE nativa do Home Assistant, o cartão não encontra nada utilizável |
| O cartão não aparece no seletor de cartões | Recurso não adicionado, ou cache: verifique `/local/proxmox-card.js` (tipo módulo) e pressione Ctrl+F5 |
| Medidor de RAM ou disco em "–" | Entidade de memória / disco desabilitada por padrão: habilite-a (veja acima). Um contêiner parado informa o disco como "desconhecido" |
| Sem botões | Entidades `button.*` desabilitadas, ou falta a permissão `VM.PowerMgmt` no Proxmox. O editor visual avisa abaixo da opção "Botões de energia" ("6 de 6 convidados têm botões de energia…" ou "Nenhum botão de energia encontrado…") |
| Falta um convidado | Modelos (templates) nunca são monitorados; verifique também `node` e `show_stopped` |
| Nenhum IP exibido | Falta o sensor "IP address": requer o agente convidado (VM) ou `VM.Audit` (LXC) |
| Sensor reconhecido errado, informação faltando | No editor visual do cartão, clique em **Copiar diagnóstico** (no final), depois [abra uma issue](https://github.com/aubierr/ha-proxmox-card/issues/new/choose) e cole: ele lista o que o cartão reconheceu (dispositivos, funções, entidades ignoradas) e as versões. Ele contém os identificadores das suas entidades: revise antes de enviar |

## Desenvolvimento

O projeto é um único arquivo JavaScript sem etapa de build: [`dist/proxmox-card.js`](dist/proxmox-card.js).

Uma página de teste com um objeto `hass` simulado fica em [`test/`](test/index.html). Módulos ES não carregam via `file://`, então é preciso um pequeno servidor:

```bash
python -m http.server 8765
# depois abra http://localhost:8765/test/index.html
```

Parâmetros da página de teste: `?lang=en` (idioma), `?theme=dark`, `?w=560` (largura do cartão em px), `?single=1` (um único cartão), `?shot=1` (sem botão, para capturas de tela), `?cfg={…}` (JSON mesclado à configuração), `?guest=104` (cartão de um único convidado), `?calm=1` (sem alertas), `?legacy=1` (domínio antigo). Os ícones são carregados da internet (jsDelivr).

As capturas de tela do README (`docs/screenshots/`) são feitas a partir desta página com o Edge ou o Chrome em modo headless:

```bash
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=800,2057 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-light.png "http://localhost:8765/test/index.html?lang=en&single=1&w=760&shot=1"
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=800,2057 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-dark.png "http://localhost:8765/test/index.html?lang=en&single=1&w=760&shot=1&theme=dark"
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=500,1871 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-mobile.png "http://localhost:8765/test/index.html?lang=fr&single=1&w=460&shot=1&theme=dark&cfg=%7B%22node%22%3A%22pve%22%7D"
```

A altura da janela (`--window-size`) precisa acompanhar a do cartão: ajuste-a quando o cartão crescer.

A demonstração online é gerada a partir da mesma página: `node test/demo/build.mjs` grava `test/demo/out/` (a página com os dados simulados e os ícones embutidos, mais uma cópia do cartão), para publicar como página estática.

### Verificações automáticas

O workflow [`validate.yml`](.github/workflows/validate.yml) roda a cada push e toda semana:

- **HACS**: validação oficial do repositório ([hacs/action](https://github.com/hacs/action));
- **JavaScript**: verificação da sintaxe do módulo;
- **Traduções**: `node test/check-i18n.mjs` verifica se os 20 idiomas do cartão e do editor estão completos, incluindo as formas de plural ("1 failed task", "5 nieudanych zadań");
- **Funções auxiliares**: `node test/check-format.mjs` verifica a formatação de tamanhos, a velocidade de rede, a previsão de enchimento e a curva de rede;
- **DOM**: `node test/check-dom.mjs` verifica a atualização no lugar do cartão (só o que muda é alterado, o conteúdo dos ícones é preservado);
- **Entidades**: `node test/check-roles.mjs` verifica a função atribuída a cada entidade da integração (120 chaves de tradução). Se a integração adicionar ou renomear uma entidade, adicione-a à tabela do teste;
- **Versão**: `node test/check-version.mjs` verifica se o cartão (`VERSION`), a primeira entrada do changelog e, em uma tag, a própria tag anunciam a mesma versão.

### Publicar uma versão

1. Atualize `VERSION` em [`dist/proxmox-card.js`](dist/proxmox-card.js) e adicione a entrada `## x.y.z` no topo do [`CHANGELOG.md`](CHANGELOG.md).
2. Faça push para `main` e depois faça push da tag: `git tag vx.y.z && git push origin vx.y.z`.
3. O workflow [`release.yml`](.github/workflows/release.yml) roda as verificações de novo e publica a release do GitHub com as notas dessa versão tiradas do changelog; o HACS passa a oferecê-la em seguida.

O changelog é escrito em francês.

## Agradecimentos

- [dougiteixeira/proxmoxve](https://github.com/dougiteixeira/proxmoxve) pela integração Proxmox VE.

## Licença

[MIT](LICENSE)
