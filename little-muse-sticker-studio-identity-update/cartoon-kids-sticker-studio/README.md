# Little Muse — Sticker Studio

A separate, mobile-friendly sticker-generation website. Each uploaded reference photo gets an independent character space. The creator supports selecting **up to four characters in one generation** and sends up to four reference images to Cloudflare FLUX.2 Klein 9B.

## Current MVP features

- Independent character spaces for uploaded reference photographs.
- Browser-local persistence with IndexedDB.
- Select one, two, three or four character references for one group sticker.
- Custom scene, pose, expression, outfit, style and background controls.
- Identity-preservation instructions for each selected reference.
- Cloudflare Workers AI integration through a server-side Pages Function.
- Sticker history and PNG downloads.

## Important model limits

Cloudflare's FLUX.2 Klein 9B Workers AI endpoint supports up to **four reference images per generation**. Its multi-reference inputs must be named `input_image_0` through `input_image_3`, and each input image must be smaller than 512 × 512 pixels. The UI resizes reference photos before sending them.

Four reference images is the current API/model limit in this implementation. It does not mean identity is guaranteed perfectly; review outputs and refine prompts where necessary.

## Deploy to Cloudflare Pages

1. Create a **new GitHub repository** for this project. Do not reuse the Tweet2Video or BookMyShow repositories.
2. Upload all files and folders from this project to the repository root.
3. In Cloudflare Dashboard, open **Workers & Pages → Create → Pages → Connect to Git** and select the new repository.
4. Framework preset: **None**. Build command: leave blank. Build output directory: `.` (a single dot).
5. Deploy the Pages project.
6. Open the Pages project → **Settings → Bindings → Add → Workers AI**. Set the variable/binding name to exactly `AI`, then save and redeploy.
7. Open the deployed website and add a reference character. Generate a small test sticker.

The `wrangler.toml` file also declares the `AI` binding for Wrangler-based deployments. If using the dashboard, verify the binding exists in Pages Settings.

## Data and privacy

- Character reference photos and generated stickers are stored in the browser's IndexedDB on the device/browser where they were added.
- The selected reference photos are sent to your Cloudflare Pages Function only when you press Generate.
- The Pages Function forwards them to Cloudflare Workers AI.
- Do not publish or share this website if you intend to keep it personal. Add authentication before making it public.
- Clearing browser site data can delete the local character library and sticker history. This MVP does not yet sync across devices.

## Free usage

Workers AI currently publishes a free daily allocation of 10,000 Neurons across Workers AI models on the Workers Free plan. This allowance is shared and may not cover unlimited generations. Model prices and account limits can change. Monitor usage in the Cloudflare dashboard.

## Known MVP limitations / next phase

- No account login or cross-device sync yet.
- No ZIP export library included in this first source version; individual PNG downloads work. Add JSZip to enable pack export.
- No guaranteed transparent alpha channel from the model. The transparent-background prompt is a request, not a hard guarantee; add a background-removal stage if true transparent PNGs are required.
- The app sends up to four reference images. For larger casts, split into multiple generations or move to a model/API that accepts more references.
- The UI supports up to four individual character profiles in a single composition, but the model may not preserve every identity perfectly in complex scenes. Test before relying on it for production.

## Local preview

You can preview the frontend using any static server. The generation endpoint will only work after deploying the Pages Function with an AI binding.

For example, from the project root:
`python -m http.server 8080`
