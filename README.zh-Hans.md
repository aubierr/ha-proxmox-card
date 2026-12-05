# ha-proxmox-card

[English](README.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Nederlands](README.nl.md) | [Polski](README.pl.md) | [Italiano](README.it.md) | [Español](README.es.md) | [Svenska](README.sv.md) | [Dansk](README.da.md) | [Norsk](README.nb.md) | [Português](README.pt.md) | [Português (Brasil)](README.pt-BR.md) | [Čeština](README.cs.md) | [Русский](README.ru.md) | [Українська](README.uk.md) | **简体中文**

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://hacs.xyz)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Validate](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-proxmox-card/actions/workflows/validate.yml)

一张用于 Home Assistant 的 Lovelace 卡片，展示你的 **Proxmox VE** 基础设施：节点、虚拟机（QEMU）和容器（LXC），带有 CPU / 内存 / 磁盘仪表和操作按钮。

它基于 dougiteixeira 的 [**Proxmox VE Custom**](https://github.com/dougiteixeira/proxmoxve) 集成（自 6.0 起域为 `proxmoxve_custom`）：纯 JavaScript，无依赖（不需要 Mushroom、card-mod 或 button-card），自动适配浅色 / 深色主题。

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin) **在 HACS 中打开此卡片**

<p align="center">
  <img src="docs/screenshots/card-light.png" width="48%" alt="Proxmox 卡片，浅色主题">
  <img src="docs/screenshots/card-dark.png" width="48%" alt="Proxmox 卡片，深色主题">
</p>
<p align="center">
  <img src="docs/screenshots/card-mobile.png" width="300" alt="窄屏（手机）上的 Proxmox 卡片，法语界面">
</p>

## 目录

