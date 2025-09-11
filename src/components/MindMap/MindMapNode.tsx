import React, { useState, useRef, useEffect, useMemo } from 'react';
import { MindMapNodeProps } from '../../types/mindmap';
import { useMindMapStore } from '../../store/mindmapStore';
import NodeToolbar from './NodeToolbar';

/**
 * MindMapNode 组件
 * 
 * 功能特性：
 * - 渲染单个思维导图节点
 * - 支持拖拽移动和双击编辑
 * - 集成节点工具栏功能
 * - 优化的样式和交互体验
 * - 支持键盘快捷键操作
 * 
 * 使用示例：
 * ```tsx
 * <MindMapNode
 *   node={node}
 *   isSelected={selectedNodeId === node.id}
 *   isEditing={isEditing && editingNodeId === node.id}
 *   onStartEditing={() => startEditing(node.id)}
 *   onStopEditing={stopEditing}
 *   onMove={(x, y) => moveNode(node.id, x, y)}
 *   interactive={true}
 * />
 * ```
 */
const MindMapNode: React.FC<MindMapNodeProps> = ({
  node,
  isSelected,
  isEditing,
  onStartEditing,
  onStopEditing,
  onMove,
  onStyleChange,
  interactive = true,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [localTitle, setLocalTitle] = useState(node.title);
  const [localContent, setLocalContent] = useState(node.content);
  const [isHovered, setIsHovered] = useState(false);
  
  const nodeRef = useRef<HTMLDivElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const contentTextareaRef = useRef<HTMLTextAreaElement>(null);

  const { updateNode, addChildNode, deleteNode, toggleNodeCollapse } = useMindMapStore();

  // 同步节点数据到本地状态
  useEffect(() => {
    setLocalTitle(node.title);
    setLocalContent(node.content);
  }, [node.title, node.content]);

  // 编辑模式时自动聚焦
  useEffect(() => {
    if (isEditing && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [isEditing]);

  // 计算节点样式
  const nodeStyle = useMemo((): React.CSSProperties => {
    const baseStyle: React.CSSProperties = {
      position: 'absolute',
      left: node.x,
      top: node.y,
      width: node.width,
      minHeight: node.height,
      backgroundColor: '#1a1a1a', // 统一深色背景
      border: `1px solid ${(isSelected || isHovered) ? '#4f46e5' : '#333'}`, // 更细的边框，悬停/选中时变蓝
      borderRadius: '1rem', // 更大的圆角
      padding: node.style.padding,
      color: node.style.textColor,
      fontSize: node.style.fontSize,
      fontFamily: node.style.fontFamily,
      cursor: isDragging ? 'grabbing' : (interactive ? 'pointer' : 'default'),
      userSelect: 'none',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      textAlign: 'center',
      transition: 'all 0.3s ease', // 统一的过渡动画
      transform: isHovered && !isDragging && !isEditing ? 'translateY(-5px)' : 'translateY(0)', // 悬停上移效果
      zIndex: isSelected ? 10 : 1,
    };

    // 设置阴影效果
    if (isSelected) {
      // 选中状态：蓝色光晕效果
      baseStyle.boxShadow = '0 0 25px rgba(79, 70, 229, 0.4)';
    } else if (isHovered && !isDragging && !isEditing) {
      // 悬停状态：增强阴影
      baseStyle.boxShadow = '0px 6px 8px rgba(0, 0, 0, 0.6), 0px 12px 24px rgba(0, 0, 0, 0.3)';
    } else {
      // 默认状态：基础多重阴影
      baseStyle.boxShadow = '0px 4px 6px rgba(0, 0, 0, 0.5), 0px 10px 20px rgba(0, 0, 0, 0.2)';
    }

    return baseStyle;
  }, [node, isSelected, isHovered, isDragging, isEditing, interactive]);

  // 拖拽处理
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!interactive || isEditing) return;
    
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

  // 鼠标悬停事件处理
  const handleMouseEnter = () => {
    if (interactive && !isEditing && !isDragging) {
      setIsHovered(true);
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  // 双击编辑
  const handleDoubleClick = () => {
    if (interactive) {
      onStartEditing();
    }
  };

  // 键盘事件处理
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      saveChanges();
    } else if (e.key === 'Escape') {
      cancelEditing();
    }
  };

  // 保存编辑
  const saveChanges = () => {
    updateNode(node.id, {
      title: localTitle.trim() || '未命名节点',
      content: localContent.trim(),
    });
    onStopEditing();
  };

  // 取消编辑
  const cancelEditing = () => {
    setLocalTitle(node.title);
    setLocalContent(node.content);
    onStopEditing();
  };

  // 节点工具栏回调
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

  return (
    <div
      ref={nodeRef}
      style={nodeStyle}
      onMouseDown={handleMouseDown}
      onDoubleClick={handleDoubleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`mind-map-node ${isSelected ? 'selected' : ''} ${isEditing ? 'editing' : ''} ${isHovered ? 'hovered' : ''}`}
    >
      {/* 节点工具栏 */}
      <NodeToolbar
        node={node}
        visible={isSelected && !isEditing && interactive}
        onAddChild={handleAddChild}
        onDelete={handleDelete}
        onToggleCollapse={handleToggleCollapse}
        onStyleChange={onStyleChange}
      />

      {/* 节点内容 */}
      {isEditing ? (
        <NodeEditor
          title={localTitle}
          content={localContent}
          onTitleChange={setLocalTitle}
          onContentChange={setLocalContent}
          onSave={saveChanges}
          onCancel={cancelEditing}
          onKeyDown={handleKeyDown}
          titleRef={titleInputRef}
          contentRef={contentTextareaRef}
          style={node.style}
        />
      ) : (
        <NodeContent
          title={node.title}
          content={node.content}
          style={node.style}
        />
      )}
    </div>
  );
};

/**
 * 节点编辑器子组件
 */
interface NodeEditorProps {
  title: string;
  content: string;
  onTitleChange: (title: string) => void;
  onContentChange: (content: string) => void;
  onSave: () => void;
  onCancel: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  titleRef: React.RefObject<HTMLInputElement>;
  contentRef: React.RefObject<HTMLTextAreaElement>;
  style: any;
}

const NodeEditor: React.FC<NodeEditorProps> = ({
  title,
  content,
  onTitleChange,
  onContentChange,
  onSave,
  onCancel,
  onKeyDown,
  titleRef,
  contentRef,
  style,
}) => {
  const inputStyle: React.CSSProperties = {
    width: '100%',
    marginBottom: '8px',
    padding: '4px',
    border: '1px solid #d1d5db',
    borderRadius: '4px',
    fontSize: style.fontSize,
    fontFamily: style.fontFamily,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    color: '#1f2937',
    outline: 'none',
  };

  const textareaStyle: React.CSSProperties = {
    ...inputStyle,
    minHeight: '40px',
    fontSize: style.fontSize - 2,
    resize: 'none',
    marginBottom: '8px',
  };

  const buttonContainerStyle: React.CSSProperties = {
    display: 'flex',
    gap: '4px',
    justifyContent: 'center',
  };

  const buttonStyle: React.CSSProperties = {
    padding: '4px 8px',
    fontSize: '12px',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: '500',
  };

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <input
        ref={titleRef}
        type="text"
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
        onKeyDown={onKeyDown}
        style={inputStyle}
        placeholder="节点标题"
      />
      <textarea
        ref={contentRef}
        value={content}
        onChange={(e) => onContentChange(e.target.value)}
        onKeyDown={onKeyDown}
        style={textareaStyle}
        placeholder="节点内容（可选）"
      />
      <div style={buttonContainerStyle}>
        <button
          onClick={onSave}
          style={{
            ...buttonStyle,
            backgroundColor: '#10b981',
            color: 'white',
          }}
        >
          保存
        </button>
        <button
          onClick={onCancel}
          style={{
            ...buttonStyle,
            backgroundColor: '#6b7280',
            color: 'white',
          }}
        >
          取消
        </button>
      </div>
    </div>
  );
};

/**
 * 节点内容显示子组件
 */
interface NodeContentProps {
  title: string;
  content: string;
  style: any;
}

const NodeContent: React.FC<NodeContentProps> = ({ title, content, style }) => {
  return (
    <div style={{ 
      width: '100%', 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column', 
      justifyContent: 'center',
      alignItems: 'center',
    }}>
      <div style={{ 
        fontWeight: 'bold', 
        marginBottom: content ? '4px' : '0',
        wordBreak: 'break-word',
        hyphens: 'auto',
      }}>
        {title || '未命名节点'}
      </div>
      {content && (
        <div style={{ 
          fontSize: style.fontSize - 2, 
          opacity: 0.8,
          wordBreak: 'break-word',
          hyphens: 'auto',
        }}>
          {content}
        </div>
      )}
    </div>
  );
};

export default MindMapNode;
