export function getJwtSecret() {
    return process.env.JWT_SECRET || "replace-with-a-long-random-secret";
}
