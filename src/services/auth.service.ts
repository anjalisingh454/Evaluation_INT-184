import { AppDataSource } from '../config/database';
import { User, UserRole } from '../models/User';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import { jwtConfig } from '../config/jwt';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export class AuthService {
    private userRepository = AppDataSource.getRepository(User);

    async register(data: RegisterDto) {
        // Check if user already exists
        const existingUser = await this.userRepository.findOne({
            where: [{ email: data.email }, { username: data.username }],
        });

        if (existingUser) {
            throw { status: 400, message: 'User with this email or username already exists' };
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(data.password, salt);

        // Create user
        const user = this.userRepository.create({
            email: data.email,
            username: data.username,
            passwordHash,
            fullName: data.fullName,
            role: data.role || UserRole.USER, // Use provided role or default to USER
            balance: data.balance !== undefined ? data.balance : 0, // Use provided balance or default to 0
        });

        await this.userRepository.save(user);

        // Generate token
        const token = this.generateToken(user);
        const refreshToken = this.generateRefreshToken(user);

        return { user: this.sanitizeUser(user), token, refreshToken };
    }

    /**
   * Authenticates a user and returns a JWT token.
   * 
   * @param data - Login credentials (email, password)
   * @returns Access token and user data
   * @throws 401 if invalid credentials
   */
    async login(data: LoginDto) {
        const user = await this.userRepository.findOne({
            where: { email: data.email },
            select: ['id', 'email', 'username', 'passwordHash', 'fullName', 'role', 'isVerified', 'isApprovedBidder', 'avatarUrl']
        });

        if (!user) {
            throw { status: 401, message: 'Invalid credentials' };
        }

        const isPasswordValid = await bcrypt.compare(data.password, user.passwordHash);

        if (!isPasswordValid) {
            throw { status: 401, message: 'Invalid credentials' };
        }

        const token = this.generateToken(user);
        const refreshToken = this.generateRefreshToken(user);

        return { user: this.sanitizeUser(user), token, refreshToken };
    }

    async validateToken(token: string) {
        try {
            const decoded = jwt.verify(token, jwtConfig.secret) as any;
            const user = await this.userRepository.findOne({ where: { id: decoded.userId } });

            if (!user) {
                return null;
            }

            return user;
        } catch (error) {
            return null;
        }
    }

    async refreshToken(token: string) {
        try {
            const decoded = jwt.verify(token, jwtConfig.refreshSecret) as any;
            const user = await this.userRepository.findOne({ where: { id: decoded.userId } });

            if (!user) {
                throw { status: 401, message: 'Invalid refresh token' };
            }

            const newToken = this.generateToken(user);
            const newRefreshToken = this.generateRefreshToken(user);

            return { token: newToken, refreshToken: newRefreshToken };
        } catch (error) {
            throw { status: 401, message: 'Invalid or expired refresh token' };
        }
    }

    private generateToken(user: User): string {
        return jwt.sign(
            {
                userId: user.id,
                email: user.email,
                role: user.role
            },
            jwtConfig.secret,
            { expiresIn: jwtConfig.expiresIn as any }
        );
    }

    private generateRefreshToken(user: User): string {
        return jwt.sign(
            { userId: user.id },
            jwtConfig.refreshSecret,
            { expiresIn: jwtConfig.refreshExpiresIn as any }
        );
    }

    private sanitizeUser(user: User) {
        const { passwordHash, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }
}

export const authService = new AuthService();
