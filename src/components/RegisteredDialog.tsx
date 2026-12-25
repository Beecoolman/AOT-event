"use client";

import { useEffect, useRef } from "react";

type Copy = { registered: string; participantId: string; saveId: string; emailSent: string; closeRegistered: string };

/** Closing clears the ID from the page, so a click outside the box does not close it. */
export function RegisteredDialog({ participantId, emailSent, copy, onClose }: {
  participantId: string;
  emailSent: boolean;
  copy: Copy;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element || element.open) return;
    element.showModal();
    // Not the button: a held Enter key from the form would close the box unread.
    element.focus();
  }, []);

  return (
    <dialog ref={dialog} className="registered-dialog" tabIndex={-1} aria-labelledby="registered-title" aria-describedby="registered-id registered-note" onClose={onClose}>
      <span className="registered-tick" aria-hidden="true">✓</span>
      <h2 id="registered-title">{copy.registered}</h2>
      <p className="registered-id" id="registered-id"><span>{copy.participantId}</span><strong>{participantId}</strong></p>
      <p id="registered-note">{copy.saveId}{emailSent && <><br />{copy.emailSent}</>}</p>
      <button type="button" className="button button-coral button-block" onClick={() => dialog.current?.close()}>{copy.closeRegistered}</button>
    </dialog>
  );
}
