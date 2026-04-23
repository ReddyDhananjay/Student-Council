# Deploy on Render (Single Service)

This project can be hosted as one Node service (API + frontend).

## 1) Push code to GitHub
- Commit your latest changes.
- Push to your GitHub repository.

## 2) Create Render Web Service
- Go to Render Dashboard -> New -> Web Service.
- Connect your GitHub repo.
- Configure:
  - Runtime: Node
  - Build Command: npm install && npm run build
  - Start Command: npm run start:prod

## 3) Add environment variables
In Render service settings -> Environment:
- MONGO_URI = your MongoDB connection string
- JWT_SECRET = a strong random secret
- NODE_ENV = production

Notes:
- Do not set PORT manually. Render injects PORT automatically.

## 4) Deploy
- Click Create Web Service / Deploy.
- Wait until build and start succeed.

## 5) Open your URL
- Render gives you a URL like: https://your-service.onrender.com
- Frontend and backend are both served from the same domain.

## Troubleshooting
- If you get API auth errors, verify JWT_SECRET and MONGO_URI are set correctly.
- If frontend shows old code, trigger a manual redeploy after pushing latest commit.
- If build fails, check logs for missing dependencies and rerun with latest package-lock committed.
