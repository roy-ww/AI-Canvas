import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import MindMapNode from '../MindMapNode';
import { MindMapNode as MindMapNodeType } from '../../../types/mindmap';
import { useMindMapStore } from '../../../store/mindmapStore';

// Mock store
jest.mock('../../../store/mindmapStore');
const mockUseMindMapStore = useMindMapStore as jest.MockedFunction<typeof useMindMapStore>;

// Mock NodeToolbar
jest.mock('../NodeToolbar', () => {
  return function MockNodeToolbar({ visible, onAddChild, onDelete, onToggleCollapse }: any) {
    if (!visible) return null;
    return (
      <div data-testid=\"node-toolbar\">
        <button onClick={onAddChild} data-testid=\"add-child-btn\">添加子节点</button>
        <button onClick={onDelete} data-testid=\"delete-btn\">删除</button>
        <button onClick={onToggleCollapse} data-testid=\"toggle-collapse-btn\">折叠</button>
      </div>
    );
  };
});

const mockStoreActions = {
  updateNode: jest.fn(),
  addChildNode: jest.fn(),
  deleteNode: jest.fn(),
  toggleNodeCollapse: jest.fn(),
};

const createMockNode = (overrides?: Partial<MindMapNodeType>): MindMapNodeType => ({
  id: 'test-node-1',
  title: '测试节点',
  content: '测试内容',
  position: { x: 100, y: 100 },
  dimensions: { width: 200, height: 80 },
  x: 100,
  y: 100,
  width: 200,
  height: 80,
  level: 1,
  parentId: 'parent-1',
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
  ...overrides,
});

const defaultProps = {
  node: createMockNode(),
  isSelected: false,
  isEditing: false,
  onStartEditing: jest.fn(),
  onStopEditing: jest.fn(),
  onMove: jest.fn(),
  interactive: true,
};