- [功能](#功能)
- [要求](#要求)
- [安装](#安装)
- [配置](#配置)
- [历史、备份与集群](#历史备份与集群)
- [容量、压力与快照](#容量压力与快照)
- [网络流入与流出](#网络流入与流出)
- [ZFS、Ceph、备份、证书、订阅、复制与 HA](#zfsceph备份证书订阅复制与-ha)
- [备份](#备份)
- [筛选与重命名客户机](#筛选与重命名客户机)
- [单个客户机卡片](#单个客户机卡片)
- [仪表阈值](#仪表阈值)
- [颜色与主题](#颜色与主题)
- [使用了哪些实体？](#使用了哪些实体)
- [操作按钮](#操作按钮)
- [故障排除](#故障排除)
- [开发](#开发)
- [许可证](#许可证)

本文中“客户机”指虚拟机或容器，“主机”指运行它们的 Proxmox 服务器。

## 功能

- **自动发现**：无需列出实体，卡片会找到 `proxmoxve_custom` 集成的所有实体（集成 6.0 之前为 `proxmoxve`）。
- **摘要标题栏**：在线节点、正在运行的虚拟机和容器（节点离线时显示橙色或红色胶囊）。
- **集群概览**：从 2 个节点起显示“集群”磁贴（CPU 和内存总量、在线节点，失去法定人数时突出显示）。
- **告警**：标题栏下方的胶囊，仅在相关时出现：有可用更新、备份进行中、任务失败、存储未激活、磁盘故障、ZFS 池降级、Ceph 警告或错误、客户机无备份、证书即将过期、订阅无效、存储即将写满、客户机存在旧快照。鼠标悬停在胶囊上可查看详情（近期失败的任务、未通过的 Ceph 检查、证书颁发者、订阅到期日…）；点击会打开对应的实体。
- **节点磁贴**：状态、运行时间、CPU / 内存 / 磁盘圆环、CPU 和内存历史曲线（默认 24 小时，读取自 Home Assistant 历史记录）、交换分区条，然后是一行信息：系统负载（1 分钟，若启用了相应传感器则另有 5 / 15 分钟）、IO delay（按 `thresholds.io` 显示橙色 / 红色）、CPU 温度（硬件传感器，`thresholds.cpu_temperature`）和上次备份日期（失败时为红色）；Proxmox 版本以胶囊形式显示在节点名称旁，有新版本时一并显示。
- **客户机列表**（虚拟机和 LXC）：状态、名称、ID、节点（集群中）、IP 地址、运行时间、CPU / 内存 / 磁盘仪表、占用主机的比例（“主机的 3.9 %”）以及徽章（已锁定、客户机代理无响应、已报告问题、复制失败）。
- **实际容量**：存储的可用空间和总空间，节点和客户机的已用 / 总内存和磁盘（直接显示或悬停显示）。
- **压力**：当客户机的 CPU、内存或 IO 饱和时显示橙色或红色徽章（来自 Proxmox 的 PSI 测量）。
- **快照**：每个客户机的快照数量，以及创建快照的按钮（需确认）；当最旧的快照保留过久时数量会变为橙色或红色（`thresholds.snapshot_age`），并显示告警胶囊。
- **悬停详情**：“在线”胶囊上显示离线节点，按网络接口显示客户机的所有 IP 地址，CPU 仪表上显示 vCPU 数量，版本胶囊上显示节点订阅，HA 胶囊上显示 HA 资源模式。
- **客户机网络**：每个运行中的客户机下方显示流入和流出速率（或自启动以来的总量），单位为字节或比特每秒。
- **客户机排序**：可在配置中设置（排序依据、方向、按虚拟机 / LXC 分组及分组顺序），也可使用卡片上的按钮（“类型”和“节点”用于分组，然后是 ID / 名称 / 状态 / CPU / 内存；CPU 和内存会把负载最高的排在前面；再次点击当前排序依据会反转方向）。按钮所做的选择在刷新页面前有效。
- **可折叠分区**：点击分区标题即可折叠（浏览器会记住）；`collapsed` 设置默认状态。
- **布局**：卡片较宽时客户机和磁盘改为 2 列（`guest_columns`），可配置强调色（`accent`），可配置分区顺序（`section_order`）。
- **备份**：每个节点上次备份的日期、耗时和结果，备份过旧时告警（计划可能已停止），正在进行的备份及其客户机和耗时（这些客户机上显示动画徽章），一个“备份”分区，以及从卡片向你选择的存储发起备份（见[备份](#备份)）。
- **写满预测**：根据最近 7 天的历史，每个正在增长的存储、ZFS 池和 Ceph 会显示“约 23 天后写满”，日期临近时显示告警胶囊。
- **搜索和“问题”筛选**：客户机达到 6 个时，提供搜索框（名称或 ID）和只保留有告警客户机的按钮。
- **客户机详情**：名称旁的箭头会展开其 CPU、内存和网络曲线（流入 / 流出，含时段峰值）以及通俗易懂的告警说明。
- **单个客户机卡片**（`custom:proxmox-guest-card`）：单台虚拟机或容器的磁贴，可放在任何位置（见下文）。
- **紧凑模式**（`compact`）：用条形代替圆环，不显示曲线，适合小型仪表盘。
- **键盘可访问**：磁贴和胶囊可用 Tab 键聚焦、用 Enter 键打开；图标按钮为屏幕阅读器提供了名称。
- **轻量**：只有在所显示的某个值变化时卡片才会更新，而不是家中每发生一个事件就更新；实体分类会一直保留到注册表变化。
- **主题**：颜色可通过 Home Assistant 主题设置（见[颜色与主题](#颜色与主题)）。
- **筛选**：只显示部分客户机（`include`）或隐藏部分客户机（`exclude`），并可重命名和更换图标（`guests`）。
- **存储**：每个存储（本地、LVM、共享…）的占用率和激活 / 未激活指示，另有 **ZFS 池**（状态 `ONLINE`、`DEGRADED`…）和 **Ceph**（集群健康状况和占用率）。
- **物理磁盘**：SMART 健康状况、温度、磨损、通电时间、通电次数（↻）和不安全关机次数（⚡）。
- **彩色仪表**（节点用圆环，其他位置用渐变条）：按可配置阈值显示绿色、橙色、红色。
- **操作按钮**：启动、关机、重启，危险操作需再次点击确认；“⋯”菜单提供客户机的其他操作（暂停、恢复、休眠、重置、备份、解锁）、节点操作（启动 / 停止 / 暂停 / 备份所有客户机、重启、关机、网络唤醒）和集群操作（启用 / 停用 HA）。
- **详情窗口**：点击节点或客户机会打开其实体的详细信息对话框，或通过 `tap_action` 执行其他操作（跳转到仪表盘、打开 URL…）。“⋯”菜单可按 Esc 键或点击外部关闭。
- **响应式**：布局随卡片宽度变化（container queries）；卡片较窄时客户机仪表移到名称下方，标题栏胶囊被隐藏。
- **可视化编辑器**带提示（有多少客户机有按钮、找到了多少存储和磁盘、需要启用哪些实体）和 **复制诊断信息** 按钮；编辑器和卡片已翻译为 **20 种语言**（英语、法语、德语、西班牙语、意大利语、葡萄牙语、荷兰语、波兰语、捷克语、瑞典语、丹麦语、挪威语、芬兰语、俄语、乌克兰语、土耳其语、罗马尼亚语、匈牙利语、日语、中文），根据 Home Assistant 自动选择。
- 遵循 `prefers-reduced-motion`。

## 要求

- 较新的 Home Assistant（2024.x 或更高版本；卡片会读取向前端公开的实体和设备注册表）。
- 已安装并配置 [Proxmox VE Custom](https://github.com/dougiteixeira/proxmoxve) 集成，最好是 6.0 或更高版本（[添加到 HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=dougiteixeira&repository=proxmoxve&category=integration)）。本卡片不支持 Home Assistant 内置的 Proxmox VE 集成。

### 集成 6.0：域变更

自 6.0 版起，该集成更名为 **Proxmox VE Custom**，域从 `proxmoxve` 改为 `proxmoxve_custom`（以便与使用 `proxmoxve` 的 Home Assistant 内置 Proxmox VE 集成共存）。卡片会自动跟随这一变化：

- 如果存在 `proxmoxve_custom` 实体，卡片只使用这些实体，并忽略内置集成的实体，即使两者都已安装；
- 否则读取 `proxmoxve` 实体（尚未迁移的 5.x 集成）。

卡片配置无需任何修改。集成本身的迁移方法见其 [6.0 版本说明](https://github.com/dougiteixeira/proxmoxve/releases/tag/6.0.1)（备份、过渡版本 6.0.0b0，然后重新安装）。

## 安装

### 通过 HACS（推荐）

本卡片已收录在 HACS 默认目录中，无需添加仓库：

1. 打开 **HACS** 并搜索 **Proxmox Card**。
2. 打开它并点击 **下载**。
3. 刷新浏览器（Ctrl+F5）。

或一键安装（需要已用你的实例地址配置 [My Home Assistant](https://my.home-assistant.io)）：

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=ha-proxmox-card&category=plugin)

<details>
<summary>搜索不到卡片？将其添加为自定义仓库</summary>

如果 HACS 版本较旧，或目录尚未刷新：

1. HACS → ⋮ 菜单 → **自定义存储库**。
2. 添加 `https://github.com/aubierr/ha-proxmox-card`，类型选择 **Dashboard**（Lovelace）。
3. 安装 **Proxmox Card** 并刷新浏览器（Ctrl+F5）。

</details>

### 手动安装

1. 将 [`dist/proxmox-card.js`](dist/proxmox-card.js) 复制到 `/config/www/`。
2. 设置 → 仪表盘 → ⋮ → **资源** → **添加资源**：
   - URL：`/local/proxmox-card.js`
   - 类型：**JavaScript 模块**
3. 刷新浏览器。

## 配置

通过可视化编辑器（“Proxmox Card”）或 YAML 添加卡片：

```yaml
type: custom:proxmox-card
title: Proxmox
```

完整示例：

```yaml
type: custom:proxmox-card
title: Homelab
node: pve                # 只保留名称包含 "pve" 的设备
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
group_by_type: false     # true = 先虚拟机，后 LXC（用 type_order 可反过来）
group_by_node: false     # true = 客户机按节点分组（集群）
type_order: vm_first     # vm_first | lxc_first
show_cluster: true       # 从 2 个节点起显示集群概览
show_history: true       # 节点 CPU / 内存历史曲线
history_hours: 24        # 时段：6、12、24、48 或 72
show_backup: true        # 上次备份日期
show_network: true       # 每个客户机的网络流入 / 流出
show_sizes: true         # 容量（可用 / 总量，已用 / 总量）
show_pressure: true      # CPU / 内存 / IO 压力徽章
show_snapshots: true     # 快照数量和"创建"按钮
show_host_share: true    # 每个客户机占用主机的比例
show_temperature: true   # 节点 CPU 温度（硬件传感器）
show_forecast: true      # 存储写满预测
show_filter_bar: true    # 搜索和"问题"筛选（6 个客户机起）
compact: false           # 紧凑模式
show_backup_section: true   # "备份"分区
backup:                  # 从卡片发起的备份（"⋯"菜单）
  storage: pbs           # Proxmox 存储的 ID
  mode: snapshot         # snapshot | suspend | stop
network_mode: rate       # rate（每秒）| total（自启动以来）
network_unit: bytes      # bytes（kB/s、MB/s…）| bits（kbit/s、Mbit/s…）
guest_columns: auto      # auto（较宽时 2 列）| 1 | 2
collapsed: [disks]       # 默认折叠的分区：nodes、guests、storage、disks
section_order: [guests, nodes]   # 这些分区在前，其余在后
tap_action:              # 点击磁贴时的操作（默认：实体对话框）
  action: navigate
  navigation_path: /dashboard-proxmox
accent: "#1e88e5"         # 强调色（任意 CSS 颜色）
exclude: [openwrt, "120"]   # 隐藏这些客户机（ID 或名称）
# include: [100, docker]    # 或只显示这些
guests:                     # 自定义名称和图标（键 = ID 或名称）
  "104": { name: Router, icon: mdi:router-wireless }
language: zh
thresholds:
  cpu:         { warning: 60, critical: 85 }
  memory:      { warning: 80, critical: 95 }
  disk:        { warning: 80, critical: 90 }
  temperature: { warning: 55, critical: 70 }
  wear:        { warning: 70, critical: 90 }
  io:          { warning: 5,  critical: 15 }
  pressure:    { warning: 10, critical: 30 }
  certificate: { warning: 30, critical: 7 }   # 距过期的天数
  cpu_temperature: { warning: 75, critical: 90 }   # °C
  forecast:    { warning: 30, critical: 7 }    # 距存储写满的天数
  backup_age:  { warning: 26, critical: 50 }   # 距节点上次备份的小时数
  snapshot_age: { warning: 14, critical: 30 }  # 距客户机最旧快照的天数
```

| 选项 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `title` | 文本 | `Proxmox` | 卡片标题 |
| `node` | 文本 | *（空）* | 筛选：只保留设备名称（或其父设备名称）包含此文本的节点、虚拟机和容器，不区分大小写 |
| `show_nodes` | 布尔 | `true` | 显示节点磁贴 |
| `show_qemu` | 布尔 | `true` | 显示虚拟机 |
| `show_lxc` | 布尔 | `true` | 显示 LXC 容器 |
| `show_stopped` | 布尔 | `true` | 同时显示已停止的客户机（变暗） |
| `show_actions` | 布尔 | `true` | 显示操作按钮 |
| `show_ip` | 布尔 | `true` | 显示客户机 IP 地址 |
| `show_uptime` | 布尔 | `true` | 显示运行中客户机的运行时间 |
| `show_badges` | 布尔 | `true` | 客户机徽章：已锁定、客户机代理无响应、已报告问题 |
| `show_alerts` | 布尔 | `true` | 告警胶囊（更新、备份、任务失败、存储未激活、磁盘故障、ZFS、Ceph、客户机无备份、证书、订阅、预测） |
| `show_storage` | 布尔 | `true` | 存储分区（含 ZFS 池和 Ceph） |
| `show_disks` | 布尔 | `true` | 物理磁盘分区（SMART） |
| `show_swap` | 布尔 | `true` | 节点上的交换分区仪表 |
| `show_load` | 布尔 | `true` | 节点上的系统负载和 IO delay |
| `show_version` | 布尔 | `true` | 节点上的 Proxmox VE 版本，有新版本时一并显示（“PVE 9.2.26 → 9.2.27”） |
| `show_sort` | 布尔 | `true` | 客户机分区标题中的排序按钮 |
| `sort` | 文本 | `id` | 客户机排序：`id`、`name`、`status`（运行中的在前）、`cpu` 或 `mem`（负载最高的在前，已停止的在最后） |
| `sort_dir` | 文本 | `asc` | 方向：`asc`（升序，自上而下 ↓）或 `desc`（降序 ↑） |
| `group_by_node` | 布尔 | `false` | 按节点对客户机分组，每个节点一个标题（2 个节点起的集群）。不分组时，节点显示在每个客户机的详情行中 |
| `group_by_type` | 布尔 | `false` | 将虚拟机和 LXC 容器分组；排序在每个组内进行 |
| `type_order` | 文本 | `vm_first` | 分组顺序：`vm_first`（先虚拟机，后 LXC）或 `lxc_first` |
| `show_cluster` | 布尔 | `true` | 集群概览磁贴（2 个节点起） |
| `show_history` | 布尔 | `true` | 节点上（以及客户机详情中）的 CPU 和内存历史曲线 |
| `history_hours` | 数字 | `24` | 曲线时段（小时）：`6`、`12`、`24`、`48` 或 `72` |
| `show_backup` | 布尔 | `true` | 节点上次备份日期（实体 “Last backup”，集成中默认禁用） |
| `show_network` | 布尔 | `true` | 每个运行中客户机下方的网络流入和流出（实体 “Network in / out”，默认禁用） |
| `network_mode` | 文本 | `rate` | `rate`：每秒速率，由卡片计算；`total`：自客户机启动以来的总量 |
| `network_unit` | 文本 | `bytes` | 速率单位：`bytes`（kB/s、MB/s…）或 `bits`（kbit/s、Mbit/s…） |
| `show_sizes` | 布尔 | `true` | 实际容量：存储上显示“可用 660 GB / 2.00 TB”，节点和客户机仪表下显示“19.5 / 32 GB” |
| `show_pressure` | 布尔 | `true` | 超过 `thresholds.pressure` 的客户机显示压力徽章（CPU、内存或 IO） |
| `show_snapshots` | 布尔 | `true` | 客户机快照数量和“创建快照”按钮（再次点击确认）；最旧快照的时长及按 `thresholds.snapshot_age` 告警 |
| `show_forecast` | 布尔 | `true` | 存储、ZFS 池和 Ceph 的写满预测：基于 7 天历史的占用率斜率，若一年内会写满则显示。按 `thresholds.forecast` 显示告警胶囊 |
| `show_filter_bar` | 布尔 | `true` | 客户机达到 6 个时，在其上方显示搜索框（名称或 ID）和“问题”按钮。Esc 清除搜索 |
| `show_backup_section` | 布尔 | `true` | “备份”分区：每个节点的上次任务、进行中的任务、无备份的客户机（需要 `show_backup`） |
| `backup` | 对象 | *（空）* | `storage`（Proxmox 存储的 ID）和 `mode`（`snapshot`、`suspend`、`stop`）：此时“立即备份”和“备份所有客户机”会使用集成的 `proxmoxve_custom.backup` 动作备份到该存储，见[备份](#备份) |
| `compact` | 布尔 | `false` | 紧凑模式：节点用条形代替圆环，不显示曲线和次要行（网络、容量、主机占比） |
| `show_temperature` | 布尔 | `true` | 在负载 / IO delay 行中显示节点 CPU 温度；其他温度传感器悬停显示。需要集成的硬件传感器（主机上的 PVE-mods 和 lm-sensors） |
| `show_host_share` | 布尔 | `true` | 在仪表下方显示每个客户机占用主机 CPU 和内存的比例（实体 “CPU used of host” 和 “Memory used of host”，默认禁用） |
| `guest_columns` | 文本 | `auto` | 客户机和磁盘列表的列数：`auto`（卡片宽度至少 900 px 时为 2 列）、`1` 或 `2` |
| `collapsed` | 列表 | *（空）* | 默认折叠的分区：`nodes`、`guests`、`storage`、`disks` |
| `section_order` | 列表 | *（空）* | 分区顺序：列出的在前，其余按默认顺序在后（节点、客户机、存储、磁盘）。要隐藏分区请使用 `show_*` 选项 |
| `tap_action` | 动作 | 实体对话框 | 点击磁贴（节点、客户机、存储、磁盘）时的操作：Home Assistant 标准动作（`navigate`、`url`、`perform-action`、`none`…）。胶囊（告警、版本、HA）始终打开各自的实体 |
| `accent` | 文本或 RGB | Proxmox 橙 | 强调色：CSS 颜色（`"#1e88e5"`、`teal`…）或颜色选择器给出的 `[r, g, b]` 列表 |
| `include` | 列表 | *（空）* | 只显示这些客户机（ID 或名称）。空 = 全部 |
| `exclude` | 列表 | *（空）* | 隐藏这些客户机（ID 或名称） |
| `guests` | 对象 | *（空）* | 每个客户机的自定义名称（`name`）和图标（`icon`），见下文；也可在可视化编辑器中设置（“客户机名称和图标”） |
| `thresholds` | 对象 | 见下文 | 每个仪表的 `warning` / `critical` 阈值，也可在可视化编辑器中设置（“阈值”） |
| `language` | 文本 | `auto` | `auto`（Home Assistant 的语言）或语言代码：`en`、`fr`、`de`、`es`、`it`、`pt`、`nl`、`pl`、`cs`、`sv`、`da`、`nb`、`fi`、`ru`、`uk`、`tr`、`ro`、`hu`、`ja`、`zh` |

## 历史、备份与集群

- **历史曲线**：卡片会查询 Home Assistant 历史记录（*recorder*）中每个节点的 CPU 和内存实体，每 5 分钟刷新一次。如果这些实体被排除在 recorder 之外，则不会显示曲线；`show_history: false` 可将其移除。
- **上次备份**：来自节点的 “Last backup” 实体，该实体在集成中 **默认禁用**（设置 → 设备与服务 → 该节点 → 已禁用的实体）。同时启用 “Backup status” 以便出错时收到告警。实体缺失时编辑器会提示。
- **集群**：集群至少有 2 个节点时，根据 “Proxmox Cluster” 设备的实体显示该磁贴；失去法定人数时会突出显示。

## 容量、压力与快照

这些数据来自集成 **默认禁用** 的实体（设置 → 设备与服务 → 该设备 → 已禁用的实体）。缺失时编辑器会在相应选项下提示。

| 信息 | 需启用的实体 | 说明 |
|---|---|---|
| **存储** 的可用空间和总空间 | 存储的 “Disk total” 和 “Disk free” | 没有它们时只显示百分比。共享存储带有图标，在 Proxmox 中被禁用的存储会变暗 |
| **节点或客户机** 的内存和磁盘 | “Memory used” + “Memory free”（或 “Memory total”）、“Disk total” | 缺少的总量由其他值推算 |
| 客户机的 **压力** | “CPU pressure”、“IO pressure”、“Memory pressure” | Proxmox 9 或更高版本。表示任务等待 CPU、IO 或内存的时间占比：客户机可能在 CPU 仅 20 % 时就已饱和 |
| **快照** | “Snapshots”（数量，集成中 **默认禁用**）和 “Create snapshot”（按钮） | 按钮需要确认，并受 `show_actions` 控制。使用集成 6.0.5 或更高版本时，悬停可查看最旧快照的时长；14 天后变橙，30 天后变红（`thresholds.snapshot_age`），并显示“存在旧快照的客户机”胶囊 |

客户机上的 **盾牌** 徽章表示它由高可用性管理（“HA managed”）。当某个存储超过 `thresholds.disk.critical`（默认 90 %）时，卡片顶部会出现红色的“存储即将写满”胶囊。

## 网络流入与流出

集成为每台虚拟机和容器提供两个传感器：**“Network in”** 和 **“Network out”**。它们 **默认禁用**（设置 → 设备与服务 → 该客户机 → 已禁用的实体），并且是 **累计字节计数器**，而不是速率。

- 在 `rate` 模式（默认）下，卡片根据两次连续读数计算速率。加载时会从 Home Assistant 历史记录中读取最近的测量值以立即显示速率；没有历史记录时，速率会在集成两次轮询后出现。计数器回退（客户机重启）时会显示一次“–”。
- 在 `total` 模式下，显示自客户机启动以来的总量（例如“12.0 GB”）。
- `network_unit: bits` 将速率换算为比特每秒（便于与链路速率比较）。
- 该行只出现在已启用传感器的运行中客户机下方；如果没有任何客户机启用了这些传感器，编辑器会提示。`show_network: false` 可将其移除。
- 在客户机详情中（名称旁的箭头），两条曲线显示 `history_hours` 时段内的流入和流出速率，并标出时段峰值。

## ZFS、Ceph、备份、证书、订阅、复制与 HA

| 信息 | 集成实体 | 显示方式 |
|---|---|---|
| **ZFS 池** | 设备 “ZFS 节点: 池”（状态和占用率，默认启用） | 存储分区中的磁贴；池不是 `ONLINE` 时显示红色边框和状态（`DEGRADED`、`FAULTED`…）；“ZFS 池降级”胶囊 |
| **Ceph** | 集群的 “Ceph health” 和 “Ceph used percentage”（容量另需 “Ceph used” / “Ceph total”），**默认禁用** | 存储分区中的 “Ceph” 磁贴；橙色（警告）或红色（错误）胶囊 |
| **无备份的客户机** | 集群的 “Guests without backup”（需要集成的可选集群管理数据） | “2 个客户机无备份”胶囊（悬停显示列表），并在每个相关客户机上显示徽章；`include` / `exclude` 生效，`show_backup: false` 会同时移除两者 |
| **证书** | 节点的 “Certificate expires”，**默认禁用** | 过期前 30 天显示橙色胶囊，剩余 7 天起或过期后显示红色（`thresholds.certificate`） |
| **订阅** | 节点的 “Subscription”，**默认禁用** | 订阅已过期、无效或被暂停时显示红色胶囊（无订阅时不显示） |
| **复制** | 节点的 “Replication failing”，**默认禁用** | 红色“复制失败”胶囊（悬停显示任务和错误），并在相关客户机上显示徽章 |
| **高可用性** | 集群的 “HA armed state”、“HA resources in error”、“CRM master stale”（可选集群管理数据） | HA 被停用、有资源出错或管理器停止响应时显示胶囊；集群磁贴上显示 HA 状态 |

有多个节点时，证书、订阅和复制胶囊会加上“节点 ·”前缀。胶囊受 `show_alerts` 控制，磁贴受 `show_storage` 控制。

## 备份

集成会报告每个节点 **上次完成的备份任务**（实体 “Last backup”、“Backup status” 和 “Backup duration”，**默认禁用**）以及 **进行中的任务**（“Backup running”，默认启用）。卡片这样使用它们：

| 内容 | 显示方式 |
|---|---|
| 上次任务 | 在节点信息行中显示：“上次备份 · 14 分钟 · OK”；悬停显示 Proxmox 的结论、任务包含的客户机和用户。任务失败时为红色 |
| 失败的任务 | 红色胶囊“节点 · 备份失败（job errors）” |
| 上次任务过旧 | 26 小时后显示橙色胶囊，50 小时后显示红色（“上次备份于 3 天 2 小时前”，`thresholds.backup_age`）：悄然停止的计划会因此显现 |
| 进行中的任务 | 胶囊“备份进行中 · 3 个客户机 · 12 分钟”，并在每个正在备份的客户机上显示动画徽章 |
| 未被任何任务覆盖的客户机 | 胶囊和徽章“2 个客户机无备份”（集成的可选集群管理数据） |
| “备份”分区 | 每个节点一行（时长、耗时、客户机、结论或进行中的任务），以及无备份客户机的列表。位置由 `section_order` 设置；`show_backup_section: false` 可将其移除 |

### 从卡片发起备份

集成的 “Back up now” 和 “Back up all” 按钮只有在集成选项中选择了备份存储时才能使用。设置卡片的 `backup` 选项后，“⋯”菜单会自行使用集成的 `proxmoxve_custom.backup` 动作，向你选择的存储发起备份：

```yaml
backup:
  storage: pbs        # Proxmox 存储的 ID（Datacenter → Storage）
  mode: snapshot      # snapshot（默认，不中断）| suspend | stop
```

已在进行的任务不会重复发起（`skip_if_running`）。卡片顶部的消息会说明 Proxmox 是否接受了备份，或拒绝的原因（缺少权限、未知存储…）。集成所用的用户需要客户机上的 `VM.Backup` 权限和存储上的 `Datastore.AllocateSpace` 权限。也可在可视化编辑器中设置（“从卡片发起的备份”）。

> 集成只知道每个节点的 **上一次** 任务，没有按客户机记录的日期：不在该任务中的客户机没有可靠的日期，因此卡片宁可不显示，也不显示错误的日期。

## 筛选与重命名客户机

```yaml
type: custom:proxmox-card
exclude:
  - openwrt        # 按名称（或名称的一部分）
  - "120"          # 按 ID
guests:
  "104":           # 键 = ID 或完整名称
    name: Router
    icon: mdi:router-wireless
  docker:
    icon: mdi:docker
```

- **数字** 值匹配完全相同的 ID；**文本** 匹配完整名称或名称的一部分（不区分大小写）。
- `include` 和 `exclude` 在所有地方生效：列表、标题栏计数和排序。两者同时设置时以 `exclude` 为准。
- `include` 和 `exclude` 也可在可视化编辑器中设置（“筛选”）。名称和图标（`guests`）位于编辑器的“客户机名称和图标”分区（每个找到的客户机一行，键 = ID），也可在 YAML 中设置。
- 按名称排序时使用显示的名称，即自定义名称。

## 单个客户机卡片

要在仪表盘的其他位置单独显示一台虚拟机或一个容器，请从卡片选择器中添加 “Proxmox Guest Card”，或使用 YAML：

```yaml
type: custom:proxmox-guest-card
guest: 104            # 客户机的 ID 或名称
show_details: true    # 默认展开 CPU / 内存 / 网络曲线和告警
```

它与主卡片中的磁贴相同（仪表、网络、徽章、按钮和“⋯”菜单），但没有标题栏和分区。主卡片的显示选项同样适用（`show_actions`、`show_history`、`show_network`、`show_ip`、`show_badges`、`show_snapshots`、`show_host_share`、`tap_action`、`thresholds`、`language`…），可视化编辑器会列出找到的客户机。

## 仪表阈值

| 仪表 | 橙色起点 | 红色起点 |
|---|---|---|
| `cpu` | 70 % | 90 % |
| `memory` | 80 % | 95 % |
| `disk`（节点、客户机、存储） | 80 % | 90 % |
| `temperature`（物理磁盘） | 55 °C | 70 °C |
| `wear`（磁盘磨损） | 70 % | 90 % |
| `io`（节点 IO delay） | 5 % | 15 % |
| `pressure`（客户机压力，%） | 10 % | 30 % |
| `cpu_temperature`（节点 CPU 温度） | 75 °C | 90 °C |
| `forecast`（按最近 7 天的速度，距存储写满的天数；越小越严重） | 30 天 | 7 天 |
| `backup_age`（距节点上次完成备份的小时数） | 26 小时 | 50 小时 |
| `snapshot_age`（距客户机最旧快照创建的天数） | 14 天 | 30 天 |
| `certificate`（距节点证书过期的天数；越小越严重） | 30 天 | 7 天（过期后也为红色） |

可以只覆盖部分值；其余值保持默认。

## 颜色与主题

卡片使用 Home Assistant 主题的颜色（`--success-color`、`--warning-color`、`--error-color`…）。主题也可以只为此卡片设置颜色：

```yaml
# 在主题中（themes.yaml）
my_theme:
  proxmox-card-accent: "#1e88e5"     # 强调色（卡片的 accent: 选项优先）
  proxmox-card-ok: "#2e7d32"         # 绿色：在线、正常仪表
  proxmox-card-warning: "#f9a825"    # 橙色
  proxmox-card-critical: "#c62828"   # 红色
  proxmox-card-off: "#9e9e9e"        # 已停止、未知
  proxmox-card-tile: "rgba(127,127,127,.08)"   # 磁贴背景
  proxmox-card-line: "rgba(127,127,127,.15)"   # 线条和边框
```

在主题中，每个名称都会成为 CSS 变量 `--proxmox-card-…`。不使用主题时也可以用 card-mod 设置这些变量，但并非必需。

## 使用了哪些实体？

卡片遍历平台为 `proxmoxve_custom` 的实体，按设备分组，然后根据翻译键或标识符识别其作用：

| 设备 | 读取的作用 |
|---|---|
| **节点** | 状态、CPU、内存（% 或已用 / 总量）、磁盘（% 或已用 / 总量）、交换分区、运行时间、1 / 5 / 15 分钟负载、IO delay、温度（硬件传感器，无翻译键）、版本、复制失败、“⋯”按钮（start_all、stop_all、suspend_all、backup_all、reboot、shutdown、wakeonlan）、证书过期、订阅、可用更新及更新数量、更新实体（`update`，新的 Proxmox VE 版本）、备份进行中、任务失败 |
| **虚拟机（QEMU）** 和 **容器（LXC）** | 状态（若存在原始 “Status” 则显示详细状态）、当前节点、CPU、内存、磁盘、IP 地址、运行时间、已锁定、客户机代理、健康状况、主机占比（CPU / 内存）、start / shutdown / reboot / stop / snapshot 按钮以及“⋯”菜单中的按钮（suspend、resume、hibernate、reset、backup、unlock） |
| **存储**（`Storage 节点/名称`） | 已用磁盘（%）、存储已激活 |
| **物理磁盘**（`Disk 节点: 型号`） | 健康状况、温度、磨损（或剩余寿命）、通电时间、通电次数、不安全关机次数 |
| **ZFS 池**（`ZFS 节点: 池`） | 状态、占用率（%）、大小、已用 |
| **Proxmox Cluster** | CPU、内存、法定人数、Ceph 健康状况和占用率、无备份的客户机、HA 状态（启用 / 停用）、出错的 HA 资源、HA 管理器无响应、启用 / 停用 HA 的按钮 |

设备类型根据其名称和型号推断（`Node …`、`QEMU … (109)`、`LXC … (516)`、`Storage …`、`Disk …`、`ZFS …`）。括号中的数字即为显示的 VMID。

> **重要**：集成的部分实体 **默认禁用**（内存、按钮等）。如果仪表显示“–”或缺少按钮，请启用该实体：设置 → 设备与服务 → *Proxmox VE Custom* → 该设备 → 已禁用的实体 → ⚙ → **启用**，必要时重新加载集成。

## 操作按钮

| 按钮 | 显示条件 | 使用的实体 |
|---|---|---|
| 启动 | 客户机已停止 | “Start” 按钮 |
| 关机 | 客户机正在运行 | “Shutdown” 按钮 |
| 重启 | 客户机正在运行 | “Reboot” 按钮 |
| 强制停止 | 客户机正在运行且没有 “Shutdown” 按钮 | “Stop” 按钮 |

**关机**、**重启** 和 **强制停止** 需要在 4 秒内 **再次点击**（按钮会变红）。**启动** 会立即执行。

在 Proxmox 端，集成所用的用户需要 `VM.PowerMgmt` 权限；没有该权限时集成不会创建这些按钮。

### “⋯”菜单

其他操作位于“⋯”菜单中，在客户机按钮的右侧，以及节点或集群磁贴的右上角。菜单只提供当前状态下可执行的操作，并且只有在对应的按钮实体存在时才会显示（在集成中 **全部默认禁用**）。同一时间只能打开一个菜单；执行操作后菜单关闭。

| 位置 | 操作 | 显示条件 | 需确认 |
|---|---|---|---|
| 客户机 | 恢复 | 客户机已暂停或休眠 | 否 |
| 客户机 | 暂停、重置 | 客户机正在运行 | 是 |
| 客户机（虚拟机） | 休眠 | 虚拟机正在运行 | 是 |
| 客户机 | 立即备份 | 始终 | 是 |
| 客户机 | 解锁 | 客户机已锁定 | 是 |
| 节点 | 网络唤醒 | 节点离线 | 否 |
| 节点 | 启动 / 停止 / 暂停 / 备份所有客户机、重启节点、关闭节点 | 节点在线 | 是 |
| 集群 | 启用 / 停用 HA | 取决于 HA 状态 | 是 |

要隐藏所有按钮和菜单：`show_actions: false`。

> 没有对应实体的分区和信息（例如没有 SMART 磁盘、没有客户机代理）不会显示。

## 故障排除

| 症状 | 可能原因 / 解决方法 |
|---|---|
| “未找到 Proxmox 实体” | 未安装 Proxmox VE Custom 集成，或其选项中没有跟踪任何节点 / 客户机。仅有 Home Assistant 内置的 Proxmox VE 集成时，卡片找不到任何可用内容 |
| 卡片选择器中没有此卡片 | 未添加资源，或缓存问题：检查 `/local/proxmox-card.js`（类型为模块）并按 Ctrl+F5 |
| 内存或磁盘仪表显示“–” | 内存 / 磁盘实体默认禁用：请启用（见上文）。已停止的容器会将磁盘报告为“未知” |
| 没有按钮 | `button.*` 实体被禁用，或 Proxmox 中缺少 `VM.PowerMgmt` 权限。可视化编辑器会在“电源按钮”选项下提示（“6 个客户机中有 6 个有电源按钮…”或“未找到电源按钮…”） |
| 缺少某个客户机 | 模板从不被跟踪；还请检查 `node` 和 `show_stopped` |
| 不显示 IP | 缺少 “IP address” 传感器：需要客户机代理（虚拟机）或 `VM.Audit`（LXC） |
| 识别了错误的传感器、缺少信息 | 在卡片的可视化编辑器中点击 **复制诊断信息**（底部），然后[提交 issue](https://github.com/aubierr/ha-proxmox-card/issues/new/choose) 并粘贴：其中列出了卡片识别到的内容（设备、作用、被忽略的实体）以及版本。它包含你的实体 ID：发送前请检查 |

## 开发

本项目是一个无需构建步骤的 JavaScript 文件：[`dist/proxmox-card.js`](dist/proxmox-card.js)。

[`test/`](test/index.html) 中有一个使用模拟 `hass` 对象的测试页面。ES 模块无法通过 `file://` 加载，因此需要一个小型服务器：

```bash
python -m http.server 8765
# 然后打开 http://localhost:8765/test/index.html
```

测试页面参数：`?lang=en`（语言）、`?theme=dark`、`?w=560`（卡片宽度，px）、`?single=1`（单张卡片）、`?shot=1`（无按钮，用于截图）、`?cfg={…}`（合并到配置中的 JSON）、`?guest=104`（单个客户机卡片）、`?calm=1`（无告警）、`?legacy=1`（旧域）。图标从互联网加载（jsDelivr）。

README 截图（`docs/screenshots/`）是用无头模式的 Edge 或 Chrome 从此页面截取的：

```bash
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=800,2057 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-light.png "http://localhost:8765/test/index.html?lang=en&single=1&w=760&shot=1"
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=800,2057 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-dark.png "http://localhost:8765/test/index.html?lang=en&single=1&w=760&shot=1&theme=dark"
msedge --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=500,1871 --virtual-time-budget=15000 --screenshot=docs/screenshots/card-mobile.png "http://localhost:8765/test/index.html?lang=fr&single=1&w=460&shot=1&theme=dark&cfg=%7B%22node%22%3A%22pve%22%7D"
```

窗口高度（`--window-size`）必须与卡片高度一致：卡片变高时请相应调整。

在线演示由同一页面生成：`node test/demo/build.mjs` 会写入 `test/demo/out/`（包含模拟数据和内嵌图标的页面，以及卡片的副本），可作为静态页面发布。

### 自动检查

工作流 [`validate.yml`](.github/workflows/validate.yml) 在每次 push 时以及每周运行：

- **HACS**：官方仓库校验（[hacs/action](https://github.com/hacs/action)）；
- **JavaScript**：模块语法检查；
- **翻译**：`node test/check-i18n.mjs` 检查卡片和编辑器的 20 种语言是否完整，包括复数形式（“1 failed task”、“5 nieudanych zadań”）；
- **辅助函数**：`node test/check-format.mjs` 检查容量格式、网络速率、写满预测和网络曲线；
- **DOM**：`node test/check-dom.mjs` 检查卡片的原地更新（只修改变化的部分，图标内容保持不变）；
- **实体**：`node test/check-roles.mjs` 检查分配给集成每个实体的作用（120 个翻译键）。如果集成新增或重命名了实体，请将其加入测试表；
- **版本**：`node test/check-version.mjs` 检查卡片（`VERSION`）、更新日志第一条以及（打标签时的）标签是否为同一版本。

### 发布版本

1. 更新 [`dist/proxmox-card.js`](dist/proxmox-card.js) 中的 `VERSION`，并在 [`CHANGELOG.md`](CHANGELOG.md) 顶部添加 `## x.y.z` 条目。
2. 推送到 `main`，然后推送标签：`git tag vx.y.z && git push origin vx.y.z`。
3. 工作流 [`release.yml`](.github/workflows/release.yml) 会重新运行检查，并使用更新日志中该版本的说明发布 GitHub release；随后 HACS 会提供该版本。

更新日志使用法语编写。

## 致谢

- 感谢 [dougiteixeira/proxmoxve](https://github.com/dougiteixeira/proxmoxve) 提供 Proxmox VE 集成。

## 许可证

[MIT](LICENSE)
