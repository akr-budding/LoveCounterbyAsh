import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { SORT_KEY } from '../config.js';
import { useEvents } from '../hooks/useEvents.js';
import { useNow } from '../hooks/useNow.js';
import { usePersistentChoice } from '../hooks/usePersistentChoice.js';
import { nowToWallClockMs, todayDateString } from '../utils/dateUtils.js';
import { prefersReducedMotion } from '../utils/motion.js';
import { buildShareText, shareOrCopy } from '../utils/share.js';
import { createBackupJson, parseBackupJson } from '../utils/storage.js';
import { SORT_VALUES, buildTimeline } from '../utils/timeline.js';
import AppBackground from './AppBackground.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import { EmptyState, NoResults } from './EmptyState.jsx';
import EventModal from './EventModal.jsx';
import EventTimeline from './EventTimeline.jsx';
import Footer from './Footer.jsx';
import Header from './Header.jsx';
import HeartBurst from './HeartBurst.jsx';
import LittleFacts from './LittleFacts.jsx';
import LittleReminder from './LittleReminder.jsx';
import StoryCard from './StoryCard.jsx';
import { useToast } from './Toast.jsx';
import Toolbar from './Toolbar.jsx';
import './Dashboard.css';

const STORAGE_NOTICES = {
  corrupted: 'Some saved data couldn’t be read, so we started fresh. A copy was kept safely in this browser 💗',
  repaired: 'A few unreadable memories were skipped. A copy of the original data was kept 💗',
  unavailable: 'This browser is blocking storage, so memories won’t survive a refresh 🥺',
};

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

