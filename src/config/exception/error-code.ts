export type ErrorCode =
    | "error-user-not-found"
    | "error-user-exist"
    | "error-password-wrong"
    | "error-old-password-wrong"
    | "error-duplicate-new-password"
    | "error-mimetype-invalid"
    | "error-network-restricted"
    | "error-unauthorized"
    | "error-forbidden"
    | "error-one-signal-id-not-found"
    | "error-topic-not-found"
    | "error-topic-subscribed"
    | "error-topic-subscription-limit-exceed";
