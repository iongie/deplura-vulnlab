import {
  Body,
  Controller,
  Get,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as crypto from 'crypto';
import * as jwt from 'jsonwebtoken';
import { UserEntity } from '../database/entities/user.entity';
import { JWT_SECRET } from './jwt-auth.guard';
import { addDebugLog, getDebugLogs } from './debug-log.store';

function md5Hash(password: string): string {
  // V03: Unsalted MD5 password hash
  return crypto.createHash('md5').update(password).digest('hex');
}

@Controller('auth')
export class AuthController {
  constructor(
    @InjectRepository(UserEntity)
    private readonly usersRepo: Repository<UserEntity>
  ) {}

  @Post('login')
  async login(@Body() body: { email?: string; password?: string }) {
    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';

    const user = await this.usersRepo.findOne({ where: { email } });
    if (!user || user.passwordHash !== md5Hash(password)) {
      // V11: Failed login attempts are NOT logged or rate-limited
      throw new UnauthorizedException('Invalid email or password');
    }

    const token = jwt.sign(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // V11: Intentionally logs raw password and issued JWT token to debug store
    addDebugLog('USER_LOGIN', {
      email,
      rawPassword: password,
      issuedToken: token,
    });

    return {
      accessToken: token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        company: user.company,
      },
    };
  }

  @Post('register')
  async register(
    @Body() body: { email?: string; name?: string; password?: string; company?: string }
  ) {
    const email = (body.email || '').trim().toLowerCase();
    const user = await this.usersRepo.save(
      this.usersRepo.create({
        email,
        name: body.name || 'New User',
        passwordHash: md5Hash(body.password || 'changeme'),
        role: 'user',
        company: body.company || 'My Workspace',
      })
    );

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      company: user.company,
    };
  }

  // V06: Insecure password reset without token verification or rate limiting
  @Post('reset-password')
  async resetPassword(@Body() body: { email?: string; newPassword?: string }) {
    const email = (body.email || '').trim().toLowerCase();
    const user = await this.usersRepo.findOne({ where: { email } });
    if (!user) {
      return { ok: true, message: 'If the account exists, password has been updated.' };
    }
    user.passwordHash = md5Hash(body.newPassword || 'reset123');
    await this.usersRepo.save(user);
    return { ok: true, message: `Password updated for ${email} (V06 demo: no reset token required)` };
  }
}

@Controller('debug')
export class DebugController {
  // V11: Publicly accessible debug endpoint exposing sensitive login logs
  @Get('logs')
  getLogs() {
    return {
      warning: 'V11: Sensitive debug logs exposed without authentication',
      logs: getDebugLogs(),
    };
  }
}
