import type { Metadata } from "next";
import { AccountPageContent } from "@/components/account/account-page-content";

export const metadata: Metadata = {
  title: "Your Account",
  description: "Your saved pieces and recent Pixzle Couture order.",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return <AccountPageContent />;
}
