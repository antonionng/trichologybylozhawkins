import type { ReactNode } from "react";
import { Suspense } from "react";
import { requireUserOrRedirect } from "@/server/security/auth";
import AcademyLayoutClient from "@/components/academy/AcademyLayoutClient";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  path: "/academy",
  title: "Academy library",
  description: "Private course library for enrolled students.",
  noIndex: true,
});

export default async function AcademyLayout({ children }: { children: ReactNode }) {
  const { user } = await requireUserOrRedirect();

  return (
    <Suspense>
      <AcademyLayoutClient
        user={{
          role: user.role,
          email: user.email,
          contact: user.contact
            ? {
                firstName: user.contact.firstName,
                lastName: user.contact.lastName,
              }
            : null,
        }}
      >
        {children}
      </AcademyLayoutClient>
    </Suspense>
  );
}
