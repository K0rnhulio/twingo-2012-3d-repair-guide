# 2012 Renault Twingo II (1.2 16V D4F) — Interactive 3D Repair & Training Guide

An interactive 3D automotive repair guide and mechanic intern study studio built specifically for the **2012 Renault Twingo II Phase 2 — 1.2 16V (D4F 770/772, 75 hp) petrol with JH1 5-speed manual gearbox**.

## Quick Start

```bash
npm install
npm run dev
```

Open the local URL shown in the terminal (usually `http://localhost:5173`).

## Interactive 3D & Training Features

- **True-Scale 2012 Twingo II Phase 2 3D Model**: 32 clickable mechanical, plumbing & sensor assemblies across 7 color-coded systems (Body, D4F Engine, JH1 Drivetrain, Cooling & Fuel, Brakes & Wheels, Suspension & Steering, Electrical & Exhaust), including coolant/heater matrix hoses & dual bleed screws, returnless fuel rail/EVAP lines, Kunifer ABS brake hard lines + flexi hoses + handbrake cables, brake servo vacuum check valve & PCV breather, TDC/MAP/knock sensors & ECU wiring loom, and R134a A/C compressor/condenser/pipes with H/L ports.
- **Cutaway & Inspection Views**:
  - **Solid / X-Ray / Chassis** display modes (`X`)
  - **Pop Bonnet** animated hood lift (`B`)
  - **Exploded View Slider** (`0% → 100%`, toggle with `E`)
  - **3D Callout Pins** (`L`) & quick **Camera Presets** (3/4 Workshop, Engine Bay, Front Suspension, Underbody/Exhaust, Rear Axle, Top X-Ray)
- **Workshop-Accurate D4F Specs**: Real fluid capacities, Renault RN0700 oil spec & 8 mm square drain key, M12 14 mm thin-wall spark plugs, interference timing belt torques, 259 mm front discs / 203 mm rear drums, and 175 mm low-profile L1 battery fitment.
- **Intern Editable Mode & Progress**:
  - Edit shop notes, add custom torque specs, and append custom repair steps on any part right in the UI (saved automatically to `localStorage`).
  - **Export / Import JSON** buttons in the top bar to save or share training packs between interns and shop mentors.
  - Built-in **Repair Checklists** and **Knowledge Check Quizzes** per assembly.

## How the Intern Can Modify the Source Guide

All vehicle specifications, torque values, common faults, repair steps, and quizzes live in one clean file:
- [`src/data/twingoParts.ts`](src/data/twingoParts.ts)

All 3D assemblies and exploded-view geometry live in:
- [`src/three/buildTwingo.ts`](src/three/buildTwingo.ts)
- [`src/three/materials.ts`](src/three/materials.ts)

## Hosting on Coolify + Cloudflare Tunnel

This repo includes a production [`Dockerfile`](Dockerfile) and lightweight zero-dependency Node server ([`server.mjs`](server.mjs)) that serves the 3D app on port `3000` **and** automatically persists all intern notes, custom repair steps, torque specs, and study progress to `/data/training-state.json` across every device (shop tablet, PC, home laptop).

1. Push this repo to GitHub/Gitea (or deploy from your Git server).
2. In **Coolify**, add a new **Application** → select **Dockerfile** build pack:
   - **Port**: `3000`
   - **Healthcheck Path**: `/api/health`
   - **Persistent Storage**: Add a volume mount with Destination Path `/data` (so intern edits survive container rebuilds!).
   - **Environment Variables**:
     - `VERTEX_AI_API_KEY` = your Vertex AI Express Mode key
     - `GEMINI_MODEL` = `gemini-3-flash-preview` (default)
3. Point a **Cloudflare Tunnel** public hostname (e.g. `twingo.yourdomain.com`) to Coolify / the service, and optionally put **Cloudflare Access** in front of it if you want to restrict access to your workshop team.

