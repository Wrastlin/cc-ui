"use client";

import { SectionTabRow } from "./ContextRow";
import { useEffect, useState, type ReactNode } from "react";
import { MENU_FOLD_KEY } from "./menu";
import { HubMenuContext } from "./hubMenu";
import { MenuSheet } from "./PhoneMenu";
import { SideMenu } from "./SideMenu";

const APPS_KEY = "cc-menu-apps";


function readJSON<T>(key: string, ok: (v: unknown) => v is T): T | null {
  try {
    const raw = localStorage.getItem(key);
    const v: unknown = raw === null ? null : JSON.parse(raw);
    return ok(v) ? v : null;
  } catch {
    return null;
  }
}
const isApps = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");
const isBool = (v: unknown): v is boolean => typeof v === "boolean";

/**
 * The rail for an app served under ccservicesapp.com from its own deployment (Subcontracts, Material orders).
 *
 * The person's grants come from the main app at /api/menu, same origin, so the sign-in cookie rides along. Anyone it
 * does not know (a crew member on a signing link, a page opened on the vercel.app address) gets the page with no rail.
 * The last answer is kept in this browser so the rail draws at once on the next page, then is checked again.
 *
 * Where the rail does not fit, the app's own top bar shows a menu button that opens the Menu sheet (HubMenuContext).
 */
export function HubFrame({ basePath, path, children }: { basePath: string; path: string; children: ReactNode }) {
  const [apps, setApps] = useState<string[] | null>(null);
  const [folded, setFolded] = useState(false);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    setApps(readJSON(APPS_KEY, isApps));
    setFolded(readJSON(MENU_FOLD_KEY, isBool) ?? false);
    let live = true;
    // A whole URL as a string: an app that prefixes its own basePath onto "/..." fetches (Material orders'
    // BasePathBoot) leaves it alone.
    fetch(`${window.location.origin}/api/menu`, { credentials: "same-origin", cache: "no-store" })
      .then(async (r) => {
        const body: unknown = r.ok ? await r.json() : null;
        const next = body && typeof body === "object" && isApps((body as { apps?: unknown }).apps)
          ? (body as { apps: string[] }).apps
          : null;
        if (!live) return;
        setApps(next);
        try {
          if (next) localStorage.setItem(APPS_KEY, JSON.stringify(next));
          else localStorage.removeItem(APPS_KEY);
        } catch {}
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  const fold = (v: boolean) => {
    setFolded(v);
    try {
      localStorage.setItem(MENU_FOLD_KEY, JSON.stringify(v));
    } catch {}
  };
  if (!apps) return <>{children}</>;
  const here = basePath + path;
  return (
    <HubMenuContext.Provider value={() => setMenu(true)}>
    <div className={`cc-frame cc-hubframe${folded ? " cc-frame-folded" : ""}`}>
      <SideMenu apps={apps} path={here} folded={folded} onFold={fold} logoHref="/" />
      <div className="cc-frame-main">
        <SectionTabRow apps={apps} path={here} />
        {children}
      </div>
      <MenuSheet
        apps={apps}
        path={here}
        open={menu}
        onClose={() => setMenu(false)}
        extra={[["All apps", "/apps"]]}
      />
    </div>
    </HubMenuContext.Provider>
  );
}
