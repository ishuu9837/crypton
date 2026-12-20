/* Adapted from EasyUI PillNavigation
MIT License

Copyright (c) 2026 Suraj Maurya

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
import { Fragment, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
export interface PillSubItem {
  id: string;
  label: string;
  badge?: string;
}

export interface PillNavigationItem {
  id: string;
  label: string;
  children?: PillSubItem[];
}

interface PillNavigationProps {
  items: PillNavigationItem[];
  defaultValue?: string;
  defaultSubValue?: string;
  onChange?: (id: string, subId?: string) => void;
}

const springMorph = { type: "spring", stiffness: 220, damping: 32, mass: 1 } as const;
const springGentle = { type: "spring", stiffness: 170, damping: 26, mass: .9 } as const;

export function PillNavigation({ items, defaultValue, defaultSubValue, onChange }: PillNavigationProps) {
  const [selected, setSelected] = useState(defaultSubValue ?? defaultValue ?? items[0]?.id);
  const [open, setOpen] = useState<PillNavigationItem>();
  const container = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const active = open ?? items.find(item => item.id === selected || item.children?.some(child => child.id === selected));

  useEffect(() => {
    const sections = items.flatMap(item => item.children ?? [item])
      .map(item => document.getElementById(item.id))
      .filter((section): section is HTMLElement => section !== null);
    if (!sections.length) return;

    const sync = () => {
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const marker = Math.max(100, window.innerHeight * .3);
      const visible = atEnd ? sections.at(-1) : sections.filter(section => section.getBoundingClientRect().top <= marker).at(-1);
      setSelected(visible?.id ?? defaultValue ?? items[0]?.id);
    };
    const scroll = () => {
      setOpen(undefined);
      sync();
    };
    sync();
    const observer = new ResizeObserver(sync);
    sections.forEach(section => observer.observe(section));
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", sync);
    };
  }, [items, defaultValue]);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) setOpen(undefined);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  function select(id: string, subId?: string) {
    setSelected(subId ?? id);
    setOpen(undefined);
    onChange?.(id, subId);
  }

  return (
    <nav ref={container} className="hero-nav" aria-label="Primary"
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(undefined);
      }}
      onKeyDown={event => {
        if (event.key === "Escape" && open) {
          container.current?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')?.focus();
          setOpen(undefined);
        }
        if (open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
          const children = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>(".pill-submenu a"));
          const index = children.indexOf(event.target as HTMLAnchorElement);
          const next = event.key === "ArrowDown" ? index + 1 : (index < 0 ? children.length : index) - 1;
          event.preventDefault();
          children[(next + children.length) % children.length]?.focus();
          return;
        }
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        const links = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("a,button"));
        const index = links.indexOf(event.target as HTMLElement);
        event.preventDefault();
        links[(index + (event.key === "ArrowRight" ? 1 : -1) + links.length) % links.length].focus();
      }}>
      {items.map(item => {
        const expanded = open === item;
        const content = <>
          {active === item && <motion.span className="pill-indicator" layoutId={reduced ? undefined : "easyui-pill-main-indicator"} transition={springMorph} />}
          <span className="relative">{item.label}</span>
        </>;
        return <Fragment key={item.id}>
          {item.children ? (
            <motion.button type="button" aria-expanded={expanded}
              whileTap={reduced ? undefined : { scale: .96 }}
              onClick={() => setOpen(expanded ? undefined : item)}>
              {content}
              <ChevronDown size={13} aria-hidden className={expanded ? "relative rotate-180" : "relative"} />
            </motion.button>
          ) : (
            <motion.a href={`#${item.id}`} aria-current={selected === item.id ? "location" : undefined}
              whileTap={reduced ? undefined : { scale: .96 }} onClick={() => select(item.id)}>
              {content}
            </motion.a>
          )}
          <AnimatePresence mode="wait">
            {expanded && <motion.div key={open.id} className="pill-submenu"
              initial={reduced ? false : { opacity: 0, y: -6, scale: .96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? undefined : { opacity: 0, y: -4, scale: .96 }}
              transition={springGentle}>
              {open.children?.map(child => (
                <motion.a key={child.id} href={`#${child.id}`} aria-current={child.id === selected ? "location" : undefined}
                  whileTap={reduced ? undefined : { scale: .95 }} onClick={() => select(open.id, child.id)}>
                  {child.id === selected && <motion.span className="pill-indicator" layoutId={reduced ? undefined : "easyui-pill-sub-indicator"} transition={springMorph} />}
                  <span className="relative">{child.label}</span>
                </motion.a>
              ))}
            </motion.div>}
          </AnimatePresence>
        </Fragment>;
      })}
    </nav>
  );
}
