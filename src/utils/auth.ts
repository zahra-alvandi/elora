const AUTH_KEY = "elora-authenticated";
const USER_KEY = "elora-user";

export function isAuthenticated(): boolean {
  return (
    localStorage.getItem(AUTH_KEY) === "true" ||
    sessionStorage.getItem(AUTH_KEY) === "true"
  );
}

export function getCurrentUser() {
  const savedUser = localStorage.getItem(USER_KEY);

  if (!savedUser) return null;

  try {
    return JSON.parse(savedUser) as {
      name: string;
      email: string;
      password: string;
    };
  } catch {
    return null;
  }
}

export function logout() {
  localStorage.removeItem(AUTH_KEY);
  sessionStorage.removeItem(AUTH_KEY);
}
