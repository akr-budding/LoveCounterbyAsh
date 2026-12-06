import {
  formatDuration,
  formatEventDateLong,
  formatEventTime,
  getElapsed,
  memoryWallClockMs,
  nowToWallClockMs,
} from './dateUtils.js';

/** The text shared for one memory. */
export function buildShareText(event, nowMs = Date.now()) {
  const when = event.time
    ? `${formatEventDateLong(event.date)} · ${formatEventTime(event.time)}`
    : formatEventDateLong(event.date);
  const lines = [`💗 ${event.title}`, `📅 ${when}`];

  const eventMs = memoryWallClockMs(event.date, event.time);
  if (eventMs !== null) {
    const elapsed = getElapsed(eventMs, nowToWallClockMs(nowMs));
    const duration = formatDuration(elapsed);
    if (!duration) lines.push('⏳ Happening right now!');
    else if (elapsed.isFuture) lines.push(`⏳ Only ${duration} to go!`);
    else lines.push(`⏳ It's been ${duration}.`);
  }

  if (event.notes) lines.push('', `📝 "${event.notes}"`);
  lines.push('', '— kept with love in LoveCounter ♡');
  return lines.join('\n');
}

/** Copies text to the clipboard, with a fallback for older or non-secure browsers. */
export async function copyToClipboard(text) {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall back to the legacy approach below */
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '0';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

/**
 * Shares with the native share sheet where supported, otherwise copies.
 * Resolves to 'shared' | 'copied' | 'cancelled' | 'failed'.
 */
export async function shareOrCopy({ title, text }) {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text });
      return 'shared';
    } catch (error) {
      if (error?.name === 'AbortError') return 'cancelled';
      /* share sheet unavailable here: fall back to copying */
    }
  }
  return (await copyToClipboard(text)) ? 'copied' : 'failed';
}
