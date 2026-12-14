// Watch progress, kept in localStorage so "Continue watching" and resume work
// across visits without any backend.
import { useSyncExternalStore } from 'react';
import { episodeCode } from './shows';

const KEY = 'rnt.progress.v1';
const EVENT = 'rnt:progress';
const MIN_SECONDS = 10; // Anything shorter than this was just a peek.
const FINISH_TAIL = 20; // Seconds from the end that count as "watched".
const FINISH_RATIO = 0.95;
const EMPTY = Object.freeze({});

let cache = null;

function read() {
    if (cache) return cache;
    try {
        cache = JSON.parse(window.localStorage.getItem(KEY)) || EMPTY;
    } catch {
        cache = EMPTY;
    }
    return cache;
}

function write(next) {
    cache = next;
    try {
        window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
        // Private mode or storage full: progress just won't persist.
    }
    window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange) {
    const onStorage = (e) => {
        if (e.key === KEY) {
            cache = null;
            onChange();
        }
    };
    window.addEventListener(EVENT, onChange);
    window.addEventListener('storage', onStorage);
    return () => {
        window.removeEventListener(EVENT, onChange);
        window.removeEventListener('storage', onStorage);
    };
}

export function useProgress() {
    return useSyncExternalStore(subscribe, read, () => EMPTY);
}

const keyFor = (slug, number) => `${slug}/${number}`;

export function getEntry(progress, slug, number) {
    return progress[keyFor(slug, number)] || null;
}

export function readEntry(slug, number) {
    return getEntry(read(), slug, number);
}

export function saveProgress(slug, number, time, duration) {
    if (!duration || !Number.isFinite(duration)) return;
    const all = read();
    write({
        ...all,
        [keyFor(slug, number)]: { t: Math.round(time), d: Math.round(duration), at: Date.now() },
    });
}

export function isFinished(entry) {
    if (!entry || !entry.d) return false;
    return entry.t >= entry.d - FINISH_TAIL || entry.t / entry.d >= FINISH_RATIO;
}

export function isStarted(entry) {
    return Boolean(entry) && (entry.t >= MIN_SECONDS || isFinished(entry));
}

// 0–1 fill for a progress bar, or 0 when the episode hasn't really been started.
export function fractionOf(entry) {
    if (!isStarted(entry)) return 0;
    if (isFinished(entry)) return 1;
    return Math.min(1, entry.t / entry.d);
}

export function formatRemaining(entry) {
    if (!entry || !entry.d) return '';
    const left = Math.max(0, entry.d - entry.t);
    const mins = Math.round(left / 60);
    return mins < 1 ? 'Less than a minute left' : `${mins} min left`;
}

export function formatClock(seconds) {
    const s = Math.max(0, Math.floor(seconds));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = String(s % 60).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

function latestEntryForShow(progress, show) {
    let best = null;
    show.episodes.forEach((episode) => {
        const entry = getEntry(progress, show.slug, episode.number);
        if (isStarted(entry) && (!best || entry.at > best.entry.at)) best = { episode, entry };
    });
    return best;
}

// Where the primary button on a show should take you.
export function resumePoint(progress, show) {
    const latest = latestEntryForShow(progress, show);
    const first = show.episodes[0];
    if (!latest) return { episode: first, entry: null, label: show.episodes.length > 1 ? `Play ${episodeCode(show, first)}` : 'Play' };

    if (!isFinished(latest.entry)) {
        return { episode: latest.episode, entry: latest.entry, label: `Resume ${episodeCode(show, latest.episode)}` };
    }

    const next = show.episodes.find((ep) => ep.number === latest.episode.number + 1);
    if (next) {
        const nextEntry = getEntry(progress, show.slug, next.number);
        const resume = isStarted(nextEntry) && !isFinished(nextEntry);
        return {
            episode: next,
            entry: resume ? nextEntry : null,
            label: `${resume ? 'Resume' : 'Play'} ${episodeCode(show, next)}`,
        };
    }
    return { episode: first, entry: null, label: 'Watch again' };
}

// One card per show, newest first: the unfinished episode, or the next one up.
export function continueWatching(progress, shows) {
    const items = [];
    shows.forEach((show) => {
        const latest = latestEntryForShow(progress, show);
        if (!latest) return;
        if (!isFinished(latest.entry)) {
            items.push({ show, episode: latest.episode, entry: latest.entry, at: latest.entry.at, upNext: false });
            return;
        }
        const next = show.episodes.find((ep) => ep.number === latest.episode.number + 1);
        const nextEntry = next && getEntry(progress, show.slug, next.number);
        if (next && !isFinished(nextEntry)) {
            const started = isStarted(nextEntry);
            items.push({ show, episode: next, entry: started ? nextEntry : null, at: latest.entry.at, upNext: !started });
        }
    });
    return items.sort((a, b) => b.at - a.at);
}
