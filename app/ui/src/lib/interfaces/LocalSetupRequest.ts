// What the page asks of the container on the local machine, as it adds or reconnects it (see
// LocalContainer in localContainer.main.ts): the folder of the local machine's to mount in it
// (mount), '' to have none mounted there any more, or left out to leave the container as it is;
// and whether the container may be recreated for that (recreate), which stops the sessions that
// run there. Without it, one that's there already with another folder, or with none, stays as it
// is, and the setup says that it has to be recreated.
export interface LocalSetupRequest {
  mount?: string;
  recreate?: boolean;
}
