# ha-proxmox-card

[English](README.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Nederlands](README.nl.md) | [Polski](README.pl.md) | [Italiano](README.it.md) | [Español](README.es.md) | [Svenska](README.sv.md) | [Dansk](README.da.md) | [Norsk](README.nb.md) | **Português** | [Português (Brasil)](README.pt-BR.md) | [Čeština](README.cs.md) | [Русский](README.ru.md) | [Українська](README.uk.md) | [简体中文](README.zh-Hans.md)

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://hacs.xyz)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Validate](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml)

Um cartão Lovelace para o Home Assistant que mostra a sua infraestrutura **Proxmox VE**: nós, máquinas virtuais (QEMU) e contentores (LXC), com indicadores de CPU / RAM / disco e botões de ação.

Baseia-se na integração [**Proxmox VE Custom**](https://github.com/dougiteixeira/proxmoxve) de dougiteixeira (domínio `proxmoxve_custom` desde a 6.0): JavaScript puro, sem dependências (sem Mushroom, card-mod nem button-card), tema claro / escuro automático.

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin) **Abrir o cartão no HACS**

<p align="center">
  <img src="docs/screenshots/card-light.png" width="48%" alt="Cartão Proxmox, tema claro">
  <img src="docs/screenshots/card-dark.png" width="48%" alt="Cartão Proxmox, tema escuro">
</p>
<p align="center">
  <img src="docs/screenshots/card-mobile.png" width="300" alt="Cartão Proxmox num ecrã estreito (telemóvel), em francês">
</p>

## Índice

