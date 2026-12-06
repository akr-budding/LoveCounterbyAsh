import { HeartShape } from './Illustrations.jsx';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="app-footer">
      <div className="app-footer__hearts" aria-hidden="true">
        <HeartShape />
        <HeartShape />
        <HeartShape />
      </div>
      <p className="app-footer__universe">Made for our little universe ♡</p>
      {/* The gradient sits on the words only, so the ❤️ emoji keeps its own colour. */}
      <p className="app-footer__signature">
        <span className="app-footer__signature-text">Crafted with love by Ashwini</span>{' '}
        <span className="nowrap">
          <span className="app-footer__signature-text">for</span> ❤️{' '}
          <span className="app-footer__signature-text">SONA</span>
        </span>
      </p>
      <p className="app-footer__note">
        Memories are kept privately in this browser, on this device · <span aria-hidden="true">💜</span> I purple you
      </p>
    </footer>
  );
}
