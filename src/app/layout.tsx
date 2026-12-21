import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CampusProvider } from "@/context/CampusContext";
import { DemoTourProvider } from "@/context/DemoTourContext";
import { McpTraceProvider } from "@/context/McpTraceContext";
import { OutingProvider } from "@/context/OutingContext";
import { PoolProvider } from "@/context/PoolContext";
import { ToastProvider } from "@/context/ToastContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { DoubleClick3DCursorFX } from "@/components/motion/DoubleClick3DCursorFX";
import { MotionRootProvider } from "@/components/motion/MotionRootProvider";
import { PageTransitionWrapper } from "@/components/motion/PageTransitionWrapper";
import { ScrollDownFoodFX } from "@/components/motion/ScrollDownFoodFX";
import { ScrollToTop3D } from "@/components/motion/ScrollToTop3D";
import { ScrollUp3DStage } from "@/components/motion/ScrollUp3DStage";
import { AuthDrawer } from "@/components/auth/AuthDrawer";
import { CampusGateModal } from "@/components/campus/CampusGateModal";
import { McpTraceDrawer } from "@/components/mcp/McpTraceDrawer";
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

export const viewport: Viewport = {
  themeColor: "#FF5200",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: "Swiggy CampusSquad | Hostel Pool-Drop & AI Squad Dineout",
    template: "%s | Swiggy CampusSquad",
  },
  description:
    "Hyperlocal Hostel Pool-Drop batching, AI Squad Dineout Concierge, and Stay-In Hostel Party Flip powered by Swiggy Food & Dineout MCP — Food for Thought 2.0.",
  keywords: [
    "Swiggy CampusSquad",
    "Food for Thought 2.0",
    "Hostel Pool-Drop",
    "Swiggy Dineout",
    "Swiggy MCP",
  ],
  openGraph: {
    title: "Swiggy CampusSquad — Food for Thought 2.0",
    description:
      "Batch hostel cravings with ₹0 delivery fees, vote & book Squad Dineout tables, and inspect live Swiggy MCP JSON-RPC telemetry.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${plusJakartaSans.variable} min-h-screen bg-[#FFFFFF] font-sans text-[#02060C] antialiased overflow-x-hidden`}
      >
        <MotionRootProvider>
        <ToastProvider>
          <AuthProvider>
            <McpTraceProvider>
            <CampusProvider>
              <PoolProvider>
                <OutingProvider>
                  <DemoTourProvider>
                    <div className="flex min-h-screen flex-col">
                      <Navbar />
                      <main className="flex-1 pb-24 lg:pb-10">
                        <ScrollUp3DStage>
                          <PageTransitionWrapper>{children}</PageTransitionWrapper>
                        </ScrollUp3DStage>
                      </main>
                      <Footer />
                      <MobileNav />
                    </div>
                    <AuthDrawer />
                    <CampusGateModal />
                    <McpTraceDrawer />
                    <ScrollToTop3D />
                    <ScrollDownFoodFX />
                    <DoubleClick3DCursorFX />
                    <ToastContainer />
                  </DemoTourProvider>
                </OutingProvider>
              </PoolProvider>
            </CampusProvider>
            </McpTraceProvider>
          </AuthProvider>
        </ToastProvider>
        </MotionRootProvider>
      </body>
    </html>
  );
}
