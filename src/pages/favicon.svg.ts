import type { APIRoute } from "astro";
import logo from "../icons/logo.svg?raw";

/**
 * Serves the logo as /favicon.svg, so the mark has a single source file.
 * CSS variables don't reach a favicon, so logo.svg hardcodes the accent and
 * canvas colors from src/styles/global.css (light and dark).
 */
export const GET: APIRoute = () =>
  new Response(logo, { headers: { "Content-Type": "image/svg+xml" } });
