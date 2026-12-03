# Deployment

```mermaid
flowchart LR
  Browser["Tester's browser"] -->|"https://plateup.onrender.com"| Render
  subgraph Render["Render (free web service)"]
    Nest["NestJS: /api/... + built Angular app"]
  end
  Nest -->|"DATABASE_URL (PostgreSQL)"| DB[("Supabase PostgreSQL")]
  Browser -->|"sign-in"| Auth["Supabase Auth"]
  GitHub["GitHub main branch"] -->|"CI passes → auto-deploy"| Render
```

| Service        | Plan                               | Limits from the free tiers                                                                                                                                          |
| -------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Render         | Free web service (0.1 CPU, 512 MB) | Sleeps after 15 minutes with no visitors; the next visit takes up to about a minute to wake it. 750 free hours per month (more than one service running all month). |
| Supabase       | Free project (500 MB database)     | Pauses after about a week without database activity; it emails the owner first, and a paused project is restored from the dashboard. Data is kept while paused.     |
| GitHub Actions | Free for public repositories       | None.                                                                                                                                                               |

Render's own free PostgreSQL is **not** used: it is deleted 30 days after creation. The app stores no files on Render's disk (photos are stored in the database), so nothing is lost when Render restarts the service.

## One-time setup

### 1. Create the Supabase project

1. Make a new supabase project.
2. Name it `plateup`, set a **database password**, and choose the region (West Oregon). This region should match the region used in the Render deployment.
3. Click **Connect** at the top of the project page, choose the **Session pooler** connection string, and copy it. It looks like:
   `postgresql://postgres.<project-ref>:[YOUR-PASSWORD]@aws-0-us-east-1.pooler.supabase.com:5432/postgres`
   Use the session pooler, not the "Direct connection": the direct one needs IPv6, which Render's free tier does not offer.
4. Replace `[YOUR-PASSWORD]` with the database password you configured. After that, this will be Render's `DATABASE_URL` environment variable.
5. Go to Project Settings, then API Keys. The default publishable key will be Render's `SUPABASE_ANON_KEY` environment variable
6. Go to Project Settings, Data API integration. The API URL will be Render's `SUPABASE_URL` environment variable

The app creates its table (`entity_records`) on first start. No SQL needs to be run by hand.

### 2. Create the Render service

1. Sign up at <https://render.com> with **GitHub**.
2. Create a new Web Service under the Github repository. Language should be Node.
3. Region should match the Supabase region.
4. Build command: `npm ci --include=dev && npm run build`
5. Start command: `npm start`
6. Fill in the 3 environment variables that were found during Supabase creation: `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`.

### Current Status

- Live at: `https://plateup-xpsh.onrender.com`
  - Checkhealth: `https://plateup-xpsh.onrender.com/api/health`
- Auto-deploy is turned off to save minutes. Must be manually deployed on the Render website.
