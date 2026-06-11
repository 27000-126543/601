## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A["React 18 + TypeScript"]
        B["Tailwind CSS"]
        C["Zustand 状态管理"]
        D["React Router"]
        E["Canvas / SVG 可视化"]
    end
    subgraph "后端层"
        F["Express + TypeScript"]
        G["REST API"]
        H["WebSocket 实时通信"]
        I["定时任务调度"]
    end
    subgraph "数据层"
        J["SQLite 数据库"]
        K["Mock 初始数据"]
    end
    A --> G
    A --> H
    F --> J
    F --> K
    I --> J
```

## 2. 技术说明

- **前端**：React@18 + TailwindCSS@3 + Vite + Zustand + React Router
- **初始化工具**：vite-init（react-express-ts模板）
- **后端**：Express@4 + TypeScript（ESM格式）
- **数据库**：SQLite（better-sqlite3），内置Mock数据
- **实时通信**：WebSocket（ws库），用于包裹位置更新与事件推送
- **可视化**：Canvas API 绘制地图与热力图，SVG绘制雷达图
- **PDF生成**：jsPDF + html2canvas

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 总览大厅 - 魔法世界地图、实时动态、数据面板 |
| `/post-office` | 邮局管理 - 邮局信息、信使列表、路线编辑、寄信 |
| `/tracking` | 邮件追踪 - 追踪地图、包裹详情、事件处理 |
| `/market` | 交易市场 - 商品列表、挂售、价格走势 |
| `/guild` | 公会大厅 - 公会信息、联合邮局、传送塔 |
| `/report` | 周报中心 - 热力图、送达率曲线、PDF导出 |
| `/leaderboard` | 排行榜 - 邮件总量、送达率、邮局等级排名 |

## 4. API定义

### 4.1 邮局相关

```typescript
interface PostOffice {
  id: string;
  name: string;
  level: number;
  capacity: number;
  speedBonus: number;
  deliveryBonus: number;
  ownerId: string;
  guildId?: string;
  createdAt: string;
}

// GET /api/post-offices - 获取玩家邮局列表
// POST /api/post-offices - 创建邮局
// PUT /api/post-offices/:id - 升级邮局
```

### 4.2 信使相关

```typescript
interface Messenger {
  id: string;
  name: string;
  rarity: "common" | "rare" | "epic" | "legendary";
  speed: number;
  endurance: number;
  magicResist: number;
  luck: number;
  equipment: Equipment[];
  ownerId: string;
  status: "idle" | "delivering" | "rescuing";
}

interface Equipment {
  id: string;
  name: string;
  type: "boots" | "cloak" | "amulet" | "scroll";
  speedBonus: number;
  resistBonus: number;
  luckBonus: number;
}

// GET /api/messengers - 获取信使列表
// POST /api/messengers/recruit - 招募信使
// PUT /api/messengers/:id/equip - 装备物品
```

### 4.3 路线相关

```typescript
interface Route {
  id: string;
  name: string;
  nodes: RouteNode[];
  totalDistance: number;
  baseTime: number;
  baseRisk: number;
}

interface RouteNode {
  id: string;
  name: string;
  x: number;
  y: number;
  type: "post_office" | "waypoint" | "teleport_tower";
}

// GET /api/routes - 获取路线列表
// POST /api/routes - 创建路线
// PUT /api/routes/:id - 编辑路线
```

### 4.4 邮件相关

```typescript
interface Mail {
  id: string;
  senderId: string;
  receiverId: string;
  messengerId: string;
  routeId: string;
  status: "pending" | "in_transit" | "event" | "rescuing" | "delivered" | "failed";
  currentLocation: { x: number; y: number };
  progress: number;
  estimatedTime: number;
  remainingTime: number;
  riskProbability: number;
  events: MailEvent[];
  score?: DeliveryScore;
  createdAt: string;
}

interface MailEvent {
  id: string;
  type: "storm" | "bandit" | "magic_surge" | "lost";
  description: string;
  impact: number;
  resolvedAt?: string;
  resolution?: "rescue" | "reroute" | "scroll";
}

interface DeliveryScore {
  timeliness: number;
  completeness: number;
  totalPoints: number;
  stampsEarned: Stamp[];
  reputationChange: number;
}

