/**
 * 视频上传组件
 * - 拖拽/点击上传
 * - 文件类型和大小校验
 * - 上传进度显示
 * - 语言选择
 */
import { useState, useRef, useCallback, useEffect } from 'react';
import { getLanguages, type LanguageOption } from '../services/api';

const ACCEPTED_TYPES = '.mp4,.avi,.mkv,.mov,.webm';
const MAX_SIZE_MB = 2048;

interface Props {
  onUpload: (file: File, language?: string | null) => void;
  disabled?: boolean;
}

export default function VideoUpload({ onUpload, disabled }: Props) {
  const [dragging, setDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [languages, setLanguages] = useState<LanguageOption[]>([]);
  const [selectedLang, setSelectedLang] = useState<string | null>(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getLanguages().then(setLanguages).catch(() => {});
  }, []);

  const validateFile = (file: File): boolean => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    const allowed = ACCEPTED_TYPES.split(',').map(t => t.replace('.', ''));
    if (!ext || !allowed.includes(ext)) {
      setError(`不支持的文件类型: .${ext}`);
      return false;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`文件过大，最大支持 ${MAX_SIZE_MB}MB`);
      return false;
    }
    setError('');
    return true;
  };

  const handleFile = useCallback((file: File) => {
    if (validateFile(file)) {
      setSelectedFile(file);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [disabled, handleFile]);

  const handleSubmit = () => {
    if (!selectedFile) return;
    onUpload(selectedFile, selectedLang || null);
  };

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: 20 }}>
      <h2 style={{ textAlign: 'center', marginBottom: 24 }}>
        Qwen3-ASR 视频语音识别
      </h2>

      {/* 拖拽上传区域 */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !disabled && fileInputRef.current?.click()}
        style={{
          border: `2px dashed ${dragging ? '#1890ff' : '#d9d9d9'}`,
          borderRadius: 12,
          padding: '48px 24px',
          textAlign: 'center',
          cursor: disabled ? 'not-allowed' : 'pointer',
          background: dragging ? '#e6f7ff' : '#fafafa',
          transition: 'all 0.3s',
          opacity: disabled ? 0.6 : 1,
        }}
      >
        <div style={{ fontSize: 48, marginBottom: 12 }}>📹</div>
        <p style={{ margin: '8px 0', fontSize: 16 }}>
          {selectedFile ? selectedFile.name : '拖拽视频文件到此处，或点击选择'}
        </p>
        <p style={{ margin: '4px 0', fontSize: 13, color: '#999' }}>
          支持 MP4, AVI, MKV, MOV, WEBM（最大 2GB）
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_TYPES}
          style={{ display: 'none' }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />
      </div>

      {error && (
        <p style={{ color: '#ff4d4f', marginTop: 8, textAlign: 'center' }}>{error}</p>
      )}

      {/* 语言选择 */}
      <div style={{ marginTop: 20, textAlign: 'center' }}>
        <label style={{ marginRight: 8 }}>语言：</label>
        <select
          value={selectedLang || ''}
          onChange={(e) => setSelectedLang(e.target.value || null)}
          disabled={disabled}
          style={{
            padding: '6px 12px',
            borderRadius: 6,
            border: '1px solid #d9d9d9',
            fontSize: 14,
            minWidth: 160,
          }}
        >
          {languages.map((lang, i) => (
            <option key={i} value={lang.value || ''}>
              {lang.label}
            </option>
          ))}
          {languages.length === 0 && (
            <option value="">自动检测</option>
          )}
        </select>
      </div>

      {/* 开始识别按钮 */}
      <div style={{ marginTop: 20, textAlign: 'center' }}>
        <button
          onClick={handleSubmit}
          disabled={!selectedFile || disabled}
          style={{
            padding: '10px 40px',
            fontSize: 16,
            borderRadius: 8,
            border: 'none',
            background: selectedFile && !disabled ? '#1890ff' : '#d9d9d9',
            color: '#fff',
            cursor: selectedFile && !disabled ? 'pointer' : 'not-allowed',
            transition: 'background 0.3s',
          }}
        >
          开始识别
        </button>
      </div>
    </div>
  );
}
