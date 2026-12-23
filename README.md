
# FoundIt — MERN Lost & Found Portal

A small full-stack application for reporting lost/found belongings, discovering community reports, suggesting potential matches, and managing ownership claims.

## Stack
- MongoDB + Mongoose
- Express.js + Node.js
- React + Vite
- JWT authentication, bcrypt password hashing, Multer image uploads

## Requirements
- Node.js 18+
- MongoDB running locally or a MongoDB Atlas connection string

## Run locally

1. Open a terminal in `server`:
   ```bash
   npm install
   copy .env.example .env # Windows CMD; on PowerShell use Copy-Item
   ```
2. Update `server/.env` with a strong `JWT_SECRET` and your MongoDB URI.
3. Start backend: `npm run dev` (API at http://localhost:5000).
4. In a second terminal:
   ```bash
   cd client
   npm install
   npm run dev
   ```
5. Open http://localhost:5173.

## Main workflows
1. Register and log in.
2. Publish a lost or found report (image optional).
3. Search and filter public reports.
4. Review your reports on the dashboard.
5. A user can submit a claim on a found item through `POST /api/claims/:itemId`.
6. The owner reviews incoming claims through `PATCH /api/claims/:claimId` with `{ "status": "approved" }` or `{ "status": "rejected" }`.

## API overview

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Login and receive JWT |
| GET | `/api/auth/me` | Yes | Current user |
| GET | `/api/items` | No | List/search/filter reports |
| GET | `/api/items/:id` | No | Get one report |
| POST | `/api/items` | Yes | Create report; multipart image optional |
| PUT | `/api/items/:id` | Yes | Edit own report |
| DELETE | `/api/items/:id` | Yes | Delete own report and its claims |
| GET | `/api/items/mine` | Yes | Current user's reports |
| GET | `/api/items/:id/matches` | Yes | Potential opposite-type matches |
| POST | `/api/claims/:itemId` | Yes | Claim a found item |
| GET | `/api/claims/mine` | Yes | Submitted and received claims |
| PATCH | `/api/claims/:id` | Yes | Approve/reject a claim as item owner |
| GET | `/api/health` | No | Health check |

## Matching logic
Matching is a deterministic heuristic, not AI. It requires opposite report types and the same category, then scores keyword overlap (Jaccard similarity), location similarity, and date proximity. The score is capped at 100 and only the best ten candidates scoring at least 35 are returned.

## Validation and safeguards
- Required fields and enum constraints are validated by Mongoose.
- API validates credentials and minimum password length.
- Passwords are hashed with bcrypt; protected endpoints use JWT.
- Users can only edit/delete their own reports; only a report owner can review claims.
- Image upload allows JPEG, PNG and WebP, maximum 3 MB.
- API has centralized error handling, Helmet, CORS and rate limiting.

## Manual test checklist
- [ ] Register with valid details; try duplicate email and short password.
- [ ] Log in with correct and incorrect credentials.
- [ ] Create lost and found reports; try missing title/description/location.
- [ ] Upload a valid image and verify it loads from `/uploads/...`.
- [ ] Search by title/description/location and filter by type/category.
- [ ] Confirm a report remains after restarting the API.
- [ ] Confirm a user cannot edit/delete another user's report.
- [ ] Submit a claim for a found item; try duplicate claim and own item.
- [ ] Approve a claim and confirm the item becomes resolved.
- [ ] Try invalid IDs and missing JWT token.

## Known limitations / next improvements
- The first UI version supports listing, reporting and dashboard review. The initial version includes an item detail screen, heuristic match suggestions, claim submission, and claim review.
- Images are stored on local disk; production should use object storage (e.g. S3/Cloudinary) and clean up orphaned files.
- JWT is stored in localStorage for assessment simplicity; production should consider secure, httpOnly cookies and CSRF protections.
- No email notifications, automated tests, moderation, pagination controls, or deployment pipeline yet.
- Matching is heuristic and may return false positives; users must verify ownership manually.
=======
# foundIt-MERN
>>>>>>> 9c9f817b7928e9da295a9188179867dd7ad01f82
