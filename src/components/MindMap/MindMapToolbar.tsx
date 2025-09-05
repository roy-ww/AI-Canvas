import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { useMindMapStore } from '../../store/mindmapStore';
import { MindMapToolbarProps, MindMapData } from '../../types/mindmap';

/**
 * MindMapToolbar 组件
 * 
 * 功能特性：
 * - 提供思维导图的全局操作
 * - 管理导图的创建和基本信息显示
 * - 提供节点添加的快捷操作
 * - 支持导入导出功能
 * - 显示当前选择状态和快捷键提示
 * 
 * 使用示例：
 * ```tsx
 * <MindMapToolbar
 *   onCreateMap={handleCreateMap}
 *   onAddNode={handleAddNode}
 *   onExport={handleExport}
 *   onImport={handleImport}
 * />
 * ```
 */
const MindMapToolbar: React.FC<MindMapToolbarProps> = ({
  onCreateMap,
  onAddNode,
  onExport,
  onImport,
}) => {
  const [newMapTitle, setNewMapTitle] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);

  const {
    mindMapData,
    selectedNodeId,
    createMindMap,
    addRootNode,
    addChildNode,
  } = useMindMapStore();

  // 计算当前状态
  const status = useMemo(() => {
    if (!mindMapData) return { hasMap: false, hasSelection: false, nodeCount: 0 };
    
    const nodeCount = Object.keys(mindMapData.nodes).length;
    return {
      hasMap: true,
      hasSelection: !!selectedNodeId,
      nodeCount,
    };
  }, [mindMapData, selectedNodeId]);

  // 创建思维导图
  const handleCreateMindMap = useCallback(() => {
    const title = newMapTitle.trim();
    if (title) {
      createMindMap(title);
      onCreateMap?.(title);
      setNewMapTitle('');
      setShowCreateForm(false);
    }
  }, [newMapTitle, createMindMap, onCreateMap]);

  // 添加根节点
  const handleAddRootNode = useCallback(() => {
    addRootNode('新根节点', '');
    onAddNode?.('root');
  }, [addRootNode, onAddNode]);

  // 添加子节点
  const handleAddChildNode = useCallback(() => {
    if (!selectedNodeId) {
      alert('请先选择一个节点作为父节点');
      return;
    }
    
    addChildNode(selectedNodeId, '新节点', '');
    onAddNode?.('child');
  }, [selectedNodeId, addChildNode, onAddNode]);

  // 导出功能
  const handleExport = useCallback((format: 'json' | 'png' | 'svg') => {
    onExport?.(format);
    setShowExportMenu(false);
  }, [onExport]);

  // 文件导入处理
  const handleFileImport = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string) as MindMapData;
        onImport?.(data);
      } catch (error) {
        alert('文件格式错误，请选择正确的JSON文件');
      }
    };
    reader.readAsText(file);
    
    // 清空 input 值，允许重复选择同一文件
    event.target.value = '';
  }, [onImport]);

  // 按键处理
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleCreateMindMap();
    } else if (e.key === 'Escape') {
      setShowCreateForm(false);
      setNewMapTitle('');
    }
  }, [handleCreateMindMap]);

  const containerStyle: React.CSSProperties = {
    padding: '16px',
    backgroundColor: '#1a1a1a',
    border: '1px solid #333333',
    borderRadius: '8px',
    marginBottom: '16px',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
  };

  const contentStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flexWrap: 'wrap',
  };

  const buttonStyle: React.CSSProperties = {
    padding: '8px 16px',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'all 0.2s ease',
  };

  const primaryButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    backgroundColor: '#3b82f6',
    color: 'white',
  };

  const successButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    backgroundColor: '#10b981',
    color: 'white',
  };

  const warningButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    backgroundColor: '#f59e0b',
    color: 'white',
  };

  const disabledButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    backgroundColor: '#d1d5db',
    color: '#9ca3af',
    cursor: 'not-allowed',
  };

  return (
    <div style={containerStyle} className="mind-map-toolbar">
      <div style={contentStyle}>
        {/* 创建思维导图区域 */}
        {!status.hasMap && (
          <>
            {!showCreateForm ? (
              <button
                onClick={() => setShowCreateForm(true)}
                style={primaryButtonStyle}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#2563eb';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#3b82f6';
                }}
              >
                创建思维导图
              </button>
            ) : (
              <CreateForm
                value={newMapTitle}
                onChange={setNewMapTitle}
                onSubmit={handleCreateMindMap}
                onCancel={() => {
                  setShowCreateForm(false);
                  setNewMapTitle('');
                }}
                onKeyDown={handleKeyDown}
              />
            )}
          </>
        )}

        {/* 思维导图操作区域 */}
        {status.hasMap && (
          <>
            <div
              style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#ffffff',
                marginRight: '16px',
              }}
            >
              {mindMapData?.title}
            </div>

            <button
              onClick={handleAddRootNode}
              style={primaryButtonStyle}
              title="添加新的根节点"
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#2563eb';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#3b82f6';
              }}
            >
              添加根节点
            </button>

            <button
              onClick={handleAddChildNode}
              disabled={!status.hasSelection}
              style={status.hasSelection ? successButtonStyle : disabledButtonStyle}
              title="为选中节点添加子节点"
              onMouseEnter={(e) => {
                if (status.hasSelection) {
                  e.currentTarget.style.backgroundColor = '#059669';
                }
              }}
              onMouseLeave={(e) => {
                if (status.hasSelection) {
                  e.currentTarget.style.backgroundColor = '#10b981';
                }
              }}
            >
              添加子节点
            </button>

            <StatusIndicator
              hasSelection={status.hasSelection}
              nodeCount={status.nodeCount}
            />

            {/* 导入导出操作 */}
            <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
              <input
                type="file"
                accept=".json"
                onChange={handleFileImport}
                style={{ display: 'none' }}
                id="import-file"
              />
              <label
                htmlFor="import-file"
                style={{
                  ...buttonStyle,
                  backgroundColor: '#6b7280',
                  color: 'white',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#4b5563';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#6b7280';
                }}
              >
                导入
              </label>

              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setShowExportMenu(!showExportMenu)}
                  style={{
                    ...buttonStyle,
                    backgroundColor: '#6b7280',
                    color: 'white',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#4b5563';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#6b7280';
                  }}
                >
                  导出 ▼
                </button>
                
                {showExportMenu && (
                  <ExportMenu
                    onExport={handleExport}
                    onClose={() => setShowExportMenu(false)}
                  />
                )}
              </div>
            </div>

            <button
              onClick={() => {
                if (confirm('确定要创建新的思维导图吗？当前内容将被清除。')) {
                  setShowCreateForm(true);
                }
              }}
              style={warningButtonStyle}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#d97706';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#f59e0b';
              }}
            >
              新建
            </button>
          </>
        )}
      </div>

      {/* 快捷键提示 */}
      {status.hasMap && (
        <ShortcutHints />
      )}
    </div>
  );
};

