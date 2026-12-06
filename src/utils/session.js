import { SESSION_UNLOCK_KEY } from '../config.js';
import { readValue, writeValue } from './storage.js';

/** Whether the password was already entered in this browser session. */
export const isUnlocked = () => readValue(SESSION_UNLOCK_KEY, 'sessionStorage') === '1';

export const rememberUnlock = () => writeValue(SESSION_UNLOCK_KEY, '1', 'sessionStorage');

export const forgetUnlock = () => writeValue(SESSION_UNLOCK_KEY, null, 'sessionStorage');
