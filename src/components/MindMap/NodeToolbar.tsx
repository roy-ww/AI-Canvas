import React from 'react';
import { MindMapNode } from '../../types/mindmap';

interface NodeToolbarProps {
  node: MindMapNode;
  visible: boolean;
  onAddChild: () => void;
  onDelete: () => void;
  onToggleCollapse: () => void;
  onStyleChange?: (style: Partial<MindMapNode['style']>) => void;
}

/**
 * NodeToolbar 组件
 * 
 * 功能特性：
 * - 为选中的节点提供操作按钮
 * - 支持添加子节点、删除节点、折叠/展开
 * - 可扩展的样式编辑功能
 * - 条件性显示（基于节点类型和状态）
 * 
 * 使用示例：
 * ```tsx
 * <NodeToolbar
 *   node={node}
 *   visible={isSelected && !isEditing}
 *   onAddChild={handleAddChild}
 *   onDelete={handleDelete}
 *   onToggleCollapse={handleToggleCollapse}
 * />
 * ```
 */
const NodeToolbar: React.FC<NodeToolbarProps> = ({
  node,
  visible,
  onAddChild,
  onDelete,
  onToggleCollapse,
  onStyleChange,
}) => {
  if (!visible) {
    return null;
  }

  const toolbarStyle: React.CSSProperties = {
    position: 'absolute',
    top: -40,
    left: 0,
    display: 'flex',
    gap: '4px',
    backgroundColor: '#ffffff',
    border: '1px solid #e5e7eb',
    borderRadius: '6px',
    padding: '4px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    zIndex: 1000,
    animation: 'fadeIn 0.2s ease-in-out',
  };

  const buttonBaseStyle: React.CSSProperties = {
    padding: '4px 8px',
    fontSize: '12px',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: '500',
    transition: 'all 0.2s ease',
    minWidth: '24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };

  const addButtonStyle: React.CSSProperties = {
    ...buttonBaseStyle,
    backgroundColor: '#10b981',
    color: 'white',
  };

  const deleteButtonStyle: React.CSSProperties = {
    ...buttonBaseStyle,
    backgroundColor: '#ef4444',
    color: 'white',
  };

  const collapseButtonStyle: React.CSSProperties = {
    ...buttonBaseStyle,
    backgroundColor: '#6b7280',
    color: 'white',
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.transform = 'scale(1.05)';
    e.currentTarget.style.filter = 'brightness(1.1)';
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.transform = 'scale(1)';
    e.currentTarget.style.filter = 'brightness(1)';
  };

  return (
    <>
      <style>
        {`
          @keyframes fadeIn {
            from {
              opacity: 0;
              transform: translateY(-5px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}
      </style>
      <div style={toolbarStyle} className="node-toolbar">
        {/* 添加子节点按钮 */}
        <button
          onClick={onAddChild}
          style={addButtonStyle}
          title="添加子节点 (Tab)"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          +
        </button>

        {/* 删除节点按钮 - 根节点不显示 */}
        {node.level > 0 && (
          <button
            onClick={onDelete}
            style={deleteButtonStyle}
            title="删除节点 (Delete)"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            ×
          </button>
        )}

        {/* 折叠/展开按钮 - 有子节点时显示 */}
        {node.children.length > 0 && (
          <button
            onClick={onToggleCollapse}
            style={collapseButtonStyle}
            title={node.collapsed ? '展开子节点 (Space)' : '折叠子节点 (Space)'}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            {node.collapsed ? '▶' : '▼'}
          </button>
        )}

        {/* 未来可扩展：样式编辑按钮 */}
        {onStyleChange && (
          <button
            onClick={() => {
              // 触发样式编辑器
              console.log('Style editor not implemented yet');
            }}
            style={{
              ...buttonBaseStyle,
              backgroundColor: '#3b82f6',
              color: 'white',
            }}
            title="编辑样式"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            🎨
          </button>
        )}
      </div>
    </>
  );
};

export default NodeToolbar;