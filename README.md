# Calculator (Next.js)

A simple calculator web app built with Next.js and TypeScript.

## Prerequisites
- Node.js 18+ and npm

## Getting Started
```bash
npm install
npm run dev
# open http://localhost:3000
```

## Scripts
- `npm run dev` — Start the development server
- `npm run build` — Build for production
- `npm run start` — Run the production build
- `npm run lint` — Lint the project

## Tech Stack
- Next.js 14 (App Router)
- React 18
- TypeScript
- PostCSS + Tailwind (via `@tailwindcss/postcss`), with custom CSS variables

## Project Structure
- `app/` — App Router pages and global styles
- `components/` — UI components (e.g., `calculator.tsx`)

## Notes
- The calculator uses a safe expression evaluator (tokenize → shunting-yard → RPN) and blocks invalid inputs and division by zero.
