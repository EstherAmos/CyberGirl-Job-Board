# Cyber Girl

Cyber Girl is a responsive career platform connecting women in technology with international opportunities, flexible work, and career resources. It uses the existing React/Vite frontend and Express/Mongoose backend.

## Run locally

### 1. Configure MongoDB and the API

The backend reads `backend/.env`. Keep the existing MongoDB Atlas URI private and add the following settings:

```env
PORT=5000
MONGODB_URI=<your MongoDB connection string>
JWT_SECRET=<a random secret of at least 32 characters>
CLIENT_ORIGIN=http://localhost:5173
```

`backend/.env.example` shows the expected keys. Generate a strong JWT secret with Node:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Install and start the API:

```powershell
npm --prefix backend install
npm --prefix backend run dev
```

The API listens on port `5000` by default. `GET /api/health` reports whether it is connected to MongoDB.

### 2. Run the frontend

In another terminal, from the repository root:

```powershell
npm install
npm run dev
```

The frontend uses `http://localhost:5000/api` by default. Set `VITE_API_URL` if the API is hosted elsewhere.

### Tests and production build

```powershell
npm run build
npm --prefix backend test
```

## Platform features

- Public home, About, career resources, and searchable/filterable job board.
- Candidate and recruiter registration/sign-in with role-specific dashboards.
- Candidate profile preferences, recruiter discovery controls, saved roles, applications, profile views, and private CV/photo/video uploads.
- Recruiter company profile, job posting/management, candidate search, and application status updates.
- MongoDB persistence for accounts, jobs, applications, profile views, uploads, and newsletter subscriptions.
- Sample job listings and testimonials are explicitly labelled as illustrative; sample roles cannot accept applications.

## Privacy and file storage

Candidate profiles are discoverable to signed-in recruiters by default, as selected for this implementation; candidates can disable discovery in profile settings. Recruiters cannot see candidate contact details or CV files through candidate search.

Uploads are stored under `backend/uploads/` for local development and are served through authenticated API routes. This is not a production file-storage strategy: configure private object storage, access policies, backups, retention, and malware scanning before deployment. `backend/uploads/` and environment files are git-ignored.

The supplied `public/videos/16-10.mp4` clip is used as muted, looping motion in the homepage hero, with a still-image poster and a pause control. Respect for reduced-motion preferences disables autoplay. The video introduction centre does not yet include a separate example clip; place one in `public/videos/` and reference it there when available.

## Notes

- Set `CLIENT_ORIGIN` to the exact deployed frontend origin before hosting the API.
- Update the footer contact address if Cyber Girl adopts a different monitored inbox.
- Add official social-profile URLs when they are available; none were supplied, so the footer does not invent social accounts.
- Recruiter accounts and job posts are not independently verified; candidates should confirm role details with employers.
- The legacy landing-page components remain in `src/components/` for continuity; the platform routes are assembled in `src/App.jsx`.
