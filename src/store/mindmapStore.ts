import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { 
  MindMapData, 
  MindMapNode, 
  MindMapViewport, 
  NodeStyle, 
  Point2D,
  Size2D,
  ThemeDefinition,
  MindMapConfig
} from '../types/mindmap';

/**
 * 思维导图状态管理接口
 * 
 * 功能特性：
 * - 完整的思维导图数据管理
 * - 支持多视图和多主题
 * - 优化的状态更新和性能
 * - 扩展的操作方法
 */
interface MindMapStore {
  // 核心数据状态
  mindMapData: MindMapData | null;
  selectedNodeId: string | null;
  viewport: MindMapViewport;
  
  // UI交互状态
  isEditing: boolean;
  editingNodeId: string | null;
  dragState: {
    isDragging: boolean;
    nodeId: string | null;
    startPosition: Point2D | null;
  };
  
  // 配置和主题
  config: MindMapConfig;
  currentTheme: string;
  themes: Record<string, ThemeDefinition>;
  
  // 操作历史
  history: {
    past: MindMapData[];
    present: MindMapData | null;
    future: MindMapData[];
  };
  
  // 基础操作
  createMindMap: (title: string) => void;
  loadMindMap: (data: MindMapData) => void;
  saveMindMap: () => MindMapData | null;
  clearMindMap: () => void;
  
  // 节点操作
  addRootNode: (title: string, content: string) => void;
  addChildNode: (parentId: string, title: string, content: string) => void;
  updateNode: (nodeId: string, updates: Partial<MindMapNode>) => void;
  deleteNode: (nodeId: string) => void;
  duplicateNode: (nodeId: string) => void;
  moveNode: (nodeId: string, x: number, y: number) => void;
  resizeNode: (nodeId: string, dimensions: Size2D) => void;
  
  // 节点状态管理
  selectNode: (nodeId: string | null) => void;
  selectMultipleNodes: (nodeIds: string[]) => void;
  toggleNodeCollapse: (nodeId: string) => void;
  expandAll: () => void;
  collapseAll: () => void;
  
  // 编辑操作
  startEditing: (nodeId: string) => void;
  stopEditing: () => void;
  
  // 视口管理
  updateViewport: (viewport: Partial<MindMapViewport>) => void;
  resetViewport: () => void;
  centerOnNode: (nodeId: string) => void;
  fitToView: () => void;
  
  // 拖拽状态管理
  startDragging: (nodeId: string, position: Point2D) => void;
  updateDragging: (position: Point2D) => void;
  stopDragging: () => void;
  
  // 主题和配置
  setTheme: (themeName: string) => void;
  updateConfig: (config: Partial<MindMapConfig>) => void;
  
  // 历史记录
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  
  // 工具方法
  getNodeById: (nodeId: string) => MindMapNode | null;
  getNodeChildren: (nodeId: string) => MindMapNode[];
  getNodeDescendants: (nodeId: string) => MindMapNode[];
  getVisibleNodes: () => string[];
  exportData: (format: 'json' | 'png' | 'svg') => any;
}

// 默认节点样式
const defaultNodeStyle: NodeStyle = {
  backgroundColor: '#2a2a2a',
  borderColor: '#444444',
  textColor: '#ffffff',
  fontSize: 14,
  fontFamily: 'Arial, sans-serif',
  borderWidth: 2,
  borderRadius: 8,
  padding: 12,
  shadow: '0 2px 4px rgba(0,0,0,0.1)',
  opacity: 1,
};

// 默认配置
const defaultConfig: MindMapConfig = {
  canvasWidth: 1200,
  canvasHeight: 800,
  defaultNodeStyle,
  defaultConnectionStyle: {
    color: '#ffffff',
    width: 2,
    type: 'curved',
    opacity: 1,
  },
  gridSize: 20,
  snapToGrid: false,
  maxZoom: 3,
  minZoom: 0.1,
  enableAnimation: true,
};

