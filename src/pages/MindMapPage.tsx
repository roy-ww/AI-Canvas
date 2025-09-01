import React from 'react';
import MindMapToolbar from '../components/MindMap/MindMapToolbar';
import MindMapCanvas from '../components/MindMap/MindMapCanvas';

const MindMapPage: React.FC = () => {
  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#000000',
        padding: '20px',
      }}
    >
      <div
        style={{
          maxWidth: '1400px',
          margin: '0 auto',
        }}
      >
        {/* 页面标题 */}
        <div
          style={{
            marginBottom: '24px',
            textAlign: 'center',
          }}
        >
          <h1
            style={{
              fontSize: '32px',
              fontWeight: '700',
              color: '#ffffff',
              marginBottom: '8px',
            }}
          >
            AI-Canvas 思维导图
          </h1>
          <p
            style={{
              fontSize: '16px',
              color: '#cccccc',
              margin: 0,
            }}
          >
            智能思维导图编辑器 - 可添加根节点，编辑标题和正文，添加子节点功能
          </p>
        </div>

        {/* 工具栏 */}
        <MindMapToolbar />

        {/* 画布区域 */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <MindMapCanvas width={1200} height={700} />
        </div>

        {/* 功能说明 */}
        <div
          style={{
            marginTop: '24px',
            padding: '20px',
            backgroundColor: '#1a1a1a',
            border: '1px solid #333333',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
          }}
        >
          <h3
            style={{
              fontSize: '18px',
              fontWeight: '600',
              color: '#ffffff',
              marginBottom: '16px',
            }}
          >
            功能特色
          </h3>
          
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '16px',
            }}
          >
            <div>
              <h4 style={{ color: '#3b82f6', marginBottom: '8px' }}>🎯 核心功能</h4>
              <ul style={{ color: '#cccccc', lineHeight: '1.6' }}>
                <li>添加根节点，设置标题和正文内容</li>
                <li>为任意节点添加子节点</li>
                <li>双击节点进行编辑</li>
                <li>拖拽节点调整位置</li>
              </ul>
            </div>
            
            <div>
              <h4 style={{ color: '#10b981', marginBottom: '8px' }}>✨ 交互体验</h4>
              <ul style={{ color: '#cccccc', lineHeight: '1.6' }}>
                <li>流畅的画布缩放和平移</li>
                <li>智能的连接线绘制</li>
                <li>节点折叠/展开功能</li>
                <li>直观的操作工具栏</li>
              </ul>
            </div>
            
            <div>
              <h4 style={{ color: '#f59e0b', marginBottom: '8px' }}>🎨 视觉设计</h4>
              <ul style={{ color: '#cccccc', lineHeight: '1.6' }}>
                <li>层次化的颜色方案</li>
                <li>响应式的节点大小</li>
                <li>平滑的动画效果</li>
                <li>现代化的界面风格</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MindMapPage;