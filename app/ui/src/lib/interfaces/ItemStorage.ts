// Where JsonStorage keeps JSON: the page's localStorage or sessionStorage, or a MemoryStorage in
// the tests, by the two methods it calls, typed as Storage has them: what it keeps under key, or
// null for nothing; and keeping value under key, which throws when there's no room.
export interface ItemStorage {
  getItem: Storage['getItem'];
  setItem: Storage['setItem'];
}
