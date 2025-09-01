// 思维导图节点接口
export interface MindMapNode {
  id: string;
  title: string;
  content: string;
  x: number;
  y: number;
  width: number;
  height: number;
  level: number;
  parentId?: string;
  children: string[];
  style: NodeStyle;
  collapsed: boolean;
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
}

// 连接线接口
export interface Connection {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  style: ConnectionStyle;
}

// 连接线样式接口
export interface ConnectionStyle {
  color: string;
  width: number;
  type: 'straight' | 'curved' | 'bezier';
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
  };
}

// 视口接口
export interface MindMapViewport {
  x: number;
  y: number;
  zoom: number;
}

// 配置接口
export interface MindMapConfig {
  canvasWidth: number;
  canvasHeight: number;
  defaultNodeStyle: NodeStyle;
  defaultConnectionStyle: ConnectionStyle;
  gridSize: number;
  snapToGrid: boolean;
}