import "./globals.css";
import Navbar from "@/components/Navbar";
import ParticleMesh from "@/components/ParticleMesh";
import BackgroundVideo from "@/components/BackgroundVideo";
import { Outfit } from "next/font/google";

const outfit = Outfit({ subsets: ["latin"] });

export const metadata = {
  title: "Arpit Kumar Mishra | AI/ML Engineer Portfolio | Python | ML Projects",
  description:
    "Portfolio of Arpit Kumar Mishra, AI/ML engineer specializing in Machine Learning, NLP, and intelligent systems.",
  keywords: ["AI", "ML", "Machine Learning", "Python", "Computer Vision", "NLP", "AI Room Designer"],
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-cognizance-space min-h-screen">
        <BackgroundVideo />
        <ParticleMesh />
        <Navbar />
        <main className="relative z-10">
          {children}
        </main>
      </body>
    </html>
  );
}
