import axios from "axios";
import * as SecureStore from "expo-secure-store";
const authURL = "http://13.202.87.170/api/v1/auth";
const profileURL = "http://10.50.8.191:3003/api/v1"

type RegisterCredentials = {
    email: string;
    password: string;
};

type RegisterResponse = {
    success: boolean;
    message: string;
};

type OTPResponse = {
    success: boolean;
    message: string;
    accessToken: string;
}

type OTPCredentials = {
    email: string;
    otp: string;
}

type loginResponse = {
    success: boolean;
    message: string;
    accessToken: string;
    refreshToken: string;
    isVerified: boolean;
    user: {
        id: string,
        email: string,
    }
}


export const register = async (
    credentials: RegisterCredentials
): Promise<RegisterResponse | null> => {
    try {
        console.log("register--->", credentials)
        const response = await axios.post<RegisterResponse>(
            `${authURL}/register`,
            credentials  // matches req.body in your controller
        );
        console.log(response)

        console.log("response", response.data);
        return response.data;

    } catch (error) {
        console.log(error)
        // if (axios.isAxiosError(error)) {
        //   // Your controller sends error details in response body
        //   console.error("Register failed:", error.response?.data?.message);
        //   return error.response?.data ?? null;
        // }
        return null;
    }
};


export const sendOTP = async (credentials: OTPCredentials): Promise<loginResponse | null> => {
    try {
        console.log("sending otp", credentials)
        const response = await axios.post<loginResponse>(`${authURL}/otp-verification`, credentials);
        console.log("otp response", response.data);
        if (!response?.data.success) {
            console.log("Checking response -->", response.data.success);
            throw new Error(response.data.message)
        }
        await SecureStore.setItemAsync("accessToken", response.data.accessToken);
        await SecureStore.setItemAsync("refreshToken", response.data.refreshToken);
        return response.data;
    } catch (error) {
        console.log("OTP verification error", error);
        return null;
    }
}

export const login = async (credentials: RegisterCredentials): Promise<loginResponse | null> => {
    try {
        const response = await axios.post<loginResponse>(`${authURL}/login`, credentials);
        console.log("otp response", response.data);
        if (!response?.data.success) {
            console.log("response error", response)
            throw new Error(response.data.message)
        }
        await SecureStore.setItemAsync("accessToken", response.data.accessToken);
        await SecureStore.setItemAsync("refreshToken", response.data.refreshToken);
        return response.data;
    } catch (error) {
        console.error("login error", error);
        return null
    }
}

export const logout = async (credentials: RegisterCredentials): Promise<loginResponse | null> => {
    try {
        const response = await axios.post<loginResponse>(`${authURL}/logout`, credentials);
        console.log("otp response", response.data);
        if (!response?.data.success) {
            throw new Error(response.data.message)
        }
        SecureStore.setItem("authToken", response.data.accessToken);
        return response.data;
    } catch (error) {
        console.error(error);
        return null
    }
}

export const generateAccessToken = async (): Promise<{ accessToken: string } | null> => {
    try {
        const token = await SecureStore.getItemAsync("refreshToken");
        const response = await axios.get<{ accessToken: string }>(`${authURL}/get-token`, {
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
        })

        return response.data;
    } catch (error) {
        return null;
    }
}

type ProfileResponse = {
    success: boolean;
    message: string;
    id: string
}

type CreateUserProfle = {
    userName: string | undefined | null;
    email: string | undefined | null;
    bio: string | undefined | null;
    // avatar: string | undefined | null;
    interest: string[] | undefined | null;
    // fileName: string | undefined | null;
}


export const createProfile = async (credentials: CreateUserProfle): Promise<ProfileResponse | null> => {
    try {
        const response = await axios.post<ProfileResponse>(`${profileURL}/create-user`, credentials);
        if (!response?.data.success) {
            throw new Error(response.data.message)
        }
        console.log("profile --->", response.data);
        return response.data;

    } catch (error) {
        console.log("profile setup error", error);
        return null;
    }
}


type UploadProfileImgPayload = {
    email: string;
    fileName: string;
    contentType: string;
};

type UploadProfileImgResponse = {
    message: string;
    success: boolean;
    url: string;
};

