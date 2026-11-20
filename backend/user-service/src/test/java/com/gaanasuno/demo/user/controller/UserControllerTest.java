package com.gaanasuno.demo.user.controller;


import com.gaanasuno.demo.security.service.JWTService;
import com.gaanasuno.demo.security.config.SecurityConfig;
import com.gaanasuno.demo.user.dto.UpdateUserRequest;
import com.gaanasuno.demo.user.dto.UserResponse;
import com.gaanasuno.demo.user.search.dto.UserSearchResponse;
import com.gaanasuno.demo.user.service.UserService;
import com.gaanasuno.demo.user.username.dto.UpdateUsernameRequest;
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
                "user_a8k29x",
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
                "user_a8k29x",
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

    @Test
    void shouldUpdateUsernameSuccessfully() throws Exception {

        UserResponse response = new UserResponse(
                1L,
                "+919876543210",
                "Sairaj",
                "sairaj_123",
                "USER"
        );

        when(userService.updateUsername(
                eq(1L),
                any(UpdateUsernameRequest.class)
        )).thenReturn(response);

        mockMvc.perform(put("/api/users/me/username")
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
                            "username": "sairaj_123"
                        }
                        """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.username").value("sairaj_123"))
                .andExpect(jsonPath("$.name").value("Sairaj"))
                .andExpect(jsonPath("$.role").value("USER"));

        verify(userService).updateUsername(
                eq(1L),
                any(UpdateUsernameRequest.class)
        );
    }

    @Test
    void shouldRejectInvalidUsername() throws Exception {

        mockMvc.perform(put("/api/users/me/username")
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
                            "username": "Sairaj@123"
                        }
                        """))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(userService);
    }

    @Test
    void shouldRejectBlankUsername() throws Exception {

        mockMvc.perform(put("/api/users/me/username")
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
                            "username": ""
                        }
                        """))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(userService);
    }

    @Test
    void shouldSearchUsersSuccessfully() throws Exception {

        List<UserSearchResponse> response = List.of(
                new UserSearchResponse(2L, "Akshay", "akshay_123"),
                new UserSearchResponse(3L, "Rahul", "rahul_dev")
        );

        when(userService.searchUsers("ak", 1L)).thenReturn(response);

        mockMvc.perform(get("/api/users/search")
                        .param("username", "ak")
                        .with(authentication(
                                new UsernamePasswordAuthenticationToken(
                                        "1",
                                        null,
                                        List.of(new SimpleGrantedAuthority("ROLE_USER"))
                                )
                        )))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].id").value(2))
                .andExpect(jsonPath("$[0].name").value("Akshay"))
                .andExpect(jsonPath("$[0].username").value("akshay_123"))
                .andExpect(jsonPath("$[1].username").value("rahul_dev"));

        verify(userService).searchUsers("ak", 1L);
    }

    @Test
    void shouldRejectBlankUsernameSearch() throws Exception {

        when(userService.searchUsers("   ", 1L))
                .thenThrow(new IllegalArgumentException(
                        "Search username cannot be blank"
                ));

        mockMvc.perform(get("/api/users/search")
                        .param("username", "   ")
                        .with(authentication(
                                new UsernamePasswordAuthenticationToken(
                                        "1",
                                        null,
                                        List.of(new SimpleGrantedAuthority("ROLE_USER"))
                                )
                        )))
                .andExpect(status().isBadRequest());

        verify(userService).searchUsers("   ", 1L);
    }

    @Test
    void shouldRejectUnauthenticatedUserSearch() throws Exception {

        mockMvc.perform(get("/api/users/search")
                        .param("username", "ak"))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(userService);
    }
}