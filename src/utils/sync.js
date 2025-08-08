export function emitLocalSync() {
  try {
    window.dispatchEvent(new Event('pp:sync'))
  } catch (_) {
    // no-op
  }
}


