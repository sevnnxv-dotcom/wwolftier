import type { QueryKey, UseMutationOptions, UseMutationResult, UseQueryOptions, UseQueryResult } from "@tanstack/react-query";
import type { Account, HealthStatus, Kit, Player, PlayerInput, PlayerUpdate, StaffInput, StaffMember, TierInput } from "./api.schemas";
import { customFetch } from "../custom-fetch";
import type { ErrorType, BodyType } from "../custom-fetch";
type AwaitedInput<T> = PromiseLike<T> | T;
type Awaited<O> = O extends AwaitedInput<infer T> ? T : never;
type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];
/**
 * Returns server health status
 * @summary Health check
 */
export declare const getHealthCheckUrl: () => string;
export declare const healthCheck: (options?: RequestInit) => Promise<HealthStatus>;
export declare const getHealthCheckQueryKey: () => readonly ["/api/healthz"];
export declare const getHealthCheckQueryOptions: <TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData> & {
    queryKey: QueryKey;
};
export type HealthCheckQueryResult = NonNullable<Awaited<ReturnType<typeof healthCheck>>>;
export type HealthCheckQueryError = ErrorType<unknown>;
/**
 * @summary Health check
 */
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary Get the signed-in account role
 */
export declare const getGetCurrentAccountUrl: () => string;
export declare const getCurrentAccount: (options?: RequestInit) => Promise<Account>;
export declare const getGetCurrentAccountQueryKey: () => readonly ["/api/me"];
export declare const getGetCurrentAccountQueryOptions: <TData = Awaited<ReturnType<typeof getCurrentAccount>>, TError = ErrorType<void>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getCurrentAccount>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getCurrentAccount>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetCurrentAccountQueryResult = NonNullable<Awaited<ReturnType<typeof getCurrentAccount>>>;
export type GetCurrentAccountQueryError = ErrorType<void>;
/**
 * @summary Get the signed-in account role
 */
export declare function useGetCurrentAccount<TData = Awaited<ReturnType<typeof getCurrentAccount>>, TError = ErrorType<void>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getCurrentAccount>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary List helpers and testers
 */
export declare const getListStaffUrl: () => string;
export declare const listStaff: (options?: RequestInit) => Promise<StaffMember[]>;
export declare const getListStaffQueryKey: () => readonly ["/api/staff"];
export declare const getListStaffQueryOptions: <TData = Awaited<ReturnType<typeof listStaff>>, TError = ErrorType<void>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listStaff>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listStaff>>, TError, TData> & {
    queryKey: QueryKey;
};
export type ListStaffQueryResult = NonNullable<Awaited<ReturnType<typeof listStaff>>>;
export type ListStaffQueryError = ErrorType<void>;
/**
 * @summary List helpers and testers
 */
export declare function useListStaff<TData = Awaited<ReturnType<typeof listStaff>>, TError = ErrorType<void>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listStaff>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary Add or change a helper or tester
 */
