import { exchangeCode, rootFolder } from "@/lib/google";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  if (!code) return Response.redirect(`${url.origin}/?drive=cancelled`);
  try {
    await exchangeCode(code, url.origin);
    await rootFolder();
  } catch (e) {
    console.error(e);
    return Response.redirect(`${url.origin}/?drive=failed`);
  }
  return Response.redirect(`${url.origin}/?drive=connected`);
}
