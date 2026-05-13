import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useWorldCupMode } from "@/contexts/WorldCupModeContext";

/**
 * Component that handles automatic navigation when World Cup Mode changes
 */
export const WorldCupModeRedirect = () => {
  const { isWorldCupMode } = useWorldCupMode();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // When World Cup Mode is activated
    if (isWorldCupMode) {
      // Redirect to Copa 2026 page if not already there
      if (!location.pathname.startsWith("/copa-2026")) {
        navigate("/copa-2026");
      }
    } else {
      // When World Cup Mode is deactivated
      // Redirect to home if on Copa 2026 page
      if (location.pathname.startsWith("/copa-2026") && !location.pathname.includes("preview")) {
        navigate("/");
      }
    }
  }, [isWorldCupMode, location.pathname, navigate]);

  return null;
};
