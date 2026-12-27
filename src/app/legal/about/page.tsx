
import LegalPage from "../LegalPage";

export default function AboutPage() {
  return (
    <LegalPage
      title="About NEPSE Bazaar"
      intro="NEPSE Bazaar is an independent educational virtual-trading platform developed as an individual BIM college project. It helps users explore Nepal's stock market and practice investing in a simulated environment."
    >
      <h2>Our Purpose</h2>
      <p>
        NEPSE Bazaar aims to make learning about the Nepalese stock market
        more accessible through market information, virtual trading tools,
        and portfolio analysis. Users can explore listed companies, practice
        simulated trades, monitor virtual holdings, and understand how
        portfolio performance changes over time.
      </p>

      <h2>Platform Features</h2>
      <ul>
        <li>Market information, indices, and company details.</li>
        <li>Simulated market and limit orders.</li>
        <li>Virtual portfolio and holdings management.</li>
        <li>Virtual profit and loss tracking.</li>
        <li>Portfolio reports and analytical visualizations.</li>
        <li>AI-assisted stock analysis and recommendations.</li>
      </ul>

      <h2>AI-Assisted Analysis</h2>
      <p>
        The platform includes an AI-assisted stock analysis feature
        powered by a locally implemented Random Forest machine learning
        model. Its outputs are generated for educational and informational
        purposes and should not be treated as guaranteed predictions or
        investment recommendations.
      </p>

      <h2>Educational Project</h2>
      <p>
        NEPSE Bazaar is independently developed by a student as an
        academic project. It is not a registered brokerage firm,
        financial institution, or investment advisory service.
      </p>
      <p>
        NEPSE Bazaar is not affiliated with, endorsed by, or an official
        service of the Nepal Stock Exchange (NEPSE), the Securities Board
        of Nepal (SEBON), or any brokerage firm.
      </p>

      <h2>Market Data</h2>
      <p>
        Market and company information displayed on the platform may be
        obtained from third-party data providers, including Yonepse.
        Data availability, accuracy, and update frequency depend on the
        respective providers.
      </p>
      <p>
        All applicable ownership rights, licensing conditions, and
        attribution requirements for third-party data remain with their
        respective owners and providers.
      </p>

      <h2>Virtual Trading Only</h2>
      <p>
        All trading activities on NEPSE Bazaar are simulated. Virtual
        balances, orders, holdings, and profits or losses do not represent
        real money or actual securities transactions. The platform does
        not execute trades on the Nepal Stock Exchange.
      </p>

      <h2>Contact Us</h2>
      <p>
        For questions, feedback, or general enquiries about NEPSE Bazaar,
        contact us at{" "}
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
