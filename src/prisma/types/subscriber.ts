import type { Option } from "@/components/ui/multiple-selector";

export interface SearchResponse {
  options: Option[];
  total: number;
  skip: number;
  limit: number;
}
