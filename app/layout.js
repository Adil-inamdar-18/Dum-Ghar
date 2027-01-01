import "@fontsource-variable/inter";
import "@fontsource/playfair-display/600.css";
import "@fontsource/playfair-display/800.css";
import "@fontsource/abril-fatface";
import "./globals.css";
import "./fx.css";

export const metadata = { title: "Dum Ghar", description: "3D biryani menu" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}