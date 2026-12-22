import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { PATHS, followLink } from '../routing';

interface MenuItem {
  label: string;
  onSelect: () => void;
  disabled?: boolean;
}

interface Props {
  /** The one action shown as a button; the rest goes to the menu. */
  action?: { label: string; onSelect: () => void };
  menu?: MenuItem[];
}

function MoreIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <circle cx="5" cy="12" r="2" fill="currentColor" />
      <circle cx="12" cy="12" r="2" fill="currentColor" />
      <circle cx="19" cy="12" r="2" fill="currentColor" />
    </svg>
  );
}

/** Sticky bar of the app view: logo on the left, the most used action and a menu of the others on the right. */
export function TopBar({ action, menu = [] }: Props) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!open) return;
    items.current.find((item) => item && !item.disabled)?.focus();
    const closeOutside = (e: PointerEvent) => {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  const onMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const enabled = items.current.filter((item): item is HTMLButtonElement => !!item && !item.disabled);
    const current = enabled.indexOf(document.activeElement as HTMLButtonElement);
    const step = e.key === 'ArrowDown' ? 1 : -1;
    enabled[(current + step + enabled.length) % enabled.length]?.focus();
  };

  let menuNode: ReactNode = null;
  if (menu.length > 0) {
    menuNode = (
      <div className="topbar-menu" ref={wrapper}>
        <button
          type="button"
          ref={trigger}
          className="icon-button"
          aria-label="Więcej akcji"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <MoreIcon />
        </button>
        {open && (
          <div className="menu" role="menu" aria-label="Więcej akcji" onKeyDown={onMenuKeyDown}>
            {menu.map((item, k) => (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                ref={(el) => {
                  items.current[k] = el;
                }}
                disabled={item.disabled}
                onClick={() => {
                  close();
                  item.onSelect();
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <h1>
          <a className="logo" href={PATHS.landing} onClick={followLink} aria-label="DoRyma, strona główna">
            Do<span>Ryma</span>
          </a>
        </h1>
        <div className="topbar-actions">
          {action && (
            <button type="button" className="ghost" onClick={action.onSelect}>
              {action.label}
            </button>
          )}
          {menuNode}
        </div>
      </div>
    </header>
  );
}
