import { useRouter } from "next/navigation";
import { useGlobalState } from "@/app/context/GlobalState";

export function useLogout() {
  const router = useRouter();
  const { clearChatMessages, setIsLoading } = useGlobalState();

  return () => {
    for (const key of ["token", "u_id", "name", "role", "chatMessages"]) {
      localStorage.removeItem(key);
    }
    clearChatMessages();
    setIsLoading(false);
    router.replace("/auth/login");
  };
}
