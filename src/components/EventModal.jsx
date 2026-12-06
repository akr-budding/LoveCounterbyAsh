import { useId, useRef, useState } from 'react';
import { Heart, PencilLine, Sparkles, X } from 'lucide-react';
import {
  MAX_YEAR,
  MIN_YEAR,
  isValidDateString,
  isValidTimeString,
  memoryWallClockMs,
  normalizeTime,
  nowToWallClockMs,
  todayDateString,
} from '../utils/dateUtils.js';
import { MAX_NOTES_LENGTH, MAX_TITLE_LENGTH } from '../utils/storage.js';
import Modal from './Modal.jsx';
import './EventModal.css';

function validate(form, badInput) {
  const errors = {};
  if (!form.title.trim()) errors.title = 'Every memory deserves a little name 💕';

  if (badInput.date) errors.date = 'Hmm, that date doesn’t look real — try again? 📅';
  else if (!form.date) errors.date = 'Please pick the day it happened 📅';
  else if (!isValidDateString(form.date)) {
    errors.date = `Please choose a real date between ${MIN_YEAR} and ${MAX_YEAR} 📅`;
  }

  // Time is optional: blank is fine, but a half-typed or invalid time is not.
  if (badInput.time || (form.time && !isValidTimeString(normalizeTime(form.time)))) {
    errors.time = 'That time looks a little off — fix it or clear it ⏰';
  }

  return errors;
}

