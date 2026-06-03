/** @type {import('tailwindcss').Config} */
/**
 * Tailwind config aligned with Kissflow's design tokens
 * (sourced from kf-xg-frontend/base/web/src/styles/variables/colors.css + font.css).
 *
 * Naming convention mirrors production:
 *   - Brand blue: `primary-{50..900}` (kf-color-primary-*)
 *   - Neutral: `gray-{50..999}` (kf-color-gray-*)
 *   - Semantics: secondary-one..ten map to green/magenta/yellow/red/orange/purple/teal/skyblue/coral/orangebrown
 *   - Spacing: standard Tailwind scale + named slots used by app shell
 *   - Border radius: inputs/buttons 4px, modal 8px, toast/tooltip 3px (production has no global radius var)
 *   - Shadows: kf-shadow-100..500 ported as `shadow-100..500`
 *
 * Typography utility classes (base, smallplus, tiny, h4/5/6 + 400/600 variants)
 * live in src/index.css under @layer utilities so they round-trip with Tailwind's
 * own utilities.
 */
export default {
	content: [
		"./index.html",
		"./src/**/*.{js,ts,jsx,tsx}",
	],
	theme: {
		extend: {
			colors: {
				primary: {
					50: '#eef5ff',  // alias of 100 for Tailwind ergonomics
					100: '#eef5ff',
					200: '#deeaff',
					300: '#acccff',
					400: '#69a3ff',
					500: '#0565ff',
					600: '#003c9c',
					700: '#002157',
					800: '#000711',
				},
				gray: {
					50: '#f7f8fa',  // alias of 100
					100: '#f7f8fa',
					200: '#f0f3f7',
					'200-dark': '#e8ecf2',
					300: '#d8dce5',
					400: '#afb7c7',
					500: '#8b95a9',
					600: '#717d91',
					700: '#545c6b',
					800: '#454a52',
					900: '#292b2f',
					999: '#151617',
				},
				// Kissflow semantic palette (Color1..Color11 names map here)
				'kf-green':       { 100: '#f2f9f2', 200: '#d9eed8', 300: '#c0e3bf', 400: '#8dcc8b', 500: '#4aa147', 600: '#2c612b' },
				'kf-magenta':     { 100: '#fcf2f9', 200: '#f6d9ed', 300: '#f0c0e1', 400: '#e58dc9', 500: '#d341a5', 600: '#861f66' },
				'kf-yellow':      { 100: '#fefaee', 200: '#fdf0cc', 300: '#fce7ab', 400: '#f9d367', 500: '#eeb209', 600: '#8f6b05' },
				'kf-red':         { 100: '#fdf3f2', 200: '#f9dad9', 300: '#f4c1bf', 400: '#ec8f8c', 500: '#df4440', 600: '#931c19' },
				'kf-orange':      { 100: '#fef7f0', 200: '#fde6d2', 300: '#fcd5b5', 400: '#f9b479', 500: '#f58220', 600: '#9f4d07' },
				'kf-purple':      { 100: '#f5f5fd', 200: '#e2e2f8', 300: '#cfcff3', 400: '#a8a8e9', 500: '#6e6edb', 600: '#27279e' },
				'kf-teal':        { 100: '#ecfdff', 200: '#c5fafe', 300: '#9ef7fd', 400: '#50f0fb', 500: '#05c2cf', 600: '#03747c' },
				'kf-skyblue':     { 100: '#eefafe', 200: '#cbefff', 300: '#a8e5ff', 400: '#63d0fd', 500: '#03adf3', 600: '#026892' },
				'kf-coral':       { 100: '#fff4f5', 200: '#ffdfde', 300: '#ffcacb', 400: '#ffa0a0', 500: '#ff6060', 600: '#d30000' },
				'kf-orangebrown': { 100: '#fff5ec', 200: '#fee0c3', 300: '#fecc9d', 400: '#fca34d', 500: '#ce6603', 600: '#7c3d02' },
				// Aliases that keep older code paths happy without semantic shift
				success: { 100: '#f2f9f2', 200: '#d9eed8', 500: '#4aa147', 600: '#2c612b', 700: '#193618' },
				warning: { 100: '#fefaee', 500: '#eeb209', 600: '#8f6b05', 700: '#4f3b03', 800: '#100c01' },
				error:   { 100: '#fdf3f2', 500: '#df4440', 600: '#931c19', 700: '#520f0e' },
				// Surface tokens used at app shell level
				surface: '#f5f7fa',        // page background (--kf-color-bg-gray)
				canvas: '#ffffff',         // primary content background
				'kf-border': '#d8dce5',    // default border (gray-300)
				'kf-border-soft': '#f0f3f7', // gray-200 for inner subdivisions
				'kf-overlay': 'rgba(21,22,23,0.8)',
			},
			fontFamily: {
				// Kissflow uses Inter as primary across the product
				sans: ['Inter', '"Noto Sans Arabic"', 'system-ui', 'sans-serif'],
				heading: ['Inter', '"Noto Sans Arabic"', 'system-ui', 'sans-serif'],
				mono: ['"JetBrains Mono"', '"Fira Code"', 'ui-monospace', 'monospace'],
			},
			fontSize: {
				// Kissflow scale (px values). Tailwind-default sizes still available via numeric utilities below.
				'10': '10px',
				'11': '11px',
				'12': '12px',
				'13': '13px',
				'14': '14px',
				'15': '15px',
				'16': '16px',
				'18': '18px',
				'20': '20px',
				'24': '24px',
				'28': '28px',
				'32': '32px',
				'36': '36px',
			},
			fontWeight: {
				regular: '400',
				medium: '500',
				semibold: '600',
			},
			spacing: (() => {
				// Every integer key maps to the same value in px so every
				// `w-N` / `h-N` / `p-N` / `gap-N` / `m-N` utility reads as
				// literal pixels. This replaces Tailwind's default 0.25rem-grid
				// (which was giving us `w-14` = 56px when we wanted 14px).
				const out = { px: '1px' };
				for (let i = 0; i <= 480; i++) out[i] = `${i}px`;
				// App-shell named slots
				out.topbar = '50px';
				out.sidebar = '256px';
				out['right-panel'] = '320px';
				out['wizard-nav'] = '80px';
				return out;
			})(),
			borderRadius: {
				none: '0',
				DEFAULT: '4px',  // input/button default
				sm: '2px',
				md: '4px',
				lg: '6px',
				xl: '8px',
				'2xl': '12px',
				modal: '8px',
				toast: '3px',
				pill: '999px',
				full: '9999px',
			},
			boxShadow: {
				// Direct ports of Kissflow shadow tokens
				'kf-100':     '0 1px 4px 0 rgba(41,43,47,0.16)',
				'kf-100-top': '0 -1px 4px 0 rgba(41,43,47,0.16)',
				'kf-200':     '0 2px 6px 0 rgba(41,43,47,0.16)',
				'kf-300':     '0 2px 12px 0 rgba(41,43,47,0.16)',
				'kf-500':     '0 2px 16px 0 rgba(41,43,47,0.16)',
				// Production .shadow-{2,4,8,12,16}dp utility classes — same source values
				'2dp':  '0 1px 4px 0 rgba(41,43,47,0.16)',
				'4dp':  '0 2px 6px 0 rgba(41,43,47,0.16)',
				'8dp':  '0 2px 12px 0 rgba(41,43,47,0.16)',
				'12dp': '0 2px 14px 0 rgba(41,43,47,0.16)',
				'16dp': '0 2px 16px 0 rgba(41,43,47,0.16)',
				// Focus rings mirror production patterns
				'focus-primary': '0 0 0 2px #acccff',  // primary-300
				'focus-gray':    '0 0 0 2px #d8dce5',  // gray-300
				'focus-error':   '0 0 0 2px #f9dad9',  // kf-red-200
			},
			animation: {
				'modal-in': 'modalIn 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
				'fade-in': 'fadeIn 0.2s ease-out',
				'slide-up': 'slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
				'stagger': 'staggerIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) both',
				'spin-kf': 'spin 1s linear infinite',
			},
			keyframes: {
				modalIn: {
					'0%': { opacity: '0', transform: 'scale(0.97) translateY(4px)' },
					'100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
				},
				slideUp: {
					'0%': { opacity: '0', transform: 'translateY(8px)' },
					'100%': { opacity: '1', transform: 'translateY(0)' },
				},
				fadeIn: {
					'0%': { opacity: '0' },
					'100%': { opacity: '1' },
				},
				staggerIn: {
					'0%': { opacity: '0', transform: 'translateY(6px)' },
					'100%': { opacity: '1', transform: 'translateY(0)' },
				},
			},
		},
	},
	plugins: [],
};
