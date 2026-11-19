package com.gaanasuno.demo.auth.filter;
import com.gaanasuno.demo.security.filter.JWTAuthenticationFilter;
import com.gaanasuno.demo.security.service.JWTService;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.context.SecurityContextHolder;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class JWTAuthenticationFilterTest {

    @Test
    void shouldAuthenticateUserWhenValidJwtIsProvided() throws Exception {
        JWTService jwtService = mock(JWTService.class);

        when(jwtService.isTokenValid("valid-token")).thenReturn(true);
        when(jwtService.extractUserId("valid-token")).thenReturn(1L);
        when(jwtService.extractRole("valid-token")).thenReturn("USER");

        JWTAuthenticationFilter filter =
                new JWTAuthenticationFilter(jwtService);

        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("Authorization", "Bearer valid-token");

        MockHttpServletResponse response = new MockHttpServletResponse();

        SecurityContextHolder.clearContext();

        filter.doFilter(request, response, (req, res) -> {});

        assertNotNull(SecurityContextHolder.getContext().getAuthentication());

        assertEquals(
                "1",
                SecurityContextHolder.getContext()
                        .getAuthentication().getPrincipal()
        );

        assertTrue(
                SecurityContextHolder.getContext()
                        .getAuthentication()
                        .getAuthorities()
                        .stream()
                        .anyMatch(authority ->
                                authority.getAuthority().equals("ROLE_USER"))
        );

        SecurityContextHolder.clearContext();
    }
}

