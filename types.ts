export interface ThumbnailStats {
  readabilityScore: number;
  contrastScore: number;
  brightnessScore: number;
  clickabilityScore: number;
  colorPopScore: number;
}

export interface ThumbnailData {
  file: File | null;
  previewUrl: string | null;
  stats: ThumbnailStats | null;
}