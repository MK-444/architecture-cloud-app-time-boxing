import { useEffect } from 'react';

/**
 * Modal — renders a centred overlay with a white panel.
 * Props:
 *   title    string          heading text (first word coloured accent)
 *   onClose  () => void
 *   children ReactNode
 */
export default function Modal({ title, onClose, children }) {
  // close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-title">
          <span>{title.split(' ')[0]}</span>&nbsp;{title.split(' ').slice(1).join(' ')}
        </div>
        {children}
      </div>
    </div>
  );
}
