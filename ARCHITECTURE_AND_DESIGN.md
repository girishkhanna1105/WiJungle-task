# Architecture and Design Documentation

This document addresses key open-ended architectural questions for TaskSphere, documenting the design principles, structural patterns, state boundaries, data modeling, and reusability strategies implemented.
---
## 1. Structuring for Scalability
### Architectural Strategy
To ensure the codebase scales effectively as the product grows in features and team size, we follow a **layered, feature-oriented modular architecture** rather than a flat, unstructured layout.

```mermaid
graph TD
  UI[UI Components / Pages / Layouts] --> Services[Services / API Layer]
  UI --> Contexts[Contexts / Shared State]
  Services --> Adapter[Axios Adapter / Local DB]
  Contexts --> Services
```

### Core Design Decisions for Scale:
1. **Directory Boundaries:** Code is split strictly by domain concern. Components are divided into `common` (UI-level primitives) and `board` (feature-specific layout widgets).
2. **Feature Encapsulation:** Feature logic (like Board loading or Activity Polling) is encapsulated inside pages or smart controllers, keeping layouts agnostic of specific page logic.
3. **Route-Based Lazy Loading (Future Proofing):** Routes are configured in a centralized router [App.jsx](/src/App.jsx). For production scaling, pages can be split into dynamic chunks using `React.lazy()` and `Suspense` without altering layout or view structures.
---
## 2. Managing Shared vs. Local State

State is categorized by its life cycle and scope to avoid "prop-drilling" and unnecessary re-renders.

```
┌────────────────────────────────────────────────────────┐
│ Global/Shared State (React Context API)                 │
│  - User Session (AuthContext)                          │
│  - Active Workspace / Board List (WorkspaceContext)    │
│  - System Notifications (ToastContext)                 │
└──────────────────────────┬─────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│ Local/Component State (useState / useRef)              │
│  - Modals Open/Close (TaskModal, DeleteModal)          │
│  - Form Input States (TaskTitle, SearchQuery)          │
│  - Loading states (createLoading, deleteLoading)       │
└────────────────────────────────────────────────────────┘
```

### Implementation Decisions:
1. **Shared State (Context API):** Used for values required by multiple disjoint components across the layout hierarchy:
   * `AuthContext` tracks the user session, enabling both the Protected Route guard and the profile card in the sidebar to render in sync.
   * `WorkspaceContext` manages active selections. Changing the workspace in the selector instantly re-renders the boards list and board columns without parent-child bindings.
2. **Local State (`useState` / `useRef`):** Components manage their own local states if the parent doesn't need to know about them. For example, form error states, modal open flags, and draft inputs in [TaskModal.jsx](/src/components/board/TaskModal.jsx) are fully local. Once the user clicks "Save", the finalized object is pushed to the service layer.

---

## 3. Organizing API Logic

API boundaries are decoupled from the UI. UI components **never** call the raw fetch/Axios library directly.

```
[UI Component] ──(calls helper)──> [Service Layer authApi] ──(HTTP client)──> [Axios instance api.js] ──> [API Server]
```

### Implementation Decisions:
1. **Centralized Client:** [api.js](/src/services/api.js) configures a base Axios instance with interceptors for headers injection (JWT Token verification) and standardized client-side error normalization.
2. **Domain-Specific Services:** API endpoints are abstracted into service modules:
   * [authApi.js](/src/services/authApi.js) (authentication endpoints)
   * [workspaceApi.js](/src/services/workspaceApi.js) (workspace endpoints)
   * [boardApi.js](/src/services/boardApi.js) (board details, public views, and activity logs)
   * [taskApi.js](/src/services/taskApi.js) (task CRUD operations)
3. **Mock Interceptability:** In this development phase, all operations are intercepted by a custom Axios adapter. To connect to a live backend in production, we simply swap or disable the mock adapter in `api.js`—no UI changes are required.

---

## 4. Modeling Data Structures

Data structures are modeled to maintain a **single source of truth** and avoid data duplication, which is critical for consistent state management.

### Entity Schemas:

#### Workspace
```json
{
  "id": "ws-1",
  "name": "Engineering Workspace",
  "boards": ["b-1", "b-2"]
}
```

#### Board
```json
{
  "id": "b-1",
  "workspaceId": "ws-1",
  "name": "Sprint Board (Q3)",
  "columns": [
    { "id": "todo", "title": "Todo", "taskIds": ["t-1", "t-2"] },
    { "id": "in_progress", "title": "In Progress", "taskIds": ["t-3"] }
  ]
}
```

#### Task
```json
{
  "id": "t-1",
  "title": "Implement DnD Kit",
  "description": "Integrate DnD Kit for card reordering.",
  "status": "todo",
  "createdAt": "2026-06-28T08:00:00Z",
  "updatedAt": "2026-06-28T09:00:00Z"
}
```

### Data Normalization:
* Tasks are stored in a flat list (`db.tasks`) rather than nested within columns or boards.
* Columns store only the ordered array of `taskIds`.
* **Dynamic Binding:** The board renders tasks by filtering the global task array (`tasks.filter(t => t.status === column.id)`). This guarantees that a task is always grouped in the column matching its `status` property, eliminating rendering category mismatches.

---

## 5. Ensuring Component Reusability

We prioritize **composition over configuration** to build a reusable, premium component kit.

### Implementation Decisions:
1. **Generic Primitives:** Components in `src/components/common` (like [Button](/src/components/common/Button.jsx), [Input](/src/components/common/Input.jsx), [Modal](/src/components/common/Modal.jsx)) are pure presentation blocks. They accept props for sizes, themes, loaders, icons, and error boundaries, but contain no API references.
2. **Prop Delegation:** Standard inputs and buttons delegate extra properties to native elements using spread operators (`{...props}`), allowing them to support custom accessibilities (`aria-*`) or form validation states.
3. **Separation of Concerns:** Smart components (like [Board.jsx](/src/components/board/Board.jsx)) coordinate drag-and-drop states, while layout components ([Column.jsx](/src/components/board/Column.jsx)) handle rendering lists. This keeps presentation code highly readable and isolated.
