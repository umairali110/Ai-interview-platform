import { ClerkProvider } from '@clerk/nextjs';
import './globals.css';

export const metadata = {
  title: 'AI Interview Platform',
  description: 'Practice technical interviews with an AI interviewer',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      afterSignInUrl="/dashboard"
      afterSignUpUrl="/dashboard"
    >
      <html lang="en">
        <body className="bg-gray-50 min-h-screen">
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}