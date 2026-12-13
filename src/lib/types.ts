export type Project = {
  id: string;
  title: string;
  created_at: Date;
  reference_url: string | null;
  script_text: string | null;
  script_file_id: string | null;
  script_approved_at: Date | null;
  intro_file_id: string | null;
  intro_file_name: string | null;
  outro_file_id: string | null;
  outro_file_name: string | null;
  voice_file_id: string | null;
  voice_file_name: string | null;
  voice_seconds: number | null;
  voice_approved_at: Date | null;
  final_file_id: string | null;
  final_file_name: string | null;
  final_approved_at: Date | null;
  drive_folder_id: string | null;
  published_at: Date | null;
  assets_deleted_at: Date | null;
  final_deleted_at: Date | null;
};

export type Link = {
  id: string;
  project_id: string;
  platform: "youtube" | "instagram" | "facebook";
  kind: "long" | "short";
  url: string;
  views: number | null;
  likes: number | null;
  comments: number | null;
  updated_at: Date | null;
  created_at: Date;
};

export type FileKind = "intro" | "outro" | "voice" | "final";
export const FILE_KINDS: FileKind[] = ["intro", "outro", "voice", "final"];
