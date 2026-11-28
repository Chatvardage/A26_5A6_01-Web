export type RoleServeur = 'admin' | 'proprietaire' | 'moderateur' | 'membre';

export const PERMISSIONS = {
  VOIR_SALON: 1,
  ECRIRE: 2,
  GERER_MESSAGES: 4,
  GERER_SALONS: 8,
  EXPULSER: 16,
  BANNIR: 32,
  INVITER: 64,
  GERER_ROLES: 128,
  GERER_SERVEUR: 256,
  ADMINISTRATEUR: 512,
} as const;

export type RoleInfo = { id: string; position: number };

export type ServeurPermissions = {
  monRole: RoleServeur | null;
  mesPermissions: number;
  mesRoles: string[];
  roles: RoleInfo[];
};

const SOMMET = Number.MAX_SAFE_INTEGER;

export function aPermission(permissions: unknown, bit: number): boolean {
  return typeof permissions === 'number' && (permissions & bit) === bit;
}

export function positionMembre(
  serveur: Pick<ServeurPermissions, 'roles'>,
  roleIds: string[],
  role: RoleServeur | null | undefined
): number {
  if (role === 'admin') return SOMMET;
  if (role === 'proprietaire') return SOMMET - 1;
  return Math.max(
    0,
    ...serveur.roles
      .filter((r) => roleIds.includes(r.id))
      .map((r) => r.position)
  );
}

export function peutExpulser(
  serveur: ServeurPermissions,
  cible: { roles: string[]; role: RoleServeur | null | undefined }
): boolean {
  return (
    aPermission(serveur.mesPermissions, PERMISSIONS.EXPULSER) &&
    positionMembre(serveur, serveur.mesRoles, serveur.monRole) >
      positionMembre(serveur, cible.roles, cible.role)
  );
}

export function initialesServeur(nom: string): string {
  const mots = nom.trim().split(/\s+/).filter(Boolean);
  return mots
    .slice(0, 2)
    .map((mot) => mot.charAt(0).toUpperCase())
    .join('');
}
