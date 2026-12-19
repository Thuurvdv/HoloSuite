const unsavedNotes = new Map<string, string>();

export function timelineNotes(worldId: string, userId: string, caseId: string) {
  const keyFor = (eventId: string) => "csi-toolkit.timeline-note:" + JSON.stringify([worldId, userId, caseId, eventId]);

  return {
    visibility: "Private to you on this browser",
    read(eventId: string) {
      const key = keyFor(eventId);
      if (unsavedNotes.has(key)) return { value: unsavedNotes.get(key)!, saved: false };
      try {
        return { value: localStorage.getItem(key) ?? "", saved: true };
      } catch {
        return { value: "", saved: false };
      }
    },
    write(eventId: string, value: string) {
      const key = keyFor(eventId);
      try {
        if (value) localStorage.setItem(key, value);
        else localStorage.removeItem(key);
        unsavedNotes.delete(key);
        return true;
      } catch {
        unsavedNotes.set(key, value);
        return false;
      }
    }
  };
}
