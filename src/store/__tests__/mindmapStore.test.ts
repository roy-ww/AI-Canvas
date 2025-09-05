import { renderHook, act } from '@testing-library/react';
import { useMindMapStore } from '../mindmapStore';
import { MindMapData } from '../../types/mindmap';

// Mock uuid
jest.mock('uuid', () => ({
  v4: jest.fn(() => 'mock-uuid'),
}));

const mockDate = new Date('2024-01-01T00:00:00.000Z');

describe('MindMapStore', () => {
  beforeEach(() => {
    // Reset store state before each test
    const { result } = renderHook(() => useMindMapStore());
    act(() => {
      result.current.clearMindMap();
    });
    
    // Mock Date
    jest.spyOn(global, 'Date').mockImplementation(() => mockDate as any);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('基础状态管理', () => {
    it('应该有正确的初始状态', () => {
      const { result } = renderHook(() => useMindMapStore());
      
      expect(result.current.mindMapData).toBeNull();
      expect(result.current.selectedNodeId).toBeNull();
      expect(result.current.viewport).toEqual({ x: 0, y: 0, zoom: 1 });
      expect(result.current.isEditing).toBe(false);
      expect(result.current.editingNodeId).toBeNull();
    });

    it('应该正确创建思维导图', () => {
      const { result } = renderHook(() => useMindMapStore());
      
      act(() => {
        result.current.createMindMap('测试思维导图');
      });

      expect(result.current.mindMapData).not.toBeNull();
      expect(result.current.mindMapData!.title).toBe('测试思维导图');
      expect(result.current.mindMapData!.rootNodeId).toBe('mock-uuid');
      expect(result.current.selectedNodeId).toBe('mock-uuid');
      expect(result.current.isEditing).toBe(true);
    });

    it('应该正确加载思维导图数据', () => {
      const mockData: MindMapData = {
        id: 'test-map',
        title: '测试导图',
        rootNodeId: 'root-1',
        nodes: {
          'root-1': {
            id: 'root-1',
            title: '根节点',
            content: '',
            position: { x: 0, y: 0 },
            dimensions: { width: 200, height: 80 },
            x: 0,
            y: 0,
            width: 200,
            height: 80,
            level: 0,
            children: [],
            style: {
              backgroundColor: '#2a2a2a',
              borderColor: '#444444',
              textColor: '#ffffff',
              fontSize: 14,
              fontFamily: 'Arial, sans-serif',
              borderWidth: 2,
              borderRadius: 8,
              padding: 12,
            },
            collapsed: false,
          },
        },
        connections: {},
        metadata: {
          createdAt: mockDate,
          updatedAt: mockDate,
          version: 1,
        },
      };

      const { result } = renderHook(() => useMindMapStore());
      
      act(() => {
        result.current.loadMindMap(mockData);
      });

      expect(result.current.mindMapData).toEqual(mockData);
      expect(result.current.isEditing).toBe(false);
    });

    it('应该正确清除思维导图', () => {
      const { result } = renderHook(() => useMindMapStore());
      
      // 先创建一个思维导图
      act(() => {
        result.current.createMindMap('测试');
      });
      
      expect(result.current.mindMapData).not.toBeNull();
      
      // 然后清除
      act(() => {
        result.current.clearMindMap();
      });
      
      expect(result.current.mindMapData).toBeNull();
      expect(result.current.selectedNodeId).toBeNull();
      expect(result.current.isEditing).toBe(false);
    });
  });

  describe('节点操作', () => {
    beforeEach(() => {
      const { result } = renderHook(() => useMindMapStore());
      act(() => {
        result.current.createMindMap('测试思维导图');
      });
    });

    it('应该正确添加子节点', () => {
      const { result } = renderHook(() => useMindMapStore());
      const rootNodeId = result.current.mindMapData!.rootNodeId;
      
      act(() => {
        result.current.addChildNode(rootNodeId, '子节点', '子节点内容');
      });

      const mindMapData = result.current.mindMapData!;
      const rootNode = mindMapData.nodes[rootNodeId];
      
      expect(rootNode.children).toHaveLength(1);
      expect(mindMapData.nodes[rootNode.children[0]]).toBeDefined();
      expect(mindMapData.nodes[rootNode.children[0]].title).toBe('子节点');
      expect(mindMapData.nodes[rootNode.children[0]].content).toBe('子节点内容');
    });

    it('应该正确更新节点', () => {
      const { result } = renderHook(() => useMindMapStore());
      const rootNodeId = result.current.mindMapData!.rootNodeId;
      
      act(() => {
        result.current.updateNode(rootNodeId, {
          title: '更新后的标题',
          content: '更新后的内容',
        });
      });

      const rootNode = result.current.mindMapData!.nodes[rootNodeId];
      expect(rootNode.title).toBe('更新后的标题');
      expect(rootNode.content).toBe('更新后的内容');
    });

    it('应该正确删除节点', () => {
      const { result } = renderHook(() => useMindMapStore());
      const rootNodeId = result.current.mindMapData!.rootNodeId;
      
      // 先添加一个子节点
      act(() => {
        result.current.addChildNode(rootNodeId, '待删除节点', '');
      });
      
      const childNodeId = result.current.mindMapData!.nodes[rootNodeId].children[0];
      
      // 然后删除它
      act(() => {
        result.current.deleteNode(childNodeId);
      });

      const rootNode = result.current.mindMapData!.nodes[rootNodeId];
      expect(rootNode.children).toHaveLength(0);
      expect(result.current.mindMapData!.nodes[childNodeId]).toBeUndefined();
    });

    it('应该不能删除根节点', () => {
      const { result } = renderHook(() => useMindMapStore());
      const rootNodeId = result.current.mindMapData!.rootNodeId;
      
      act(() => {
        result.current.deleteNode(rootNodeId);
      });

      expect(result.current.mindMapData!.nodes[rootNodeId]).toBeDefined();
    });

    it('应该正确移动节点', () => {
      const { result } = renderHook(() => useMindMapStore());
      const rootNodeId = result.current.mindMapData!.rootNodeId;
      
      act(() => {
        result.current.moveNode(rootNodeId, 100, 200);
      });

      const rootNode = result.current.mindMapData!.nodes[rootNodeId];
      expect(rootNode.x).toBe(100);
      expect(rootNode.y).toBe(200);
    });

    it('应该正确切换节点折叠状态', () => {
      const { result } = renderHook(() => useMindMapStore());
      const rootNodeId = result.current.mindMapData!.rootNodeId;
      
      // 添加子节点使其可以折叠
      act(() => {
        result.current.addChildNode(rootNodeId, '子节点', '');
      });
      
      const initialCollapsed = result.current.mindMapData!.nodes[rootNodeId].collapsed;
      
      act(() => {
        result.current.toggleNodeCollapse(rootNodeId);
      });

      const newCollapsed = result.current.mindMapData!.nodes[rootNodeId].collapsed;
      expect(newCollapsed).toBe(!initialCollapsed);
    });
  });

  describe('选择和编辑状态', () => {
    it('应该正确选择节点', () => {
      const { result } = renderHook(() => useMindMapStore());
      
      act(() => {
        result.current.selectNode('test-node-id');
      });

      expect(result.current.selectedNodeId).toBe('test-node-id');
    });

    it('应该正确开始编辑', () => {
      const { result } = renderHook(() => useMindMapStore());
      
      act(() => {
        result.current.startEditing('test-node-id');
      });

      expect(result.current.isEditing).toBe(true);
      expect(result.current.editingNodeId).toBe('test-node-id');
    });

    it('应该正确停止编辑', () => {
      const { result } = renderHook(() => useMindMapStore());
      
      // 先开始编辑
      act(() => {
        result.current.startEditing('test-node-id');
      });
      
      // 然后停止编辑
      act(() => {
        result.current.stopEditing();
      });

      expect(result.current.isEditing).toBe(false);
      expect(result.current.editingNodeId).toBeNull();
    });
  });

  describe('视口管理', () => {
    it('应该正确更新视口', () => {
      const { result } = renderHook(() => useMindMapStore());
      
      act(() => {
        result.current.updateViewport({ x: 100, y: 200, zoom: 1.5 });
      });

      expect(result.current.viewport).toEqual({ x: 100, y: 200, zoom: 1.5 });
    });

    it('应该正确重置视口', () => {
      const { result } = renderHook(() => useMindMapStore());
      
      // 先改变视口
      act(() => {
        result.current.updateViewport({ x: 100, y: 200, zoom: 1.5 });
      });
      
      // 然后重置
      act(() => {
        result.current.resetViewport();
      });

      expect(result.current.viewport).toEqual({ x: 0, y: 0, zoom: 1 });
    });

    it('应该正确适配视图', () => {
      const { result } = renderHook(() => useMindMapStore());
      
      // 先创建思维导图
      act(() => {
        result.current.createMindMap('测试');
      });
      
      act(() => {
        result.current.fitToView();
      });

      // 视口应该被调整
      expect(result.current.viewport.x).not.toBe(0);
      expect(result.current.viewport.y).not.toBe(0);
    });
  });

  describe('工具方法', () => {
    beforeEach(() => {
      const { result } = renderHook(() => useMindMapStore());
      act(() => {
        result.current.createMindMap('测试思维导图');
      });
    });

    it('应该正确获取节点', () => {
      const { result } = renderHook(() => useMindMapStore());
      const rootNodeId = result.current.mindMapData!.rootNodeId;
      
      const node = result.current.getNodeById(rootNodeId);
      
      expect(node).toBeDefined();
      expect(node!.id).toBe(rootNodeId);
    });

    it('应该在节点不存在时返回null', () => {
      const { result } = renderHook(() => useMindMapStore());
      
      const node = result.current.getNodeById('non-existent-id');
      
      expect(node).toBeNull();
    });

    it('应该正确获取可见节点', () => {
      const { result } = renderHook(() => useMindMapStore());
      const rootNodeId = result.current.mindMapData!.rootNodeId;
      
      // 添加子节点
      act(() => {
        result.current.addChildNode(rootNodeId, '子节点1', '');
        result.current.addChildNode(rootNodeId, '子节点2', '');
      });
      
      const visibleNodes = result.current.getVisibleNodes();
      
      expect(visibleNodes).toHaveLength(3); // 根节点 + 2个子节点
      expect(visibleNodes[0]).toBe(rootNodeId);
    });

    it('应该在折叠状态下隐藏子节点', () => {
      const { result } = renderHook(() => useMindMapStore());
      const rootNodeId = result.current.mindMapData!.rootNodeId;
      
      // 添加子节点
      act(() => {
        result.current.addChildNode(rootNodeId, '子节点', '');
      });
      
      // 折叠根节点
      act(() => {
        result.current.toggleNodeCollapse(rootNodeId);
      });
      
      const visibleNodes = result.current.getVisibleNodes();
      
      expect(visibleNodes).toHaveLength(1); // 只有根节点可见
    });
  });

  describe('数据导出', () => {
    it('应该正确导出JSON格式', () => {
      const { result } = renderHook(() => useMindMapStore());
      
      act(() => {
        result.current.createMindMap('测试导图');
      });
      
      const exported = result.current.exportData('json');
      
      expect(typeof exported).toBe('string');
      expect(JSON.parse(exported as string)).toHaveProperty('title', '测试导图');
    });

    it('应该在没有数据时返回null', () => {
      const { result } = renderHook(() => useMindMapStore());
      
      const exported = result.current.exportData('json');
      
      expect(exported).toBeNull();
    });
  });

  describe('批量操作', () => {
    beforeEach(() => {
      const { result } = renderHook(() => useMindMapStore());
      act(() => {
        result.current.createMindMap('测试思维导图');
      });
    });

    it('应该正确展开所有节点', () => {
      const { result } = renderHook(() => useMindMapStore());
      const rootNodeId = result.current.mindMapData!.rootNodeId;
      
      // 添加子节点并折叠
      act(() => {
        result.current.addChildNode(rootNodeId, '子节点', '');
        result.current.toggleNodeCollapse(rootNodeId);
      });
      
      expect(result.current.mindMapData!.nodes[rootNodeId].collapsed).toBe(true);
      
      // 展开所有
      act(() => {
        result.current.expandAll();
      });
      
      expect(result.current.mindMapData!.nodes[rootNodeId].collapsed).toBe(false);
    });

    it('应该正确折叠所有节点', () => {
      const { result } = renderHook(() => useMindMapStore());
      const rootNodeId = result.current.mindMapData!.rootNodeId;
      
      // 添加子节点
      act(() => {
        result.current.addChildNode(rootNodeId, '子节点', '');
      });
      
      expect(result.current.mindMapData!.nodes[rootNodeId].collapsed).toBe(false);
      
      // 折叠所有
      act(() => {
        result.current.collapseAll();
      });
      
      expect(result.current.mindMapData!.nodes[rootNodeId].collapsed).toBe(true);
    });
  });
});