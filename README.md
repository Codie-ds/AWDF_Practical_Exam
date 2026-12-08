<<<<<<< HEAD
# SwiftParcel — Task 1 (React Component Architecture)

A polished React + Vite frontend for the ITUE301 SwiftParcel practical examination.

## Prerequisites
- Node.js 18 or newer
- npm
- VS Code
- A modern browser

## Run the project
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (usually http://localhost:5173).

## Production build
```bash
npm run build
npm run preview
```

## Demo login
This is a Task 1 frontend demonstration; authentication and parcel data are local demo state, not connected to the Task 3 backend yet.

- Customer: `alex@example.com` / any non-empty password
- Agent: `agent@example.com` / any non-empty password

To sign out, use the logout icon in the navigation bar.

## Task 1 checklist
- [x] LoginPage, BookParcelPage, MyParcelsPage, AgentPanel
- [x] Reusable ParcelCard with trackingId, destinationCity, weightKg, serviceType, status, charge and onCancel props
- [x] Status colour map
- [x] EXPRESS tag only for express service
- [x] Cancel button only for booked parcels; calls onCancel(trackingId)
- [x] React Router routes: `/`, `/book`, `/my-parcels`, `/agent`
- [x] NavBar uses `NavLink` / `Link`, no full page reload
- [x] AuthContext holds customer, token, role, login() and logout()
- [x] ProtectedRoute redirects unauthenticated users to `/`
- [x] Agent route requires role `agent`
- [x] AgentPanel loaded with React.lazy + Suspense
- [x] Controlled booking form and render-derived estimate
- [x] Responsive layout and accessible form labels

## Charge rule
`charge = ₹50 + ₹20 × weightKg`; multiply by `1.5` for express and round to the nearest rupee.

Example: 2 kg express = (50 + 20 × 2) × 1.5 = ₹135.

## Important exam note
Task 2 will replace the local demo parcel data and demo login with the Express API. Keep ParcelCard presentational: it receives data and a callback and must not call the API itself.
=======
# AWDF_Practical_Exam
>>>>>>> 5ae7cede20f6815217b92263ca2c4ab688d418c5
