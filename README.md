# VideoTube Backend

A scalable backend API built with Node.js, Express.js, MongoDB, and Mongoose, inspired by YouTube.

## Features

- JWT Authentication & Authorization
- User Registration & Login
- Refresh & Access Token Management
- Video Uploads with Cloudinary
- Channel Subscriptions
- Likes (Videos, Comments, Tweets)
- Comments System
- Playlists Management
- Tweets
- User Dashboard & Channel Statistics
- Watch History
- Pagination & Aggregation Pipelines

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- Cloudinary
- Multer

## Environment Variables

Create a `.env` file:

```env
PORT=
MONGODB_URI=

ACCESS_TOKEN_SECRET=
ACCESS_TOKEN_EXPIRY=

REFRESH_TOKEN_SECRET=
REFRESH_TOKEN_EXPIRY=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

CORS_ORIGIN=
```

## Installation

```bash
git clone <repository-url>
cd project
npm install
```

## Run Locally

```bash
npm run dev
```

## API Modules

- Authentication
- Users
- Videos
- Comments
- Likes
- Playlists
- Subscriptions
- Tweets
- Dashboard
- Health Check

## Project Structure

```text
src/
├── controllers/
├── models/
├── routes/
├── middlewares/
├── utils/
├── db/
└── app.js
```
