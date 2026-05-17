# AeroNexis Frontend

> Predict failures before they stop production.

## Quick Start

npm install
npm run dev

Frontend: http://localhost:5173

## Environment

VITE_API_BASE_URL=http://localhost:5000

## Views

- / — Operations Dashboard (live machines, KPI strip, alert stream)
- /alerts — Alert management with filters
- /copilot — RAG-backed Maintenance Copilot
- /sandbox — Prediction testing with preset scenarios

## Demo Mode

Works offline with simulated data when backend is unavailable.

## Stack: React 18 + Vite + Framer Motion + Recharts + Tailwind CSS v3
