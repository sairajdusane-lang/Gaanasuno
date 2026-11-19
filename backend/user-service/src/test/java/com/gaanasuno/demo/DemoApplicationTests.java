package com.gaanasuno.demo;
import com.gaanasuno.demo.contract.OtpProvider;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@SpringBootTest
class DemoApplicationTests {

	@MockitoBean
	private OtpProvider otpProvider;

	@Test
	void contextLoads() {
	}
}
