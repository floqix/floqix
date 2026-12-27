// The status of each of Chromium's graphics features, by the feature's name, as Electron's
// app.getGPUFeatureStatus() gives them, such as gpu_compositing: "enabled" (see
// PerformanceReading).
export interface GpuFeatures {
  [feature: string]: string;
}
