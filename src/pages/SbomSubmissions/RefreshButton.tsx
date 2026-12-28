import { useQueryClient } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import Button from "../../components/atoms/Button";

type Props = {
  fetching: boolean;
  refetch: () => Promise<unknown>;
};

export default function RefreshButton({ fetching, refetch }: Props) {
  const client = useQueryClient();

  function refresh() {
    // Revalidate other SBOM views on their next visit without fetching raw artifacts now.
    void client.invalidateQueries({ queryKey: ["sbom"], refetchType: "none" });
    void refetch();
  }

  return (
    <Button
      type="button"
      variant="secondary"
      disabled={fetching}
      aria-busy={fetching}
      onClick={refresh}
      iconPosition="left"
      icon={<RefreshCw size={16} aria-hidden="true" className={fetching ? "animate-spin" : ""} />}
    >
      {fetching ? "Refreshing…" : "Refresh"}
    </Button>
  );
}
