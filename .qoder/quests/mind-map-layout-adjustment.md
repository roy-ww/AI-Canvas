# 思维导图布局调整设计

## 概览

本设计旨在将现有的思维导图页面布局从传统的页面结构调整为全屏画布模式，提供更加沉浸式的思维导图编辑体验。主要变更包括移除页面标题和功能说明区域，将工具栏固定在画布右上方，让整个视口成为一个可无限扩展的思维导图画布。

## 技术架构

### 当前架构分析

项目采用React + TypeScript技术栈，基于组件化设计：

```mermaid
graph TB
    A[MindMapPage] --> B[页面标题区域]
    A --> C[MindMapToolbar]
    A --> D[MindMapCanvas]
    A --> E[功能说明区域]
    
    D --> F[MindMapNode]
    D --> G[ConnectionLine]
    D --> H[ViewportController]
    D --> I[CanvasGrid]
    
    C --> J[创建思维导图]
    C --> K[添加节点操作]
    C --> L[导入导出功能]
```

### 目标架构设计

调整后的架构将简化页面结构，突出画布功能：

```mermaid
graph TB
    A[MindMapPage - 全屏容器] --> B[MindMapCanvas - 全屏画布]
    A --> C[FloatingToolbar - 浮动工具栏]
    
    B --> D[MindMapNode]
    B --> E[ConnectionLine]
    B --> F[ViewportController]
    B --> G[CanvasGrid]
    
    C --> H[快速操作按钮]
    C --> I[节点操作工具]
    C --> J[视图控制工具]
```

## 组件架构调整

### 1. MindMapPage 页面组件重构

#### 当前布局结构
- 固定宽度容器（maxWidth: 1400px）
- 页面标题和描述
- 工具栏水平布局
- 固定尺寸画布（1200x700）
- 功能说明区域

#### 目标布局结构
- 全屏视口布局（100vw x 100vh）
- 无边距容器
- 浮动工具栏（固定在右上角）
- 全屏自适应画布
- 移除标题和说明区域

#### 布局样式设计

```css
/* 全屏容器样式 */
.fullscreen-container {
  width: 100vw;
  height: 100vh;
  margin: 0;
  padding: 0;
  overflow: hidden;
  position: relative;
  background-color: #000000;
}

/* 浮动工具栏样式 */
.floating-toolbar {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 1000;
  background: rgba(26, 26, 26, 0.95);
  border: 1px solid #333333;
  border-radius: 12px;
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}

/* 全屏画布样式 */
.fullscreen-canvas {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
}
```

### 2. MindMapToolbar 工具栏重构

#### 功能模块化设计

将现有的工具栏功能重新组织为紧凑的浮动面板：

```mermaid
graph LR
    A[FloatingToolbar] --> B[核心操作区]
    A --> C[快速操作区]
    A --> D[视图控制区]
    
    B --> E[创建导图]
    B --> F[保存/加载]
    
    C --> G[添加根节点]
    C --> H[添加子节点]
    C --> I[删除节点]
    
    D --> J[缩放控制]
    D --> K[视图重置]
    D --> L[全屏切换]
```

#### 工具栏布局设计

采用垂直堆叠的紧凑布局，包含以下功能区域：

| 功能区域 | 包含功能 | 显示方式 |
|---------|---------|---------|
| 主操作区 | 创建、保存、加载 | 图标+文字按钮 |
| 节点操作区 | 添加根节点、添加子节点 | 图标按钮 |
| 编辑操作区 | 撤销、重做、删除 | 图标按钮 |
| 视图控制区 | 缩放、重置、全屏 | 图标按钮 |
| 状态显示区 | 节点数量、选中状态 | 文字标签 |

### 3. MindMapCanvas 画布组件调整

#### 响应式画布设计

```typescript
interface CanvasProps {
  width?: number | string;  // 支持百分比
  height?: number | string; // 支持百分比
  autoResize?: boolean;     // 自动调整尺寸
  fullscreen?: boolean;     // 全屏模式
}
```

#### 视口管理增强

```mermaid
flowchart TD
    A[Canvas 初始化] --> B{全屏模式?}
    B -->|是| C[获取窗口尺寸]
    B -->|否| D[使用固定尺寸]
    
    C --> E[监听窗口变化]
    E --> F[动态调整画布尺寸]
    
    D --> G[渲染画布]
    F --> G
    
    G --> H[初始化视口]
    H --> I[设置默认缩放]
    I --> J[画布就绪]
```

## 交互设计优化

### 1. 浮动工具栏交互

#### 显示/隐藏逻辑
- 默认状态：半透明显示
- 鼠标悬停：完全不透明，展开详细功能
- 无操作3秒后：自动隐藏为小图标
- 点击画布：立即收起工具栏

#### 响应式布局适配
- 桌面端：固定在右上角，垂直布局
- 平板端：可拖拽位置，水平布局
- 移动端：底部抽屉式布局

### 2. 键盘快捷键增强

| 快捷键 | 功能 | 描述 |
|-------|------|------|
| `Tab` | 添加子节点 | 为选中节点添加子节点 |
| `Shift + Tab` | 添加同级节点 | 在同级添加新节点 |
| `Space` | 显示/隐藏工具栏 | 切换工具栏显示状态 |
| `F11` | 全屏模式 | 进入/退出全屏模式 |
| `Ctrl + 0` | 重置视图 | 重置缩放和位置 |
| `Ctrl + =` | 放大 | 画布放大 |
| `Ctrl + -` | 缩小 | 画布缩小 |

