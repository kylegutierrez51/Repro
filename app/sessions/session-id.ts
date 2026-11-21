// Next supplies encoded path segments in this version. Decode once for display;
// link builders then encode the value exactly once when constructing a URL.
export function decodeSessionId(id: string) {
  try {
    return decodeURIComponent(id);
  } catch {
    return id;
  }
}
