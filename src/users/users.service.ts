import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { User } from "./user.entity";
import { RegisterDto } from "src/auth/dtos/register.dto";

@Injectable()
export class UserService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>
    ) {}

    async findByEmail(email: string): Promise<User | undefined> {
        return await this.userRepository.findOne({ where: { email } });
    }

    async findById(id: string): Promise<User | undefined> {
        return await this.userRepository.findOne({ where: { id } });
    }

    async create(registerDto: RegisterDto): Promise<User> {
        const user = this.userRepository.create({
            ...registerDto,
            isEmailVerified: registerDto.isEmailVerified ?? false,
        });
        return await this.userRepository.save(user);
    }

    async save(user: User): Promise<User> {
        return await this.userRepository.save(user);
    }
}
