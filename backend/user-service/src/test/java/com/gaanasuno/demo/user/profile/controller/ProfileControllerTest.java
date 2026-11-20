package com.gaanasuno.demo.user.profile.controller;

import com.gaanasuno.demo.security.config.SecurityConfig;
import com.gaanasuno.demo.security.service.JWTService;
import com.gaanasuno.demo.user.profile.dto.MyProfileResponse;
import com.gaanasuno.demo.user.profile.dto.UserProfileResponse;
import com.gaanasuno.demo.user.profile.service.ProfileService;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

import java.util.Collections;
import java.util.List;

import static org.mockito.Mockito.when;
import static org.mockito.Mockito.verify;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ProfileController.class)
@Import(SecurityConfig.class)
class ProfileControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ProfileService profileService;

    @MockitoBean
    private JWTService jwtService;

    @Test
    void shouldGetPublicProfile() throws Exception {

        UserProfileResponse response =
                new UserProfileResponse(2L, "Akshay Kumar", "akshay_123",10L, 5L, true);

        when(profileService.getPublicProfile(2L, 1L))
                .thenReturn(response);

        mockMvc.perform(get("/api/users/2/profile")
                        .with(authentication(
                                new UsernamePasswordAuthenticationToken(
                                        "1",
                                        null,
                                        List.of(new SimpleGrantedAuthority[]{
                                                new SimpleGrantedAuthority("ROLE_USER")
                                        })
                                )
                        )))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(2))
                .andExpect(jsonPath("$.name").value("Akshay Kumar"))
                .andExpect(jsonPath("$.username").value("akshay_123"))
                .andExpect(jsonPath("$.followersCount").value(10))
                .andExpect(jsonPath("$.followingCount").value(5))
                .andExpect(jsonPath("$.followedByMe").value(true));

        verify(profileService).getPublicProfile(2L, 1L);
    }

    @Test
    void shouldGetMyProfile() throws Exception {

        MyProfileResponse response = new MyProfileResponse(
                1L,
                "Sairaj",
                "akshay_123",
                "+919876543210",
                "sairaj@gmail.com",
                10L,
                5L,
                null
        );

        when(profileService.getMyProfile(1L))
                .thenReturn(response);

        mockMvc.perform(get("/api/users/me/profile")
                        .with(authentication(
                                new UsernamePasswordAuthenticationToken(
                                        "1",
                                        null,
                                        List.of(new SimpleGrantedAuthority[]{
                                                new SimpleGrantedAuthority("ROLE_USER")
                                        })
                                )
                        )))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Sairaj"))
                .andExpect(jsonPath("$.username").value("akshay_123"))
                .andExpect(jsonPath("$.phoneNumber").value("+919876543210"))
                .andExpect(jsonPath("$.email").value("sairaj@gmail.com"))
                .andExpect(jsonPath("$.followersCount").value(10))
                .andExpect(jsonPath("$.followingCount").value(5))
                .andExpect(jsonPath("$.preferences").isEmpty());

        verify(profileService).getMyProfile(1L);
    }
}