package com.example.customerservice.service;

import com.example.customerservice.dto.CustomerRequest;
import com.example.customerservice.dto.CustomerResponse;
import com.example.customerservice.entity.Customer;
import com.example.customerservice.entity.CustomerAddress;
import com.example.customerservice.exception.ResourceNotFoundException;
import com.example.customerservice.repository.CustomerAddressRepository;
import com.example.customerservice.repository.CustomerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final CustomerAddressRepository addressRepository;

    public CustomerService(CustomerRepository customerRepository,
                           CustomerAddressRepository addressRepository) {
        this.customerRepository = customerRepository;
        this.addressRepository = addressRepository;
    }

    private CustomerResponse toResponse(Customer customer) {
        return new CustomerResponse(
                customer.getId(),
                customer.getName(),
                customer.getEmail(),
                customer.getPhone(),
                customer.getAddress()
        );
    }

    public List<CustomerResponse> getAll() {
        return customerRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public CustomerResponse getById(Long id) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng với ID: " + id));
        return toResponse(customer);
    }

    public CustomerResponse getByEmail(String email) {
        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng với email: " + email));
        return toResponse(customer);
    }

    public CustomerResponse create(CustomerRequest request) {
        String email = request.email().trim();
        if (customerRepository.findByEmail(email).isPresent()) {
            throw new IllegalArgumentException("Email đã tồn tại trong hệ thống: " + email);
        }

        Customer customer = new Customer();
        customer.setName(request.name().trim());
        customer.setEmail(email);
        customer.setPhone(request.phone() != null && !request.phone().isBlank() ? request.phone().trim() : null);
        customer.setAddress(request.address() != null ? request.address().trim() : null);

        Customer saved = customerRepository.save(customer);
        return toResponse(saved);
    }

    public CustomerResponse update(Long id, CustomerRequest request) {
        Customer existingCustomer = customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng với ID: " + id));

        String email = request.email().trim();
        customerRepository.findByEmail(email).ifPresent(other -> {
            if (!other.getId().equals(id)) {
                throw new IllegalArgumentException("Email đã tồn tại trong hệ thống: " + email);
            }
        });

        existingCustomer.setName(request.name().trim());
        existingCustomer.setEmail(email);
        existingCustomer.setPhone(request.phone() != null && !request.phone().isBlank() ? request.phone().trim() : null);
        existingCustomer.setAddress(request.address() != null ? request.address().trim() : null);

        Customer saved = customerRepository.save(existingCustomer);
        return toResponse(saved);
    }

    @Transactional
    public boolean delete(Long id) {
        if (!customerRepository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy khách hàng với ID: " + id);
        }
        List<CustomerAddress> addresses = addressRepository.findByCustomerId(id);
        if (!addresses.isEmpty()) {
            addressRepository.deleteAll(addresses);
        }
        customerRepository.deleteById(id);
        return true;
    }
}
