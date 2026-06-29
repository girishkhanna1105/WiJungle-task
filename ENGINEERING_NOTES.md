# Engineering Notes - TaskSphere

## Overall Architecture
TaskSphere is a standard React single-page application built on top of Vite and Tailwind CSS. The architecture separates the UI Layer, API/Service Layer, and State Management Layer.
* **UI Layer:** Pure functional components rendering semantic HTML.
* **State Management:** Handled by native React Contexts (`AuthContext`, `WorkspaceContext`, `ToastContext`).
* **API/Service Layer:** Intercepted Axios requests configured with a mock adapter that operates over a persistent JSON-like store in `localStorage`.

---

## Folder Structure
```
src/
├── assets/         # SVG/Image assets
├── components/     # UI components
│   ├── common/     # Reusable components (Button, Modal, Input, Toast)
│   └── board/      # Domain elements (Board, Column, TaskCard, ActivityFeed)
├── contexts/       # React Context Providers
├── layouts/        # Page layout frameworks (Dashboard, Public Layout)
├── pages/          # Complete views (Login, Board, PublicBoard, NotFound)
├── services/       # Centralized API logic (api, authApi, taskApi, boardApi)
├── mock/           # Mock data and adapter helpers
├── utils/          # Standard utility helpers (time.js)
├── routes/         # Router guards (ProtectedRoute.jsx)
└── styles/         # Global Tailwind directives
```

---

## State Management Approach
We use the **React Context API** as the single source of truth for:
1. **Auth Session:** Manages JWT tokens, user avatars, credentials verification, and login storage.
2. **Workspace & Board Selection:** Syncs active boards/workspaces, handles switching, and resets board status correctly on changes.
3. **Toasts:** Enables global triggerable alert notifications.

---

## Mock API Strategy
Instead of starting a background Node.js server or spinning up JSON Server (which increases environment complexity), we implemented a **Custom Axios Adapter** in `src/services/api.js`.
* All API calls (`api.post`, `api.patch`, etc.) route through the adapter, which simulates network latency (300-600ms) and responds with HTTP status codes (200, 201, 400, 404, 500).
* Under the hood, this adapter updates an in-memory database stored inside the browser's `localStorage` so data is fully persistent.

---

## Drag-and-Drop Implementation
We use `@dnd-kit/core` and `@dnd-kit/sortable` for the drag-and-drop system.
* **Optimistic UI:** When a card is dragged, we immediately move the card and modify the React state in `Board.jsx`.
* **Rollback:** A copy of the previous state is snapshot. If the PATCH request to `taskApi.updateTask` fails, we automatically restore the previous state and trigger a red warning Toast notification.
* **Validation:** We ignore no-op drag events and ensure destination and source columns exist before shifting arrays.

---

## Reusable Component Strategy
Components in `src/components/common` are built to be highly generic and customizable:
* **Buttons & Inputs:** Accept customizable size, loading, state-indicator variations, validation messages, and Lucide icons.
* **Loader:** Provides both a standard spinner and skeleton card/board views for a premium look.

---

## Trade-Offs and Assumptions
* **In-Memory database:** Stored inside the browser's `localStorage`. This avoids requiring a backend server but means workspaces are local to the current browser profile.
* **Polling Simulation:** We simulate a multi-user environment by randomly triggering events every 12 seconds in the Activity Feed, simulating movements and task updates by other members.

---

## Key Refinements & Bug Fixes

### 1. Dynamic Task Grouping (Category Sync)
Instead of relying strictly on index arrays inside columns which can get out of sync with task metadata during background moves, the board now groups cards dynamically:
```javascript
const columnTasks = tasks.filter(t => t.status === column.id);
```
This guarantees that tasks are always rendered in the column matching their category status badge, preventing any UI mismatches.

### 2. Silent Background Synchronization
Background activity simulation updates the database in the background and fires a custom `board-updated` event. The Board page listens to this event and performs a **silent reload** in the background, bypassing layout skeleton indicators. This lets tasks move to new columns smoothly in real-time without screen flickering.

### 3. Styled Popup Dialogs
To maintain high visual quality, native browser `prompt()` prompts are completely replaced by custom styled dialog wrappers utilizing our generic `<Modal>` and `<Input>` components. Users can create workspaces and boards with real-time field validation, placeholders, and error boundaries.
