import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { SupabaseService } from './supabase.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private supabaseService: SupabaseService,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    const { email, password } = registerDto;

    const supabase = this.supabaseService.getClient();

    // Registrar usuario en Supabase Auth
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      throw new BadRequestException(error.message);
    }

    if (!data.user) {
      throw new BadRequestException('Error creating user');
    }

    // Generar JWT token personalizado
    const payload = {
      sub: data.user.id,
      email: data.user.email,
    };

    const token = this.jwtService.sign(payload);

    return {
      message: 'User registered successfully',
      user: {
        id: data.user.id,
        email: data.user.email,
      },
      access_token: token,
    };
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    const supabase = this.supabaseService.getClient();

    // Autenticar con Supabase
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      // Mensaje más descriptivo para debugging
      console.error('Login error:', error.message);
      throw new UnauthorizedException(`Invalid credentials: ${error.message}`);
    }

    if (!data.user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generar JWT token personalizado
    const payload = {
      sub: data.user.id,
      email: data.user.email,
    };

    const token = this.jwtService.sign(payload);

    return {
      message: 'Login successful',
      user: {
        id: data.user.id,
        email: data.user.email,
      },
      access_token: token,
    };
  }

  async validateUser(userId: string, email: string) {
    // Como estamos usando nuestros propios JWT tokens,
    // el token ya fue verificado por la estrategia JWT.
    // Solo retornamos la información del payload.
    return {
      id: userId,
      email: email,
    };
  }
}

