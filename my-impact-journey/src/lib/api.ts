import "server-only";
import { currentUser, type User } from "./auth";
import { TooLarge } from "./storage";
import { UploadError } from "./files";

export const fail = (status: number, error: string) => Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

/** Administrator-only route handler; refuses requests that come from another website. */
export async function adminRoute(req: Request, run: (user: User) => Promise<Response>): Promise<Response> {
  const site = req.headers.get("sec-fetch-site");
  if (req.method !== "GET" && site && site !== "same-origin") return fail(403, "Request refused.");
  const user = await currentUser();
  if (!user) return fail(401, "Your session has ended. Sign in again.");
  if (user.role !== "admin") return fail(403, "Only the administrator can do this.");
  try {
    return await run(user);
  } catch (e) {
    if (e instanceof UploadError) return fail(400, e.message);
    if (e instanceof TooLarge) return fail(413, "This file is too large. Limits: photos 40 MB, videos 2 GB, documents 100 MB.");
    console.error(e);
    return fail(500, "Something went wrong on the server. Nothing was changed; try again.");
  }
}
