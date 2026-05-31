package com.kvtlp.backend.common.util;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.Contact;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Learning Platform API")
                        .version("1.0.0")
                        .description("REST API for Learning Platform")
                        .contact(new Contact()
                                .name("Support")
                                .email("support@kvtlp.com")
                        )
                );
    }

}
