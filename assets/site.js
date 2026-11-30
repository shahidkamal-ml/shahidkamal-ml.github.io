/* shahidkamal.dev — shared behaviour for every page. No dependencies.
   Phones and tablets: open links in the same tab. iPhone Safari can do nothing when a link opens a
   new tab (seen with the resume PDF, GitHub and Scholar); in the same tab it works and Back returns here.
   This covers every target=_blank link, so new external links need no special handling. */
(function () {
    'use strict';
    if (!window.matchMedia || !window.matchMedia('(hover: none) and (pointer: coarse)').matches) return;
    document.querySelectorAll('a[data-pdf], a[target="_blank"]').forEach(function (a) {
        a.removeAttribute('target');
        a.removeAttribute('rel');
    });
})();
