// The status of each of the GPU's features that Chromium reports, such as gpu_compositing,
// by the feature's name, as the main process reads it from Electron (see PerformanceReading),
// such as "enabled" or "disabled_software".
export interface GpuFeatures {
  [feature: string]: string;
}
