import { Helmet } from "react-helmet-async";
import ContactSection from "@/components/ContactSection";

const ContactPage = () => (
  <div className="min-h-screen bg-background">
    <Helmet>
      <title>Contact & Support | Tagyfy Pro</title>
      <meta
        name="description"
        content="Get direct help from developer Salman Ahmad for Tagyfy Pro license keys, refunds, technical troubleshooting, or editorial corrections."
      />
    </Helmet>
    <main>
      <ContactSection />
    </main>
  </div>
);

export default ContactPage;
