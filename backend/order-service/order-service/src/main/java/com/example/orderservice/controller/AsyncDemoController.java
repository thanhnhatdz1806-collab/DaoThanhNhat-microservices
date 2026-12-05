package com.example.orderservice.controller;

import com.example.orderservice.dto.EmailMessage;
import com.example.orderservice.messaging.EmailProducer;
import com.example.orderservice.service.EmailService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/demo")
public class AsyncDemoController {

    private final EmailProducer emailProducer;
    private final EmailService emailService;

    public AsyncDemoController(EmailProducer emailProducer, EmailService emailService) {
        this.emailProducer = emailProducer;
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
    public String createOrderAsynchronously(@Valid @RequestBody(required = false) EmailMessage request)
            throws InterruptedException {
        System.out.println("Bắt đầu đặt hàng");
        System.out.println("Request Thread: " + Thread.currentThread().getName());
        Thread.sleep(1000); // Mô phỏng xử lý đơn hàng
        System.out.println("Lưu đơn hàng thành công");

        // emailService.sendEmail(); // comment không được xóa
        EmailMessage payload = request != null
                ? request
                : new EmailMessage(
                        "khachhang@coffeeshop.vn",
                        "Xác nhận đơn hàng",
                        "Gửi Email xác nhận đơn hàng"
                );
        emailProducer.sendMessage(payload);
        System.out.println("Trả Response cho Client");

        return "Đặt hàng thành công";
    }

    private void processOrder() throws InterruptedException {
        System.out.println("Bắt đầu đặt hàng");
        System.out.println("Request Thread: " + Thread.currentThread().getName());
        Thread.sleep(1000);
        System.out.println("Lưu đơn hàng thành công");
    }
}