/** Add a new memory, or edit an existing one. */
export default function EventModal({ event, onSave, onClose }) {
  const isEdit = Boolean(event);
  const [initial] = useState(() =>
    isEdit
      ? { title: event.title, date: event.date, time: event.time, notes: event.notes }
      : { title: '', date: todayDateString(), time: '', notes: '' },
  );
  const [form, setForm] = useState(initial);
  const [badInput, setBadInput] = useState({ date: false, time: false });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const titleRef = useRef(null);
  const dateRef = useRef(null);
  const timeRef = useRef(null);
  const ids = { heading: useId(), intro: useId(), title: useId(), date: useId(), time: useId(), notes: useId() };

  const dirty = Object.keys(initial).some((key) => initial[key] !== form[key]);
  const eventMs = memoryWallClockMs(form.date, normalizeTime(form.time));
  const isFutureDate = eventMs !== null && eventMs > nowToWallClockMs();

  function clearTime() {
    const nextForm = { ...form, time: '' };
    const nextBad = { ...badInput, time: false };
    if (timeRef.current) timeRef.current.value = '';
    setForm(nextForm);
    setBadInput(nextBad);
    if (submitted) setErrors(validate(nextForm, nextBad));
    timeRef.current?.focus();
  }

  function update(field) {
    return (changeEvent) => {
      const { value, validity } = changeEvent.target;
      const nextForm = { ...form, [field]: value };
      const nextBad = field === 'date' || field === 'time' ? { ...badInput, [field]: Boolean(validity?.badInput) } : badInput;
      setForm(nextForm);
      setBadInput(nextBad);
      if (submitted) setErrors(validate(nextForm, nextBad));
    };
  }

  function handleSubmit(submitEvent) {
    submitEvent.preventDefault();
    setSubmitted(true);
    const found = validate(form, badInput);
    setErrors(found);
    if (found.title) return titleRef.current?.focus();
    if (found.date) return dateRef.current?.focus();
    if (found.time) return timeRef.current?.focus();
    onSave({ title: form.title, date: form.date, time: normalizeTime(form.time), notes: form.notes });
  }

  const describedBy = (field, extra) => [errors[field] ? `${ids[field]}-error` : null, extra].filter(Boolean).join(' ') || undefined;

  return (
    <Modal
      onClose={onClose}
      labelledBy={ids.heading}
      describedBy={ids.intro}
      closeOnBackdrop={!dirty}
      initialFocusRef={titleRef}
      className="event-modal"
    >
      <form className="event-form" onSubmit={handleSubmit} noValidate>
        <div className="modal-head">
          <span className="modal-head__icon" aria-hidden="true">
            {isEdit ? <PencilLine size={20} /> : <Heart size={20} fill="currentColor" />}
          </span>
          <div className="modal-head__text">
            <h2 id={ids.heading}>{isEdit ? 'Edit this memory' : 'A new little memory'}</h2>
            <p id={ids.intro}>{isEdit ? 'Polish the details of this moment ✨' : 'Capture a moment worth counting 💗'}</p>
          </div>
          <button type="button" className="icon-btn icon-btn--soft" onClick={onClose} aria-label="Close without saving">
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="event-form__body">
          <div className={`field${errors.title ? ' has-error' : ''}`}>
            <label htmlFor={ids.title} className="field__label">
              Event title <span className="field__required" aria-hidden="true">*</span>
            </label>
            <input
              ref={titleRef}
              id={ids.title}
              className="field__input"
              type="text"
              value={form.title}
              onChange={update('title')}
              placeholder="e.g. First Meet"
              maxLength={MAX_TITLE_LENGTH}
              autoComplete="off"
              enterKeyHint="next"
              required
              aria-required="true"
              aria-invalid={errors.title ? 'true' : 'false'}
              aria-describedby={describedBy('title')}
            />
            {errors.title && (
              <p id={`${ids.title}-error`} className="field__error">
                {errors.title}
              </p>
            )}
          </div>

          <div className="field-row">
            <div className={`field${errors.date ? ' has-error' : ''}`}>
              <label htmlFor={ids.date} className="field__label">
                Date <span className="field__required" aria-hidden="true">*</span>
              </label>
              <input
                ref={dateRef}
                id={ids.date}
                className="field__input"
                type="date"
                value={form.date}
                onChange={update('date')}
                min={`${MIN_YEAR}-01-01`}
                max={`${MAX_YEAR}-12-31`}
                required
                aria-required="true"
                aria-invalid={errors.date ? 'true' : 'false'}
                aria-describedby={describedBy('date')}
              />
              {errors.date && (
                <p id={`${ids.date}-error`} className="field__error">
                  {errors.date}
                </p>
              )}
            </div>

            <div className={`field${errors.time ? ' has-error' : ''}`}>
              <div className="field__label-row">
                <label htmlFor={ids.time} className="field__label">
                  Time <span className="field__optional">(optional)</span>
                </label>
                {(form.time || badInput.time) && (
                  <button type="button" className="field__clear" onClick={clearTime} aria-label="Clear time">
                    Clear
                  </button>
                )}
              </div>
              <input
                ref={timeRef}
                id={ids.time}
                className="field__input"
                type="time"
                value={form.time}
                onChange={update('time')}
                aria-invalid={errors.time ? 'true' : 'false'}
                aria-describedby={errors.time ? `${ids.time}-error` : `${ids.time}-hint`}
              />
              {errors.time ? (
                <p id={`${ids.time}-error`} className="field__error">
                  {errors.time}
                </p>
              ) : (
                <p id={`${ids.time}-hint`} className="field__hint">
                  {form.time ? 'Counting from this exact minute ⏱️' : 'Leave blank to count from the start of the day'}
                </p>
              )}
            </div>
          </div>

          {isFutureDate && (
            <p className="event-form__future" role="note">
              <Sparkles size={15} aria-hidden="true" /> This moment is still ahead — we’ll count down to it!
            </p>
          )}

          <div className="field">
            <label htmlFor={ids.notes} className="field__label">
              Notes <span className="field__optional">(optional)</span>
            </label>
            <textarea
              id={ids.notes}
              className="field__input field__textarea"
              value={form.notes}
              onChange={update('notes')}
              placeholder="e.g. Our first meeting. A day I will always remember."
              maxLength={MAX_NOTES_LENGTH}
              rows={4}
              aria-describedby={`${ids.notes}-count`}
            />
            <p id={`${ids.notes}-count`} className="field__count">
              {form.notes.length} / {MAX_NOTES_LENGTH}
            </p>
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn--primary">
            <Heart size={17} fill="currentColor" aria-hidden="true" />
            Save Memory
          </button>
        </div>
      </form>
    </Modal>
  );
}
