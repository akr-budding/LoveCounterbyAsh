/**
 * App-wide settings.
 *
 * ⚠️ About the password: this is a sweet, interface-level gate — it is NOT
 * security. The value below ships inside the site's JavaScript, so anyone who
 * opens the page source can find it, and memories are stored unencrypted in
 * this browser's localStorage. Please don't keep anything truly sensitive here.
 * Change the value below to change the password (it is case-sensitive).
 */
export const APP_PASSWORD = 'SONA';

/** Remembers a successful unlock for the current browser session only. */
export const SESSION_UNLOCK_KEY = 'lovecounter.unlocked';
export const THEME_KEY = 'lovecounter.theme';
export const SORT_KEY = 'lovecounter.sort';

/** Messages for the ✨ Little Reminder card. */
export const REMINDERS = [
  'Some moments become memories forever.',
  'The smallest moments can mean everything.',
  'Every second has its own little story.',
  'A beautiful story, written one moment at a time.',
  'Of all the moments in the world, these ones are ours.',
  'Love lives in the little things — and in every second since.',
  'I purple you, today and every day after. 💜',
  'Somewhere between hello and forever, there was us.',
];

/** Cute messages for a wrong password. */
export const WRONG_PASSWORD_MESSAGES = [
  "Hmm… that's not our little secret 🥺 Try again, love.",
  'Close, but my heart didn’t recognise that one 💭',
  'Oopsie! That key doesn’t fit this little lock 🔐',
];
