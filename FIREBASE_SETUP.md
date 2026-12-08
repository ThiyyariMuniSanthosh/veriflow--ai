# VERIFLOW AI — Firebase setup for the upgrade branch

## What is connected in this upgrade
- Firebase Authentication (email/password) is the frontend sign-in provider.
- Firestore stores the signed-in user's profile in `users/{uid}`.
- Project create, list, read, update and delete operations use the `projects` Firestore collection.
- The existing verification engines and their workflows are not yet migrated in this first implementation pass. Those screens still call the existing API until the Cloud Functions migration is completed.

## 1. Configure the Firebase web app
1. Open Firebase Console and select the VERIFLOW project.
2. In Project settings, register or open the Web app.
3. Copy the web app configuration values.
4. In the `frontend` folder, create a file named `.env.local`.
5. Copy the keys from `frontend/.env.example` and paste your own values.
6. Do not commit `.env.local`, Firebase service-account JSON, or private keys.

## 2. Enable sign-in
In Firebase Console → Authentication → Sign-in method, enable **Email/Password**.

## 3. Create the Firestore database
In Firebase Console → Firestore Database, create the database in the project region you choose. Publish the repository's `firestore.rules` rules before testing. These rules isolate user-owned records.

## 4. Run the frontend
From the repository root:
```bash
cd frontend
npm ci
npm run build
npm run dev
```

## 5. Verify the Firebase path
- Register a test account.
- Confirm Authentication → Users shows the account.
- Confirm Firestore → `users` contains a document whose ID equals the Firebase Auth UID.
- Create a project in VERIFLOW.
- Confirm Firestore → `projects` contains that project with the same `user_id`.
- Refresh the browser and confirm the project still appears.
- Sign out and sign back in; confirm the project remains associated with that account.

## Current migration boundary
This branch removes the FastAPI dependency from the authentication and project CRUD paths. Verification execution, file uploads, assistant responses, reports and several detail screens still require the existing API. Do not remove the backend until those workflows have been migrated to Firebase Cloud Functions and Storage and have passed tests.
