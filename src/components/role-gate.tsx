import type React from 'react';

import { useRoles } from '@/lib/providers/roles-provider';

function RoleGate({
  allowRoles,
  children,
}: {
  allowRoles: string[];
  children: React.ReactNode;
}) {
  const { roles } = useRoles();

  // ✅ Check if the user has at least one allowed role
  const isAllowed = roles?.some((role: string) => allowRoles.includes(role));
  if (!isAllowed) {
    return null; // or return a fallback UI like <p>Access denied</p>
  }

  return children;
}

export default RoleGate;
