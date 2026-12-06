import { useEffect, useId, useRef, useState } from 'react';
import { Download, Lock, Settings, Upload } from 'lucide-react';

/** The ⚙ menu: backup, restore and lock. Keyboard friendly (arrows, Home/End, Escape). */
export default function HeaderMenu({ onExport, onImport, onLock }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return undefined;
    menuRef.current?.querySelector('[role="menuitem"]')?.focus();

    function handlePointerDown(event) {
      if (!menuRef.current?.contains(event.target) && !buttonRef.current?.contains(event.target)) {
        setOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  function handleMenuKeyDown(event) {
    const items = [...menuRef.current.querySelectorAll('[role="menuitem"]')];
    const index = items.indexOf(document.activeElement);
    let next = null;
    if (event.key === 'ArrowDown') next = items[(index + 1) % items.length];
    else if (event.key === 'ArrowUp') next = items[(index - 1 + items.length) % items.length];
    else if (event.key === 'Home') next = items[0];
    else if (event.key === 'End') next = items[items.length - 1];
    else if (event.key === 'Tab') setOpen(false);
    if (next) {
      event.preventDefault();
      next.focus();
    }
  }

  const choose = (action) => () => {
    setOpen(false);
    action();
  };

  return (
    <div className="menu">
      <button
        ref={buttonRef}
        type="button"
        className="icon-btn"
        aria-label="Settings"
        title="Settings"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        <Settings size={20} aria-hidden="true" />
      </button>

      {open && (
        <div ref={menuRef} id={menuId} className="menu__panel" role="menu" aria-label="Settings" onKeyDown={handleMenuKeyDown}>
          <button type="button" role="menuitem" className="menu__item" onClick={choose(onExport)}>
            <Download size={18} aria-hidden="true" />
            <span>
              Download backup
              <small>Save all memories to a file</small>
            </span>
          </button>
          <button type="button" role="menuitem" className="menu__item" onClick={choose(onImport)}>
            <Upload size={18} aria-hidden="true" />
            <span>
              Restore from backup
              <small>Bring memories back from a file</small>
            </span>
          </button>
          <div className="menu__separator" role="separator" />
          <button type="button" role="menuitem" className="menu__item" onClick={choose(onLock)}>
            <Lock size={18} aria-hidden="true" />
            <span>
              Lock LoveCounter
              <small>Ask for our little secret again</small>
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
