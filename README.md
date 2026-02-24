# Bond Yield Calculator

A full-stack web application that calculates bond yields, total interest earned, and generates a complete cash-flow schedule.

## Tech Stack

| Layer    | Technology               |
| -------- | ------------------------ |
| Frontend | React + Vite + TypeScript |
| Backend  | NestJS + Fastify + TypeScript |
| Runner   | concurrently             |

## Prerequisites

- Node.js v18+
- npm v9+

## Getting Started

```bash
# Install all dependencies (npm workspaces hoists to root node_modules)
npm install

# Start both backend (port 3001) and frontend (port 3000)
npm start
```

That's it. A single `npm install` at the root handles both projects, and `npm start` runs them concurrently.

## Available Scripts

| Command              | Description                                 |
| -------------------- | ------------------------------------------- |
| `npm start`          | Run backend + frontend together             |
| `npm run start:backend`  | Run only the backend (NestJS, port 3001)   |
| `npm run start:frontend` | Run only the frontend (React, port 3000)   |
| `npm run build`      | Build both projects                         |
| `npm test`           | Run all tests (backend + frontend)          |
| `npm run test:backend`   | Run backend tests only                     |

## URLs

| URL                           | Description      |
| ----------------------------- | ---------------- |
| http://localhost:3000         | React UI         |
| http://localhost:3001/api/docs | Swagger API docs |

## Project Structure

```
byc-test/
├── package.json              # root workspace config + scripts
├── backend/                  # NestJS API
│   └── src/
│       ├── main.ts                   # bootstrap (Fastify, CORS, Swagger)
│       ├── app.module.ts             # root module
│       └── bond/
│           ├── bond.module.ts        # feature module
│           ├── bond.controller.ts    # POST /api/bond/calculate
│           ├── bond.service.ts       # yield math + cash-flow builder
│           ├── bond.service.spec.ts  # unit tests
│           ├── index.ts              # barrel exports
│           ├── dto/
│           │   └── calculate-bond.dto.ts   # request validation
│           └── interfaces/
│               └── bond.interfaces.ts      # shared types
├── frontend/                 # React SPA (Vite)
│   ├── index.html            # entry HTML
│   ├── vite.config.ts        # Vite config (dev server, proxy)
│   └── src/
│       ├── main.tsx          # entry point
│       ├── App.tsx           # main app component
│       ├── api/              # axios client
│       ├── components/       # BondForm, ResultsSummary, CashFlowTable
│       └── types/            # shared TS types
└── CALCULATIONS.md           # ← you are here
```

---

## Calculation Explanations

### 1. Current Yield

$$
\text{Current Yield} = \frac{\text{Annual Coupon Payment}}{\text{Market Price}}
$$

Where **Annual Coupon Payment** = Face Value × (Annual Coupon Rate / 100).

**Example:** A $1 000 bond with a 5 % coupon trading at $950:

$$
\text{Current Yield} = \frac{1000 \times 0.05}{950} = \frac{50}{950} \approx 5.26\%
$$

Current yield only measures income return relative to market price. It ignores capital gains/losses and time value of money.

---

### 2. Yield to Maturity (YTM)

YTM is the internal rate of return (IRR) of the bond's cash flows, assuming all coupons are reinvested at the same rate and the bond is held to maturity.

The **bond pricing equation** (which we solve for _r_):

$$
P = \sum_{t=1}^{n} \frac{C}{(1 + r)^t} + \frac{FV}{(1 + r)^n}
$$

| Symbol | Meaning                        |
| ------ | ------------------------------ |
| P      | Market price                   |
| C      | Coupon payment per period      |
| FV     | Face (par) value               |
| n      | Total number of coupon periods |
| r      | Per-period yield (unknown)     |

There is no closed-form solution for _r_, so we use the **Newton-Raphson** numerical method:

1. **Initial guess** — the approximation formula:

$$
r_0 \approx \frac{C + \frac{FV - P}{n}}{\frac{FV + P}{2}}
$$

2. **Iterative refinement:**

$$
r_{k+1} = r_k - \frac{f(r_k)}{f'(r_k)}
$$

where:

- $f(r) = P(r) - \text{Market Price}$ (the pricing function minus the observed price)
- $f'(r) = \sum_{t=1}^{n} -t \cdot C \cdot (1+r)^{-(t+1)} - n \cdot FV \cdot (1+r)^{-(n+1)}$

3. We iterate until $|f(r)| < 10^{-10}$ (convergence tolerance) or 1 000 iterations max.

4. The result _r_ is the **per-period** yield. We annualise it:

$$
\text{YTM (annualised)} = r \times \text{periods per year}
$$

(For semi-annual bonds, periods per year = 2.)

---

### 3. Total Interest Earned

$$
\text{Total Interest} = C \times n
$$

This is simply the sum of all coupon payments over the life of the bond. It does **not** account for the time value of money — it is a nominal total.

**Example:** $1 000 face, 5 % annual coupon, 10 years, semi-annual:

$$
C = \frac{1000 \times 0.05}{2} = 25 \quad;\quad n = 10 \times 2 = 20
$$

$$
\text{Total Interest} = 25 \times 20 = \$500
$$

---

### 4. Premium / Discount Indicator

| Condition                 | Label                                                         |
| ------------------------- | ------------------------------------------------------------- |
| Market Price > Face Value | **Premium** — investor pays more than par; YTM < coupon rate  |
| Market Price < Face Value | **Discount** — investor pays less than par; YTM > coupon rate |
| Market Price = Face Value | **Par** — YTM ≈ coupon rate                                   |

---

### 5. Cash Flow Schedule

For each coupon period _t_ (1 … n):

| Column                  | Formula                                                             |
| ----------------------- | ------------------------------------------------------------------- |
| **Period**              | _t_                                                                 |
| **Payment Date**        | Today + _t × (12 / periodsPerYear)_ months                          |
| **Coupon Payment**      | C (same every period)                                               |
| **Cumulative Interest** | Sum of all coupon payments from period 1 to _t_                     |
| **Remaining Principal** | Face Value (principal is repaid in full at maturity, not amortised) |

Note: Bonds are **bullet instruments** — the face value is returned only at the final maturity date. The "remaining principal" column therefore stays constant at the face value throughout; it represents the outstanding obligation, not an amortisation balance.
