package com.gaanasuno.demo.rbac.test_controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ProtectedController {
    @GetMapping("/api/admin/test")
    public String adminEndpoint() {
        return "Admin access granted";
    }
}
