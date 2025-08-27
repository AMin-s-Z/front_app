export interface Brand { id: number; name: string; }
export interface Category { id: number; name: string; }

export interface ApplianceModel {
  id: number;
  model_name: string;
  brand_name: string;
  category_name: string;
}

export interface ApplianceModelCreate {
  model_name: string;
  brand: number;
  category: number;
}

export interface ProblemLite { id: number; title: string; }

export interface ProblemDetail {
  id: number;
  title: string;
  created_at?: string;
  appliance_model: {
    id: number;
    model_name: string;
    brand: Brand;
    category: Category;
  }
}

export interface Step {
  id: number;
  problem: number;
  question: string;
  is_first_step: boolean;
  next_step_if_yes: number | null;
  next_step_if_no: number | null;
  is_final: boolean;
  solution_text: string;
}

export interface DashboardStats {
  stats: { total_problems: number; total_models: number; total_categories: number };
  recent_problems: ProblemLite[];
  chart_data: { name: string; problem_count: number }[];
}