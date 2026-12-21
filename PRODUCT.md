# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Students and young professionals organizing daily personal tasks.

## Product Purpose

AListō is a personal task management and to-do web app that helps users capture tasks, set deadlines and priorities, mark important items, and stay organized day to day. Success means managing daily to-dos feels light, approachable, and effortless.

## Positioning

Friendly, lightweight task management with a playful cloud-and-cat mascot identity rather than a heavy, corporate project-management tool.

## Operating Context

Personal browser-based planning across desktop and mobile web. Tasks are created, edited, filtered by view (such as Today), searched, marked important or complete, and managed alongside account settings.

## Capabilities and Constraints

- React 18 + Vite + TypeScript + Tailwind CSS + shadcn/ui frontend paired with a separate Django REST Framework + PostgreSQL backend.
- Standard username/password authentication, registration, and email password reset (Google Sign-In was intentionally removed).
- Deployment target is Render (Static Site for the frontend, Web Service + PostgreSQL for the backend).
- Core task features: create, edit, delete, complete, importance flag, deadlines/times, search, and tab filtering.
- Profile/account settings: update username, password, and view profile picture.

## Brand Commitments

- Name: **AListō**
- Tagline: **"Your Plans, Your Moves, AListō Grooves"**
- Preserve the existing pixel-cat mascot and cloud artwork assets (`public/cat.png`, `public/clouds.png`, `public/cloud2.png`–`cloud6.png`, `public/logomark.png`, `public/Circle.png`, `public/background.png`).

## Evidence on Hand

- Existing brand imagery and mascot artwork in `public/`.
- Working routes: Home (`/` / `/home`), Login (`/login`), Register (`/register`), Dashboard (`/dashboard`), Settings (`/settings`), Terms (`/terms`), Privacy Policy (`/privacy`), and password reset flows (`/set-password/`, `/set-password-3/:uidb64/:token`).
- No testimonials, press, or external usage benchmarks are on hand — do not fabricate them.

## Product Principles

1. **Keep it light and approachable:** Task capture and daily review should feel quick and low-friction.
2. **Preserve the playful identity:** The AListō name, tagline, cloud setting, and pixel-cat mascot are core to the product's character.
3. **Stay grounded in real backend capabilities:** UI flows should match the Django REST API and standard username/password auth.
4. **Work smoothly everywhere:** Core task and auth flows should stay clear and usable on both desktop and mobile viewports.
