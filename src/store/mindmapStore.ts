import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { MindMapData, MindMapNode, MindMapViewport, NodeStyle } from '../types/mindmap';

interface MindMapStore {
  mindMapData: MindMapData | null;
  selectedNodeId: string | null;
  viewport: MindMapViewport;
  isEditing: boolean;
  editingNodeId: string | null;
  
  // 动作
  createMindMap: (title: string) => void;
  loadMindMap: (data: MindMapData) => void;
  addRootNode: (title: string, content: string) => void;
  addChildNode: (parentId: string, title: string, content: string) => void;
  updateNode: (nodeId: string, updates: Partial<MindMapNode>) => void;
  deleteNode: (nodeId: string) => void;
  selectNode: (nodeId: string | null) => void;
  startEditing: (nodeId: string) => void;
  stopEditing: () => void;
  updateViewport: (viewport: Partial<MindMapViewport>) => void;
  moveNode: (nodeId: string, x: number, y: number) => void;
  toggleNodeCollapse: (nodeId: string) => void;
}

const defaultNodeStyle: NodeStyle = {
  backgroundColor: '#2a2a2a',
  borderColor: '#444444',
  textColor: '#ffffff',
  fontSize: 14,
  fontFamily: 'Arial, sans-serif',
  borderWidth: 2,
  borderRadius: 8,
  padding: 12,
};

export const useMindMapStore = create<MindMapStore>((set, get) => ({
  mindMapData: null,
  selectedNodeId: null,
  viewport: { x: 0, y: 0, zoom: 1 },
  isEditing: false,
  editingNodeId: null,

  createMindMap: (title: string) => {
    const mindMapId = uuidv4();
    const rootNodeId = uuidv4();
    
    const rootNode: MindMapNode = {
      id: rootNodeId,
      title: title || '中心主题',
      content: '',
      x: 400,
      y: 300,
      width: 200,
      height: 80,
      level: 0,
      children: [],
      style: { ...defaultNodeStyle, backgroundColor: '#2a2a2a', textColor: '#ffffff' },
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
      },
    };

    set({ 
      mindMapData, 
      selectedNodeId: rootNodeId,
      isEditing: true,
      editingNodeId: rootNodeId,
    });
  },

  loadMindMap: (data: MindMapData) => {
    set({ mindMapData: data, selectedNodeId: null });
  },

  addRootNode: (title: string, content: string) => {
    const state = get();
    if (state.mindMapData) {
      const rootNodeId = uuidv4();
      const rootNode: MindMapNode = {
        id: rootNodeId,
        title,
        content,
        x: 400,
        y: 300,
        width: 200,
        height: 80,
        level: 0,
        children: [],
        style: { ...defaultNodeStyle, backgroundColor: '#2a2a2a', textColor: '#ffffff' },
        collapsed: false,
      };

      set({
        mindMapData: {
          ...state.mindMapData,
          rootNodeId,
          nodes: { [rootNodeId]: rootNode },
          connections: {},
          metadata: {
            ...state.mindMapData.metadata,
            updatedAt: new Date(),
            version: state.mindMapData.metadata.version + 1,
          },
        },
        selectedNodeId: rootNodeId,
        isEditing: true,
        editingNodeId: rootNodeId,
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
}));