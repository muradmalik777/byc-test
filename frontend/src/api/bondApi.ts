import axios from "axios";
import { BondInput, BondCalculationResult } from "../types/bond";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3001";

const client = axios.create({ baseURL: API_BASE });

export async function calculateBond(input: BondInput): Promise<BondCalculationResult> {
  const { data } = await client.post<BondCalculationResult>("/api/bond/calculate", input);
  return data;
}
