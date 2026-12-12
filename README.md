# Tree Shop (Express + EJS + MongoDB)

## Run
1. Start MongoDB locally (default: `mongodb://127.0.0.1:27017`)
2. `npm install`
3. `npm start` → open http://localhost:3000

Database: `TreeShop` — Collection: `TreeCollection` (fields: `treename`, `description`, `image`).
Uploaded images are saved in `public/uploads/`, and their path is stored in `image`.

## Where each requirement is
| # | Requirement | File |
|---|---|---|
| 1 | Add tree (name, description, image) | `app.js` → `POST /add`, `models/Tree.js` |
| 2 | Header (TreeShop, About me) via include | `views/partials/header.ejs` |
| 3 | Footer (TreeShop, About me) via include | `views/partials/footer.ejs` |
| 4 | Show all trees | `app.js` → `renderHome()`, `views/index.ejs` table |
| 5 | Reset (clean all fields + preview) | `public/js/main.js` → reset handler |
| 6 | Validate Tree Name & Description required | `validateTree()` in `app.js` + `main.js` + schema |
| + | Edit / Delete, image preview, responsive UI | bonus UI/UX |
