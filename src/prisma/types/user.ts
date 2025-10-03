import { User, Role } from "@prisma/client";

export type UserColumns = Pick<
  User,
  | "id"
  | "status"
  | "name"
  | "email"
  | "emailVerified"
  | "createdAt"
  | "updatedAt"
> & {
  roles: Pick<Role, "id" | "name">[];
};