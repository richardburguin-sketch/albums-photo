import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useBackCloses } from '../app/nav';

export interface MoreMenuItem {
  label: string;
  onSelect(): void;
}

/**
 * « … » button that opens a short list of less frequent actions (A-RM-05): keeps a phone toolbar
 * on one line. Closes with Échap, the phone's back button, a touch outside, or after a choice.
 */
export function MoreMenu({ label, items }: { label: string; items: MoreMenuItem[] }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  return (
    <div className="more-menu">
      <button
        ref={buttonRef}
        type="button"
        className="button button--secondary more-menu__button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen((value) => !value)}
      >
        <span aria-hidden="true">…</span>
      </button>
      {open && (
        <MenuList
          id={id}
          label={label}
          onClose={(focusButton) => {
            setOpen(false);
            if (focusButton) buttonRef.current?.focus();
          }}
          anchor={buttonRef}
        >
          {items.map((item) => (
            <li key={item.label} role="none">
              <button
                type="button"
                role="menuitem"
                className="more-menu__item"
                onClick={() => {
                  setOpen(false);
                  // Focus back on « … »; a dialog opened by the action takes it from there
                  buttonRef.current?.focus();
                  item.onSelect();
                }}
              >
                {item.label}
              </button>
            </li>
          ))}
        </MenuList>
      )}
    </div>
  );
}

function MenuList({
  id,
  label,
  onClose,
  anchor,
  children,
}: {
  id: string;
  label: string;
  onClose(focusButton: boolean): void;
  anchor: React.RefObject<HTMLButtonElement | null>;
  children: ReactNode;
}) {
  const listRef = useRef<HTMLUListElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });
  // The phone's back button closes the menu first (A-RM-01)
  useBackCloses(() => closeRef.current(false));

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    const outside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!listRef.current?.contains(target) && !anchor.current?.contains(target)) {
        closeRef.current(false);
      }
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [anchor]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const items = Array.from(
      listRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [],
    );
    const at = items.indexOf(document.activeElement as HTMLElement);
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      onClose(true);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      items[event.key === 'Home' ? 0 : items.length - 1]?.focus();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      event.stopPropagation();
      const next = (at + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items[next]?.focus();
    } else if (event.key === 'Tab') {
      onClose(false);
    }
  };

  return (
    <ul
      ref={listRef}
      id={id}
      role="menu"
      aria-label={label}
      className="more-menu__list"
      onKeyDown={onKeyDown}
    >
      {children}
    </ul>
  );
}
