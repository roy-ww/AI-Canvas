import React from 'react';
import FloatingToolbar from '../components/MindMap/FloatingToolbar';
import MindMapCanvas from '../components/MindMap/MindMapCanvas';

const MindMapPage: React.FC = () => {
  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        margin: 0,
        padding: 0,
        overflow: 'hidden',
        position: 'relative',
        backgroundColor: '#000000',
      }}
      className="mind-map-fullscreen-container"
    >
      {/* 全屏画布 */}
      <MindMapCanvas
        fullscreen={true}
        showGrid={true}
      />
      
      {/* 浮动工具栏 */}
      <FloatingToolbar />
    </div>
  );
};

export default MindMapPage;