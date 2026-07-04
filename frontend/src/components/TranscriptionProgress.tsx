/**
 * 转录进度组件
 * - 状态步骤指示器
 * - 分段进度条
 * - 进度文字显示
 */
import type { TaskStatus } from '../services/api';

interface Props {
  task: TaskStatus;
}

const STATUS_STEPS = [
  { key: 'uploading', label: '上传中', icon: '⬆️' },
  { key: 'extracting_audio', label: '提取音频', icon: '🎵' },
  { key: 'segmenting', label: '音频分段', icon: '✂️' },
  { key: 'transcribing', label: '语音识别', icon: '📝' },
];

function getStepIndex(status: string): number {
  return STATUS_STEPS.findIndex(s => s.key === status);
}

export default function TranscriptionProgress({ task }: Props) {
  const currentStep = getStepIndex(task.status);
  const progress = task.detail && task.detail.total_segments > 0
    ? Math.round((task.detail.completed_segments / task.detail.total_segments) * 100)
    : 0;

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: 20 }}>
      <h2 style={{ textAlign: 'center', marginBottom: 24 }}>
        正在处理...
      </h2>

      {/* 步骤指示器 */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: 32,
        position: 'relative',
      }}>
        {/* 连接线 */}
        <div style={{
          position: 'absolute',
          top: 20,
          left: 40,
          right: 40,
          height: 3,
          background: '#e8e8e8',
          zIndex: 0,
        }}>
          <div style={{
            width: `${currentStep >= 0 ? (currentStep / (STATUS_STEPS.length - 1)) * 100 : 0}%`,
            height: '100%',
            background: '#1890ff',
            transition: 'width 0.5s',
          }} />
        </div>

        {STATUS_STEPS.map((step, i) => (
          <div key={step.key} style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            zIndex: 1,
          }}>
            <div style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 18,
              background: i <= currentStep ? '#1890ff' : '#e8e8e8',
              color: i <= currentStep ? '#fff' : '#999',
              transition: 'all 0.3s',
            }}>
              {i < currentStep ? '✓' : step.icon}
            </div>
            <span style={{
              marginTop: 6,
              fontSize: 12,
              color: i <= currentStep ? '#1890ff' : '#999',
              fontWeight: i === currentStep ? 'bold' : 'normal',
            }}>
              {step.label}
            </span>
          </div>
        ))}
      </div>

      {/* 进度条（仅识别阶段） */}
      {task.status === 'transcribing' && (
        <div>
          <div style={{
            background: '#e8e8e8',
            borderRadius: 8,
            height: 20,
            overflow: 'hidden',
            marginBottom: 12,
          }}>
            <div style={{
              width: `${progress}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #1890ff, #36cfc9)',
              transition: 'width 0.3s',
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 12,
              color: '#fff',
              fontWeight: 'bold',
              minWidth: progress > 0 ? 40 : 0,
            }}>
              {progress > 5 ? `${progress}%` : ''}
            </div>
          </div>
        </div>
      )}

      {/* 状态文字 */}
      <p style={{
        textAlign: 'center',
        fontSize: 15,
        color: '#666',
        margin: '16px 0',
      }}>
        {task.progress || '准备中...'}
      </p>

      {/* 详细信息 */}
      {task.detail && (
        <p style={{
          textAlign: 'center',
          fontSize: 13,
          color: '#999',
        }}>
          共 {task.detail.total_segments} 段，已完成 {task.detail.completed_segments} 段
        </p>
      )}

      {/* 失败提示 */}
      {task.status === 'failed' && (
        <div style={{
          marginTop: 24,
          padding: 16,
          background: '#fff2f0',
          border: '1px solid #ffccc7',
          borderRadius: 8,
          textAlign: 'center',
        }}>
          <p style={{ color: '#ff4d4f', fontWeight: 'bold', margin: 0 }}>
            识别失败
          </p>
          <p style={{ color: '#999', fontSize: 13, margin: '8px 0 0' }}>
            {task.error || '未知错误'}
          </p>
        </div>
      )}
    </div>
  );
}