describe('MindMapNode', () => {
  beforeEach(() => {
    mockUseMindMapStore.mockReturnValue(mockStoreActions as any);
    jest.clearAllMocks();
  });

  describe('基础渲染', () => {
    it('应该正确渲染节点标题和内容', () => {
      render(<MindMapNode {...defaultProps} />);
      
      expect(screen.getByText('测试节点')).toBeInTheDocument();
      expect(screen.getByText('测试内容')).toBeInTheDocument();
    });

    it('应该在选中时显示工具栏', () => {
      render(<MindMapNode {...defaultProps} isSelected={true} />);
      
      expect(screen.getByTestId('node-toolbar')).toBeInTheDocument();
    });

    it('应该在编辑状态时隐藏工具栏', () => {
      render(<MindMapNode {...defaultProps} isSelected={true} isEditing={true} />);
      
      expect(screen.queryByTestId('node-toolbar')).not.toBeInTheDocument();
    });

    it('应该正确应用节点样式', () => {
      const { container } = render(<MindMapNode {...defaultProps} />);
      const nodeElement = container.querySelector('.mind-map-node');
      
      expect(nodeElement).toHaveStyle({
        position: 'absolute',
        left: '100px',
        top: '100px',
        width: '200px',
        backgroundColor: '#2a2a2a',
      });
    });
  });

  describe('编辑功能', () => {
    it('应该在编辑状态时显示输入框', () => {
      render(<MindMapNode {...defaultProps} isEditing={true} />);
      
      expect(screen.getByDisplayValue('测试节点')).toBeInTheDocument();
      expect(screen.getByDisplayValue('测试内容')).toBeInTheDocument();
    });

    it('应该在双击时触发编辑', () => {
      const onStartEditing = jest.fn();
      const { container } = render(
        <MindMapNode {...defaultProps} onStartEditing={onStartEditing} />
      );
      
      const nodeElement = container.querySelector('.mind-map-node')!;
      fireEvent.doubleClick(nodeElement);
      
      expect(onStartEditing).toHaveBeenCalled();
    });

    it('应该在按下Enter时保存编辑', async () => {
      render(<MindMapNode {...defaultProps} isEditing={true} />);
      
      const titleInput = screen.getByDisplayValue('测试节点');
      fireEvent.change(titleInput, { target: { value: '新标题' } });
      fireEvent.keyDown(titleInput, { key: 'Enter' });
      
      await waitFor(() => {
        expect(mockStoreActions.updateNode).toHaveBeenCalledWith('test-node-1', {
          title: '新标题',
          content: '测试内容',
        });
      });
    });

    it('应该在按下Escape时取消编辑', () => {
      const onStopEditing = jest.fn();
      render(
        <MindMapNode {...defaultProps} isEditing={true} onStopEditing={onStopEditing} />
      );
      
      const titleInput = screen.getByDisplayValue('测试节点');
      fireEvent.change(titleInput, { target: { value: '新标题' } });
      fireEvent.keyDown(titleInput, { key: 'Escape' });
      
      expect(onStopEditing).toHaveBeenCalled();
      expect(mockStoreActions.updateNode).not.toHaveBeenCalled();
    });
  });

  describe('拖拽功能', () => {
    it('应该在鼠标按下时开始拖拽', () => {
      const { container } = render(<MindMapNode {...defaultProps} />);
      const nodeElement = container.querySelector('.mind-map-node')!;
      
      fireEvent.mouseDown(nodeElement, { clientX: 150, clientY: 150 });
      
      // 验证拖拽状态的设置（需要检查内部状态）
      expect(nodeElement).toHaveStyle({ cursor: 'grab' });
    });

    it('应该在拖拽过程中调用onMove', () => {
      const onMove = jest.fn();
      const { container } = render(
        <MindMapNode {...defaultProps} onMove={onMove} />
      );
      const nodeElement = container.querySelector('.mind-map-node')!;
      
      // 开始拖拽
      fireEvent.mouseDown(nodeElement, { clientX: 150, clientY: 150 });
      
      // 模拟拖拽移动
      fireEvent.mouseMove(document, { clientX: 200, clientY: 200 });
      
      expect(onMove).toHaveBeenCalledWith(150, 150);
    });

    it('应该在编辑状态时禁用拖拽', () => {
      const onMove = jest.fn();
      const { container } = render(
        <MindMapNode {...defaultProps} isEditing={true} onMove={onMove} />
      );
      const nodeElement = container.querySelector('.mind-map-node')!;
      
      fireEvent.mouseDown(nodeElement, { clientX: 150, clientY: 150 });
      fireEvent.mouseMove(document, { clientX: 200, clientY: 200 });
      
      expect(onMove).not.toHaveBeenCalled();
    });
  });

  describe('工具栏交互', () => {
    it('应该在点击添加子节点按钮时调用addChildNode', () => {
      render(<MindMapNode {...defaultProps} isSelected={true} />);
      
      fireEvent.click(screen.getByTestId('add-child-btn'));
      
      expect(mockStoreActions.addChildNode).toHaveBeenCalledWith(
        'test-node-1',
        '新节点',
        ''
      );
    });

    it('应该在点击删除按钮时调用deleteNode', () => {
      render(<MindMapNode {...defaultProps} isSelected={true} />);
      
      fireEvent.click(screen.getByTestId('delete-btn'));
      
      expect(mockStoreActions.deleteNode).toHaveBeenCalledWith('test-node-1');
    });

    it('应该在点击折叠按钮时调用toggleNodeCollapse', () => {
      const nodeWithChildren = createMockNode({ children: ['child-1'] });
      render(
        <MindMapNode {...defaultProps} node={nodeWithChildren} isSelected={true} />
      );
      
      fireEvent.click(screen.getByTestId('toggle-collapse-btn'));
      
      expect(mockStoreActions.toggleNodeCollapse).toHaveBeenCalledWith('test-node-1');
    });
  });

  describe('交互性控制', () => {
    it('应该在非交互模式下禁用交互功能', () => {
      const onStartEditing = jest.fn();
      const { container } = render(
        <MindMapNode {...defaultProps} interactive={false} onStartEditing={onStartEditing} />
      );
      
      const nodeElement = container.querySelector('.mind-map-node')!;
      fireEvent.doubleClick(nodeElement);
      
      expect(onStartEditing).not.toHaveBeenCalled();
      expect(nodeElement).toHaveStyle({ cursor: 'default' });
    });
  });

  describe('边界情况', () => {
    it('应该处理空标题和内容', () => {
      const nodeWithEmptyContent = createMockNode({ title: '', content: '' });
      render(<MindMapNode {...defaultProps} node={nodeWithEmptyContent} />);
      
      expect(screen.getByText('未命名节点')).toBeInTheDocument();
    });

    it('应该正确处理长文本内容', () => {
      const longTitle = '这是一个非常长的标题，用来测试文本换行和显示效果';
      const nodeWithLongTitle = createMockNode({ title: longTitle });
      
      render(<MindMapNode {...defaultProps} node={nodeWithLongTitle} />);
      
      expect(screen.getByText(longTitle)).toBeInTheDocument();
    });
  });
});