import React, { useState } from 'react';
import { useMindMapStore } from '../../store/mindmapStore';

const MindMapToolbar: React.FC = () => {
  const [newMapTitle, setNewMapTitle] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const {
    mindMapData,
    selectedNodeId,
    createMindMap,
    addRootNode,
    addChildNode,
  } = useMindMapStore();

  const handleCreateMindMap = () => {
    if (newMapTitle.trim()) {
      createMindMap(newMapTitle.trim());
      setNewMapTitle('');
      setShowCreateForm(false);
    }
  };

  const handleAddRootNode = () => {
    addRootNode('新根节点', '');
    // 等待节点创建后自动进入编辑模式
  };

  const handleAddChildNode = () => {
    if (!selectedNodeId) {
      alert('请先选择一个节点作为父节点');
      return;
    }
    
    addChildNode(selectedNodeId, '新节点', '');
    // 等待节点创建后自动进入编辑模式
  };

  return (
    <div
      style={{
        padding: '16px',
        backgroundColor: '#1a1a1a',
        border: '1px solid #333333',
        borderRadius: '8px',
        marginBottom: '16px',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        {/* 创建思维导图 */}
        {!mindMapData && (
          <>
            {!showCreateForm ? (
              <button
                onClick={() => setShowCreateForm(true)}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500',
                }}
              >
                创建思维导图
              </button>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="text"
                  value={newMapTitle}
                  onChange={(e) => setNewMapTitle(e.target.value)}
                  placeholder="输入思维导图标题"
                  style={{
                    padding: '8px 12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    fontSize: '14px',
                    minWidth: '200px',
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleCreateMindMap();
                    } else if (e.key === 'Escape') {
                      setShowCreateForm(false);
                      setNewMapTitle('');
                    }
                  }}
                  autoFocus
                />
                <button
                  onClick={handleCreateMindMap}
                  disabled={!newMapTitle.trim()}
                  style={{
                    padding: '8px 12px',
                    backgroundColor: newMapTitle.trim() ? '#10b981' : '#d1d5db',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: newMapTitle.trim() ? 'pointer' : 'not-allowed',
                    fontSize: '14px',
                  }}
                >
                  确认
                </button>
                <button
                  onClick={() => {
                    setShowCreateForm(false);
                    setNewMapTitle('');
                  }}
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
            )}
          </>
        )}

        {/* 思维导图操作按钮 */}
        {mindMapData && (
          <>
            <div
              style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#ffffff',
                marginRight: '16px',
              }}
            >
              {mindMapData.title}
            </div>

            <button
              onClick={handleAddRootNode}
              style={{
                padding: '8px 16px',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
              }}
              title="添加新的根节点"
            >
              添加根节点
            </button>

            <button
              onClick={handleAddChildNode}
              disabled={!selectedNodeId}
              style={{
                padding: '8px 16px',
                backgroundColor: selectedNodeId ? '#10b981' : '#d1d5db',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: selectedNodeId ? 'pointer' : 'not-allowed',
                fontSize: '14px',
              }}
              title="为选中节点添加子节点"
            >
              添加子节点
            </button>

            <div
              style={{
                padding: '8px 12px',
                backgroundColor: '#2a2a2a',
                borderRadius: '6px',
                fontSize: '12px',
                color: '#cccccc',
              }}
            >
              {selectedNodeId ? '已选择节点' : '未选择节点'}
            </div>

            <button
              onClick={() => {
                if (confirm('确定要创建新的思维导图吗？当前内容将被清除。')) {
                  setShowCreateForm(true);
                }
              }}
              style={{
                padding: '8px 16px',
                backgroundColor: '#f59e0b',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
              }}
            >
              新建
            </button>
          </>
        )}
      </div>

      {/* 快捷键提示 */}
      {mindMapData && (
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
        </div>
      )}
    </div>
  );
};

export default MindMapToolbar;