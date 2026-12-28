import React, {useEffect, useRef, type ReactNode} from 'react';
import {useHistory, useLocation} from '@docusaurus/router';
import Details from '@theme/Details';

const id = 'hand-calibration';

export default function HandCalibration({children}: {children: ReactNode}) {
  const history = useHistory();
  const location = useLocation();
  const previous = useRef(location);
  const restoreScroll = useRef<ScrollToOptions | null>(null);
  const summary = useRef<HTMLElement>(null);

  useEffect(() => {
    const from = previous.current;
    previous.current = location;
    if (restoreScroll.current) {
      // Docusaurus scrolls to the top when the fragment is removed.
      window.scrollTo(restoreScroll.current);
      restoreScroll.current = null;
    }
    if (location.hash !== '#' + id) return;
    // Tabs replace the query string but carry the previous fragment forward.
    if (from.pathname === location.pathname && from.hash === location.hash &&
        from.search !== location.search) {
      restoreScroll.current = {top: window.scrollY, left: window.scrollX, behavior: 'instant'};
      history.replace({...location, hash: ''});
      return;
    }
    const frame = requestAnimationFrame(() => {
      const details = summary.current?.closest('details');
      if (!details) return;
      // Let Docusaurus update its collapsible state as well as the open attribute.
      if (!details.open) summary.current?.click();
      details.scrollIntoView();
    });
    return () => cancelAnimationFrame(frame);
  }, [history, location]);

  return (
    <Details
      id={id}
      style={{scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}}
      summary={<summary ref={summary}>Calibrate in advance (Refined retargeter only)</summary>}>
      {children}
    </Details>
  );
}
