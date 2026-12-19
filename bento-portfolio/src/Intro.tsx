import { useEffect, useLayoutEffect, useRef, useState } from "react";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "long", month: "long", day: "numeric",
});

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let timer: number;
    function sync() {
      clearTimeout(timer);
      setNow(new Date());
      timer = window.setTimeout(sync, 60000 - Date.now() % 60000);
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <time className="gate-clock" dateTime={now.toISOString()}>
      <span>{dateFormat.format(now)}</span>
      <strong>{now.getHours() % 12 || 12}:{String(now.getMinutes()).padStart(2, "0")}</strong>
    </time>
  );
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
      #root .room { display: none }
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
      <Clock />
      <div className="gate-profile">
        <div className="gate-avatar"><img src="/media/ish-at-work-cutout.png" alt="" /></div>
        Y Eswar
      </div>
      <iframe title="Slide to enter" src="/fold/slide-to-confirm.html"
        onLoad={event => connect(event.currentTarget)} onError={finish} />
    </dialog>
  );
}
