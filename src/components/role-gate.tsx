import type React from 'react';

import { useRoles } from '@/lib/providers/roles-provider';

function RoleGate({
  allowRoles,
  children,
}: {
  allowRoles: string[];
  children: React.ReactNode;
}) {
  const { roles, activeRole } = useRoles();

  // When an active profile is selected, gate strictly on that profile only.
  // When activeRole is null (initialising), fall back to checking all roles so
  // there is no flash of "access denied" while the store hydrates.
  const isAllowed =
    activeRole !== null
      ? allowRoles.includes(activeRole)
      : roles?.some((role: string) => allowRoles.includes(role));

  if (!isAllowed) {
    return null;
  }

  return children;
}

export default RoleGate;

