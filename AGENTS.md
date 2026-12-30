<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Project architecture

- Keep sample marketplace data and pure catalog filters in `src/data/catalog.ts` so future persistent data can replace the sample source without changing the home UI.
- Marketplace catalog, cart and saved items remain local; checkout opens a preview dialog, while account access uses Cloud Auth.
- Business applications use a dedicated validated data module and an owner-keyed dialog form; database policies and column grants protect status and identity, updates retain approval, and a profile foreign key cascades account deletion.
- Persist only the chosen application type in sessionStorage for sign-in return; consume it after session hydration so email and OAuth reopen the form without storing credentials.
- Keep one root-mounted auth subscription and share identity through AuthContext; public account and recovery routes remain outside auth gates so email and OAuth returns can hydrate sessions.
- Profiles are trigger-created and browser reads/edits use owner-filtered queries under RLS; grant only display-name updates to prevent changing identity, and key cached profile data by user ID.
- Store app photography as Lovable asset pointers, not bundled raw image files, to keep the source lightweight.

- Store roles in protected public.user_roles and enforce review status changes with a database role check; the public directory reads approved salon/freelancer rows, while sample pros remain clearly marked Demo.
