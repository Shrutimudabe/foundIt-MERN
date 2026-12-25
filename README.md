# FoundIt – Smart Lost & Found Management Portal

A MERN stack application that helps people report, discover, and recover lost belongings through a centralized community-driven platform.

**Repository:** [FoundIt – GitHub](https://github.com/Shrutimudabe/foundIt-MERN)

---

## 1. Overview

Losing personal belongings in colleges, offices, and public spaces is a common problem. Often, information about lost and found items is scattered across notice boards, messaging groups, and informal communication channels.

**FoundIt** aims to simplify this process by providing a centralized platform where users can report lost or found items, search existing reports, discover potential matches, and submit ownership claims.

The application also provides a claim-review workflow that allows the person who reported a found item to review requests and, after approval, exchange contact information with the claimant.

## 2. Problem Statement

Traditional lost-and-found processes often lack:

- A centralized place to report lost and found items.
- An effective way to search through existing reports.
- A structured ownership verification and claim process.
- Visibility into the status of submitted reports and claims.
- A convenient way for the finder and rightful owner to connect.

FoundIt addresses these challenges through a single web application.

## 3. Key Features

### Authentication and User Management
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected routes for authenticated users.

### Lost and Found Reporting
- Create lost-item and found-item reports.
- Add item title, description, category, location, and date.
- Upload an optional item image.
- View individual item details.
- Manage and delete your own reports.

### Search and Discovery
- Browse available lost and found reports.
- Search and filter items.
- View item details and report information.
- Discover suggested matches for relevant lost and found reports.

### Smart Matching
FoundIt provides potential item matches by comparing relevant information such as:

- Item category.
- Description.
- Location.
- Date.

The application displays match suggestions with a score to help users identify potentially related reports.

*Match suggestions are intended to assist discovery and do not independently verify ownership.*

### Claim Management
- Submit a claim for a reported found item.
- Provide a claim message and supporting ownership information.
- View submitted claims.
- Allow the original reporter to review incoming claims.
- Approve or reject pending claims.

### Contact Exchange
- Contact details are made available after claim approval.
- The finder and approved claimant can view each other's name and email.
- Contact information is restricted to the parties involved in the approved claim.

### Personal Dashboard
- View your submitted reports.
- Track open reports.
- View claims received.
- Manage submitted claims.
- Review incoming claim requests.

---

## 4. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| UI | CSS, Lucide React |
| Routing | React Router |
| API Communication | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JSON Web Tokens (JWT) |
| Password Security | bcryptjs |
| File Uploads | Multer |
| Development Tools | VS Code, Code0, Git, GitHub |

---

## 5. Application Architecture

FoundIt follows a client-server architecture.

```text
                 USER
                   |
                   v
          React Frontend (Vite)
                   |
          React Router / Axios
                   |
             REST API Calls
                   |
                   v
          Node.js + Express
                   |
          Authentication Middleware
                   |
          Controllers / Business Logic
                   |
                   v
              Mongoose ODM
                   |
                   v
               MongoDB
```

### Architecture Explanation

**Frontend**
- Provides the user interface and application navigation.
- Handles forms, search, report creation, and dashboard interactions.
- Communicates with backend APIs using Axios.
- Sends JWT authentication tokens with protected requests.

**Backend**
- Exposes RESTful API endpoints.
- Handles authentication and authorization.
- Validates incoming data and processes business logic.
- Manages item reports, claims, and image uploads.

**Database**
- MongoDB stores user accounts, item reports, and claims.
- Mongoose models define schemas, relationships, and validation rules.

---

## 6. Project Structure

```text
foundit-mern/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       │   └── api.js
│       ├── App.jsx
│       └── main.jsx
│
├── server/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       └── server.js
│
├── .gitignore
├── package.json
└── README.md
```

*The structure above represents the main application organization. Refer to the repository for the complete source tree.*

---

## 7. Database Design

The application uses three primary MongoDB collections.

### User

Stores registered user information.

| Field | Description |
|---|---|
| name | User's name |
| email | Unique email address |
| password | Hashed password |
| role | User role |

### Item

Stores lost and found reports.

| Field | Description |
|---|---|
| type | Lost or found |
| title | Item name |
| description | Item description |
| category | Item category |
| location | Lost or found location |
| eventDate | Date of the incident |
| imageUrl | Uploaded image path |
| status | Open, claimed, or resolved |
| owner | Reference to the reporting user |

### Claim

Stores ownership claim requests.

| Field | Description |
|---|---|
| item | Reference to the found item |
| claimant | Reference to the user submitting the claim |
| message | Claim explanation |
| proof | Supporting ownership information |
| status | Pending, approved, or rejected |

---

## 8. API Overview

The backend exposes RESTful endpoints under the `/api` prefix.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Authenticate a user |
| GET | `/auth/me` | Retrieve authenticated user |
| GET | `/items` | Browse and search reports |
| GET | `/items/:id` | Retrieve an item |
| POST | `/items` | Create an item report |
| GET | `/items/mine` | Retrieve your reports |
| GET | `/items/:id/matches` | Retrieve potential matches |
| PUT | `/items/:id` | Update your report |
| DELETE | `/items/:id` | Delete your report |
| POST | `/claims/:itemId` | Submit a claim |
| GET | `/claims/mine` | Retrieve submitted and received claims |
| PATCH | `/claims/:id` | Review a claim |
| GET | `/claims/:id/contacts` | Retrieve approved claim contact details |

Protected endpoints require a valid JWT in the Authorization header:

`Authorization: Bearer <token>`

---

## 9. Installation and Setup

### Prerequisites

Make sure the following are installed:

- Node.js and npm
- MongoDB Community Server
- Git

### Step 1: Clone the repository

```bash
git clone https://github.com/Shrutimudabe/foundIt-MERN.git
cd foundit-mern
```

### Step 2: Install backend dependencies

```bash
cd server
npm install
```

### Step 3: Configure environment variables

Create a `.env` file inside the `server` directory.

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/foundit
JWT_SECRET=your_long_random_secret
```

Use a strong, private JWT secret. Never commit your actual `.env` file.

### Step 4: Start the backend

```bash
npm run dev
```

The backend should run at:

`http://localhost:5000`

### Step 5: Install frontend dependencies

Open another terminal:

```bash
cd client
npm install
```

### Step 6: Configure frontend API URL

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

### Step 7: Start the frontend

```bash
npm run dev
```

Open the Vite URL shown in your terminal, usually:

`http://localhost:5173`

---

## 10. Code0 Usage and Development Experience

As part of this assessment, I used the **Code0 VS Code extension** to support repository exploration, code analysis, and implementation improvements.

I treated Code0 as a development assistant rather than relying on generated code without review. I inspected the suggested changes, checked their compatibility with the existing architecture, and retained responsibility for understanding the implementation.

### Activity 1 – Repository Architecture Analysis

**What I used Code0 for:**
- Analyze the existing frontend and backend structure.
- Understand the React, Express, and MongoDB integration.
- Identify application models, API routes, and request flows.
- Understand how JWT authentication connects the frontend and backend.

**What I independently reviewed:**
- Project folder organization.
- User, Item, and Claim model relationships.
- API route responsibilities.
- Authentication flow between Axios and Express middleware.

**Outcome:** Developed a clearer understanding of the complete application architecture and its major data flows.

### Activity 2 – Backend Security and Code Audit

**What I used Code0 for:**
- Review the authentication and authorization implementation.
- Inspect password handling and JWT verification.
- Identify potential issues in claim management.
- Review ownership checks and item status transitions.

**What I independently reviewed:**
- Password field configuration and login comparison.
- JWT generation and verification flow.
- Claim ownership checks.
- Database indexes and duplicate-claim behavior.

**Outcome:** Identified security and business-logic improvements that could make the backend more reliable.

### Activity 3 – Centralized Password Hashing

**What I used Code0 for:**
- Refactor password hashing into the Mongoose User model.
- Introduce a pre-save hook.
- Hash passwords only when the password field is modified.
- Preserve password comparison during login.

**What I independently reviewed:**
- The bcrypt import and hashing implementation.
- The `isModified('password')` condition.
- The login flow using password comparison.
- The risk of hashing a password more than once.

**Outcome:** Improved the organization of password-handling logic by centralizing hashing at the model level.

### Development Approach

Throughout these activities, I used Code0 to accelerate exploration and implementation while reviewing the resulting changes against the existing codebase.

I focused on understanding why a change was necessary, how it affected related components, and whether it preserved the application's intended behavior.

---

## 11. Validation and Testing

The following areas should be checked during functional verification:

| Area | Verification scenario |
|---|---|
| Registration | Register with valid user details |
| Login | Authenticate with valid and invalid credentials |
| Authentication | Access protected endpoints with and without a token |
| Item reporting | Create lost and found reports |
| Search | Search and filter available reports |
| Image upload | Upload a supported image |
| Matching | Check suggestions for relevant reports |
| Claim submission | Submit a claim for a found item |
| Claim review | Approve or reject a pending claim |
| Contact exchange | Verify access after approval |
| Ownership | Verify users cannot modify another user's report |

**Testing note:** These are functional verification scenarios, not a claim that an automated test suite has been executed. Add the actual results of the checks you have performed before submission.

---



## 12. Future Enhancements

Potential improvements for future versions include:

- Email notifications for claim updates.
- More advanced item-matching techniques.
- Real-time notifications.
- Admin dashboard and moderation.
- Improved ownership verification.
- Automated backend and frontend testing.
- Cloud-based image storage.
- Deployment with production environment configuration.

---

## 13. What I Learned

Building FoundIt provided practical experience in:

- Designing and integrating a full-stack MERN application.
- Building REST APIs using Express.js.
- Modeling relationships using MongoDB and Mongoose.
- Implementing JWT authentication and password hashing.
- Handling file uploads.
- Designing claim workflows and ownership checks.
- Debugging frontend-backend integration issues.
- Using AI-assisted development tools while reviewing and understanding code changes.

---

## 14. Author

**Shruti Mudabe**

Information Technology Student

GitHub: [Shrutimudabe](https://github.com/Shrutimudabe)

---

## License

This project was developed as part of a Software Developer Intern take-home assessment for Frigga Cloud Labs.