export declare const getUpsertStaffMemberUrl: () => string;
export declare const upsertStaffMember: (staffInput: StaffInput, options?: RequestInit) => Promise<StaffMember>;
export declare const getUpsertStaffMemberMutationOptions: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof upsertStaffMember>>, TError, {
        data: BodyType<StaffInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof upsertStaffMember>>, TError, {
    data: BodyType<StaffInput>;
}, TContext>;
export type UpsertStaffMemberMutationResult = NonNullable<Awaited<ReturnType<typeof upsertStaffMember>>>;
export type UpsertStaffMemberMutationBody = BodyType<StaffInput>;
export type UpsertStaffMemberMutationError = ErrorType<void>;
/**
 * @summary Add or change a helper or tester
 */
export declare const useUpsertStaffMember: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof upsertStaffMember>>, TError, {
        data: BodyType<StaffInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof upsertStaffMember>>, TError, {
    data: BodyType<StaffInput>;
}, TContext>;
/**
 * @summary Remove a helper or tester role
 */
export declare const getRemoveStaffMemberUrl: (identifier: string) => string;
export declare const removeStaffMember: (identifier: string, options?: RequestInit) => Promise<void>;
export declare const getRemoveStaffMemberMutationOptions: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof removeStaffMember>>, TError, {
        identifier: string;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof removeStaffMember>>, TError, {
    identifier: string;
}, TContext>;
export type RemoveStaffMemberMutationResult = NonNullable<Awaited<ReturnType<typeof removeStaffMember>>>;
export type RemoveStaffMemberMutationError = ErrorType<void>;
/**
 * @summary Remove a helper or tester role
 */
export declare const useRemoveStaffMember: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof removeStaffMember>>, TError, {
        identifier: string;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof removeStaffMember>>, TError, {
    identifier: string;
}, TContext>;
/**
 * @summary List all player records
 */
export declare const getGetPlayersUrl: () => string;
export declare const getPlayers: (options?: RequestInit) => Promise<Player[]>;
export declare const getGetPlayersQueryKey: () => readonly ["/api/players"];
export declare const getGetPlayersQueryOptions: <TData = Awaited<ReturnType<typeof getPlayers>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getPlayers>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getPlayers>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetPlayersQueryResult = NonNullable<Awaited<ReturnType<typeof getPlayers>>>;
export type GetPlayersQueryError = ErrorType<unknown>;
/**
 * @summary List all player records
 */
export declare function useGetPlayers<TData = Awaited<ReturnType<typeof getPlayers>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getPlayers>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary Add a player
 */
export declare const getCreatePlayerUrl: () => string;
export declare const createPlayer: (playerInput: PlayerInput, options?: RequestInit) => Promise<Player>;
export declare const getCreatePlayerMutationOptions: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createPlayer>>, TError, {
        data: BodyType<PlayerInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof createPlayer>>, TError, {
    data: BodyType<PlayerInput>;
}, TContext>;
export type CreatePlayerMutationResult = NonNullable<Awaited<ReturnType<typeof createPlayer>>>;
export type CreatePlayerMutationBody = BodyType<PlayerInput>;
export type CreatePlayerMutationError = ErrorType<void>;
/**
 * @summary Add a player
 */
export declare const useCreatePlayer: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createPlayer>>, TError, {
        data: BodyType<PlayerInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof createPlayer>>, TError, {
    data: BodyType<PlayerInput>;
}, TContext>;
/**
 * @summary Edit a player profile
 */
export declare const getUpdatePlayerUrl: (name: string) => string;
export declare const updatePlayer: (name: string, playerUpdate: PlayerUpdate, options?: RequestInit) => Promise<Player>;
export declare const getUpdatePlayerMutationOptions: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updatePlayer>>, TError, {
        name: string;
        data: BodyType<PlayerUpdate>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof updatePlayer>>, TError, {
    name: string;
    data: BodyType<PlayerUpdate>;
}, TContext>;
export type UpdatePlayerMutationResult = NonNullable<Awaited<ReturnType<typeof updatePlayer>>>;
export type UpdatePlayerMutationBody = BodyType<PlayerUpdate>;
export type UpdatePlayerMutationError = ErrorType<void>;
/**
 * @summary Edit a player profile
 */
export declare const useUpdatePlayer: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updatePlayer>>, TError, {
        name: string;
        data: BodyType<PlayerUpdate>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof updatePlayer>>, TError, {
    name: string;
    data: BodyType<PlayerUpdate>;
}, TContext>;
/**
 * @summary Remove a player and all of their tiers
 */
export declare const getDeletePlayerUrl: (name: string) => string;
export declare const deletePlayer: (name: string, options?: RequestInit) => Promise<void>;
export declare const getDeletePlayerMutationOptions: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deletePlayer>>, TError, {
        name: string;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof deletePlayer>>, TError, {
    name: string;
}, TContext>;
export type DeletePlayerMutationResult = NonNullable<Awaited<ReturnType<typeof deletePlayer>>>;
export type DeletePlayerMutationError = ErrorType<void>;
/**
 * @summary Remove a player and all of their tiers
 */
export declare const useDeletePlayer: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deletePlayer>>, TError, {
        name: string;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof deletePlayer>>, TError, {
    name: string;
}, TContext>;
/**
 * @summary Add or change a kit tier
 */
export declare const getAssignPlayerTierUrl: (name: string) => string;
export declare const assignPlayerTier: (name: string, tierInput: TierInput, options?: RequestInit) => Promise<Player>;
export declare const getAssignPlayerTierMutationOptions: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof assignPlayerTier>>, TError, {
        name: string;
        data: BodyType<TierInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof assignPlayerTier>>, TError, {
    name: string;
    data: BodyType<TierInput>;
}, TContext>;
export type AssignPlayerTierMutationResult = NonNullable<Awaited<ReturnType<typeof assignPlayerTier>>>;
export type AssignPlayerTierMutationBody = BodyType<TierInput>;
export type AssignPlayerTierMutationError = ErrorType<void>;
/**
 * @summary Add or change a kit tier
 */
export declare const useAssignPlayerTier: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof assignPlayerTier>>, TError, {
        name: string;
        data: BodyType<TierInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof assignPlayerTier>>, TError, {
    name: string;
    data: BodyType<TierInput>;
}, TContext>;
/**
 * @summary Remove a kit tier
 */
export declare const getRemovePlayerTierUrl: (name: string, kit: Kit) => string;
export declare const removePlayerTier: (name: string, kit: Kit, options?: RequestInit) => Promise<Player>;
export declare const getRemovePlayerTierMutationOptions: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof removePlayerTier>>, TError, {
        name: string;
        kit: Kit;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof removePlayerTier>>, TError, {
    name: string;
    kit: Kit;
}, TContext>;
export type RemovePlayerTierMutationResult = NonNullable<Awaited<ReturnType<typeof removePlayerTier>>>;
export type RemovePlayerTierMutationError = ErrorType<void>;
/**
 * @summary Remove a kit tier
 */
export declare const useRemovePlayerTier: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof removePlayerTier>>, TError, {
        name: string;
        kit: Kit;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof removePlayerTier>>, TError, {
    name: string;
    kit: Kit;
}, TContext>;
export {};
//# sourceMappingURL=api.d.ts.map