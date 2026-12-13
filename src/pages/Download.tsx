import { Helmet } from "react-helmet-async";
import DownloadSection from "@/components/DownloadSection";

const DownloadPage = () => (
  <div className="min-h-screen bg-background">
    <Helmet>
      <title>Download Tagyfy Pro for Windows | Free Trial</title>
      <meta
        name="description"
        content="Download Tagyfy Pro v1.3.6 for Windows 10 & 11. Free 3-day trial, publisher verification, system requirements & uninstall steps."
      />
    </Helmet>
    <main>
      <DownloadSection />
    </main>
  </div>
);

export default DownloadPage;
