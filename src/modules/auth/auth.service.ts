import {
  BadRequestException,
  ConflictException,
  Injectable,
  Inject,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { createNumericalOtp,  IUser, LoginCredentialsResponse, OtpEnum, ProviderEnum, SecurityService } from 'src/common';
import { ConfirmEmailDto, GoogleAuthDto, LoginBodyDto, LoginWithGmailDto, ResendConfirmEmailDto, SignupDto, SignupWithGmailDto } from './dto/signup.dto';
import { UserRepository } from '../../DB/repository/user.repository';
import { OtpRepository } from '../../DB/repository/otp.repository';
import { sign } from 'jsonwebtoken';
import { JwtService } from '@nestjs/jwt';
import { TokenService } from 'src/common/service/token.service';
import { UserDocument } from 'src/DB';
import { OAuth2Client } from 'google-auth-library';




@Injectable()
export class AuthenticationService {
  private users: IUser[] = [];
 
  constructor(
    private readonly userRepository: UserRepository,
    private readonly OtpRepository: OtpRepository,
    private readonly securityService:SecurityService,
    private readonly tokenService:TokenService,
    @Inject('GOOGLE_CLIENT') private readonly client: OAuth2Client,

  ) {
  }

  private async createConfirmEmailOtp(userId:Types.ObjectId){
    await this.OtpRepository.create({
      data: [
        { code: createNumericalOtp(), expiredAt: new Date(Date.now() + 2 * 60 * 1000),
            createdBy:userId,
            type:OtpEnum.ConfirmEmail
         },
      ],
    });
  }
  async signup(data: SignupDto): Promise<string> {
    const { email, password, username } = data;
    const checkUserExist = await this.userRepository.findOne({
      filter: { email },
    });
    if (checkUserExist) {
      throw new ConflictException('Email already exists');
    }
    const [user] = await this.userRepository.create({
      data: [{ username, email, password }],
    });
    if (!user) {
      throw new BadRequestException(
        'Fail to signup this account please try again ',
      );
    }
    
    await this.createConfirmEmailOtp(user._id)
    return 'Done';
  }




  async resendConfirmEmail(data: ResendConfirmEmailDto): Promise<string> {
    const { email } = data;
    const user = await this.userRepository.findOne({
      filter: { email, confirmEmail:{$exists: false} },
      options:{
        populate:[{path:"otp" , match:{type:OtpEnum.ConfirmEmail}}]
      }
    });
    if (!user) {
      throw new NotFoundException('Fail to find matching account');
    }
    
    if (user.otp?.length) {
      throw new ConflictException(`Sorry we can't grand you new OTP until the existing one become expired please try again after: ${user.otp[0].expiredAt}`)
    }

    await this.createConfirmEmailOtp(user._id)
    return 'Done';
  }



  async confirmEmail(data: ConfirmEmailDto): Promise<string> {
    const { email, code  } = data;
    const user = await this.userRepository.findOne({
      filter: { email, confirmEmail:{$exists: false} },
      options:{
        populate:[{path:"otp" , match:{type:OtpEnum.ConfirmEmail}}]
      }
    });
    if (!user) {
      throw new NotFoundException('Fail to find matching account');
    }
    
    if (!(user.otp?.length && await this.securityService.compareHash(code, user.otp[0].code))) {
      throw new BadRequestException("invalid OTP ")
    }

    user.confirmEmail = new Date();
    await user.save();
    await this.OtpRepository.deleteOne({filter:{_id: user.otp[0]._id}})
    return 'Done';
  }





 async login(data: LoginBodyDto): Promise<LoginCredentialsResponse> {
    const { email, password } = data;
    const user = await this.userRepository.findOne({
      filter: { email, confirmEmail:{$exists:true}, provider:ProviderEnum.SYSTEM},
    });
    if (!user) {
      throw new NotFoundException('Fail to find matching account');
    }
    if (!(await this.securityService.compareHash(password, user.password))) {
      throw new NotFoundException('Fail to find matching account')
    }

    return await this.tokenService.createLoginCredentials(user as UserDocument)
    
  }


 async googleSignup(data: GoogleAuthDto) {
    const { access_token } = data;

    
    const ticket = await this.client.verifyIdToken({
      idToken: access_token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();

    if (!payload) throw new UnauthorizedException('Invalid Google Token');

    const { email, name, picture, sub: googleId } = payload;

    
    let user = await this.userRepository.findOne({
      filter: { email, provider: ProviderEnum.GOOGLE },
    });

    
    if (!user) {
      const [newUser] = await this.userRepository.create({
        data: [
          {
            email,
            username: name,
            profilePicture: picture,
            provider: ProviderEnum.GOOGLE,
            confirmEmail: new Date(),
          },
        ],
      });
      user = newUser;
    }

   
    return await this.tokenService.createLoginCredentials(user as UserDocument);
  }

  async googleLogin(data: GoogleAuthDto) {
  
    const { access_token } = data;
    const ticket = await this.client.verifyIdToken({
      idToken: access_token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();

    if (!payload) throw new UnauthorizedException('Invalid Google Token');

    const { email } = payload;

    const user = await this.userRepository.findOne({
      filter: { email, provider: ProviderEnum.GOOGLE },
    });

    if (!user) throw new UnauthorizedException('This Google account is not registered');

    return await this.tokenService.createLoginCredentials(user as UserDocument);
  }


}




