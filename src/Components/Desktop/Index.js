import logo from '../../assets/img/logo.webp';
import heroA from '../../assets/img/cr-zero-poster.webp';
import heroB from '../../assets/img/hungry-grass-poster.webp';
import heroC from '../../assets/img/dubai-poster.webp';
import './style.css';

export default function Desktop() {
    const host = window.location.host;

    return (
        <main className="desktop">
            <div className="rain" />
            <div className="desktopGlow" />

            <div className="desktopInner">
                <img src={logo} alt="Rainy Night TV" className="desktopLogo" />

                <h1 className="desktopHeading">Sorry, this app is only available on mobile devices for now!</h1>
                {host && (
                    <p className="desktopHint">
                        Open <b>{host}</b> on your phone to start watching.
                    </p>
                )}

                <div className="desktopPosters" aria-hidden="true">
                    <img src={heroA} alt="" />
                    <img src={heroB} alt="" />
                    <img src={heroC} alt="" />
                </div>

                <figure className="desktopQuote">
                    <blockquote>&ldquo;If you&apos;re not mobile first you&apos;re mobile last&rdquo;</blockquote>
                    <figcaption>
                        <s>Wayne Gretzky</s>
                        <s>Michael Scott</s>
                        <span>Rainy Night TV</span>
                    </figcaption>
                </figure>
            </div>
        </main>
    );
}
