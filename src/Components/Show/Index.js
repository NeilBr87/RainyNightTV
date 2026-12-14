import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, Navigate, Outlet, useParams } from 'react-router-dom';
import Nav from '../Nav/Index.js';
import SmartImage from '../SmartImage/Index.js';
import { PlayGlyph, PosterCard, ProgressBar, Row } from '../Cards/Index.js';
import { CheckIcon, ChevronDownIcon, InfoIcon, PlayIcon, ShareIcon } from '../icons.js';
import { episodeCountLabel, episodePath, getSeason, getShow, hasSeasons, lengthLabel, showPath, shows } from '../../data/shows';
import { formatRemaining, fractionOf, getEntry, isFinished, resumePoint, useProgress } from '../../data/progress';
import './style.css';

const TABS = [
    { id: 'episodes', label: 'Episodes' },
    { id: 'moreInfo', label: 'More info' },
    { id: 'pitchInfo', label: 'Pitch info' },
];

function Tabs({ value, onChange }) {
    const listRef = useRef(null);
    const [indicator, setIndicator] = useState(null);

    const measure = useCallback(() => {
        const button = listRef.current && listRef.current.querySelector('[aria-selected="true"]');
        if (button) setIndicator({ left: button.offsetLeft, width: button.offsetWidth });
    }, []);

    useLayoutEffect(measure, [value, measure]);

    useEffect(() => {
        if (!document.fonts || !document.fonts.ready) return;
        document.fonts.ready.then(measure);
    }, [measure]);

    return (
        <div className="tabs" role="tablist" ref={listRef}>
            {TABS.map((t) => (
                <button
                    key={t.id}
                    role="tab"
                    id={`tab-${t.id}`}
                    aria-selected={value === t.id}
                    aria-controls="show-tabpanel"
                    className={`tab ${value === t.id ? 'isActive' : ''}`}
                    onClick={() => onChange(t.id)}
                >
                    {t.label}
                </button>
            ))}
            {indicator && (
                <span
                    className="tabIndicator"
                    style={{ transform: `translateX(${indicator.left}px)`, width: indicator.width }}
                />
            )}
        </div>
    );
}

function SeasonPicker({ show, value, onChange }) {
    return (
        <div className="seasonPicker" role="radiogroup" aria-label="Season">
            {show.seasons.map((season) => (
                <button
                    key={season.number}
                    role="radio"
                    aria-checked={value === season.number}
                    className={`seasonChip ${value === season.number ? 'isActive' : ''}`}
                    onClick={() => onChange(season.number)}
                >
                    Season {season.number}
                </button>
            ))}
        </div>
    );
}

function EpisodeRow({ show, episode, entry }) {
    const finished = isFinished(entry);
    const fraction = fractionOf(entry);
    const status = finished ? 'Watched' : fraction > 0 ? formatRemaining(entry) : show.title;

    return (
        <li>
            <Link to={episodePath(show, episode.number)} className="epRow">
                <div className="epRowThumb">
                    <SmartImage src={episode.still} lqip={episode.stillLqip} alt="" ratio="16 / 9" />
                    <PlayGlyph />
                    {fraction > 0 && !finished && <ProgressBar value={fraction} className="epRowProgress" />}
                </div>
                <div className="epRowText">
                    <h3>{episode.title}</h3>
                    <p className={finished ? 'isWatched' : fraction > 0 ? 'isStarted' : ''}>
                        {finished && <CheckIcon />}
                        {status}
                    </p>
                </div>
            </Link>
        </li>
    );
}

// Keyed by slug so switching shows (via "More like this") starts fresh.
export default function Show() {
    const { slug } = useParams();
    return <ShowPage key={slug} slug={slug} />;
}

