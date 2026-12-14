import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import SmartImage from '../SmartImage/Index.js';
import { InfoIcon, PlayIcon } from '../icons.js';
import { episodeCountLabel, episodePath, showPath } from '../../data/shows';
import { resumePoint, useProgress } from '../../data/progress';
import './style.css';

const AUTOPLAY_MS = 7000;

function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function Hero({ items, tagline }) {
    const trackRef = useRef(null);
    const [active, setActive] = useState(0);
    const [autoplay, setAutoplay] = useState(() => items.length > 1 && !prefersReducedMotion());
    const progress = useProgress();

    // Whichever slide is nearest the middle of the track is the active one.
    useEffect(() => {
        const track = trackRef.current;
        if (!track) return undefined;
        let frame = 0;
        const update = () => {
            frame = 0;
            const middle = track.scrollLeft + track.clientWidth / 2;
            let best = 0;
            let bestDistance = Infinity;
            Array.from(track.children).forEach((slide, i) => {
                const distance = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - middle);
                if (distance < bestDistance) {
                    bestDistance = distance;
                    best = i;
                }
            });
            setActive(best);
        };
        const onScroll = () => {
            if (!frame) frame = window.requestAnimationFrame(update);
        };
        track.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            track.removeEventListener('scroll', onScroll);
            if (frame) window.cancelAnimationFrame(frame);
        };
    }, []);

    const goTo = useCallback((index) => {
        const track = trackRef.current;
        const slide = track && track.children[index];
        if (!slide) return;
        track.scrollTo({
            left: slide.offsetLeft + slide.offsetWidth / 2 - track.clientWidth / 2,
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        });
    }, []);

    useEffect(() => {
        if (!autoplay) return undefined;
        const timer = window.setTimeout(() => goTo((active + 1) % items.length), AUTOPLAY_MS);
        return () => window.clearTimeout(timer);
    }, [active, autoplay, goTo, items.length]);

    const stopAutoplay = () => setAutoplay(false);

    return (
        <section className="hero" aria-roledescription="carousel" aria-label="Featured series">
            <div className="heroAmbient" aria-hidden="true">
                {items.map((show, i) => (
                    <span
                        key={show.slug}
                        className={i === active ? 'isActive' : ''}
                        style={{ backgroundImage: `url(${show.posterLqip})` }}
                    />
                ))}
            </div>

            <div
                className="heroTrack"
                ref={trackRef}
                onPointerDown={stopAutoplay}
                onTouchStart={stopAutoplay}
                onWheel={stopAutoplay}
            >
                {items.map((show, i) => {
                    const resume = resumePoint(progress, show);
                    const isActive = i === active;
                    return (
                        <article
                            key={show.slug}
                            className={`heroSlide ${isActive ? 'isActive' : ''}`}
                            aria-roledescription="slide"
                            aria-label={`${show.title}, ${i + 1} of ${items.length}`}
                            onClickCapture={(e) => {
                                // A tap on a peeking card brings it to the centre instead of opening it.
                                if (isActive) return;
                                e.preventDefault();
                                e.stopPropagation();
                                goTo(i);
                            }}
                        >
                            <div className="heroBackdrop" style={{ backgroundImage: `url(${show.posterLqip})` }} />
                            <Link to={showPath(show)} className="heroArt" tabIndex={-1} aria-hidden="true">
                                <SmartImage
                                    src={show.hero}
                                    lqip={show.posterLqip}
                                    alt=""
                                    ratio="1 / 1"
                                    className="heroImage"
                                    priority={i === 0}
                                />
                            </Link>
                            <div className="heroScrim" />

                            <div className="heroInfo">
                                <div className="heroTags">
                                    <span className="pill pillAccent">{show.badge}</span>
                                    <span className="heroMeta">
                                        {show.genre}
                                        <span className="dot" />
                                        {episodeCountLabel(show)}
                                    </span>
                                </div>
                                <h2 className="heroTitle">{show.title}</h2>
                                <p className="heroBlurb">{show.blurb}</p>
                                <div className="heroActions">
                                    <Link
                                        to={episodePath(show, resume.episode.number)}
                                        className="btn btnPrimary"
                                        tabIndex={isActive ? 0 : -1}
                                        aria-label={`${resume.label}: ${show.title}`}
                                    >
                                        <PlayIcon className="btnIcon" />
                                        {resume.entry ? 'Resume' : 'Play'}
                                    </Link>
                                    <Link
                                        to={showPath(show)}
                                        className="btn btnGlass"
                                        tabIndex={isActive ? 0 : -1}
                                        aria-label={`More about ${show.title}`}
                                    >
                                        <InfoIcon className="btnIcon" />
                                        Details
                                    </Link>
                                </div>
                            </div>
                        </article>
                    );
                })}
            </div>

            {items.length > 1 && (
                <div className="heroDots" role="tablist" aria-label="Choose a featured series">
                    {items.map((show, i) => (
                        <button
                            key={show.slug}
                            role="tab"
                            aria-selected={i === active}
                            aria-label={show.title}
                            className={`heroDot ${i === active ? 'isActive' : ''}`}
                            onClick={() => {
                                stopAutoplay();
                                goTo(i);
                            }}
                        >
                            {i === active && (
                                <span
                                    key={`${active}-${autoplay}`}
                                    className={`heroDotFill ${autoplay ? 'isTiming' : ''}`}
                                    style={{ animationDuration: `${AUTOPLAY_MS}ms` }}
                                />
                            )}
                        </button>
                    ))}
                </div>
            )}

            {tagline && <p className="heroTagline">{tagline}</p>}
        </section>
    );
}
