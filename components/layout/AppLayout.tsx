import Sidebar from "./Sidebar";
import Footer from "./Footer";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "linear-gradient(135deg, #060b18 0%, #0a0f1e 50%, #0d1426 100%)",
      }}
    >
      {/* Sidebar */}
      <Sidebar />

      {/* Main content area */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          marginLeft: "0",
          // On desktop, offset by sidebar width
        }}
        className="md:ml-[260px]"
      >
        {/* Mobile top padding for header */}
        <div className="md:hidden" style={{ height: "56px" }} />

        {/* Page content */}
        <main
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {children}
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
}
