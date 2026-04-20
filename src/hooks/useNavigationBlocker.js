import { useEffect } from "react";
import { showError } from "../services/toastService";

export function useNavigationBlocker(when, message = "Action in progress...") {

    // Block refresh / tab close
    useEffect(() => {
        const handleBeforeUnload = (e) => {
            if (!when) return;
            e.preventDefault();
            e.returnValue = "";
        };

        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, [when]);

    // Block back button (safe version)
    useEffect(() => {
        if (!when) return;

        const handlePopState = () => {
            window.history.pushState(null, "", window.location.href);
            showError(message);
        };

        window.history.pushState(null, "", window.location.href);
        window.addEventListener("popstate", handlePopState);

        return () => window.removeEventListener("popstate", handlePopState);
    }, [when, message]);
}