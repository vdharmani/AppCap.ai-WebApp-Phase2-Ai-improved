import { toast } from "react-hot-toast";

const TOAST_ID = "global-toast";

export const showSuccess = (message) => {
    toast.dismiss(TOAST_ID);
    toast.success(message, {
        id: TOAST_ID,
    });
};

export const showError = (message) => {
    toast.dismiss(TOAST_ID);
    toast.error(message, {
        id: TOAST_ID,
    });
};

export const showInfo = (message) => {
    toast.dismiss(TOAST_ID);
    toast(message, {
        id: TOAST_ID,
    });
};