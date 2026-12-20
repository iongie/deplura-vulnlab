import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as _ from 'lodash';
import { UserEntity } from '../database/entities/user.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(
    @InjectRepository(UserEntity)
    private readonly usersRepo: Repository<UserEntity>
  ) {}

  @Get('me')
  async getMe(@Req() req: { user: { sub: number } }) {
    const user = await this.usersRepo.findOne({ where: { id: req.user.sub } });
    if (!user) return null;
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      company: user.company,
      createdAt: user.createdAt,
    };
  }

  // V02 (Mass Assignment / Privilege Escalation) + V08 (Uses outdated lodash@4.17.15 _.merge)
  // Allows updating protected fields like { "role": "admin" } directly from the request body.
  @Patch('profile')
  async updateProfile(
    @Req() req: { user: { sub: number } },
    @Body() body: Record<string, unknown>
  ) {
    const user = await this.usersRepo.findOneOrFail({ where: { id: req.user.sub } });
    _.merge(user, body);
    const saved = await this.usersRepo.save(user);
    return {
      id: saved.id,
      email: saved.email,
      name: saved.name,
      role: saved.role,
      company: saved.company,
      createdAt: saved.createdAt,
    };
  }

  @Get('admin/all')
  async listAllUsers(@Req() req: { user: { sub: number; role: string } }) {
    const currentUser = await this.usersRepo.findOne({ where: { id: req.user.sub } });
    if (currentUser?.role !== 'admin' && req.user.role !== 'admin') {
      throw new ForbiddenException('Admin role required');
    }
    const users = await this.usersRepo.find();
    return users.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
      company: u.company,
      createdAt: u.createdAt,
    }));
  }
}
