# ⚡ SkillVerse v2.0 — University Skill Sharing Platform
### B.Tech Final Year Project | MERN Stack | MVC Architecture

---

## 📁 Complete Folder Structure

```
skillverse/
├── app.js                          ← Entry point
├── package.json
├── render.yaml                     ← Render deployment
├── .env.example
├── .gitignore
│
├── models/                         ← MongoDB Schemas
│   ├── User.js                     ← Core user (skills, connections, experience)
│   ├── Post.js                     ← Feed posts (likes, comments, tags)
│   ├── Message.js                  ← One-to-one chat
│   ├── Project.js                  ← Team projects (join requests, mentor)
│   ├── SkillRequest.js             ← Skill exchange/swap system
│   ├── Opportunity.js              ← Faculty job board
│   └── Notification.js            ← Notification system
│
├── controllers/                    ← Business Logic
│   ├── authController.js
│   ├── profileController.js
│   ├── feedController.js
│   ├── connectionController.js
│   ├── messageController.js
│   ├── projectController.js
│   ├── skillController.js
│   ├── facultyController.js
│   └── notificationController.js
│
├── routes/
│   ├── authRoutes.js
│   ├── profileRoutes.js
│   ├── feedRoutes.js
│   ├── connectionRoutes.js
│   ├── messageRoutes.js
│   ├── projectRoutes.js
│   ├── skillRoutes.js
│   ├── facultyRoutes.js
│   └── notificationRoutes.js
│
├── middleware/
│   ├── authMiddleware.js           ← isAuthenticated, isFaculty, isGuest
│   ├── uploadMiddleware.js         ← Multer file upload
│   └── notifyHelper.js            ← Reusable notification creator
│
├── views/
│   ├── layout.ejs                  ← Master layout
│   ├── error.ejs
│   ├── partials/
│   │   ├── header.ejs              ← Nav with notification bell
│   │   └── footer.ejs
│   ├── auth/                       ← Login, Register
│   ├── feed/                       ← Activity feed
│   ├── profile/                    ← View, Edit, Search
│   ├── connections/                ← Network, requests
│   ├── messages/                   ← Inbox, Conversation
│   ├── projects/                   ← List, Create, Details
│   ├── skills/                     ← Exchange board
│   ├── faculty/                    ← Dashboard, Opportunities
│   └── notifications/              ← Notification center
│
└── public/
    ├── css/style.css               ← Complete stylesheet
    ├── js/main.js                  ← Client-side JS
    ├── images/                     ← Add defaults here
    └── uploads/                    ← Auto-created on first run
```

---

## 🚀 Local Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```
Edit `.env`:
```
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/skillverse
SESSION_SECRET=any_long_random_string_here
NODE_ENV=development
PORT=3000
```

### 3. Add Placeholder Images
Place these in `public/images/`:
- `default-avatar.png` — fallback avatar
- `default-cover.jpg` — fallback cover photo

### 4. Run
```bash
npm run dev    # development (auto-reload)
npm start      # production
```

Visit: `http://localhost:3000`

---

## 🗄️ MongoDB Atlas Setup

1. Create free account at https://mongodb.com/atlas
2. **Create Cluster** → Free M0 tier
3. **Database Access** → Add user with password
4. **Network Access** → Allow `0.0.0.0/0` (for deployment)
5. **Connect** → Drivers → Copy connection string
6. Replace `<password>` and add `/skillverse` before `?`

---

## 🚀 Render Deployment

1. Push to GitHub (ensure `.env` is in `.gitignore`)
2. Render.com → **New Web Service** → Connect GitHub repo
3. Settings:
   - Build: `npm install`
   - Start: `npm start`
   - Runtime: Node
4. **Environment Variables** → Add `MONGO_URI` and `SESSION_SECRET`
5. Deploy → Live in ~3 minutes!

---

## ✨ Feature Checklist

### Auth
- [x] Register (student/faculty)
- [x] Login / Logout
- [x] Session-based auth
- [x] Role-based access (student vs faculty)
- [x] Protected routes

### Profile
- [x] Profile picture + cover upload (Multer)
- [x] Bio, headline, university, location
- [x] Skills with level (beginner/intermediate/advanced)
- [x] Skill endorsements with notifications
- [x] Experience section
- [x] Achievements (certifications, awards, hackathons, internships)
- [x] Social links (GitHub, LinkedIn, Portfolio)
- [x] Interests/Tags
- [x] Search by name, skill, university

