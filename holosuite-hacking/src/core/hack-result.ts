import { postHackResultMessage } from "./chat";

/**
 * Hands the outcome to whoever started the hack before posting the chat card.
 * A slow or refused chat message must never delay or lose a result.
 */
export function reportHackResult(app: any, title: string, payload: any) {
  const notify = payload.result === "success" ? app.onSuccess : app.onFailure;
  try {
    notify?.(payload);
  } finally {
    if (app.chatOnResult) {
      void postHackResultMessage({ ...payload, title, actorName: app.actorName })
        .catch((error) => console.error("holosuite-hacking | Could not post the hack result.", error));
    }
  }
}
