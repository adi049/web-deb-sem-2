# DJ SHAGGY website update

This source update adds:

- Admin → Settings → Payment & QR: enable/disable UPI and Bank Transfer; edit account holder, bank name, account number, IFSC, SWIFT/BIC and bank address.
- Checkout: customer chooses UPI or Bank Transfer and submits a transaction reference and optional payment screenshot for either method. Orders remain manually verified.
- Orders: selected payment method is stored as `payment_method` and shown in the admin order details/export.
- Preview audio: maximum file size is 30 MB. The browser uploads it directly to Supabase Storage using a signed upload URL. Full purchased-content uploads remain subject to the existing limit; large packs should continue to use the configured Drive delivery workflow.
- Image guidance shown beside common admin upload fields:
  - Product/bundle artwork: 1200 × 1200 px (1:1), max 10 MB.
  - Homepage banner: 1920 × 900 px, max 10 MB.
  - Gallery: 1600 × 1200 px (4:3) landscape or 1200 × 1600 px (3:4) portrait, max 10 MB.
  - Blog cover: 1600 × 900 px (16:9), max 10 MB.

Note: images do not have a frame rate. Their fit is controlled by pixel dimensions and aspect ratio. Frame rate applies to video.

## Supabase status

- The `orders.payment_method` column already exists in the linked project.
- The `media` Storage bucket has a 50 MB file limit, so it can hold the 30 MB preview audio files.
- Settings Edge Function was deployed and verified as version 4. It returns bank details to public checkout only when Bank Transfer is enabled; otherwise those account fields are omitted.
- The `orders` and `upload` Edge Functions were not present in the deployed function list when inspected. The updated source for both is included here; deploy them from this project before testing the new checkout/audio flows.

## Local setup and deployment

1. Extract this ZIP into a new folder. Keep the current live Hostinger files untouched until testing is complete.
2. Copy your existing private `.env` from your current project folder into this extracted project folder. Do not upload `.env` to Hostinger or share it publicly. If you do not have it, copy `.env.example` to `.env` and set the correct Supabase publishable/anon key.
3. From the project folder, run:

   ```bash
   npm install
   npm run dev
   ```

4. Test Admin → Settings → Payment & QR. Enter your real bank details and enable Bank Transfer only after checking them carefully. Save the settings.
5. Test a checkout with UPI and another with Bank Transfer. Upload a proof screenshot in each test. Confirm both orders appear in Admin → Orders with the correct payment method and screenshot.
6. Test a preview audio file under 30 MB.
7. Deploy the two updated Edge Functions from the same project folder. First authenticate and link the project if this computer is not already linked:

   ```bash
   supabase login
   supabase link --project-ref mvoitbxqwpemvcqakhcs
   supabase functions deploy orders --project-ref mvoitbxqwpemvcqakhcs
   supabase functions deploy upload --project-ref mvoitbxqwpemvcqakhcs
   ```

   Settings is already deployed as version 4. The database column and Storage bucket limit do not need another migration.
8. Build the static site:

   ```bash
   npm run build
   ```

9. Back up Hostinger `public_html`. Upload only the contents of the generated `dist` folder into `public_html`, replacing the old frontend files. Do not upload the source ZIP, `node_modules`, `.env`, or the project folder.

The build was not completed in the preparation environment because package installation could not finish there. The TypeScript/TSX source files were syntax-transpiled successfully, but run `npm install` and `npm run build` on the development PC before replacing the live site.
