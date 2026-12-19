import { useRef } from "react";
import { Button } from "../ui/Button";
export function Booking({
  primary = false,
  label = "Book a call instead",
}: {
  primary?: boolean;
  label?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <Button secondary={!primary} onClick={() => dialog.current?.showModal()}>
        {label}
      </Button>
      <dialog
        className="card m-auto max-w-[min(92%,390px)] backdrop:bg-black/30"
        ref={dialog}
        aria-label="Call scheduling"
      >
        <h2 className="font-semibold">Northfield Lane Insurance</h2>
        <p>
          Demo only. Call scheduling isn’t connected. Office hours are Monday to
          Friday, 8:30 am to 5 pm.
        </p>
        <Button onClick={() => dialog.current?.close()}>Close</Button>
      </dialog>
    </>
  );
}
