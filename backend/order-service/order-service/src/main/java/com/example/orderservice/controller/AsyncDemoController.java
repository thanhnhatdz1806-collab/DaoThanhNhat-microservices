package com.example.orderservice.controller;

import com.example.orderservice.service.EmailService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/demo")
public class AsyncDemoController {

    private final EmailService emailService;

    public AsyncDemoController(EmailService emailService) {
        this.emailService = emailService;
    }

    @PostMapping("/order/sync")
    public String createOrderSynchronously() throws InterruptedException {
        processOrder();
        emailService.sendEmailSynchronously();
        System.out.println("Trả response cho client");
        return "Đặt hàng thành công";
    }

    @PostMapping("/order")
    public String createOrderAsynchronously() throws InterruptedException {
        processOrder();
        emailService.sendEmail();
        System.out.println("Trả response cho client");
        return "Đặt hàng thành công";
    }

    private void processOrder() throws InterruptedException {
        System.out.println("Bắt đầu đặt hàng");
        System.out.println("Request Thread: " + Thread.currentThread().getName());
        Thread.sleep(1000);
        System.out.println("Lưu đơn hàng thành công");
    }
}
