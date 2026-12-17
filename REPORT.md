# Voltway: Electric Vehicle Charging and Route Planner

**Project Report**

| | |
|---|---|
| **Course** | Human Computer Interaction (SEN-321) |
| **Class** | BS (CS)-6A, Fall 2026 |
| **Group members** | Baqar Rizvi (02-134241-060) · Saim Ali Ghafoor (02-134241-078) · S. M. Arham Abbas (02-134241-010) |
| **Figma prototype** | *Paste the Figma prototype link here* |
| **Figma design file** | https://www.figma.com/design/90YKB971SBLQ4Dsd8xNgFC |
| **Design preview (HTML)** | [`docs/design-preview.html`](docs/design-preview.html) |
| **Source code** | https://github.com/ArhamAbbas7/VoltWay |

---

## Contents

1. Introduction
2. Scope
3. Design Process and Methods
4. Requirements
5. The Interface
6. Application of HCI Principles
7. Expert Review and Revisions
8. Implementation
9. Limitations
10. Conclusion
11. References

---

## 1. Introduction

Electric vehicles are becoming a practical option for daily travel in Karachi, but planning a trip in one is harder than in a petrol car. A driver has to keep track of the battery level, the distance to the destination, where the compatible chargers are and how long charging will take. This information is usually spread across several apps and websites. None of them answers the driver's real question: *can I make this trip, and if not, where should I stop?*

Voltway brings these tasks together in one application. A driver can find charging stations by area or on a map, compare them on the details that matter (connector, speed, price and availability) and plan a journey. Voltway adds charging stops automatically when the trip is longer than the car's remaining range.

The project focuses on ordinary EV drivers, including people who are new to electric vehicles. It also has a sustainability side. Making EV travel easier to plan removes one of the practical barriers to switching from fuel vehicles. That supports **SDG 7 (Affordable and Clean Energy)**, **SDG 11 (Sustainable Cities and Communities)**, target 11.2 on sustainable transport, and **SDG 13 (Climate Action)**.

## 2. Scope

Voltway is an academic prototype for one demonstration area: Karachi and the motorway towards Hyderabad. It uses a prepared sample dataset of 20 charging stations.

**In scope:**
- Station search by area, by name or on a map
- Station details
- Filters for status, connector and speed
- A route planner that takes battery level into account and suggests charging stops
- A route summary
- Vehicle settings
- Saved trips
- Light and dark themes

**Out of scope:**
- Live charger hardware and real-time availability
- Payments and reservations
- Vehicle telematics
- Commercial deployment

Station data is fictional, and availability is simulated. The interface says so on every screen.

## 3. Design Process and Methods

The project followed a user-centred design process in five stages.

| Stage | Activity | Output |
|---|---|---|
| 1. Requirement analysis | Identified the information a driver needs before choosing a charger, and the tasks they perform | Task list and requirements (Section 4) |
| 2. Information architecture | Grouped the features into four areas: Overview, Stations, Route planner and Vehicle | Navigation structure |
| 3. Design system | Defined colour, type, spacing and component rules in Figma | Figma variables and components |
| 4. High-fidelity design | Designed four screens, reviewed them and revised the visual direction once | Design v2 (Section 7) |
| 5. Implementation | Built the design as a working MERN application | Source code in this repository |

The design was evaluated by **expert review** using the following methods from the course:

- Nielsen's 10 usability heuristics
- Shneiderman's 8 Golden Rules
- Norman's principles of visibility, feedback, mapping and conceptual models
- The UX laws of Fitts, Hick, Miller and Jakob
- WCAG 2.2 level AA
- A walkthrough of the main driver tasks, counting the steps each one takes

Problems were rated on Nielsen's 0–4 severity scale:

| Rating | Meaning |
|---|---|
| 0 | Not a usability problem |
| 1 | Cosmetic: fix only if time allows |
| 2 | Minor: low priority |
| 3 | Major: important to fix |
| 4 | Catastrophe: must fix before release |

## 4. Requirements

| ID | Requirement | Proposal feature |
|---|---|---|
| R1 | A home screen that shows battery, range and the nearest chargers at a glance | Home screen |
| R2 | Search stations by name or area, and view them on a map | Station search |
| R3 | Show address, connectors, speed, price, bays free and opening hours for each station | Station details |
| R4 | Filter by availability, connector type and minimum charging speed | Filters |
| R5 | Plan a route from a start point, a destination and the current battery level | Route planner |
| R6 | Add charging stops automatically when the trip is longer than the usable range | Suggested stops |
| R7 | Summarise distance, driving time, charging time, cost and arrival charge | Route summary |
| R8 | Show loading states, confirmations and helpful empty states | Status messages |
| R9 | Store the vehicle's connector, range, capacity and planning preferences | Vehicle settings |
| R10 | Readable text, sufficient contrast, clear labels and full keyboard use | Accessibility |

## 5. The Interface

