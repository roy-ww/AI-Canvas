import React, { useState, useRef, useEffect } from 'react';
import { MindMapNode as MindMapNodeType } from '../../types/mindmap';
import { useMindMapStore } from '../../store/mindmapStore';

interface MindMapNodeProps {
  node: MindMapNodeType;
  isSelected: boolean;
  isEditing: boolean;
  onStartEditing: () => void;
  onStopEditing: () => void;
  onMove: (x: number, y: number) => void;
}

const MindMapNode: React.FC<MindMapNodeProps> = ({
  node,
  isSelected,
  isEditing,
  onStartEditing,
  onStopEditing,
  onMove,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [localTitle, setLocalTitle] = useState(node.title);
  const [localContent, setLocalContent] = useState(node.content);
  const nodeRef = useRef<HTMLDivElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const contentTextareaRef = useRef<HTMLTextAreaElement>(null);

  const { updateNode, addChildNode, deleteNode, toggleNodeCollapse } = useMindMapStore();

  useEffect(() => {
    setLocalTitle(node.title);
    setLocalContent(node.content);
  }, [node.title, node.content]);

  useEffect(() => {
    if (isEditing && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [isEditing]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isEditing) return;
    
    setIsDragging(true);
    setDragStart({
      x: e.clientX - node.x,
      y: e.clientY - node.y,
    });
    e.preventDefault();
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    
    const newX = e.clientX - dragStart.x;
    const newY = e.clientY - dragStart.y;
    onMove(newX, newY);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragStart]);

  const handleDoubleClick = () => {
    onStartEditing();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      saveChanges();
    } else if (e.key === 'Escape') {
      cancelEditing();
    }
  };

  const saveChanges = () => {
    updateNode(node.id, {
      title: localTitle,
      content: localContent,
    });
    onStopEditing();
  };

  const cancelEditing = () => {
    setLocalTitle(node.title);
    setLocalContent(node.content);
    onStopEditing();
  };

  const handleAddChild = () => {
    addChildNode(node.id, '新节点', '');
  };

  const handleDelete = () => {
    if (node.level > 0) {
      deleteNode(node.id);
    }
  };

  const handleToggleCollapse = () => {
    if (node.children.length > 0) {
      toggleNodeCollapse(node.id);
    }
  };

  const nodeStyle: React.CSSProperties = {
    position: 'absolute',
    left: node.x,
    top: node.y,
    width: node.width,
    minHeight: node.height,
    backgroundColor: node.style.backgroundColor,
    border: `${node.style.borderWidth}px solid ${node.style.borderColor}`,
    borderRadius: node.style.borderRadius,
    padding: node.style.padding,
    color: node.style.textColor,
    fontSize: node.style.fontSize,
    fontFamily: node.style.fontFamily,
    cursor: isDragging ? 'grabbing' : 'grab',
    userSelect: 'none',
    boxShadow: isSelected ? '0 0 0 2px #3b82f6' : '0 2px 4px rgba(0,0,0,0.1)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
    transition: 'box-shadow 0.2s ease',
  };

  return (
    <div
      ref={nodeRef}
      style={nodeStyle}
      onMouseDown={handleMouseDown}
      onDoubleClick={handleDoubleClick}
      className="mind-map-node"
    >
      {/* 节点工具栏 */}
      {isSelected && !isEditing && (
        <div
          style={{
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
          }}
        >
          <button
            onClick={handleAddChild}
            style={{
              padding: '4px 8px',
              fontSize: '12px',
              backgroundColor: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
            title="添加子节点"
          >
            +
          </button>
          {node.level > 0 && (
            <button
              onClick={handleDelete}
              style={{
                padding: '4px 8px',
                fontSize: '12px',
                backgroundColor: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
              title="删除节点"
            >
              ×
            </button>
          )}
          {node.children.length > 0 && (
            <button
              onClick={handleToggleCollapse}
              style={{
                padding: '4px 8px',
                fontSize: '12px',
                backgroundColor: '#6b7280',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
              title={node.collapsed ? '展开' : '折叠'}
            >
              {node.collapsed ? '▶' : '▼'}
            </button>
          )}
        </div>
      )}

      {/* 节点内容 */}
      {isEditing ? (
        <div style={{ width: '100%', height: '100%' }}>
          <input
            ref={titleInputRef}
            type="text"
            value={localTitle}
            onChange={(e) => setLocalTitle(e.target.value)}
            onKeyDown={handleKeyDown}
            style={{
              width: '100%',
              marginBottom: '8px',
              padding: '4px',
              border: '1px solid #d1d5db',
              borderRadius: '4px',
              fontSize: node.style.fontSize,
              fontFamily: node.style.fontFamily,
              backgroundColor: 'transparent',
              color: node.style.textColor,
              outline: 'none',
            }}
            placeholder="节点标题"
          />
          <textarea
            ref={contentTextareaRef}
            value={localContent}
            onChange={(e) => setLocalContent(e.target.value)}
            onKeyDown={handleKeyDown}
            style={{
              width: '100%',
              minHeight: '40px',
              padding: '4px',
              border: '1px solid #d1d5db',
              borderRadius: '4px',
              fontSize: node.style.fontSize - 2,
              fontFamily: node.style.fontFamily,
              backgroundColor: 'transparent',
              color: node.style.textColor,
              outline: 'none',
              resize: 'none',
            }}
            placeholder="节点内容"
          />
          <div style={{ marginTop: '8px', display: 'flex', gap: '4px', justifyContent: 'center' }}>
            <button
              onClick={saveChanges}
              style={{
                padding: '4px 8px',
                fontSize: '12px',
                backgroundColor: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              保存
            </button>
            <button
              onClick={cancelEditing}
              style={{
                padding: '4px 8px',
                fontSize: '12px',
                backgroundColor: '#6b7280',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              取消
            </button>
          </div>
        </div>
      ) : (
        <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ fontWeight: 'bold', marginBottom: node.content ? '4px' : '0' }}>
            {node.title}
          </div>
          {node.content && (
            <div style={{ fontSize: node.style.fontSize - 2, opacity: 0.8 }}>
              {node.content}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MindMapNode;