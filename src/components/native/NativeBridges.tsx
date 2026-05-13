import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { usePushNotifications, clearAppBadge } from "@/hooks/usePushNotifications";
import { useNativeBackButton } from "@/hooks/useNativeBackButton";
import { useRouteStatusBar } from "@/hooks/useRouteStatusBar";
import { useInAppReviewTrigger } from "@/hooks/useInAppReviewTrigger";
import BiometricLockOverlay from "@/components/BiometricLockOverlay";
import { OtaUpdateBanner } from "@/components/OtaUpdateBanner";

/**
 * Tudo que só faz sentido dentro do app nativo (Capacitor).
 * Carregado apenas quando isNative === true via lazy import em App.tsx,
 * de forma que o bundle web NÃO baixa Capacitor / banners OTA / biometria.
 */
const NativeBridges = () => {
  usePushNotifications();
  useNativeBackButton();
  useRouteStatusBar();
  useInAppReviewTrigger();

  const location = useLocation();
  useEffect(() => {
    if (location.pathname === "/messages" || location.pathname.startsWith("/match/")) {
      clearAppBadge();
    }
  }, [location.pathname]);

  return (
    <>
      <BiometricLockOverlay />
      <OtaUpdateBanner />
    </>
  );
};

export default NativeBridges;