### Networking
- [x] Send/Accept/Reject connection requests
- [x] Mutual connections count
- [x] My network view

### Feed
- [x] Create posts with tags
- [x] Like/Unlike with notifications
- [x] Comments with notifications
- [x] Delete own posts
- [x] People to connect suggestions

### Messaging
- [x] One-to-one chat
- [x] Inbox with unread count
- [x] Message read tracking

### 🔄 Skill Exchange (Unique Feature)
- [x] Post skill exchange offers (I teach X, I want to learn Y)
- [x] Browse exchange board
- [x] Respond to offers
- [x] Accept/match responses
- [x] Notification on match

### Projects
- [x] Create projects with required skills, team size
- [x] Browse/filter by skill and status
- [x] Request to join with message
- [x] Accept/reject join requests
- [x] Update project status (open/in-progress/completed)
- [x] GitHub & demo links
- [x] Faculty can mentor projects

### Faculty
- [x] Faculty-only dashboard
- [x] Post opportunities (internship, research, hackathon, scholarship)
- [x] View all students + mentor them
- [x] All students notified of new opportunities

### Notifications
- [x] Connection request/accept
- [x] Post like/comment
- [x] Skill endorsement
- [x] Project join request/accept
- [x] Skill exchange response/match
- [x] New opportunity
- [x] Live unread count in navbar

---

## 🏗️ Architecture (Viva Explanation)

### MVC Pattern

**Model** — `models/` — Mongoose schemas defining data structure and relationships. MongoDB stores data in documents (flexible JSON-like format).

**View** — `views/` — EJS templates that render HTML dynamically. They receive data from controllers and produce the HTML the browser sees.

**Controller** — `controllers/` — Contains all business logic. Receives HTTP requests via routes, talks to models, and renders views.

**Routes** — `routes/` — Maps URL patterns to controller functions. Acts as the URL directory of the app.

**Middleware** — `middleware/` — Functions that run between receiving a request and sending a response. Used for auth checks, file uploads, and notification helpers.

### Request Flow
```
Browser → Route → Middleware → Controller → Model → Database
                                    ↓
                               View (EJS) ← Controller
```

### Why MongoDB?
- Schema-flexible: great for evolving requirements
- Stores nested objects (skills array inside user)
- Mongoose adds type checking and validation
- ObjectId references link documents (like foreign keys)

### Why Sessions (not JWT)?
- Simpler for server-rendered apps (EJS)
- Sessions stored in MongoDB via connect-mongo
- Automatic expiry management
- No client-side token management needed

---

## 🔒 Security Measures

| Mechanism | Implementation |
|-----------|---------------|
| Password hashing | bcryptjs (salt rounds: 10) |
| Session security | httpOnly + secure cookie, MongoDB store |
| XSS prevention | xss-clean sanitizes all inputs |
| Route protection | authMiddleware.isAuthenticated on all private routes |
| Role-based access | isFaculty middleware on faculty routes |
| Method override | PUT/DELETE from HTML forms via ?_method= |

---

## 📊 Database Relationships

```
User ──────────── Post (author)
User ──────────── Message (sender/receiver)
User ──────────── SkillRequest (requester/responses)
User ──────────── Notification (recipient/sender)
User ──────────── User (connections array)
Project ────────── User (createdBy, teamMembers)
Opportunity ────── User (postedBy, applicants)
```

---

## 🗺️ URL Route Map

| Route | Page |
|-------|------|
| GET /register | Register form |
| GET /login | Login form |
| GET /feed | Activity feed |
| GET /profile/:id | View profile |
| GET /profile/:id/edit | Edit profile |
| GET /profile/search?q= | Search users |
| GET /connections | My network |
| GET /messages | Inbox |
| GET /messages/:userId | Chat |
| GET /projects | Browse projects |
| GET /projects/new | Create project |
| GET /projects/:id | Project details |
| GET /skills/exchange | Skill exchange board |
| GET /faculty/opportunities | Opportunities board |
| GET /faculty/dashboard | Faculty dashboard (faculty only) |
| GET /notifications | Notification center |
