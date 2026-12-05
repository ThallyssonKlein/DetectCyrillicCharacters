import { useMemo } from "react";
import {
  analyze,
  countFindings,
  toAsciiDomains,
  type Analysis,
  type DomainConversion,
  type FindingCount,
} from "#lib/detect.ts";

export interface InputAnalysis {
  textAnalysis: Analysis;
  domains: DomainConversion[];
  findingCounts: FindingCount[];
}

export function useAnalysis(input: string): InputAnalysis {
  const textAnalysis = useMemo(() => analyze(input), [input]);
  const domains = useMemo(() => toAsciiDomains(input), [input]);
  const findingCounts = useMemo(() => countFindings(textAnalysis.chars), [textAnalysis]);

  return { textAnalysis, domains, findingCounts };
}
