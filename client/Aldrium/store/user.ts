import { create } from "zustand";
type MatchUser = {
    id: string;
    name: string;
    bio: string;
    interests: string[];
    semanticScore: number;
    matchPercentage: number;
    avatar: string|null,
    email:string;
    following:boolean;
};



type UserState = {
    users: MatchUser[];

    savedUser: (user: MatchUser[]) => void;
};

type CreateUserProfle = {
    userName: string | undefined | null;
    email: string;
    bio: string | undefined | null;
    avatar: string | undefined | null;
    interest: string[] | undefined | null;
    fileName: string | undefined | null;
}

type ProfileState = {
    profile: CreateUserProfle;
    saveProfile: (data: Partial<CreateUserProfle>) => void;
}

const useBear = create<UserState>((set) => ({
    users: [],
    savedUser: (users) =>
        set(() => ({
            users: users,
        })),
}));


const setProfile = create<ProfileState>((set) => ({
    profile: {
        userName: null,
        email: "",
        bio: null,
        avatar: null,
        interest: [],
        fileName: null
    },
    saveProfile: (data) =>
        set((state) => ({
            profile: {
                ...state.profile,
                ...data,
            },
        })),
}))

type UserStates = {
    id: string;
    email: string;
};

type UserDataState = {
    user: UserStates;

    setUser: (data: Partial<UserStates>) => void;

    clearUser: () => void;
};

const userData = create<UserDataState>((set) => ({

    user: {
        id: "",
        email: "",
    },

    setUser: (data) =>
        set((s)=>(
            {
                user:{
                    ...s.user,
                    ...data,
                }
            }
        )),

    clearUser: () =>
        set({
            user: {
                id: "",
                email: "",
            },
        }),

}));


export default useBear;
export { MatchUser, setProfile, userData }