import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RegisterUserDto } from '../auth/dto/registerUser.dto';
import { User } from './schemas/user.schema';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async createUser(registerUserDto: RegisterUserDto) {
    try {
      return await this.userModel.create({
        fname: registerUserDto.fname,
        lname: registerUserDto.lname,
        email: registerUserDto.email,
        password: registerUserDto.password,
        role: registerUserDto.role,
      });
    } catch (error: unknown) {
      console.log(error);
      const e = error as { code?: number };
      const duplicateKeyCode = 11000;
      if (e.code === duplicateKeyCode) {
        throw new ConflictException('Email already exist');
      }
      throw error;
    }
  }

  async findUser(email: string) {
    try {
      const user = await this.userModel.findOne({
        email: email,
      });

      if (!user) {
        throw new NotFoundException(`User with ${email} does not exist`);
      }

      return user;
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  async findByUserId(id: string) {
    try {
      const user = await this.userModel
        .findById({ _id: id })
        .select('-password');
      return user;
    } catch (error) {
      console.log(`ERR ${error}`);
      throw error;
    }
  }
}
