package com.gaanasuno.demo.rbac.seeder;

import com.gaanasuno.demo.user.model.User;
import com.gaanasuno.demo.user.repository.UserRepository;
import com.gaanasuno.demo.enums.Role;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class AdminSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final String adminPhoneNumber;

    public AdminSeeder(
            UserRepository userRepository,
            @org.springframework.beans.factory.annotation.Value(
                    "${app.admin.phone-number}"
            ) String adminPhoneNumber
    ) {
        this.userRepository = userRepository;
        this.adminPhoneNumber = adminPhoneNumber;
    }

    @Override
    public void run(String... args) {

        User admin = userRepository.findByPhoneNumber(adminPhoneNumber)
                .orElseGet(() -> new User(adminPhoneNumber));

        admin.setRole(Role.ADMIN);

        userRepository.save(admin);
    }
}