/**
 * 创建表单子组件
 */
interface CreateFormProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}

const CreateForm: React.FC<CreateFormProps> = ({
  value,
  onChange,
  onSubmit,
  onCancel,
  onKeyDown,
}) => {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="输入思维导图标题"
        style={{
          padding: '8px 12px',
          border: '1px solid #d1d5db',
          borderRadius: '6px',
          fontSize: '14px',
          minWidth: '200px',
        }}
        onKeyDown={onKeyDown}
        autoFocus
      />
      <button
        onClick={onSubmit}
        disabled={!value.trim()}
        style={{
          padding: '8px 12px',
          backgroundColor: value.trim() ? '#10b981' : '#d1d5db',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: value.trim() ? 'pointer' : 'not-allowed',
          fontSize: '14px',
        }}
      >
        确认
      </button>
      <button
        onClick={onCancel}
        style={{
          padding: '8px 12px',
          backgroundColor: '#6b7280',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontSize: '14px',
        }}
      >
        取消
      </button>
    </div>
  );
};

/**
 * 状态指示器子组件
 */
interface StatusIndicatorProps {
  hasSelection: boolean;
  nodeCount: number;
}

const StatusIndicator: React.FC<StatusIndicatorProps> = ({ hasSelection, nodeCount }) => {
  return (
    <div
      style={{
        padding: '8px 12px',
        backgroundColor: '#2a2a2a',
        borderRadius: '6px',
        fontSize: '12px',
        color: '#cccccc',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
      }}
    >
      <span>
        {hasSelection ? '已选择节点' : '未选择节点'}
      </span>
      <span>•</span>
      <span>共 {nodeCount} 个节点</span>
    </div>
  );
};

/**
 * 导出菜单子组件
 */
interface ExportMenuProps {
  onExport: (format: 'json' | 'png' | 'svg') => void;
  onClose: () => void;
}

const ExportMenu: React.FC<ExportMenuProps> = ({ onExport, onClose }) => {
  const menuStyle: React.CSSProperties = {
    position: 'absolute',
    top: '100%',
    right: 0,
    marginTop: '4px',
    backgroundColor: 'white',
    border: '1px solid #e5e7eb',
    borderRadius: '6px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    zIndex: 1000,
    minWidth: '120px',
  };

  const menuItemStyle: React.CSSProperties = {
    display: 'block',
    width: '100%',
    padding: '8px 12px',
    backgroundColor: 'transparent',
    border: 'none',
    textAlign: 'left',
    cursor: 'pointer',
    fontSize: '14px',
    color: '#374151',
  };

  useEffect(() => {
    const handleClickOutside = () => onClose();
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [onClose]);

  return (
    <div style={menuStyle} onClick={(e) => e.stopPropagation()}>
      <button
        style={menuItemStyle}
        onClick={() => onExport('json')}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#f3f4f6';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'transparent';
        }}
      >
        JSON 格式
      </button>
      <button
        style={menuItemStyle}
        onClick={() => onExport('png')}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#f3f4f6';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'transparent';
        }}
      >
        PNG 图片
      </button>
      <button
        style={menuItemStyle}
        onClick={() => onExport('svg')}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#f3f4f6';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'transparent';
        }}
      >
        SVG 矢量图
      </button>
    </div>
  );
};

/**
 * 快捷键提示子组件
 */
const ShortcutHints: React.FC = () => {
  return (
    <div
      style={{
        marginTop: '12px',
        fontSize: '12px',
        color: '#6b7280',
        display: 'flex',
        gap: '16px',
        flexWrap: 'wrap',
      }}
    >
      <span>快捷键：</span>
      <span>Esc - 取消选择/退出编辑</span>
      <span>Enter - 保存编辑</span>
      <span>双击 - 编辑节点</span>
      <span>Ctrl+0 - 重置视图</span>
      <span>Ctrl+/- - 缩放</span>
    </div>
  );
};

export default MindMapToolbar;
