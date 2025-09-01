import { renderHook, act } from '@testing-library/react';
import { useMindMapStore } from '../src/store/mindmapStore';

describe('MindMapStore', () => {
  beforeEach(() => {
    // 重置store状态
    const { result } = renderHook(() => useMindMapStore());
    act(() => {
      // 清空状态
      result.current.mindMapData = null;
      result.current.selectedNodeId = null;
      result.current.isEditing = false;
      result.current.editingNodeId = null;
    });
  });

  test('应该能够创建新的思维导图', () => {
    const { result } = renderHook(() => useMindMapStore());

    act(() => {
      result.current.createMindMap('测试思维导图');
    });

    expect(result.current.mindMapData).not.toBeNull();
    expect(result.current.mindMapData?.title).toBe('测试思维导图');
    expect(result.current.mindMapData?.rootNodeId).toBeDefined();
    expect(result.current.selectedNodeId).toBe(result.current.mindMapData?.rootNodeId);
  });

  test('应该能够添加根节点', () => {
    const { result } = renderHook(() => useMindMapStore());

    act(() => {
      result.current.createMindMap('测试');
    });

    const initialRootId = result.current.mindMapData?.rootNodeId;

    act(() => {
      result.current.addRootNode('新根节点', '新内容');
    });

    expect(result.current.mindMapData?.rootNodeId).not.toBe(initialRootId);
    expect(result.current.mindMapData?.nodes[result.current.mindMapData.rootNodeId].title).toBe('新根节点');
    expect(result.current.mindMapData?.nodes[result.current.mindMapData.rootNodeId].content).toBe('新内容');
  });

  test('应该能够添加子节点', () => {
    const { result } = renderHook(() => useMindMapStore());

    act(() => {
      result.current.createMindMap('测试');
    });

    const rootNodeId = result.current.mindMapData?.rootNodeId!;
    const initialNodeCount = Object.keys(result.current.mindMapData?.nodes || {}).length;

    act(() => {
      result.current.addChildNode(rootNodeId, '子节点', '子内容');
    });

    expect(Object.keys(result.current.mindMapData?.nodes || {}).length).toBe(initialNodeCount + 1);
    expect(result.current.mindMapData?.nodes[rootNodeId].children.length).toBe(1);
    
    const childNodeId = result.current.mindMapData?.nodes[rootNodeId].children[0];
    expect(result.current.mindMapData?.nodes[childNodeId!].title).toBe('子节点');
    expect(result.current.mindMapData?.nodes[childNodeId!].content).toBe('子内容');
    expect(result.current.mindMapData?.nodes[childNodeId!].parentId).toBe(rootNodeId);
  });

  test('应该能够更新节点', () => {
    const { result } = renderHook(() => useMindMapStore());

    act(() => {
      result.current.createMindMap('测试');
    });

    const rootNodeId = result.current.mindMapData?.rootNodeId!;

    act(() => {
      result.current.updateNode(rootNodeId, {
        title: '更新后的标题',
        content: '更新后的内容',
      });
    });

    expect(result.current.mindMapData?.nodes[rootNodeId].title).toBe('更新后的标题');
    expect(result.current.mindMapData?.nodes[rootNodeId].content).toBe('更新后的内容');
  });

  test('应该能够删除子节点', () => {
    const { result } = renderHook(() => useMindMapStore());

    act(() => {
      result.current.createMindMap('测试');
    });

    const rootNodeId = result.current.mindMapData?.rootNodeId!;

    act(() => {
      result.current.addChildNode(rootNodeId, '子节点', '');
    });

    const childNodeId = result.current.mindMapData?.nodes[rootNodeId].children[0];
    
    act(() => {
      result.current.deleteNode(childNodeId);
    });

    expect(result.current.mindMapData?.nodes[childNodeId]).toBeUndefined();
    expect(result.current.mindMapData?.nodes[rootNodeId].children.length).toBe(0);
  });

  test('不应该能够删除根节点', () => {
    const { result } = renderHook(() => useMindMapStore());

    act(() => {
      result.current.createMindMap('测试');
    });

    const rootNodeId = result.current.mindMapData?.rootNodeId!;
    const initialNodeCount = Object.keys(result.current.mindMapData?.nodes || {}).length;

    act(() => {
      result.current.deleteNode(rootNodeId);
    });

    expect(Object.keys(result.current.mindMapData?.nodes || {}).length).toBe(initialNodeCount);
    expect(result.current.mindMapData?.nodes[rootNodeId]).toBeDefined();
  });

  test('应该能够选择和取消选择节点', () => {
    const { result } = renderHook(() => useMindMapStore());

    act(() => {
      result.current.createMindMap('测试');
    });

    const rootNodeId = result.current.mindMapData?.rootNodeId!;

    act(() => {
      result.current.selectNode(rootNodeId);
    });

    expect(result.current.selectedNodeId).toBe(rootNodeId);

    act(() => {
      result.current.selectNode(null);
    });

    expect(result.current.selectedNodeId).toBeNull();
  });

  test('应该能够开始和停止编辑', () => {
    const { result } = renderHook(() => useMindMapStore());

    act(() => {
      result.current.createMindMap('测试');
    });

    const rootNodeId = result.current.mindMapData?.rootNodeId!;

    act(() => {
      result.current.startEditing(rootNodeId);
    });

    expect(result.current.isEditing).toBe(true);
    expect(result.current.editingNodeId).toBe(rootNodeId);

    act(() => {
      result.current.stopEditing();
    });

    expect(result.current.isEditing).toBe(false);
    expect(result.current.editingNodeId).toBeNull();
  });

  test('应该能够移动节点', () => {
    const { result } = renderHook(() => useMindMapStore());

    act(() => {
      result.current.createMindMap('测试');
    });

    const rootNodeId = result.current.mindMapData?.rootNodeId!;
    const originalX = result.current.mindMapData?.nodes[rootNodeId].x!;
    const originalY = result.current.mindMapData?.nodes[rootNodeId].y!;

    act(() => {
      result.current.moveNode(rootNodeId, 500, 400);
    });

    expect(result.current.mindMapData?.nodes[rootNodeId].x).toBe(500);
    expect(result.current.mindMapData?.nodes[rootNodeId].y).toBe(400);
    expect(result.current.mindMapData?.nodes[rootNodeId].x).not.toBe(originalX);
    expect(result.current.mindMapData?.nodes[rootNodeId].y).not.toBe(originalY);
  });

  test('应该能够切换节点折叠状态', () => {
    const { result } = renderHook(() => useMindMapStore());

    act(() => {
      result.current.createMindMap('测试');
    });

    const rootNodeId = result.current.mindMapData?.rootNodeId!;

    act(() => {
      result.current.addChildNode(rootNodeId, '子节点', '');
    });

    const originalCollapsed = result.current.mindMapData?.nodes[rootNodeId].collapsed;

    act(() => {
      result.current.toggleNodeCollapse(rootNodeId);
    });

    expect(result.current.mindMapData?.nodes[rootNodeId].collapsed).toBe(!originalCollapsed);
  });
});