import { useLayoutEffect, useRef } from "react";

const key = "eswar-slide-seen";

export function shouldShowIntro() {
  const params = new URLSearchParams(location.search);
  if (params.get("skip") === "1" || location.hash) return false;
  if (params.get("intro") === "1") return true;
  try { return sessionStorage.getItem(key) !== "1"; } catch { return true; }
}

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
    try { sessionStorage.setItem(key, "1"); } catch {}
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
      html, body, #root .land { background: black }
      #root .room { opacity: .28; mask-image: radial-gradient(ellipse, black 5%, transparent 71%) }
      #root .sandbox > [role=slider] { --track: 56px; zoom: 1; width: 256px; height: 56px; font-size: 15px; max-width: 100% }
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
      <iframe title="Slide to Confirm" src="/fold/slide-to-confirm.html"
        onLoad={event => connect(event.currentTarget)} onError={finish} />
    </dialog>
  );
}
