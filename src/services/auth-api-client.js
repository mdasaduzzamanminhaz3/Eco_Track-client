import axios from "axios";
import { API_BASE_URL } from "./api-config";

const authApiClient = axios.create({ baseURL: API_BASE_URL });

authApiClient.interceptors.request.use(
  (config) => {
    const storedTokens = localStorage.getItem("authTokens");
    if (storedTokens) {
      try {
        const tokenObj = JSON.parse(storedTokens);
        if (tokenObj?.access) {
          config.headers.Authorization = `Bearer ${tokenObj.access}`;
        }
      } catch {
        // Corrupt token storage — send the request without auth.
      }
    }
    return config;
  },
  (error) => Promise.reject(error),
);

export default authApiClient;
