import { useToast } from "@/hooks/use-toast";
import { IUserLoginData, IUserRegisterData, IUserResetPassword } from "@/interface/interfaces";
import { register, resetPassword, resetPasswordConfirm } from "@/services/auth/auth";
import { loginUser } from "@/services/getUser/userService";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const getApiErrorMessage = (err: any, fallback: string): string => {
    const data = err?.response?.data;
    if (typeof data?.error === "string") return data.error;
    if (typeof data?.detail === "string") return data.detail;
    if (data && typeof data === "object") {
        for (const value of Object.values(data)) {
            if (Array.isArray(value) && typeof value[0] === "string") return value[0];
            if (typeof value === "string") return value;
        }
    }
    return err?.message || fallback;
};

const useMutationAuth = () => {
    const useMutationResetPassword = () => {
        const { toast } = useToast();
        const navigate = useNavigate();
        return useMutation({
            mutationFn: async (data: IUserResetPassword) => resetPasswordConfirm(data),
            onSuccess: () => {
                navigate("/login");
                toast({
                    title: "Email sent",
                    description: "Password reset successfully"
                })
            },
            onError: (error: any) => {
                toast({
                    title: "Error",
                    description: error.response?.data?.error || error.message || "Error resetting password"
                })
            }
        })
    }

    const useMutationResetPasswordEmail = () => {
        const { toast } = useToast();
        const navigate = useNavigate();
        return useMutation({
            mutationFn: async (email:string) => resetPassword(email),
            onSuccess: () => {
                setTimeout(() => navigate("/login"), 2000);
                toast({
                    title: "Email sent",
                    description: "If an account exists for that email, we've sent a password reset link."
                })
            },
        })
    }

    const useMutationLogin = () => {
        const [errorMessage, setErrorMessage] = useState("");
        const navigate = useNavigate();

        const mutation = useMutation({
            mutationFn: async (data: IUserLoginData & { rememberMe?: boolean }) => {
                setErrorMessage("");
                const { rememberMe, ...credentials } = data;
                const res = await loginUser(credentials);
                return { res, rememberMe };
            },
            onSuccess: ({ res, rememberMe }) => {
                if (res?.status === 200) {
                    const data = res.data;
                    localStorage.setItem("access_token", data.access);
                    localStorage.setItem("refresh_token", data.refresh);
                    localStorage.setItem("user_id", data.user.id);
                    localStorage.setItem("user_email", data.user.email);
                    localStorage.setItem("user_name", data.user.username);

                    if (rememberMe) {
                        localStorage.setItem("saved_username", data.user.username);
                    } else {
                        localStorage.removeItem("saved_username");
                    }

                    navigate("/dashboard");
                }
            },
            onError: (err: any) => {
                setErrorMessage(
                    err.response?.status === 401
                        ? "Invalid username or password. Please try again."
                        : "Wrong credentials or the user does not exist."
                );
            },
        });
        return { ...mutation, errorMessage };
    };


    const useMutationRegister = () => {
        const { toast } = useToast();
        const navigate = useNavigate();
        return useMutation({
            mutationFn: async (data: IUserRegisterData) => register(data),
            onSuccess: () => {
                navigate("/login");
                toast({
                    title: "Account created", 
                    description: "Account created successfully"
                })
            },
            onError: (err: any) => {
                toast({
                    title: "Error",
                    description: getApiErrorMessage(err, "Error creating account")
                })
            }
        })
    }

    return { useMutationLogin, useMutationRegister, useMutationResetPasswordEmail, useMutationResetPassword };
}
export default useMutationAuth;