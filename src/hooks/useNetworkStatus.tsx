import { useEffect, useState } from "react";
import { getNetworkStatus, onNetworkChange, type NetworkStatus } from "@/lib/native";

export const useNetworkStatus = (): NetworkStatus => {
  const [status, setStatus] = useState<NetworkStatus>({
    connected: true,
    connectionType: "unknown",
  });

  useEffect(() => {
    let mounted = true;
    getNetworkStatus().then((s) => {
      if (mounted) setStatus(s);
    });
    const off = onNetworkChange((s) => {
      if (mounted) setStatus(s);
    });
    return () => {
      mounted = false;
      off();
    };
  }, []);

  return status;
};
