import React from 'react';
import { Connection, MindMapNode } from '../../types/mindmap';

interface ConnectionLineProps {
  connection: Connection;
  fromNode: MindMapNode;
  toNode: MindMapNode;
}

const ConnectionLine: React.FC<ConnectionLineProps> = ({
  connection,
  fromNode,
  toNode,
}) => {
  // 计算连接点
  const fromX = fromNode.x + fromNode.width / 2;
  const fromY = fromNode.y + fromNode.height / 2;
  const toX = toNode.x + toNode.width / 2;
  const toY = toNode.y + toNode.height / 2;

  // 计算边界连接点
  const angle = Math.atan2(toY - fromY, toX - fromX);
  
  // 从节点边缘开始
  const fromEdgeX = fromX + Math.cos(angle) * (fromNode.width / 2 + 10);
  const fromEdgeY = fromY + Math.sin(angle) * (fromNode.height / 2 + 10);
  
  // 到节点边缘结束
  const toEdgeX = toX - Math.cos(angle) * (toNode.width / 2 + 10);
  const toEdgeY = toY - Math.sin(angle) * (toNode.height / 2 + 10);

  const renderPath = () => {
    switch (connection.style.type) {
      case 'straight':
        return `M ${fromEdgeX} ${fromEdgeY} L ${toEdgeX} ${toEdgeY}`;
      
      case 'curved':
        const midX = (fromEdgeX + toEdgeX) / 2;
        const midY = (fromEdgeY + toEdgeY) / 2;
        const controlOffset = Math.sqrt(Math.pow(toEdgeX - fromEdgeX, 2) + Math.pow(toEdgeY - fromEdgeY, 2)) * 0.2;
        const controlX = midX + Math.cos(angle + Math.PI / 2) * controlOffset;
        const controlY = midY + Math.sin(angle + Math.PI / 2) * controlOffset;
        return `M ${fromEdgeX} ${fromEdgeY} Q ${controlX} ${controlY} ${toEdgeX} ${toEdgeY}`;
      
      case 'bezier':
        const distance = Math.sqrt(Math.pow(toEdgeX - fromEdgeX, 2) + Math.pow(toEdgeY - fromEdgeY, 2));
        const control1X = fromEdgeX + Math.cos(angle) * distance * 0.3;
        const control1Y = fromEdgeY + Math.sin(angle) * distance * 0.3;
        const control2X = toEdgeX - Math.cos(angle) * distance * 0.3;
        const control2Y = toEdgeY - Math.sin(angle) * distance * 0.3;
        return `M ${fromEdgeX} ${fromEdgeY} C ${control1X} ${control1Y} ${control2X} ${control2Y} ${toEdgeX} ${toEdgeY}`;
      
      default:
        return `M ${fromEdgeX} ${fromEdgeY} L ${toEdgeX} ${toEdgeY}`;
    }
  };

  // 计算箭头
  const arrowSize = 8;
  const arrowAngle = Math.PI / 6;
  const arrowX1 = toEdgeX - arrowSize * Math.cos(angle - arrowAngle);
  const arrowY1 = toEdgeY - arrowSize * Math.sin(angle - arrowAngle);
  const arrowX2 = toEdgeX - arrowSize * Math.cos(angle + arrowAngle);
  const arrowY2 = toEdgeY - arrowSize * Math.sin(angle + arrowAngle);

  return (
    <g>
      {/* 连接线 */}
      <path
        d={renderPath()}
        stroke={connection.style.color}
        strokeWidth={connection.style.width}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* 箭头 */}
      <polygon
        points={`${toEdgeX},${toEdgeY} ${arrowX1},${arrowY1} ${arrowX2},${arrowY2}`}
        fill={connection.style.color}
      />
    </g>
  );
};

export default ConnectionLine;