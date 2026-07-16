/* ============================================================
   /ENN portfolio — vanilla JS (no dependencies)
   - Mobile nav toggle
   - Scroll-reveal via IntersectionObserver
   - Lightweight constellation background on a <canvas>
   Honors prefers-reduced-motion throughout.
   ============================================================ */

(function () {
	'use strict';

	const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	/* ---------- Footer year ---------- */
	const yearEl = document.getElementById('year');
	if (yearEl) yearEl.textContent = new Date().getFullYear();

	/* ---------- Mobile nav ---------- */
	const toggle = document.getElementById('nav-toggle');
	const menu = document.getElementById('nav-menu');

	if (toggle && menu) {
		const closeMenu = () => {
			menu.classList.remove('open');
			toggle.setAttribute('aria-expanded', 'false');
		};

		toggle.addEventListener('click', () => {
			const open = menu.classList.toggle('open');
			toggle.setAttribute('aria-expanded', String(open));
		});

		menu.querySelectorAll('a').forEach((link) =>
			link.addEventListener('click', closeMenu)
		);

		document.addEventListener('keydown', (e) => {
			if (e.key === 'Escape') closeMenu();
		});
	}

	/* ---------- Scroll reveal ---------- */
	const revealEls = document.querySelectorAll('[data-reveal]');

	if (reduceMotion || !('IntersectionObserver' in window)) {
		revealEls.forEach((el) => el.classList.add('is-visible'));
	} else {
		const observer = new IntersectionObserver(
			(entries, obs) => {
				entries.forEach((entry) => {
					if (entry.isIntersecting) {
						entry.target.classList.add('is-visible');
						obs.unobserve(entry.target);
					}
				});
			},
			{ threshold: 0.15 }
		);
		revealEls.forEach((el) => observer.observe(el));
	}

	/* ---------- Constellation background ---------- */
	const canvas = document.getElementById('bg-canvas');
	if (!canvas || reduceMotion) return;

	const ctx = canvas.getContext('2d');
	let width, height, particles, animationId;

	// Accent-tinted dots that drift and link to nearby neighbors.
	const COLOR = 'rgba(250, 166, 26, 0.55)';
	const LINE = 'rgba(250, 166, 26, ';
	const LINK_DIST = 130;

	function resize() {
		width = canvas.width = window.innerWidth;
		height = canvas.height = window.innerHeight;
		const target = Math.min(70, Math.floor((width * height) / 22000));
		particles = Array.from({ length: target }, () => ({
			x: Math.random() * width,
			y: Math.random() * height,
			vx: (Math.random() - 0.5) * 0.4,
			vy: (Math.random() - 0.5) * 0.4,
			r: Math.random() * 1.8 + 0.8,
		}));
	}

	function draw() {
		ctx.clearRect(0, 0, width, height);

		for (let i = 0; i < particles.length; i++) {
			const p = particles[i];
			p.x += p.vx;
			p.y += p.vy;
			if (p.x < 0 || p.x > width) p.vx *= -1;
			if (p.y < 0 || p.y > height) p.vy *= -1;

			ctx.beginPath();
			ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
			ctx.fillStyle = COLOR;
			ctx.fill();

			for (let j = i + 1; j < particles.length; j++) {
				const q = particles[j];
				const dx = p.x - q.x;
				const dy = p.y - q.y;
				const dist = Math.hypot(dx, dy);
				if (dist < LINK_DIST) {
					ctx.beginPath();
					ctx.moveTo(p.x, p.y);
					ctx.lineTo(q.x, q.y);
					ctx.strokeStyle = LINE + (0.25 * (1 - dist / LINK_DIST)) + ')';
					ctx.lineWidth = 1;
					ctx.stroke();
				}
			}
		}
		animationId = requestAnimationFrame(draw);
	}

	// Pause the animation when the tab is hidden to save cycles.
	document.addEventListener('visibilitychange', () => {
		if (document.hidden) {
			cancelAnimationFrame(animationId);
		} else {
			animationId = requestAnimationFrame(draw);
		}
	});

	let resizeTimer;
	window.addEventListener('resize', () => {
		clearTimeout(resizeTimer);
		resizeTimer = setTimeout(resize, 150);
	});

	resize();
	draw();
})();
