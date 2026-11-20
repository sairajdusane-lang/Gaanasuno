package com.gaanasuno.demo.user.follow.controller;
import com.gaanasuno.demo.user.follow.service.FollowService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import com.gaanasuno.demo.user.follow.dto.UserListResponse;
import com.gaanasuno.demo.user.follow.dto.UserSummaryResponse;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class FollowControllerTest {

    @Mock
    private FollowService followService;

    @InjectMocks
    private FollowController followController;

    @Test
    void shouldFollowUserUsingAuthenticatedUserId() {

        ResponseEntity<Void> response =
                followController.followUser("1", 2L);

        assertEquals(204, response.getStatusCode().value());

        verify(followService).follow(1L, 2L);
    }

    @Test
    void shouldUnfollowUserUsingAuthenticatedUserId() {

        ResponseEntity<Void> response =
                followController.unfollowUser("1", 2L);

        assertEquals(204, response.getStatusCode().value());

        verify(followService).unfollow(1L, 2L);
    }

    @Test
    void shouldGetFollowers() {
        UserListResponse expectedResponse = new UserListResponse(
                List.of(new UserSummaryResponse(2L, "User Two", true)),
                0,
                20,
                1,
                1,
                false
        );

        when(followService.getFollowers(2L, 1L, 0, 20))
                .thenReturn(expectedResponse);

        ResponseEntity<UserListResponse> response =
                followController.getFollowers("1", 2L, 0, 20);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(expectedResponse, response.getBody());

        verify(followService).getFollowers(2L, 1L, 0, 20);
    }

    @Test
    void shouldGetFollowing() {
        UserListResponse expectedResponse = new UserListResponse(
                List.of(new UserSummaryResponse(2L, "User Two", true)),
                0,
                20,
                1,
                1,
                false
        );

        when(followService.getFollowing(1L, 1L, 0, 20))
                .thenReturn(expectedResponse);

        ResponseEntity<UserListResponse> response =
                followController.getFollowing("1", 1L, 0, 20);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(expectedResponse, response.getBody());

        verify(followService).getFollowing(1L, 1L, 0, 20);
    }
}
