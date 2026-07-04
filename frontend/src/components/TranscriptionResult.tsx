/**
 * 转录结果组件
 * - 完整文本展示
 * - 文件信息摘要
 * - 复制文本 / 下载 TXT
 * - 重新上传按钮
 */
import { useState } from 'react';
import { getDownloadUrl, type TranscribeResult as ResultData } from '../services/api';

interface Props {
  result: ResultData;
  taskId: string;
  onReset: () => void;
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.round(seconds % 60);
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

const LANG_MAP: Record<string, string> = {
  Chinese: '中文', English: '英文', Japanese: '日语', Korean: '韩语',
  Cantonese: '粤语', French: '法语', German: '德语', Spanish: '西班牙语',
  Portuguese: '葡萄牙语', Russian: '俄语', Arabic: '阿拉伯语',
  Italian: '意大利语', Thai: '泰语', Vietnamese: '越南语',
  Indonesian: '印尼语', Turkish: '土耳其语', Hindi: '印地语',
  Dutch: '荷兰语', Swedish: '瑞典语', Danish: '丹麦语',
  Finnish: '芬兰语', Polish: '波兰语', Czech: '捷克语',
  unknown: '未知',
};

export default function TranscriptionResult({ result, taskId, onReset }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
      const ta = document.createElement('textarea');
      ta.value = result.text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: 20 }}>
      <h2 style={{ textAlign: 'center', marginBottom: 24, color: '#52c41a' }}>
        识别完成
      </h2>

      {/* 文件信息摘要 */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: 24,
        marginBottom: 20,
        fontSize: 13,
        color: '#666',
        flexWrap: 'wrap',
      }}>
        <span>文件：{result.file_name}</span>
        <span>时长：{formatDuration(result.duration)}</span>
        <span>语言：{LANG_MAP[result.language] || result.language}</span>
        <span>分段：{result.segments_count} 段</span>
      </div>

      {/* 文本展示区域 */}
      <div style={{
        border: '1px solid #d9d9d9',
        borderRadius: 8,
        padding: 16,
        maxHeight: 500,
        overflow: 'auto',
        background: '#fafafa',
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
        fontSize: 14,
        lineHeight: 1.8,
        marginBottom: 20,
      }}>
        {result.text || '（无识别结果）'}
      </div>

      {/* 操作按钮 */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: 12,
        flexWrap: 'wrap',
      }}>
        <button
          onClick={handleCopy}
          style={{
            padding: '8px 24px',
            fontSize: 14,
            borderRadius: 6,
            border: '1px solid #1890ff',
            background: copied ? '#52c41a' : '#fff',
            color: copied ? '#fff' : '#1890ff',
            cursor: 'pointer',
          }}
        >
          {copied ? '已复制' : '复制文本'}
        </button>

        <a
          href={getDownloadUrl(taskId)}
          download
          style={{
            padding: '8px 24px',
            fontSize: 14,
            borderRadius: 6,
            border: '1px solid #d9d9d9',
            background: '#fff',
            color: '#333',
            cursor: 'pointer',
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
          }}
        >
          下载 TXT
        </a>

        <button
          onClick={onReset}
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
          重新上传
        </button>
      </div>
    </div>
  );
}
