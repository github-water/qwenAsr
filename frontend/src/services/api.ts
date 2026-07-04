/**
 * Qwen3-ASR 视频语音识别服务 - 前端 API 服务层
 */
import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 0, // 上传大文件不超时
});

export interface TranscribeResponse {
  task_id: string;
  status: string;
}

export interface TaskDetail {
  total_segments: number;
  completed_segments: number;
  current_segment: number;
}

export interface TranscribeResult {
  text: string;
  language: string;
  duration: number;
  file_name: string;
  segments_count: number;
}

export interface TaskStatus {
  task_id: string;
  status: 'uploading' | 'extracting_audio' | 'segmenting' | 'transcribing' | 'completed' | 'failed';
  progress: string;
  detail?: TaskDetail;
  result?: TranscribeResult;
  error?: string;
}

export interface LanguageOption {
  value: string | null;
  label: string;
}

export interface HealthResponse {
  status: string;
  model_loaded: boolean;
  model_name: string;
}

/** 上传视频并启动转录 */
export async function uploadAndTranscribe(
  file: File,
  language?: string | null,
  onUploadProgress?: (progressEvent: any) => void,
): Promise<TranscribeResponse> {
  const formData = new FormData();
  formData.append('video_file', file);
  if (language) {
    formData.append('language', language);
  }

  const response = await api.post<TranscribeResponse>('/transcribe', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  });
  return response.data;
}

/** 查询任务状态 */
export async function getTaskStatus(taskId: string): Promise<TaskStatus> {
  const response = await api.get<TaskStatus>(`/transcribe/${taskId}`);
  return response.data;
}

/** 获取支持的语言列表 */
export async function getLanguages(): Promise<LanguageOption[]> {
  const response = await api.get<{ languages: LanguageOption[] }>('/languages');
  return response.data.languages;
}

/** 健康检查 */
export async function getHealth(): Promise<HealthResponse> {
  const response = await api.get<HealthResponse>('/health');
  return response.data;
}

/** 获取下载链接 */
export function getDownloadUrl(taskId: string): string {
  return `${API_BASE}/transcribe/${taskId}/download`;
}
