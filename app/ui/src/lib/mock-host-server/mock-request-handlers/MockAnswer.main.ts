// What a mock host server answers a request with (see MockRequestOutput): what the request came
// to (result), or why it failed (error), which has only the other, as the host server's answer
// has them (see Response in app/host/src/protocol/interfaces/).
export interface MockAnswer {
  result?: object;
  error?: { message: string };
}
