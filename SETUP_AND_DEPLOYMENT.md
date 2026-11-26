# ROBUX BD — Setup, Security & Deployment Guide

## 1. Firebase Authentication Providers
By default, AI Studio provisions **Google Sign-In**. Because **ROBUX BD** also supports **Email & Password Login, Registration, Email Verification, and Password Reset**, enable Email/Password in the Firebase Console:
1. Open [Firebase Console](https://console.firebase.google.com/project/southern-truth-nxctm/authentication/providers).
2. Click **Add new provider** -> **Email/Password**.
3. Toggle **Enable** (leave Passwordless disabled unless desired) and click **Save**.
4. In **Authentication -> Settings -> Authorized domains**, verify your hosting domain is listed.

## 2. First Admin Account Setup (Secure Bootstrap)
Never hardcode admin passwords or allow self-registration as an admin:
1. The bootstrapped primary admin email is configured via your workspace identity (`dnshow53@gmail.com`) inside `firestore.rules` and `storage.rules` (enforcing `request.auth.token.email_verified == true`).
2. Sign in at `/admin` or `/login` using **Google Sign-In** with `dnshow53@gmail.com`.
3. On first admin sign-in, your `users/{uid}` document is initialized with `role: "admin"`, and the Admin Dashboard allows you to seed or manage the catalog, promote/demote other users, verify payments, and customize the entire storefront.

## 3. Firebase Storage Setup (Product & Payment Screenshot Uploads)
1. Open [Firebase Storage](https://console.firebase.google.com/project/southern-truth-nxctm/storage) and click **Get Started** if not yet initialized.
2. Deploy `storage.rules` using Firebase CLI:
   ```bash
   firebase deploy --only storage
   ```

## 4. Cloud Functions & Hosting Deployment
> Note: Deploying Cloud Functions requires upgrading the Firebase project to the Blaze (pay-as-you-go) plan.
1. Install Firebase CLI globally: `npm install -g firebase-tools`
2. Authenticate and select project:
   ```bash
   firebase login
   firebase use southern-truth-nxctm
   ```
3. Build frontend & functions:
   ```bash
   npm run build
   cd functions && npm install && npm run build && cd ..
   ```
4. Deploy Firestore rules, Storage rules, Hosting, and Functions:
   ```bash
   firebase deploy
   ```
