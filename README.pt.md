# ha-proxmox-card

[English](README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · **Português**

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://hacs.xyz)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Validate](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml)

Um cartão Lovelace para o Home Assistant que mostra a sua infraestrutura **Proxmox VE**: nós, máquinas virtuais (QEMU) e contentores (LXC), com indicadores de CPU / RAM / disco e botões de ação.

Baseia-se na integração [**Proxmox VE Custom**](https://github.com/dougiteixeira/proxmoxve) de dougiteixeira (domínio `proxmoxve_custom` desde a 6.0): JavaScript puro, sem dependências (sem Mushroom, card-mod ou button-card), tema claro / escuro automático.

> Esta tradução resume o [README em inglês](README.md), que continua a ser a referência. Os nomes das entidades ficam em inglês, como na integração.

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
- [Tamanhos, pressão e instantâneos](#tamanhos-pressão-e-instantâneos)
- [Rede de entrada e saída](#rede-de-entrada-e-saída)
- [ZFS, Ceph, certificado, subscrição, replicação e HA](#zfs-ceph-certificado-subscrição-replicação-e-ha)
- [Cópias de segurança](#cópias-de-segurança)
- [Filtrar e renomear convidados](#filtrar-e-renomear-convidados)
- [Cartão de um único convidado](#cartão-de-um-único-convidado)
- [Limiares](#limiares)
- [Cores e temas](#cores-e-temas)
- [Que entidades são usadas?](#que-entidades-são-usadas)
- [Botões de ação](#botões-de-ação)
- [Resolução de problemas](#resolução-de-problemas)
- [Desenvolvimento](#desenvolvimento)
- [Licença](#licença)

## Funcionalidades

- **Deteção automática**: nenhuma entidade a listar, o cartão encontra todas as entidades da integração `proxmoxve_custom` (ou `proxmoxve` antes da versão 6.0 da integração).
- **Cabeçalho de resumo**: nós online, VMs e contentores em execução (pastilha laranja ou vermelha quando um nó está offline).
- **Resumo do cluster**: a partir de 2 nós, um mosaico «Cluster» (CPU e RAM globais, nós online, perda de quórum assinalada).
- **Alertas**: pastilhas sob o cabeçalho, apenas quando se aplicam: atualizações disponíveis, cópia em curso, tarefas falhadas, armazenamento inativo, disco avariado, pool ZFS degradado, aviso ou erro do Ceph, convidados sem cópia, certificado prestes a expirar, subscrição inválida, armazenamento a encher, convidados com um instantâneo antigo. Ao passar o rato, uma pastilha mostra o detalhe (últimas tarefas falhadas, verificações Ceph em falha, emissor do certificado, vencimento da subscrição…); um clique abre a entidade correspondente.
- **Mosaicos dos nós**: estado, tempo ativo, anéis de CPU / RAM / disco, curvas de histórico de CPU e RAM (24 h por omissão, lidas do histórico do Home Assistant), barra de swap e uma faixa com a carga do sistema (1 min, mais 5 / 15 min se esses sensores estiverem ativos), o IO delay (laranja / vermelho segundo `thresholds.io`), a temperatura do CPU (sensores de hardware, `thresholds.cpu_temperature`) e a data da última cópia (a vermelho se falhou); a versão do Proxmox aparece como pastilha junto ao nome do nó, com a nova versão quando disponível.
- **Lista de convidados** (VMs e LXC): estado, nome, ID, nó (num cluster), endereço IP, tempo ativo, indicadores de CPU / RAM / disco, parte do anfitrião usada («3,9 % do anfitrião») e distintivos (bloqueado, agente convidado sem resposta, problema assinalado, replicação falhada).
- **Tamanhos reais**: espaço livre e total dos armazenamentos, memória e disco usados / totais dos nós e convidados.
- **Pressão**: distintivo laranja ou vermelho num convidado cujo CPU, memória ou E/S estão saturados (métricas PSI do Proxmox).
- **Instantâneos**: número de instantâneos de cada convidado e um botão para criar um (com confirmação); o número fica laranja ou vermelho quando o instantâneo mais antigo foi esquecido há demasiado tempo (`thresholds.snapshot_age`), com uma pastilha de alerta.
- **Detalhes ao passar o rato**: nós offline na pastilha «online», todos os endereços IP de um convidado por interface, o número de vCPUs no indicador de CPU, a subscrição do nó na pastilha da versão, o modo dos recursos HA na pastilha HA.
- **Rede por convidado**: débito de entrada e saída (ou o total desde o arranque) sob cada convidado em execução, em bytes ou bits por segundo.
- **Ordenação dos convidados**: na configuração (critério, sentido, agrupamento VM / LXC) e com botões no cartão (Tipo e Nó para agrupar, depois ID / Nome / Estado / CPU / RAM; um segundo clique inverte o sentido).
- **Secções recolhíveis**: um clique no título recolhe a secção (memorizado no navegador); `collapsed` define o valor por omissão.
- **Disposição**: convidados e discos em 2 colunas quando o cartão é largo (`guest_columns`), cor de destaque (`accent`), ordem das secções (`section_order`).
- **Cópias de segurança**: data, duração e resultado da última cópia de cada nó, alerta quando é demasiado antiga, cópia em curso com os seus convidados e duração, uma secção «Cópias de segurança» e cópias lançadas a partir do cartão no armazenamento à sua escolha (ver [Cópias de segurança](#cópias-de-segurança)).
- **Previsão de enchimento**: a partir dos últimos 7 dias de histórico, cada armazenamento, pool ZFS e Ceph que enche mostra «cheio em ~23 d», com uma pastilha de alerta quando a data se aproxima.
- **Pesquisa e filtro «Problemas»**: a partir de 6 convidados, um campo de pesquisa (nome ou ID) e um botão que mantém apenas os convidados com alerta.
- **Detalhe de um convidado**: a seta junto ao nome mostra as curvas de CPU, RAM e rede e os seus alertas por extenso.
- **Cartão de um convidado** (`custom:proxmox-guest-card`): o mosaico de uma VM ou contentor, para colocar onde quiser.
- **Modo compacto** (`compact`): barras em vez de anéis, sem curvas.
- **Acessível pelo teclado**: mosaicos e pastilhas alcançáveis com Tab e abertos com Enter.
- **Leve**: o cartão só se atualiza quando muda um valor que mostra.
- **Temas**: cores ajustáveis a partir de um tema do Home Assistant (ver [Cores e temas](#cores-e-temas)).
- **Filtros**: mostrar apenas alguns convidados (`include`) ou ocultar outros (`exclude`), renomeá-los e mudar o ícone (`guests`).
- **Armazenamento**: ocupação de cada armazenamento (local, LVM, partilhas…), mais **pools ZFS** e **Ceph**.
- **Discos físicos**: saúde SMART, temperatura, desgaste, horas de funcionamento, ciclos de energia (↻) e desligamentos inesperados (⚡).
- **Indicadores coloridos**: verde, laranja, vermelho segundo limiares ajustáveis.
- **Botões de ação**: iniciar, encerrar, reiniciar, com um segundo clique para confirmar as ações arriscadas; um menu «⋯» para as outras ações dos convidados, dos nós e do cluster.
- **Janela de detalhe**: um clique num nó ou convidado abre a janela da sua entidade, ou outra ação com `tap_action`.
- **Adaptável**: a disposição segue a largura do cartão (container queries).
- **Editor visual** com mensagens de ajuda e um botão **Copiar o diagnóstico**; o cartão e o editor estão traduzidos em **20 idiomas**, escolhidos automaticamente pelo Home Assistant.
- Respeita `prefers-reduced-motion`.

## Requisitos

- Um Home Assistant recente (2024.x ou posterior).
- A integração [Proxmox VE Custom](https://github.com/dougiteixeira/proxmoxve) instalada e configurada, de preferência a versão 6.0 ou posterior ([adicionar ao HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=dougiteixeira&repository=proxmoxve&category=integration)). O cartão não funciona com a integração Proxmox VE incluída no Home Assistant.

### Integração 6.0: mudança de domínio

Desde a versão 6.0 a integração chama-se **Proxmox VE Custom** e o seu domínio passou de `proxmoxve` para `proxmoxve_custom`. O cartão acompanha a mudança sozinho: se existirem entidades `proxmoxve_custom`, usa apenas essas; caso contrário, lê as entidades `proxmoxve` (integração 5.x). Não há nada a mudar na configuração do cartão. A migração da integração está descrita nas suas [notas da 6.0](https://github.com/dougiteixeira/proxmoxve/releases/tag/6.0.1).

## Instalação

### Com o HACS (recomendado)

O cartão está no catálogo por omissão do HACS:

1. Abra o **HACS** e procure **Proxmox Card**.
2. Abra-o e clique em **Transferir**.
3. Recarregue o navegador (Ctrl+F5).

Ou com um clique (requer o [My Home Assistant](https://my.home-assistant.io) configurado com o endereço da sua instância):

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin)

<details>
<summary>O cartão não aparece na pesquisa? Adicione-o como repositório personalizado</summary>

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

Adicione o cartão pelo editor visual («Proxmox Card») ou em YAML:

```yaml
type: custom:proxmox-card
title: Proxmox
```

Todas as opções com os seus valores por omissão e um exemplo completo estão no [README em inglês](README.md#configuration). As principais:

| Opção | Por omissão | Descrição |
|---|---|---|
| `title` | `Proxmox` | Título do cartão |
| `node` | *(vazio)* | Filtro: apenas os nós, VMs e contentores cujo nome de dispositivo (ou do dispositivo pai) contém este texto |
| `show_nodes`, `show_qemu`, `show_lxc`, `show_stopped` | `true` | Mostrar nós, VMs, contentores, convidados parados |
| `show_actions` | `true` | Botões de ação e menus «⋯» |
| `show_alerts` | `true` | Pastilhas de alerta |
| `show_storage`, `show_disks`, `show_backup_section` | `true` | Secções armazenamento, discos, cópias de segurança |
| `show_history` / `history_hours` | `true` / `24` | Curvas de CPU e RAM, período em horas (6, 12, 24, 48, 72) |
| `show_network` / `network_mode` / `network_unit` | `true` / `rate` / `bytes` | Rede dos convidados: débito (`rate`) ou total (`total`), em bytes ou bits |
| `show_snapshots` | `true` | Número de instantâneos, botão «Criar instantâneo», idade do mais antigo |
| `show_forecast` | `true` | Previsão de enchimento dos armazenamentos |
| `sort` / `sort_dir` | `id` / `asc` | Ordenação: `id`, `name`, `status`, `cpu`, `mem` |
| `group_by_type` / `group_by_node` | `false` | Agrupar por tipo (VM / LXC) ou por nó |
| `compact` | `false` | Modo compacto |
| `guest_columns` | `auto` | Colunas: `auto`, `1`, `2` |
| `collapsed` / `section_order` | *(vazio)* | Secções recolhidas, ordem das secções |
| `backup` | *(vazio)* | `storage` e `mode`: cópias lançadas a partir do cartão (ver [Cópias de segurança](#cópias-de-segurança)) |
| `include` / `exclude` / `guests` | *(vazio)* | Filtrar, renomear e mudar o ícone dos convidados |
| `accent` | laranja Proxmox | Cor de destaque |
| `tap_action` | janela da entidade | Ação ao clicar num mosaico |
| `thresholds` | ver abaixo | Limiares `warning` / `critical` |
| `language` | `auto` | `auto` ou um código: `en`, `fr`, `de`, `es`, `it`, `pt`, `nl`, `pl`, `cs`, `sv`, `da`, `nb`, `fi`, `ru`, `uk`, `tr`, `ro`, `hu`, `ja`, `zh` |

## Histórico, cópia de segurança e cluster

- **Curvas de histórico**: o cartão consulta o histórico do Home Assistant (*recorder*) para as entidades de CPU e RAM de cada nó e atualiza-o a cada 5 minutos. Se essas entidades estiverem excluídas do recorder, as curvas não aparecem; `show_history: false` remove-as.
- **Última cópia**: vem da entidade «Last backup» do nó, **desativada por omissão** na integração (Definições → Dispositivos e serviços → o nó → entidades desativadas). Ative também «Backup status» para ser alertado de uma falha.
- **Cluster**: o mosaico aparece a partir de 2 nós, com as entidades do dispositivo «Proxmox Cluster».

## Tamanhos, pressão e instantâneos

Estes dados vêm de entidades que a integração **desativa por omissão**. O editor indica sob cada opção quando faltam.

| Informação | Entidades a ativar | Notas |
|---|---|---|
| Espaço livre e total de um **armazenamento** | «Disk total» e «Disk free» do armazenamento | Sem elas, apenas a percentagem |
| Memória e disco de um **nó ou convidado** | «Memory used» + «Memory free» (ou «Memory total»), «Disk total» | O total em falta é deduzido dos outros valores |
| **Pressão** de um convidado | «CPU pressure», «IO pressure», «Memory pressure» | Proxmox 9 ou posterior |
| **Instantâneos** | «Snapshots» (número) e «Create snapshot» (botão) | O botão pede confirmação. Com a integração 6.0.5 ou posterior, a idade do instantâneo mais antigo aparece ao passar o rato; laranja após 14 dias, vermelho após 30 (`thresholds.snapshot_age`), com uma pastilha «convidados com instantâneos antigos» |

## Rede de entrada e saída

A integração expõe dois sensores por VM e contentor, **«Network in»** e **«Network out»**, **desativados por omissão**. São **contadores cumulativos de bytes**, não débitos.

- No modo `rate` (por omissão), o cartão calcula o débito entre duas leituras; ao carregar, lê as últimas do histórico para mostrar logo um débito.
- No modo `total`, mostra o volume desde o arranque do convidado.
- `network_unit: bits` converte os débitos em bits por segundo.

## ZFS, Ceph, certificado, subscrição, replicação e HA

| Informação | Entidade da integração | Mostrada como |
|---|---|---|
| **Pools ZFS** | Dispositivo «ZFS node: pool» | Mosaico na secção de armazenamento, contorno vermelho quando o pool não está `ONLINE`; pastilha «pool ZFS degradado» |
| **Ceph** | «Ceph health» e «Ceph used percentage» do cluster, **desativadas por omissão** | Mosaico «Ceph»; pastilha laranja (aviso) ou vermelha (erro), verificações em falha ao passar o rato |
| **Convidados sem cópia** | «Guests without backup» do cluster (credenciais de cluster opcionais) | Pastilha (lista ao passar o rato) e distintivo em cada convidado |
| **Certificado** | «Certificate expires» do nó, **desativada por omissão** | Pastilha laranja 30 dias antes de expirar, vermelha a 7 (`thresholds.certificate`), emissor ao passar o rato |
| **Subscrição** | «Subscription» do nó, **desativada por omissão** | Pastilha vermelha se expirada, inválida ou suspensa; vencimento na pastilha da versão |
| **Replicação** | «Replication failing» do nó, **desativada por omissão** | Pastilha vermelha e distintivo no convidado |
| **Alta disponibilidade** | «HA armed state», «HA resources in error», «CRM master stale» do cluster | Pastilha quando a HA está desarmada, há recursos em erro ou o gestor não responde |

## Cópias de segurança

A integração indica, para cada nó, a **última tarefa de cópia terminada** («Last backup», «Backup status», «Backup duration», **desativadas por omissão**) e a **tarefa em curso** («Backup running»).

| O quê | Mostrado como |
|---|---|
| Última tarefa | Na faixa do nó: «Última cópia · 14 min · OK»; a vermelho se falhou |
| Tarefa falhada | Pastilha vermelha «nó · cópia falhada (job errors)» |
| Tarefa demasiado antiga | Pastilha laranja após 26 h, vermelha após 50 h (`thresholds.backup_age`) |
| Cópia em curso | Pastilha «cópia em curso · 3 convidados · 12 min» e distintivo animado em cada convidado |
| Secção «Cópias de segurança» | Uma linha por nó e a lista dos convidados sem cópia |

### Lançar uma cópia a partir do cartão

Com a opção `backup`, os menus «⋯» lançam a cópia com a ação `proxmoxve_custom.backup`, no armazenamento escolhido:

```yaml
backup:
  storage: pbs        # ID do armazenamento Proxmox (Datacenter → Armazenamento)
  mode: snapshot      # snapshot (por omissão) | suspend | stop
```

Uma tarefa já em curso não é relançada. Uma mensagem indica se o Proxmox aceitou a cópia ou porque a recusou. O utilizador da integração precisa de `VM.Backup` nos convidados e de `Datastore.AllocateSpace` no armazenamento.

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
```

Uma entrada **numérica** corresponde ao ID exato; uma entrada de **texto**, ao nome exato ou a uma parte dele. `include` e `exclude` aplicam-se em todo o lado; se ambos estiverem definidos, ganha `exclude`.

## Cartão de um único convidado

```yaml
type: custom:proxmox-guest-card
guest: 104            # ID ou nome do convidado
show_details: true    # curvas e alertas abertos (por omissão)
```

É o mesmo mosaico do cartão principal, sem cabeçalho nem secções.

## Limiares

| Indicador | Laranja a partir de | Vermelho a partir de |
|---|---|---|
| `cpu` | 70 % | 90 % |
| `memory` | 80 % | 95 % |
| `disk` (nós, convidados, armazenamentos) | 80 % | 90 % |
| `temperature` (discos físicos) | 55 °C | 70 °C |
| `wear` (desgaste) | 70 % | 90 % |
| `io` (IO delay do nó) | 5 % | 15 % |
| `pressure` (pressão do convidado) | 10 % | 30 % |
| `cpu_temperature` (CPU do nó) | 75 °C | 90 °C |
| `forecast` (dias até um armazenamento estar cheio; menos = pior) | 30 dias | 7 dias |
| `backup_age` (horas desde a última cópia de um nó) | 26 h | 50 h |
| `snapshot_age` (dias desde o instantâneo mais antigo de um convidado) | 14 dias | 30 dias |
| `certificate` (dias até o certificado expirar; menos = pior) | 30 dias | 7 dias |

Basta indicar os valores a mudar; os outros mantêm o valor por omissão.

## Cores e temas

O cartão usa as cores do tema do Home Assistant. Um tema também as pode definir só para este cartão:

```yaml
meu_tema:
  proxmox-card-accent: "#1e88e5"
  proxmox-card-ok: "#2e7d32"
  proxmox-card-warning: "#f9a825"
  proxmox-card-critical: "#c62828"
  proxmox-card-off: "#9e9e9e"
  proxmox-card-tile: "rgba(127,127,127,.08)"
  proxmox-card-line: "rgba(127,127,127,.15)"
```

## Que entidades são usadas?

O cartão percorre as entidades da plataforma `proxmoxve_custom`, agrupa-as por dispositivo e reconhece o seu papel pela chave de tradução. A tabela completa está no [README em inglês](README.md#which-entities-are-used).

> **Importante**: parte das entidades da integração está **desativada por omissão** (memória, botões, etc.). Se um indicador mostrar «–» ou faltarem botões, ative a entidade: Definições → Dispositivos e serviços → *Proxmox VE Custom* → o dispositivo → entidades desativadas → ⚙ → **Ativar**.

## Botões de ação

| Botão | Visível quando | Entidade |
|---|---|---|
| Iniciar | o convidado está parado | «Start» |
| Encerrar | o convidado está em execução | «Shutdown» |
| Reiniciar | o convidado está em execução | «Reboot» |
| Forçar paragem | o convidado está em execução e não há botão «Shutdown» | «Stop» |

**Encerrar**, **Reiniciar** e **Forçar paragem** exigem um **segundo clique** em 4 segundos. O utilizador da integração precisa do privilégio `VM.PowerMgmt` no Proxmox.

As outras ações estão no menu «⋯» de um convidado, de um nó ou do cluster, apenas quando são possíveis no estado atual e a entidade do botão existe (**todas desativadas por omissão** na integração). `show_actions: false` oculta todos os botões e menus.

## Resolução de problemas

| Sintoma | Causa provável / solução |
|---|---|
| «Nenhuma entidade Proxmox encontrada» | A integração Proxmox VE Custom não está instalada ou não segue nenhum nó / convidado |
| O cartão não aparece no seletor | Recurso não adicionado ou cache: verifique `/local/proxmox-card.js` (tipo módulo) e prima Ctrl+F5 |
| Indicador de RAM ou disco em «–» | Entidade desativada por omissão: ative-a |
| Sem botões | Entidades `button.*` desativadas ou falta o privilégio `VM.PowerMgmt` |
| Sem IP | Falta o sensor «IP address»: requer o agente convidado (VM) ou `VM.Audit` (LXC) |
| Sensor mal reconhecido | No editor visual, clique em **Copiar o diagnóstico** e [abra uma issue](https://github.com/aubierr/ha-proxmox-card/issues/new/choose) colando-o |

## Desenvolvimento

O projeto é um único ficheiro JavaScript sem compilação: [`dist/proxmox-card.js`](dist/proxmox-card.js). A página de teste, as verificações e a publicação estão descritas no [README em inglês](README.md#development).

## Agradecimentos

- [dougiteixeira/proxmoxve](https://github.com/dougiteixeira/proxmoxve) pela integração Proxmox VE.

## Licença

[MIT](LICENSE)
