export const metadata = {
  title: "Hibob-API",
  description: "Developed by Webguruz Technologies Pvt Ltd",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`antialiased`}>{children}</body>
    </html>
  );
}
