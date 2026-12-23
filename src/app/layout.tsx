import type { Metadata } from "next";
import "./globals.css";
import { SITE_URL } from "@/lib/constants/site";
import { Providers } from "./providers";

export const metadata: Metadata = {
  // metadataBase가 있어야 하위 페이지의 generateMetadata에서 상대경로 canonical/og:url을 쓸 수 있다.
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Bookit",
    // 하위 페이지가 title을 지정하면 "업체명 | Bookit" 형태로 붙는다 (useDocumentTitle과 동일한 형식).
    template: "%s | Bookit",
  },
  description: "범용 예약 플랫폼",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" style={{ colorScheme: 'light' }}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
