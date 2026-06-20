const FINNHUB_BASE_URL = "https://finnhub.io/api/v1";

function getFinnhubKey() {
  const key = process.env.FINNHUB_API_KEY;

  if (!key) {
    throw new Error("FINNHUB_API_KEY is not configured.");
  }

  return key;
}

async function finnhubFetch<T>(path: string, params: Record<string, string>) {
  const searchParams = new URLSearchParams({
    ...params,
    token: getFinnhubKey()
  });

  const response = await fetch(`${FINNHUB_BASE_URL}${path}?${searchParams.toString()}`, {
    next: { revalidate: 15 }
  });

  if (!response.ok) {
    throw new Error(`Finnhub request failed with ${response.status}`);
  }

  return (await response.json()) as T;
}

export type FinnhubQuote = {
  c: number;
  d: number;
  dp: number;
  h: number;
  l: number;
  o: number;
  pc: number;
  t: number;
};

export type FinnhubSearchResult = {
  count: number;
  result: Array<{
    description: string;
    displaySymbol: string;
    symbol: string;
    type: string;
  }>;
};

export type FinnhubCandles = {
  c: number[];
  h: number[];
  l: number[];
  o: number[];
  s: string;
  t: number[];
  v: number[];
};

export type FinnhubNewsItem = {
  category: string;
  datetime: number;
  headline: string;
  id: number;
  image: string;
  related: string;
  source: string;
  summary: string;
  url: string;
};

export async function getQuote(symbol: string) {
  return finnhubFetch<FinnhubQuote>("/quote", { symbol });
}

export async function searchStocks(query: string) {
  return finnhubFetch<FinnhubSearchResult>("/search", { q: query });
}

export async function getCandles(symbol: string, resolution = "5", from?: number, to?: number) {
  const end = to ?? Math.floor(Date.now() / 1000);
  const start = from ?? end - 60 * 60 * 24 * 7;

  return finnhubFetch<FinnhubCandles>("/stock/candle", {
    symbol,
    resolution,
    from: String(start),
    to: String(end)
  });
}

export async function getCompanyNews(symbol: string) {
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - 7);

  return finnhubFetch<FinnhubNewsItem[]>("/company-news", {
    symbol,
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10)
  });
}
