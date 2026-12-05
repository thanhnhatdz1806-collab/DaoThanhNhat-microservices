package com.example.customerservice.service;

import com.example.customerservice.dto.CustomerAddressRequest;
import com.example.customerservice.dto.CustomerAddressResponse;
import com.example.customerservice.entity.Customer;
import com.example.customerservice.entity.CustomerAddress;
import com.example.customerservice.exception.ResourceNotFoundException;
import com.example.customerservice.repository.CustomerAddressRepository;
import com.example.customerservice.repository.CustomerRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CustomerAddressService {

    private final CustomerAddressRepository addressRepository;
    private final CustomerRepository customerRepository;

    public CustomerAddressService(CustomerAddressRepository addressRepository, CustomerRepository customerRepository) {
        this.addressRepository = addressRepository;
        this.customerRepository = customerRepository;
    }

    private CustomerAddressResponse toResponse(CustomerAddress address) {
        Long customerId = address.getCustomer() != null ? address.getCustomer().getId() : null;
        String customerName = address.getCustomer() != null ? address.getCustomer().getName() : null;
        return new CustomerAddressResponse(
                address.getId(),
                customerId,
                customerName,
                address.getRecipientName(),
                address.getPhone(),
                address.getStreetAddress(),
                address.getCity(),
                address.getIsDefault()
        );
    }

    public List<CustomerAddressResponse> getAll() {
        return addressRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public CustomerAddressResponse getById(Long id) {
        CustomerAddress address = addressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy địa chỉ khách hàng: " + id));
        return toResponse(address);
    }

    public List<CustomerAddressResponse> getByCustomerId(Long customerId) {
        if (!customerRepository.existsById(customerId)) {
            throw new ResourceNotFoundException("Không tìm thấy khách hàng với ID: " + customerId);
        }
        return addressRepository.findByCustomerId(customerId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public CustomerAddressResponse create(CustomerAddressRequest request) {
        Customer customer = customerRepository.findById(request.customerId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng với ID: " + request.customerId()));

        CustomerAddress address = new CustomerAddress();
        address.setCustomer(customer);
        address.setRecipientName(request.recipientName().trim());
        address.setPhone(request.phone().trim());
        address.setStreetAddress(request.streetAddress().trim());
        address.setCity(request.city() != null ? request.city().trim() : null);
        address.setIsDefault(request.isDefault() != null ? request.isDefault() : false);

        return toResponse(addressRepository.save(address));
    }

    public CustomerAddressResponse update(Long id, CustomerAddressRequest request) {
        CustomerAddress existing = addressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy địa chỉ khách hàng: " + id));

        Customer customer = customerRepository.findById(request.customerId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng với ID: " + request.customerId()));

        existing.setCustomer(customer);
        existing.setRecipientName(request.recipientName().trim());
        existing.setPhone(request.phone().trim());
        existing.setStreetAddress(request.streetAddress().trim());
        existing.setCity(request.city() != null ? request.city().trim() : null);
        existing.setIsDefault(request.isDefault() != null ? request.isDefault() : false);

        return toResponse(addressRepository.save(existing));
    }

    public void delete(Long id) {
        if (!addressRepository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy địa chỉ khách hàng: " + id);
        }
        addressRepository.deleteById(id);
    }
}
