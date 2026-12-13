import { Helmet } from "react-helmet-async";
import PricingSection from "@/components/PricingSection";
import PaymentMethods from "@/components/PaymentMethods";
import PricingGuarantees from "@/components/PricingGuarantees";

const Pricing = () => (
  <div className="min-h-screen bg-background">
    <Helmet>
      <title>Pricing & License Plans | Tagyfy Pro</title>
      <meta
        name="description"
        content="Transparent one-off pricing for Tagyfy Pro — fixed-term licenses, no auto-renewal, a free 3-day Windows trial & free browser tools."
      />
    </Helmet>
    <main>
      <PricingSection />
      <PaymentMethods />
      <PricingGuarantees />
    </main>
  </div>
);

export default Pricing;
