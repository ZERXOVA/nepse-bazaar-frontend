
import LegalPage from "../LegalPage";

export default function AIDisclaimerPage() {
  return (
    <LegalPage
      title="AI Disclaimer"
      intro="AI-assisted features on NEPSE Bazaar are designed to support learning and market exploration. They do not provide guaranteed predictions or make financial decisions on behalf of users."
    >
      <h2>1. Educational and Informational Purpose</h2>
      <p>
        AI-generated stock analysis, explanations, scores, forecasts, and
        recommendations are provided for educational and informational
        purposes only. They do not constitute personalized investment
        advice, professional financial research, or a recommendation to
        buy, sell, or hold any security.
      </p>

      <h2>2. Machine Learning Model</h2>
      <p>
        NEPSE Bazaar uses a locally implemented Random Forest machine
        learning model to generate AI-assisted stock analysis. The
        model identifies patterns from available historical and market
        data. Its outputs are estimates based on the data and methods
        used by the system.
      </p>

      <h2>3. No Guarantee of Accuracy</h2>
      <p>
        AI-generated results may be inaccurate, incomplete, outdated,
        or misleading. Stock market movements are influenced by many
        factors, and no model can reliably predict every market
        movement. Past performance and historical patterns do not
        guarantee future results.
      </p>

      <h2>4. Data and Model Limitations</h2>
      <p>
        The quality of AI-generated output depends on the availability,
        accuracy, completeness, and freshness of the input data.
        Missing, incorrect, or delayed market information may affect
        the analysis and its results.
      </p>
      <p>
        The model may also have limitations in recognizing changing
        market conditions, unusual events, and patterns that were not
        represented in its training data.
      </p>

      <h2>5. User Responsibility</h2>
      <p>
        Users should independently review AI-generated information
        and verify important details using reliable sources. Do not
        rely solely on AI-generated analysis when making decisions
        involving real money or securities.
      </p>

      <h2>6. No Professional Financial Advice</h2>
      <p>
        NEPSE Bazaar is an educational virtual-trading platform, not
        a licensed financial advisory service. Its AI features are
        not a substitute for advice from an appropriately qualified
        and licensed financial professional.
      </p>

      <h2>7. Virtual Trading Environment</h2>
      <p>
        AI-assisted analysis is provided within an educational
        platform where trading activities are simulated. Any
        virtual trading results or AI-generated estimates do not
        represent actual investment returns or guarantee future
        profits.
      </p>

      <h2>8. Changes to AI Features</h2>
      <p>
        NEPSE Bazaar may modify, improve, suspend, or discontinue
        its AI-assisted features as the platform develops. Such
        changes may affect the availability or nature of
        AI-generated outputs.
      </p>

      <h2>9. Contact</h2>
      <p>
        If you have questions about this disclaimer or the AI
        features, contact us at{" "}
        <a
          href="mailto:ghimirnsh@gmail.com"
          className="text-primary underline underline-offset-4"
        >
          ghimirnsh@gmail.com
        </a>.
      </p>
    </LegalPage>
  );
}
