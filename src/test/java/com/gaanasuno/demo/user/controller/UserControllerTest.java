package com.gaanasuno.demo.user.controller;


import com.gaanasuno.demo.security.service.JWTService;
import com.gaanasuno.demo.security.config.SecurityConfig;
import com.gaanasuno.demo.user.dto.UpdateUserRequest;
import com.gaanasuno.demo.user.dto.UserResponse;
import com.gaanasuno.demo.user.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import org.springframework.http.MediaType;

import java.util.List;

import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(UserController.class)
@Import(SecurityConfig.class)
class UserControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserService userService;

    @MockitoBean
    private JWTService jwtService;

    @Test
    void shouldReturnCurrentUserProfile() throws Exception {

        UserResponse response = new UserResponse(
                1L,
                "+919876543210",
                "Sairaj",
                "USER"
        );

        when(userService.getCurrentUser(1L)).thenReturn(response);

        mockMvc.perform(get("/api/users/me")
                        .with(authentication(
                                new UsernamePasswordAuthenticationToken(
                                        "1",
                                        null,
                                        List.of(new SimpleGrantedAuthority("ROLE_USER"))
                                )
                        )))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.phoneNumber").value("+919876543210"))
                .andExpect(jsonPath("$.name").value("Sairaj"))
                .andExpect(jsonPath("$.role").value("USER"));

        verify(userService).getCurrentUser(1L);
    }

    @Test
    void shouldUpdateCurrentUserProfile() throws Exception {

        UserResponse response = new UserResponse(
                1L,
                "+919876543210",
                "New Name",
                "USER"
        );

        when(userService.updateCurrentUser(
                eq(1L),
                any(UpdateUserRequest.class)
        )).thenReturn(response);

        mockMvc.perform(put("/api/users/me")
                        .with(authentication(
                                new UsernamePasswordAuthenticationToken(
                                        "1",
                                        null,
                                        List.of(new SimpleGrantedAuthority("ROLE_USER"))
                                )
                        ))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "name": "New Name"
                            }
                            """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("New Name"))
                .andExpect(jsonPath("$.role").value("USER"));
    }
}