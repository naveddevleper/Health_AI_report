# Production Deployment Guide

This guide walks you through deploying the app to GitHub, Vercel, Railway, Supabase PostgreSQL, and Cloudinary step by step.

## 1. Push the code to GitHub
1. Create a new repository on GitHub.
2. Initialize Git in the project folder if needed:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```
3. Make sure the repository contains the app folders and deployment files.

## 2. Create the database in Supabase
1. Open Supabase and create a new project.
2. Go to Project Settings > Database.
3. Copy the connection string.
4. It will look like:
   ```text
   postgresql://postgres:<password>@db.<project-ref>.supabase.co:5432/postgres
   ```
5. Save this value because you will use it in Railway.

## 3. Deploy the backend to Railway
1. Sign in to Railway.
2. Click New Project > Deploy from GitHub repo.
3. Choose your GitHub repository.
4. Select the backend folder as the service root.
5. Set the build command:
   ```bash
   npm install
   npm run prisma:generate
   ```
6. Set the start command:
   ```bash
   npm start
   ```
7. Add the following environment variables:
   - PORT=4000
   - FRONTEND_URL=https://<your-vercel-domain>
   - DATABASE_URL=<your-supabase-connection-string>
   - JWT_SECRET=<generate-a-long-random-string>
   - JWT_EXPIRES_IN=7d
   - GOOGLE_CLIENT_ID=<your-google-client-id>
   - GOOGLE_CLIENT_SECRET=<your-google-client-secret>
   - CLOUDINARY_CLOUD_NAME=<your-cloudinary-cloud-name>
   - CLOUDINARY_API_KEY=<your-cloudinary-api-key>
   - CLOUDINARY_API_SECRET=<your-cloudinary-api-secret>
   - OPENAI_API_KEY=<your-openai-key>
8. Deploy the service.
9. After deployment, copy the Railway public URL.

## 4. Run Prisma migrations
1. In Railway, open the backend service.
2. Use the Railway shell or run the migration command from your local machine after setting DATABASE_URL.
3. Run:
   ```bash
   cd backend
   npm run prisma:migrate
   ```
4. If Railway supports it, run the same command in the service shell.

## 5. Deploy the frontend to Vercel
1. Sign in to Vercel.
2. Click New Project.
3. Import the GitHub repository.
4. Set the project root to the frontend folder.
5. Use these build settings:
   - Build command: npm run build
   - Output directory: dist
6. Add this environment variable:
   - VITE_API_URL=https://<your-railway-backend-url>/api
7. Deploy the project.
8. Copy the Vercel domain once deployment finishes.

## 6. Configure Cloudinary
1. Create a Cloudinary account.
2. Go to Dashboard and copy:
   - Cloud name
   - API key
   - API secret
3. Add those values to the Railway backend environment variables.
4. Uploads from the app will then be stored in Cloudinary.

## 7. Configure Google OAuth
1. Go to Google Cloud Console.
2. Create an OAuth client ID.
3. Add your Vercel frontend URL and Railway backend URL to the authorized redirect settings if needed.
4. Add the client ID and secret to Railway environment variables.

## 8. Enable HTTPS and custom domain
1. Vercel automatically provides HTTPS for its domains.
2. Railway also provides HTTPS for its generated domain.
3. If you want a custom domain:
   - Add it in Vercel for the frontend
   - Add it in Railway for the backend
   - Update DNS records to point to the providers

## 9. CI/CD with GitHub Actions
The repository already includes a workflow in [.github/workflows/ci.yml](../.github/workflows/ci.yml) that runs on pushes to main.

## 10. Health check and monitoring
- Backend health endpoint: https://<your-railway-url>/health
- Frontend URL: https://<your-vercel-url>
- Monitor logs in Railway and analytics in Vercel.

## 11. Final deployment checklist
- GitHub repo is connected and pushed
- Supabase database is created
- Railway backend is deployed and healthy
- Vercel frontend is deployed and reachable
- Cloudinary credentials are configured
- Google OAuth credentials are configured
- Prisma migrations are applied