function ShowPage({ slug }) {
    const show = getShow(slug);
    const progress = useProgress();
    const [tab, setTab] = useState('episodes');
    const [disclaimerOpen, setDisclaimerOpen] = useState(false);
    const [toast, setToast] = useState(null);
    // Open on the season they're up to (the new one, once they've finished the last).
    const [seasonNumber, setSeasonNumber] = useState(() => (show ? resumePoint(progress, show).episode.season : 1));

    useEffect(() => {
        if (!toast) return undefined;
        const timer = window.setTimeout(() => setToast(null), 2200);
        return () => window.clearTimeout(timer);
    }, [toast]);

    if (!show) return <Navigate to="/" replace />;

    const resume = resumePoint(progress, show);
    const watched = show.episodes.filter((ep) => isFinished(getEntry(progress, show.slug, ep.number))).length;
    const others = shows.filter((s) => s.slug !== show.slug);
    const season = getSeason(show, seasonNumber);

    async function share() {
        const url = `${window.location.origin}${showPath(show)}`;
        try {
            if (navigator.share) {
                await navigator.share({ title: `${show.title} · Rainy Night TV`, url });
                return;
            }
            await navigator.clipboard.writeText(url);
            setToast({ id: Date.now(), text: 'Link copied', ok: true });
        } catch (error) {
            if (error && error.name === 'AbortError') return;
            setToast({ id: Date.now(), text: "Couldn't copy the link", ok: false });
        }
    }

    return (
        <div className="page showPage">
            <Nav
                back
                title={show.title}
                actions={
                    <button className="btn btnGlass btnRound navButton" onClick={share} aria-label={`Share ${show.title}`}>
                        <ShareIcon />
                    </button>
                }
            />

            <div className="showAmbient" aria-hidden="true">
                <span style={{ backgroundImage: `url(${show.posterLqip})` }} />
            </div>

            <div className="showLayout">
                <section className="showHero">
                    <SmartImage
                        src={show.hero}
                        lqip={show.posterLqip}
                        alt={show.title}
                        ratio="1 / 1"
                        className="showHeroImage"
                        priority
                    />
                </section>

                <div className="showBody">
                    <div className="showTags">
                        <span className="pill pillAccent">{show.badge}</span>
                        <span>{show.genre}</span>
                        <span className="dot" />
                        <span>{lengthLabel(show)}</span>
                        {watched > 0 && (
                            <>
                                <span className="dot" />
                                <span className="showWatched">
                                    {watched === show.episodes.length ? 'All watched' : `${watched} watched`}
                                </span>
                            </>
                        )}
                    </div>

                    <h1 className="showTitle">{show.title}</h1>

                    <div className="showActions">
                        <Link to={episodePath(show, resume.episode.number)} className="btn btnPrimary showPlay">
                            <PlayIcon className="btnIcon" />
                            {resume.label}
                        </Link>
                        {resume.entry && (
                            <div className="showResume">
                                <ProgressBar value={fractionOf(resume.entry)} />
                                <span>{formatRemaining(resume.entry)}</span>
                            </div>
                        )}
                    </div>

                    <p className="showBlurb">{show.blurb}</p>

                    <div className={`notice ${disclaimerOpen ? 'isOpen' : ''}`}>
                        <button
                            className="noticeHeader"
                            onClick={() => setDisclaimerOpen((open) => !open)}
                            aria-expanded={disclaimerOpen}
                            aria-controls="show-disclaimer"
                        >
                            <InfoIcon className="noticeIcon" />
                            <span>Disclaimer</span>
                            <ChevronDownIcon className="noticeChevron" />
                        </button>
                        <div className="noticeBody" id="show-disclaimer">
                            <p>
                                While I wrote and directed each episode, each individual shot is AI-generated. Some of what you&apos;ll see is less than perfect. Some is downright janky. This is due to a mix of my limited skill and the platform&apos;s natural limitations.
                            </p>
                        </div>
                    </div>

                    <Tabs value={tab} onChange={setTab} />

                    <div id="show-tabpanel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="tabPanel" key={tab}>
                        {tab === 'episodes' ? (
                            <>
                                {hasSeasons(show) && (
                                    <div className="seasonBar">
                                        <SeasonPicker show={show} value={season.number} onChange={setSeasonNumber} />
                                        <span className="seasonCount">{episodeCountLabel(season)}</span>
                                    </div>
                                )}
                                <ol className="epList" key={season.number}>
                                    {season.episodes.map((episode) => (
                                        <EpisodeRow
                                            key={episode.number}
                                            show={show}
                                            episode={episode}
                                            entry={getEntry(progress, show.slug, episode.number)}
                                        />
                                    ))}
                                </ol>
                            </>
                        ) : (
                            <div className="comingSoon">
                                <span className="comingSoonIcon" aria-hidden="true">
                                    <InfoIcon />
                                </span>
                                Coming soon
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {others.length > 0 && (
                <div className="showMore">
                    <Row id="row-more" title="More like this">
                        {others.map((other) => (
                            <PosterCard
                                key={other.slug}
                                item={other}
                                to={showPath(other)}
                                meta={`${other.genre} · ${lengthLabel(other)}`}
                            />
                        ))}
                    </Row>
                </div>
            )}

            {toast && (
                <div className="toast" role="status" key={toast.id}>
                    {toast.ok && <CheckIcon />} {toast.text}
                </div>
            )}

            <Outlet context={{ show }} />
        </div>
    );
}
