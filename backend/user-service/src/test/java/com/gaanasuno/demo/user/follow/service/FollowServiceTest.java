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
import com.gaanasuno.demo.user.follow.dto.UserListResponse;
import com.gaanasuno.demo.user.follow.dto.UserSummaryResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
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

    @Test
    void shouldGetFollowersOfAUser() {
        User targetUser = new User("9999999999");
        targetUser.setId(2L);
        targetUser.setName("Target User");

        User follower1 = new User("8888888888");
        follower1.setId(1L);
        follower1.setName("Follower One");

        User follower2 = new User("7777777777");
        follower2.setId(3L);
        follower2.setName("Follower Two");

        Page<UserFollow> followPage = new PageImpl<>(
                List.of(
                        new UserFollow(follower1, targetUser),
                        new UserFollow(follower2, targetUser)
                ),
                PageRequest.of(0, 20),
                2
        );

        when(userRepository.findById(2L)).thenReturn(Optional.of(targetUser));

        when(userFollowRepository.findByFollowing_Id(2L, PageRequest.of(0, 20)))
                .thenReturn(followPage);

        when(userFollowRepository.existsByFollower_IdAndFollowing_Id(1L, 1L))
                .thenReturn(true);

        when(userFollowRepository.existsByFollower_IdAndFollowing_Id(1L, 3L))
                .thenReturn(false);

        UserListResponse response = followService.getFollowers(2L, 1L, 0, 20);

        assertEquals(2, response.users().size());
        assertEquals(1L, response.users().get(0).id());
        assertEquals(3L, response.users().get(1).id());
        assertTrue(response.users().get(0).followedByMe());
        assertFalse(response.users().get(1).followedByMe());
        assertEquals(2, response.totalElements());
        assertFalse(response.hasNext());
    }

    @Test
    void shouldReturnEmptyListWhenUserHasNoFollowers() {
        User targetUser = new User("9999999999");
        targetUser.setId(2L);

        Page<UserFollow> emptyPage = Page.empty(PageRequest.of(0, 20));

        when(userRepository.findById(2L)).thenReturn(Optional.of(targetUser));
        when(userFollowRepository.findByFollowing_Id(2L, PageRequest.of(0, 20)))
                .thenReturn(emptyPage);

        UserListResponse response = followService.getFollowers(2L, 1L, 0, 20);

        assertTrue(response.users().isEmpty());
        assertEquals(0, response.totalElements());
        assertEquals(0, response.totalPages());
        assertFalse(response.hasNext());
    }

    @Test
    void shouldThrowExceptionWhenRequestedUserDoesNotExist() {

        when(userRepository.findById(2L)).thenReturn(Optional.empty());

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> followService.getFollowers(2L, 1L, 0, 20)
        );

        assertEquals("User not found", exception.getMessage());

        verify(userFollowRepository, never())
                .findByFollowing_Id(anyLong(), any(Pageable.class));
    }

    @Test
    void shouldGetUsersFollowedByAUser() {
        User currentUser = new User("9999999999");
        currentUser.setId(1L);
        currentUser.setName("Current User");

        User following1 = new User("8888888888");
        following1.setId(2L);
        following1.setName("Following One");

        User following2 = new User("7777777777");
        following2.setId(3L);
        following2.setName("Following Two");

        Page<UserFollow> followPage = new PageImpl<>(
                List.of(
                        new UserFollow(currentUser, following1),
                        new UserFollow(currentUser, following2)
                ),
                PageRequest.of(0, 20),
                2
        );

        when(userRepository.findById(1L)).thenReturn(Optional.of(currentUser));

        when(userFollowRepository.findByFollower_Id(1L, PageRequest.of(0, 20)))
                .thenReturn(followPage);

        when(userFollowRepository.existsByFollower_IdAndFollowing_Id(1L, 2L))
                .thenReturn(true);

        when(userFollowRepository.existsByFollower_IdAndFollowing_Id(1L, 3L))
                .thenReturn(false);

        UserListResponse response = followService.getFollowing(1L, 1L, 0, 20);

        assertEquals(2, response.users().size());
        assertEquals(2L, response.users().get(0).id());
        assertEquals(3L, response.users().get(1).id());

        assertTrue(response.users().get(0).followedByMe());
        assertFalse(response.users().get(1).followedByMe());

        assertEquals(2, response.totalElements());
        assertFalse(response.hasNext());
    }

    @Test
    void shouldReturnEmptyListWhenUserIsNotFollowingAnyone() {
        User user = new User("9999999999");
        user.setId(1L);

        Page<UserFollow> emptyPage = Page.empty(PageRequest.of(0, 20));

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));

        when(userFollowRepository.findByFollower_Id(1L, PageRequest.of(0, 20)))
                .thenReturn(emptyPage);

        UserListResponse response = followService.getFollowing(1L, 1L, 0, 20);

        assertTrue(response.users().isEmpty());
        assertEquals(0, response.totalElements());
        assertEquals(0, response.totalPages());
        assertFalse(response.hasNext());
    }

    @Test
    void shouldThrowExceptionWhenUserDoesNotExistWhileGettingFollowing() {

        when(userRepository.findById(1L)).thenReturn(Optional.empty());

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> followService.getFollowing(1L, 1L, 0, 20)
        );

        assertEquals("User not found", exception.getMessage());

        verify(userFollowRepository, never())
                .findByFollower_Id(anyLong(), any(Pageable.class));
    }



}
