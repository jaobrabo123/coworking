import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { CorsOptions } from "@nestjs/common";
import appConfig from "./config/app.config.js";
import { ConfigType } from "@nestjs/config";

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    const config = app.get<ConfigType<typeof appConfig>>(appConfig.KEY);

    app.enableCors({ origin: config.webOrigins, credentials: true } satisfies CorsOptions);
    app.enableCsrfProtection({ trustedOrigins: config.webOrigins });
    app.useSecurityHeaders();
    app.enableShutdownHooks();

    if (config.nodeEnv === "development") {
        const openAPIConfig = new DocumentBuilder()
            .setTitle("Coworking")
            .setVersion("1.0")
            .addBearerAuth({ type: "http" }, "accessToken")
            .addSecurityRequirements("accessToken")
            .build();
        const document = SwaggerModule.createDocument(app, openAPIConfig);
        SwaggerModule.setup("api-docs", app, document);
    }

    await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
