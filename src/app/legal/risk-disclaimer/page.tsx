
import LegalPage from "../LegalPage";

export default function RiskDisclaimerPage() {
  return (
    <LegalPage
      title="Virtual Trading & Risk Disclaimer"
      intro="NEPSE Bazaar is an educational virtual-trading platform designed for learning and practice. It does not execute real stock market transactions or provide access to a brokerage account."
    >
      <h2>1. Simulated Trading Environment</h2>
      <p>
        All trading activities on NEPSE Bazaar are simulated.
        Virtual buy and sell orders are processed within the
        platform's simulated trading environment.
      </p>
      <p>
        Placing or completing a virtual order does not mean that
        an actual order has been submitted to the Nepal Stock
        Exchange (NEPSE), a brokerage firm, or any other real
        trading venue.
      </p>

      <h2>2. No Real Monetary Value</h2>
      <p>
        Virtual cash balances, holdings, portfolio values,
        profits, and losses displayed on the platform are
        simulated and have no real monetary value.
      </p>
      <p>
        Virtual funds and simulated profits cannot be deposited,
        withdrawn, transferred, redeemed, or exchanged for
        real money.
      </p>

      <h2>3. Investment Risks</h2>
      <p>
        Investing in real securities involves financial risk,
        including the possibility of losing some or all of
        your invested capital.
      </p>
      <p>
        Success in virtual trading does not guarantee success
        in real-world investing. Simulated results may differ
        significantly from actual market outcomes.
      </p>

      <h2>4. Limitations of Simulated Trading</h2>
      <p>
        The platform's simulated trading environment may not
        fully reproduce real-world trading conditions, including:
      </p>
      <ul>
        <li>Real market liquidity and order availability.</li>
        <li>Actual order execution and settlement processes.</li>
        <li>Market price movements and execution delays.</li>
        <li>Slippage and market impact.</li>
        <li>Brokerage commissions, fees, and applicable taxes.</li>
        <li>Other real-world trading restrictions and conditions.</li>
      </ul>

      <h2>5. Market Data Limitations</h2>
      <p>
        Market prices, historical information, charts, indices,
        and company details may be delayed, incomplete, unavailable,
        or inaccurate because of limitations in external data
        sources or technical systems.
      </p>
      <p>
        NEPSE Bazaar does not guarantee that displayed market
        information reflects the latest available market conditions.
        Always verify important information through reliable
        official sources before making real financial decisions.
      </p>

      <h2>6. No Financial or Investment Advice</h2>
      <p>
        NEPSE Bazaar does not provide personalized financial,
        investment, or brokerage advice. Information displayed
        through market tools, reports, charts, and AI-assisted
        analysis is intended for educational and informational
        purposes only.
      </p>

      <h2>7. User Responsibility</h2>
      <p>
        Users are responsible for how they interpret and use
        information provided by the platform. Do not treat
        simulated trading results, historical performance, or
        AI-generated analysis as guarantees of future returns.
      </p>
      <p>
        Before making decisions involving real money, consider
        obtaining guidance from an appropriately qualified
        financial professional.
      </p>

      <h2>8. Platform Availability</h2>
      <p>
        NEPSE Bazaar is an educational project and may experience
        interruptions, technical errors, maintenance periods, or
        temporary unavailability. We do not guarantee uninterrupted
        access to the platform or continuous availability of
        market information and virtual-trading features.
      </p>

      <h2>9. Contact Us</h2>
      <p>
        For questions regarding this disclaimer or the
        virtual-trading features, contact us at{" "}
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
