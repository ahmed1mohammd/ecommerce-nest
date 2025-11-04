import { Module } from "@nestjs/common";
import { AuthenticationService } from "./auth.service";
import { AuthenticationController } from "./auth.controller";
import { OtpModel, OtpRepository } from "src/DB";
import {TokenService } from "src/common/service/token.service";
import {SecurityService } from "src/common/service/security.service";
import { OAuth2Client } from "google-auth-library";

@Module({
  imports: [OtpModel],
  providers: [
    AuthenticationService,
    OtpRepository,
    SecurityService,
    TokenService,

    
    {
      provide: 'GOOGLE_CLIENT',
      useFactory: () => {
        return new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
      },
    },
  ],
  controllers: [AuthenticationController],
  exports: [AuthenticationService],
})
export class AuthenticationModule {}
