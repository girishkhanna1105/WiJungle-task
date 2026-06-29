# TaskSphere - Multi-Workspace Task Board with Shareable Views
Project Link :https://wi-jungle-task.vercel.app/
A multi-workspace Kanban board with dynamic animations, robust drag-and-drop reordering, interactive real-time activity updates, form validation, and read-only shareable links.

## Tech Stack
* **Core:** React (JSX), Vite
* **Styling:** Tailwind CSS (v4)
* **Routing:** React Router DOM (v6)
* **State Management:** React Context API (Auth, Workspaces, Toasts)
* **Drag-and-Drop:** DnD Kit
* **HTTP Client:** Axios (configured with mock data adapter)
* **Icons:** Lucide React
---
## Getting Started
### Prerequisites
* [Node.js](https://nodejs.org/) (v16 or higher)
* [npm](https://www.npmjs.com/)

### Installation
1. Install dependencies:
   ```bash
   npm install
   ```
2. Run the development server:
   ```bash
   npm run dev
   ```
3. Open your browser and navigate to `http://localhost:5173` (or the port specified in terminal).

### Credentials
For logging in, use:
* **Email:** `admin@example.com`
* **Password:** `password123`

---

## Key Features
1. **Multi-Workspace Support:** Switch between workspaces via the dropdown select menu. Active boards reload instantly.
2. **Drag and Drop:** Reorder tasks inside columns or drag them between columns.
3. **Optimistic Updates & Rollback:** The UI updates instantly when a task is dragged. If the API fails, it automatically rolls back and alerts the user.
4. **Real-time Activity Log:** The activity panel polls/simulates events every 12 seconds with relative timestamps.
5. **Read-only Shareable Views:** Copy shareable public link with `/public/board/:id` which requires no authentication.
6. **Robust Validation:** Form field checks, sanitization, whitespace trim, double-click submission prevention.
