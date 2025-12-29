export interface ImageData {
  id: number;
  value: string;
  image_base64: string;
  original_url: string | null;
  created_at: string;
}

export interface NbpJsonItem {
  data: {
    value: string;
    fileList?: Array<{
      url: string;
      name: string;
    }>;
  };
}
