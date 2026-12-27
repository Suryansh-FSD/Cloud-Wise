# CloudWise release guide

## First run

Use Node 24 and npm. Work from the directory containing package.json. Keep the original repository and its Git history. Copy these sources over a clean branch, including .env.example and .gitignore. Remove the old vitest.config.ts if it remains because the config now ends in .mts. Keep your own .env.local out of Git.

Run npm ci and npm run dev. Simulate a workload before setting up an account. For a local production check run npm run build followed by npm run start.

## Connect a fresh Supabase project

1. Use an approved free project. Stop if asked for a payment card. This migration is for a fresh database and does not transfer existing Neon records.
2. In the SQL editor run supabase/migrations/001_cloudwise.sql once as postgres. It adds a private schema, a restricted role and owner and share policies. Do not expose the cloudwise schema via the Data API. Do not substitute a schema push for the migration.
3. Copy .env.example to .env.local. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY from that project's settings. Set DATABASE_URL to the transaction pooler URI for the postgres user. Encode special characters in its password. This privileged connection string belongs only on the server. No service-role key is needed. Set ABES_ROLL_NO and fill in the README manually.
4. Enable email/password authentication. Add http://localhost:3000/account to the Auth redirect allow list and configure the exact HTTPS production /account URL after deployment. Set the Site URL accordingly. Open confirmation and recovery links in the same browser. For a recovery session use the new password form.
5. Restart after changing local variables. Rebuild after changing public variables. Check /health for database status connected. Verify the account flow separately. The health probe checks table access only.

## Verify before submission

- Create two test accounts in distinct browser profiles. Save a workload with A, reload and rename it. B should see an empty library and should be unable to read the private URL. Create a link with Share and Copy link. Open it signed out. It should allow viewing and PDF export only. Revoke it and reload the shared URL to check denial. Copies previously downloaded cannot be revoked.
- Save a second workload and compare it. Delete a test scenario. Test password recovery and sign-out. Do not include test passwords in Git or screenshots.
- Leave HUGGINGFACE_API_TOKEN empty to keep descriptions local to your app. The optional external integration has not been verified. Do not send private information.
- Run npm run typecheck, npm run lint, npm test and npm run build. The PGlite test executes the SQL policies locally with a minimal auth.users fixture. It does not exercise hosted Supabase sessions.
- Use your own GitHub repository. Import the Next.js app on Vercel Hobby with the same environment variables. Confirm the deployed /health roll number and SHA against the submitted commit. Check the live site each day for seven days and follow the ABES deadline rules. Complete the README, AI declaration and video links. Verify free-plan status before making the declaration.
