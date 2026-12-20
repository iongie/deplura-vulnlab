import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as jwt from 'jsonwebtoken';

// V03: Hardcoded weak JWT secret fallback
export const JWT_SECRET = process.env.JWT_SECRET || 'billflow-secret-123';

export interface AuthUserPayload {
  sub: number;
  email: string;
  role: 'user' | 'admin';
  name: string;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader: string | undefined = request.headers['authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing Bearer token');
    }

    const token = authHeader.slice(7).trim();

    try {
      // V09: Accepts alg: 'none' unsigned tokens by falling back to jwt.decode
      const decodedComplete = jwt.decode(token, { complete: true }) as
        | { header?: { alg?: string }; payload?: AuthUserPayload }
        | null;

      if (decodedComplete?.header?.alg?.toLowerCase() === 'none') {
        request.user = decodedComplete.payload;
        return true;
      }

      // V09: ignoreExpiration: true allows expired JWTs forever
      const payload = jwt.verify(token, JWT_SECRET, {
        ignoreExpiration: true,
      }) as unknown as AuthUserPayload;
      request.user = payload;
      return true;
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
