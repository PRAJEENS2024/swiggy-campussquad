import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CampusProvider } from "@/context/CampusContext";
import { DemoTourProvider } from "@/context/DemoTourContext";
import { McpTraceProvider } from "@/context/McpTraceContext";
import { OutingProvider } from "@/context/OutingContext";
import { PoolProvider } from "@/context/PoolContext";
import { ToastProvider } from "@/context/ToastContext";
import { Navbar } from "@/components/layout/Navbar";
import { MobileNav } from "@/components/layout/MobileNav";
import { CampusGateModal } from "@/components/campus/CampusGateModal";
import { McpTraceDrawer } from "@/components/mcp/McpTraceDrawer";
import { JudgeDemoTourBar } from "@/components/demo/JudgeDemoTourBar";
import { ToastContainer } from "@/components/ui/ToastContainer";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Swiggy CampusSquad | Hostel Pool-Drop & Squad Dineout",
  description:
    "Hyperlocal Hostel Pool-Drop delivery batching and AI Squad Dineout concierge powered by Swiggy MCP — Food for Thought 2.0.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${plusJakartaSans.variable} min-h-screen bg-[#FFF7F2] font-sans text-[#1B1E24] antialiased`}
      >
        <ToastProvider>
          <McpTraceProvider>
            <CampusProvider>
              <PoolProvider>
                <OutingProvider>
                  <DemoTourProvider>
                    <div className="flex min-h-screen flex-col">
                      <Navbar />
                      <main className="flex-1 pb-24 lg:pb-12">{children}</main>
                      <MobileNav />
                    </div>
                    <CampusGateModal />
                    <McpTraceDrawer />
                    <JudgeDemoTourBar />
                    <ToastContainer />
                  </DemoTourProvider>
                </OutingProvider>
              </PoolProvider>
            </CampusProvider>
          </McpTraceProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
