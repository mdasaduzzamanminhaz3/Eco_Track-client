import  { useCallback, useEffect, useState } from 'react';
import apiClient from '../services/api-client';
import authApiClient from '../services/auth-api-client';

const useAuth = () => {
    const [user,setUser] = useState(null);
    const [error,setError] = useState("");
    const [loading,setLoading] = useState(true);
    const getToken = () => {
        const token = localStorage.getItem('authTokens');
        return token ? JSON.parse(token) : null;
    };

    const [authTokens, setAuthTokens] = useState(getToken());
    // logout user
    const logoutUser = useCallback(() => {
        setAuthTokens(null);
        setUser(null);
        setLoading(false);
        localStorage.removeItem('authTokens');
    }, []);

    const fetchUserProfile = useCallback(async (tokensToUse) => {
        const tokens = tokensToUse ?? authTokens;
        if (!tokens?.access) return null;
        try {
            // authApiClient attaches the token and transparently refreshes
            // it on a 401 before giving up.
            const response = await authApiClient.get("/auth/users/me/");
            return response.data;
        }catch (error) {
            // Only a definitive 401 (refresh already failed inside the
            // interceptor) ends the session. A network error or a 5xx from
            // the backend must not log the user out.
            if (error.response?.status === 401) {
                logoutUser();
            } else {
                setError("Could not reach the server. Check your connection and reload.");
            }
            return null;
        }
    }, [authTokens, logoutUser]);
    
    
    useEffect(() => {
        let isMounted = true; // flag to track if component is mounted
        const getUser = async () => {
            if (authTokens) {
                const data = await fetchUserProfile(authTokens);
                if (isMounted && data) {
                    setUser(data);
                }
            }
            if (isMounted) setLoading(false);
        };
        getUser();  
        return () => {
            isMounted = false; // cleanup function to set flag to false when component unmounts
        };
    },[authTokens, fetchUserProfile]);

const handleAPIError = (error, defaultMessage = "Something went wrong ! Try again") => {
        if (error.response && error.response.data) {
            const data = error.response.data;
            let errorMessage = defaultMessage;

            if (data.detail) {
                errorMessage = data.detail;
            } else if (typeof data === 'object') {
                // if an objects comes to array form it will be converted to string
                errorMessage = Object.values(data).flat().join("\n");
            } else if (typeof data === 'string') {
                errorMessage = data;
            }

            setError(errorMessage);
            return { success: false, message: errorMessage };
        }
        
        setError(defaultMessage);
        return { success: false, message: defaultMessage };
    };


    //update user profile
    const updateUserProfile = async (data) => {
        setError("");
        try {
            const response = await authApiClient.patch('/auth/users/me/', data);
            setUser(response.data);
            return {success: true, message: "Profile updated successfully"};

        } catch (error) {
            return handleAPIError(error);
        }
    };

    //change password
    const changePassword = async (data) => {
        setError("");
        try {
            await authApiClient.post('/auth/users/set_password/', data);
            return {success: true, message: "Password changed successfully"};
        } catch (error) {
            return handleAPIError(error);
        }
    };

    //login user
    const loginUser = async (userData) => {
        setError("");
        try {
            const response = await apiClient.post('/auth/jwt/create/', userData);
            setAuthTokens(response.data);
            localStorage.setItem('authTokens', JSON.stringify(response.data));

           const profile = await fetchUserProfile(response.data);
           if(profile){
               setUser(profile);
           }

        return {success:true, message: "Login successful !"};
        } catch (error) {
            const msg = error.response?.data.detail || "Login failed ! Please check your credentials and try again.";
            setError(msg);
            return {success: false, message: msg};
        }
    };

    // register user
    const registerUser = async (userData) => {
        setError("");
        try {
            await apiClient.post('/auth/users/', userData);
            // console.log(res.data);
            return {success: true, message: "Registration successful ! Please login to continue."};
        } catch (error) {
            return handleAPIError(error, "Registration failed ! Please check your details and try again.");
        }
    };


    return {
        user,
        error,
        loading,
        loginUser,
        registerUser,
        logoutUser,
        updateUserProfile,
        changePassword,
        authTokens
    };
};

export default useAuth;