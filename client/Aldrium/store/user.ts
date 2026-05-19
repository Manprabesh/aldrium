import { create } from "zustand";
type MatchUser = {
    id: string;
    name: string;
    bio: string;
    interests: string[];
    semanticScore: number;
    matchPercentage: number;
};



type UserState = {
    users: MatchUser[];

    savedUser: (user: MatchUser[]) => void;
};

const useBear = create<UserState>((set) => ({
    users: [],
    savedUser: (users) =>
        set(() => ({
            users:users,
        })),
}));
export default useBear;
export { MatchUser }