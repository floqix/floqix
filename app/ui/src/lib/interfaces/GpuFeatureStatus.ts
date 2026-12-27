// What Chromium says of each of its GPU features, by the feature's name, such as
// gpu_compositing, as Electron's app.getGPUFeatureStatus() gives it: such as 'enabled', or
// 'disabled_software' where the page is drawn without the GPU (see PerformanceReading).
export interface GpuFeatureStatus {
  [feature: string]: string;
}
