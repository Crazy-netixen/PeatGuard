export const DEFAULT_REGION = {
  name: "Borneo Peat Sector",
  latitude: 1.5654,
  longitude: 110.3439,
  zoom: 7
};

export const REGIONS = [
  { id: "borneo-north", name: "Borneo North", lat: 1.5654, lon: 110.3439 },
  { id: "sumatra-east", name: "Sumatra East", lat: 0.5071, lon: 101.4478 },
  { id: "kalimantan-central", name: "Central Kalimantan", lat: -1.6815, lon: 113.3824 }
] as const;

export const SAMPLE_VIDEO_FEEDS = [
  {
    name: "CCTV Tower B-3",
    streamUrl: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
    status: "live"
  },
  {
    name: "Thermal Perimeter CAM C-1",
    streamUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    status: "live"
  },
  {
    name: "Satellite MODIS Relay",
    streamUrl: "https://test-streams.mux.dev/test_001/stream.m3u8",
    status: "standby"
  }
] as const;
