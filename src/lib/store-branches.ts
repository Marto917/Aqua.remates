/**
 * Sucursales de display (footer / contacto / locales).
 * El retiro en checkout sigue siendo solo la casa central (`storeAddress`).
 */
export type StoreBranchDisplay = {
  name: string;
  address: string;
  /** Solo la central es punto de retiro. */
  isPickup: boolean;
};

export function getStoreBranches(settings: {
  storeAddress?: string | null;
  branchCentralName?: string | null;
  branchSecondaryName?: string | null;
  branchSecondaryAddress?: string | null;
}): StoreBranchDisplay[] {
  const branches: StoreBranchDisplay[] = [];
  const centralAddress = settings.storeAddress?.trim() ?? "";
  const centralName = settings.branchCentralName?.trim() || "Casa central";
  if (centralAddress) {
    branches.push({ name: centralName, address: centralAddress, isPickup: true });
  }

  const secondaryAddress = settings.branchSecondaryAddress?.trim() ?? "";
  const secondaryName = settings.branchSecondaryName?.trim() || "Sucursal 2";
  if (secondaryAddress) {
    branches.push({ name: secondaryName, address: secondaryAddress, isPickup: false });
  }

  return branches;
}
