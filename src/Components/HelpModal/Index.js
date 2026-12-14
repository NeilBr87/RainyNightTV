import { useEffect, useRef } from 'react';
import twizlLogo from '../../assets/img/twizl.webp';
import { CloseIcon, ExternalIcon } from '../icons.js';
import './style.css';

export default function HelpModal({ onClose }) {
    const closeRef = useRef(null);

    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        if (closeRef.current) closeRef.current.focus({ preventScroll: true });
        return () => {
            window.removeEventListener('keydown', onKey);
            document.body.style.overflow = prevOverflow;
        };
    }, [onClose]);

    return (
        <div className="sheetOverlay" onClick={onClose}>
            <div
                className="sheet"
                role="dialog"
                aria-modal="true"
                aria-labelledby="helpHeading"
                onClick={(e) => e.stopPropagation()}
            >
                <span className="sheetHandle" aria-hidden="true" />
                <button ref={closeRef} className="btn btnQuiet btnRound sheetClose" onClick={onClose} aria-label="Close">
                    <CloseIcon />
                </button>

                <img src={twizlLogo} alt="" className="sheetLogo" width="56" height="56" />
                <h2 id="helpHeading" className="sheetHeading">What&apos;s Twizl?</h2>
                <p className="sheetText">
                    Twizl is a platform where people can write and direct their own AI TV series. While the AI creates the shots, the writing and direction remain fully in the hands of the creator. Twizl is moving away from video generation, so these are the only assets available here.
                </p>
                <a href="https://twizl.com/" target="_blank" rel="noopener noreferrer" className="btn btnPrimary sheetCta">
                    Visit Twizl <ExternalIcon className="btnIcon" />
                </a>
            </div>
        </div>
    );
}
