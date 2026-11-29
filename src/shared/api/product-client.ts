import { ApiError, parseApiProblem, type ApiProblem } from "@/shared/api/base";
import { decryptPayload } from "@/shared/lib/crypto";

const CLIENT_ENCRYPTION_SECRET =
  process.env.NEXT_PUBLIC_ENCRYPTION_SECRET || "";
const CLIENT_ENCRYPTION_SALT = process.env.NEXT_PUBLIC_ENCRYPTION_SALT || "";

let sessionRequest: Promise<void> | undefined;

async function ensureSession() {
  if (!sessionRequest) {
    sessionRequest = fetch("/api/session", {
      method: "POST",
      credentials: "same-origin",
      headers: { accept: "application/json" },
    })
      .then(async (response) => {
        if (!response.ok) {
          sessionRequest = undefined;
          let problem: ApiProblem | undefined;
          try {
            problem = parseApiProblem(await response.json());
          } catch {
            // Preserve the typed transport error when the BFF has no JSON body.
          }
          throw new ApiError(response.status, response.statusText, problem);
        }
      })
      .catch((error) => {
        // Do not permanently cache a transient bootstrap/network failure.
        sessionRequest = undefined;
        throw error;
      });
  }
  return sessionRequest;
}

export async function fetchProductAction<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  await ensureSession();
  const response = await fetch(`/api/proxy${endpoint}`, {
    ...options,
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string> | undefined),
    },
  });
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      // The anonymous session is no longer accepted by the backend; drop the
      // cached bootstrap so the next request mints a fresh one.
      sessionRequest = undefined;
    }
    let problem: ApiProblem | undefined;
    try {
      problem = parseApiProblem(await response.json());
    } catch {
      // The caller still receives the status even for a non-JSON failure.
    }
    throw new ApiError(response.status, response.statusText, problem);
  }
  const payload = await response.json();
  if (payload && typeof payload === "object" && "encrypted" in payload) {
    return (await decryptPayload(
      payload.encrypted,
      CLIENT_ENCRYPTION_SECRET,
      CLIENT_ENCRYPTION_SALT,
    )) as T;
  }
  return payload as T;
}
