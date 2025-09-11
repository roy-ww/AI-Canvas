import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { useMindMapStore } from '../../store/mindmapStore';
import { MindMapCanvasProps, CanvasEvent, Point2D } from '../../types/mindmap';
import MindMapNode from './MindMapNode';
import ConnectionLine from './ConnectionLine';
import CanvasGrid from './CanvasGrid';
import ViewportController from './ViewportController';

/**
 * MindMapCanvas 组件
 * 
 * 功能特性：
 * - 提供画布容器和视口管理
 * - 处理全局事件（鼠标拖拽、缩放、键盘快捷键）
 * - 管理节点和连接线的渲染
 * - 协调子组件间的交互
 * - 集成网格背景和视口控制器
 * 
 * 使用示例：
 * ```tsx
 * <MindMapCanvas
 *   width={1200}
 *   height={800}
 *   showGrid={true}
 *   onNodeSelect={handleNodeSelect}
 *   onNodeEdit={handleNodeEdit}
 *   onCanvasEvent={handleCanvasEvent}
 * />
 * ```
 */
const MindMapCanvas: React.FC<MindMapCanvasProps> = ({
  width = 1200,
  height = 800,
  fullscreen = false,
  showGrid = true,
  onNodeSelect,
  onNodeEdit,
  onCanvasEvent,
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState<Point2D>({ x: 0, y: 0 });
  const [lastTouchDistance, setLastTouchDistance] = useState<number>(0);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  // 计算画布尺寸
  const calculateCanvasSize = useCallback(() => {
    if (fullscreen) {
      setCanvasSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    } else {
      setCanvasSize({
        width: typeof width === 'string' ? 1200 : width,
        height: typeof height === 'string' ? 800 : height,
      });
    }
  }, [fullscreen, width, height]);

  // 监听窗口尺寸变化
  useEffect(() => {
    calculateCanvasSize();
    
    if (fullscreen) {
      const handleResize = () => calculateCanvasSize();
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }
  }, [calculateCanvasSize, fullscreen]);

  // 获取实际使用的尺寸
  const actualWidth = fullscreen ? canvasSize.width : (typeof width === 'string' ? 1200 : width);
  const actualHeight = fullscreen ? canvasSize.height : (typeof height === 'string' ? 800 : height);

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

  // 获取可见的节点（考虑折叠状态）
  const visibleData = useMemo(() => {
    if (!mindMapData) return { nodeIds: [], connections: [] };
    
    const visibleNodeIds: string[] = [];
    const traverse = (nodeId: string) => {
      visibleNodeIds.push(nodeId);
      const node = mindMapData.nodes[nodeId];
      if (node && !node.collapsed) {
        node.children.forEach(traverse);
      }
    };
    traverse(mindMapData.rootNodeId);
    
    const visibleConnections = Object.values(mindMapData.connections).filter(
      conn => visibleNodeIds.includes(conn.fromNodeId) && visibleNodeIds.includes(conn.toNodeId)
    );
    
    return { nodeIds: visibleNodeIds, connections: visibleConnections };
  }, [mindMapData]);

  // 画布平移处理
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
      setIsPanning(true);
      setPanStart({
        x: e.clientX - viewport.x,
        y: e.clientY - viewport.y,
      });
    }
  }, [viewport.x, viewport.y]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isPanning) {
      const newViewport = {
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y,
      };
      updateViewport(newViewport);
      
      onCanvasEvent?.({
        type: 'pan',
        delta: { x: newViewport.x - viewport.x, y: newViewport.y - viewport.y }
      });
    }
  }, [isPanning, panStart, updateViewport, onCanvasEvent, viewport.x, viewport.y]);

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);

  // 缩放处理
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const deltaZoom = e.deltaY > 0 ? -0.1 : 0.1;
    const newZoom = Math.max(0.1, Math.min(3, viewport.zoom + deltaZoom));
    
    // 计算缩放中心点
    const rect = canvasRef.current?.getBoundingClientRect();
    const centerX = rect ? e.clientX - rect.left : actualWidth / 2;
    const centerY = rect ? e.clientY - rect.top : actualHeight / 2;
    
    updateViewport({ zoom: newZoom });
    
    onCanvasEvent?.({
      type: 'zoom',
      factor: newZoom,
      center: { x: centerX, y: centerY }
    });
  }, [viewport.zoom, updateViewport, onCanvasEvent, actualWidth, actualHeight]);

  // 触摸设备支持
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const distance = Math.sqrt(
        Math.pow(touch2.clientX - touch1.clientX, 2) +
        Math.pow(touch2.clientY - touch1.clientY, 2)
      );
      setLastTouchDistance(distance);
    }
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const distance = Math.sqrt(
        Math.pow(touch2.clientX - touch1.clientX, 2) +
        Math.pow(touch2.clientY - touch1.clientY, 2)
      );
      
      if (lastTouchDistance > 0) {
        const scale = distance / lastTouchDistance;
        const newZoom = Math.max(0.1, Math.min(3, viewport.zoom * scale));
        updateViewport({ zoom: newZoom });
      }
      
      setLastTouchDistance(distance);
    }
  }, [lastTouchDistance, viewport.zoom, updateViewport]);

  // 鼠标事件监听
  useEffect(() => {
    if (isPanning) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isPanning, handleMouseMove, handleMouseUp]);

  // 点击空白处取消选择
  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
      selectNode(null);
      if (isEditing) {
        stopEditing();
      }
      
      onCanvasEvent?.({
        type: 'background-click',
        position: { x: e.clientX, y: e.clientY }
      });
    }
  }, [selectNode, isEditing, stopEditing, onCanvasEvent]);

  // 键盘事件处理
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 防止在编辑模式下触发快捷键
      if (isEditing) return;
      
      switch (e.key) {
        case 'Escape':
          selectNode(null);
          break;
        case '0':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            updateViewport({ x: 0, y: 0, zoom: 1 });
            onCanvasEvent?.({ type: 'reset-viewport' });
          }
          break;
        case '=':
        case '+':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            const newZoom = Math.min(3, viewport.zoom + 0.2);
            updateViewport({ zoom: newZoom });
          }
          break;
        case '-':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            const newZoom = Math.max(0.1, viewport.zoom - 0.2);
            updateViewport({ zoom: newZoom });
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isEditing, selectNode, updateViewport, viewport.zoom, onCanvasEvent]);

  // 节点选择处理
  const handleNodeSelect = useCallback((nodeId: string | null) => {
    selectNode(nodeId);
    onNodeSelect?.(nodeId);
  }, [selectNode, onNodeSelect]);

  // 节点编辑处理
  const handleNodeEdit = useCallback((nodeId: string) => {
    selectNode(nodeId);
    startEditing(nodeId);
    onNodeEdit?.(nodeId);
  }, [selectNode, startEditing, onNodeEdit]);

  // 视口控制处理
  const handleViewportChange = useCallback((newViewport: Partial<typeof viewport>) => {
    updateViewport(newViewport);
    
    if (newViewport.x === 0 && newViewport.y === 0 && newViewport.zoom === 1) {
      onCanvasEvent?.({ type: 'reset-viewport' });
    }
  }, [updateViewport, onCanvasEvent]);

  // 无数据状态
  if (!mindMapData) {
    return (
      <div
        style={{
          width: actualWidth,
          height: actualHeight,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#000000',
          border: fullscreen ? 'none' : '2px dashed #444444',
          borderRadius: fullscreen ? '0' : '8px',
          position: fullscreen ? 'fixed' : 'relative',
          top: fullscreen ? 0 : 'auto',
          left: fullscreen ? 0 : 'auto',
          zIndex: fullscreen ? 0 : 'auto',
        }}
      >
        <div style={{ textAlign: 'center', color: '#cccccc' }}>
          <div style={{ fontSize: '18px', marginBottom: '8px' }}>暂无思维导图</div>
          <div style={{ fontSize: '14px' }}>请创建一个新的思维导图开始使用</div>
        </div>
      </div>
    );
  }

  const canvasStyle: React.CSSProperties = {
    width: actualWidth,
    height: actualHeight,
    position: fullscreen ? 'fixed' : 'relative',
    top: fullscreen ? 0 : 'auto',
    left: fullscreen ? 0 : 'auto',
    zIndex: fullscreen ? 0 : 'auto',
    overflow: 'hidden',
    backgroundColor: '#000000',
    border: fullscreen ? 'none' : '1px solid #333333',
    borderRadius: fullscreen ? '0' : '8px',
    cursor: isPanning ? 'grabbing' : 'grab',
    touchAction: 'none', // 防止触摸设备的默认行为
  };

  const contentStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
    transformOrigin: '0 0',
  };

  return (
    <div
      ref={canvasRef}
      style={canvasStyle}
      onMouseDown={handleMouseDown}
      onClick={handleCanvasClick}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      className="mind-map-canvas"
    >
      {/* 网格背景 */}
      <CanvasGrid
        size={20}
        viewport={viewport}
        visible={showGrid}
        color="#ffffff"
        opacity={0.1}
      />

      {/* 画布内容容器 */}
      <div style={contentStyle}>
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
          {visibleData.connections.map((connection) => {
            const fromNode = mindMapData.nodes[connection.fromNodeId];
            const toNode = mindMapData.nodes[connection.toNodeId];
            if (!fromNode || !toNode) return null;
            
            return (
              <ConnectionLine
                key={connection.id}
                connection={connection}
                fromNode={fromNode}
                toNode={toNode}
                animated={false}
                interactive={false}
              />
            );
          })}
        </svg>

        {/* 节点层 */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          {visibleData.nodeIds.map((nodeId) => {
            const node = mindMapData.nodes[nodeId];
            if (!node) return null;

            return (
              <MindMapNode
                key={node.id}
                node={node}
                isSelected={selectedNodeId === node.id}
                isEditing={isEditing && editingNodeId === node.id}
                onStartEditing={() => handleNodeEdit(node.id)}
                onStopEditing={stopEditing}
                onMove={(x, y) => moveNode(node.id, x, y)}
                interactive={true}
              />
            );
          })}
        </div>
      </div>

      {/* 视口控制器 */}
      <ViewportController
        viewport={viewport}
        onViewportChange={handleViewportChange}
        bounds={{ minZoom: 0.1, maxZoom: 3 }}
      />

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
          maxWidth: '280px',
        }}
      >
        <div>• 双击节点编辑内容</div>
        <div>• 拖拽节点移动位置</div>
        <div>• 点击工具栏按钮操作节点</div>
        <div>• 滚轮缩放，拖拽画布平移</div>
        <div>• Ctrl+0 重置视图，Ctrl+/- 缩放</div>
      </div>
    </div>
  );
};

export default MindMapCanvas;
