import { useState } from 'react';
import { Link } from 'react-router-dom';
import Nav from '../Nav/Index.js';
import Hero from '../Hero/Index.js';
import HelpModal from '../HelpModal/Index.js';
import { EpisodeCard, PosterCard, Row } from '../Cards/Index.js';
import { ChevronRightIcon } from '../icons.js';
import { episodeCountLabel, hasSeasons, lengthLabel, shorts, showPath, shows } from '../../data/shows';
import { continueWatching, getEntry, useProgress } from '../../data/progress';
import logoMark from '../../assets/img/logo-mark.webp';
import twizlLogo from '../../assets/img/twizl.webp';
import './style.css';

export default function Home() {
    const [helpOpen, setHelpOpen] = useState(false);
    const progress = useProgress();
    const resumeList = continueWatching(progress, shows);
    const bingeable = shows.filter((show) => show.episodes.length > 1);

    return (
        <div className="page home">
            <Nav />

            <Hero items={shows} tagline="Almost prestige television" />

            <main className="homeRows">
                {resumeList.length > 0 && (
                    <Row id="row-continue" title="Continue watching" variant="episode">
                        {resumeList.map(({ show, episode, entry, upNext }) => (
                            <EpisodeCard
                                key={show.slug}
                                show={show}
                                episode={episode}
                                entry={entry}
                                kicker={show.title}
                                note={upNext ? 'Up next' : undefined}
                                glyph="always"
                            />
                        ))}
                    </Row>
                )}

                <Row
                    id="row-series"
                    title={
                        <>
                            Twizl-produced original series
                            <button className="rowHelp" onClick={() => setHelpOpen(true)} aria-label="What's Twizl?">
                                ?
                            </button>
                        </>
                    }
                >
                    {shows.map((show, i) => (
                        <PosterCard
                            key={show.slug}
                            item={show}
                            to={showPath(show)}
                            meta={`${show.genre} · ${lengthLabel(show)}`}
                            priority={i < 3}
                        />
                    ))}
                </Row>

                {bingeable.map((show) => (
                    <Row
                        key={show.slug}
                        id={`row-${show.slug}`}
                        title={show.title}
                        subtitle={`${hasSeasons(show) ? lengthLabel(show) : show.badge} · ${episodeCountLabel(show)}`}
                        variant="episode"
                        action={
                            <Link to={showPath(show)} className="rowLink">
                                See all <ChevronRightIcon />
                            </Link>
                        }
                    >
                        {show.episodes.map((episode) => (
                            <EpisodeCard
                                key={episode.number}
                                show={show}
                                episode={episode}
                                entry={getEntry(progress, show.slug, episode.number)}
                            />
                        ))}
                    </Row>
                ))}

                <Row id="row-shorts" title="Original shorts">
                    {shorts.map((short) => (
                        <PosterCard key={short.slug} item={short} href={short.url} meta="Watch on YouTube" />
                    ))}
                </Row>
            </main>

            <footer className="footer">
                <img src={logoMark} alt="" className="footerMark" width="26" height="33" />
                <p className="footerBrand">
                    Rainy Night <b>TV</b>
                </p>
                <p className="footerLine">Written and directed by me</p>
                <a href="https://twizl.com/" target="_blank" rel="noopener noreferrer" className="footerPowered">
                    Powered by <img src={twizlLogo} alt="" width="20" height="20" /> <span>Twizl</span>
                </a>
            </footer>

            {helpOpen && <HelpModal onClose={() => setHelpOpen(false)} />}
        </div>
    );
}
