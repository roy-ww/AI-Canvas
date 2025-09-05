import React, { useMemo } from 'react';
import { ConnectionLineProps, Point2D } from '../../types/mindmap';

/**
 * ConnectionLine 组件
 * 
 * 功能特性：
 * - 支持多种连线类型（直线、曲线、贝塞尔曲线）
 * - 智能计算连接点和箭头位置
 * - 支持动画效果和交互
 * - 优化的路径计算和渲染性能
 * 
 * 使用示例：
 * ```tsx
 * <ConnectionLine
 *   connection={connection}
 *   fromNode={fromNode}
 *   toNode={toNode}
 *   animated={true}
 *   interactive={true}
 *   onClick={handleConnectionClick}
 * />
 * ```
 */
const ConnectionLine: React.FC<ConnectionLineProps> = ({
  connection,
  fromNode,
  toNode,
  animated = false,
  interactive = false,
  onClick,
}) => {
  // 计算连接点和路径
  const pathData = useMemo(() => {
    return calculateConnectionPath(fromNode, toNode, connection.style.type);
  }, [fromNode, toNode, connection.style.type]);

  const { path, arrowPoints, labelPosition } = pathData;

  // 处理连线点击事件
  const handleClick = () => {
    if (interactive && onClick) {
      onClick(connection.id);
    }
  };

  const connectionStyle = {
    stroke: connection.style.color,
    strokeWidth: connection.style.width,
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    strokeDasharray: connection.style.dashArray,
    opacity: connection.style.opacity || 1,
    cursor: interactive ? 'pointer' : 'default',
  };

  const arrowStyle = {
    fill: connection.style.color,
    opacity: connection.style.opacity || 1,
  };

  return (
    <g className="connection-line">
      {/* 连接线路径 */}
      <path
        d={path}
        style={connectionStyle}
        onClick={handleClick}
        className={animated ? 'connection-animated' : ''}
      >
        {animated && (
          <animate
            attributeName="stroke-dasharray"
            values="0,5;5,5;5,0"
            dur="1s"
            repeatCount="indefinite"
          />
        )}
      </path>

      {/* 增加点击区域 */}
      {interactive && (
        <path
          d={path}
          stroke="transparent"
          strokeWidth={Math.max(10, connection.style.width * 2)}
          fill="none"
          onClick={handleClick}
          style={{ cursor: 'pointer' }}
        />
      )}

      {/* 箭头 */}
      <polygon
        points={arrowPoints}
        style={arrowStyle}
        onClick={handleClick}
      />

      {/* 连线标签 */}
      {connection.label && (
        <text
          x={labelPosition.x}
          y={labelPosition.y}
          textAnchor="middle"
          dominantBaseline="middle"
          style={{
            fontSize: '12px',
            fill: connection.style.color,
            backgroundColor: 'white',
            padding: '2px 4px',
          }}
          onClick={handleClick}
        >
          <tspan
            style={{
              stroke: 'white',
              strokeWidth: 3,
              paintOrder: 'stroke',
            }}
          >
            {connection.label}
          </tspan>
          <tspan>{connection.label}</tspan>
        </text>
      )}
    </g>
  );
};

/**
 * 计算连接路径的辅助函数
 */
function calculateConnectionPath(
  fromNode: ConnectionLineProps['fromNode'],
  toNode: ConnectionLineProps['toNode'],
  type: 'straight' | 'curved' | 'bezier'
) {
  // 计算节点中心点
  const fromCenter: Point2D = {
    x: fromNode.x + fromNode.width / 2,
    y: fromNode.y + fromNode.height / 2,
  };
  
  const toCenter: Point2D = {
    x: toNode.x + toNode.width / 2,
    y: toNode.y + toNode.height / 2,
  };

  // 计算角度
  const angle = Math.atan2(toCenter.y - fromCenter.y, toCenter.x - fromCenter.x);
  
  // 计算边界连接点
  const fromEdge: Point2D = {
    x: fromCenter.x + Math.cos(angle) * (fromNode.width / 2 + 10),
    y: fromCenter.y + Math.sin(angle) * (fromNode.height / 2 + 10),
  };
  
  const toEdge: Point2D = {
    x: toCenter.x - Math.cos(angle) * (toNode.width / 2 + 10),
    y: toCenter.y - Math.sin(angle) * (toNode.height / 2 + 10),
  };

  // 生成路径字符串
  const path = generatePath(fromEdge, toEdge, type);
  
  // 计算箭头点
  const arrowPoints = calculateArrowPoints(toEdge, angle);
  
  // 计算标签位置
  const labelPosition: Point2D = {
    x: (fromEdge.x + toEdge.x) / 2,
    y: (fromEdge.y + toEdge.y) / 2,
  };

  return { path, arrowPoints, labelPosition };
}

/**
 * 根据连线类型生成SVG路径
 */
function generatePath(
  from: Point2D,
  to: Point2D,
  type: 'straight' | 'curved' | 'bezier'
): string {
  switch (type) {
    case 'straight':
      return `M ${from.x} ${from.y} L ${to.x} ${to.y}`;
    
    case 'curved': {
      const midX = (from.x + to.x) / 2;
      const midY = (from.y + to.y) / 2;
      const distance = Math.sqrt(Math.pow(to.x - from.x, 2) + Math.pow(to.y - from.y, 2));
      const controlOffset = distance * 0.2;
      const angle = Math.atan2(to.y - from.y, to.x - from.x);
      const controlX = midX + Math.cos(angle + Math.PI / 2) * controlOffset;
      const controlY = midY + Math.sin(angle + Math.PI / 2) * controlOffset;
      return `M ${from.x} ${from.y} Q ${controlX} ${controlY} ${to.x} ${to.y}`;
    }
    
    case 'bezier': {
      const distance = Math.sqrt(Math.pow(to.x - from.x, 2) + Math.pow(to.y - from.y, 2));
      const angle = Math.atan2(to.y - from.y, to.x - from.x);
      const control1X = from.x + Math.cos(angle) * distance * 0.3;
      const control1Y = from.y + Math.sin(angle) * distance * 0.3;
      const control2X = to.x - Math.cos(angle) * distance * 0.3;
      const control2Y = to.y - Math.sin(angle) * distance * 0.3;
      return `M ${from.x} ${from.y} C ${control1X} ${control1Y} ${control2X} ${control2Y} ${to.x} ${to.y}`;
    }
    
    default:
      return `M ${from.x} ${from.y} L ${to.x} ${to.y}`;
  }
}

/**
 * 计算箭头的三个点
 */
function calculateArrowPoints(tip: Point2D, angle: number): string {
  const arrowSize = 8;
  const arrowAngle = Math.PI / 6;
  
  const point1X = tip.x - arrowSize * Math.cos(angle - arrowAngle);
  const point1Y = tip.y - arrowSize * Math.sin(angle - arrowAngle);
  const point2X = tip.x - arrowSize * Math.cos(angle + arrowAngle);
  const point2Y = tip.y - arrowSize * Math.sin(angle + arrowAngle);
  
  return `${tip.x},${tip.y} ${point1X},${point1Y} ${point2X},${point2Y}`;
}

export default ConnectionLine;