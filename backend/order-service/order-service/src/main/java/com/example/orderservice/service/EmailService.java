package com.example.orderservice.service;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Async
    public void sendEmail() throws InterruptedException {
        simulateEmailSending();
    }

    public void sendEmailSynchronously() throws InterruptedException {
        simulateEmailSending();
    }

    private void simulateEmailSending() throws InterruptedException {
        System.out.println("Bắt đầu gửi email");
        System.out.println("Email Thread: " + Thread.currentThread().getName());
        Thread.sleep(5000);
        System.out.println("Gửi email thành công");
    }
}
