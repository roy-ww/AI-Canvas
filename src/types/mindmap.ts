// 基础几何类型
export interface Point2D {
  x: number;
  y: number;
}

export interface Size2D {
  width: number;
  height: number;
}

// 基础几何类型
export interface MindMapNode {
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
  // 为了向后兼容，保留原有的x, y, width, height属性
  x: number;
  y: number;
  width: number;
  height: number;
}

// 节点样式接口
export interface NodeStyle {
  backgroundColor: string;
  borderColor: string;
  textColor: string;
  fontSize: number;
  fontFamily: string;
  borderWidth: number;
  borderRadius: number;
  padding: number;
  shadow?: string;
  opacity?: number;
}

// 连接线接口
export interface Connection {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  style: ConnectionStyle;
  animated?: boolean;
  label?: string;
}

// 连接线样式接口
export interface ConnectionStyle {
  color: string;
  width: number;
  type: 'straight' | 'curved' | 'bezier';
  dashArray?: string;
  opacity?: number;
}

// 思维导图数据接口
export interface MindMapData {
  id: string;
  title: string;
  rootNodeId: string;
  nodes: Record<string, MindMapNode>;
  connections: Record<string, Connection>;
  metadata: {
    createdAt: Date;
    updatedAt: Date;
    version: number;
    theme?: string;
    layout?: string;
  };
}

// 视口接口
export interface MindMapViewport {
  x: number;
  y: number;
  zoom: number;
  center?: Point2D;
}

// 配置接口
export interface MindMapConfig {
  canvasWidth: number;
  canvasHeight: number;
  defaultNodeStyle: NodeStyle;
  defaultConnectionStyle: ConnectionStyle;
  gridSize: number;
  snapToGrid: boolean;
  maxZoom: number;
  minZoom: number;
  enableAnimation: boolean;
}

// 事件系统类型
export type NodeEvent = 
  | { type: 'select'; nodeId: string }
  | { type: 'deselect'; nodeId: string }
  | { type: 'edit'; nodeId: string }
  | { type: 'move'; nodeId: string; position: Point2D }
  | { type: 'delete'; nodeId: string }
  | { type: 'update'; nodeId: string; data: Partial<MindMapNode> }
  | { type: 'collapse'; nodeId: string }
  | { type: 'expand'; nodeId: string };

export type CanvasEvent =
  | { type: 'pan'; delta: Point2D }
  | { type: 'zoom'; factor: number; center: Point2D }
  | { type: 'click'; position: Point2D }
  | { type: 'background-click'; position: Point2D }
  | { type: 'reset-viewport' };

// 组件接口定义
export interface MindMapCanvasProps {
  width?: number | string;
  height?: number | string;
  fullscreen?: boolean;
  showGrid?: boolean;
  onNodeSelect?: (nodeId: string | null) => void;
  onNodeEdit?: (nodeId: string) => void;
  onCanvasEvent?: (event: CanvasEvent) => void;
}

export interface MindMapNodeProps {
  node: MindMapNode;
  isSelected: boolean;
  isEditing: boolean;
  onStartEditing: () => void;
  onStopEditing: () => void;
  onMove: (x: number, y: number) => void;
  onStyleChange?: (style: Partial<NodeStyle>) => void;
  interactive?: boolean;
}

export interface ConnectionLineProps {
  connection: Connection;
  fromNode: MindMapNode;
  toNode: MindMapNode;
  animated?: boolean;
  interactive?: boolean;
  onClick?: (connectionId: string) => void;
}

export interface MindMapToolbarProps {
  onCreateMap?: (title: string) => void;
  onAddNode?: (type: 'root' | 'child') => void;
  onExport?: (format: 'json' | 'png' | 'svg') => void;
  onImport?: (data: MindMapData) => void;
}

// 工具组件接口
export interface CanvasGridProps {
  size: number;
  viewport: MindMapViewport;
  visible: boolean;
  color?: string;
  opacity?: number;
}

export interface ViewportControllerProps {
  viewport: MindMapViewport;
  onViewportChange: (viewport: Partial<MindMapViewport>) => void;
  bounds?: {
    minZoom: number;
    maxZoom: number;
  };
}

// 主题系统类型
export interface ThemeDefinition {
  name: string;
  nodeStyles: Record<string, NodeStyle>;
  connectionStyles: Record<string, ConnectionStyle>;
  canvasStyle: {
    backgroundColor: string;
    gridColor: string;
    selectionColor: string;
  };
}

// 布局算法接口
export interface LayoutResult {
  nodePositions: Map<string, Point2D>;
  connectionPaths?: Map<string, string>;
}

export interface LayoutAlgorithm {
  name: string;
  calculate: (nodes: MindMapNode[], connections: Connection[]) => LayoutResult;
}

// 插件系统类型
export interface MindMapPlugin {
  name: string;
  version: string;
  install: (context: MindMapContext) => void;
  uninstall: () => void;
}

export interface MindMapContext {
  store: any; // MindMapStore类型
  components: ComponentRegistry;
  eventBus: EventBus;
}

export interface ComponentRegistry {
  register: (name: string, component: React.ComponentType<any>) => void;
  get: (name: string) => React.ComponentType<any> | undefined;
  unregister: (name: string) => void;
}

export interface EventBus {
  on: (event: string, listener: (...args: any[]) => void) => void;
  off: (event: string, listener: (...args: any[]) => void) => void;
  emit: (event: string, ...args: any[]) => void;
}