export default function Dashboard({ theme, onToggleTheme, onLock }) {
  const { events, loadStatus, saveFailed, addEvent, updateEvent, deleteEvent, restoreEvent, importEvents } = useEvents();
  const { show } = useToast();
  const [query, setQuery] = useState('');
  const [sort, setSort] = usePersistentChoice(SORT_KEY, SORT_VALUES, 'latest');
  const [dialog, setDialog] = useState(null); // { type: 'add' | 'edit' | 'delete', event? }
  const [spotlightId, setSpotlightId] = useState(null);
  const [burstKey, setBurstKey] = useState(0);
  const fileInputRef = useRef(null);
  const noticeShown = useRef(false);

  // Ordering only changes at minute boundaries (memories have minute precision).
  const nowWall = nowToWallClockMs(useNow(60_000));
  const { items, matchCount } = useMemo(
    () => buildTimeline(events, { query, sort, nowWallMs: nowWall }),
    [events, query, sort, nowWall],
  );

  // Tell the person, once, if their saved data needed rescuing.
  useEffect(() => {
    if (noticeShown.current) return;
    const notice = STORAGE_NOTICES[loadStatus] ?? (saveFailed ? STORAGE_NOTICES.unavailable : null);
    if (!notice) return;
    noticeShown.current = true;
    show(notice, { tone: 'warn', duration: 8000 });
  }, [loadStatus, saveFailed, show]);

  // Glide to a memory that was just added or edited, and let it glow.
  useEffect(() => {
    if (!spotlightId) return undefined;
    const frame = requestAnimationFrame(() => {
      document.getElementById(`memory-${spotlightId}`)?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'center',
      });
    });
    const timer = setTimeout(() => setSpotlightId(null), 2800);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [spotlightId]);

  const openAdd = useCallback(() => setDialog({ type: 'add' }), []);
  const openEdit = useCallback((event) => setDialog({ type: 'edit', event }), []);
  const askDelete = useCallback((event) => setDialog({ type: 'delete', event }), []);
  const closeDialog = useCallback(() => setDialog(null), []);
  const clearBurst = useCallback(() => setBurstKey(0), []);

  const handleShare = useCallback(
    async (event) => {
      const result = await shareOrCopy({ title: `💗 ${event.title}`, text: buildShareText(event) });
      if (result === 'copied') show('Copied to your clipboard — ready to share 💌');
      else if (result === 'failed') show('Couldn’t share or copy this memory on this device 🥺', { tone: 'warn' });
    },
    [show],
  );

  function handleSave(fields) {
    if (dialog?.type === 'edit') {
      updateEvent(dialog.event.id, fields);
      setSpotlightId(dialog.event.id);
      show('Memory updated 💗');
    } else {
      const created = addEvent(fields);
      setQuery(''); // make sure the new memory is visible
      setSpotlightId(created.id);
      setBurstKey((key) => key + 1);
      show('Memory saved forever 💗');
    }
    setDialog(null);
  }

  function handleConfirmDelete() {
    const removed = dialog.event;
    deleteEvent(removed.id);
    setDialog(null);
    show(`“${removed.title}” was deleted`, {
      tone: 'neutral',
      action: { label: 'Undo', onClick: () => restoreEvent(removed) },
    });
  }

  function handleExport() {
    if (events.length === 0) {
      show('There are no memories to back up yet 💭', { tone: 'neutral' });
      return;
    }
    const blob = new Blob([createBackupJson(events)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lovecounter-memories-${todayDateString()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    show('Backup downloaded — keep it somewhere safe 💾');
  }

  async function handleImportFile(changeEvent) {
    const file = changeEvent.target.files?.[0];
    changeEvent.target.value = ''; // allow choosing the same file again later
    if (!file) return;
    try {
      const incoming = parseBackupJson(await file.text());
      if (incoming.length === 0) {
        show('That backup doesn’t have any memories in it 💭', { tone: 'neutral' });
        return;
      }
      const { added, updated } = importEvents(incoming);
      const parts = [added && plural(added, 'new memory', 'new memories'), updated && `${updated} updated`].filter(Boolean);
      show(`Restored ${parts.join(' and ')} 💗`);
    } catch (error) {
      show(error instanceof Error ? error.message : 'That file couldn’t be read.', { tone: 'warn' });
    }
  }

  const countLabel = query.trim()
    ? `${matchCount} of ${plural(events.length, 'memory', 'memories')}`
    : plural(events.length, 'memory', 'memories');

  let timelineContent;
  if (events.length === 0) timelineContent = <EmptyState onAdd={openAdd} />;
  else if (matchCount === 0) timelineContent = <NoResults query={query} onClear={() => setQuery('')} />;
  else {
    timelineContent = (
      <EventTimeline
        items={items}
        query={query}
        spotlightId={spotlightId}
        onEdit={openEdit}
        onDelete={askDelete}
        onShare={handleShare}
      />
    );
  }

  return (
    <div className="app-shell">
      <AppBackground />

      <div className="app-container">
        <Header
          theme={theme}
          onToggleTheme={onToggleTheme}
          onExport={handleExport}
          onImport={() => fileInputRef.current?.click()}
          onLock={onLock}
        />

        <main className="dashboard">
          <aside className="dashboard__side" aria-label="Our story">
            <StoryCard events={events} />
            <LittleFacts events={events} />
            <LittleReminder />
          </aside>

          <section className="dashboard__main" aria-labelledby="timeline-heading">
            <div className="section-head">
              <h2 id="timeline-heading" className="section-head__title">
                Our timeline
              </h2>
              <p className="section-head__count" aria-live="polite">
                {countLabel}
              </p>
            </div>

            {events.length > 0 && <Toolbar query={query} onQueryChange={setQuery} sort={sort} onSortChange={setSort} />}

            {timelineContent}
          </section>
        </main>

        <Footer />
      </div>

      <button type="button" className="fab" onClick={openAdd} aria-label="Add a new memory" title="Add a new memory">
        <Plus size={26} strokeWidth={2.5} aria-hidden="true" />
        <span className="fab__label">New memory</span>
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={handleImportFile}
      />

      {dialog?.type === 'add' && <EventModal onSave={handleSave} onClose={closeDialog} />}
      {dialog?.type === 'edit' && (
        <EventModal key={dialog.event.id} event={dialog.event} onSave={handleSave} onClose={closeDialog} />
      )}
      {dialog?.type === 'delete' && (
        <ConfirmDialog event={dialog.event} onConfirm={handleConfirmDelete} onCancel={closeDialog} />
      )}
      {burstKey > 0 && <HeartBurst key={burstKey} onDone={clearBurst} />}
    </div>
  );
}
