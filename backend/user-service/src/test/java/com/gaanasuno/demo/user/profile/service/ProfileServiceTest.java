package com.gaanasuno.demo.user.profile.service;
import com.gaanasuno.demo.enums.MusicGenre;
import com.gaanasuno.demo.enums.MusicLanguage;
import com.gaanasuno.demo.user.follow.repository.UserFollowRepository;
import com.gaanasuno.demo.user.model.User;
import com.gaanasuno.demo.user.preference.model.UserPreference;
import com.gaanasuno.demo.user.preference.repository.UserPreferenceRepository;
import com.gaanasuno.demo.user.profile.dto.MyProfileResponse;
import com.gaanasuno.demo.user.profile.dto.UserProfileResponse;
import com.gaanasuno.demo.user.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProfileServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private UserPreferenceRepository userPreferenceRepository;

    @Mock
    private UserFollowRepository userFollowRepository;

    @InjectMocks
    private ProfileService profileService;

    @Test
    void shouldReturnPublicProfile() {
        User targetUser = new User("9999999999");
        targetUser.setId(2L);
        targetUser.setName("Akshay Kumar");
        targetUser.setUsername("akshay_123");

        when(userRepository.findById(2L))
                .thenReturn(Optional.of(targetUser));

        when(userFollowRepository.countByFollowing_Id(2L))
                .thenReturn(10L);

        when(userFollowRepository.countByFollower_Id(2L))
                .thenReturn(5L);

        when(userFollowRepository.existsByFollower_IdAndFollowing_Id(1L, 2L))
                .thenReturn(true);

        UserProfileResponse response =
                profileService.getPublicProfile(2L, 1L);

        assertEquals(2L, response.id());
        assertEquals("Akshay Kumar", response.name());
        assertEquals(10L, response.followersCount());
        assertEquals(5L, response.followingCount());
        assertEquals("akshay_123", response.username());
        assertTrue(response.followedByMe());
    }

    @Test
    void shouldReturnMyProfileWithPreferences() {
        User user = new User("9999999999");
        user.setId(1L);
        user.setName("Sairaj");
        user.setEmail("sairaj@example.com");

        UserPreference preference = new UserPreference(
                List.of(MusicLanguage.ENGLISH),
                List.of(MusicGenre.ROCK, MusicGenre.POP)
        );

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(user));

        when(userFollowRepository.countByFollowing_Id(1L))
                .thenReturn(10L);

        when(userFollowRepository.countByFollower_Id(1L))
                .thenReturn(5L);

        when(userPreferenceRepository.findByUserId(1L))
                .thenReturn(Optional.of(preference));

        MyProfileResponse response = profileService.getMyProfile(1L);

        assertEquals(1L, response.id());
        assertEquals("Sairaj", response.name());
        assertEquals("9999999999", response.phoneNumber());
        assertEquals("sairaj@example.com", response.email());

        assertEquals(10L, response.followersCount());
        assertEquals(5L, response.followingCount());

        assertNotNull(response.preferences());
        assertEquals(List.of(MusicLanguage.ENGLISH), response.preferences().preferredLanguages());
        assertEquals(List.of(MusicGenre.ROCK,MusicGenre.POP),
                response.preferences().favouriteGenres());
    }

    @Test
    void shouldReturnMyProfileWithoutPreferences() {
        User user = new User("9999999999");
        user.setId(1L);
        user.setName("Sairaj");

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(user));

        when(userFollowRepository.countByFollowing_Id(1L))
                .thenReturn(0L);

        when(userFollowRepository.countByFollower_Id(1L))
                .thenReturn(0L);

        when(userPreferenceRepository.findByUserId(1L))
                .thenReturn(Optional.empty());

        MyProfileResponse response = profileService.getMyProfile(1L);

        assertNotNull(response);
        assertNull(response.preferences());
        assertEquals(0L, response.followersCount());
        assertEquals(0L, response.followingCount());
    }

    @Test
    void shouldThrowExceptionWhenUserDoesNotExistForMyProfile() {
        when(userRepository.findById(1L))
                .thenReturn(Optional.empty());

        assertThrows(
                IllegalArgumentException.class,
                () -> profileService.getMyProfile(1L)
        );

        verifyNoInteractions(userFollowRepository, userPreferenceRepository);
    }
}

