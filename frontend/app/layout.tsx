import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "FamePoints - Encrypted Reputation System",
  description: "Privacy-preserving on-chain reputation system using Zama FHEVM",
  keywords: ["FHEVM", "encryption", "reputation", "blockchain", "privacy"],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-white">
        <div className="min-h-screen bg-white">
          <header className="border-b border-gray-200 bg-white sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-20">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                    <span className="text-white text-xl font-bold">F</span>
                  </div>
                  <h1 className="text-2xl font-bold text-gray-900">FamePoints</h1>
                  <span className="text-sm text-gray-500 ml-2">Encrypted Reputation System</span>
                </div>
              </div>
            </div>
          </header>
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <Providers>{children}</Providers>
          </main>
        </div>
      </body>
    </html>
  );
}

