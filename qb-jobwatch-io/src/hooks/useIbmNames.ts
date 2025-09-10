import { useQuery } from "@tanstack/react-query";
import { fetchIbmNames, IbmNameItem } from "@/lib/ibmClient";

export function useIbmNames() {
  return useQuery<IbmNameItem[], Error>({
    queryKey: ["ibm", "names"],
    queryFn: ({ signal }) => fetchIbmNames(signal),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });
}


