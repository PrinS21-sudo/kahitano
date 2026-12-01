(function () {
    'use strict';
    var root = document.querySelector('.hang-card');
    if (!root) return;

    var swing = root.querySelector('.hc-swing');
    var flipEl = root.querySelector('.hc-flip');
    var front = root.querySelector('.hc-front');
    var art = root.querySelector('.hc-art');
    var img = art && art.querySelector('img');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (img) {
        var miss = function () { art.classList.add('no-photo'); };
        if (img.complete && img.naturalWidth === 0) miss();
        img.addEventListener('error', miss);
    }

    var shine = document.createElement('div');
    shine.className = 'hc-shine';
    shine.setAttribute('aria-hidden', 'true');
    front.appendChild(shine);

    /* ---- Duel-card back: vortex layers are rendered once, then spun on the GPU ---- */
    var back = flipEl.querySelector('.hc-back');
    var shineB = null;
    if (back) {
        var defs = function (seed) {
            return '<defs>' +
                '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
                '<stop offset="0" stop-color="#ffd27a"/><stop offset=".5" stop-color="#e0801f"/><stop offset="1" stop-color="#ffbf5e"/></linearGradient>' +
                '<filter id="w" x="-25%" y="-25%" width="150%" height="150%">' +
                '<feTurbulence type="fractalNoise" baseFrequency="0.0075 0.011" numOctaves="3" seed="' + seed + '" result="n"/>' +
                '<feDisplacementMap in="SourceGraphic" in2="n" scale="150" xChannelSelector="R" yChannelSelector="G"/></filter>' +
                '<filter id="b" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5"/></filter></defs>';
        };
        var layer = function (seed, count, rx0, rx1, ratio, rotStep, wMin, wMax, op0) {
            var rings = '';
            for (var i = 0; i < count; i++) {
                var t = i / (count - 1), rx = rx0 + t * (rx1 - rx0);
                var w = wMin + (Math.sin(i * 1.7 + seed) + 1) / 2 * (wMax - wMin);
                rings += '<ellipse cx="300" cy="300" rx="' + rx.toFixed(1) + '" ry="' + (rx * ratio).toFixed(1) +
                    '" transform="rotate(' + (i * rotStep - 30 + seed * 11) + ' 300 300)" stroke-width="' + w.toFixed(2) +
                    '" stroke-opacity="' + (op0 + t * (1 - op0)).toFixed(2) + '"/>';
            }
            var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="0 0 600 600">' + defs(seed) +
                '<g fill="none" stroke="url(#g)" filter="url(#w)"><g filter="url(#b)" opacity=".7">' + rings + '</g>' + rings + '</g></svg>';
            return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
        };
        var far  = layer(7, 44, 14, 290, 1.45, 8, 0.7, 3.0, 0.3);
        var near = layer(3, 22, 30, 300, 1.3, 17, 1.2, 4.2, 0.45);
        back.innerHTML =
            '<div class="hc-vwrap">' +
                '<img class="hc-v hc-v1" alt="" draggable="false" src="' + far + '">' +
                '<img class="hc-v hc-v2" alt="" draggable="false" src="' + near + '">' +
                '<div class="hc-hole"></div><div class="hc-core"></div>' +
            '</div>' +
            '<span class="hc-brand">BASCO</span>' +
            '<svg class="hc-emblem" viewBox="-18 -18 36 36" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true">' +
                '<path d="M0 -3 C-4 -14,-16 -14,-16 -6 C-16 0,-8 2,0 0 C-8 2,-16 6,-14 12 C-12 18,-2 16,0 4 C2 16,12 18,14 12 C16 6,8 2,0 0 C8 2,16 0,16 -6 C16 -14,4 -14,0 -3Z"/>' +
                '<circle r="2.6" fill="currentColor" stroke="none"/></svg>' +
            '<div class="hc-shine-b" aria-hidden="true"></div><i class="hc-flare" aria-hidden="true"></i>';
        shineB = back.querySelector('.hc-shine-b');
    }

    function flash() {
        root.classList.remove('hc-flash');
        void root.offsetWidth;
        root.classList.add('hc-flash');
    }

    var angle = 16, vel = 0;
    var flipA = 180, flipV = 0;
    var flipTarget = 180;
    var dragging = false, dragTarget = 0, moved = 0, lastPX = 0, lastPT = 0;
    var idleT = 0, tilt = 0;
    var MAX = 40;

    var GRAV = 52;
    var DAMP = 0.55;
    var STEP = 1 / 120;

    function setFlip(toBack) { flipTarget = toBack ? 180 : 0; flash(); }

    setTimeout(function () { setFlip(false); flipV += 0; }, reduce ? 0 : 2400);

    function pivot() {
        var r = root.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top };
    }
    function angleFromPointer(e) {
        var p = pivot();
        var a = Math.atan2(e.clientX - p.x, Math.max(60, e.clientY - p.y)) * 180 / Math.PI;
        return Math.max(-MAX, Math.min(MAX, a));
    }

    swing.addEventListener('pointerdown', function (e) {
        dragging = true; moved = 0;
        dragTarget = angleFromPointer(e);
        lastPX = e.clientX; lastPT = performance.now();
        try { swing.setPointerCapture(e.pointerId); } catch (_) {}
        e.preventDefault();
    });
    window.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        var a = angleFromPointer(e);
        moved += Math.abs(e.clientX - lastPX);
        lastPX = e.clientX;
        dragTarget = a;
    });
    function release() {
        if (!dragging) return;
        dragging = false;
        if (moved < 6) { setFlip(flipTarget === 0); vel += (Math.random() < .5 ? -1 : 1) * 26; }
        vel = Math.max(-320, Math.min(320, vel));
    }
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);

    swing.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFlip(flipTarget === 0); vel += 40; }
        if (e.key === 'ArrowLeft') vel -= 90;
        if (e.key === 'ArrowRight') vel += 90;
    });

    var visible = true;
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(root);
    }

    function stepPhysics(dt) {
        if (dragging) {
            var prev = angle;
            angle += (dragTarget - angle) * Math.min(1, dt * 22);
            var v = (angle - prev) / dt;
            vel += (v - vel) * Math.min(1, dt * 14);
        } else {
            var rad = angle * Math.PI / 180;
            var accel = -GRAV * (Math.sin(rad) * 180 / Math.PI) - DAMP * vel;
            vel += accel * dt;
            angle += vel * dt;
            if (angle > MAX) { angle = MAX; vel *= -0.3; }
            if (angle < -MAX) { angle = -MAX; vel *= -0.3; }

            idleT += dt;
            if (idleT > 5 && Math.abs(angle) < 1.5 && Math.abs(vel) < 5) {
                vel += (Math.random() < .5 ? -1 : 1) * 34; idleT = 0;
            }
        }

        var fa = (-95 * (flipA - flipTarget)) - 13 * flipV;
        flipV += fa * dt;
        flipA += flipV * dt;
    }

    var last = performance.now(), acc = 0;
    var lastAngleStr = '', lastFlipStr = '';

    function frame(now) {
        var dt = (now - last) / 1000; last = now;
        if (dt > 0.1) dt = 0.1;

        if (visible && !reduce) {
            acc += dt;
            while (acc >= STEP) { stepPhysics(STEP); acc -= STEP; }

            tilt += ((vel * 0.045) - tilt) * Math.min(1, dt * 8);

            var a = angle.toFixed(2);
            if (a !== lastAngleStr) {
                swing.style.transform = 'rotate(' + a + 'deg)';
                shine.style.transform = 'translate3d(' + (angle * 4).toFixed(1) + '%,0,0)';
                if (shineB) shineB.style.transform = 'translate3d(' + (-angle * 5).toFixed(1) + '%,0,0)';
                lastAngleStr = a;
            }
            var lift = Math.sin(Math.min(180, Math.max(0, flipA)) * Math.PI / 180) * 18;
            var f = (flipA + tilt).toFixed(2);
            var s = 'translate3d(0,' + (-lift).toFixed(1) + 'px,0) rotateY(' + f + 'deg)';
            if (s !== lastFlipStr) {
                flipEl.style.transform = 'perspective(1200px) ' + s;
                lastFlipStr = s;
            }
        } else if (reduce) {
            flipEl.style.transform = 'rotateY(' + flipTarget + 'deg)';
        }
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();