// 默认主题
const defaultTheme: ThemeDefinition = {
  name: 'dark',
  nodeStyles: {
    root: { ...defaultNodeStyle, backgroundColor: '#2a2a2a', textColor: '#ffffff' },
    child: { ...defaultNodeStyle, backgroundColor: '#3a3a3a', textColor: '#ffffff' },
    leaf: { ...defaultNodeStyle, backgroundColor: '#4a4a4a', textColor: '#ffffff' },
  },
  connectionStyles: {
    default: { color: '#ffffff', width: 2, type: 'curved', opacity: 1 },
    highlighted: { color: '#3b82f6', width: 3, type: 'curved', opacity: 1 },
  },
  canvasStyle: {
    backgroundColor: '#000000',
    gridColor: '#ffffff',
    selectionColor: '#3b82f6',
  },
};

// 辅助函数
const createInitialHistory = () => ({
  past: [],
  present: null,
  future: [],
});

const addToHistory = (history: any, data: MindMapData | null) => {
  if (!data) return history;
  
  return {
    past: [...history.past, history.present].filter(Boolean).slice(-50), // 限制历史记录数量
    present: data,
    future: [],
  };
};

export const useMindMapStore = create<MindMapStore>((set, get) => ({
  // 初始状态
  mindMapData: null,
  selectedNodeId: null,
  viewport: { x: 0, y: 0, zoom: 1 },
  isEditing: false,
  editingNodeId: null,
  dragState: {
    isDragging: false,
    nodeId: null,
    startPosition: null,
  },
  config: defaultConfig,
  currentTheme: 'dark',
  themes: { dark: defaultTheme },
  history: createInitialHistory(),

  // 基础操作
  createMindMap: (title: string) => {
    const mindMapId = uuidv4();
    const rootNodeId = uuidv4();
    
    const rootNode: MindMapNode = {
      id: rootNodeId,
      title: title || '中心主题',
      content: '',
      position: { x: 400, y: 300 },
      dimensions: { width: 200, height: 80 },
      x: 400, // 向后兼容
      y: 300,
      width: 200,
      height: 80,
      level: 0,
      children: [],
      style: { ...defaultNodeStyle },
      collapsed: false,
    };

    const mindMapData: MindMapData = {
      id: mindMapId,
      title,
      rootNodeId,
      nodes: { [rootNodeId]: rootNode },
      connections: {},
      metadata: {
        createdAt: new Date(),
        updatedAt: new Date(),
        version: 1,
        theme: get().currentTheme,
      },
    };

    set(state => ({
      mindMapData,
      selectedNodeId: rootNodeId,
      isEditing: true,
      editingNodeId: rootNodeId,
      history: addToHistory(state.history, mindMapData),
    }));
  },

  loadMindMap: (data: MindMapData) => {
    set(state => ({
      mindMapData: data,
      selectedNodeId: null,
      isEditing: false,
      editingNodeId: null,
      history: addToHistory(state.history, data),
    }));
  },

  saveMindMap: () => {
    const { mindMapData } = get();
    return mindMapData;
  },

  clearMindMap: () => {
    set({
      mindMapData: null,
      selectedNodeId: null,
      isEditing: false,
      editingNodeId: null,
      dragState: {
        isDragging: false,
        nodeId: null,
        startPosition: null,
      },
    });
  },

  // 节点操作
  addRootNode: (title: string, content: string) => {
    const state = get();
    if (state.mindMapData) {
      const rootNodeId = uuidv4();
      const rootNode: MindMapNode = {
        id: rootNodeId,
        title,
        content,
        position: { x: 400, y: 300 },
        dimensions: { width: 200, height: 80 },
        x: 400,
        y: 300,
        width: 200,
        height: 80,
        level: 0,
        children: [],
        style: { ...defaultNodeStyle },
        collapsed: false,
      };

      const updatedData = {
        ...state.mindMapData,
        rootNodeId,
        nodes: { [rootNodeId]: rootNode },
        connections: {},
        metadata: {
          ...state.mindMapData.metadata,
          updatedAt: new Date(),
          version: state.mindMapData.metadata.version + 1,
        },
      };

      set({
        mindMapData: updatedData,
        selectedNodeId: rootNodeId,
        isEditing: true,
        editingNodeId: rootNodeId,
        history: addToHistory(state.history, updatedData),
      });
    }
  },

  addChildNode: (parentId: string, title: string, content: string) => {
    const state = get();
    if (!state.mindMapData) return;

    const parentNode = state.mindMapData.nodes[parentId];
    if (!parentNode) return;

    const nodeId = uuidv4();
    const connectionId = uuidv4();
    
    // 计算子节点位置
    const childCount = parentNode.children.length;
    const angle = (childCount * 60) - 30; // 每个子节点间隔60度
    const distance = 200;
    const x = parentNode.x + Math.cos((angle * Math.PI) / 180) * distance;
    const y = parentNode.y + Math.sin((angle * Math.PI) / 180) * distance;

    const newNode: MindMapNode = {
      id: nodeId,
      title,
      content,
      position: { x, y }, // 新的position属性
      dimensions: { width: 150, height: 60 }, // 新的dimensions属性
      x,
      y,
      width: 150,
      height: 60,
      level: parentNode.level + 1,
      parentId,
      children: [],
      style: {
        ...defaultNodeStyle,
        backgroundColor: parentNode.level === 0 ? '#3a3a3a' : '#4a4a4a',
        textColor: '#ffffff',
      },
      collapsed: false,
    };

    const connection = {
      id: connectionId,
      fromNodeId: parentId,
      toNodeId: nodeId,
      style: {
        color: '#ffffff',
        width: 2,
        type: 'curved' as const,
        opacity: 1, // 添加opacity属性
      },
    };

    set({
      mindMapData: {
        ...state.mindMapData,
        nodes: {
          ...state.mindMapData.nodes,
          [nodeId]: newNode,
          [parentId]: {
            ...parentNode,
            children: [...parentNode.children, nodeId],
          },
        },
        connections: {
          ...state.mindMapData.connections,
          [connectionId]: connection,
        },
        metadata: {
          ...state.mindMapData.metadata,
          updatedAt: new Date(),
          version: state.mindMapData.metadata.version + 1,
        },
      },
      selectedNodeId: nodeId,
      isEditing: true,
      editingNodeId: nodeId,
    });
  },

  updateNode: (nodeId: string, updates: Partial<MindMapNode>) => {
    const state = get();
    if (!state.mindMapData) return;

    const node = state.mindMapData.nodes[nodeId];
    if (!node) return;

    set({
      mindMapData: {
        ...state.mindMapData,
        nodes: {
          ...state.mindMapData.nodes,
          [nodeId]: { ...node, ...updates },
        },
        metadata: {
          ...state.mindMapData.metadata,
          updatedAt: new Date(),
          version: state.mindMapData.metadata.version + 1,
        },
      },
    });
  },

  deleteNode: (nodeId: string) => {
    const state = get();
    if (!state.mindMapData) return;

    const node = state.mindMapData.nodes[nodeId];
    if (!node || node.level === 0) return; // 不能删除根节点

    const newNodes = { ...state.mindMapData.nodes };
    const newConnections = { ...state.mindMapData.connections };

    // 递归删除子节点
    const deleteNodeRecursive = (id: string) => {
      const nodeToDelete = newNodes[id];
      if (!nodeToDelete) return;

      // 删除子节点
      nodeToDelete.children.forEach(deleteNodeRecursive);

      // 删除连接
      Object.keys(newConnections).forEach(connId => {
        const conn = newConnections[connId];
        if (conn.fromNodeId === id || conn.toNodeId === id) {
          delete newConnections[connId];
        }
      });

      // 删除节点
      delete newNodes[id];
    };

    // 从父节点中移除引用
    if (node.parentId) {
      const parentNode = newNodes[node.parentId];
      if (parentNode) {
        newNodes[node.parentId] = {
          ...parentNode,
          children: parentNode.children.filter(id => id !== nodeId),
        };
      }
    }

    deleteNodeRecursive(nodeId);

    set({
      mindMapData: {
        ...state.mindMapData,
        nodes: newNodes,
        connections: newConnections,
        metadata: {
          ...state.mindMapData.metadata,
          updatedAt: new Date(),
          version: state.mindMapData.metadata.version + 1,
        },
      },
      selectedNodeId: state.selectedNodeId === nodeId ? null : state.selectedNodeId,
    });
  },

  selectNode: (nodeId: string | null) => {
    set({ selectedNodeId: nodeId });
  },

  startEditing: (nodeId: string) => {
    set({ isEditing: true, editingNodeId: nodeId });
  },

  stopEditing: () => {
    set({ isEditing: false, editingNodeId: null });
  },

  updateViewport: (viewport: Partial<MindMapViewport>) => {
    const state = get();
    set({ viewport: { ...state.viewport, ...viewport } });
  },

  moveNode: (nodeId: string, x: number, y: number) => {
    const state = get();
    if (!state.mindMapData) return;

    const node = state.mindMapData.nodes[nodeId];
    if (!node) return;

    set({
      mindMapData: {
        ...state.mindMapData,
        nodes: {
          ...state.mindMapData.nodes,
          [nodeId]: { ...node, x, y },
        },
      },
    });
  },

  toggleNodeCollapse: (nodeId: string) => {
    const state = get();
    if (!state.mindMapData) return;

    const node = state.mindMapData.nodes[nodeId];
    if (!node) return;

    set({
      mindMapData: {
        ...state.mindMapData,
        nodes: {
          ...state.mindMapData.nodes,
          [nodeId]: { ...node, collapsed: !node.collapsed },
        },
      },
    });
  },

  // 添加缺失的接口方法
  duplicateNode: (nodeId: string) => {
    const state = get();
    const node = state.mindMapData?.nodes[nodeId];
    if (!node || !node.parentId) return;
    
    get().addChildNode(node.parentId, `${node.title} (复制)`, node.content);
  },

  resizeNode: (nodeId: string, dimensions: Size2D) => {
    get().updateNode(nodeId, { 
      dimensions,
      width: dimensions.width,
      height: dimensions.height 
    });
  },

  selectMultipleNodes: (nodeIds: string[]) => {
    set({ selectedNodeId: nodeIds[0] || null });
  },

  expandAll: () => {
    const state = get();
    if (!state.mindMapData) return;

    const updates: any = {};
    Object.values(state.mindMapData.nodes).forEach(node => {
      if (node.collapsed) {
        updates[node.id] = { ...node, collapsed: false };
      }
    });

    if (Object.keys(updates).length > 0) {
      set({
        mindMapData: {
          ...state.mindMapData,
          nodes: { ...state.mindMapData.nodes, ...updates },
        }
      });
    }
  },

  collapseAll: () => {
    const state = get();
    if (!state.mindMapData) return;

    const updates: any = {};
    Object.values(state.mindMapData.nodes).forEach(node => {
      if (!node.collapsed && node.children.length > 0) {
        updates[node.id] = { ...node, collapsed: true };
      }
    });

    if (Object.keys(updates).length > 0) {
      set({
        mindMapData: {
          ...state.mindMapData,
          nodes: { ...state.mindMapData.nodes, ...updates },
        }
      });
    }
  },

  resetViewport: () => {
    set({ viewport: { x: 0, y: 0, zoom: 1 } });
  },

  centerOnNode: (nodeId: string) => {
    const state = get();
    const node = state.mindMapData?.nodes[nodeId];
    if (!node) return;

    const centerX = -node.x + state.config.canvasWidth / 2;
    const centerY = -node.y + state.config.canvasHeight / 2;
    
    set({ viewport: { x: centerX, y: centerY, zoom: state.viewport.zoom } });
  },

  fitToView: () => {
    const state = get();
    if (!state.mindMapData) return;

    const nodes = Object.values(state.mindMapData.nodes);
    if (nodes.length === 0) return;

    const minX = Math.min(...nodes.map(n => n.x));
    const maxX = Math.max(...nodes.map(n => n.x + n.width));
    const minY = Math.min(...nodes.map(n => n.y));
    const maxY = Math.max(...nodes.map(n => n.y + n.height));

    const contentWidth = maxX - minX;
    const contentHeight = maxY - minY;
    
    const scaleX = state.config.canvasWidth / contentWidth;
    const scaleY = state.config.canvasHeight / contentHeight;
    const scale = Math.min(scaleX, scaleY, 1) * 0.9;

    const centerX = -minX * scale + (state.config.canvasWidth - contentWidth * scale) / 2;
    const centerY = -minY * scale + (state.config.canvasHeight - contentHeight * scale) / 2;

    set({ viewport: { x: centerX, y: centerY, zoom: scale } });
  },

  startDragging: (nodeId: string, position: Point2D) => {
    set({
      dragState: {
        isDragging: true,
        nodeId,
        startPosition: position,
      }
    });
  },

  updateDragging: (position: Point2D) => {
    const state = get();
    if (state.dragState.isDragging && state.dragState.nodeId && state.dragState.startPosition) {
      const deltaX = position.x - state.dragState.startPosition.x;
      const deltaY = position.y - state.dragState.startPosition.y;
      
      const node = state.mindMapData?.nodes[state.dragState.nodeId];
      if (node) {
        get().moveNode(state.dragState.nodeId, node.x + deltaX, node.y + deltaY);
      }
    }
  },

  stopDragging: () => {
    set({
      dragState: {
        isDragging: false,
        nodeId: null,
        startPosition: null,
      }
    });
  },

  setTheme: (themeName: string) => {
    set({ currentTheme: themeName });
  },

  updateConfig: (config: Partial<MindMapConfig>) => {
    const state = get();
    set({ config: { ...state.config, ...config } });
  },

  undo: () => {
    const state = get();
    if (state.history.past.length > 0) {
      const previous = state.history.past[state.history.past.length - 1];
      const newPast = state.history.past.slice(0, -1);
      
      set({
        mindMapData: previous,
        history: {
          past: newPast,
          present: previous,
          future: state.history.present ? [state.history.present, ...state.history.future] : state.history.future,
        }
      });
    }
  },

  redo: () => {
    const state = get();
    if (state.history.future.length > 0) {
      const next = state.history.future[0];
      const newFuture = state.history.future.slice(1);
      
      set({
        mindMapData: next,
        history: {
          past: state.history.present ? [...state.history.past, state.history.present] : state.history.past,
          present: next,
          future: newFuture,
        }
      });
    }
  },

  canUndo: () => {
    const state = get();
    return state.history.past.length > 0;
  },

  canRedo: () => {
    const state = get();
    return state.history.future.length > 0;
  },

  getNodeById: (nodeId: string) => {
    const state = get();
    return state.mindMapData?.nodes[nodeId] || null;
  },

  getNodeChildren: (nodeId: string) => {
    const state = get();
    const node = state.mindMapData?.nodes[nodeId];
    if (!node) return [];
    
    return node.children.map(id => state.mindMapData!.nodes[id]).filter(Boolean);
  },

  getNodeDescendants: (nodeId: string) => {
    const state = get();
    const descendants: MindMapNode[] = [];
    
    const collect = (id: string) => {
      const children = get().getNodeChildren(id);
      descendants.push(...children);
      children.forEach(child => collect(child.id));
    };
    
    collect(nodeId);
    return descendants;
  },

  getVisibleNodes: () => {
    const state = get();
    if (!state.mindMapData) return [];
    
    const visibleNodes: string[] = [];
    const traverse = (nodeId: string) => {
      visibleNodes.push(nodeId);
      const node = state.mindMapData!.nodes[nodeId];
      if (node && !node.collapsed) {
        node.children.forEach(traverse);
      }
    };
    
    traverse(state.mindMapData.rootNodeId);
    return visibleNodes;
  },

  exportData: (format: 'json' | 'png' | 'svg') => {
    const state = get();
    if (!state.mindMapData) return null;
    
    switch (format) {
      case 'json':
        return JSON.stringify(state.mindMapData, null, 2);
      case 'png':
      case 'svg':
        return null; // 需要实现具体的导出逻辑
      default:
        return null;
    }
  },
}));