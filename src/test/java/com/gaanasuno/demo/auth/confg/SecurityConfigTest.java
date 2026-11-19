package com.gaanasuno.demo.auth.confg;

import com.gaanasuno.demo.rbac.test_controller.ProtectedController;
import com.gaanasuno.demo.security.service.JWTService;
import com.gaanasuno.demo.security.config.SecurityConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;

@WebMvcTest(SecurityConfigTest.ProtectedController.class)
@Import({
        SecurityConfig.class,
        SecurityConfigTest.ProtectedController.class,
        ProtectedController.class
})
class SecurityConfigTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private JWTService jwtService;

    @RestController
    static class ProtectedController {

        @GetMapping("/api/test/protected")
        public String protectedEndpoint() {
            return "Authenticated successfully";
        }
    }

    @Test
    void shouldAllowRequestWhenValidJwtIsProvided() throws Exception {

        when(jwtService.isTokenValid("valid-token")).thenReturn(true);
        when(jwtService.extractUserId("valid-token")).thenReturn(1L);
        when(jwtService.extractRole("valid-token")).thenReturn("USER");

        mockMvc.perform(get("/api/test/protected")
                        .header("Authorization", "Bearer valid-token"))
                .andExpect(status().isOk())
                .andExpect(content().string("Authenticated successfully"));
    }

    @Test
    void shouldRejectRequestWhenJwtIsMissing() throws Exception {

        mockMvc.perform(get("/api/test/protected"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldRejectRequestWhenInvalidJwtIsProvided() throws Exception {

        when(jwtService.isTokenValid("invalid-token")).thenReturn(false);

        mockMvc.perform(get("/api/test/protected")
                        .header("Authorization", "Bearer invalid-token"))
                .andExpect(status().isUnauthorized());

        verify(jwtService).isTokenValid("invalid-token");
    }

    @Test
    void shouldRejectUserWhenAccessingAdminEndpoint() throws Exception {

        when(jwtService.isTokenValid("user-token")).thenReturn(true);
        when(jwtService.extractUserId("user-token")).thenReturn(2L);
        when(jwtService.extractRole("user-token")).thenReturn("USER");

        mockMvc.perform(get("/api/admin/test")
                        .header("Authorization", "Bearer user-token"))
                .andExpect(status().isForbidden());
    }

    @Test
    void shouldAllowAdminWhenAccessingAdminEndpoint() throws Exception {

        when(jwtService.isTokenValid("admin-token")).thenReturn(true);
        when(jwtService.extractUserId("admin-token")).thenReturn(1L);
        when(jwtService.extractRole("admin-token")).thenReturn("ADMIN");

        mockMvc.perform(get("/api/admin/test")
                        .header("Authorization", "Bearer admin-token"))
                .andExpect(status().isOk())
                .andExpect(content().string("Admin access granted"));
    }

    @Test
    void shouldAllowUserWhenAccessingNormalProtectedEndpoint() throws Exception {

        when(jwtService.isTokenValid("user-token")).thenReturn(true);
        when(jwtService.extractUserId("user-token")).thenReturn(2L);
        when(jwtService.extractRole("user-token")).thenReturn("USER");

        mockMvc.perform(get("/api/test/protected")
                        .header("Authorization", "Bearer user-token"))
                .andExpect(status().isOk())
                .andExpect(content().string("Authenticated successfully"));
    }
}
