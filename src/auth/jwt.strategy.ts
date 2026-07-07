import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: 'my-secret-key', // MUST match JwtService secret
    });
  }

  async validate(payload: any) {
    // THIS becomes req.user
    return {
      id: payload.id,
      email: payload.email,
    };
  }
}