### 3. 手势支持

```mermaid
graph TD
    A[手势识别] --> B[双指缩放]
    A --> C[单指拖拽]
    A --> D[双击操作]
    A --> E[长按菜单]
    
    B --> F[画布缩放]
    C --> G[节点移动/画布平移]
    D --> H[编辑节点]
    E --> I[上下文菜单]
```

## 状态管理扩展

### 布局状态管理

```typescript
interface LayoutState {
  // 工具栏状态
  toolbarVisible: boolean;
  toolbarPosition: { x: number; y: number };
  toolbarCollapsed: boolean;
  
  // 画布状态
  fullscreenMode: boolean;
  canvasSize: { width: number; height: number };
  
  // 交互状态
  isToolbarDragging: boolean;
  lastInteractionTime: number;
}

interface LayoutActions {
  // 工具栏操作
  toggleToolbar: () => void;
  setToolbarPosition: (position: { x: number; y: number }) => void;
  collapseToolbar: () => void;
  
  // 画布操作
  toggleFullscreen: () => void;
  updateCanvasSize: (size: { width: number; height: number }) => void;
  
  // 自动隐藏逻辑
  updateInteractionTime: () => void;
  checkAutoHide: () => void;
}
```

### 与现有状态的集成

```mermaid
graph LR
    A[mindmapStore] --> B[布局状态]
    A --> C[节点状态]
    A --> D[视口状态]
    
    B --> E[工具栏管理]
    C --> F[节点操作]
    D --> G[视图控制]
    
    E --> H[UI响应]
    F --> H
    G --> H
```

## 样式系统重构

### 1. CSS变量定义

```css
:root {
  /* 布局变量 */
  --toolbar-width: 280px;
  --toolbar-collapsed-width: 48px;
  --toolbar-spacing: 20px;
  
  /* 动画变量 */
  --transition-fast: 0.2s ease;
  --transition-smooth: 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  
  /* 层级变量 */
  --z-canvas: 1;
  --z-toolbar: 1000;
  --z-modal: 2000;
}
```

### 2. 响应式断点

```css
/* 移动端适配 */
@media (max-width: 768px) {
  .floating-toolbar {
    position: fixed;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    top: auto;
    right: auto;
    flex-direction: row;
    width: calc(100vw - 40px);
    max-width: 400px;
  }
}

/* 平板适配 */
@media (min-width: 769px) and (max-width: 1024px) {
  .floating-toolbar {
    top: 20px;
    right: 20px;
    width: 240px;
  }
}
```

### 3. 主题适配

支持明暗主题切换，工具栏样式自动适配：

```css
/* 明亮主题 */
[data-theme="light"] .floating-toolbar {
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid #e5e7eb;
  color: #1f2937;
}

/* 暗色主题 */
[data-theme="dark"] .floating-toolbar {
  background: rgba(26, 26, 26, 0.95);
  border: 1px solid #333333;
  color: #ffffff;
}
```

## 性能优化策略

### 1. 渲染优化

```typescript
// 使用React.memo优化组件渲染
const FloatingToolbar = React.memo(({ 
  visible, 
  position, 
  onPositionChange 
}: ToolbarProps) => {
  // 组件实现
});

// 虚拟化大型思维导图
const VirtualizedCanvas = () => {
  const { visibleNodes } = useVirtualization();
  return (
    <>
      {visibleNodes.map(node => (
        <MindMapNode key={node.id} {...node} />
      ))}
    </>
  );
};
```

### 2. 事件处理优化

```typescript
// 防抖处理窗口调整
const useWindowResize = () => {
  const [size, setSize] = useState({ width: 0, height: 0 });
  
  useEffect(() => {
    const handleResize = debounce(() => {
      setSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }, 100);
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  return size;
};
```

### 3. 内存管理

```typescript
// 自动清理定时器
const useAutoHide = (delay: number) => {
  const timeoutRef = useRef<NodeJS.Timeout>();
  
  const resetTimer = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      // 执行自动隐藏逻辑
    }, delay);
  }, [delay]);
  
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);
  
  return resetTimer;
};
```

## 实施计划

### 阶段一：基础布局调整（1-2天）
1. 重构MindMapPage组件，实现全屏布局
2. 调整MindMapCanvas尺寸计算逻辑
3. 基本的浮动工具栏布局

### 阶段二：工具栏功能优化（2-3天）
1. 重构MindMapToolbar为FloatingToolbar
2. 实现工具栏显示/隐藏逻辑
3. 添加拖拽定位功能

### 阶段三：交互体验增强（2-3天）
1. 实现键盘快捷键支持
2. 添加自动隐藏功能
3. 响应式布局适配

### 阶段四：性能优化与测试（1-2天）
1. 性能优化和内存管理
2. 跨浏览器兼容性测试
3. 移动端适配验证

## 测试策略

### 单元测试
```typescript
describe('FloatingToolbar', () => {
  it('应该在全屏模式下正确定位', () => {
    // 测试实现
  });
  
  it('应该响应键盘快捷键', () => {
    // 测试实现
  });
  
  it('应该在无操作时自动隐藏', () => {
    // 测试实现
  });
});
```

### 集成测试
- 画布与工具栏交互测试
- 响应式布局测试
- 性能基准测试

### 用户体验测试
- 不同屏幕尺寸适配测试
- 触摸设备操作测试
- 键盘导航测试