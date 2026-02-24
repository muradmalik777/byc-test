import React, { useState } from "react";
import { BondForm } from "./components/BondForm";
import { ResultsSummary } from "./components/ResultsSummary";
import { CashFlowTable } from "./components/CashFlowTable";
import { calculateBond } from "./api/bondApi";
import { BondInput, BondCalculationResult } from "./types/bond";

const App: React.FC = () => {
  const [result, setResult] = useState<BondCalculationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (input: BondInput) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await calculateBond(input);
      setResult(data);
    } catch (err: any) {
      const message = err?.response?.data?.message ?? err?.message ?? "An unexpected error occurred";
      setError(Array.isArray(message) ? message.join(", ") : message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className='app'>
      <header className='app-header'>
        <h1>Bond Yield Calculator</h1>
        <p className='subtitle'>Calculate current yield, YTM, total interest, and view the full cash-flow schedule.</p>
      </header>

      <main className='app-main'>
        <BondForm onSubmit={handleSubmit} isLoading={isLoading} />

        {error && <div className='error-banner'>{error}</div>}

        {result && (
          <>
            <ResultsSummary result={result} />
            <CashFlowTable schedule={result.cashFlowSchedule} />
          </>
        )}
      </main>
    </div>
  );
};

export default App;
