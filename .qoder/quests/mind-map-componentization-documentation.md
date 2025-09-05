# 思维导图组件化重构设计文档

## 1. 概述

本文档详细描述了AI-Canvas项目中思维导图功能的组件化重构方案。通过合理的组件划分和模块化设计，提升代码的可维护性、可复用性和开发效率。

### 1.1 技术栈
- **前端框架**: React + TypeScript
- **状态管理**: Zustand
- **画布技术**: HTML5 Canvas + SVG
- **UI样式**: 内联样式（未来可扩展为CSS-in-JS或Tailwind）

### 1.2 设计目标
- 组件职责清晰，降低耦合度
- 支持多种视觉样式和交互模式
- 便于单元测试和维护
- 易于扩展新功能

## 2. 组件架构概览

```mermaid
graph TD
    A[MindMapPage] --> B[MindMapToolbar]
    A --> C[MindMapCanvas]
    C --> D[MindMapNode]
    C --> E[ConnectionLine]
    C --> F[CanvasGrid]
    C --> G[ViewportController]
    
    H[MindMapStore] --> A
    I[MindMapTypes] --> H
    
    subgraph "Core Components"
        B
        C
        D
        E
    end
    
    subgraph "Utility Components"
        F
        G
    end
    
    subgraph "Data Layer"
        H
        I
    end
```

## 3. 核心组件详解

### 3.1 MindMapCanvas - 画布容器组件

**功能职责**:
- 提供画布容器和视口管理
- 处理全局事件（鼠标拖拽、缩放、键盘快捷键）
- 管理节点和连接线的渲染
- 协调子组件间的交互

**组件接口**:
```typescript
interface MindMapCanvasProps {
  width?: number;
  height?: number;
  onNodeSelect?: (nodeId: string | null) => void;
  onNodeEdit?: (nodeId: string) => void;
}
```

**关键特性**:
- 支持平移和缩放操作
- 网格背景显示
- 视口变换管理
- 事件委托处理

**扩展建议**:
- 添加缩略图导航器
- 支持多选操作
- 实现撤销/重做功能
- 添加画布导出功能

### 3.2 MindMapNode - 节点组件

**功能职责**:
- 渲染单个思维导图节点
- 处理节点的拖拽、编辑、选择
- 管理节点样式和状态
- 提供节点操作工具栏

**组件接口**:
```typescript
interface MindMapNodeProps {
  node: MindMapNode;
  isSelected: boolean;
  isEditing: boolean;
  onStartEditing: () => void;
  onStopEditing: () => void;
  onMove: (x: number, y: number) => void;
  onStyleChange?: (style: Partial<NodeStyle>) => void;
}
```

**设计模式**:
- 受控组件模式 - 状态由父组件管理
- 事件委托 - 将操作通过回调传递给父组件
- 条件渲染 - 根据状态显示不同的UI

**扩展组件建议**:
```mermaid
graph LR
    A[MindMapNode] --> B[NodeContent]
    A --> C[NodeToolbar]
    A --> D[NodeResizer]
    A --> E[NodeConnector]
    
    B --> F[TextEditor]
    B --> G[IconRenderer]
    B --> H[ImageRenderer]
```

### 3.3 ConnectionLine - 连接线组件

**功能职责**:
- 渲染节点间的连接线
- 支持多种连线样式（直线、曲线、贝塞尔曲线）
- 计算连接点和箭头位置
- 处理连线的视觉效果

**组件接口**:
```typescript
interface ConnectionLineProps {
  connection: Connection;
  fromNode: MindMapNode;
  toNode: MindMapNode;
  animated?: boolean;
  interactive?: boolean;
}
```

**支持的连线类型**:
- `straight` - 直线连接
- `curved` - 二次贝塞尔曲线
- `bezier` - 三次贝塞尔曲线

**扩展功能**:
- 连线标签支持
- 动画效果
- 交互式编辑
- 自定义箭头样式

### 3.4 MindMapToolbar - 工具栏组件

**功能职责**:
- 提供思维导图的全局操作
- 管理导图的创建和基本信息显示
- 提供节点添加的快捷操作
- 显示当前选择状态

**组件接口**:
```typescript
interface MindMapToolbarProps {
  onCreateMap?: (title: string) => void;
  onAddNode?: (type: 'root' | 'child') => void;
  onExport?: (format: 'json' | 'png' | 'svg') => void;
}
```

**建议扩展**:
- 样式模板选择器
- 布局算法切换
- 导入/导出功能
- 协作功能入口

## 4. 状态管理架构

### 4.1 Store结构设计

```typescript
interface MindMapStore {
  // 数据状态
  mindMapData: MindMapData | null;
  selectedNodeId: string | null;
  viewport: MindMapViewport;
  
  // UI状态
  isEditing: boolean;
  editingNodeId: string | null;
  
  // 操作方法
  createMindMap: (title: string) => void;
  addChildNode: (parentId: string, title: string, content: string) => void;
  updateNode: (nodeId: string, updates: Partial<MindMapNode>) => void;
  deleteNode: (nodeId: string) => void;
  // ... 其他方法
}
```

### 4.2 数据流设计

```mermaid
sequenceDiagram
    participant U as User
    participant T as Toolbar
    participant C as Canvas
    participant N as Node
    participant S as Store
    
    U->>T: 点击"添加子节点"
    T->>S: addChildNode(parentId, title, content)
    S->>S: 更新mindMapData
    S->>C: 通知状态变更
    C->>N: 重新渲染节点
    N->>U: 显示新节点
```

## 5. 类型系统设计

### 5.1 核心数据类型

