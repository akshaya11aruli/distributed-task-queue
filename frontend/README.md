# Shitaks Frontend

React + Tailwind CSS frontend for the `backend` API in this workspace.

## Features

- Separate login and registration pages
- Auth-protected dashboard with dedicated pages:
	- Overview
	- Categories
	- Products
	- Orders
	- Queue
- JWT token persistence in localStorage
- Responsive Tailwind UI for desktop and mobile

## Prerequisites

- Node.js installed
- Backend running at `http://localhost:5000`

## Setup

```bash
cd frontend
npm install
```

Optional API base URL override:

```bash
cp .env.example .env
```

## Run

```bash
npm run dev
```

Open the app at `http://localhost:5173`.

## Build

```bash
npm run build
npm run preview
```

## Environment Variables

- `VITE_API_BASE_URL` default: `http://localhost:5000`
