export interface ApiEndpoint {
  id: number;
  endpoint_name: string;
  get_url: string;
  put_url: string | null;
  api_key: string | null;
  auth_header: string | null;
  model_provider: 'gemini' | 'nvidia';
  model_name: string;
  prompt_template: string | null;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface AiModel {
  id: number;
  provider_name: 'gemini' | 'nvidia';
  model_name: string;
  api_key: string | null;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface SummaryLog {
  id: number;
  endpoint_id: number | null;
  original_data: string;
  ai_summary: string;
  response_status: string;
  created_at: string;
}
