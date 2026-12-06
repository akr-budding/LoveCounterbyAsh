import { useId, useRef } from 'react';
import { HeartCrack, Trash2 } from 'lucide-react';
import Modal from './Modal.jsx';
import './EventModal.css';

/** "Let go of this memory?" — confirmation before deleting. */
export default function ConfirmDialog({ event, onConfirm, onCancel }) {
  const keepRef = useRef(null);
  const headingId = useId();
  const bodyId = useId();

  return (
    <Modal
      role="alertdialog"
      onClose={onCancel}
      labelledBy={headingId}
      describedBy={bodyId}
      initialFocusRef={keepRef}
      className="confirm-modal"
    >
      <div className="confirm">
        <span className="confirm__icon" aria-hidden="true">
          <HeartCrack size={30} />
        </span>
        <h2 id={headingId} className="confirm__title">
          Let go of this memory?
        </h2>
        <p id={bodyId} className="confirm__text">
          <strong>“{event.title}”</strong> and its little counter will be removed from this device.
        </p>
        <div className="modal-actions modal-actions--center">
          <button ref={keepRef} type="button" className="btn btn--ghost" onClick={onCancel}>
            Keep it 💗
          </button>
          <button type="button" className="btn btn--danger" onClick={onConfirm}>
            <Trash2 size={17} aria-hidden="true" />
            Delete
          </button>
        </div>
      </div>
    </Modal>
  );
}
