import { useLayoutEffect, useRef } from "react";
import { AirportMatrixClock, MatrixText } from "./components/ui/AirportMatrixClock";

export function Intro({ onFinish }: { onFinish: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const observer = useRef<MutationObserver | null>(null);

  useLayoutEffect(() => {
    const gate = dialog.current!;
    gate.showModal();
    return () => {
      observer.current?.disconnect();
      gate.close();
    };
  }, []);

  function finish() {
    if (!dialog.current?.open) return;
    observer.current?.disconnect();
    dialog.current.close();
    onFinish();
  }

  function connect(frame: HTMLIFrameElement) {
    const doc = frame.contentDocument;
    const slider = doc?.querySelector<HTMLElement>('[role="slider"]');
    if (!doc?.getElementById("root")) return finish();
    if (!slider) {
      // The standalone React root may commit just after the frame loads.
      observer.current = new MutationObserver(() => {
        if (doc.querySelector('[role="slider"]')) {
          observer.current?.disconnect();
          connect(frame);
        }
      });
      observer.current.observe(doc.body, { childList: true, subtree: true });
      return;
    }
    // Keep the Fold export intact. These overrides live only inside its document.
    doc.documentElement.classList.add("dark");
    const style = doc.createElement("style");
    style.textContent = `
      @font-face { font-family: "Intro Matrix"; src: url("/media/intro-matrix.woff") format("woff"); font-display: swap }
      html, body, #root .land { background: black }
      #root .room { display: none }
      #root .sandbox > [role=slider] { --track: 56px; zoom: 1; width: 256px; height: 56px; font-family: "Intro Matrix", monospace; font-weight: 400; font-size: 18px; max-width: 100% }
    `;
    doc.head.append(style);
    frame.style.opacity = "1";
    let confirmed = false;
    observer.current?.disconnect();
    observer.current = new MutationObserver(() => {
      if (slider.dataset.state === "success") confirmed = true;
      // Let Fold run its pending and success timers before revealing the profile.
      if (confirmed && slider.dataset.state === "idle") finish();
    });
    observer.current.observe(slider, { attributes: true, attributeFilter: ["data-state"] });
    slider.focus({ preventScroll: true });
  }

  return (
    <dialog ref={dialog} className="gate" aria-label="Enter portfolio" onCancel={finish}>
      <AirportMatrixClock className="gate-clock" cities={["new-delhi"]} compact format="12h" />
      <div className="gate-profile">
        <MatrixText text="Y Eswar" label="Y Eswar" reduceMotion rebuildId={0} />
      </div>
      <iframe title="Slide to enter" src="/fold/slide-to-confirm.html"
        onLoad={event => connect(event.currentTarget)} onError={finish} />
    </dialog>
  );
}
