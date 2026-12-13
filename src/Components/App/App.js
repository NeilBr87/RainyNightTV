import './App.css';
import Desktop from '../Desktop/Index.js';
import LogoPop from '../LogoPop/Index.js';
import Home from '../Home/Index.js';
import Show from '../Show/Index.js';
import EpisodePlayer from '../EpisodePlayer/Index.js';
import { preloadArtwork } from '../../data/shows';

import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';

// The layout is fully responsive. To open the site up to desktop browsers
// instead of showing the "mobile only" screen, set REACT_APP_MOBILE_ONLY=false
// when building (or just change this line).
const MOBILE_ONLY = process.env.REACT_APP_MOBILE_ONLY !== 'false';
const SPLASH_MS = 3200;

function ScrollToTop() {
    const { pathname } = useLocation();
    useEffect(() => {
        // Opening the player is an overlay, so keep the scroll position underneath it.
        if (!pathname.includes('/episodes/')) window.scrollTo(0, 0);
    }, [pathname]);
    return null;
}

function App() {
    const theme = useTheme();
    // noSsr: read the real viewport on first render so mobile never flashes the desktop screen.
    const isMobile = useMediaQuery(theme.breakpoints.down('md'), { noSsr: true });
    const location = useLocation();
    const blocked = MOBILE_ONLY && !isMobile;

    // Only play the splash when someone lands on the home page — shared show links open straight away.
    const [showSplash, setShowSplash] = useState(() => location.pathname === '/');

    useEffect(() => {
        if (!blocked) preloadArtwork();
    }, [blocked]);

    if (blocked) {
        return (
            <div className="App">
                <Desktop />
            </div>
        );
    }

    return (
        <div className="App">
            {showSplash && <LogoPop duration={SPLASH_MS} onDone={() => setShowSplash(false)} />}
            <ScrollToTop />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/shows/:slug" element={<Show />}>
                    <Route path="episodes/:number" element={<EpisodePlayer />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </div>
    );
}

export default App;
