import api from "@/api";
import { API_ENDPOINTS } from "@/shared/routes";
import { ApiResponse } from "@/types/auth.types";
import { WalletResponse } from "@/types/wallet.types";

export const walletService = {
  getWallet: (page = 1, limit = 50) =>
    api.get<ApiResponse<WalletResponse>>(API_ENDPOINTS.WALLET, { params: { page, limit } }),
};
