import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import SmartImage from '../SmartImage/Index.js';
import { EpisodeCard, PlayGlyph } from '../Cards/Index.js';
import { ChevronDownIcon, ChevronRightIcon, PlayIcon, ReplayIcon } from '../icons.js';
import { episodeName, episodePath, getEpisode, getSeason, hasSeasons, showPath } from '../../data/shows';
import { formatClock, getEntry, isFinished, isStarted, readEntry, saveProgress, useProgress } from '../../data/progress';
import './style.css';

const COUNTDOWN_S = 8;
const IDLE_MS = 3000;
const SAVE_EVERY_S = 5;

export default function EpisodePlayer() {
    const { show } = useOutletContext();
    const { number } = useParams();
    const navigate = useNavigate();
    const episode = getEpisode(show, number);

    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && navigate(showPath(show));
        window.addEventListener('keydown', onKey);
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            window.removeEventListener('keydown', onKey);
            document.body.style.overflow = prevOverflow;
        };
    }, [navigate, show]);

    if (!episode) return <Navigate to={showPath(show)} replace />;

    return <PlayerView key={episode.number} show={show} episode={episode} />;
}

function UpNext({ show, next, onPlay, onCancel }) {
    const [left, setLeft] = useState(COUNTDOWN_S);

    useEffect(() => {
        if (left <= 0) {
            onPlay();
            return undefined;
        }
        const timer = window.setTimeout(() => setLeft((s) => s - 1), 1000);
        return () => window.clearTimeout(timer);
    }, [left, onPlay]);

    return (
        <div className="endCard" role="dialog" aria-label="Up next">
            <div className="endCardThumb">
                <SmartImage src={next.still} lqip={next.stillLqip} alt="" ratio="16 / 9" />
                <PlayGlyph />
            </div>
            <div className="endCardBody">
                <span className="endCardKicker">Up next in {left}</span>
                <h2 className="endCardTitle">{episodeName(show, next)}</h2>
                <p className="endCardSub">{show.title}</p>
                <div className="endCardActions">
                    <button className="btn btnPrimary countdownButton" onClick={onPlay}>
                        <svg className="countdownRing" viewBox="0 0 36 36" aria-hidden="true">
                            <circle cx="18" cy="18" r="16" />
                            <circle
                                cx="18"
                                cy="18"
                                r="16"
                                className="countdownRingFill"
                                style={{ animationDuration: `${COUNTDOWN_S}s` }}
                            />
                        </svg>
                        <PlayIcon className="countdownPlay" />
                        Play now
                    </button>
                    <button className="btn btnGlass" onClick={onCancel}>
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
}

function Finale({ show, onReplay, onClose }) {
    return (
        <div className="endCard endCardFinale" role="dialog" aria-label="Finished">
            <div className="endCardBody">
                <span className="endCardKicker">You&apos;re all caught up</span>
                <h2 className="endCardTitle">{show.title}</h2>
                <div className="endCardActions">
                    <button className="btn btnPrimary" onClick={onClose}>
                        Back to show
                    </button>
                    <button className="btn btnGlass" onClick={onReplay}>
                        <ReplayIcon className="btnIcon" /> Replay
                    </button>
                </div>
            </div>
        </div>
    );
}

function PlayerView({ show, episode }) {
    const navigate = useNavigate();
    const progress = useProgress();
    const videoRef = useRef(null);
    const lastSavedRef = useRef(0);
    const idleTimerRef = useRef(0);
    const [ended, setEnded] = useState(false);
    const [resumedAt, setResumedAt] = useState(null);
    const [idle, setIdle] = useState(false);
    // Episodes are shot vertically; widescreen files get a compact 16:9 stage instead.
    const [wide, setWide] = useState(false);
    const playerRef = useRef(null);
    const panelRef = useRef(null);
    const stripRef = useRef(null);

    const { slug } = show;
    const { number } = episode;
    const next = show.episodes.find((ep) => ep.number === number + 1) || null;

    const close = useCallback(() => navigate(showPath(show)), [navigate, show]);
    const playNext = useCallback(() => {
        if (next) navigate(episodePath(show, next.number), { replace: true });
    }, [navigate, next, show]);

    const save = useCallback(
        (force = false) => {
            const video = videoRef.current;
            if (!video || !video.duration) return;
            if (!force && Math.abs(video.currentTime - lastSavedRef.current) < SAVE_EVERY_S) return;
            lastSavedRef.current = video.currentTime;
            saveProgress(slug, number, video.currentTime, video.duration);
        },
        [slug, number]
    );

    // Remember where they got to when the player closes mid-episode.
    useEffect(() => {
        const video = videoRef.current;
        return () => {
            if (video && video.duration && video.currentTime > 0) {
                saveProgress(slug, number, video.currentTime, video.duration);
            }
        };
    }, [slug, number]);

    // Hide the overlay chrome while playing in landscape.
    const wake = useCallback(() => {
        setIdle(false);
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = window.setTimeout(() => {
            const video = videoRef.current;
            if (video && !video.paused && !video.ended) setIdle(true);
        }, IDLE_MS);
    }, []);

    useEffect(() => {
        wake();
        return () => window.clearTimeout(idleTimerRef.current);
    }, [wake]);

    useEffect(() => {
        if (resumedAt === null) return undefined;
        const timer = window.setTimeout(() => setResumedAt(null), 5000);
        return () => window.clearTimeout(timer);
    }, [resumedAt]);

    // Start the episode strip on the one that's playing (e.g. S2:E1 at the far end).
    useEffect(() => {
        const strip = stripRef.current;
        const current = strip && strip.querySelector('.isCurrent');
        if (current) strip.scrollLeft = current.offsetLeft - strip.offsetLeft - (strip.clientWidth - current.offsetWidth) / 2;
    }, []);

    function onLoadedMetadata() {
        const video = videoRef.current;
        if (video && video.videoWidth && video.videoHeight) setWide(video.videoWidth > video.videoHeight);
        const entry = readEntry(slug, number);
        if (video && isStarted(entry) && !isFinished(entry) && entry.t < video.duration - 5) {
            video.currentTime = entry.t;
            lastSavedRef.current = entry.t;
            setResumedAt(entry.t);
        }
    }

    function startOver() {
        const video = videoRef.current;
        if (video) {
            video.currentTime = 0;
            video.play().catch(() => {});
        }
        setResumedAt(null);
    }

    function replay() {
        setEnded(false);
        startOver();
    }

    function showPanel() {
        const player = playerRef.current;
        const panel = panelRef.current;
        if (player && panel) player.scrollTo({ top: panel.offsetTop - player.querySelector('.playerTop').offsetHeight, behavior: 'smooth' });
    }

    return (
        <div
            ref={playerRef}
            className={`player ${idle ? 'isIdle' : ''} ${wide ? 'isWide' : 'isTall'}`}
            role="dialog"
            aria-modal="true"
            aria-label={`${show.title}, ${episodeName(show, episode)}`}
            onPointerMove={wake}
            onPointerDown={wake}
        >
            <div className="playerTop">
                <button className="btn btnGlass btnRound playerClose" onClick={close} aria-label="Close player">
                    <ChevronDownIcon />
                </button>
                <div className="playerTitle">
                    <span>{show.title}</span>
                    <strong>{episodeName(show, episode)}</strong>
                </div>
                {next ? (
                    <Link
                        to={episodePath(show, next.number)}
                        replace
                        className="btn btnGlass btnRound playerNext"
                        aria-label={`Next: ${episodeName(show, next)}`}
                    >
                        <ChevronRightIcon />
                    </Link>
                ) : (
                    <span className="playerSpacer" />
                )}
            </div>

            <div className="playerStage">
                <video
                    ref={videoRef}
                    className="playerVideo"
                    src={episode.video}
                    poster={episode.still}
                    controls
                    autoPlay
                    playsInline
                    preload="auto"
                    onLoadedMetadata={onLoadedMetadata}
                    onTimeUpdate={() => save()}
                    onPause={() => {
                        save(true);
                        setIdle(false);
                    }}
                    onPlay={() => {
                        setEnded(false);
                        wake();
                    }}
                    onEnded={() => {
                        save(true);
                        setEnded(true);
                        setIdle(false);
                    }}
                >
                    Your browser does not support the video tag.
                </video>

                {resumedAt !== null && !ended && (
                    <div className="resumeNote" role="status">
                        <span>Resumed at {formatClock(resumedAt)}</span>
                        <button onClick={startOver}>Start over</button>
                    </div>
                )}

                {ended && next && (
                    <UpNext show={show} next={next} onPlay={playNext} onCancel={() => setEnded(false)} />
                )}
                {ended && !next && <Finale show={show} onReplay={replay} onClose={close} />}
            </div>

            <div className="playerPanel" ref={panelRef}>
                <div className="playerGlow" aria-hidden="true" style={{ backgroundImage: `url(${episode.stillLqip})` }} />
                <button className="panelHandle" onClick={showPanel}>
                    <span className="panelGrabber" aria-hidden="true" />
                    {show.episodes.length > 1 ? 'Episodes & details' : 'Details'}
                </button>
                <div className="playerInfo">
                    <span className="playerKicker">{show.title}</span>
                    <h2>{episode.title}</h2>
                    <p>
                        {show.genre}
                        <span className="dot" />
                        {hasSeasons(show) && (
                            <>
                                Season {episode.season}
                                <span className="dot" />
                            </>
                        )}
                        Episode {episode.episode} of {getSeason(show, episode.season).episodes.length}
                    </p>
                </div>

                {next && (
                    <Link to={episodePath(show, next.number)} replace className="nextRow">
                        <div className="nextRowThumb">
                            <SmartImage src={next.still} lqip={next.stillLqip} alt="" ratio="16 / 9" />
                            <PlayGlyph />
                        </div>
                        <div className="nextRowText">
                            <span>Up next</span>
                            <strong>{episodeName(show, next)}</strong>
                        </div>
                        <ChevronRightIcon className="nextRowChevron" />
                    </Link>
                )}

                {show.episodes.length > 1 && (
                    <>
                        <h3 className="playerSection">Episodes</h3>
                        <div className="playerEpisodes" ref={stripRef}>
                            {show.episodes.map((ep) => (
                                <EpisodeCard
                                    key={ep.number}
                                    show={show}
                                    episode={ep}
                                    entry={getEntry(progress, slug, ep.number)}
                                    current={ep.number === number}
                                    replace
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
