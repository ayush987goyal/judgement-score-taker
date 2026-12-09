import type React from "react"
import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { ServiceWorkerRegister } from "@/components/service-worker-register"
import "./globals.css"

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" })
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" })

export const metadata: Metadata = {
  title: "Judgement - Card Game Score Tracker",
  description: "Offline-ready score tracker for the card game Judgement with your friends",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Judgement",
  },
  icons: {
    icon: [
      {
        url: "/spade.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/spade.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
}

export const viewport: Viewport = {
  themeColor: "#5194d5",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`}>
      <body className="font-sans antialiased">
        <ServiceWorkerRegister />
        {children}
        <Analytics />
      </body>
    </html>
  )
}
