import { useEffect, useRef, useState } from 'react';
import logo from '../../assets/img/logo.webp';
import './style.css';

const EXIT_MS = 600;

// Opening ident: rain, a glow, the logo. Tap anywhere to skip.
export default function LogoPop({ duration = 3200, onDone }) {
    const [leaving, setLeaving] = useState(false);
    const doneRef = useRef(onDone);
    doneRef.current = onDone;

    useEffect(() => {
        if (!leaving) {
            const timer = window.setTimeout(() => setLeaving(true), Math.max(0, duration - EXIT_MS));
            return () => window.clearTimeout(timer);
        }
        const timer = window.setTimeout(() => doneRef.current && doneRef.current(), EXIT_MS);
        return () => window.clearTimeout(timer);
    }, [leaving, duration]);

    return (
        <div
            className={`splash ${leaving ? 'isLeaving' : ''}`}
            onClick={() => setLeaving(true)}
            role="presentation"
        >
            <div className="rain" />
            <div className="splashGlow" />
            <img src={logo} alt="Rainy Night TV" className="splashLogo" />
            <p className="splashTagline">Almost prestige television</p>
        </div>
    );
}
