import axios from 'axios';

const BASE_URL = "https://arqonz.com";  // Your Pimcore base URL

// Function to send OTP
// export const sendOTP = async (email: string) => {
//     try {
//         const response = await axios.post(`${BASE_URL}/send-login-otp`, { username: email });
//         return response.data;
//     } catch (error) {
//         return { success: false, message: (error as any).response?.data?.message || "Error sending OTP" };
//     }
// };

// Function to request OTP
export const requestOTP = async (email: string) => {
    try {
        console.log(`Sending OTP request for: ${email}`); // Debugging log

        const response = await axios.post(
        `${BASE_URL}/send-login-otp`,
        { username: email },
        {
            headers: {
            "Content-Type": "application/json",
            },
        }
        );

        console.log("OTP Request Success:", response.data); // Debugging log
        return response.data;
    } catch (error: any) {
        if (error.response) {
        console.error("OTP Request Failed:", error.response.data);
        } else {
        console.error("Network Error:", error.message);
        }
        throw error;
    }
};

// Function to verify OTP
export const verifyOTP = async (email: string, otp: string) => {
    try {
        const response = await axios.post(`${BASE_URL}/verify-otp`, { username: email, otp });
        return response.data;
    } catch (error) {
        return { success: false, message: (error as any).response?.data?.message || "Error verifying OTP" };
    }
};

// Function to register new user
export const registerUser = async (userData: {
  profession: string;
  email: string;
  phone: string;
  password: string;
  firstName: string;
  lastName: string;
  agentId: string;
  countryCode: string;
  couponCode: string;
}) => {
  try {
      const response = await axios.post(
      `${BASE_URL}/account/register-mobile`,
      userData,
      {
          headers: {
          "Content-Type": "application/json",
          },
      }
      );
      if (response.data.success) {
          return {
            success: true,
            message: response.data.message,
            userId: response.data.userId, // The backend should return this
            customerType: response.data.profession,
          };
      }
        
      return response.data;
  } catch (error: any) {
      if (error.response) {
      console.error("Registration Failed:", error.response.data);
      return { success: false, message: error.response.data.message || "Registration failed" };
      }
      console.error("Network Error:", error.message);
      return { success: false, message: "Network error occurred" };
  }
};

// Function to fetch architects list
export const fetchArchitects = async (page: number = 1, limit: number = 10) => {
    try {
        const response = await axios.get(
            `${BASE_URL}/api/architects?page=${page}&limit=${limit}`,
            {
                headers: {
                    "Content-Type": "application/json",
                }
            }
        );
        return response.data;
    } catch (error: any) {
        if (error.response) {
            console.error("Failed to fetch architects:", error.response.data);
            return { success: false, message: error.response.data.message || "Failed to fetch architects" };
        }
        console.error("Network Error:", error.message);
        return { success: false, message: "Network error occurred" };
    }
};


// For Details Verification newlyAdded

// Function to check verification status
export const checkVerificationStatus = async (userId: string) => {
    try {
      const response = await axios.get(`${BASE_URL}/account-verification-status/${userId}`);
      return response.data;
    } catch (error: any) {
      if (error.response) {
        return error.response.data;
      }
      return {
        success: false,
        message: 'Network error. Please check your connection.'
      };
    }
  };
  
  // Function to submit OTPs
  export const submitOtp = async (userId: string, emailOtp: string, phoneOtp: string) => {
    try {
      const response = await axios.post(`${BASE_URL}/verify-account-otp`, {
        userId,
        emailOtp,
        phoneOtp
      });
      return response.data;
    } catch (error: any) {
      if (error.response) {
        return error.response.data;
      }
      return {
        success: false,
        message: 'Network error. Please check your connection.'
      };
    }
  };
  
  // Function to resend OTPs
  export const resendOtp = async (userId: string, type: 'email' | 'phone') => {
    try {
      const response = await axios.post(`${BASE_URL}/resend-account-otp`, {
        userId,
        type
      });
      return response.data;
    } catch (error: any) {
      if (error.response) {
        return error.response.data;
      }
      return {
        success: false,
        message: 'Network error. Please check your connection.'
      };
    }
  };


//   PortfolioSubmission
export const checkPortfolioActiveStatus = async (customerID: string) => {
    try {
      const response = await fetch(`${BASE_URL}/api/check-portfolio-status/${customerID}`);
      return await response.json();
    } catch (error) {
      console.error('Error checking portfolio status:', error);
      return { success: false, message: 'Network error' };
    }
};


export const loginWithPassword = async (email: string, password: string) => {
    try {
        const response = await axios.post(
            `${BASE_URL}/login-with-password`,
            { username: email, password },
            {
                headers: {
                    "Content-Type": "application/json",
                },
            }
        );
        return response.data;
    } catch (error: any) {
        if (error.response) {
            console.error("Password Login Failed:", error.response.data);
            return { 
                success: false, 
                message: error.response.data.message || "Invalid credentials" 
            };
        }
        console.error("Network Error:", error.message);
        return { success: false, message: "Network error occurred" };
    }
};
  
  export const getCities = async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/get-cities`);
      return await response.json();
    } catch (error) {
      console.error('Error fetching cities:', error);
      return { success: false, message: 'Network error' };
    }
  };
