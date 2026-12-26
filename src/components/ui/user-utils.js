export function displayNameOf(user) {
  const full = user ? `${user.first_name || ""} ${user.last_name || ""}`.trim() : "";
  return full || user?.email || "User";
}

export function initialsOf(user) {
  return (
    displayNameOf(user)
      .split(" ")
      .map((w) => w[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U"
  );
}
