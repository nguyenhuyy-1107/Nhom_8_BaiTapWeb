export function Sprite() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" hidden>
      <symbol id="phone" viewBox="0 0 24 24"><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M10.5 18h3" /></symbol>
      <symbol id="laptop" viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="11" rx="1.5" /><path d="M2 19h20" /></symbol>
      <symbol id="watch" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="4" /><path d="M9 6l1-3.5h4L15 6M9 18l1 3.5h4l1-3.5M12 9.5V12l2 1.5" /></symbol>
      <symbol id="earphone" viewBox="0 0 24 24"><path d="M4 15v-3a8 8 0 0116 0v3" /><rect x="3" y="14" width="4.5" height="7" rx="2" /><rect x="16.5" y="14" width="4.5" height="7" rx="2" /></symbol>
      <symbol id="apps" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></symbol>
      <symbol id="pin" viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11.5a7 7 0 00-14 0C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></symbol>
      <symbol id="find" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="7" /><path d="M16 16l5 5" /></symbol>
      <symbol id="user" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" /><circle cx="12" cy="10" r="3" /><path d="M6.5 19a6.5 6.5 0 0111 0" /></symbol>
      <symbol id="chev" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></symbol>
      <symbol id="close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></symbol>
      <symbol id="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" /><path d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77" /></symbol>
      <symbol id="moon" viewBox="0 0 24 24"><path d="M21 12.8A8.5 8.5 0 1111.2 3a6.8 6.8 0 009.8 9.8z" /></symbol>
      <symbol id="cart" viewBox="0 0 24 24"><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /><path d="M2.5 3h2.8l2.2 11.2a2 2 0 002 1.6h8.3a2 2 0 001.9-1.4L21.5 7H6.2" /></symbol>
      <symbol id="trash" viewBox="0 0 24 24"><path d="M4 7h16M9.5 7V4.5a1 1 0 011-1h3a1 1 0 011 1V7M6.5 7l1 12.5a1.5 1.5 0 001.5 1.5h6a1.5 1.5 0 001.5-1.5L17.5 7M10 11v6M14 11v6" /></symbol>
      <symbol id="check" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" /><path d="M8 12.5l2.7 2.7L16.5 9.5" /></symbol>
      <symbol id="box" viewBox="0 0 24 24"><path d="M12 2.5l8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3L12 2.5z" /><path d="M3.5 7.3L12 12l8.5-4.7M12 12v9.5M7.8 4.9l8.5 4.7" /></symbol>
    </svg>
  );
}

const KNOWN = ['phone', 'laptop', 'watch', 'earphone', 'apps', 'pin', 'find', 'user', 'chev', 'close', 'sun', 'moon', 'cart', 'trash', 'check', 'box'];

export default function Icon({ id, className = '' }) {
  return <svg className={`i ${className}`} aria-hidden="true"><use href={`#${KNOWN.includes(id) ? id : 'apps'}`} /></svg>;
}