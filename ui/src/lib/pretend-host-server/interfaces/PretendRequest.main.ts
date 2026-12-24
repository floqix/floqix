// A request the app sends a stand-in host server (see PretendHostServer), with what the
// requests it answers take, as Requests in host/src/interfaces/ has them.
export interface PretendRequest {
  id: string;
  method: string;
  params: { process?: string; args?: string[]; links?: boolean; data?: string; url?: string };
}
