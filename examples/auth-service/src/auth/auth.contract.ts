// Public contract of the auth module. Protected: changing it together with code fails `mmf diff`.
export interface SignInRequest {
  email: string;
  password: string;
}

export type SignInResult =
  | { ok: true; token: string }
  | { ok: false; error: "INVALID_CREDENTIALS" | "ACCOUNT_LOCKED" };
