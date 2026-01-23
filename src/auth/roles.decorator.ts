import { SetMetadata } from '@nestjs/common';
import { UserTypes } from '../user/user.types';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserTypes[]) => SetMetadata(ROLES_KEY, roles);
