# SE 3355 Midterm Project — Your Favourite Movie/Game/Series Wiki

Build an interactive wiki for a film, game, or TV series universe, collection, or theme. Visitors should be able to explore categories, find entries, and open individual entries for more information. The project demonstrates React frontend development and JSON data retrieval from a public web API.

## What the wiki must do

- **Home page** — Briefly introduce the chosen theme and link to the main sections. Provide a navigation bar for moving between Home and the main sections.
- **At least three listing pages** — Display multiple entries on each page in a grid or list, with a title or name and relevant summary information. Include pagination or “Load more” if the API supports it or returns many items.
- **Detail page** — Open a selected entry in a dedicated view via a dynamic URL such as `/characters/:id`. Show more information than the listing provides, using fields relevant to the entry type.
- **Search or filtering** — Implement at least one text search or filter. Update the displayed results in response to user input.

## How it must be built

- **React** — Implement all frontend views and interactions in React. Use Vite, Create React App, or another React build tool. Use function components, hooks such as `useState` and `useEffect` for data fetching and state management, and props to pass data and callbacks.
- **Public API** — Use at least one relevant public web API as the main data source. Retrieve JSON with `fetch` or an equivalent library such as Axios. Populate both listing and detail pages from actual API responses. Keep hard-coded mock data out of the main content. Show loading states and handle request errors with visible feedback.
- **Routing and styling** — Use a client-side routing library such as React Router. Style the interface with Tailwind CSS throughout. Use Tailwind utilities for UI styling and reserve any CSS entry file for Tailwind setup. Keep colors, typography, and spacing consistent across pages and make the layout usable on different screen sizes. Avoid fully pre-built templates.
- **Code organization** — Separate API logic, pages, reusable UI components, and layout components. A structure such as `src/services/`, `src/pages/`, and `src/components/` is suitable. Avoid deep nesting and tight coupling. Use clear names and comments where helpful.

## Submission

Submit the deployed application URL and code repository URL by 29 November 2026 at 23:59. The submitted code must be your own work and you must understand it. Cite any external code you adapt.
