import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logoMark from '../../assets/img/logo-mark.webp';
import { ChevronLeftIcon } from '../icons.js';
import './style.css';

// Fixed top bar. Transparent over artwork, frosted glass once you scroll.
// `title` fades into the centre once the page has scrolled past its hero.
export default function Nav({ back = false, title, actions, titleAfter = 260 }) {
    const [solid, setSolid] = useState(false);
    const [showTitle, setShowTitle] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        let frame = 0;
        const update = () => {
            frame = 0;
            setSolid(window.scrollY > 24);
            setShowTitle(window.scrollY > titleAfter);
        };
        const onScroll = () => {
            if (!frame) frame = window.requestAnimationFrame(update);
        };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', onScroll);
            if (frame) window.cancelAnimationFrame(frame);
        };
    }, [titleAfter]);

    function goBack() {
        // Arrived from a shared link? There's no in-app history, so go home instead.
        if (window.history.state && window.history.state.idx > 0) navigate(-1);
        else navigate('/');
    }

    return (
        <header className={`nav ${solid ? 'navSolid' : ''} ${back ? 'navDetail' : ''}`}>
            <div className="navStart">
                {back ? (
                    <button className="btn btnGlass btnRound navButton" onClick={goBack} aria-label="Back">
                        <ChevronLeftIcon />
                    </button>
                ) : (
                    <Link to="/" className="navBrand" aria-label="Rainy Night TV home">
                        <img src={logoMark} alt="" width="21" height="27" />
                        <span className="navWordmark">
                            Rainy Night <b>TV</b>
                        </span>
                    </Link>
                )}
            </div>

            {back && (
                <div className={`navCenter ${showTitle && title ? 'isVisible' : ''}`} aria-hidden={!showTitle}>
                    {title ? (
                        <span className="navTitle">{title}</span>
                    ) : null}
                </div>
            )}

            <div className="navEnd">{actions}</div>
        </header>
    );
}
