package com.gaanasuno.demo.user.follow.controller;
import com.gaanasuno.demo.user.follow.service.FollowService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;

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
}
