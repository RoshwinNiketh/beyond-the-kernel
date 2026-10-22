export type Category = "Memory" | "Storage" | "Security";
export type Topic = {
  id: string;
  title: string;
  category: Category;
  coverage: string[];
  weightage: number;
  max_teams: number;
  display_order: number;
  occupied: number | null;
};
export type Settings = { opens_at: string | null; selection_enabled: boolean };
export type Catalog = {
  topics: Topic[];
  settings: Settings;
  server_time: string;
  source: "supabase" | "local" | "unavailable";
};
export type Member = { name: string; register_number: string };
export type Team = {
  id: string;
  team_name: string;
  leader_name: string;
  topic_id: string | null;
  member_count: number;
};
