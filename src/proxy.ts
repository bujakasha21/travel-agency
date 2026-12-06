import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Sve osim API-ja, Next internih fajlova i statičkih fajlova (s tačkom u imenu)
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
