# RescuePaw Firebase Setup Guide

This guide will help you set up the Firebase backend for the RescuePaw platform.

## 1. Create a Firebase Project
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Click **Add project** and name it `RescuePaw`.
3. (Optional) Enable Google Analytics.
4. Click **Create project**.

## 2. Enable Authentication
1. In the left menu, go to **Build > Authentication**.
2. Click **Get started**.
3. In the **Sign-in method** tab, enable **Email/Password** and **Google**.

## 3. Create a Firestore Database
1. Go to **Build > Firestore Database**.
2. Click **Create database**.
3. Choose **Start in production mode**.
4. Select a location near you.
5. Once created, go to the **Rules** tab and paste the contents of `firestore.rules`.

## 4. Set Up Cloud Storage
1. Go to **Build > Storage**.
2. Click **Get started**.
3. Choose **Start in production mode**.
4. Select a location.
5. In the **Rules** tab, ensure you have basic read/write rules (e.g., `allow read; allow write: if request.auth != null;`).

## 5. Get Your Configuration
1. Click the **Project Overview** gear icon > **Project settings**.
2. Under **Your apps**, click the **Web** icon (`</>`).
3. Register the app as `RescuePaw Web`.
4. Copy the `firebaseConfig` object.
5. Paste these values into your `firebase-applet-config.json` file.

---

## Starter Boilerplate (`src/firebase.ts`)

```typescript
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfig from '../firebase-applet-config.json';

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const storage = getStorage(app);

// Export app for other uses
export default app;
```

## Data Schema (Firestore)

### `users` Collection
- `uid`: string (Document ID)
- `email`: string
- `role`: 'user' | 'ngo' | 'admin'
- `name`: string
- `city`: string
- `state`: string

### `reports` Collection
- `id`: string (Document ID)
- `reporterId`: string (User UID)
- `animalType`: string
- `description`: string
- `imageUrl`: string
- `city`: string
- `state`: string
- `status`: 'pending' | 'claimed' | 'rescued' | 'adopted'
- `ngoId`: string (NGO UID, if claimed)
- `createdAt`: string (ISO 8601)

### `notifications` Collection
- `userId`: string (Recipient UID)
- `message`: string
- `type`: string
- `read`: boolean
- `createdAt`: string (ISO 8601)
