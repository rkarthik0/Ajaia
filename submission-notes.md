# Submission Notes

## What is working

- Document creation, rename, save, and reopen via the React frontend and Express backend.
- Rich text editing using `contentEditable` with Bold, Italic, Underline, Heading, ordered and unordered lists.
- Document persistence using JSON files in `server/data`.
- Simple sharing flow with seeded users `Alice` and `Bob`, including owned vs shared document lists.
- File upload attachments linked to a document, stored in `server/uploads` and served statically.
- End-to-end flow for creating a doc, editing text, saving, and reopening it.
- Automated tests covering backend API and frontend rendering.

## What is incomplete

- No real authentication; the app uses a mocked user switcher rather than login credentials.
- Sharing is a basic grant-by-user mechanism without revoke functionality or permissions beyond view/save.
- The editor uses browser `document.execCommand`, which is a legacy API and not a full-featured rich text engine.
- No version history or real-time collaboration indicators were implemented.

## What I would build next with another 2-4 hours

- Add a lightweight authentication mock or token-based user session so sharing feels more realistic.
- Improve the editor with a controlled rich text model and explicit formatting buttons that update state more predictably.
- Add document removal and share revoke actions.
- Create a document detail view showing share recipients and attachments clearly.
- Add a deployment script or GitHub Actions workflow for automated build/test and a live preview.

## The main user flow

1. Choose a seeded user from the dropdown (`Alice` or `Bob`).
2. Click `New document` to create a draft.
3. Edit the document title and body content in the editor.
4. Click `Save` to persist the document.
5. Use the `Share with` dropdown to grant the other user access.
6. Switch users to confirm the document appears under `Shared documents` for the recipient.
7. Upload an attachment to associate a file with the current document.

## What functionality works end to end

- Document creation through the frontend and persistence in the backend.
- Editing rich text content and saving it to disk.
- Loading saved documents after refresh or switching documents.
- Sharing a document to another seeded user with visible distinction between owned and shared docs.
- Uploading attachments and viewing them within the document UI.
- All local end-to-end flows with the mocked user model.

## What I intentionally deprioritized

- Enterprise-grade access control and permissions beyond a basic owner/shared model.
- Multi-user real-time collaboration and presence indicators.
- Full document export to formats like PDF or Markdown.
- A production-ready database; I chose JSON file persistence for speed and simplicity.
- A complete auth flow in favor of focusing on document state, sharing, and editor usability.

## Key implementation decisions

- Chose React + Vite for a fast frontend development experience and a simple editor UI.
- Used Express with local JSON files to keep persistence lightweight and easy to run locally.
- Added seeded users and a dropdown switcher rather than building a login system to keep scope reasonable.
- Used native browser rich text editing via `contentEditable` to provide format controls quickly.
- Implemented sharing as a `sharedWith` array on document objects so access checks stay simple.
- Added Jest + Babel so tests cover both server API behavior and client rendering.

## How AI supported my workflow

- I used the AI assistant to scaffold the full-stack repository structure and generate initial boilerplate.
- AI helped write the Express API routes, React editor UI, and sharing logic quickly.
- I validated and corrected AI-generated code by running local install, build, and test commands.
- I rejected or adjusted generated solutions when they were not aligned with the product scope, such as avoiding overly complex auth or real-time collaboration for this timeboxed assignment.
