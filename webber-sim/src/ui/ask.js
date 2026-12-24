// Asks Claude through the page's host, when the page runs inside claude.ai. Anywhere else this resolves to null and the buttons stay hidden.
let p; export const claudeSample = () => p ||= (async () => { try { return await window.claude?.use?.('sample') || null; } catch { return null; } })();
