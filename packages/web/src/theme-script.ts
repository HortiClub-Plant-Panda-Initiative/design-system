/** The key the chosen theme is kept under in localStorage. */
export const THEME_STORAGE_KEY = "np-theme";

/**
 * Put this in an inline script in the page head so the page has its theme before it paints: the saved choice,
 * otherwise light. A page always opens in light until someone changes it (decision 44B), whatever the phone or
 * computer's own setting is.
 *
 * This file has no hooks on purpose. Next treats a value exported from a "use client" file as a reference, not
 * as the value, so a Server Component that reads it from there passes the browser a pointer to a script that has
 * not loaded yet. The page can then fail to hydrate for visitors who already have the shared scripts cached.
 */
export const themeInitScript = `(function(){try{var s=localStorage.getItem("${THEME_STORAGE_KEY}");var t=s==="dark"?"dark":"light";document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
