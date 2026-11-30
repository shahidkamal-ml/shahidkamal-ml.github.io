/* shahidkamal.dev — shared behaviour for every page. No dependencies. */

/* Phones and tablets: open links in the same tab. iPhone Safari can do nothing when a link opens a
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

/* Work cards: media loads only near the screen, previews play only while visible, and the
   YouTube player loads only after a click. */
(function () {
    'use strict';
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var io = 'IntersectionObserver' in window;

    // Posters carry data-src / data-srcset so the first view stays light.
    function reveal(box) {
        box.querySelectorAll('[data-srcset]').forEach(function (el) {
            el.setAttribute('srcset', el.getAttribute('data-srcset'));
            el.removeAttribute('data-srcset');
        });
        box.querySelectorAll('img[data-src]').forEach(function (el) {
            el.setAttribute('src', el.getAttribute('data-src'));
            el.removeAttribute('data-src');
        });
    }
    var boxes = document.querySelectorAll('.media[data-lazy]');
    if (io) {
        var near = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.isIntersecting) { near.unobserve(e.target); reveal(e.target); }
            });
        }, { rootMargin: '400px 0px' });
        boxes.forEach(function (b) { near.observe(b); });
    } else {
        boxes.forEach(reveal);
    }

    // Muted preview loops: play while at least half on screen, pause otherwise.
    // With reduced motion they stay on the poster until the visitor presses Play.
    document.querySelectorAll('.media video[data-src]').forEach(function (v) {
        var box = v.parentNode, btn = box.querySelector('.media-btn'), wanted = !reduce, visible = false;
        function label() { btn.textContent = v.paused ? 'Play preview' : 'Pause preview'; }
        function play() {
            if (!v.getAttribute('src')) v.setAttribute('src', v.getAttribute('data-src'));
            var p = v.play();
            if (p && p.catch) p.catch(function () {});
        }
        v.addEventListener('playing', function () { box.classList.add('is-playing'); label(); });
        v.addEventListener('pause', label);
        btn.hidden = false;
        label();
        btn.addEventListener('click', function () {
            wanted = v.paused;
            if (wanted) play(); else v.pause();
        });
        if (io) {
            new IntersectionObserver(function (entries) {
                visible = entries[0].isIntersecting;
                if (visible && wanted) play(); else if (!v.paused) v.pause();
            }, { threshold: 0.5 }).observe(box);
        }
        document.addEventListener('visibilitychange', function () {
            if (document.hidden) { if (!v.paused) v.pause(); } else if (visible && wanted) play();
        });
    });

    // Click-to-play demo: swap the screenshot for a youtube-nocookie player. Without JS the link opens YouTube.
    document.querySelectorAll('a[data-yt]').forEach(function (a) {
        a.addEventListener('click', function (e) {
            e.preventDefault();
            var box = a.parentNode, f = document.createElement('iframe');
            f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(a.getAttribute('data-yt')) + '?autoplay=1&rel=0&playsinline=1';
            f.title = a.getAttribute('data-title') || 'Video';
            f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
            f.setAttribute('allowfullscreen', '');
            f.referrerPolicy = 'strict-origin-when-cross-origin';
            box.textContent = '';
            box.classList.add('is-embed');
            box.appendChild(f);
            f.focus();
        });
    });
})();
