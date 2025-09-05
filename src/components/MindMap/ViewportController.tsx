import React from 'react';
import { ViewportControllerProps } from '../../types/mindmap';

/**
 * ViewportController 组件
 * 
 * 功能特性：
 * - 提供视口缩放控制（放大/缩小）
 * - 重置视图到初始状态
 * - 显示当前缩放比例
 * - 支持自定义缩放范围限制
 * 
 * 使用示例：
 * ```tsx
 * <ViewportController
 *   viewport={viewport}
 *   onViewportChange={updateViewport}
 *   bounds={{ minZoom: 0.1, maxZoom: 3 }}
 * />
 * ```
 */
const ViewportController: React.FC<ViewportControllerProps> = ({
  viewport,
  onViewportChange,
  bounds = { minZoom: 0.1, maxZoom: 3 },
}) => {
  const handleZoomIn = () => {
    const newZoom = Math.min(bounds.maxZoom, viewport.zoom + 0.2);
    onViewportChange({ zoom: newZoom });
  };

  const handleZoomOut = () => {
    const newZoom = Math.max(bounds.minZoom, viewport.zoom - 0.2);
    onViewportChange({ zoom: newZoom });
  };

  const handleResetView = () => {
    onViewportChange({ x: 0, y: 0, zoom: 1 });
  };

  const canZoomIn = viewport.zoom < bounds.maxZoom;
  const canZoomOut = viewport.zoom > bounds.minZoom;

  const containerStyle: React.CSSProperties = {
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
    minWidth: '120px',
  };

  const buttonStyle: React.CSSProperties = {
    padding: '8px 12px',
    fontSize: '12px',
    backgroundColor: '#f3f4f6',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
    textAlign: 'center',
  };

  const disabledButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    backgroundColor: '#e5e7eb',
    color: '#9ca3af',
    cursor: 'not-allowed',
  };

  const zoomDisplayStyle: React.CSSProperties = {
    fontSize: '12px',
    color: '#6b7280',
    textAlign: 'center',
    padding: '4px 8px',
    backgroundColor: '#f9fafb',
    borderRadius: '4px',
    fontWeight: '500',
  };

  return (
    <div style={containerStyle} className="viewport-controller">
      <button
        onClick={handleResetView}
        style={buttonStyle}
        title="重置视图 (Ctrl+0)"
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#e5e7eb';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#f3f4f6';
        }}
      >
        重置视图
      </button>
      
      <div style={zoomDisplayStyle}>
        {Math.round(viewport.zoom * 100)}%
      </div>
      
      <button
        onClick={handleZoomIn}
        disabled={!canZoomIn}
        style={canZoomIn ? buttonStyle : disabledButtonStyle}
        title="放大 (Ctrl++)"
        onMouseEnter={(e) => {
          if (canZoomIn) {
            e.currentTarget.style.backgroundColor = '#e5e7eb';
          }
        }}
        onMouseLeave={(e) => {
          if (canZoomIn) {
            e.currentTarget.style.backgroundColor = '#f3f4f6';
          }
        }}
      >
        放大 (+)
      </button>
      
      <button
        onClick={handleZoomOut}
        disabled={!canZoomOut}
        style={canZoomOut ? buttonStyle : disabledButtonStyle}
        title="缩小 (Ctrl+-)"
        onMouseEnter={(e) => {
          if (canZoomOut) {
            e.currentTarget.style.backgroundColor = '#e5e7eb';
          }
        }}
        onMouseLeave={(e) => {
          if (canZoomOut) {
            e.currentTarget.style.backgroundColor = '#f3f4f6';
          }
        }}
      >
        缩小 (-)
      </button>
    </div>
  );
};

export default ViewportController;