import { HttpStatus, Module, ValidationPipe } from "@nestjs/common";
import { UserModule } from "./modules/user/user.module.js";
import { RoomModule } from "./modules/room/room.module.js";
import { AmenityModule } from "./modules/amenity/amenity.module.js";
import { BookingModule } from "./modules/booking/booking.module.js";
import { AuthModule } from "./modules/auth/auth.module.js";
import { MikroOrmModule } from "@mikro-orm/nestjs";
import { VSRepositoryConfigurationModule } from "./infra/vsrepository-configuration/vsrepository-configuration.module.js";
import mikroOrmConfig from "./mikro-orm.config.js";
import { minutes, normalizeIp, ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { APP_FILTER, APP_GUARD, APP_PIPE } from "@nestjs/core";
import { AuthenticationModule, google } from "@nestjs/authentication";
import { ConfigModule, ConfigType } from "@nestjs/config";
import appConfig from "./config/app.config.js";
import { FileTemplateEngine, LogMailTransport, MailModule, SmtpTransport } from "@nestjs/mail";
import { join } from "node:path";
import { AuthorizationModule } from "@nestjs/authorization";
import { VSRepoExceptionFilter } from "./common/filters/vsrepo-exception.filter.js";
import { UnknownExceptionFilter } from "./common/filters/unknown-exception.filter.js";
import { HttpExceptionFilter } from "./common/filters/http-exception.filter.js";
import { ReportsModule } from "./modules/reports/reports.module.js";
import envSchema from "./config/env.schema.js";

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true, load: [appConfig], validationSchema: envSchema }),
        UserModule,
        RoomModule,
        AmenityModule,
        BookingModule,
        AuthModule,
        MikroOrmModule.forRoot(mikroOrmConfig),
        VSRepositoryConfigurationModule,
        ThrottlerModule.forRootAsync({
            useFactory: () => {
                function accountEmail(req: { body?: { email?: unknown } }): string {
                    const email = req.body?.email;
                    return typeof email === "string" ? email.trim().normalize("NFC").toLowerCase() : "";
                }

                return {
                    throttlers: [
                        { name: "default", ttl: minutes(1), limit: 100 },
                        {
                            name: "account",
                            ttl: minutes(15),
                            limit: 10,
                            skipIf: context => !accountEmail(context.switchToHttp().getRequest()),
                            getTracker: req => `${accountEmail(req)}|${normalizeIp(req.ip)}`,
                        },
                    ],
                    errorMessage: "Too Many Requests.",
                };
            },
        }),
        AuthenticationModule.forRootAsync({
            inject: [appConfig.KEY],
            useFactory: ({
                authentication,
                appUrl,
                frontendUrl,
                webOrigins,
                appDomain,
            }: ConfigType<typeof appConfig>) => ({
                session: {
                    absoluteTtl: authentication.session.absoluteTtl,
                    idleTtl: authentication.session.idleTtl,
                    metadata: request => ({ userAgent: request.headers["user-agent"] }),
                    trustedOrigins: webOrigins,
                },
                emailVerification: { url: `${frontendUrl}/verify-email` },
                passwordReset: { url: `${frontendUrl}/reset-password` },
                accessToken: { key: authentication.jwtSecret, ttl: authentication.accessToken.ttl, issuer: appUrl },
                refreshToken: {
                    absoluteTtl: authentication.refreshToken.absoluteTtl,
                    ttl: authentication.refreshToken.ttl,
                },
                oidc: {
                    callbackUrl: `${appUrl}/auth/oidc/:provider/callback`,
                    redirectAfterLogin: frontendUrl,
                    providers: {
                        google: google(authentication.oidc.google),
                    },
                },
                mfa: {
                    issuer: appUrl,
                    encryption: { keys: authentication.mfa.encryptionKeys },
                },
                passkey: {
                    origins: webOrigins,
                    rpId: appDomain,
                    rpName: "Coworking",
                },
                magicLink: { url: `${frontendUrl}/login/magic`, code: true },
                handoff: { redirectUris: [`${frontendUrl}/login`] },
            }),
        }),
        MailModule.forRootAsync({
            inject: [appConfig.KEY],
            useFactory: ({ smtpUrl, appEmail }: ConfigType<typeof appConfig>) => ({
                // Your provider in production. In development, each email (links
                // included) is printed to the log.
                transport: smtpUrl ? new SmtpTransport({ url: smtpUrl }) : new LogMailTransport(),
                // The emails' HTML: the templates in mail/templates, next to this file
                templates: new FileTemplateEngine({ dir: join(import.meta.dirname, "mail/templates") }),
                from: `Coworking <${appEmail}>`,
            }),
        }),
        AuthorizationModule.forRoot(),
        ReportsModule,
    ],
    providers: [
        {
            provide: APP_GUARD,
            useClass: ThrottlerGuard,
        },
        // {
        //     provide: APP_GUARD,
        //     useClass: JwtAuthGuard,
        // },
        {
            provide: APP_PIPE,
            useValue: new ValidationPipe({
                transform: true,
                forbidNonWhitelisted: true,
                whitelist: true,
                errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
            }),
        },
        { provide: APP_FILTER, useClass: UnknownExceptionFilter },
        { provide: APP_FILTER, useClass: VSRepoExceptionFilter },
        { provide: APP_FILTER, useClass: HttpExceptionFilter },
    ],
})
export class AppModule {}
