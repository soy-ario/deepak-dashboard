import { authUrl } from "@/lib/google";

export function GET(req: Request) {
  return Response.redirect(authUrl(new URL(req.url).origin));
}
