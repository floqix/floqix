// A line that Docker's API answers a download of an image with, as it goes (see DockerImage):
// what it says (status) of one of the image's layers (id), such as Downloading, with how
// much of it has come and of how much, in bytes (progressDetail), which carries seconds
// instead while Docker extracts a layer (units); or what kept the image from coming
// (error).
export interface PullLine {
  id?: string;
  status?: string;
  progressDetail?: { current?: number; total?: number; units?: string };
  error?: string;
}
