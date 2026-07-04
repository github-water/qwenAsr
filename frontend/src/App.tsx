/**
 * Qwen3-ASR 视频语音识别服务 - 主应用
 * 三视图状态机：idle → processing → completed
 */
import { useState, useEffect, useRef, useCallback } from 'react';
import VideoUpload from './components/VideoUpload';
import TranscriptionProgress from './components/TranscriptionProgress';
import TranscriptionResult from './components/TranscriptionResult';
import {
  uploadAndTranscribe,
  getTaskStatus,
  type TaskStatus,
} from './services/api';

type View = 'idle' | 'processing' | 'completed' | 'failed';

function App() {
  const [view, setView] = useState<View>('idle');
  const [task, setTask] = useState<TaskStatus | null>(null);
  const [error, setError] = useState('');
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // 轮询任务状态
  const startPolling = useCallback((taskId: string) => {
    if (pollRef.current) clearInterval(pollRef.current);

    pollRef.current = setInterval(async () => {
      try {
        const status = await getTaskStatus(taskId);
        setTask(status);

        if (status.status === 'completed') {
          setView('completed');
          if (pollRef.current) clearInterval(pollRef.current);
        } else if (status.status === 'failed') {
          setView('failed');
          if (pollRef.current) clearInterval(pollRef.current);
        }
      } catch (err) {
        console.error('Polling error:', err);
      }
    }, 1500);
  }, []);

  // 清理轮询
  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  // 上传处理
  const handleUpload = async (file: File, language?: string | null) => {
    setView('processing');
    setError('');

    try {
      const resp = await uploadAndTranscribe(file, language, (e) => {
        if (e.total) {
          const pct = Math.round((e.loaded / e.total) * 100);
          setTask(prev => ({
            task_id: prev?.task_id || '',
            status: 'uploading',
            progress: `上传中 ${pct}%`,
            detail: undefined,
          }));
        }
      });

      // 设置初始任务状态并开始轮询
      setTask({
        task_id: resp.task_id,
        status: 'uploading',
        progress: '上传完成，正在处理...',
      });
      startPolling(resp.task_id);
    } catch (err: any) {
      const msg = err.response?.data?.detail || err.message || '上传失败';
      setError(msg);
      setView('failed');
    }
  };

  // 重新上传
  const handleReset = () => {
    if (pollRef.current) clearInterval(pollRef.current);
    setTask(null);
    setError('');
    setView('idle');
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '40px 20px',
    }}>
      <div style={{
        maxWidth: 900,
        margin: '0 auto',
        background: '#fff',
        borderRadius: 16,
        padding: '40px 24px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
      }}>
        {view === 'idle' && (
          <VideoUpload onUpload={handleUpload} />
        )}

        {(view === 'processing' || view === 'failed') && task && (
          <div>
            <TranscriptionProgress task={task} />
            {view === 'failed' && (
              <div style={{ textAlign: 'center', marginTop: 24 }}>
                <button
                  onClick={handleReset}
                  style={{
                    padding: '8px 24px',
                    fontSize: 14,
                    borderRadius: 6,
                    border: '1px solid #d9d9d9',
                    background: '#fff',
                    color: '#333',
                    cursor: 'pointer',
                  }}
                >
                  返回重试
                </button>
              </div>
            )}
          </div>
        )}

        {view === 'processing' && !task && (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <p style={{ fontSize: 18, color: '#666' }}>正在准备上传...</p>
          </div>
        )}

        {view === 'completed' && task?.result && (
          <TranscriptionResult
            result={task.result}
            taskId={task.task_id}
            onReset={handleReset}
          />
        )}

        {error && view !== 'processing' && (
          <div style={{
            marginTop: 16,
            padding: 12,
            background: '#fff2f0',
            border: '1px solid #ffccc7',
            borderRadius: 8,
            textAlign: 'center',
            color: '#ff4d4f',
          }}>
            {error}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
