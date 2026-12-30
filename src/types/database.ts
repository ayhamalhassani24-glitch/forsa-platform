export type UserRole = "candidate" | "employer" | "admin";
export type ApplicationStatus =
  | "pending"
  | "screening"
  | "interview"
  | "shortlisted"
  | "offered"
  | "rejected"
  | "hired";
export type InterviewStatus =
  | "pending"
  | "in_progress"
  | "completed"
  | "cancelled";
export type JobStatus = "draft" | "active" | "paused" | "closed";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          full_name_ar: string | null;
          role: UserRole;
          phone: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name: string;
          full_name_ar?: string | null;
          role: UserRole;
          phone?: string | null;
          avatar_url?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
      companies: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          name_ar: string | null;
          description: string | null;
          industry: string | null;
          size: string | null;
          website: string | null;
          logo_url: string | null;
          verified: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          name: string;
          name_ar?: string | null;
          description?: string | null;
          industry?: string | null;
          size?: string | null;
          website?: string | null;
          logo_url?: string | null;
          verified?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["companies"]["Insert"]>;
      };
      jobs: {
        Row: {
          id: string;
          company_id: string;
          title: string;
          title_ar: string | null;
          description: string;
          requirements: string[];
          skills: string[];
          location: string | null;
          salary_range: string | null;
          salary_min: number | null;
          salary_max: number | null;
          job_type: string;
          experience_level: string | null;
          status: JobStatus;
          ai_questions_config: Record<string, unknown> | null;
          created_at: string;
          updated_at: string;
          closes_at: string | null;
        };
        Insert: {
          id?: string;
          company_id: string;
          title: string;
          title_ar?: string | null;
          description: string;
          requirements?: string[];
          skills?: string[];
          location?: string | null;
          salary_range?: string | null;
          salary_min?: number | null;
          salary_max?: number | null;
          job_type: string;
          experience_level?: string | null;
          status?: JobStatus;
          ai_questions_config?: Record<string, unknown> | null;
          closes_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["jobs"]["Insert"]>;
      };
      candidate_profiles: {
        Row: {
          id: string;
          user_id: string;
          headline: string | null;
          summary: string | null;
          skills: string[];
          experience_years: number | null;
          education: Record<string, unknown>[];
          work_experience: Record<string, unknown>[];
          cv_url: string | null;
          cv_parsed: Record<string, unknown> | null;
          readiness_score: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          headline?: string | null;
          summary?: string | null;
          skills?: string[];
          experience_years?: number | null;
          education?: Record<string, unknown>[];
          work_experience?: Record<string, unknown>[];
          cv_url?: string | null;
          cv_parsed?: Record<string, unknown> | null;
          readiness_score?: number | null;
        };
        Update: Partial<
          Database["public"]["Tables"]["candidate_profiles"]["Insert"]
        >;
      };
      applications: {
        Row: {
          id: string;
          job_id: string;
          candidate_id: string;
          status: ApplicationStatus;
          cover_letter: string | null;
          ai_screening_score: number | null;
          ai_screening_notes: string | null;
          rank: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          job_id: string;
          candidate_id: string;
          status?: ApplicationStatus;
          cover_letter?: string | null;
          ai_screening_score?: number | null;
          ai_screening_notes?: string | null;
          rank?: number | null;
        };
        Update: Partial<
          Database["public"]["Tables"]["applications"]["Insert"]
        >;
      };
      interviews: {
        Row: {
          id: string;
          application_id: string;
          job_id: string;
          candidate_id: string;
          status: InterviewStatus;
          started_at: string | null;
          completed_at: string | null;
          duration_seconds: number | null;
          questions: Record<string, unknown>[];
          responses: Record<string, unknown>[];
          ai_evaluation: Record<string, unknown> | null;
          score: number | null;
          feedback: string | null;
          overall_score: number | null;
          strengths: string[];
          weaknesses: string[];
          development_plan: Record<string, unknown> | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          application_id: string;
          job_id: string;
          candidate_id: string;
          status?: InterviewStatus;
          started_at?: string | null;
          completed_at?: string | null;
          duration_seconds?: number | null;
          questions?: Record<string, unknown>[];
          responses?: Record<string, unknown>[];
          ai_evaluation?: Record<string, unknown> | null;
          score?: number | null;
          feedback?: string | null;
          overall_score?: number | null;
          strengths?: string[];
          weaknesses?: string[];
          development_plan?: Record<string, unknown> | null;
        };
        Update: Partial<Database["public"]["Tables"]["interviews"]["Insert"]>;
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          message: string;
          type: string;
          read: boolean;
          link: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          message: string;
          type: string;
          read?: boolean;
          link?: string | null;
        };
        Update: Partial<
          Database["public"]["Tables"]["notifications"]["Insert"]
        >;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      user_role: UserRole;
      application_status: ApplicationStatus;
      interview_status: InterviewStatus;
      job_status: JobStatus;
    };
  };
}