```typescript
// 节点定义
interface MindMapNode {
  id: string;
  title: string;
  content: string;
  position: Point2D;
  dimensions: Size2D;
  level: number;
  parentId?: string;
  children: string[];
  style: NodeStyle;
  collapsed: boolean;
}

// 样式系统
interface NodeStyle {
  backgroundColor: string;
  borderColor: string;
  textColor: string;
  fontSize: number;
  fontFamily: string;
  borderWidth: number;
  borderRadius: number;
  padding: number;
}
```

### 5.2 事件系统类型

```typescript
// 节点事件
type NodeEvent = 
  | { type: 'select'; nodeId: string }
  | { type: 'edit'; nodeId: string }
  | { type: 'move'; nodeId: string; position: Point2D }
  | { type: 'delete'; nodeId: string };

// 画布事件
type CanvasEvent =
  | { type: 'pan'; delta: Point2D }
  | { type: 'zoom'; factor: number; center: Point2D }
  | { type: 'click'; position: Point2D };
```

## 6. 组件开发指南

### 6.1 组件开发规范

**命名规范**:
- 组件名使用PascalCase：`MindMapNode`
- 接口名以Props结尾：`MindMapNodeProps`
- 事件处理函数以handle开头：`handleNodeClick`

**文件结构**:
```
src/components/MindMap/
├── MindMapCanvas/
│   ├── index.tsx
│   ├── MindMapCanvas.tsx
│   ├── MindMapCanvas.test.tsx
│   └── types.ts
├── MindMapNode/
│   ├── index.tsx
│   ├── MindMapNode.tsx
│   ├── NodeToolbar.tsx
│   ├── MindMapNode.test.tsx
│   └── types.ts
└── ConnectionLine/
    ├── index.tsx
    ├── ConnectionLine.tsx
    ├── ConnectionLine.test.tsx
    └── types.ts
```

### 6.2 性能优化策略

**渲染优化**:
- 使用React.memo避免不必要的重渲染
- 实现虚拟化渲染大量节点
- 使用useMemo缓存计算结果

**事件优化**:
- 事件委托减少事件监听器数量
- 防抖处理频繁的用户操作
- 使用requestAnimationFrame优化动画

**示例代码**:
```typescript
const MindMapNode = React.memo<MindMapNodeProps>(({ node, isSelected }) => {
  const memoizedStyle = useMemo(() => ({
    ...baseStyle,
    ...node.style,
    boxShadow: isSelected ? '0 0 0 2px #3b82f6' : 'none'
  }), [node.style, isSelected]);
  
  return <div style={memoizedStyle}>{node.title}</div>;
});
```

### 6.3 测试策略

**单元测试覆盖范围**:
- 组件渲染测试
- 事件处理测试
- 状态变更测试
- 边界条件测试

**测试示例**:
```typescript
describe('MindMapNode', () => {
  it('should render node title correctly', () => {
    const mockNode = { id: '1', title: 'Test Node', ... };
    render(<MindMapNode node={mockNode} isSelected={false} />);
    expect(screen.getByText('Test Node')).toBeInTheDocument();
  });
  
  it('should handle node selection', () => {
    const onSelect = jest.fn();
    const { container } = render(
      <MindMapNode node={mockNode} onSelect={onSelect} />
    );
    fireEvent.click(container.firstChild);
    expect(onSelect).toHaveBeenCalledWith(mockNode.id);
  });
});
```

## 7. 可扩展性设计

### 7.1 插件系统架构

```typescript
interface MindMapPlugin {
  name: string;
  version: string;
  install: (context: MindMapContext) => void;
  uninstall: () => void;
}

interface MindMapContext {
  store: MindMapStore;
  components: ComponentRegistry;
  eventBus: EventBus;
}
```

### 7.2 主题系统设计

```typescript
interface ThemeDefinition {
  name: string;
  nodeStyles: Record<string, NodeStyle>;
  connectionStyles: Record<string, ConnectionStyle>;
  canvasStyle: CanvasStyle;
}

const darkTheme: ThemeDefinition = {
  name: 'dark',
  nodeStyles: {
    root: { backgroundColor: '#2a2a2a', textColor: '#ffffff' },
    child: { backgroundColor: '#3a3a3a', textColor: '#ffffff' }
  },
  // ...
};
```

### 7.3 布局算法扩展

```typescript
interface LayoutAlgorithm {
  name: string;
  calculate: (nodes: MindMapNode[], connections: Connection[]) => LayoutResult;
}

const radialLayout: LayoutAlgorithm = {
  name: 'radial',
  calculate: (nodes, connections) => {
    // 径向布局算法实现
    return { nodePositions: new Map() };
  }
};
```

## 8. 开发最佳实践

### 8.1 代码组织原则
- 单一职责原则：每个组件只负责一个特定功能
- 开闭原则：对扩展开放，对修改封闭
- 依赖倒置：依赖抽象而非具体实现

### 8.2 错误处理策略
- 使用Error Boundary捕获组件错误
- 实现优雅降级机制
- 提供用户友好的错误提示

### 8.3 可访问性支持
- 支持键盘导航
- 提供ARIA标签
- 支持屏幕阅读器
- 确保足够的颜色对比度

## 9. 未来发展规划

### 9.1 短期目标
- 完善现有组件的单元测试
- 实现组件样式的主题化
- 添加更多连线样式选项
- 优化大规模节点的渲染性能

### 9.2 中期目标
- 实现协作编辑功能
- 添加丰富的导入导出格式
- 支持自定义节点类型
- 实现撤销/重做功能

### 9.3 长期目标
- 构建完整的插件生态系统
- 支持AI辅助的智能布局
- 实现多媒体内容支持
- 构建移动端适配版本