- [Funcionalidades](#funcionalidades)
- [Requisitos](#requisitos)
- [Instalação](#instalação)
- [Configuração](#configuração)
- [Histórico, cópia de segurança e cluster](#histórico-cópia-de-segurança-e-cluster)
- [Tamanhos, pressão e snapshots](#tamanhos-pressão-e-snapshots)
- [Rede de entrada e saída](#rede-de-entrada-e-saída)
- [ZFS, Ceph, cópias de segurança, certificado, subscrição, replicação e HA](#zfs-ceph-cópias-de-segurança-certificado-subscrição-replicação-e-ha)
- [Cópias de segurança](#cópias-de-segurança)
- [Filtrar e renomear convidados](#filtrar-e-renomear-convidados)
- [Cartão de um único convidado](#cartão-de-um-único-convidado)
- [Limiares dos indicadores](#limiares-dos-indicadores)
- [Cores e temas](#cores-e-temas)
- [Que entidades são usadas?](#que-entidades-são-usadas)
- [Botões de ação](#botões-de-ação)
- [Resolução de problemas](#resolução-de-problemas)
- [Desenvolvimento](#desenvolvimento)
- [Licença](#licença)

## Funcionalidades

- **Deteção automática**: não é preciso listar entidades, o cartão encontra todas as entidades da integração `proxmoxve_custom` (ou `proxmoxve` antes da versão 6.0 da integração).
- **Cabeçalho de resumo**: nós online, máquinas virtuais e contentores em execução (pastilha laranja ou vermelha quando um nó está offline).
- **Resumo do cluster**: a partir de 2 nós, um mosaico «Cluster» (CPU e RAM totais, nós online, perda de quórum destacada).
- **Alertas**: pastilhas por baixo do cabeçalho, apenas quando se aplicam: atualizações disponíveis, cópia de segurança em curso, tarefas falhadas, armazenamento inativo, disco avariado, pool ZFS degradado, aviso ou erro do Ceph, convidados sem cópia de segurança, certificado a expirar, subscrição inválida, armazenamento a encher, convidados com um snapshot antigo. Ao passar o rato, uma pastilha mostra os detalhes (tarefas falhadas recentes, verificações do Ceph em falha, emissor do certificado, vencimento da subscrição…); um clique abre a entidade correspondente.
- **Mosaicos dos nós**: estado, tempo de atividade, anéis de CPU / RAM / disco, curvas de histórico de CPU e RAM (24 h por predefinição, lidas do histórico do Home Assistant), barra de swap, e depois uma faixa com a carga do sistema (1 min, mais 5 / 15 min se esses sensores estiverem ativados), o IO delay (laranja / vermelho conforme `thresholds.io`), a temperatura da CPU (sensores de hardware, `thresholds.cpu_temperature`) e a data da última cópia de segurança (a vermelho se falhou); a versão do Proxmox é uma pastilha junto ao nome do nó, com a nova versão quando existe.
- **Lista de convidados** (VM e LXC): estado, nome, ID, nó (num cluster), endereço IP, tempo de atividade, indicadores de CPU / RAM / disco, parte usada do anfitrião («3,9 % do anfitrião») e insígnias (bloqueado, agente convidado sem resposta, problema reportado, replicação falhada).
- **Tamanhos reais**: espaço livre e total dos armazenamentos, memória e disco usados / totais dos nós e convidados (mostrados ou ao passar o rato).
- **Pressão**: insígnia laranja ou vermelha num convidado cuja CPU, memória ou IO estão saturadas (medidas PSI do Proxmox).
- **Snapshots**: número de snapshots de cada convidado e um botão para criar um (com confirmação); o número fica laranja ou vermelho quando o snapshot mais antigo está há demasiado tempo (`thresholds.snapshot_age`), com uma pastilha de alerta.
- **Detalhes ao passar o rato**: nós offline na pastilha «online», todos os endereços IP de um convidado por interface, o número de vCPU no indicador de CPU, a subscrição do nó na pastilha da versão, o modo do recurso HA na pastilha HA.
- **Rede por convidado**: débito de entrada e saída (ou o total desde o arranque) por baixo de cada convidado em execução, em bytes ou bits por segundo.
- **Ordenação dos convidados**: na configuração (critério, sentido, agrupamento VM / LXC e ordem dos grupos) e com botões no cartão (Tipo e Nó para agrupar, depois ID / Nome / Estado / CPU / RAM; CPU e RAM põem primeiro os mais carregados; um segundo clique no critério ativo inverte o sentido). A escolha feita com os botões mantém-se até recarregar a página.
- **Secções recolhíveis**: um clique no título de uma secção recolhe-a (memorizado no navegador); `collapsed` define o estado predefinido.
- **Disposição**: convidados e discos passam a 2 colunas quando o cartão é largo (`guest_columns`), cor de destaque configurável (`accent`), ordem das secções configurável (`section_order`).
- **Cópias de segurança**: data, duração e resultado da última cópia de segurança de cada nó, alerta quando fica demasiado antiga (o agendamento pode ter parado), cópia em curso com os seus convidados e duração (insígnia animada nesses convidados), uma secção «Cópias de segurança» e cópias lançadas a partir do cartão no armazenamento à sua escolha (ver [Cópias de segurança](#cópias-de-segurança)).
- **Previsão de enchimento**: a partir dos últimos 7 dias de histórico, cada armazenamento, pool ZFS e Ceph que está a encher mostra «cheio em ~23 d», com uma pastilha de alerta quando a data se aproxima.
- **Pesquisa e filtro «Problemas»**: a partir de 6 convidados, um campo de pesquisa (nome ou ID) e um botão que mantém apenas os convidados com um alerta.
- **Detalhes de um convidado**: a seta junto ao nome expande as suas curvas de CPU, RAM e rede (entrada / saída, com o pico do período) e os seus alertas em linguagem simples.
- **Cartão de um único convidado** (`custom:proxmox-guest-card`): o mosaico de uma VM ou de um contentor, para colocar em qualquer lado (ver abaixo).
- **Modo compacto** (`compact`): barras em vez de anéis, sem curvas, para painéis pequenos.
- **Acessível pelo teclado**: mosaicos e pastilhas alcançáveis com Tab e abertos com Enter; os botões com ícone têm um nome para os leitores de ecrã.
- **Leve**: o cartão só se atualiza quando muda um dos valores mostrados, não a cada evento da casa; a classificação das entidades mantém-se até o registo mudar.
- **Temas**: cores configuráveis a partir de um tema do Home Assistant (ver [Cores e temas](#cores-e-temas)).
- **Filtros**: mostrar apenas alguns convidados (`include`) ou ocultar outros (`exclude`), renomeá-los e mudar o seu ícone (`guests`).
- **Armazenamentos**: ocupação de cada armazenamento (local, LVM, partilhas…) e um indicador ativo / inativo, além dos **pools ZFS** (estado `ONLINE`, `DEGRADED`…) e do **Ceph** (saúde e ocupação do cluster).
- **Discos físicos**: saúde SMART, temperatura, desgaste, horas de funcionamento, ciclos de ligação (↻) e encerramentos inseguros (⚡).
- **Indicadores coloridos** (anéis para os nós, barras em degradê no resto): verde, laranja, vermelho conforme limiares configuráveis.
- **Botões de ação**: iniciar, encerrar, reiniciar, com um segundo clique para confirmar as ações arriscadas; um menu «⋯» para as outras ações dos convidados (pausar, retomar, hibernar, repor, fazer cópia de segurança, desbloquear), dos nós (iniciar / parar / pausar / copiar todos os convidados, reiniciar, encerrar, Wake-on-LAN) e do cluster (ativar / desativar HA).
- **Janela de detalhes**: um clique num nó ou convidado abre a janela de mais informações da sua entidade, ou outra ação com `tap_action` (ir para um painel, abrir um URL…). Os menus «⋯» fecham com Esc ou com um clique fora.
- **Responsivo**: a disposição acompanha a largura do cartão (container queries); num cartão estreito os indicadores dos convidados passam para baixo do nome e as pastilhas do cabeçalho ficam ocultas.
- **Editor visual** com ajudas (quantos convidados têm botões, quantos armazenamentos e discos foram encontrados, que entidades ativar) e um botão **Copiar diagnóstico**; o editor e o cartão estão traduzidos em **20 idiomas** (inglês, francês, alemão, espanhol, italiano, português, neerlandês, polaco, checo, sueco, dinamarquês, norueguês, finlandês, russo, ucraniano, turco, romeno, húngaro, japonês, chinês), escolhidos automaticamente conforme o Home Assistant.
- Respeita `prefers-reduced-motion`.

## Requisitos

- Um Home Assistant recente (2024.x ou posterior; o cartão lê o registo de entidades e dispositivos exposto à interface).
- A integração [Proxmox VE Custom](https://github.com/dougiteixeira/proxmoxve) instalada e configurada, de preferência a versão 6.0 ou posterior ([adicioná-la ao HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=dougiteixeira&repository=proxmoxve&category=integration)). O cartão não funciona com a integração Proxmox VE incluída no Home Assistant.

### Integração 6.0: mudança de domínio

Desde a versão 6.0 a integração chama-se **Proxmox VE Custom** e o seu domínio passou de `proxmoxve` para `proxmoxve_custom` (para coexistir com a integração Proxmox VE incluída no Home Assistant, que usa `proxmoxve`). O cartão acompanha a mudança sozinho:

- se existirem entidades `proxmoxve_custom`, o cartão usa apenas essas e ignora as da integração incluída, mesmo que ambas estejam instaladas;
- caso contrário, lê as entidades `proxmoxve` (integração 5.x, ainda não migrada).

Não há nada a mudar na configuração do cartão. A migração da própria integração está descrita nas suas [notas da versão 6.0](https://github.com/dougiteixeira/proxmoxve/releases/tag/6.0.1) (cópia de segurança, versão de transição 6.0.0b0 e depois reinstalação).

## Instalação

### Com o HACS (recomendado)

O cartão está no catálogo predefinido do HACS, não é preciso adicionar nenhum repositório:

1. Abra o **HACS** e pesquise **Proxmox Card**.
2. Abra-o e clique em **Transferir**.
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
2. Definições → Painéis → ⋮ → **Recursos** → **Adicionar recurso**:
   - URL: `/local/proxmox-card.js`
   - Tipo: **Módulo JavaScript**
3. Recarregue o navegador.

## Configuração

Adicione o cartão a partir do editor visual («Proxmox Card») ou em YAML:

```yaml
type: custom:proxmox-card
title: Proxmox
```

Exemplo completo:

```yaml
type: custom:proxmox-card
title: Homelab
node: pve                # manter apenas os dispositivos cujo nome contém "pve"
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
group_by_type: false     # true = primeiro as VM, depois os LXC (ou o inverso com type_order)
group_by_node: false     # true = convidados agrupados por nó (clusters)
type_order: vm_first     # vm_first | lxc_first
show_cluster: true       # resumo do cluster a partir de 2 nós
show_history: true       # curvas de histórico de CPU / RAM dos nós
history_hours: 24        # período: 6, 12, 24, 48 ou 72
show_backup: true        # data da última cópia de segurança
show_network: true       # rede de entrada / saída de cada convidado
show_sizes: true         # tamanhos (livre / total, usado / total)
show_pressure: true      # insígnia de pressão de CPU / memória / IO
show_snapshots: true     # número de snapshots e botão "criar"
show_host_share: true    # parte do anfitrião usada por cada convidado
show_temperature: true   # temperatura da CPU dos nós (sensores de hardware)
show_forecast: true      # previsão de enchimento dos armazenamentos
show_filter_bar: true    # pesquisa e filtro "Problemas" (a partir de 6 convidados)
compact: false           # modo compacto
show_backup_section: true   # secção "Cópias de segurança"
backup:                  # cópias de segurança lançadas a partir do cartão (menus "⋯")
  storage: pbs           # ID do armazenamento Proxmox
  mode: snapshot         # snapshot | suspend | stop
network_mode: rate       # rate (por segundo) | total (desde o arranque)
network_unit: bytes      # bytes (kB/s, MB/s…) | bits (kbit/s, Mbit/s…)
guest_columns: auto      # auto (2 colunas se largo) | 1 | 2
collapsed: [disks]       # secções recolhidas por predefinição: nodes, guests, storage, disks
section_order: [guests, nodes]   # estas secções primeiro, as outras depois
tap_action:              # ação ao clicar num mosaico (predefinição: a janela da entidade)
  action: navigate
  navigation_path: /dashboard-proxmox
accent: "#1e88e5"         # cor de destaque (qualquer cor CSS)
exclude: [openwrt, "120"]   # ocultar estes convidados (ID ou nome)
# include: [100, docker]    # ou mostrar apenas estes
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
  forecast:    { warning: 30, critical: 7 }    # dias até um armazenamento ficar cheio
  backup_age:  { warning: 26, critical: 50 }   # horas desde a última cópia de segurança de um nó
  snapshot_age: { warning: 14, critical: 30 }  # dias desde o snapshot mais antigo de um convidado
```

| Opção | Tipo | Predefinição | Descrição |
|---|---|---|---|
| `title` | texto | `Proxmox` | Título do cartão |
| `node` | texto | *(vazio)* | Filtro: mantém apenas os nós, VM e contentores cujo nome de dispositivo (ou do dispositivo pai) contém este texto, sem distinguir maiúsculas |
| `show_nodes` | booleano | `true` | Mostrar os mosaicos dos nós |
| `show_qemu` | booleano | `true` | Mostrar as máquinas virtuais |
| `show_lxc` | booleano | `true` | Mostrar os contentores LXC |
| `show_stopped` | booleano | `true` | Mostrar também os convidados parados (esbatidos) |
| `show_actions` | booleano | `true` | Mostrar os botões de ação |
| `show_ip` | booleano | `true` | Mostrar o endereço IP do convidado |
| `show_uptime` | booleano | `true` | Mostrar o tempo de atividade dos convidados em execução |
| `show_badges` | booleano | `true` | Insígnias dos convidados: bloqueado, agente convidado sem resposta, problema reportado |
| `show_alerts` | booleano | `true` | Pastilhas de alerta (atualizações, cópia de segurança, tarefas falhadas, armazenamento inativo, disco avariado, ZFS, Ceph, convidados sem cópia, certificado, subscrição, previsão) |
| `show_storage` | booleano | `true` | Secção de armazenamentos (com pools ZFS e Ceph) |
| `show_disks` | booleano | `true` | Secção de discos físicos (SMART) |
| `show_swap` | booleano | `true` | Indicador de swap nos nós |
| `show_load` | booleano | `true` | Carga do sistema e IO delay nos nós |
| `show_version` | booleano | `true` | Versão do Proxmox VE nos nós, com a nova versão se existir («PVE 9.2.26 → 9.2.27») |
| `show_sort` | booleano | `true` | Botões de ordenação no cabeçalho da secção de convidados |
| `sort` | texto | `id` | Ordenação dos convidados: `id`, `name`, `status` (em execução primeiro), `cpu` ou `mem` (os mais carregados primeiro, os parados no fim) |
| `sort_dir` | texto | `asc` | Sentido: `asc` (crescente, de cima para baixo ↓) ou `desc` (decrescente ↑) |
| `group_by_node` | booleano | `false` | Agrupar os convidados por nó, com um cabeçalho por nó (clusters a partir de 2 nós). Sem agrupamento, o nó aparece na linha de detalhe de cada convidado |
| `group_by_type` | booleano | `false` | Agrupar VM e contentores LXC; a ordenação aplica-se dentro de cada grupo |
| `type_order` | texto | `vm_first` | Ordem dos grupos: `vm_first` (primeiro as VM, depois os LXC) ou `lxc_first` |
| `show_cluster` | booleano | `true` | Mosaico de resumo do cluster (a partir de 2 nós) |
| `show_history` | booleano | `true` | Curvas de histórico de CPU e RAM nos nós (e nos detalhes de um convidado) |
| `history_hours` | número | `24` | Período das curvas em horas: `6`, `12`, `24`, `48` ou `72` |
| `show_backup` | booleano | `true` | Data da última cópia de segurança do nó (entidade «Last backup», desativada por predefinição na integração) |
| `show_network` | booleano | `true` | Rede de entrada e saída por baixo de cada convidado em execução (entidades «Network in / out», desativadas por predefinição) |
| `network_mode` | texto | `rate` | `rate`: débito por segundo, calculado pelo cartão; `total`: volume desde o arranque do convidado |
| `network_unit` | texto | `bytes` | Unidade do débito: `bytes` (kB/s, MB/s…) ou `bits` (kbit/s, Mbit/s…) |
| `show_sizes` | booleano | `true` | Tamanhos reais: «660 GB livres / 2,00 TB» nos armazenamentos, «19,5 / 32 GB» por baixo dos indicadores dos nós e convidados |
| `show_pressure` | booleano | `true` | Insígnia de pressão (CPU, memória ou IO) nos convidados acima de `thresholds.pressure` |
| `show_snapshots` | booleano | `true` | Número de snapshots do convidado e botão «Criar snapshot» (segundo clique para confirmar); idade do snapshot mais antigo e alerta conforme `thresholds.snapshot_age` |
| `show_forecast` | booleano | `true` | Previsão de enchimento dos armazenamentos, pools ZFS e Ceph: declive da ocupação em 7 dias de histórico, mostrada se o armazenamento ficasse cheio em menos de um ano. Pastilha de alerta conforme `thresholds.forecast` |
| `show_filter_bar` | booleano | `true` | Campo de pesquisa (nome ou ID) e botão «Problemas» por cima dos convidados, a partir de 6 convidados. Esc limpa a pesquisa |
| `show_backup_section` | booleano | `true` | Secção «Cópias de segurança»: última tarefa de cada nó, tarefa em curso, convidados sem cópia (requer `show_backup`) |
| `backup` | objeto | *(vazio)* | `storage` (ID do armazenamento Proxmox) e `mode` (`snapshot`, `suspend`, `stop`): «Fazer cópia agora» e «Cópia de todos os convidados» usam então a ação `proxmoxve_custom.backup` da integração nesse armazenamento, ver [Cópias de segurança](#cópias-de-segurança) |
| `compact` | booleano | `false` | Modo compacto: barras em vez de anéis nos nós, sem curvas nem linhas secundárias (rede, tamanhos, parte do anfitrião) |
| `show_temperature` | booleano | `true` | Temperatura da CPU do nó na faixa carga / IO delay; os outros sensores de temperatura ao passar o rato. Requer os sensores de hardware da integração (PVE-mods e lm-sensors no anfitrião) |
| `show_host_share` | booleano | `true` | Parte da CPU e da RAM do anfitrião usada por cada convidado, por baixo dos seus indicadores (entidades «CPU used of host» e «Memory used of host», desativadas por predefinição) |
| `guest_columns` | texto | `auto` | Colunas das listas de convidados e discos: `auto` (2 colunas quando o cartão tem pelo menos 900 px de largura), `1` ou `2` |
| `collapsed` | lista | *(vazio)* | Secções recolhidas por predefinição: `nodes`, `guests`, `storage`, `disks` |
| `section_order` | lista | *(vazio)* | Ordem das secções: as indicadas primeiro, as outras depois na ordem predefinida (nós, convidados, armazenamentos, discos). Use as opções `show_*` para ocultar uma secção |
| `tap_action` | ação | janela da entidade | Ação ao clicar num mosaico (nó, convidado, armazenamento, disco): uma ação padrão do Home Assistant (`navigate`, `url`, `perform-action`, `none`…). As pastilhas (alertas, versão, HA) abrem sempre a sua entidade |
| `accent` | texto ou RGB | laranja Proxmox | Cor de destaque: uma cor CSS (`"#1e88e5"`, `teal`…) ou a lista `[r, g, b]` do seletor de cor |
| `include` | lista | *(vazio)* | Mostrar apenas estes convidados (ID ou nome). Vazio = todos |
| `exclude` | lista | *(vazio)* | Ocultar estes convidados (ID ou nome) |
| `guests` | objeto | *(vazio)* | Nome (`name`) e ícone (`icon`) personalizados por convidado, ver abaixo; também no editor visual («Nomes e ícones dos convidados») |
| `thresholds` | objeto | ver abaixo | Limiares `warning` / `critical` por indicador, também no editor visual («Limiares») |
| `language` | texto | `auto` | `auto` (idioma do Home Assistant) ou um código: `en`, `fr`, `de`, `es`, `it`, `pt`, `nl`, `pl`, `cs`, `sv`, `da`, `nb`, `fi`, `ru`, `uk`, `tr`, `ro`, `hu`, `ja`, `zh` |

## Histórico, cópia de segurança e cluster

- **Curvas de histórico**: o cartão consulta o histórico do Home Assistant (*recorder*) para as entidades de CPU e RAM de cada nó e atualiza-o a cada 5 minutos. Se essas entidades estiverem excluídas do recorder, as curvas não aparecem; `show_history: false` remove-as.
- **Última cópia de segurança**: vem da entidade «Last backup» do nó, **desativada por predefinição** na integração (Definições → Dispositivos e Serviços → o nó → entidades desativadas). Ative também «Backup status» para ser avisado em caso de erro. O editor indica quando a entidade falta.
- **Cluster**: o mosaico aparece quando o cluster tem pelo menos 2 nós, a partir das entidades do dispositivo «Proxmox Cluster»; uma perda de quórum é destacada.

## Tamanhos, pressão e snapshots

Estes dados vêm de entidades que a integração **desativa por predefinição** (Definições → Dispositivos e Serviços → o dispositivo → entidades desativadas). O editor indica por baixo de cada opção quando faltam.

| Informação | Entidades a ativar | Notas |
|---|---|---|
| Espaço livre e total de um **armazenamento** | «Disk total» e «Disk free» do armazenamento | Sem elas, apenas a percentagem. Um armazenamento partilhado tem um ícone, um armazenamento desativado no Proxmox fica esbatido |
| Memória e disco de um **nó ou convidado** | «Memory used» + «Memory free» (ou «Memory total»), «Disk total» | O total em falta é deduzido dos outros valores |
| **Pressão** de um convidado | «CPU pressure», «IO pressure», «Memory pressure» | Proxmox 9 ou posterior. A parte do tempo em que as tarefas esperaram por CPU, IO ou memória: um convidado pode estar saturado com a CPU a 20 % |
| **Snapshots** | «Snapshots» (número, **desativada por predefinição** na integração) e «Create snapshot» (botão) | O botão pede confirmação e depende de `show_actions`. Com a integração 6.0.5 ou posterior, a idade do snapshot mais antigo aparece ao passar o rato; laranja ao fim de 14 dias, vermelho ao fim de 30 (`thresholds.snapshot_age`), com uma pastilha «convidados com snapshots antigos» |

Uma insígnia de **escudo** num convidado indica que é gerido pela alta disponibilidade («HA managed»). Uma pastilha vermelha «armazenamento quase cheio» aparece no topo do cartão quando um armazenamento ultrapassa `thresholds.disk.critical` (90 % por predefinição).

## Rede de entrada e saída

A integração expõe para cada VM e contentor dois sensores, **«Network in»** e **«Network out»**. Estão **desativados por predefinição** (Definições → Dispositivos e Serviços → o convidado → entidades desativadas) e são **contadores acumulados de bytes**, não velocidades.

- No modo `rate` (predefinido), o cartão calcula o débito entre duas leituras sucessivas. Ao carregar, lê as últimas medidas do histórico do Home Assistant para mostrar logo uma velocidade; sem histórico, a velocidade aparece após duas consultas da integração. Um contador que recua (convidado reiniciado) mostra «–» uma vez.
- No modo `total`, mostra o volume desde o arranque do convidado (por exemplo «12,0 GB»).
- `network_unit: bits` converte as velocidades em bits por segundo (útil para comparar com a velocidade de uma ligação).
- A linha só aparece por baixo dos convidados em execução com os sensores ativados; o editor indica quando nenhum convidado os tem. `show_network: false` remove-a.
- Nos detalhes de um convidado (seta junto ao nome), duas curvas mostram o débito de entrada e saída durante `history_hours`, com o pico do período.

## ZFS, Ceph, cópias de segurança, certificado, subscrição, replicação e HA

| Informação | Entidade da integração | Apresentação |
|---|---|---|
| **Pools ZFS** | Dispositivo «ZFS nó: pool» (estado e ocupação, ativadas por predefinição) | Mosaico na secção de armazenamentos, contorno vermelho e estado (`DEGRADED`, `FAULTED`…) quando o pool não está `ONLINE`; pastilha «pool ZFS degradado» |
| **Ceph** | «Ceph health» e «Ceph used percentage» (+ «Ceph used» / «Ceph total» para os tamanhos) do cluster, **desativadas por predefinição** | Mosaico «Ceph» na secção de armazenamentos; pastilha laranja (aviso) ou vermelha (erro) |
| **Convidados sem cópia de segurança** | «Guests without backup» do cluster (requer os dados opcionais de gestão do cluster da integração) | Pastilha «2 convidados sem cópia de segurança» (lista ao passar o rato) e uma insígnia em cada convidado afetado; `include` / `exclude` aplicam-se, `show_backup: false` remove ambas |
| **Certificado** | «Certificate expires» do nó, **desativada por predefinição** | Pastilha laranja 30 dias antes de expirar, vermelha a partir de 7 dias ou depois de expirar (`thresholds.certificate`) |
| **Subscrição** | «Subscription» do nó, **desativada por predefinição** | Pastilha vermelha quando a subscrição expirou, é inválida ou está suspensa (nada sem subscrição) |
| **Replicação** | «Replication failing» do nó, **desativada por predefinição** | Pastilha vermelha «replicação falhada» (tarefas e erro ao passar o rato) e uma insígnia no convidado afetado |
| **Alta disponibilidade** | «HA armed state», «HA resources in error», «CRM master stale» do cluster (dados opcionais de gestão do cluster) | Pastilha quando a HA está desativada, quando há recursos em erro ou quando o gestor deixou de responder; estado da HA no mosaico do cluster |

O prefixo «nó ·» é acrescentado às pastilhas de certificado, subscrição e replicação quando há vários nós. As pastilhas dependem de `show_alerts`, os mosaicos de `show_storage`.

## Cópias de segurança

A integração reporta para cada nó a **última tarefa de cópia de segurança concluída** (entidades «Last backup», «Backup status» e «Backup duration», **desativadas por predefinição**) e a **tarefa em curso** («Backup running», ativada por predefinição). O cartão usa-as assim:

| O quê | Apresentação |
|---|---|
| Última tarefa | Na faixa do nó: «Última cópia · 14 min · OK»; ao passar o rato, o veredicto do Proxmox, os convidados da tarefa e o utilizador. A vermelho quando a tarefa falhou |
| Tarefa falhada | Pastilha vermelha «nó · cópia de segurança falhada (job errors)» |
| Última tarefa demasiado antiga | Pastilha laranja ao fim de 26 h, vermelha ao fim de 50 h («última cópia há 3 d 2 h», `thresholds.backup_age`): um agendamento que parou em silêncio torna-se visível |
| Tarefa em curso | Pastilha «cópia de segurança em curso · 3 convidados · 12 min» e uma insígnia animada em cada convidado a ser copiado |
| Convidados não abrangidos por nenhuma tarefa | Pastilha e insígnia «2 convidados sem cópia de segurança» (dados opcionais de gestão do cluster da integração) |
| Secção «Cópias de segurança» | Uma linha por nó (idade, duração, convidados, veredicto ou tarefa em curso) e a lista dos convidados sem cópia. A sua posição define-se com `section_order`; `show_backup_section: false` remove-a |

### Lançar uma cópia de segurança a partir do cartão

Os botões «Back up now» e «Back up all» da integração só funcionam se tiver sido escolhido um armazenamento de cópias nas opções da integração. Com a opção `backup` do cartão, os menus «⋯» lançam eles próprios a cópia com a ação `proxmoxve_custom.backup` da integração, no armazenamento à sua escolha:

```yaml
backup:
  storage: pbs        # ID do armazenamento Proxmox (Datacenter → Storage)
  mode: snapshot      # snapshot (predefinido, sem interrupção) | suspend | stop
```

Uma tarefa que já está em curso não é lançada de novo (`skip_if_running`). Uma mensagem no topo do cartão diz se o Proxmox aceitou a cópia ou porque a recusou (permissão em falta, armazenamento desconhecido…). O utilizador da integração precisa de `VM.Backup` nos convidados e de `Datastore.AllocateSpace` no armazenamento. Também no editor visual («Cópias de segurança lançadas a partir do cartão»).

> A integração só conhece a **última** tarefa de cada nó, sem data por convidado: um convidado que não estava nessa tarefa não tem uma data fiável, por isso o cartão prefere não mostrar nenhuma a mostrar uma errada.

## Filtrar e renomear convidados

```yaml
type: custom:proxmox-card
exclude:
  - openwrt        # por nome (ou parte do nome)
  - "120"          # por ID
guests:
  "104":           # chave = ID ou nome exato
    name: Router
    icon: mdi:router-wireless
  docker:
    icon: mdi:docker
```

- Um valor **numérico** corresponde ao ID exato; um **texto** corresponde ao nome exato ou a uma parte do nome (sem distinguir maiúsculas).
- `include` e `exclude` aplicam-se em todo o lado: lista, contadores do cabeçalho e ordenação. Se ambos estiverem definidos, prevalece `exclude`.
- `include` e `exclude` também estão no editor visual («Filtros»). Os nomes e ícones (`guests`) estão na secção «Nomes e ícones dos convidados» do editor (uma linha por convidado encontrado, chave = ID), ou em YAML.
- A ordenação por nome usa o nome apresentado, ou seja, o personalizado.

## Cartão de um único convidado

Para mostrar uma só VM ou um só contentor noutro sítio de um painel, adicione «Proxmox Guest Card» a partir do seletor de cartões, ou em YAML:

```yaml
type: custom:proxmox-guest-card
guest: 104            # ID ou nome do convidado
show_details: true    # curvas de CPU / RAM / rede e alertas expandidos (predefinição)
```

É o mesmo mosaico do cartão principal (indicadores, rede, insígnias, botões e menu «⋯»), sem cabeçalho nem secções. Aplicam-se as opções de apresentação do cartão principal (`show_actions`, `show_history`, `show_network`, `show_ip`, `show_badges`, `show_snapshots`, `show_host_share`, `tap_action`, `thresholds`, `language`…), e o editor visual lista os convidados encontrados.

## Limiares dos indicadores

| Indicador | Laranja a partir de | Vermelho a partir de |
|---|---|---|
| `cpu` | 70 % | 90 % |
| `memory` | 80 % | 95 % |
| `disk` (nós, convidados, armazenamentos) | 80 % | 90 % |
| `temperature` (discos físicos) | 55 °C | 70 °C |
| `wear` (desgaste dos discos) | 70 % | 90 % |
| `io` (IO delay do nó) | 5 % | 15 % |
| `pressure` (pressão do convidado, em %) | 10 % | 30 % |
| `cpu_temperature` (temperatura da CPU do nó) | 75 °C | 90 °C |
| `forecast` (dias até um armazenamento ficar cheio ao ritmo dos últimos 7 dias; menos = pior) | 30 dias | 7 dias |
| `backup_age` (horas desde a última cópia de segurança concluída de um nó) | 26 h | 50 h |
| `snapshot_age` (dias desde que o snapshot mais antigo de um convidado foi criado) | 14 dias | 30 dias |
| `certificate` (dias até o certificado de um nó expirar; menos = pior) | 30 dias | 7 dias (também vermelho depois de expirar) |

Pode substituir apenas alguns valores; os outros mantêm a predefinição.

## Cores e temas

O cartão usa as cores do tema do Home Assistant (`--success-color`, `--warning-color`, `--error-color`…). Um tema também as pode definir apenas para este cartão:

```yaml
# num tema (themes.yaml)
o_meu_tema:
  proxmox-card-accent: "#1e88e5"     # cor de destaque (a opção accent: do cartão tem prioridade)
  proxmox-card-ok: "#2e7d32"         # verde: online, indicadores normais
  proxmox-card-warning: "#f9a825"    # laranja
  proxmox-card-critical: "#c62828"   # vermelho
  proxmox-card-off: "#9e9e9e"        # parado, desconhecido
  proxmox-card-tile: "rgba(127,127,127,.08)"   # fundo dos mosaicos
  proxmox-card-line: "rgba(127,127,127,.15)"   # linhas e contornos
```

Num tema, cada nome torna-se a variável CSS `--proxmox-card-…`. Sem tema, também pode definir estas variáveis com o card-mod, mas não é necessário.

## Que entidades são usadas?

O cartão percorre as entidades cuja plataforma é `proxmoxve_custom`, agrupa-as por dispositivo e depois reconhece a sua função pela chave de tradução ou pelo identificador:

| Dispositivo | Funções lidas |
|---|---|
| **Nó** | estado, CPU, memória (% ou usada / total), disco (% ou usado / total), swap, tempo de atividade, carga 1 / 5 / 15 min, IO delay, temperaturas (sensores de hardware, sem chave de tradução), versão, replicação falhada, botões «⋯» (start_all, stop_all, suspend_all, backup_all, reboot, shutdown, wakeonlan), expiração do certificado, subscrição, atualização disponível e número de atualizações, entidade de atualização (`update`, nova versão do Proxmox VE), cópia de segurança em curso, tarefas falhadas |
| **VM (QEMU)** e **contentor (LXC)** | estado (detalhado se existir o «Status» em bruto), nó atual, CPU, memória, disco, endereço IP, tempo de atividade, bloqueado, agente convidado, saúde, parte do anfitrião (CPU / memória), botões start / shutdown / reboot / stop / snapshot e os do menu «⋯» (suspend, resume, hibernate, reset, backup, unlock) |
| **Armazenamento** (`Storage nó/nome`) | disco usado (%), armazenamento ativo |
| **Disco físico** (`Disk nó: modelo`) | saúde, temperatura, desgaste (ou vida restante), horas de funcionamento, ciclos de ligação, encerramentos inseguros |
| **Pool ZFS** (`ZFS nó: pool`) | estado, ocupação (%), tamanho, usado |
| **Proxmox Cluster** | CPU, memória, quórum, saúde e ocupação do Ceph, convidados sem cópia de segurança, estado da HA (ativada / desativada), recursos HA em erro, gestor HA sem resposta, botões para ativar / desativar a HA |

O tipo de dispositivo é deduzido do nome e do modelo (`Node …`, `QEMU … (109)`, `LXC … (516)`, `Storage …`, `Disk …`, `ZFS …`). O número entre parênteses torna-se o VMID apresentado.

> **Importante**: uma parte das entidades da integração está **desativada por predefinição** (memória, botões, etc.). Se um indicador mostrar «–» ou faltarem botões, ative a entidade: Definições → Dispositivos e Serviços → *Proxmox VE Custom* → o dispositivo → entidades desativadas → ⚙ → **Ativar**, e depois recarregue a integração se necessário.

## Botões de ação

| Botão | Visível quando | Entidade usada |
|---|---|---|
| Iniciar | o convidado está parado | botão «Start» |
| Encerrar | o convidado está em execução | botão «Shutdown» |
| Reiniciar | o convidado está em execução | botão «Reboot» |
| Paragem forçada | o convidado está em execução e não há botão «Shutdown» | botão «Stop» |

**Encerrar**, **Reiniciar** e **Paragem forçada** exigem um **segundo clique** em menos de 4 segundos (o botão fica vermelho). **Iniciar** é executado de imediato.

Do lado do Proxmox, o utilizador da integração precisa da permissão `VM.PowerMgmt`; sem ela, a integração não cria os botões.

### Menu «⋯»

As outras ações estão num menu «⋯», à direita dos botões de um convidado e no canto superior direito do mosaico de um nó ou do cluster. O menu só propõe o que é possível no estado atual, e apenas se existir a entidade de botão correspondente (na integração **todas desativadas por predefinição**). Só há um menu aberto de cada vez; fecha após uma ação.

| Onde | Ação | Visível quando | Confirmação |
|---|---|---|---|
| Convidado | Retomar | o convidado está em pausa ou hibernado | não |
| Convidado | Pausar, Repor | o convidado está em execução | sim |
| Convidado (VM) | Hibernar | a VM está em execução | sim |
| Convidado | Fazer cópia agora | sempre | sim |
| Convidado | Desbloquear | o convidado está bloqueado | sim |
| Nó | Wake-on-LAN | o nó está offline | não |
| Nó | Iniciar / parar / pausar / copiar todos os convidados, reiniciar o nó, encerrar o nó | o nó está online | sim |
| Cluster | Ativar / desativar a HA | conforme o estado da HA | sim |

Para ocultar todos os botões e menus: `show_actions: false`.

> As secções e informações sem entidade correspondente (por exemplo, sem discos SMART ou sem agente convidado) simplesmente não aparecem.

## Resolução de problemas

| Sintoma | Causa provável / solução |
|---|---|
| «Nenhuma entidade Proxmox encontrada» | A integração Proxmox VE Custom não está instalada, ou nenhum nó / convidado é acompanhado nas suas opções. Apenas com a integração Proxmox VE incluída no Home Assistant, o cartão não encontra nada utilizável |
| O cartão não está no seletor de cartões | Recurso não adicionado, ou cache: verifique `/local/proxmox-card.js` (tipo módulo) e prima Ctrl+F5 |
| Indicador de RAM ou disco em «–» | Entidade de memória / disco desativada por predefinição: ative-a (ver acima). Um contentor parado reporta o seu disco como «desconhecido» |
| Sem botões | Entidades `button.*` desativadas, ou falta a permissão `VM.PowerMgmt` no Proxmox. O editor visual indica-o por baixo da opção «Botões de energia» («6 de 6 convidados têm botões de energia…» ou «Nenhum botão de energia encontrado…») |
| Falta um convidado | Os modelos nunca são acompanhados; verifique também `node` e `show_stopped` |
| Nenhum IP apresentado | Falta o sensor «IP address»: requer o agente convidado (VM) ou `VM.Audit` (LXC) |
| Sensor mal reconhecido, informação em falta | No editor visual do cartão, clique em **Copiar diagnóstico** (em baixo), depois [abra uma issue](https://github.com/aubierr/ha-proxmox-card/issues/new/choose) e cole-o: lista o que o cartão reconheceu (dispositivos, funções, entidades ignoradas) e as versões. Contém os identificadores das suas entidades: reveja-o antes de enviar |

## Desenvolvimento

O projeto é um único ficheiro JavaScript sem passo de compilação: [`dist/proxmox-card.js`](dist/proxmox-card.js).

Uma página de teste com um objeto `hass` simulado está em [`test/`](test/index.html). Os módulos ES não carregam via `file://`, por isso é preciso um pequeno servidor:

```bash
python -m http.server 8765
# depois abra http://localhost:8765/test/index.html
```

Parâmetros da página de teste: `?lang=en` (idioma), `?theme=dark`, `?w=560` (largura do cartão em px), `?single=1` (um só cartão), `?shot=1` (sem botão, para capturas de ecrã), `?cfg={…}` (JSON combinado com a configuração), `?guest=104` (cartão de um único convidado), `?calm=1` (sem alertas), `?legacy=1` (domínio antigo). Os ícones são carregados da internet (jsDelivr).

As capturas de ecrã do README (`docs/screenshots/`) são feitas a partir desta página com o Edge ou o Chrome em modo headless:

```bash
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=800,2057 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-light.png "http://localhost:8765/test/index.html?lang=en&single=1&w=760&shot=1"
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=800,2057 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-dark.png "http://localhost:8765/test/index.html?lang=en&single=1&w=760&shot=1&theme=dark"
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=500,1871 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-mobile.png "http://localhost:8765/test/index.html?lang=fr&single=1&w=460&shot=1&theme=dark&cfg=%7B%22node%22%3A%22pve%22%7D"
```

A altura da janela (`--window-size`) tem de acompanhar a do cartão: ajuste-a quando o cartão crescer.

A demonstração online é construída a partir da mesma página: `node test/demo/build.mjs` escreve `test/demo/out/` (a página com os dados simulados e os ícones incorporados, mais uma cópia do cartão), para publicar como página estática.

### Verificações automáticas

O workflow [`validate.yml`](.github/workflows/validate.yml) é executado a cada push e todas as semanas:

- **HACS**: validação oficial do repositório ([hacs/action](https://github.com/hacs/action));
- **JavaScript**: verificação da sintaxe do módulo;
- **Traduções**: `node test/check-i18n.mjs` verifica que os 20 idiomas do cartão e do editor estão completos, formas de plural incluídas («1 failed task», «5 nieudanych zadań»);
- **Funções auxiliares**: `node test/check-format.mjs` verifica a formatação dos tamanhos, a velocidade de rede, a previsão de enchimento e a curva de rede;
- **DOM**: `node test/check-dom.mjs` verifica a atualização no local do cartão (só se mexe no que muda, o conteúdo dos ícones é preservado);
- **Entidades**: `node test/check-roles.mjs` verifica a função atribuída a cada entidade da integração (120 chaves de tradução). Se a integração acrescentar ou renomear uma entidade, adicione-a à tabela do teste;
- **Versão**: `node test/check-version.mjs` verifica que o cartão (`VERSION`), a primeira entrada do changelog e, numa etiqueta, a etiqueta anunciam a mesma versão.

### Publicar uma versão

1. Atualize `VERSION` em [`dist/proxmox-card.js`](dist/proxmox-card.js) e adicione a entrada `## x.y.z` no topo do [`CHANGELOG.md`](CHANGELOG.md).
2. Faça push para `main` e depois faça push da etiqueta: `git tag vx.y.z && git push origin vx.y.z`.
3. O workflow [`release.yml`](.github/workflows/release.yml) volta a executar as verificações e publica a release do GitHub com as notas dessa versão retiradas do changelog; o HACS propõe-na depois.

O changelog está escrito em francês.

## Agradecimentos

- [dougiteixeira/proxmoxve](https://github.com/dougiteixeira/proxmoxve) pela integração Proxmox VE.

## Licença

[MIT](LICENSE)
