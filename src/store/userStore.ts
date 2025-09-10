import { useMutation } from "@tanstack/react-query";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import userService, { type LoginReq, type RegisterReq } from "@/api/services/userService";

import { toast } from "sonner";
import type { UserInfo, UserToken, KickspaceUserInfo } from "#/entity";
import { StorageEnum } from "#/enum";

type UserStore = {
	userInfo: Partial<UserInfo>;
	kickspaceUserInfo: Partial<KickspaceUserInfo>;
	userToken: UserToken;

	actions: {
		setUserInfo: (userInfo: UserInfo) => void;
		setKickspaceUserInfo: (userInfo: KickspaceUserInfo) => void;
		setUserToken: (token: UserToken) => void;
		clearUserInfoAndToken: () => void;
	};
};

const useUserStore = create<UserStore>()(
	persist(
		(set) => ({
			userInfo: {},
			kickspaceUserInfo: {},
			userToken: {},
			actions: {
				setUserInfo: (userInfo) => {
					set({ userInfo });
				},
				setKickspaceUserInfo: (kickspaceUserInfo) => {
					set({ kickspaceUserInfo });
				},
				setUserToken: (userToken) => {
					set({ userToken });
				},
				clearUserInfoAndToken() {
					set({ userInfo: {}, kickspaceUserInfo: {}, userToken: {} });
				},
			},
		}),
		{
			name: "userStore", // name of the item in the storage (must be unique)
			storage: createJSONStorage(() => localStorage), // (optional) by default, 'localStorage' is used
			partialize: (state) => ({
				[StorageEnum.UserInfo]: state.userInfo,
				[StorageEnum.UserToken]: state.userToken,
				kickspaceUserInfo: state.kickspaceUserInfo,
			}),
		},
	),
);

export const useUserInfo = () => useUserStore((state) => state.userInfo);
export const useKickspaceUserInfo = () => useUserStore((state) => state.kickspaceUserInfo);
export const useUserToken = () => useUserStore((state) => state.userToken);
export const useUserPermissions = () => useUserStore((state) => state.userInfo.permissions || []);
export const useUserRoles = () => useUserStore((state) => state.userInfo.roles || []);
export const useUserActions = () => useUserStore((state) => state.actions);

export const useSignIn = () => {
	const { setUserToken, setKickspaceUserInfo } = useUserActions();

	const signInMutation = useMutation({
		mutationFn: userService.login,
	});

	const signIn = async (data: LoginReq) => {
		try {
			const res = await signInMutation.mutateAsync(data);
			const { user, access_token, refresh_token } = res;
			setUserToken({ accessToken: access_token, refreshToken: refresh_token });
			if (user) {
				setKickspaceUserInfo(user);
			}
		} catch (err: any) {
			const message = err?.message || err?.response?.data?.message || 'Login failed';
			toast.error(message, {
				position: "top-center",
			});
			throw err;
		}
	};

	return signIn;
};

export const useSignUp = () => {
	const signUpMutation = useMutation({
		mutationFn: userService.register,
	});

	const signUp = async (data: RegisterReq) => {
		try {
			const res = await signUpMutation.mutateAsync(data);
			toast.success(res.message || 'Registration successful!', {
				position: "top-center",
			});
			return res;
		} catch (err: any) {
			const message = err?.message || err?.response?.data?.message || 'Registration failed';
			toast.error(message, {
				position: "top-center",
			});
			throw err;
		}
	};

	return signUp;
};

export const useSignOut = () => {
	const { clearUserInfoAndToken } = useUserActions();
	const userToken = useUserToken();

	const signOutMutation = useMutation({
		mutationFn: userService.logout,
	});

	const signOut = async () => {
		try {
			if (userToken.refreshToken) {
				await signOutMutation.mutateAsync({ refresh_token: userToken.refreshToken });
			}
		} catch (err) {
			// Ignore logout API errors and proceed with clearing local state
			console.warn('Logout API failed:', err);
		} finally {
			clearUserInfoAndToken();
			toast.success('Signed out successfully', {
				position: "top-center",
			});
		}
	};

	return signOut;
};

export default useUserStore;
