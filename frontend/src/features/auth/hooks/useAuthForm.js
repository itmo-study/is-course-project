import {useState} from "react";

export function useAuthForm(username) {
    const [responseError, setResponseError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const isUsernameValid = /^[a-zA-Z0-9]{4,}$/.test(username);

    const submit = async (action) => {
        if (isSubmitting) return;
        setIsSubmitting(true);
        setResponseError("");
        try {
            await action();
        } catch (error) {
            setResponseError(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return { isUsernameValid, responseError, isSubmitting, submit };
}
