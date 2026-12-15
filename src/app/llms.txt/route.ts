import { renderLlmsText } from "@/server/content/llmsResponse";

export const dynamic = "force-dynamic";

export function GET() {
  return renderLlmsText(false);
}
