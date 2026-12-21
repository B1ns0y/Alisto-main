import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			fontFamily: {
				sans: ['Inter', 'system-ui', 'sans-serif'],
				inter: ['Inter', 'system-ui', 'sans-serif'],
			},
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				}
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				'accordion-down': {
					from: { height: '0' },
					to: { height: 'var(--radix-accordion-content-height)' }
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: '0' }
				},
				'fade-in-50': {
					from: { opacity: '0' },
					to: { opacity: '1' }
				},
				'zoom-in-95': {
					from: { transform: 'scale(0.95)' },
					to: { transform: 'scale(1)' }
				},
				'cloudMove': {
					'0%': { transform: 'translate3d(-100%, 0, 0)' },
					'100%': { transform: 'translate3d(100vw, 0, 0)' }
				},
				'slide-down': {
					'0%': { transform: 'translate3d(0, -100%, 0)', opacity: '0' },
					'100%': { transform: 'translate3d(0, 0, 0)', opacity: '1' }
				},
				'slide-left': {
					'0%': { transform: 'translate3d(100%, 0, 0)', opacity: '0' },
					'100%': { transform: 'translate3d(0, 0, 0)', opacity: '1' }
				},
				'fade-in': {
					'0%': { opacity: '0' },
					'100%': { opacity: '1' }
				},
				'fade-up': {
					from: { opacity: '0', transform: 'translate3d(0, 14px, 0)' },
					to: { opacity: '1', transform: 'translate3d(0, 0, 0)' }
				},
				'float': {
					'0%, 100%': { transform: 'translate3d(0, 0, 0)' },
					'50%': { transform: 'translate3d(0, -6px, 0)' }
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'in': 'fade-in-50 0.2s cubic-bezier(0.22, 1, 0.36, 1), zoom-in-95 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
				'cloud': 'cloudMove 48s linear infinite',
				'float': 'float 6s ease-in-out infinite',
				'slide-down': 'slide-down 0.45s cubic-bezier(0.22, 1, 0.36, 1) both',
				'slide-left': 'slide-left 0.45s cubic-bezier(0.22, 1, 0.36, 1) both',
				'fade-in': 'fade-in 0.28s cubic-bezier(0.22, 1, 0.36, 1) both',
				'fade-up': 'fade-up 0.5s cubic-bezier(0.22, 1, 0.36, 1) both'
			}
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
