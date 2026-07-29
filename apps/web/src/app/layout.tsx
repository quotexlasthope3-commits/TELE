export const metadata = {
  title: 'XCA Agent',
  description: 'AI-powered vibe coding platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
