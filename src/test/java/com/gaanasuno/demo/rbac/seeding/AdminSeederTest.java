package com.gaanasuno.demo.rbac.seeding;
import com.gaanasuno.demo.rbac.seeder.AdminSeeder;
import com.gaanasuno.demo.user.model.User;
import com.gaanasuno.demo.user.repository.UserRepository;
import com.gaanasuno.demo.enums.Role;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AdminSeederTest {

    @Test
    void shouldCreateAdminWhenAdminDoesNotExist() {

        UserRepository userRepository = mock(UserRepository.class);

        String adminPhoneNumber = "+919876543210";

        when(userRepository.findByPhoneNumber(adminPhoneNumber))
                .thenReturn(Optional.empty());

        when(userRepository.save(any(User.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        AdminSeeder adminSeeder =
                new AdminSeeder(userRepository, adminPhoneNumber);

        adminSeeder.run();

        verify(userRepository).save(argThat(user ->
                user.getRole() == Role.ADMIN &&
                        user.getPhoneNumber().equals(adminPhoneNumber)
        ));
    }

    @Test
    void shouldPromoteExistingConfiguredUserToAdmin() {

        UserRepository userRepository = mock(UserRepository.class);

        String adminPhoneNumber = "+919876543210";

        User existingUser = new User(adminPhoneNumber);

        when(userRepository.findByPhoneNumber(adminPhoneNumber))
                .thenReturn(Optional.of(existingUser));

        AdminSeeder adminSeeder =
                new AdminSeeder(userRepository, adminPhoneNumber);

        adminSeeder.run();

        assertEquals(Role.ADMIN, existingUser.getRole());

        verify(userRepository).save(existingUser);
    }
}
