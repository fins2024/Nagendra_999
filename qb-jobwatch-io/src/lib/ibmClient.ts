export type IbmNameItem = {
  id?: string;
  name: string;
};

// IBM Quantum Qiskit Runtime REST base URL
const getBaseUrl = (): string => {
  // Default to IBM Quantum public endpoint if not provided
  const url = (import.meta.env.VITE_IBM_API_URL as string | undefined) || "https://quantum.cloud.ibm.com/api/v1";
  return url.replace(/\/$/, "");
};

// Expect a short-lived IAM bearer token (recommended) rather than the raw API key in the browser
const getBearerToken = (): string | undefined => {
  return import.meta.env.VITE_IBM_BEARER_TOKEN as string | undefined;
};

// Required for most calls: your instance CRN
const getInstanceCrn = (): string | undefined => {
  return import.meta.env.VITE_IBM_INSTANCE_CRN as string | undefined;
};

export async function fetchIbmNames(signal?: AbortSignal): Promise<IbmNameItem[]> {
  const baseUrl = getBaseUrl();
  const bearerToken = getBearerToken();
  const instanceCrn = getInstanceCrn();

  if (!bearerToken) {
    throw new Error("Missing VITE_IBM_BEARER_TOKEN. See IBM docs to obtain an IAM token.");
  }
  if (!instanceCrn) {
    throw new Error("Missing VITE_IBM_INSTANCE_CRN. Provide your IBM Quantum instance CRN.");
  }

  // Per docs: GET /backends returns accessible backends; each has a name
  // https://quantum.cloud.ibm.com/docs/en/api/qiskit-runtime-rest
  const response = await fetch(`${baseUrl}/backends`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${bearerToken}`,
      "Service-CRN": instanceCrn,
    },
    signal,
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`IBM API error ${response.status}: ${text || response.statusText}`);
  }

  const data = (await response.json()) as unknown;

  // Expecting an array of backend objects, each with a `name`
  if (Array.isArray(data)) {
    return data
      .map((backend: any) => (backend && typeof backend === "object" ? String(backend.name ?? "") : ""))
      .filter((n) => n)
      .map((name) => ({ name }));
  }

  // Fallback: if shape differs, try to find .backends
  if (data && typeof data === "object" && Array.isArray((data as any).backends)) {
    return (data as any).backends
      .map((backend: any) => (backend && typeof backend === "object" ? String(backend.name ?? "") : ""))
      .filter((n: string) => n)
      .map((name: string) => ({ name }));
  }

  throw new Error("Unexpected IBM API response shape for /backends");
}


