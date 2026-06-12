## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端层"
        "React App"
        "Three.js 3D场景"
        "游戏状态管理"
        "UI组件(HUD)"
    end

    subgraph "数据层"
        "LocalStorage 持久化"
        "路线生成器"
    end

    "React App" --> "Three.js 3D场景"
    "React App" --> "游戏状态管理"
    "React App" --> "UI组件(HUD)"
    "游戏状态管理" --> "Three.js 3D场景"
    "游戏状态管理" --> "LocalStorage 持久化"
    "路线生成器" --> "Three.js 3D场景"
```

## 2. 技术说明

- 前端框架：React@18 + TypeScript
- 3D渲染：three.js + @react-three/fiber + @react-three/drei
- 样式：Tailwind CSS@3
- 构建工具：Vite
- 状态管理：React useState/useReducer（无需外部状态库）
- 数据持久化：LocalStorage（保存攀爬记录）
- 后端：无
- 数据库：无

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 游戏主页，难度选择和历史记录 |
| /climb/:difficulty | 攀岩场景，difficulty 为 easy/medium/hard |
| /result/:id | 结果页面，展示攀爬结果 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    Route {
        string id
        string difficulty
        number holdCount
        array holds
    }
    Hold {
        string id
        string type
        number x
        number y
        number z
        string color
    }
    ClimberState {
        string leftHandHoldId
        string rightHandHoldId
        string leftFootHoldId
        string rightFootHoldId
        number stamina
        number height
    }
    Record {
        string id
        string difficulty
        boolean completed
        number time
        number height
        string date
    }
    Route ||--o{ Hold : contains
```

### 4.2 核心数据结构

```typescript
interface Hold {
  id: string
  type: 'hand' | 'foot' | 'both' | 'rest'
  position: [number, number, number]
  color: string
  radius: number
}

interface ClimberState {
  leftHand: string | null
  rightHand: string | null
  leftFoot: string | null
  rightFoot: string | null
  stamina: number
  isMoving: boolean
}

interface GameRecord {
  id: string
  difficulty: 'easy' | 'medium' | 'hard'
  completed: boolean
  timeSeconds: number
  maxHeight: number
  date: string
}

interface RouteConfig {
  difficulty: 'easy' | 'medium' | 'hard'
  holds: Hold[]
  startHolds: { leftHand: string; rightHand: string; leftFoot: string; rightFoot: string }
  topHoldId: string
}
```

## 5. 核心模块设计

### 5.1 路线生成器 (RouteGenerator)
- 根据难度参数生成岩点位置
- 确保每两个相邻岩点之间的距离在可达范围内
- 确保至少存在一条可到达顶部的路径
- 休息点均匀分布在路线上

### 5.2 攀爬逻辑 (ClimbingLogic)
- 判断岩点可达性（距离 + 类型匹配）
- 计算耐力消耗和恢复
- 判断掉落条件（力竭 / 无支撑点）
- 判断到达顶部条件

### 5.3 角色动画 (CharacterAnimator)
- 四肢IK目标点插值动画
- 身体重心随四肢位置自动调整
- 掉落时的下坠动画
- 攀爬时的身体摆动微动画

### 5.4 相机控制 (CameraController)
- 跟随角色高度平滑上移
- 限制相机范围在岩壁区域内
- 掉落时相机拉远效果

## 6. 性能优化策略
- 岩点使用 InstancedMesh 减少绘制调用
- 角色使用简单几何体组合，无骨骼动画
- 岩壁纹理使用程序化生成，不加载外部贴图
- 只渲染视口内的岩点
- 使用 React.memo 减少不必要的重渲染