// GET /api/mails - 获取邮件列表
// POST /api/mails/send - 寄送邮件
// PUT /api/mails/:id/rescue - 派遣救援
// PUT /api/mails/:id/reroute - 调整路线
// WebSocket: ws/mails/track - 实时包裹位置更新
// WebSocket: ws/mails/events - 实时事件推送
```

### 4.5 交易相关

```typescript
interface TradeItem {
  id: string;
  itemType: "messenger" | "scroll";
  itemId: string;
  sellerId: string;
  price: number;
  suggestedMin: number;
  suggestedMax: number;
  avgPrice7d: number;
  createdAt: string;
}

interface TradeHistory {
  id: string;
  itemType: string;
  itemName: string;
  price: number;
  tradedAt: string;
}

// GET /api/trade/listings - 获取商品列表
// POST /api/trade/list - 挂售商品
// POST /api/trade/buy/:id - 购买商品
// GET /api/trade/price-suggestion/:itemType/:itemId - 获取价格建议
// GET /api/trade/history - 获取成交历史
```

### 4.6 公会相关

```typescript
interface Guild {
  id: string;
  name: string;
  level: number;
  memberCount: number;
  jointPostOffices: JointPostOffice[];
  teleportTowers: TeleportTower[];
}

interface JointPostOffice {
  id: string;
  level: number;
  speedBonus: number;
  deliveryBonus: number;
  upgradeRequirements: Material[];
  currentContributions: Contribution[];
}

interface TeleportTower {
  id: string;
  level: number;
  rangeBonus: number;
  upgradeRequirements: Material[];
  currentContributions: Contribution[];
}

// GET /api/guild - 获取公会信息
// POST /api/guild/contribute - 捐献材料
// GET /api/guild/members - 获取成员列表
```

### 4.7 排行榜相关

```typescript
interface LeaderboardEntry {
  rank: number;
  playerId: string;
  playerName: string;
  value: number;
  trend: "up" | "down" | "same";
}

// GET /api/leaderboard/mail-volume - 邮件总量排行
// GET /api/leaderboard/delivery-rate - 送达率排行
// GET /api/leaderboard/post-office-level - 邮局等级排行
```

### 4.8 周报相关

```typescript
interface WeeklyReport {
  weekStart: string;
  weekEnd: string;
  routeHeatmap: { routeId: string; frequency: number }[];
  deliveryRateCurve: { date: string; rate: number }[];
  priceTrends: { itemType: string; date: string; avgPrice: number; volume: number }[];
  messengerStats: { messengerId: string; attributes: { speed: number; endurance: number; magicResist: number; luck: number }; deliveries: number; successRate: number }[];
}

// GET /api/reports/weekly - 获取周报数据
// GET /api/reports/weekly/pdf - 导出PDF
```

## 5. 服务器架构图

```mermaid
graph LR
    A["Controller层"] --> B["Service层"]
    B --> C["Repository层"]
    C --> D["SQLite数据库"]
```

- **Controller层**：处理HTTP请求参数校验与响应格式化
- **Service层**：业务逻辑（时间计算、风险概率、评分、定价建议）
- **Repository层**：数据库CRUD操作

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    "Player" ||--o{ "PostOffice" : owns
    "Player" ||--o{ "Messenger" : owns
    "Player" }o--o| "Guild" : belongs_to
    "PostOffice" ||--o{ "Route" : has
    "PostOffice" ||--o{ "Mail" : sends
    "Messenger" ||--o{ "Mail" : delivers
    "Route" ||--o{ "Mail" : uses
    "Mail" ||--o{ "MailEvent" : triggers
    "Mail" ||--o| "DeliveryScore" : has
    "Guild" ||--o{ "JointPostOffice" : manages
    "Guild" ||--o{ "TeleportTower" : owns
    "JointPostOffice" ||--o{ "Contribution" : receives
    "TeleportTower" ||--o{ "Contribution" : receives
    "Player" ||--o{ "TradeListing" : sells
    "Player" ||--o{ "TradeListing" : buys
```

### 6.2 数据定义语言

