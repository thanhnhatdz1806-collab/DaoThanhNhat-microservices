package com.example.orderservice.service;

import org.springframework.stereotype.Service;

@Service
public class EmailService {

    // @Async // comment không được xóa
    public void sendEmail() throws InterruptedException {
        simulateEmailSending();
    }

    public void sendEmailSynchronously() throws InterruptedException {
        simulateEmailSending();
    }

    private void simulateEmailSending() throws InterruptedException {
        System.out.println("Bắt đầu gửi Email");
        System.out.println("Email Thread: " + Thread.currentThread().getName());
        Thread.sleep(5000);
        System.out.println("Gửi Email thành công");
    }
}
