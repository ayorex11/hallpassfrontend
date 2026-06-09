# HallPass Frontend

Smart hostel allocation and room booking web app for Caleb University — students, porters, and admins.

## Stack

- Vue 3 (Composition API)
- Vite
- Vue Router
- Pinia
- Axios
- Tailwind CSS

## Setup

```bash
npm install
cp .env.example .env   # adjust API URL if needed
npm run dev
```

## Environment

| Variable | Description |
|----------|-------------|
| `VITE_API_BASE_URL` | Django API base (default `http://localhost:8000/api`) |
| `VITE_PAYSTACK_PUBLIC_KEY` | Paystack public key (optional on frontend) |

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run preview` — preview production build

## Roles

- **Student** — browse hostels, book beds (solo/group), pay via Paystack, view receipts
- **Porter** — dashboard, verify students via QR or reference

Backend must be running at `VITE_API_BASE_URL` for live data.
