package com.gaanasuno.demo.user.follow.service;
import com.gaanasuno.demo.user.follow.model.UserFollow;
import com.gaanasuno.demo.user.follow.repository.UserFollowRepository;
import com.gaanasuno.demo.user.model.User;
import com.gaanasuno.demo.user.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class FollowServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private UserFollowRepository userFollowRepository;

    @InjectMocks
    private FollowService followService;

    @Test
    void shouldFollowAnotherUser() {

        User follower = new User("+919876543210");
        follower.setId(1L);

        User following = new User("+919876543211");
        following.setId(2L);

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(follower));

        when(userRepository.findById(2L))
                .thenReturn(Optional.of(following));

        when(userFollowRepository
                .existsByFollower_IdAndFollowing_Id(1L, 2L))
                .thenReturn(false);

        followService.follow(1L, 2L);

        verify(userFollowRepository).save(any(UserFollow.class));
    }


    @Test
    void shouldThrowExceptionWhenUserTriesToFollowThemselves() {

        assertThrows(
                IllegalArgumentException.class,
                () -> followService.follow(1L, 1L)
        );

        verifyNoInteractions(userRepository);
        verifyNoInteractions(userFollowRepository);
    }


    @Test
    void shouldNotCreateDuplicateFollow() {

        User follower = new User("+919876543210");
        follower.setId(1L);

        User following = new User("+919876543211");
        following.setId(2L);

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(follower));

        when(userRepository.findById(2L))
                .thenReturn(Optional.of(following));

        when(userFollowRepository
                .existsByFollower_IdAndFollowing_Id(1L, 2L))
                .thenReturn(true);

        followService.follow(1L, 2L);

        verify(userFollowRepository, never())
                .save(any(UserFollow.class));
    }


    @Test
    void shouldThrowExceptionWhenTargetUserDoesNotExist() {

        User follower = new User("+919876543210");
        follower.setId(1L);

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(follower));

        when(userRepository.findById(99L))
                .thenReturn(Optional.empty());

        assertThrows(
                IllegalArgumentException.class,
                () -> followService.follow(1L, 99L)
        );

        verify(userFollowRepository, never())
                .save(any(UserFollow.class));
    }


    @Test
    void shouldThrowExceptionWhenFollowerDoesNotExist() {

        when(userRepository.findById(99L))
                .thenReturn(Optional.empty());

        assertThrows(
                IllegalArgumentException.class,
                () -> followService.follow(99L, 2L)
        );

        verify(userRepository).findById(99L);

        verify(userRepository, never()).findById(2L);

        verifyNoInteractions(userFollowRepository);
    }


    @Test
    void shouldUnfollowAnotherUser() {

        User follower = new User("+919876543210");
        follower.setId(1L);

        User following = new User("+919876543211");
        following.setId(2L);

        UserFollow userFollow = new UserFollow(follower, following);

        when(userFollowRepository
                .findByFollower_IdAndFollowing_Id(1L, 2L))
                .thenReturn(Optional.of(userFollow));

        followService.unfollow(1L, 2L);

        verify(userFollowRepository).delete(userFollow);
    }


    @Test
    void shouldDoNothingWhenUserIsNotFollowingTarget() {

        when(userFollowRepository
                .findByFollower_IdAndFollowing_Id(1L, 2L))
                .thenReturn(Optional.empty());

        assertDoesNotThrow(() -> followService.unfollow(1L, 2L));

        verify(userFollowRepository, never())
                .delete(any(UserFollow.class));
    }

}
