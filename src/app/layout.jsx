import "./globals.css";

export const metadata = {
  title: "Habit Tracker",
  description: "A lightweight habit tracker for building daily consistency.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
