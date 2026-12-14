import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import SmartImage from '../SmartImage/Index.js';
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon, ExternalIcon, PlayIcon } from '../icons.js';
import { episodeName, episodePath } from '../../data/shows';
import { formatRemaining, fractionOf, isFinished } from '../../data/progress';
import './style.css';

export function ProgressBar({ value, className = '' }) {
    return (
        <span className={`progress ${className}`} role="presentation">
            <span className="progressFill" style={{ transform: `scaleX(${Math.max(0.03, value)})` }} />
        </span>
    );
}

// Frosted circular play button for artwork.
export function PlayGlyph({ className = '' }) {
    return (
        <span className={`playGlyph ${className}`} aria-hidden="true">
            <PlayIcon />
        </span>
    );
}

export function Row({ id, title, subtitle, action, children, variant = 'poster' }) {
    const scrollerRef = useRef(null);
    const [edges, setEdges] = useState({ start: true, end: true });

    const measure = useCallback(() => {
        const el = scrollerRef.current;
        if (!el) return;
        const start = el.scrollLeft <= 4;
        const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
        setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
    }, []);

    useEffect(() => {
        measure();
        const el = scrollerRef.current;
        if (!el || typeof ResizeObserver === 'undefined') return undefined;
        const observer = new ResizeObserver(measure);
        observer.observe(el);
        return () => observer.disconnect();
    }, [measure]);

    function page(direction) {
        const el = scrollerRef.current;
        if (el) el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: 'smooth' });
    }

    return (
        <section className={`row row-${variant}`} aria-labelledby={id}>
            <div className="rowHead">
                <div className="rowHeading">
                    <h2 className="rowTitle" id={id}>{title}</h2>
                    {subtitle && <p className="rowSub">{subtitle}</p>}
                </div>
                {action}
            </div>
            <div className="rowViewport">
                <div className="rowScroller" ref={scrollerRef} onScroll={measure}>
                    {children}
                </div>
                {!edges.start && (
                    <button className="rowArrow rowArrowPrev" onClick={() => page(-1)} aria-label="Scroll left" tabIndex={-1}>
                        <ChevronLeftIcon />
                    </button>
                )}
                {!edges.end && (
                    <button className="rowArrow rowArrowNext" onClick={() => page(1)} aria-label="Scroll right" tabIndex={-1}>
                        <ChevronRightIcon />
                    </button>
                )}
            </div>
        </section>
    );
}

export function PosterCard({ item, to, href, meta, priority = false }) {
    const body = (
        <>
            <div className="posterArt">
                <SmartImage
                    src={item.poster}
                    lqip={item.posterLqip}
                    alt=""
                    ratio="1 / 1"
                    className="posterImage"
                    priority={priority}
                />
                {item.badge && <span className="pill posterBadge">{item.badge}</span>}
                {href && (
                    <span className="posterExternal" aria-hidden="true">
                        <ExternalIcon />
                    </span>
                )}
            </div>
            <div className="posterCaption">
                <span className="posterTitle">{item.title}</span>
                {meta && <span className="posterMeta">{meta}</span>}
            </div>
        </>
    );

    if (href) {
        return (
            <a href={href} target="_blank" rel="noopener noreferrer" className="card posterCard" aria-label={`${item.title} (opens in a new tab)`}>
                {body}
            </a>
        );
    }

    return (
        <Link to={to} className="card posterCard" aria-label={item.title}>
            {body}
        </Link>
    );
}

// `glyph`: 'always' shows the play button, 'hover' only reveals it on hover (mouse users).
export function EpisodeCard({ show, episode, entry, kicker, note, title, replace = false, current = false, glyph = 'hover' }) {
    const finished = isFinished(entry);
    const fraction = fractionOf(entry);
    const status = current ? 'Now playing' : note || (finished ? 'Watched' : fraction > 0 ? formatRemaining(entry) : '');

    return (
        <Link
            to={episodePath(show, episode.number)}
            replace={replace}
            className={`card episodeCard ${current ? 'isCurrent' : ''} ${glyph === 'always' ? 'hasGlyph' : ''}`}
            aria-current={current ? 'true' : undefined}
        >
            <div className="episodeCardThumb">
                <SmartImage src={episode.still} lqip={episode.stillLqip} alt="" ratio="16 / 9" />
                {current ? (
                    <span className="nowPlaying" aria-hidden="true">
                        <i /><i /><i />
                    </span>
                ) : (
                    <PlayGlyph />
                )}
                {finished && !current && (
                    <span className="watchedBadge">
                        <CheckIcon />
                    </span>
                )}
                {fraction > 0 && !finished && <ProgressBar value={fraction} className="episodeCardProgress" />}
            </div>
            <div className="episodeCardText">
                {kicker && <span className="episodeCardKicker">{kicker}</span>}
                <span className="episodeCardTitle">{title || episodeName(show, episode)}</span>
                {status && <span className="episodeCardNote">{status}</span>}
            </div>
        </Link>
    );
}
