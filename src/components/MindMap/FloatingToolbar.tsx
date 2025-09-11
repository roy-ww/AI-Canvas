import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { useMindMapStore } from '../../store/mindmapStore';
import { MindMapData } from '../../types/mindmap';

/**
 * FloatingToolbar 组件
 * 
 * 功能特性：
 * - 浮动在画布右上角的紧凑工具栏
 * - 提供思维导图的核心操作功能
 * - 支持折叠/展开和自动隐藏
 * - 响应式设计，适配不同屏幕尺寸
 */

interface FloatingToolbarProps {
  onCreateMap?: (title: string) => void;
  onAddNode?: (type: 'root' | 'child') => void;
  onExport?: (format: 'json' | 'png' | 'svg') => void;
  onImport?: (data: MindMapData) => void;
}

const FloatingToolbar: React.FC<FloatingToolbarProps> = ({
  onCreateMap,
  onAddNode,
  onExport,
  onImport,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [newMapTitle, setNewMapTitle] = useState('');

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
      // 不显示alert，而是高亮显示提示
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
        console.error('文件格式错误:', error);
      }
    };
    reader.readAsText(file);
    
    // 清空 input 值，允许重复选择同一文件
    event.target.value = '';
  }, [onImport]);

  // 工具栏样式
  const toolbarStyle: React.CSSProperties = {
    position: 'fixed',
    top: '20px',
    right: '20px',
    zIndex: 1000,
    background: 'rgba(26, 26, 26, 0.95)',
    border: '1px solid #333333',
    borderRadius: '12px',
    backdropFilter: 'blur(10px)',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
    transition: 'all 0.3s ease',
    minWidth: isCollapsed ? '48px' : '280px',
    maxHeight: '80vh',
    overflow: 'hidden',
  };

  const headerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    borderBottom: isCollapsed ? 'none' : '1px solid #333333',
  };

  const titleStyle: React.CSSProperties = {
    color: '#ffffff',
    fontSize: '14px',
    fontWeight: '600',
    margin: 0,
    opacity: isCollapsed ? 0 : 1,
    transition: 'opacity 0.2s ease',
  };

  const toggleButtonStyle: React.CSSProperties = {
    background: 'none',
    border: 'none',
    color: '#cccccc',
    cursor: 'pointer',
    fontSize: '14px',
    padding: '4px',
    borderRadius: '4px',
    transition: 'color 0.2s ease',
  };

  const contentStyle: React.CSSProperties = {
    padding: isCollapsed ? '0' : '16px',
    maxHeight: isCollapsed ? '0' : '60vh',
    overflow: 'auto',
    transition: 'all 0.3s ease',
  };

  const buttonStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px 12px',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: '500',
    marginBottom: '8px',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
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

  const disabledButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    backgroundColor: '#374151',
    color: '#9ca3af',
    cursor: 'not-allowed',
  };

  const warningButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    backgroundColor: '#f59e0b',
    color: 'white',
  };

  const secondaryButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    backgroundColor: '#374151',
    color: '#d1d5db',
  };

  return (
    <div style={toolbarStyle}>
      {/* 工具栏头部 */}
      <div style={headerStyle}>
        <h3 style={titleStyle}>
          {status.hasMap ? mindMapData?.title : '思维导图工具'}
        </h3>
        <button
          style={toggleButtonStyle}
          onClick={() => setIsCollapsed(!isCollapsed)}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = '#ffffff';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = '#cccccc';
          }}
        >
          {isCollapsed ? '▼' : '▲'}
        </button>
      </div>

      {/* 工具栏内容 */}
      <div style={contentStyle}>
        {!status.hasMap ? (
          // 创建思维导图区域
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
                <span>➕</span>
                创建思维导图
              </button>
            ) : (
              <div style={{ marginBottom: '12px' }}>
                <input
                  type="text"
                  value={newMapTitle}
                  onChange={(e) => setNewMapTitle(e.target.value)}
                  placeholder="输入思维导图标题"
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1px solid #4b5563',
                    borderRadius: '6px',
                    fontSize: '13px',
                    backgroundColor: '#1f2937',
                    color: '#ffffff',
                    marginBottom: '8px',
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCreateMindMap();
                    if (e.key === 'Escape') {
                      setShowCreateForm(false);
                      setNewMapTitle('');
                    }
                  }}
                  autoFocus
                />
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    onClick={handleCreateMindMap}
                    disabled={!newMapTitle.trim()}
                    style={newMapTitle.trim() ? successButtonStyle : disabledButtonStyle}
                  >
                    确认
                  </button>
                  <button
                    onClick={() => {
                      setShowCreateForm(false);
                      setNewMapTitle('');
                    }}
                    style={secondaryButtonStyle}
                  >
                    取消
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          // 思维导图操作区域
          <>
            {/* 核心操作按钮 */}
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
              <span>🌟</span>
              添加根节点
            </button>

            <button
              onClick={handleAddChildNode}
              disabled={!status.hasSelection}
              style={status.hasSelection ? successButtonStyle : disabledButtonStyle}
              title={status.hasSelection ? "为选中节点添加子节点" : "请先选择一个节点"}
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
              <span>➕</span>
              添加子节点
            </button>

            {/* 状态信息 */}
            <div
              style={{
                padding: '8px 12px',
                backgroundColor: '#2a2a2a',
                borderRadius: '6px',
                fontSize: '11px',
                color: '#cccccc',
                marginBottom: '12px',
                textAlign: 'center',
              }}
            >
              <div>{status.hasSelection ? '✓ 已选择节点' : '○ 未选择节点'}</div>
              <div>共 {status.nodeCount} 个节点</div>
            </div>

            {/* 导入导出操作 */}
            <div style={{ borderTop: '1px solid #333333', paddingTop: '12px' }}>
              <input
                type="file"
                accept=".json"
                onChange={handleFileImport}
                style={{ display: 'none' }}
                id="floating-import-file"
              />
              <label
                htmlFor="floating-import-file"
                style={{
                  ...secondaryButtonStyle,
                  cursor: 'pointer',
                  margin: 0,
                  marginBottom: '8px',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#4b5563';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#374151';
                }}
              >
                <span>📁</span>
                导入文件
              </label>

              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setShowExportMenu(!showExportMenu)}
                  style={secondaryButtonStyle}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#4b5563';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#374151';
                  }}
                >
                  <span>💾</span>
                  导出文件
                </button>
                
                {showExportMenu && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      right: 0,
                      marginTop: '4px',
                      backgroundColor: '#1f2937',
                      border: '1px solid #374151',
                      borderRadius: '6px',
                      overflow: 'hidden',
                      zIndex: 1001,
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        background: 'none',
                        border: 'none',
                        color: '#d1d5db',
                        cursor: 'pointer',
                        fontSize: '12px',
                        textAlign: 'left',
                      }}
                      onClick={() => handleExport('json')}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#374151';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      JSON 格式
                    </button>
                    <button
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        background: 'none',
                        border: 'none',
                        color: '#d1d5db',
                        cursor: 'pointer',
                        fontSize: '12px',
                        textAlign: 'left',
                      }}
                      onClick={() => handleExport('png')}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#374151';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      PNG 图片
                    </button>
                    <button
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        background: 'none',
                        border: 'none',
                        color: '#d1d5db',
                        cursor: 'pointer',
                        fontSize: '12px',
                        textAlign: 'left',
                      }}
                      onClick={() => handleExport('svg')}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#374151';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      SVG 矢量图
                    </button>
                  </div>
                )}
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
                <span>🆕</span>
                新建导图
              </button>
            </div>

            {/* 快捷键提示 */}
            <div
              style={{
                marginTop: '12px',
                fontSize: '10px',
                color: '#6b7280',
                lineHeight: '1.4',
                borderTop: '1px solid #333333',
                paddingTop: '8px',
              }}
            >
              <div><strong>快捷键：</strong></div>
              <div>Esc - 取消选择</div>
              <div>双击 - 编辑节点</div>
              <div>Ctrl+0 - 重置视图</div>
              <div>Ctrl+/- - 缩放</div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default FloatingToolbar;