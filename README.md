# Voltway: EV charging and route planner (Karachi)

A MERN-stack prototype for the HCI project by Baqar Rizvi, Saim Ali Ghafoor and S. M. Arham Abbas.
It lets you find charging stations around Karachi and plan a trip with charging stops added when your range runs short.

> Station data is **fictional sample data**. Availability is simulated.

The full project report is in [`REPORT.md`](REPORT.md). The approved UI design (four screens) is in [`docs/design-preview.html`](docs/design-preview.html). Open it in a browser.

## Run it

You need Node.js 18 or newer. MongoDB is optional.

```bash
npm run install:all   # installs root, server and client packages
npm run dev           # API on :5000, web app on http://localhost:5173
```

- **Without MongoDB:** the server starts an embedded MongoDB automatically and keeps its data in `server/.data`. The first run downloads the database binary (about 1 minute).
- **With your own MongoDB:** copy `server/.env.example` to `server/.env` and set `MONGO_URI`.
- **Reset the sample data:** `npm run seed`. Stop the server first.

## Stack

| Layer    | Tech |
|----------|------|
| Database | MongoDB with Mongoose (Station, Vehicle and Trip models) |
| API      | Express 5 (`/api/stations`, `/api/vehicle`, `/api/places`, `/api/plan`, `/api/trips`) |
| Client   | React 18, Vite, React Router, Framer Motion, MapLibre GL (OpenFreeMap tiles) |
| Routing  | OSRM public demo router, falling back to a straight-line estimate when it is offline |

## Features (from the proposal)

- **Overview:** battery, range, nearby stations and average price; map with a 10 km radius; nearest stations; a quick-trip form.
- **Stations:** search by name or area, or on the map.
  - Filters: status, connector, speed. Sortable columns.
  - Details: connectors, power, price, bays free, hours.
  - Add, edit and delete stations (CRUD), and quick status changes.
- **Route planner:** start, destination and current battery.
  - When the trip is longer than your usable range, it adds the farthest reachable compatible charger, charges to 80% and repeats.
  - Summary: distance, driving time, charging time and cost, plus a battery-along-route chart.
  - Save trips to the sidebar.
- **Vehicle:** name, connector, range, capacity, charge, preferred speed and reserve. These drive every estimate in the app.

## HCI principles applied

- **Visibility of system status:** skeleton loading, "Planning route…" spinners, toasts (announced through `aria-live`), "Sample data" and "Estimate" badges, and a live range preview.
- **Feedback:** every save, delete, copy and status change confirms itself. The unsaved-changes bar lists exactly which fields changed.
- **Error prevention:**
  - Delete asks for confirmation.
  - Inline validation shows ranges such as "3 – 400 kW".
  - The planner warns when a trip is past your range or when no compatible charger is reachable, and suggests what to change.
- **Consistency:** one token set (colour, type, radius) across all screens, the same status colours everywhere, and the same page header pattern on every page.
- **Recognition over recall:** place suggestions, connector radio cards, and saved trips that reopen the planner.
- **User control and efficiency:** Ctrl/⌘ K command palette, `g` then `o`/`s`/`r`/`v` to switch pages, Esc to close dialogs, and a 3D toggle and recentre button on maps.
- **Accessibility:**
  - Visible focus rings and labelled controls.
  - Status is shown with text as well as colour.
  - Keyboard-operable table rows.
  - Respects `prefers-reduced-motion`.
- **Light, dark and system themes:** applied before first paint, so there is no flash. Maps switch style to match.

Motion and 3D depth are used only where they explain something: pages slide in with a slight tilt, cards lean toward the cursor, selected stations fly the map into a tilted 3D view with extruded buildings, and planned routes are shown in a tilted overview.
