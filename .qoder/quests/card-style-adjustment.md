# 思维导图卡片样式调整设计文档

## 概述

本设计文档旨在将思维导图中的卡片样式从当前的demo.html样式调整为design2.html的卡片样式，并添加相应的动画效果。此次调整将提升用户体验，使界面更加现代化和美观。

## 技术栈 & 依赖

- React + TypeScript
- CSS-in-JS (内联样式)
- 无需额外依赖包

## 当前状态分析

### 现有卡片样式特征 (demo.html)
- 背景色：深灰色 (#2a2a2a, #3a3a3a, #4a4a4a 按层级)
- 边框：2px solid #444444，直角边框
- 圆角：8px
- 阴影：简单阴影 `0 2px 8px rgba(0,0,0,0.3)`
- 选中效果：外边框高亮 `0 0 0 2px #ffffff`
- 无悬停动画效果

### 目标卡片样式特征 (design2.html)
- 背景色：统一深色 (#1a1a1a)
- 边框：1px solid #333，圆角更大
- 圆角：1rem (16px)
- 阴影：多重阴影效果，更丰富层次
- 悬停效果：
  - 上移动画：`transform: translateY(-5px)`
  - 阴影增强：更深更广的阴影
  - 边框颜色变化：`border-color: #4f46e5`
- 过渡动画：`transition: all 0.3s ease`

## 组件架构

### 涉及组件
```mermaid
graph TD
    A[MindMapNode] --> B[NodeEditor]
    A --> C[NodeContent]
    A --> D[NodeToolbar]
    A --> E[样式计算逻辑]
    E --> F[基础样式]
    E --> G[交互样式]
    E --> H[动画效果]
```

### MindMapNode 组件结构
```mermaid
flowchart TD
    A[MindMapNode组件] --> B[计算节点样式]
    B --> C[基础样式配置]
    B --> D[交互状态样式]
    B --> E[动画效果样式]
    C --> F[背景与边框]
    C --> G[圆角与阴影]
    D --> H[选中状态]
    D --> I[悬停状态]
    D --> J[编辑状态]
    E --> K[过渡动画]
    E --> L[变换效果]
```

## 样式调整方案

### 1. 基础样式更新

#### 当前样式配置
```typescript
const baseStyle: React.CSSProperties = {
  backgroundColor: node.style.backgroundColor, // #2a2a2a等
  border: `${node.style.borderWidth}px solid ${node.style.borderColor}`, // 2px #444444
  borderRadius: node.style.borderRadius, // 8px
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  // ...其他样式
};
```

#### 目标样式配置
```typescript
const baseStyle: React.CSSProperties = {
  backgroundColor: '#1a1a1a', // 统一深色背景
  border: '1px solid #333', // 更细的边框
  borderRadius: '1rem', // 16px 更大圆角
  boxShadow: '0px 4px 6px rgba(0, 0, 0, 0.5), 0px 10px 20px rgba(0, 0, 0, 0.2)',
  transition: 'all 0.3s ease',
  // ...其他样式
};
```

### 2. 交互状态样式

#### 悬停效果
```typescript
// 悬停状态检测逻辑
const [isHovered, setIsHovered] = useState(false);

// 悬停样式应用
const hoverStyle = isHovered ? {
  transform: 'translateY(-5px)',
  boxShadow: '0px 6px 8px rgba(0, 0, 0, 0.6), 0px 12px 24px rgba(0, 0, 0, 0.3)',
  borderColor: '#4f46e5',
} : {};
```

#### 选中状态优化
```typescript
const selectedStyle = isSelected ? {
  borderColor: '#4f46e5',
  boxShadow: '0 0 25px rgba(79, 70, 229, 0.4)',
} : {};
```

### 3. 动画实现方案

#### CSS过渡动画
```typescript
const animationStyle = {
  transition: 'all 0.3s ease',
  cursor: interactive ? 'pointer' : 'default',
};
```

#### 鼠标事件处理
```typescript
const handleMouseEnter = () => {
  if (interactive && !isEditing) {
    setIsHovered(true);
  }
};

const handleMouseLeave = () => {
  setIsHovered(false);
};
```

## 实现步骤

### 第一阶段：基础样式调整
1. 更新 `nodeStyle` 计算逻辑中的基础样式
2. 修改背景色为统一的 `#1a1a1a`
3. 调整边框为 `1px solid #333`
4. 增大圆角为 `1rem`
5. 更新阴影效果为多重阴影

### 第二阶段：添加悬停状态
1. 添加 `isHovered` 状态管理
2. 实现鼠标进入/离开事件处理
3. 配置悬停时的样式变化
4. 添加过渡动画效果

### 第三阶段：优化选中状态
1. 更新选中状态的边框色和阴影
2. 确保选中状态与悬停状态的协调
3. 保持拖拽和编辑状态的正常功能

### 第四阶段：测试与调优
1. 测试各种交互状态的视觉效果
2. 确保动画性能良好
3. 验证在不同节点层级下的显示效果
4. 测试触摸设备的兼容性

## 代码变更点

### MindMapNode.tsx 主要修改

#### 1. 添加状态管理
```typescript
const [isHovered, setIsHovered] = useState(false);
```

#### 2. 更新样式计算函数
```typescript
const nodeStyle = useMemo((): React.CSSProperties => {
  const baseStyle: React.CSSProperties = {
    // 基础样式更新
    backgroundColor: '#1a1a1a',
    border: '1px solid #333',
    borderRadius: '1rem',
    boxShadow: isHovered 
      ? '0px 6px 8px rgba(0, 0, 0, 0.6), 0px 12px 24px rgba(0, 0, 0, 0.3)'
      : '0px 4px 6px rgba(0, 0, 0, 0.5), 0px 10px 20px rgba(0, 0, 0, 0.2)',
    transform: isHovered ? 'translateY(-5px)' : 'translateY(0)',
    borderColor: (isSelected || isHovered) ? '#4f46e5' : '#333',
    transition: 'all 0.3s ease',
    // ...其他样式保持不变
  };
  
  // 选中状态特殊处理
  if (isSelected) {
    baseStyle.boxShadow = '0 0 25px rgba(79, 70, 229, 0.4)';
  }
  
  return baseStyle;
}, [node, isSelected, isHovered, isDragging, isEditing, interactive]);
```

#### 3. 添加鼠标事件处理
```typescript
const handleMouseEnter = () => {
  if (interactive && !isEditing && !isDragging) {
    setIsHovered(true);
  }
};

const handleMouseLeave = () => {
  setIsHovered(false);
};

// 在JSX中添加事件监听
<div
  onMouseEnter={handleMouseEnter}
  onMouseLeave={handleMouseLeave}
  // ...其他属性
>
```

## 设计考虑

### 性能优化
- 使用 `useMemo` 缓存样式计算结果
- 避免频繁的DOM重绘
- 利用CSS硬件加速的transform属性

### 用户体验
- 保持动画流畅性（0.3s过渡时间）
- 确保悬停效果不干扰拖拽操作
- 维持编辑状态时的稳定显示

### 兼容性考虑
- 支持触摸设备（移动端无悬停效果）
- 保持现有的键盘导航功能
- 确保无障碍访问性

### 可维护性
- 保持代码结构清晰
- 样式逻辑集中管理
- 易于扩展和修改

## 验收标准

### 视觉效果
- [ ] 卡片背景色统一为 `#1a1a1a`
- [ ] 圆角调整为 `1rem`
- [ ] 边框样式为 `1px solid #333`
- [ ] 多重阴影效果实现
- [ ] 悬停时上移 5px 效果
- [ ] 悬停时边框变为蓝色 `#4f46e5`
- [ ] 选中状态蓝色光晕效果

### 交互体验
- [ ] 悬停动画流畅自然
- [ ] 不影响原有拖拽功能
- [ ] 不影响双击编辑功能
- [ ] 编辑状态下无悬停效果
- [ ] 拖拽状态下无悬停效果

### 性能表现
- [ ] 动画帧率稳定
- [ ] 无明显的渲染延迟
- [ ] 内存使用正常
- [ ] CPU占用合理

### 兼容性
- [ ] 桌面端浏览器正常显示
- [ ] 移动端兼容性良好
- [ ] 键盘操作不受影响
- [ ] 触摸操作正常

## 风险评估

### 低风险
- 样式调整不影响核心功能
- 变更范围明确且可控
- 可回滚性强

### 潜在问题
- 动画可能在低端设备上卡顿
- 新样式可能与某些浏览器不兼容
- 悬停状态可能与拖拽冲突

### 缓解措施
- 提供动画禁用选项
- 充分测试浏览器兼容性
- 完善状态管理逻辑

## 后续优化方向

### 短期优化
- 支持自定义卡片主题
- 添加更多动画效果选项
- 优化触摸设备体验

### 长期规划
- 支持卡片样式模板
- 实现样式导入/导出功能
- 集成更丰富的视觉效果库