The interface uses a calm, neutral palette with a single orange accent, IBM Plex Sans for text and IBM Plex Mono for figures. The look is meant to be formal enough for a management tool, with depth and motion used only where they help the driver understand something. A light and a dark theme are both provided.

| Screen | What the driver sees | Requirements |
|---|---|---|
| **Overview** | Greeting and one-line battery summary. Four key figures: battery, range, stations within 10 km and average price. A map of nearby chargers with a 10 km radius. The nearest stations. A quick-trip form. | R1, R8 |
| **Stations** | Status, connector, speed and text filters. A sortable table. A map where selecting a station tilts into a 3D view and opens a details card with actions: plan route here, copy address, change status, edit and delete. | R2, R3, R4 |
| **Route planner** | Start and destination with suggestions. A battery slider that shows the reserve and the usable range. An itinerary with each charging stop. A route map. A chart of battery level along the route, with and without stops. | R5, R6, R7 |
| **Vehicle** | Name, connector, range, capacity and current charge. Preferred charging speed and reserve. A live range preview and an unsaved-changes bar. | R9 |

These elements are shared across all screens:
- A sidebar with the four pages and saved trips
- A vehicle summary
- The theme switch
- A command palette (Ctrl K) for searching pages, stations and places

### How charging stops are chosen

The planner starts from the usable range: (current battery − reserve) × full range. It then looks only at stations that have the driver's connector, are not offline and lie within 4 km of the route. From those, it picks the farthest station the car can still reach, assumes a charge to 80%, and repeats until the destination is within range. If no compatible station can be reached, it explains why and suggests what to change, instead of showing an empty result.

## 6. Application of HCI Principles

### 6.1 Usability

