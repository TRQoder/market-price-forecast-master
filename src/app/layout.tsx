import Link from "next/link";
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "🌾 Farmer Price Helper",
  description: "Smart crop price forecasts for Indian farmers",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
  <body className="min-h-screen w-full bg-green-50 text-gray-900 selection:bg-emerald-200 selection:text-green-900">
        <header className="bg-gradient-to-r from-green-700 to-emerald-700 text-white shadow-lg">
          <div className="max-w-6xl mx-auto px-3 sm:px-4 py-3 sm:py-4 flex justify-between items-center">
            <h1 className="text-xl sm:text-2xl font-bold flex items-center">
              <span className="mr-2">🌾</span>
              AI Crop Predict
            </h1>
            <Link
              href="https://ai-crop-recommendation-iota.vercel.app/"
              aria-label="Home"
              className="inline-flex items-center gap-1 text-sm font-medium text-white hover:text-yellow-200 hover:underline underline-offset-4 transition-colors duration-200"
            >
              {/* Mobile: icon only */}
              <svg className="h-6 w-6 md:hidden" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z" />
              </svg>
              {/* Desktop: text */}
              <span className="hidden md:inline">Home</span>
            </Link>
          </div>
        </header>

  <main className="max-w-6xl mx-auto px-3 sm:px-4 py-6 sm:py-8">{children}</main>

        <footer className="bg-gradient-to-r from-green-700 to-emerald-700 text-white py-6 mt-12">
          <div className="max-w-6xl mx-auto px-4 text-center">
            <p className="text-sm mb-2">© {new Date().getFullYear()} Farmer Price Helper</p>
            <p className="text-xs">
              Data sourced from{" "}
              <a
                href="https://data.gov.in"
                className="underline hover:text-green-200 transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                data.gov.in
              </a>
              . Built with ❤️ for Indian farmers.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