export const uploadProfileImg = async (
    data: UploadProfileImgPayload
): Promise<UploadProfileImgResponse | null> => {

    try {

        const response =
            await axios.post<UploadProfileImgResponse>(
                `${profileURL}/upload-avatar`,
                {
                    email: data.email,
                    fileName: data.fileName,
                    contentType: data.contentType,
                }
            );

        return response.data;

    } catch (error) {

        console.log(
            "Upload URL API Error",
            error
        );

        return null;
    }
};



type SaveImgToDBPayload = {
    email: string | null;
};

type SaveImgToDBResponse = {
    success: boolean;
    message: string;

    data: {
        url: string;
    };
};

export const saveImgToDB = async (
    payload: SaveImgToDBPayload
): Promise<SaveImgToDBResponse | null> => {

    try {

        const response =
            await axios.post<SaveImgToDBResponse>(
                `${profileURL}/save-avatar`,
                {
                    userId: payload.email,
                }
            );

        return response.data;

    } catch (error) {

        console.log(
            "Save Image API Error",
            error
        );

        return null;
    }
};


type GetProfileImageResponse = {
    success: boolean;
    avatarURL: string;
};

export const getProfileImage = async (
    userId: string
): Promise<GetProfileImageResponse | null> => {

    try {

        const response =
            await axios.get<GetProfileImageResponse>(
                `${profileURL}/get-avatar/${userId}`
            );

        return response.data;

    } catch (error) {

        console.log(
            "Get Profile Image API Error",
            error
        );

        return null;
    }
};


type CheckProfilePayload = {
    email: string;
};

type CheckProfileResponse = {
    success: boolean;
    message: string;
};

export const checkProfile = async (
    payload: CheckProfilePayload
): Promise<CheckProfileResponse | null> => {

    try {
        console.log("checking profileee")
        const response =
            await axios.post<CheckProfileResponse>(
                `${profileURL}/is-verified`,
                {
                    email: payload.email,
                }
            );
        console.log()
        return response.data;

    } catch (error) {

        console.log(
            "Check Profile API Error",
            error
        );

        return null;
    }
};


type QueryUserPayload = {
    query: string;
    email: string
};

type QueryUserResult = {
    id: string;

    name: string;

    bio: string;

    interests: string[];

    semanticScore: number;

    matchPercentage: number;
    avatar: string | null;
    email: string;
};

type QueryUserResponse = {
    success: boolean;

    query: string;

    count: number;

    results: QueryUserResult[];
};

export const queryUser = async (
    payload: QueryUserPayload,
): Promise<QueryUserResponse | null> => {

    try {

        const response =
            await axios.get<QueryUserResponse>(
                `${profileURL}/get-user/${payload.email}`,
                {
                    params: {
                        query: payload.query,
                    },
                }
            );

        return response.data;

    } catch (error) {

        console.log(
            "Query User API Error",
            error
        );

        return null;
    }
};


type UserProfile = {
    id: string;
    userName: string;
    email: string;
    bio: string;
    interests: string[];
    profilePhotoURL: string | null;
    isVerified: boolean;
    createdAt: string;
    followersCount: number;
    followingCount: number;
    followers: [];

};

type GetUserProfileResponse = {
    success: boolean;
    profile: UserProfile;
};

export const getUserProfile = async (
    userMail: string | null
): Promise<GetUserProfileResponse | null> => {

    try {

        const response =
            await axios.get<GetUserProfileResponse>(
                `${profileURL}/profile/${userMail}`
            );
        console.log("getting user profile", response)
        return response.data;

    } catch (error) {

        console.log(
            "Get User Profile API Error",
            error
        );

        return null;
    }
};


interface FollowUserPayload {
    ownerId: string;
    targetUserId: string;
}

interface FollowUserResponse {
    success: boolean;
    message: string;
}

// ===================================
// API FUNCTION
// ===================================

export const followUser = async (
    payload: FollowUserPayload
): Promise<FollowUserResponse> => {
    const response = await axios.post(
        `${profileURL}/follow-user/${payload.targetUserId}`,
        { followerId: payload.ownerId }
    );
    return response.data;
};

interface Follower {
    success: boolean,
    followers: [],
    following: [],
    followersCount: number,
    followingCount: number,
}


export const getUserFollowerAndFollowing = async (
    userMail: string
): Promise<Follower | null> => {

    try {

        const response =
            await axios.get<Follower>(
                `${profileURL}/get-follower/${userMail}`
            );
        console.log("getting Follower and following", response)
        return response.data;

    } catch (error) {

        console.log(
            "Get Follower and following Error",
            error
        );

        return null;
    }
};