- **Visibility of system status (Nielsen #1, Golden Rule 3):** skeleton rows while data loads, a "Planning route…" indicator and "Sample data" and "Estimate" badges. The battery slider shows the usable range as it moves.
- **Match with the real world (Nielsen #2):** drivers think in percent and kilometres, so the planner uses those units. Charging stops are described in the same terms: "Charge 38 min · 21% → 80%".
- **User control and freedom (Nielsen #3):** the unsaved-changes bar offers Discard as well as Save. Dialogs close with Esc or by clicking outside them, and the start and destination can be swapped in one click.
- **Consistency and standards (Nielsen #4, Golden Rule 1, Jakob's Law):**
  - One set of colours, type and components on every screen.
  - Available, Busy and Offline always use the same colour and label.
  - The layout follows the familiar pattern of a sidebar, a top bar and content cards.
- **Error prevention (Nielsen #5, Golden Rule 5):**
  - Inline validation with clear ranges, for example "Power must be 3–400 kW".
  - Deleting a station asks for confirmation.
  - The planner warns before a driver sets off on a trip longer than their range.
- **Recognition rather than recall (Nielsen #6):** place names are suggested as you type, connectors are chosen from labelled cards and saved trips reopen the planner already filled in.
- **Flexibility and efficiency (Nielsen #7, Golden Rule 2):** the Ctrl K command palette and "g" shortcuts (for example "g r" for the route planner) for experienced users. Everything is also reachable with the mouse.
- **Aesthetic and minimalist design (Nielsen #8):** each screen has one primary action. Tables show only the columns needed to compare stations.
- **Help users recover from errors (Nielsen #9):** error messages say what went wrong and what to do. For example, when a station can't be reached: "Charge more before leaving, or lower the reserve in Vehicle settings."
- **Hick's and Miller's Laws:** navigation has only four items, and filters are grouped in a single row.
- **Fitts's Law:** primary buttons sit next to the content they act on, and map controls are grouped in one corner.

### 6.2 Feedback and Norman's Principles

- **Feedback:** every save, delete, copy and status change is confirmed with a short message. The unsaved-changes bar names exactly which fields were changed.
- **Mapping:** the selected table row and its map marker highlight together. Each numbered stop in the itinerary matches a numbered marker on the map and a step in the battery chart.
- **Conceptual model:** one sentence on the Overview states the driver's situation, for example "Enough charge for about 156 km before your reserve."

### 6.3 Accessibility (WCAG 2.2 AA)

- Body text and labels meet the 4.5:1 contrast requirement in both themes. Status colours are always paired with a text label, so they never carry meaning on their own.
- Colour is never the only signal: every status also has a text label (1.4.1).
- All controls can be reached and used by keyboard, including table rows (2.1.1), and focus is always visible (2.4.7).
- Form fields have labels, and validation messages are placed next to the field they describe (3.3.1, 3.3.2).
- Confirmation messages are announced to screen readers (4.1.3).
- Animation is reduced automatically for users who turn on the system's reduce-motion setting.

### 6.4 Visual Design and Motion

- **Visual hierarchy:** large figures for the key numbers, muted labels and a single accent colour kept for the primary action and charging stops.
- **Gestalt grouping:** related details sit together on one card, for example a station's connectors, power, price and bays.
- **Purposeful 3D depth:** when a station is selected, the map tilts towards it so the driver can see the surroundings. A planned route is shown in a tilted overview. Pages slide in with a slight tilt, so the driver can tell they have moved to a new page.
- **Aesthetic–usability effect:** a calm, consistent interface feels more trustworthy, which matters when drivers rely on its range estimates.

### 6.5 Task Walkthrough

A step is one click, one selection or one typed field.

| Task | Steps in Voltway |
|---|---|
| See whether the car can reach a nearby charger | 0: shown on the Overview |
| Find the nearest available fast charger with the car's connector | 4: Stations, connector, speed, select a station |
| Read a station's details | 1: select it in the table or on the map |
| Plan a trip and see the charging stops | 3: destination, battery level, Plan route |
| Plan a route to a chosen station | 1: "Plan route here" on the station card |
| Repeat a saved trip | 1: select it in the sidebar |
| Change the preferred connector | 3: Vehicle, connector, Save |

## 7. Expert Review and Revisions

The design and the working application were reviewed against the methods in Section 3. The problems found and how each was resolved are listed below.

| # | Problem found | Violates | Sev. | Resolution |
|---|---|---|---|---|
| 1 | The first visual direction looked generic and decorative rather than like a planning tool | Nielsen #8; aesthetic–usability effect | 2 | Redesigned as v2: neutral palette with one accent, monospaced figures and a denser, table-based layout |
| 2 | There was no clear indication of how much range is actually usable once a reserve is kept | Nielsen #1, #2 | 3 | Battery slider shows the reserve mark and the usable kilometres |
| 3 | The way stops were chosen was hidden from the driver | Norman's conceptual model | 3 | Itinerary shows each stop's charging time, the charge before and after, and the cost. A chart compares the trip with and without stops. |
| 4 | Without a stop, a long trip would fail with no explanation | Nielsen #5, #9 | 4 | Warning before the trip, plus a clear message and a suggested next step when no compatible charger is reachable |
| 5 | Station markers drifted away from their locations on the map | Norman's mapping | 3 | Fixed marker positioning |
| 6 | The home location sat on top of a station marker and hid it | Gestalt figure–ground | 2 | Home location moved so both are visible |
| 7 | Changing the theme while a map was loading could stop the map from showing | Nielsen #1 | 3 | Map waits until its style has loaded before drawing layers |
| 8 | The tilted route overview did not always appear after planning | Feedback | 2 | Replaced with a single smooth camera move |
| 9 | The data shown was sample data, but this was not stated | Nielsen #1; honesty in design | 3 | "Sample data" and "Estimate" badges on every screen |

## 8. Implementation

The design was implemented as a MERN application.

| Layer | Technology |
|---|---|
| Database | MongoDB with Mongoose (Station, Vehicle and Trip models) |
| Server | Node.js and Express (REST API) |
| Client | React, React Router and Framer Motion (motion) |
| Maps | MapLibre GL with OpenFreeMap map tiles |
| Routing | OSRM road routing, with a straight-line estimate if it is unavailable |

The application supports creating, reading, updating and deleting stations, saving vehicle settings and saving trips. Instructions for running it are in [`README.md`](README.md).

### Team contribution

| Member | Responsibility |
|---|---|
| Baqar Rizvi | User research, requirement gathering and documentation |
| Saim Ali Ghafoor | Interface design, wireframes and interactive prototyping |
| S. M. Arham Abbas | Prototype implementation, testing and report preparation |

## 9. Limitations

- Station locations, prices and availability are fictional sample data.
- Range and charging times are estimates based on the figures the driver enters. Real range also depends on speed, air conditioning and traffic.
- The evaluation is an expert review by the project team. Following Nielsen's guidance, the next step is task-based usability testing with five EV drivers, followed by a revision of the design based on what they find.

## 10. Conclusion

Voltway turns several separate tasks into one simple workflow for EV drivers: checking range, finding a compatible charger and planning a trip. The design applies the course's principles throughout, especially visibility of system status, consistency, error prevention, recognition rather than recall and accessibility, and uses 3D depth and motion only where they help understanding. The result is a working prototype that answers the driver's main question directly: whether the trip is possible, and where to stop if it is not.

## 11. References

1. Nielsen, J. (1994). *10 Usability Heuristics for User Interface Design.* Nielsen Norman Group.
2. Shneiderman, B., Plaisant, C., Cohen, M., Jacobs, S., & Elmqvist, N. (2017). *Designing the User Interface* (6th ed.). Pearson.
3. Norman, D. (2013). *The Design of Everyday Things* (revised and expanded ed.). Basic Books.
4. Yablonski, J. (2020). *Laws of UX.* O'Reilly.
5. World Wide Web Consortium (2023). *Web Content Accessibility Guidelines (WCAG) 2.2.* https://www.w3.org/TR/WCAG22/
6. United Nations. *Sustainable Development Goals 7, 11 and 13.* https://sdgs.un.org/goals
7. HCI course lectures, Bahria University Karachi Campus, Fall 2026.
