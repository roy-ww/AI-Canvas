import React, { useRef, useEffect, useState } from 'react';
import { useMindMapStore } from '../../store/mindmapStore';
import MindMapNode from './MindMapNode';
import ConnectionLine from './ConnectionLine';

interface MindMapCanvasProps {
  width?: number;
  height?: number;
}

const MindMapCanvas: React.FC<MindMapCanvasProps> = ({
  width = 1200,
  height = 800,
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  const {
    mindMapData,
    selectedNodeId,
    viewport,
    isEditing,
    editingNodeId,
    selectNode,
    startEditing,
    stopEditing,
    updateViewport,
    moveNode,
  } = useMindMapStore();

  // 处理画布平移
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
      setIsPanning(true);
      setPanStart({
        x: e.clientX - viewport.x,
        y: e.clientY - viewport.y,
      });
    }
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (isPanning) {
      updateViewport({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const deltaZoom = e.deltaY > 0 ? -0.1 : 0.1;
    const newZoom = Math.max(0.1, Math.min(3, viewport.zoom + deltaZoom));
    updateViewport({ zoom: newZoom });
  };

  useEffect(() => {
    if (isPanning) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isPanning, panStart]);

  // 点击空白处取消选择
  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
      selectNode(null);
      if (isEditing) {
        stopEditing();
      }
    }
  };

  // 键盘事件处理
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isEditing) {
          stopEditing();
        } else {
          selectNode(null);
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isEditing, stopEditing, selectNode]);

  if (!mindMapData) {
    return (
      <div
        style={{
          width,
          height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#000000',
          border: '2px dashed #444444',
          borderRadius: '8px',
        }}
      >
        <div style={{ textAlign: 'center', color: '#cccccc' }}>
          <div style={{ fontSize: '18px', marginBottom: '8px' }}>暂无思维导图</div>
          <div style={{ fontSize: '14px' }}>请创建一个新的思维导图开始使用</div>
        </div>
      </div>
    );
  }

  // 获取可见的节点（考虑折叠状态）
  const getVisibleNodes = () => {
    const visibleNodes: string[] = [];
    const traverse = (nodeId: string) => {
      visibleNodes.push(nodeId);
      const node = mindMapData.nodes[nodeId];
      if (node && !node.collapsed) {
        node.children.forEach(traverse);
      }
    };
    traverse(mindMapData.rootNodeId);
    return visibleNodes;
  };

  const visibleNodeIds = getVisibleNodes();
  const visibleConnections = Object.values(mindMapData.connections).filter(
    conn => visibleNodeIds.includes(conn.fromNodeId) && visibleNodeIds.includes(conn.toNodeId)
  );

  return (
    <div
      ref={canvasRef}
      style={{
        width,
        height,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#000000',
        border: '1px solid #333333',
        borderRadius: '8px',
        cursor: isPanning ? 'grabbing' : 'grab',
      }}
      onMouseDown={handleMouseDown}
      onClick={handleCanvasClick}
      onWheel={handleWheel}
    >
      {/* 网格背景 */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundImage: `
            radial-gradient(circle, #ffffff 1px, transparent 1px)
          `,
          backgroundSize: '20px 20px',
          backgroundPosition: `${viewport.x % 20}px ${viewport.y % 20}px`,
          opacity: 0.5,
        }}
      />

      {/* 画布内容容器 */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
          transformOrigin: '0 0',
        }}
      >
        {/* SVG 连接线 */}
        <svg
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        >
          {visibleConnections.map((connection) => {
            const fromNode = mindMapData.nodes[connection.fromNodeId];
            const toNode = mindMapData.nodes[connection.toNodeId];
            if (!fromNode || !toNode) return null;
            
            return (
              <ConnectionLine
                key={connection.id}
                connection={connection}
                fromNode={fromNode}
                toNode={toNode}
              />
            );
          })}
        </svg>

        {/* 节点层 */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          {visibleNodeIds.map((nodeId) => {
            const node = mindMapData.nodes[nodeId];
            if (!node) return null;

            return (
              <MindMapNode
                key={node.id}
                node={node}
                isSelected={selectedNodeId === node.id}
                isEditing={isEditing && editingNodeId === node.id}
                onStartEditing={() => {
                  selectNode(node.id);
                  startEditing(node.id);
                }}
                onStopEditing={stopEditing}
                onMove={(x, y) => moveNode(node.id, x, y)}
              />
            );
          })}
        </div>
      </div>

      {/* 工具栏 */}
      <div
        style={{
          position: 'absolute',
          top: 16,
          right: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          backgroundColor: '#ffffff',
          border: '1px solid #e5e7eb',
          borderRadius: '8px',
          padding: '8px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          zIndex: 10,
        }}
      >
        <button
          onClick={() => updateViewport({ x: 0, y: 0, zoom: 1 })}
          style={{
            padding: '8px 12px',
            fontSize: '12px',
            backgroundColor: '#f3f4f6',
            border: '1px solid #d1d5db',
            borderRadius: '6px',
            cursor: 'pointer',
          }}
          title="重置视图"
        >
          重置视图
        </button>
        
        <div style={{ fontSize: '12px', color: '#6b7280', textAlign: 'center' }}>
          缩放: {Math.round(viewport.zoom * 100)}%
        </div>
        
        <button
          onClick={() => updateViewport({ zoom: Math.min(3, viewport.zoom + 0.2) })}
          style={{
            padding: '4px 8px',
            fontSize: '14px',
            backgroundColor: '#f3f4f6',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
          title="放大"
        >
          +
        </button>
        
        <button
          onClick={() => updateViewport({ zoom: Math.max(0.1, viewport.zoom - 0.2) })}
          style={{
            padding: '4px 8px',
            fontSize: '14px',
            backgroundColor: '#f3f4f6',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
          title="缩小"
        >
          -
        </button>
      </div>

      {/* 提示信息 */}
      <div
        style={{
          position: 'absolute',
          bottom: 16,
          left: 16,
          fontSize: '12px',
          color: '#6b7280',
          backgroundColor: '#ffffff',
          padding: '8px 12px',
          borderRadius: '6px',
          border: '1px solid #e5e7eb',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
        }}
      >
        <div>• 双击节点编辑内容</div>
        <div>• 拖拽节点移动位置</div>
        <div>• 点击工具栏按钮操作节点</div>
        <div>• 滚轮缩放，拖拽画布平移</div>
      </div>
    </div>
  );
};

export default MindMapCanvas;