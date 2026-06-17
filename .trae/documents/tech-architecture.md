## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A["React 应用"] --> B["Three.js 3D渲染"]
        A --> C["侧栏控制面板"]
        B --> D["InstancedMesh 地形网格"]
        B --> E["OrbitControls 视角控制"]
        C --> F["深度滑块"]
        C --> G["体积计算显示"]
        C --> H["恢复地貌按钮"]
    end
    subgraph "发布层"
        I["Vite 构建产物"] --> J["Nginx Docker 静态服务"]
    end
    A --> I
```

## 2. 技术说明

- **前端**：React@18 + TypeScript + Tailwind CSS@3 + Vite
- **3D渲染**：three + @react-three/fiber + @react-three/drei
- **状态管理**：zustand
- **初始化工具**：vite-init (react-ts 模板)
- **后端**：无
- **发布**：Docker + Nginx 静态托管

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 三维地形展示主页（唯一页面） |

## 4. 核心数据结构

### 4.1 地形高度数据

- 100×100 网格，每格 1m×1m
- 高度值范围 0–8m，使用 Perlin 噪声生成模拟自然地形
- 数据内置为常量数组 `Float32Array(10000)`

### 4.2 体积计算公式

```
V = Σ(max(0, h_orig(i,j) - depth_cutoff)) × A_cell
```

其中：
- `h_orig(i,j)` = 网格(i,j)的原始高度
- `depth_cutoff` = 开挖基准面高度 = 最高点高度 - 开挖深度
- `A_cell` = 单格面积 = 1m²
- 实际下沉量 = max(0, h_orig(i,j) - depth_cutoff)

### 4.3 状态模型（Zustand Store）

```typescript
interface TerrainStore {
  excavationDepth: number;       // 0–5 开挖深度
  setExcavationDepth: (d: number) => void;
  resetTerrain: () => void;
}
```

## 5. 组件架构

```
App
├── Sidebar                    // 侧栏控制面板
│   ├── DepthSlider           // 开挖深度滑块
│   ├── VolumeDisplay         // 体积数值 + 公式
│   └── ResetButton           // 恢复地貌按钮
└── TerrainCanvas             // 3D画布容器
    ├── TerrainMesh           // InstancedMesh 地形网格
    └── CameraControls        // OrbitControls + 双击重置
```

## 6. 性能策略

- **InstancedMesh**：10000个方柱使用单一 InstancedMesh，避免独立 Mesh 开销
- **矩阵更新**：仅在深度变化时更新实例矩阵，使用 `useFrame` 按需刷新
- **颜色更新**：使用 InstancedMesh 的 `setColorAt` 批量更新颜色
- **滑块节流**：滑块 onChange 使用 requestAnimationFrame 节流

## 7. Docker 发布

- 多阶段构建：node 构建阶段 + nginx 运行阶段
- Nginx 配置 SPA 回退与缓存策略
- 暴露端口 80