```sql
CREATE TABLE players (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  reputation INTEGER DEFAULT 100,
  points INTEGER DEFAULT 0,
  guild_id TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE post_offices (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  level INTEGER DEFAULT 1,
  capacity INTEGER DEFAULT 10,
  speed_bonus REAL DEFAULT 0,
  delivery_bonus REAL DEFAULT 0,
  owner_id TEXT NOT NULL,
  guild_id TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (owner_id) REFERENCES players(id)
);

CREATE TABLE messengers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  rarity TEXT NOT NULL CHECK(rarity IN ('common','rare','epic','legendary')),
  speed INTEGER NOT NULL,
  endurance INTEGER NOT NULL,
  magic_resist INTEGER NOT NULL,
  luck INTEGER NOT NULL,
  owner_id TEXT NOT NULL,
  status TEXT DEFAULT 'idle' CHECK(status IN ('idle','delivering','rescuing')),
  FOREIGN KEY (owner_id) REFERENCES players(id)
);

CREATE TABLE equipment (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('boots','cloak','amulet','scroll')),
  speed_bonus INTEGER DEFAULT 0,
  resist_bonus INTEGER DEFAULT 0,
  luck_bonus INTEGER DEFAULT 0,
  messenger_id TEXT,
  FOREIGN KEY (messenger_id) REFERENCES messengers(id)
);

CREATE TABLE routes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  nodes TEXT NOT NULL,
  total_distance REAL NOT NULL,
  base_time INTEGER NOT NULL,
  base_risk REAL NOT NULL,
  post_office_id TEXT NOT NULL,
  FOREIGN KEY (post_office_id) REFERENCES post_offices(id)
);

CREATE TABLE mails (
  id TEXT PRIMARY KEY,
  sender_id TEXT NOT NULL,
  receiver_id TEXT NOT NULL,
  messenger_id TEXT NOT NULL,
  route_id TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending','in_transit','event','rescuing','delivered','failed')),
  current_x REAL DEFAULT 0,
  current_y REAL DEFAULT 0,
  progress REAL DEFAULT 0,
  estimated_time INTEGER NOT NULL,
  remaining_time INTEGER DEFAULT 0,
  risk_probability REAL NOT NULL,
  score_json TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (sender_id) REFERENCES players(id),
  FOREIGN KEY (messenger_id) REFERENCES messengers(id),
  FOREIGN KEY (route_id) REFERENCES routes(id)
);

CREATE TABLE mail_events (
  id TEXT PRIMARY KEY,
  mail_id TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('storm','bandit','magic_surge','lost')),
  description TEXT NOT NULL,
  impact REAL NOT NULL,
  resolved_at TEXT,
  resolution TEXT CHECK(resolution IN ('rescue','reroute','scroll')),
  FOREIGN KEY (mail_id) REFERENCES mails(id)
);

CREATE TABLE guilds (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  level INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE joint_post_offices (
  id TEXT PRIMARY KEY,
  guild_id TEXT NOT NULL,
  level INTEGER DEFAULT 1,
  speed_bonus REAL DEFAULT 0,
  delivery_bonus REAL DEFAULT 0,
  upgrade_requirements TEXT NOT NULL,
  FOREIGN KEY (guild_id) REFERENCES guilds(id)
);

CREATE TABLE teleport_towers (
  id TEXT PRIMARY KEY,
  guild_id TEXT NOT NULL,
  level INTEGER DEFAULT 1,
  range_bonus REAL DEFAULT 0,
  upgrade_requirements TEXT NOT NULL,
  FOREIGN KEY (guild_id) REFERENCES guilds(id)
);

CREATE TABLE contributions (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL,
  target_type TEXT NOT NULL CHECK(target_type IN ('joint_post_office','teleport_tower')),
  target_id TEXT NOT NULL,
  material_type TEXT NOT NULL,
  amount INTEGER NOT NULL,
  contributed_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (player_id) REFERENCES players(id)
);

CREATE TABLE trade_listings (
  id TEXT PRIMARY KEY,
  item_type TEXT NOT NULL CHECK(item_type IN ('messenger','scroll')),
  item_id TEXT NOT NULL,
  seller_id TEXT NOT NULL,
  price INTEGER NOT NULL,
  suggested_min INTEGER NOT NULL,
  suggested_max INTEGER NOT NULL,
  avg_price_7d INTEGER NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (seller_id) REFERENCES players(id)
);

CREATE TABLE trade_history (
  id TEXT PRIMARY KEY,
  item_type TEXT NOT NULL,
  item_name TEXT NOT NULL,
  price INTEGER NOT NULL,
  buyer_id TEXT NOT NULL,
  seller_id TEXT NOT NULL,
  traded_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (buyer_id) REFERENCES players(id),
  FOREIGN KEY (seller_id) REFERENCES players(id)
);

CREATE TABLE stamps (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  rarity TEXT NOT NULL,
  image_url TEXT,
  description TEXT
);

CREATE TABLE player_stamps (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL,
  stamp_id TEXT NOT NULL,
  earned_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (player_id) REFERENCES players(id),
  FOREIGN KEY (stamp_id) REFERENCES stamps(id)
);
```
