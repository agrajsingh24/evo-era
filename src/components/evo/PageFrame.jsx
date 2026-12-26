import { useLayoutEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
// Each page starts at its top (or at the section asked for) and fades in once.
export default function PageFrame() {
  const { pathname, hash } = useLocation();
  useLayoutEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView(); else window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);
  return <div key={pathname} className="page-in flex-grow flex flex-col"><Outlet /></div>;
}
