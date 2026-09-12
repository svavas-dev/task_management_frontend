// @/hooks/useUnsavedChanges.ts
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";

export const useUnsavedChanges = (isDirty: boolean, onLeaveDiscard?: () => void) => {
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [pendingPath, setPendingPath] = useState<string | number | null>(null);

  // 1. Native browser refresh / tab close warning
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  // 2. In-app link navigation interception (sidebar, header, breadcrumbs, logos)
  useEffect(() => {
    if (!isDirty) return;

    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest("a");
      if (!target || !target.href) return;

      try {
        const url = new URL(target.href, window.location.origin);
        // Only intercept internal application routes that navigate to a different path
        if (
          url.origin === window.location.origin &&
          url.pathname !== window.location.pathname
        ) {
          e.preventDefault();
          e.stopPropagation();
          setPendingPath(url.pathname + url.search + url.hash);
          setShowModal(true);
        }
      } catch {}
    };

    document.addEventListener("click", handleAnchorClick, true); // capture phase
    return () => document.removeEventListener("click", handleAnchorClick, true);
  }, [isDirty]);

  // 3. Browser Back/Forward navigation interception
  useEffect(() => {
    if (!isDirty) return;

    const handlePopState = () => {
      if (isDirty) {
        window.history.pushState(null, "", window.location.href);
        setPendingPath(-1);
        setShowModal(true);
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [isDirty]);

  const confirmLeave = useCallback(() => {
    setShowModal(false);
    if (onLeaveDiscard) {
      onLeaveDiscard();
    }
    if (pendingPath === -1) {
      navigate(-1);
    } else if (typeof pendingPath === "string") {
      navigate(pendingPath);
    }
    setPendingPath(null);
  }, [navigate, onLeaveDiscard, pendingPath]);

  const cancelLeave = useCallback(() => {
    setShowModal(false);
    setPendingPath(null);
  }, []);

  return {
    showModal,
    confirmLeave,
    cancelLeave,
  };
};
