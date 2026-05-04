# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## Razorpay Express server integration

This project includes an Express server endpoint for secure Razorpay order creation and signature verification.

1. Copy values from .env.server.example into your local .env file.
2. Set Razorpay credentials on server variables:
	- RAZORPAY_KEY_ID
	- RAZORPAY_KEY_SECRET
3. Set Vite client variables:
	- VITE_RAZORPAY_KEY_ID
	- VITE_RAZORPAY_CREATE_ORDER_API
	- VITE_RAZORPAY_VERIFY_PAYMENT_API

Run frontend and backend in separate terminals:

```sh
npm run dev
```

```sh
npm run dev:server
```

Available backend routes:

- POST /api/razorpay
- POST /api/razorpay/verify
- POST /api/razorpay/verify-payment
- GET /api/razorpay/key
- GET /health

## Cloudflare R2 object storage

File uploads in the admission form use S3-compatible Cloudflare R2 configuration from Vite env values.

Set these variables in your .env file:

- S3_ACCESS_KEY_ID
- S3_SECRET_ACCESS_KEY
- S3_BUCKET_NAME
- S3_ENDPOINT (example: https://<account_id>.r2.cloudflarestorage.com)
- S3_REGION (use auto for R2)
- S3_PUBLIC_BASE_URL (public URL base for viewing uploaded files)
- S3_FORCE_PATH_STYLE (recommended: true for R2)

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
