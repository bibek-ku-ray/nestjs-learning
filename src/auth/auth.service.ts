import { Injectable, UnauthorizedException } from '@nestjs/common';
import { RegisterUserDto } from './dto/registerUser.dto';
import { UserService } from '../user/user.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { LoginUserDto } from './dto/loginUser.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  async registerUser(registerUserDto: RegisterUserDto) {
    // hash password
    const saltRound = 10;
    const hashedPassword = await bcrypt.hash(
      registerUserDto.password,
      saltRound,
    );

    const user = await this.userService.createUser({
      ...registerUserDto,
      password: hashedPassword,
    });

    return this.generateToken(user._id.toString());
  }

  async loginUser(loginUserDto: LoginUserDto) {
    const user = await this.userService.findUser(loginUserDto.email);

    const isValidPassword = await bcrypt.compare(
      loginUserDto.password,
      user.password,
    );

    if (!isValidPassword) {
      throw new UnauthorizedException('Wrong Password');
    }

    return this.generateToken(user._id.toString());
  }

  private async generateToken(userId: string) {
    const payload = { sub: userId };
    const token = await this.jwtService.signAsync(payload);

    return { access_token: token };
  }
}
