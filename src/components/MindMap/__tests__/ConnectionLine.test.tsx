import React from 'react';
import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import ConnectionLine from '../ConnectionLine';
import { Connection, MindMapNode } from '../../../types/mindmap';

const createMockNode = (id: string, x: number, y: number, width = 200, height = 80): MindMapNode => ({
  id,
  title: `节点 ${id}`,
  content: '',
  position: { x, y },
  dimensions: { width, height },
  x,
  y,
  width,
  height,
  level: 1,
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
});

const createMockConnection = (type: 'straight' | 'curved' | 'bezier' = 'curved'): Connection => ({
  id: 'test-connection-1',
  fromNodeId: 'node-1',
  toNodeId: 'node-2',
  style: {
    color: '#ffffff',
    width: 2,
    type,
    opacity: 1,
  },
});

describe('ConnectionLine', () => {
  const fromNode = createMockNode('node-1', 100, 100);
  const toNode = createMockNode('node-2', 400, 300);

  describe('基础渲染', () => {
    it('应该渲染连接线和箭头', () => {
      const connection = createMockConnection();
      const { container } = render(
        <svg>
          <ConnectionLine
            connection={connection}
            fromNode={fromNode}
            toNode={toNode}
          />
        </svg>
      );

      const pathElement = container.querySelector('path');
      const polygonElement = container.querySelector('polygon');

      expect(pathElement).toBeInTheDocument();
      expect(polygonElement).toBeInTheDocument();
    });

    it('应该应用正确的样式属性', () => {
      const connection = createMockConnection();
      const { container } = render(
        <svg>
          <ConnectionLine
            connection={connection}
            fromNode={fromNode}
            toNode={toNode}
          />
        </svg>
      );

      const pathElement = container.querySelector('path')!;
      
      expect(pathElement).toHaveAttribute('stroke', '#ffffff');
      expect(pathElement).toHaveAttribute('stroke-width', '2');
      expect(pathElement).toHaveAttribute('fill', 'none');
    });
  });

  describe('连线类型', () => {
    it('应该生成直线路径', () => {
      const connection = createMockConnection('straight');
      const { container } = render(
        <svg>
          <ConnectionLine
            connection={connection}
            fromNode={fromNode}
            toNode={toNode}
          />
        </svg>
      );

      const pathElement = container.querySelector('path')!;
      const pathData = pathElement.getAttribute('d');
      
      expect(pathData).toMatch(/^M .+ L .+$/);
    });

    it('应该生成曲线路径', () => {
      const connection = createMockConnection('curved');
      const { container } = render(
        <svg>
          <ConnectionLine
            connection={connection}
            fromNode={fromNode}
            toNode={toNode}
          />
        </svg>
      );

      const pathElement = container.querySelector('path')!;
      const pathData = pathElement.getAttribute('d');
      
      expect(pathData).toMatch(/^M .+ Q .+ .+$/);
    });

    it('应该生成贝塞尔曲线路径', () => {
      const connection = createMockConnection('bezier');
      const { container } = render(
        <svg>
          <ConnectionLine
            connection={connection}
            fromNode={fromNode}
            toNode={toNode}
          />
        </svg>
      );

      const pathElement = container.querySelector('path')!;
      const pathData = pathElement.getAttribute('d');
      
      expect(pathData).toMatch(/^M .+ C .+ .+ .+$/);
    });
  });

  describe('连接点计算', () => {
    it('应该正确计算水平连接的边缘点', () => {
      const horizontalFromNode = createMockNode('from', 100, 100);
      const horizontalToNode = createMockNode('to', 400, 100); // 同一水平线
      const connection = createMockConnection('straight');

      const { container } = render(
        <svg>
          <ConnectionLine
            connection={connection}
            fromNode={horizontalFromNode}
            toNode={horizontalToNode}
          />
        </svg>
      );

      const pathElement = container.querySelector('path')!;
      const pathData = pathElement.getAttribute('d')!;
      
      // 验证起点和终点不是节点中心，而是边缘点
      expect(pathData).not.toContain('M 200 140'); // 不是from节点中心
      expect(pathData).not.toContain('L 500 140'); // 不是to节点中心
    });

    it('应该正确计算垂直连接的边缘点', () => {
      const verticalFromNode = createMockNode('from', 100, 100);
      const verticalToNode = createMockNode('to', 100, 400); // 同一垂直线
      const connection = createMockConnection('straight');

      const { container } = render(
        <svg>
          <ConnectionLine
            connection={connection}
            fromNode={verticalFromNode}
            toNode={verticalToNode}
          />
        </svg>
      );

      const pathElement = container.querySelector('path')!;
      expect(pathElement).toBeInTheDocument();
    });
  });

  describe('箭头渲染', () => {
    it('应该生成正确的箭头点', () => {
      const connection = createMockConnection();
      const { container } = render(
        <svg>
          <ConnectionLine
            connection={connection}
            fromNode={fromNode}
            toNode={toNode}
          />
        </svg>
      );

      const polygonElement = container.querySelector('polygon')!;
      const points = polygonElement.getAttribute('points');
      
      expect(points).toBeTruthy();
      expect(points!.split(' ').length).toBe(6); // 3个点，每个点有x,y坐标
    });

    it('应该使用连接线相同的颜色', () => {
      const connection = createMockConnection();
      const { container } = render(
        <svg>
          <ConnectionLine
            connection={connection}
            fromNode={fromNode}
            toNode={toNode}
          />
        </svg>
      );

      const polygonElement = container.querySelector('polygon')!;
      
      expect(polygonElement).toHaveAttribute('fill', '#ffffff');
    });
  });

  describe('交互功能', () => {
    it('应该在交互模式下添加点击区域', () => {
      const connection = createMockConnection();
      const onClick = jest.fn();
      
      const { container } = render(
        <svg>
          <ConnectionLine
            connection={connection}
            fromNode={fromNode}
            toNode={toNode}
            interactive={true}
            onClick={onClick}
          />
        </svg>
      );

      const paths = container.querySelectorAll('path');
      expect(paths.length).toBe(2); // 主路径 + 透明点击区域
    });

    it('应该在非交互模式下只显示主路径', () => {
      const connection = createMockConnection();
      
      const { container } = render(
        <svg>
          <ConnectionLine
            connection={connection}
            fromNode={fromNode}
            toNode={toNode}
            interactive={false}
          />
        </svg>
      );

      const paths = container.querySelectorAll('path');
      expect(paths.length).toBe(1); // 只有主路径
    });
  });

  describe('标签显示', () => {
    it('应该在有标签时显示文本', () => {
      const connectionWithLabel = {
        ...createMockConnection(),
        label: '测试标签',
      };
      
      const { container } = render(
        <svg>
          <ConnectionLine
            connection={connectionWithLabel}
            fromNode={fromNode}
            toNode={toNode}
          />
        </svg>
      );

      const textElement = container.querySelector('text');
      expect(textElement).toBeInTheDocument();
      expect(textElement).toHaveTextContent('测试标签');
    });

    it('应该在没有标签时不显示文本', () => {
      const connection = createMockConnection();
      
      const { container } = render(
        <svg>
          <ConnectionLine
            connection={connection}
            fromNode={fromNode}
            toNode={toNode}
          />
        </svg>
      );

      const textElement = container.querySelector('text');
      expect(textElement).not.toBeInTheDocument();
    });
  });

  describe('动画效果', () => {
    it('应该在启用动画时添加动画元素', () => {
      const connection = createMockConnection();
      
      const { container } = render(
        <svg>
          <ConnectionLine
            connection={connection}
            fromNode={fromNode}
            toNode={toNode}
            animated={true}
          />
        </svg>
      );

      const animateElement = container.querySelector('animate');
      expect(animateElement).toBeInTheDocument();
    });

    it('应该在禁用动画时不添加动画元素', () => {
      const connection = createMockConnection();
      
      const { container } = render(
        <svg>
          <ConnectionLine
            connection={connection}
            fromNode={fromNode}
            toNode={toNode}
            animated={false}
          />
        </svg>
      );

      const animateElement = container.querySelector('animate');
      expect(animateElement).not.toBeInTheDocument();
    });
  });

  describe('样式变化', () => {
    it('应该支持虚线样式', () => {
      const dashedConnection = {
        ...createMockConnection(),
        style: {
          ...createMockConnection().style,
          dashArray: '5,5',
        },
      };
      
      const { container } = render(
        <svg>
          <ConnectionLine
            connection={dashedConnection}
            fromNode={fromNode}
            toNode={toNode}
          />
        </svg>
      );

      const pathElement = container.querySelector('path')!;
      expect(pathElement).toHaveAttribute('stroke-dasharray', '5,5');
    });

    it('应该支持透明度设置', () => {
      const transparentConnection = {
        ...createMockConnection(),
        style: {
          ...createMockConnection().style,
          opacity: 0.5,
        },
      };
      
      const { container } = render(
        <svg>
          <ConnectionLine
            connection={transparentConnection}
            fromNode={fromNode}
            toNode={toNode}
          />
        </svg>
      );

      const pathElement = container.querySelector('path')!;
      expect(pathElement).toHaveStyle({ opacity: '0.5' });
    });
  });
});