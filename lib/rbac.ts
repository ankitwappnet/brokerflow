export function canApproveCommissions(role: string): boolean {
  return ["platform_admin", "brokerage_admin"].includes(role)
}

export function canManageUsers(role: string): boolean {
  return ["platform_admin", "brokerage_admin"].includes(role)
}
