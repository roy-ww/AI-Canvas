import React from 'react';
import { CanvasGridProps } from '../../types/mindmap';

/**
 * CanvasGrid 组件
 * 
 * 功能特性：
 * - 提供网格背景显示
 * - 支持自定义网格大小、颜色和透明度
 * - 根据视口变换自动调整网格位置
 * - 支持显示/隐藏切换
 * 
 * 使用示例：
 * ```tsx
 * <CanvasGrid
 *   size={20}
 *   viewport={viewport}
 *   visible={true}
 *   color="#ffffff"
 *   opacity={0.1}
 * />
 * ```
 */
const CanvasGrid: React.FC<CanvasGridProps> = ({
  size = 20,
  viewport,
  visible = true,
  color = '#ffffff',
  opacity = 0.1,
}) => {
  if (!visible) {
    return null;
  }

  // 根据缩放调整网格大小
  const scaledSize = size * viewport.zoom;
  
  // 计算网格偏移位置
  const offsetX = (viewport.x % scaledSize);
  const offsetY = (viewport.y % scaledSize);

  const gridStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundImage: `
      radial-gradient(circle, ${color} 1px, transparent 1px)
    `,
    backgroundSize: `${scaledSize}px ${scaledSize}px`,
    backgroundPosition: `${offsetX}px ${offsetY}px`,
    opacity,
    pointerEvents: 'none',
    zIndex: 0,
  };

  return <div style={gridStyle} className="canvas-grid" />;
};

export default CanvasGrid;