import { useEffect, useRef, useState } from 'react';
import { Modal, Segmented } from 'antd';
import { WorkspaceDemo } from './WorkspaceDemo';

const demos = [
  { label: 'Обзор', value: 'workspace' },
  { label: 'Анкета', value: 'form' },
  { label: 'Анализ', value: 'analysis' },
];

function PhoneDemo({mode}: {mode: string}) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const {width, height} = entry.contentRect;
      setScale(Math.min(width / 440, height / 960, 1));
    });
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="demo-phone" ref={box}>
      <iframe key={mode} src={`/ai-${mode}-demo.html?embed=1`} style={{transform: `scale(${scale})`}}
        title={mode === 'form' ? 'ИИ составляет анкету' : 'ИИ анализирует ответы'} />
    </div>
  );
}

export function AiShowcase({open, onClose}: {open: boolean; onClose: () => void}) {
  const [mode, setMode] = useState('workspace');
  return (
    <Modal open={open} onCancel={onClose} footer={null} destroyOnHidden centered width={1020}
      title="Как работает СВОД" className="demo-modal">
      <Segmented options={demos} value={mode} onChange={setMode} aria-label="Демонстрация сервиса" />
      {mode === 'workspace' ? <WorkspaceDemo/> : <PhoneDemo mode={mode}/>}
    </Modal>
  );
}
